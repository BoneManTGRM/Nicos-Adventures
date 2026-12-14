import { expect, test, type Page } from "@playwright/test";

test.use({ serviceWorkers: "block" });

async function openLab(page: Page, id: string, es: boolean) {
  await page.goto("/school/?do=" + id + "&lang=" + (es ? "es-MX" : "en"));
  const lab = page.locator(".sch-student .nl-desk .nl-" + id);
  await expect(lab).toBeVisible();
  await expect(page.locator(".sch-student .sch-mission")).toBeVisible();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  return lab;
}

test.afterEach(async ({page}) => {
  expect((await page.pageErrors()).map(error => error.message)).toEqual([]);
});

test("Locate a capital, investigate a fossil and check a rib cage", async ({page}, info) => {
  const es = info.project.metadata.language === "es-MX";
  const globe = await openLab(page, "globe", es);
  await expect(globe.locator("canvas[data-globe=ready]")).toBeVisible();
  await expect(globe.locator("[data-geo-capital]")).toHaveText(es ? "Ciudad de México" : "Mexico City");
  await globe.locator("[data-geo-jump=JP]").click();
  await expect(globe.locator("[data-geo-capital]")).toHaveText(es ? "Tokio" : "Tokyo");
  await expect(globe.locator("[data-geo-origin]")).toHaveValue("MX");
  await globe.locator("[data-globe-mode=find]").click();
  await globe.locator("[data-geo-answer=MX]").click();
  await expect(globe.locator(".geo-success")).toBeVisible();

  const history = await openLab(page, "history", es);
  await history.locator('[data-time-clue="0"]').click();
  await expect(history.locator(".ht-lens strong")).toHaveText(es ? "Un pico" : "A beak");
  await history.locator('[data-time-answer="1"]').click();
  await history.locator("[data-time-continue]").click();
  await expect(history.locator(".ht-head h3")).toHaveText(es ? "Pirámides de Guiza" : "Pyramids of Giza");

  const body = await openLab(page, "body", es);
  await body.locator("[data-body-system=bones]").click();
  await body.locator("[data-body-part=ribs]").click();
  await expect(body.locator(".nb-fact h3")).toHaveText(es ? "Costillas" : "Ribs");
  await body.locator("[data-body-view=solo]").click();
  await expect(body.locator(".nb-stage")).toHaveAttribute("data-view", "solo");
});

test("Compare two circuits, refocus a butterfly wing and pay in pesos", async ({page}, info) => {
  const es = info.project.metadata.language === "es-MX";
  const science = await openLab(page, "science", es);
  await science.locator("[data-factor=closed][data-choice=false]").click();
  await expect(science.locator(".scx-strip strong")).toHaveText(es ? "Apagado" : "Off");
  await science.locator("[data-factor=closed][data-choice=true]").click();
  await science.locator('[data-factor=cells][data-choice="2"]').click();
  await expect(science.locator(".scx-strip strong")).toHaveText(es ? "Más brillo" : "Brighter");

  const scope = await openLab(page, "microscope", es);
  await scope.locator("[data-slide=wing]").click();
  await expect(scope.locator("[data-lens=wing]")).toBeVisible();
  await scope.locator('[data-zoom="4"]').click();
  await expect(scope.locator(".mxl-readout output")).toHaveText("4×");
  await scope.locator("[data-focus]").fill("10");
  await expect(scope.locator("[data-sharp]")).toHaveAttribute("data-sharp", "false");
  await scope.locator("[data-lens-action=auto]").click();
  await expect(scope.locator("[data-sharp]")).toHaveAttribute("data-sharp", "true");

  const money = await openLab(page, "money", es);
  await money.locator("[data-currency]").selectOption("MXN");
  await money.locator("[data-empty]").click();
  await money.locator("[data-buy=apple]").click();
  await expect(money.locator("[data-due]")).toHaveText("Total $7");
  await money.locator('[data-cash="500"]').click();
  await money.locator('[data-cash="200"]').click();
  await expect(money.locator(".mny-tip")).toHaveAttribute("data-good", "true");
  await money.locator("[data-next-shop]").click();
  await expect(money.locator("[data-due]")).toHaveText("Total $0");
});

test("Write a question, match a spoken word using its transcript and review a reading", async ({page}, info) => {
  const es = info.project.metadata.language === "es-MX";
  const writing = await openLab(page, "writing", es);
  await writing.locator("[data-writing-mode=punctuation]").click();
  await writing.locator('[data-mark="1"]').click();
  await expect(writing.locator(".wrt-instruction")).toHaveAttribute("data-done", "true");
  await expect(writing.locator(".wrt-reading")).toHaveText(es ? "¿Dónde está la Luna?" : "Where is the Moon?");
  await writing.locator("[data-writing-mode=story]").click();
  await expect(writing.locator("[data-save-story]")).toBeDisabled();
  await writing.locator('[data-story="1"]').fill(es ? "El cohete llegó." : "The rocket landed.");
  await expect(writing.locator("[data-words]")).toContainText(es ? "3 palabras" : "3 words");
  await expect(writing.locator("[data-save-story]")).toBeEnabled();

  const english = await openLab(page, "english", es);
  await english.locator("[data-el-next]").click();
  await expect(english.locator(".eng-switch strong")).toHaveText("song");
  await expect(english.locator(".eng-switch small")).toHaveText("canción");
  await english.locator('[data-el-mode="1"]').click();
  await english.locator("[data-el-text]").click();
  const song = english.locator("[data-el-answer]").filter({hasText: "song"});
  await song.click();
  await expect(song).toHaveAttribute("data-grade", "yes");

  const fluency = await openLab(page, "fluency", es);
  await fluency.locator("[data-flu-duration]").selectOption("all");
  await fluency.locator("[data-flu-start]").click();
  await expect(fluency).toHaveAttribute("data-flu-stage", "running");
  await fluency.locator("[data-flu-pause]").click();
  await expect(fluency).toHaveAttribute("data-flu-stage", "paused");
  const missed = fluency.locator('[data-flu-word="1"]');
  await missed.click();
  await fluency.locator("[data-flu-stop]").click();
  await expect(fluency).toHaveAttribute("data-flu-stage", "review");
  await expect(missed).toHaveAttribute("aria-pressed", "true");
  await fluency.locator("[data-flu-last]").click();
  await fluency.locator('[data-flu-word="4"]').click();
  await expect(fluency.locator(".flu-end [role=status]")).toContainText("· 5 ·");
});

test("Explore 118 elements, build water, boil neon and float a metal box",async ({page},info)=>{
  const es=info.project.metadata.language==="es-MX";
  const lab=await openLab(page,"periodic",es);
  await lab.locator('[data-element-layout="table"]').click();
  await expect(lab.locator("[data-element-number]")).toHaveCount(118);
  await lab.locator("[data-element-search]").fill("118");
  await expect(lab.locator('[data-element-detail="118"]')).toBeVisible();
  await lab.locator("[data-element-search]").fill("8");
  await expect(lab.locator('[data-element-detail="8"]')).toBeVisible();
  await lab.locator("[data-periodic-view=experiments]").click();
  const hydrogen=lab.locator("[data-add-atom=H]");
  await hydrogen.click();
  await hydrogen.click();
  await expect(hydrogen).toBeDisabled();
  await lab.locator("[data-experiment=states]").click();
  await lab.locator("[data-substance=Ne]").click();
  await lab.locator("[data-transition=boil]").click();
  await expect(lab.locator("[data-state=boiling]")).toBeVisible();
  await lab.locator("[data-experiment=float]").click();
  await lab.locator("[data-metal=Au]").click();
  await lab.locator("[data-predict-float=true]").click();
  const box=lab.locator("[data-volume]");
  await box.press("End");
  await expect(lab.locator("[data-floats=true]")).toBeVisible();
  await box.press("Home");
  await expect(lab.locator("[data-floats=false]")).toBeVisible();
  await page.locator(".sch-mission button").click();
  for(let i=0;i<3;i++){
    await page.locator("[data-choice]").first().click();
    await page.locator("[data-continue]").click();
  }
  await expect(page.locator(".sch-score")).toContainText("/ 3");
});
