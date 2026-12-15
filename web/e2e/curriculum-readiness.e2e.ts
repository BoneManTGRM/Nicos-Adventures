import {test,expect} from "@playwright/test";
import {readFile} from "node:fs/promises";

test.use({serviceWorkers:"block"});
test.afterEach(async({page})=>{
  expect((await page.pageErrors()).map(e=>e.message)).toEqual([]);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBeTruthy();
});

test("the nine cross-curricular tasks retain their grade, source page and success criterion",async({page},info)=>{
  const lang=info.project.metadata.language;
  await page.goto("/school/?lang="+lang+"#lessons");
  await page.locator("[data-curriculum-open]").click();
  const guide=page.locator(".cur-library");
  await expect(guide.locator("[data-coverage] strong")).toHaveText(["217 / 217","209 / 217"]);
  await guide.locator("select").first().selectOption("extension");
  await expect(guide.getByRole("status")).toContainText(/^9 /);
  await guide.getByRole("button",{name:/Show more lessons|Ver más lecciones/}).click();
  await expect(guide.locator("[data-criterion]")).toHaveCount(9);
  for(const [lab,lesson,phase,source] of [
    ["blackhole",1,5,50],["blackhole",2,5,51],["blackhole",3,4,24],["blackhole",4,4,25],["blackhole",5,4,51],
    ["periodic",1,3,46],["periodic",2,3,45],["periodic",3,5,24],["light",5,4,48],
  ] as const){
    const keyword="teach="+lab+(lesson===1?"&lang":"&lesson="+lesson+"&");
    const row=guide.locator(".cur-result").filter({has:page.locator('h3 a[href*="'+keyword+'"]')});
    await expect(row.locator('a[href*="sep.gob.mx"]')).toHaveAttribute("href",new RegExp("Fase_"+phase+"\\.pdf#page="+source+"$"));
    await expect(row.locator(".cur-bridge b")).toContainText(/Tarea transversal|Cross-curricular task/);
  }
  await guide.locator("select").first().selectOption("");
  await guide.locator("[data-cur-stage]").selectOption("sample");
  await expect(guide.getByRole("status")).toContainText(/^8 /);
  await guide.getByRole("searchbox").fill("2Rs.01");
  await expect(guide.locator("[data-companion]")).toContainText("2Rs.01");
  await expect(guide.locator(".cur-skill > b")).toContainText("0065");
});

for(const [kind,lab,lesson] of [["sep","periodic",1],["extra","history",3],["cambridge","sound",2]] as const){
  test("teacher QR previews a separate "+kind+" challenge and preserves quiz results",async({page},info)=>{
    const lang=info.project.metadata.language;
    await page.goto("/school/?teach="+lab+"&lesson="+lesson+"&lang="+lang);
    const button=page.locator("[data-task-option="+kind+"]");
    if(kind==="extra"){
      await button.click();
      await page.locator('[data-unit="2"]').click();
      await expect(button).toHaveCount(0);
      await expect(page.locator(".sch-qr input")).not.toHaveValue(/task=/);
      await page.locator('[data-unit="3"]').click();
    }
    await button.click();
    const link=await page.locator(".sch-qr input").inputValue();
    expect(new URL(link).searchParams.get("task")).toBe(kind);
    const task=page.locator("[data-assigned="+kind+"]");
    const prompt=await task.locator("[data-prompt]").innerText();
    expect(prompt.length).toBeGreaterThan(25);
    await expect(page.locator('.sch-build a[href*="do='+lab+'"]')).toHaveAttribute("href",new RegExp("task="+kind+"$"));
    await page.goto(link);
    await expect(page.locator("[data-upcoming="+kind+"]")).toBeVisible();
    await expect(task).toHaveCount(0);
    await page.locator(".sch-mission button").click();
    for(let n=0;n<3;n++){
      await page.locator("[data-choice]").first().click();
      await expect(task).toHaveCount(0);
      await page.locator("[data-continue]").click();
    }
    await expect(task.locator("[data-prompt]")).toHaveText(prompt);
    const score=await page.locator(".sch-score").innerText();
    await page.locator("[data-lang]").click();
    await expect(task.locator("[data-prompt]")).not.toHaveText(prompt);
    await expect(page.locator("[data-criterion]")).toHaveCount(0);
    await page.locator("[data-revisit-task]").click();
    await expect(page.locator(".sch-mission")).toBeVisible();
    await expect(task).toBeVisible();
    await page.locator(".sch-mission button").click();
    await expect(page.locator(".sch-score")).toHaveText(score);
    await page.locator("[data-next-unit]").click();
    await expect(page.locator("[data-upcoming]")).toHaveCount(0);
    expect(new URL(page.url()).searchParams.has("task")).toBe(false);
  });
}

test("device checks distinguish untested observations, cache failures and an unavailable class service",async({page},info)=>{
  let online=true;
  const calls:unknown[]=[];
  await page.route("**/api/school",async route=>{
    calls.push(route.request().postDataJSON());
    if(!online)return route.abort();
    await route.fulfill({json:{service:"nico-school",lessons:7}});
  });
  await page.goto("/school/?lang="+info.project.metadata.language);
  await page.locator("[data-device-link]").click();
  const run=page.locator("[data-run-check]"), save=page.locator("[data-device-save]");
  await expect(save).toBeDisabled();
  await run.click();
  await expect(page.locator("[data-auto-count]")).toContainText("3 / 4");
  await expect(page.locator('[data-automatic="2"] [data-mark=retry]')).toBeVisible();
  const checks=page.locator("[data-observation]");
  await expect(checks).toHaveCount(5);
  await checks.first().selectOption("pass");
  await page.locator("[data-lang]").click();
  await expect(checks.first()).toHaveValue("pass");
  online=false;
  await run.click();
  await expect(page.locator("[data-auto-count]")).toContainText("2 / 4");
  expect(calls).toEqual([{action:"probe"},{action:"probe"}]);
  if(info.project.name.startsWith("chromium")){
    const pending=page.waitForEvent("download");
    await save.click();
    const csv=await readFile(await (await pending).path(),"utf8");
    expect(csv.split("\r\n")).toHaveLength(10);
    expect(csv.match(/Not tested|Sin probar/g)).toHaveLength(4);
    expect(csv).not.toMatch(/http|token|userAgent|localStorage/);
  }
  await page.locator("[data-device-reset]").click();
  await expect(save).toBeDisabled();
  await expect(page.locator('[data-mark=untested]')).toHaveCount(4);
  await expect(checks.first()).toHaveValue("untested");
});
