import {expect,test} from "@playwright/test";

test.use({serviceWorkers:"block"});
test.afterEach(async({page})=>{
  expect((await page.pageErrors()).map(e=>e.message)).toEqual([]);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBeTruthy();
});

test("a grade, a Cambridge objective and the new lessons filter open a specific task",async({page},info)=>{
  const es=info.project.metadata.language==="es-MX";
  await page.goto("/school/?lang="+(es?"es-MX":"en")+"#lessons");
  await expect(page.locator("[data-total-lessons]")).toContainText("217");
  await page.locator("[data-curriculum-open]").click();
  const guide=page.locator(".cur-library");
  await guide.locator("[data-new-lessons]").check();
  await expect(guide.getByRole("status")).toContainText(/^62 /);
  await guide.locator("select").first().selectOption("grade5");
  await guide.locator("[data-cur-stage]").selectOption("coded");
  await guide.getByRole("searchbox").fill("6bs.02");
  await expect(guide.getByRole("status")).toContainText(/^1 /);
  await expect(guide.locator(".cur-skill > a")).toHaveAttribute("href",/excerpt\.pdf#page=9$/);
  await expect(guide.locator('a[href*="sep.gob.mx"]')).toHaveAttribute("href",/Fase_5\.pdf#page=40$/);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBeTruthy();
  if(info.project.name.startsWith("chromium")){
    const download=page.waitForEvent("download");
    await guide.locator("[data-cur-export]").click();
    expect((await download).suggestedFilename()).toMatch(/\.csv$/);
  }
  await guide.locator(".cur-result h3 a").click();
  await expect(page.locator('[data-unit="6"]')).toHaveAttribute("aria-pressed","true");
  await page.locator(".curriculum summary").first().click();
  await expect(page.locator(".curriculum .cur-skill")).toContainText("6Bs.02");
});

test("teacher key, explanations, correction and teach-back stay aligned across shuffles",async({page},info)=>{
  const es=info.project.metadata.language==="es-MX";
  await page.goto("/school/?teach=numbers&lesson=6&lang="+(es?"es-MX":"en"));
  await page.getByRole("button",{name:es?"5 preguntas":"5 questions",exact:true}).click();
  await page.evaluate(()=>{window.print=()=>{};});
  await page.locator("[data-key]").click();
  const key=new Map(await page.locator("#sheet li").evaluateAll(rows=>rows.map(row=>[
    row.querySelector("b")!.textContent!,
    {answer:row.querySelector("span")!.textContent!.slice(3),why:row.querySelector(".sch-reason")!.textContent!}
  ] as const)));
  expect(key.size).toBe(5);
  await page.locator("[data-print]").click();
  await expect(page.locator("#sheet .sch-reason")).toHaveCount(0);
  await page.locator('.sch-build a[href*="do=numbers"]').first().click();
  await page.locator(".sch-mission button").click();
  const quiz=page.locator(".sch-quiz");
  let missed="",guess="";
  for(let i=0;i<5;i++){
    const prompt=(await quiz.locator("h2").textContent())!;
    const {answer,why}=key.get(prompt)!;
    const options=quiz.locator("[data-choice]");
    const values=(await options.allTextContents()).map(s=>s.slice(1).trim());
    const right=values.indexOf(answer);
    expect(right).toBeGreaterThanOrEqual(0);
    if(!i){missed=prompt;guess=values[(right+1)%3];}
    await options.nth(i?right:(right+1)%3).click();
    await expect(quiz.locator("[data-why]")).toContainText(why);
    if(!i){
      await page.locator("[data-lang]").click();
      await expect(quiz.locator("[data-why]")).not.toContainText(why);
      await page.locator("[data-lang]").click();
    }
    await quiz.locator("[data-continue]").click();
  }
  await expect(quiz.locator(".sch-score")).toHaveText("4 / 5");
  const teach=quiz.locator('[data-teach-nico="revisit"]');
  await teach.locator("summary").click();
  await expect(teach.locator(".tn-question")).toHaveText(missed);
  await expect(teach.locator("s")).toHaveText(guess);
  await teach.getByRole("button",{name:guess,exact:true}).click();
  await expect(teach.locator(".tn-reason")).toBeVisible();
  await teach.getByRole("button",{name:key.get(missed)!.answer,exact:true}).click();
  await teach.getByRole("button",{name:/I explained it|Ya lo expliqué/}).click();
  await expect(teach).toContainText(es?"Otra forma":"One more way");
  await expect(quiz.locator(".sch-score")).toHaveText("4 / 5");
});

test("extended missions in Labs keep working across a language change after completion",async({page},info)=>{
  const es=info.project.metadata.language==="es-MX";
  await page.goto("/?play=nico-labs&lab=blackhole&lesson=6&lang="+(es?"es-MX":"en"));
  await expect(page.locator('[data-bh-tab="1"]')).toHaveAttribute("aria-pressed","true");
  await page.locator("[data-pick-lesson]").selectOption("7");
  await expect(page.locator('[data-bh-tab="4"]')).toHaveAttribute("aria-pressed","true");
  const mission=page.locator(".nl-check");
  await mission.locator(".nm-task summary").click();
  await mission.locator("[data-open-check]").click();
  for(let i=0;i<3;i++){
    await mission.locator("[data-answer]").nth(i).click();
    await expect(mission.locator("[data-why]")).toBeVisible();
  }
  const why=await mission.locator("[data-why]").innerText();
  await mission.locator("[data-teach-nico] summary").click();
  await page.locator(".world-lang").click();
  await expect(mission.locator("[data-why]")).not.toHaveText(why);
  await expect(mission.locator("[data-teach-choice]")).toHaveCount(3);
});

test("math workshop feedback and the mission explanation keep separate styles",async({page},info)=>{
  const lang=info.project.metadata.language==="es-MX"?"es-MX":"en";
  await page.goto("/?play=nico-labs&lab=fractions&lesson=7&lang="+lang);
  await expect(page.locator(".nl-desk .nm-feedback")).toBeVisible();
  await page.locator("[data-open-check]").click();
  await page.locator('[data-answer="1"]').click();
  const feedback=page.locator(".nl-check .nm-check-feedback");
  await expect(feedback.locator("[data-why]")).toBeVisible();
  await expect(feedback).toHaveCSS("background-color","rgb(16, 36, 59)");
  await expect(feedback.locator("b")).toHaveCSS("color","rgb(255, 219, 113)");
  await expect(page.locator(".nl-desk .nm-feedback")).toHaveCount(1);
});
