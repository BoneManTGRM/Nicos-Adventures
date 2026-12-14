import {expect, test} from "@playwright/test";

test.use({serviceWorkers:"block"});

test("rear wings leave the astronaut visible while front powers and brush edits stay editable", async ({page}, info) => {
  await page.goto("/?play=nico-labs&lab=camera&lang="+info.project.metadata.language);
  const camera = page.locator(".nl-camera");
  const canvas = camera.locator("canvas");
  const tap = (selector:string) => camera.locator(selector).click();
  const swatches = () => canvas.evaluate(c => {
    const canvas = c as HTMLCanvasElement;
    const ctx = canvas.getContext("2d")!;
    const pixel = (x:number,y:number) => [...ctx.getImageData(x*canvas.width,y*canvas.height,1,1).data];
    return {
      helmet:pixel(.34,.45), paw:pixel(.804,.618), sky:pixel(.16,.48), suit:pixel(.367,.827),
    };
  });
  await expect(camera.locator(".nl-cam-save")).toBeEnabled();
  await tap("[data-action=delete]");
  const base = await swatches();
  await tap("[data-power=skywings]");
  await expect(camera.locator("[data-depth=behind]")).toHaveAttribute("aria-pressed","true");
  const rear = await swatches();
  // A compositing mode switch can round a channel up/down by one on a GPU.
  const delta = (a:number[],b:number[]) => Math.max(...a.map((v,i)=>Math.abs(v-b[i])));
  for (const point of ["helmet","paw","suit"] as const) {
    expect(delta(rear[point],base[point])).toBeLessThanOrEqual(3);
  }
  expect(delta(rear.sky,base.sky)).toBeGreaterThan(20);
  await tap("[data-depth=front]");
  expect(delta((await swatches()).helmet,base.helmet)).toBeGreaterThan(20);
  await tap("[data-action=undo]");
  expect(await swatches()).toEqual(rear);
  await tap("[data-depth=brush]");
  await tap("[data-brush=reveal]");
  const rect = (await canvas.boundingBox())!;
  await canvas.click({position:{x:rect.width*.34,y:rect.height*.45}});
  await tap("[data-brush=done]");
  expect(delta((await swatches()).helmet,base.helmet)).toBeGreaterThan(20);
  await tap("[data-action=undo]");
  expect(await swatches()).toEqual(rear);
  await tap("[data-action=add]");
  await tap("[data-panel=layers]");
  await expect(camera.locator(".nl-cam-layers button")).toHaveCount(2);
  await expect(camera.locator("[data-depth=front]")).toHaveAttribute("aria-pressed","true");
  await expect(camera.locator(".nl-cam-save")).toBeEnabled();
  expect(await page.pageErrors()).toEqual([]);
});

test("a transparent cutout preserves its own edges when wings are added", async ({page},info) => {
  await page.goto("/?play=nico-labs&lab=camera&lang="+info.project.metadata.language);
  const camera = page.locator(".nl-camera");
  await expect(camera.locator(".nl-cam-save")).toBeEnabled();
  const cutout = await page.evaluate(()=>{
    const c = document.createElement("canvas");
    c.width=420; c.height=540;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle="#ec4822";
    ctx.fillRect(72,150,180,330);
    return c.toDataURL().split(",")[1];
  });
  await camera.locator("input[type=file]").setInputFiles({
    name:"cutout.png",mimeType:"image/png",buffer:Buffer.from(cutout,"base64")
  });
  await expect(camera.locator("canvas")).toHaveAttribute("width","420");
  await camera.locator("[data-power=skywings]").click();
  await expect(camera.locator("[data-depth=brush]")).toBeEnabled();
  const result = await camera.locator("canvas").evaluate(c => {
    const ctx=(c as HTMLCanvasElement).getContext("2d")!;
    return [[90,196],[70,196]].map(([x,y])=>[...ctx.getImageData(x,y,1,1).data]);
  });
  expect(result[0]).toEqual([236,72,34,255]);
  expect(result[1][3]).toBeGreaterThan(20);
  expect(await page.pageErrors()).toEqual([]);
});
