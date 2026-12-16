import {expect, test, type Page} from "@playwright/test";

test.use({serviceWorkers:"block"});
const storageKey="nicos-world-local-save-v4";

test.afterEach(async ({page})=>{
  expect((await page.pageErrors()).map(e=>e.message)).toEqual([]);
});

test("a daily mission remembers the current question across reload, language changes and a return to Labs",async ({page},info)=>{
  const es=info.project.metadata.language==="es-MX";
  await page.goto("/?play=nico-labs&lang="+(es?"es-MX":"en"));
  await expect(page.locator("[data-mission=discover]")).toBeVisible();
  await page.locator("[data-start-mission]").click();
  const check=page.locator(".nl-check");
  await check.locator("[data-open-check]").click();
  await expect(check.locator("[data-answer]")).toHaveCount(3);
  await check.locator("[data-answer='1']").click();
  const heading=check.locator(".nm-check-head");
  await expect(heading).toContainText("1/3");
  const second=await check.locator("legend").innerText();
  await page.reload();
  await expect(check.locator("legend")).toHaveText(second);
  await expect(heading).toContainText("1/3");
  await page.locator(".world-lang").click();
  await expect(heading).toContainText(es?"Your mission":"Tu misión");
  const translated=await check.locator("legend").innerText();
  await page.locator(".nl-back").click();
  await expect(page.locator("[data-mission=resume]")).toBeVisible();
  await page.locator("[data-start-mission]").click();
  await expect(check.locator("legend")).toHaveText(translated);
  await check.locator("[data-answer='2']").click();
  await expect(heading).toContainText("2/3");
  await check.locator("[data-answer='0']").click();
  await expect(heading).toContainText(es?"Last check":"Último intento");
  const finalScore=(await heading.innerText()).match(/[0-3]\/3/)![0];
  await expect(check.locator("[data-answer]")).toHaveCount(0);
  await page.locator(".nl-back").click();
  const history=page.locator(".nm-history");
  await history.locator("summary").click();
  await expect(history.locator("button")).toHaveCount(1);
  await expect(history.locator("button")).toContainText(finalScore);
  await expect(history.locator("button")).toContainText(es?"Review":"Repaso");
});

test("switching players on one device keeps a paused mission with its original player", async ({page})=>{
  await page.goto("/");
  const labs=page.getByTestId("world-labs");
  const profile=page.locator(".world-profile");
  await labs.click();
  await page.locator("[data-start-mission]").click();
  await page.locator("[data-open-check]").click();
  await page.locator(".nl-check [data-answer='0']").click();
  await expect(page.locator(".nm-check-head")).toContainText("1/3");
  const second=await page.locator(".nl-check legend").innerText();
  await page.locator(".nl-back").click();
  await expect(page.locator("[data-mission=resume]")).toBeVisible();
  await profile.click();
  await page.getByLabel(/^(New friend|Nuevo amigo)$/).fill("Luna");
  await page.getByRole("button",{name:/Add profile|Agregar perfil/}).click();
  await expect(profile).toContainText("Luna");
  await labs.click();
  await expect(page.locator("[data-mission=discover]")).toBeVisible();
  await expect(page.locator(".nm-history")).toHaveCount(0);
  await profile.click();
  await page.getByLabel(/Active profile|Perfil activo/).selectOption({index:0});
  await page.locator(".fw-brand").click();
  await labs.click();
  await expect(page.locator("[data-mission=resume]")).toBeVisible();
  await page.locator("[data-start-mission]").click();
  await expect(page.locator(".nl-check legend")).toHaveText(second);
});

async function buildModel(page:Page) {
  const step=page.locator("[data-model-step]");
  await expect(step).toBeVisible();
  for(let i=0;i<3 && await step.isVisible();i++)await step.click();
  await expect(page.locator('[data-model-solved="yes"]')).toBeVisible();
}
async function solveFactor(page:Page,correct=true){
  const q=page.locator("[data-coach-question]");
  await expect(q).toHaveText(/^\? × \d+ = \d+$/);
  const [,b,c]=(await q.innerText()).match(/^\? × (\d+) = (\d+)$/)!;
  const answer=Number(c)/Number(b);
  expect(Number.isInteger(answer)).toBe(true);
  await page.locator("[data-coach-input]").fill(correct?String(answer):"0");
  await page.locator("[data-coach-check]").click();
  return answer;
}
function misses(page:Page) {
  return page.evaluate(key=>{
    const world=JSON.parse(localStorage.getItem(key)!);
    const p=world.profiles.find((item:{id:string})=>item.id===world.activeProfileId);
    const {mul,sub}=p.dailyMissions.cup;
    return [mul.misses,sub.misses];
  },storageKey);
}

test("Volcán Cup uses the missed factor and requires two fresh correct answers before clearing it",async ({page},info)=>{
  const lang=info.project.metadata.language==="es-MX"?"es-MX":"en";
  await page.goto("/?play=nico-labs&lang="+lang);
  await expect(page.locator("[data-mission=discover]")).toBeVisible();
  await page.evaluate(key=>{
    const world=JSON.parse(localStorage.getItem(key)!);
    const p=world.profiles.find((item:{id:string})=>item.id===world.activeProfileId);
    p.dailyMissions={cup:{
      mul:{a:4,b:3,blank:0,tries:3,correct:1,misses:2,rank:1,at:Date.now()},
      sub:{a:8,b:2,blank:2,tries:2,correct:1,misses:1,rank:0,at:Date.now()},
    }};
    localStorage.setItem(key,JSON.stringify(world));
  },storageKey);
  await page.reload();
  await page.locator("[data-mission=assist] [data-start-mission]").click();
  await expect(page.locator("[data-coach=mul] .nl-model-equation b")).toHaveText(["?","3","12"]);
  await expect(page.locator("[data-coach-start]")).toHaveCount(0);
  await buildModel(page);
  await expect(page.locator(".nl-model-gap")).toHaveText("4");
  await page.locator("[data-coach-start]").click();
  await solveFactor(page,false);
  await buildModel(page);
  await page.locator("[data-coach-next]").click();
  await solveFactor(page);
  await expect(page.locator("[data-coach-retry]")).toBeVisible();
  await expect.poll(()=>misses(page)).toEqual([2,1]);
  await page.locator("[data-coach-retry]").click();
  const first=await solveFactor(page);
  expect(first).not.toBe(4);
  await page.locator("[data-coach-next]").click();
  const second=await page.locator("[data-coach-question]").innerText();
  await expect.poll(()=>misses(page)).toEqual([2,1]);
  await page.reload();
  await expect(page.locator("[data-coach-question]")).toHaveText(second);
  const final=await solveFactor(page);
  expect([first,4]).not.toContain(final);
  const back=page.locator("[data-coach-return]");
  await expect(back).toHaveAttribute("href","/games/nico-volcan-cup/?lang="+lang+"&practice=mul");
  await expect.poll(()=>misses(page)).toEqual([0,1]);
  await back.click();
  await expect(page.locator("#play")).toBeEnabled();
});

test("teachers can find and open a source-linked lesson with bilingual grade and subject filters",async ({page},info)=>{
  const lang=info.project.metadata.language==="es-MX"?"es-MX":"en";
  await page.goto("/school/?teach=money&lang="+lang);
  const guide=page.locator(".curriculum");
  await guide.locator("summary").first().click();
  await expect(guide.locator(".cur-focus a")).toHaveAttribute("href",/Programa_Sintetico_Fase_3\.pdf#page=45$/);
  await guide.locator("summary").last().click();
  await expect(guide.getByRole("status")).toContainText(/224 (of|de) 224/);
  await guide.locator("select").first().selectOption("mapped");
  await guide.locator("select").last().selectOption("mathematics");
  await guide.getByRole("searchbox").fill(lang==="en"?"pesos":"budget");
  const lesson=guide.locator('.cur-result h3 a[href*="teach=money&lesson=2&"]');
  await expect(lesson).toBeVisible();
  await lesson.click();
  await expect(page.locator('[data-unit="2"]')).toHaveAttribute("aria-pressed","true");
  await expect(page.locator("[data-vault-password]")).toHaveCount(0);
});

test("an independent tab keeps stickers on reload and clears them on handoff",async ({page})=>{
  await page.goto("/school/?do=periodic&lang=en");
  const clue=page.locator('[data-guess="2"]');
  await clue.click();
  const count=page.getByText(/★\s*1\s*\/\s*147/).first();
  await expect(count).toBeVisible();
  await page.reload();
  await expect(count).toBeVisible();
  page.once("dialog",dialog=>dialog.accept());
  await page.locator("[data-next-learner]").click();
  await expect(page.getByText(/★\s*0\s*\/\s*147/).first()).toBeVisible();
  expect(await page.evaluate(()=>localStorage.getItem("nicos-world-local-save-v4"))).toBeNull();
});
