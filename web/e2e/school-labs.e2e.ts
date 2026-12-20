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

test("Solve picture, atom and symbol clues and keep earned stickers after reload", async ({page}, info) => {
  const es = info.project.metadata.language === "es-MX";
  const lab = await openLab(page, "periodic", es);
  const count = lab.locator(".dq-count");
  const result = lab.locator(".dq-result h3");
  await expect(lab.locator(".dq-scene .dq-picture")).toBeVisible();
  await lab.locator('[data-guess="26"]').click();
  await expect(lab.locator(".dq-hint")).toContainText("He");
  await expect(count).toHaveText("★ 0 / 147");
  await lab.locator('[data-guess="2"]').click();
  await expect(result).toContainText(es ? "Helio · He" : "Helium · He");
  await expect(count).toHaveText("★ 1 / 147");
  await lab.locator("[data-mystery-next]").click();
  await lab.locator('[data-guess="6"]').click();
  await expect(count).toHaveText("★ 2 / 147");

  await lab.locator("[data-discover=atoms]").click();
  await lab.locator("[data-particle=p]").click();
  await expect(lab.locator("[data-particle=p]")).toBeDisabled();
  await expect(count).toHaveText("★ 2 / 147");
  await lab.locator("[data-particle=e]").click();
  await expect(result).toContainText(es ? "Hidrógeno · H" : "Hydrogen · H");
  await expect(count).toHaveText("★ 3 / 147");

  await lab.locator("[data-discover=symbols]").click();
  await expect(lab.locator(".dq-symbol")).toContainText("O");
  await lab.locator('[data-guess="8"]').click();
  await expect(result).toContainText(es ? "Oxígeno · O" : "Oxygen · O");
  await lab.locator("[data-discover=album]").click();
  await expect(count).toHaveText("★ 4 / 147");
  await expect(lab.locator("[data-sticker][data-locked=false]")).toHaveCount(2);
  await expect(lab.locator('[data-sticker="3"]')).toHaveAttribute("data-locked", "true");
  await lab.locator('[data-sticker="1"]').click();
  await expect(lab.locator('[data-element-detail="2"]')).toBeVisible();

  await page.reload();
  await expect(count).toHaveText("★ 4 / 147");
  // Replaying helium must not create a second sticker for the same clue.
  await lab.locator('[data-guess="2"]').click();
  await expect(result).toBeVisible();
  await expect(count).toHaveText("★ 4 / 147");
  await lab.locator("[data-discover=album]").click();
  await expect(lab.locator('[data-sticker="1"]')).toHaveText("★ He");
  await expect(lab.locator('[data-sticker="2"]')).toHaveText("★ C");
  await expect(lab.locator(".dq-set").getByRole("button", {name: "H", exact: true})).toBeVisible();
  await expect(lab.locator(".dq-set").getByRole("button", {name: "O", exact: true})).toBeVisible();
});

test("Selecting chemistry lesson five updates the practice QR and opens its own quiz", async ({page}, info) => {
  const es = info.project.metadata.language === "es-MX";
  const lang = es ? "es-MX" : "en";
  const title = es ? "¿Puede flotar el metal?" : "Can metal float?";
  await page.goto("/school/?lang=" + lang);
  await page.locator("[data-lesson=periodic]").click();
  const qr = page.locator(".sch-qr svg path");
  await expect(qr).toHaveAttribute("d", /^M/);
  const original = await qr.getAttribute("d");
  const lesson = page.locator('[data-unit="5"]');
  await expect(lesson).toContainText(title);
  await lesson.click();
  await expect(lesson).toHaveAttribute("aria-pressed", "true");
  await expect(qr).not.toHaveAttribute("d", original!);
  const link = new URL(await page.locator(".sch-qr input").inputValue());
  expect(link.origin).toBe(new URL(page.url()).origin);
  expect(link.pathname).toBe("/school/");
  expect(link.searchParams.get("do")).toBe("periodic");
  expect(link.searchParams.get("lesson")).toBe("5");
  expect(link.searchParams.get("lang")).toBe(lang);

  await page.goto(link.href);
  await expect(page.locator("[data-pick-lesson]")).toHaveValue("5");
  await expect(page.locator(".sch-mission strong")).toContainText("2 cm³");
  await page.locator(".sch-mission summary").click();
  await expect(page.locator(".sch-mission details p")).toContainText(es ? "caja sellada" : "sealed box");
  await page.locator(".sch-mission button").click();
  await expect(page.locator(".sch-current")).toHaveText(title);
  await expect(page.locator(".sch-quiz h2")).toContainText(es ? "caja B" : "box B");
});

test("Creature Lab powers change a model, earn rewards and travel with a saved card",async ({page},info)=>{
  const es=info.project.metadata.language==="es-MX";
  const lab=await openLab(page,"creature",es);
  const art=lab.locator("[data-card-art]");
  await expect(art).toHaveAttribute("aria-label",/Solumi/);
  await lab.locator("[data-cast]").click();
  await lab.locator('[data-field-control="1"]').click();
  await expect(lab.locator(".cfld-answer")).toContainText(es?"ocho":"8");
  await lab.locator('[data-cc-answer="2"]').click();
  await expect(lab.locator(".nc-tip")).toBeVisible();
  await lab.locator('[data-cc-answer="1"]').click();
  await expect(lab.locator(".nc-progress")).toContainText("1/12");
  await lab.locator("[data-prize]").click();
  await lab.locator("[data-cc-name]").fill("Nube");
  await lab.locator('[data-foil="2"]').click();
  await lab.locator("[data-cc-save]").click();
  await lab.locator("[data-cc=quests]").click();
  await lab.locator('[data-helper="7"]').click();
  await expect(lab.locator(".nc-tip")).toBeVisible();
  await lab.locator('[data-helper="0"]').click();
  await expect(lab.locator(".nc-gem")).toContainText("1 / 12");
  await lab.locator("[data-next-quest]").click();
  await expect(lab.locator('[data-helper="10"]')).toBeVisible();
  await page.reload();
  await lab.locator("[data-cc=album]").click();
  await expect(lab.locator("[data-collected]")).toHaveCount(1);
  await expect(lab.locator("[data-collected=W0]")).toContainText("◆ ★ Nube");
  await lab.locator("[data-collected=W0]").click();
  await expect(lab.locator('[data-foil="2"]')).toHaveAttribute("aria-pressed","true");
  await expect(lab.locator("[data-cc-name]")).toHaveValue("Nube");
  await expect(lab.locator("[data-cc-png]")).toBeEnabled();
  await page.locator("[data-pick-lesson]").selectOption("3");
  await lab.locator('[data-hyb-part=ears][data-choice-index="1"]').click();
  await lab.locator(".hyb-fold").click();
  await expect(lab.locator(".hyb-guide")).toBeVisible();
  await lab.locator("[data-hyb-forge]").click();
  await lab.locator("[data-borrow]").selectOption("3");
  await expect(art).toHaveAttribute("aria-label",es?/Ajolote/:/Axolotl/);
  await expect(lab.locator("[data-cc-png]")).toBeEnabled();
  await lab.locator("[data-cc-save]").click();
  await lab.locator("[data-cc=album]").click();
  await expect(lab.locator("[data-collected]")).toHaveCount(2);
  await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});

test("Chemistry challenge supports bilingual missions, hints, scores and review",async ({page},info)=>{
 const es=info.project.metadata.language==="es-MX";
 const lab=await openLab(page,"periodic",es);
 await lab.locator("[data-periodic-view=challenges]").click();
 const quiz=lab.locator(".cq");
 await expect(quiz).toBeVisible();
 await expect(quiz.locator(".cq-topics button")).toHaveCount(12);
 await quiz.locator(".cq-settings fieldset").nth(1).getByRole("button",{name:"5",exact:true}).click();
 await quiz.locator(".cq-launch").click();
 for(let i=0;i<5;i++){
  if(i===0)await quiz.locator(".cq-hint").click();
  await expect(quiz.locator("[data-chem-answer]")).toHaveCount(4);
  await quiz.locator("[data-chem-answer]").first().click();
  await expect(quiz.locator("[data-result=correct]")).toHaveCount(1);
  await expect(quiz.locator(".cq-feedback")).toBeVisible();
  await quiz.locator(".cq-actions .cq-launch").click();
 }
 await expect(quiz.locator(".cq-complete")).toBeVisible();
 await expect(quiz.getByRole("button",{name:/Review tricky questions|Repasar preguntas difíciles/})).toBeVisible();
 await quiz.getByRole("button",{name:/Review tricky questions|Repasar preguntas difíciles/}).click();
 await expect(quiz.locator(".cq-arena")).toBeVisible();
 await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});
