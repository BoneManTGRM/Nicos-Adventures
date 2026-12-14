import {readFile} from "node:fs/promises";
import {expect, test} from "@playwright/test";

test.use({serviceWorkers:"block"});

test("Inspect all four real photos, navigate a detail and export a credited crop",async({page},info)=>{
  const es=info.project.metadata.language==="es-MX";
  await page.goto("/?play=nico-labs&lab=microscope&lang="+(es?"es-MX":"en"));
  const scope=page.locator(".nl-microscope");
  const stage=scope.locator(".mxl-stage");
  const credits=scope.locator(".mxl-credits");
  await expect(stage.locator(".mxl-name span")).toHaveText(es?"Foto HD":"HD photo");
  await credits.locator("summary").click();
  for(const id of ["leaf","cloth","cells","wing"]){
    await scope.locator("[data-slide="+id+"]").click();
    const lens=stage.locator("[data-lens="+id+"]");
    await expect(lens).toHaveAttribute("data-photo","ready");
    const rect=await lens.boundingBox();
    expect(Math.abs(rect!.width-rect!.height)).toBeLessThan(1);
    const pixels=await lens.locator("img").evaluate((img:HTMLImageElement)=>Math.min(img.naturalWidth,img.naturalHeight));
    expect(pixels).toBeGreaterThanOrEqual(1200);
    await expect(credits.locator("a").first()).toHaveAttribute("href",/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
    await expect(credits.locator("a").last()).toHaveText(id==="cells"?/CC BY-SA 4.0/:/CC BY 4.0/);
    await scope.locator('[data-part="1"]').click();
    await expect(lens.locator(".mxl-pointer")).toBeVisible();
    await expect(scope.locator(".mxl-fact")).toBeVisible();
    await expect(stage.locator("output")).toHaveText("3×");
    await lens.press("ArrowLeft");
    await expect(lens.locator(".mxl-pointer")).toHaveCount(0);
    await lens.press("Home");
    await expect(stage.locator("output")).toHaveText("1×");
  }
  await scope.locator('[data-part="0"]').click();
  await stage.locator('[data-zoom="1"]').click();
  await stage.locator('[data-zoom="6"]').click();
  const marker=stage.locator(".mxl-pointer");
  expect(await marker.evaluate(el=>{
    const box=el.getBoundingClientRect(), lens=el.parentElement!.getBoundingClientRect();
    return Math.abs(box.x+box.width/2-lens.x-lens.width/2)+Math.abs(box.y+box.height/2-lens.y-lens.height/2);
  })).toBeLessThan(1);
  await stage.locator("[data-lens-action=expand]").click();
  const detail=scope.getByRole("dialog");
  await detail.locator('[data-zoom="4"]').click();
  await expect(detail.locator("output")).toHaveText("4×");
  await detail.locator("[data-lens-action=close]").click();
  await expect(stage.locator("output")).toHaveText("4×");
  const pending=page.waitForEvent("download");
  await stage.locator("[data-lens-action=photo]").click();
  const download=await pending;
  expect(download.suggestedFilename()).toBe("Nico-Labs-wing-4x.png");
  const png=await readFile(await download.path());
  expect(png.readUInt32BE(16)).toBe(1920);
  expect(png.readUInt32BE(20)).toBe(2240);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  expect(await page.pageErrors()).toEqual([]);
});
