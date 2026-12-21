import { expect, test } from "@playwright/test";

test.use({ serviceWorkers:"block" });

test("Only the player opens Pause during a rally", async ({page,hasTouch}, info) => {
  const now=Date.now();
  await page.clock.install({time:now});
  await page.clock.pauseAt(now+1000);
  await page.goto("/games/comet-quest/?lang="+info.project.metadata.language);
  const overlay=page.locator("#overlay"), score=page.locator("#score");
  const press=async (selector:string) => {
    const control=page.locator(selector);
    if (hasTouch) await control.tap();
    else await control.click();
  };
  const blur=()=>page.evaluate(()=>{ window.dispatchEvent(new Event("blur")); });
  const hide=async (hidden:boolean)=>page.evaluate(hidden=>{
    if (hidden) Object.defineProperty(document,"hidden",{configurable:true,value:true});
    else Reflect.deleteProperty(document,"hidden");
    document.dispatchEvent(new Event("visibilitychange"));
  },hidden);

  await press("#launch");
  await page.clock.runFor(2000);
  await expect(page.locator("#rescue")).toBeVisible();
  // Earn an actual safety net so deliberately idle input cannot end the
  // game mid-test. The visible Pause panel still needs a player action.
  await press("#rescue");
  const number=Number((await page.locator(".quiz h2").innerText()).match(/\d+/)![0]);
  await press('[data-answer="'+(number+1)+'"]');
  await press("#continue");
  await page.clock.runFor(1100);
  await expect(page.locator("#playtime")).toBeVisible();
  const opening=await score.innerText();
  for (let i=0;i<3;i++) {
    await press("#board");
    await blur();
    await page.clock.runFor(2000);
    expect(await overlay.isVisible()).toBe(false);
  }
  expect(await score.innerText()).not.toBe(opening);

  await hide(true);
  const before=await score.innerText();
  await page.clock.runFor(6000);
  await hide(false);
  expect(await score.innerText()).toBe(before);
  expect(await overlay.isVisible()).toBe(false);
  await page.clock.runFor(6000);
  expect(await score.innerText()).not.toBe(before);

  await press("#pause");
  await hide(true);
  await hide(false);
  await expect(page.locator(".pause #close")).toBeVisible();
  await press("#close");
  await blur();
  await page.clock.runFor(1500);
  await expect(overlay).toBeHidden();
  expect(await page.pageErrors()).toEqual([]);
});

test("Comet Quest launches from Math, coaches a missed answer and returns in the selected language", async ({page}, info) => {
  const es = info.project.metadata.language==="es-MX";
  const lang = es?"es-MX":"en";
  await page.goto("/?play=nico-labs&lang="+lang);
  const card=page.getByTestId("labs-comet-quest");
  await expect(card).toContainText(es?"Misión Cometa":"Comet Quest");
  await page.locator('[data-topic="science"]').click();
  await expect(card).toHaveCount(0);
  await page.locator('[data-topic="math"]').click();
  await expect(card).toHaveAttribute("href","/games/comet-quest/?lang="+lang);
  await card.click();
  await expect(page.locator("#launch")).toBeInViewport();
  await page.locator("#map").click();
  await expect(page.locator(".tile:disabled")).toHaveCount(11);
  await expect(page.locator(".stage[aria-current]")).toHaveAttribute("data-level","1");
  await page.locator('[data-page="1"]').click();
  await expect(page.locator('[data-level="24"]')).toBeDisabled();
  await expect(page.locator(".stage")).toHaveCount(12);
  await page.locator('[data-page="0"]').click();
  await expect(page.locator('[data-level="1"]')).toBeEnabled();
  await page.locator("#close").click();
  await page.locator("#launch").press("Enter");
  const prompt = page.locator(".quiz h2");
  const rescue=page.locator("#rescue");
  await expect(rescue).toHaveText(es?"Mate":"Math");
  await expect(page.locator("#finish")).toBeHidden();
  const firstHit=await page.locator("#score").innerText();
  // The paddle and bricks remain in play even with a rescue waiting.
  await expect(page.locator("#score")).not.toHaveText(firstHit);
  await expect(page.locator("#lives svg:not(.dim)")).toHaveCount(3);
  await expect(prompt).toHaveCount(0);
  await page.keyboard.press("r");
  await expect(prompt).toContainText(es?"después":"after");
  const n = Number((await prompt.innerText()).match(/\d+/)![0]);
  await page.locator("#language").click();
  await expect(prompt).toContainText(es?"after":"después");
  await expect(prompt).toContainText(String(n));
  await expect(page.locator(".choice")).toHaveCount(4);
  const right = '[data-answer="'+(n+1)+'"]';
  await page.locator(".choice:not("+right+")").first().click();
  await expect(page.locator(".wrong")).toBeDisabled();
  await page.locator("#playOn").click();
  await expect(prompt).toHaveCount(0);
  await rescue.click();
  await expect(prompt).toContainText(String(n));
  await expect(page.locator(".wrong")).toBeDisabled();
  await expect(page.locator(".feedback")).toContainText(es?"number line":"recta numérica");
  await expect(page.locator(".model .hole")).toHaveText("?");
  await page.locator(".choice:enabled:not("+right+")").first().click();
  await expect(page.locator(".feedback")).toContainText(n+" + 1 = "+(n+1));
  await page.locator(right).click();
  await expect(page.locator(".right")).toBeDisabled();
  await expect(page.locator("#gems svg:not(.dim)")).toHaveCount(1);
  await expect(page.locator(".reward")).toContainText(es?"90 seconds":"90 segundos");
  await page.locator("#continue").click();
  await expect(page.locator("#playtime")).toContainText("1:30");
  await page.locator("#pause").click();
  await expect(page.locator("#close")).toBeVisible();
  const time=await page.locator("#clock").textContent();
  await page.locator("#close").click();
  await expect(page.locator("#clock")).toHaveText(time!);
  await expect(page.locator("#playLabel")).toHaveText(es?"Free play":"Juego libre");
  await page.locator("#labs").click();
  await expect(page.locator('[data-topic="math"]')).toHaveAttribute("aria-pressed","true");
  await expect(card).toContainText(es?"Comet Quest":"Misión Cometa");
  expect(await page.pageErrors()).toEqual([]);
});

test("Practice opens every skill, remembers hints and counts an independent review", async ({page}, info) => {
  await page.goto("/games/comet-quest/?lang="+info.project.metadata.language);
  await page.locator("#practice").click();
  await page.locator('button[data-world="3"]').click();
  await page.locator('[data-skill="19"]').click();
  const question=await page.locator(".quiz h2").textContent();
  const [part,whole,total]=question!.match(/\d+/g)!.map(Number);
  await page.locator("#hint").click();
  await expect(page.locator(".model .take")).toHaveCount(part);
  await expect(page.locator(".model i")).toHaveCount(total);
  await expect(page.locator("#practice sup")).toHaveText("1");
  await page.reload();
  await page.locator("#practice").click();
  await page.locator("#review").click();
  await expect(page.locator(".quiz h2")).toHaveText(question!);
  await page.locator('[data-answer="'+(total/whole*part)+'"]').click();
  await page.locator("#continue").click();
  await expect(page.locator(".recap")).toContainText("1 / 1");
  await expect(page.locator("#practice sup")).toHaveCount(0);
  await page.locator("#close").click();
  await expect(page.locator("#score")).toHaveText("00000");
  await page.locator("#map").click();
  await expect(page.locator(".tile:enabled")).toHaveCount(1);
  expect(await page.pageErrors()).toEqual([]);
});

test("An independent answer powers the comet and the speed setting survives a reload", async ({page}, info) => {
  const now=Date.now();
  await page.clock.install({time:now});
  await page.clock.pauseAt(now+1000);
  await page.goto("/games/comet-quest/?lang="+info.project.metadata.language);
  await page.locator("#pals").click();
  await expect(page.locator("#close")).toBeInViewport({ratio:0.99});
  await page.locator("#close").click();
  await page.locator("#help").click();
  await page.locator('[data-pace="0"]').click();
  await page.locator("#close").click();
  await page.locator("#launch").press("Enter");
  await page.locator("#rescue").click();
  const n=Number((await page.locator(".quiz h2").innerText()).match(/\d+/)![0]);
  await page.locator('[data-answer="'+(n+1)+'"]').click();
  await expect(page.locator(".picks button")).toHaveCount(4);
  await page.locator("#morePowers").click();
  await expect(page.locator(".catalog button")).toHaveCount(14);
  await expect(page.locator('[data-power="heart"]')).toHaveCount(0);
  await page.locator("#close").click();
  await page.locator("#fire").click();
  // Bricks consume charges as soon as the ball reaches them.
  await expect(page.locator("#rally")).toContainText("×3");
  // Include the 950 ms launch delay before measuring three seconds of play.
  await page.clock.runFor(4200);
  await expect(page.locator("#playtime")).toBeVisible();
  await expect(page.locator("#clock")).toHaveText(/1:2[0-7]/);
  await expect(page.locator("#lives svg:not(.dim)")).toHaveCount(3);
  await expect(page.locator(".quiz")).toHaveCount(0);
  await expect(page.locator("#finish")).toBeHidden();
  await page.reload();
  await page.locator("#pause").click();
  await expect(page.locator('[data-pace="0"]')).toHaveAttribute("aria-pressed","true");
  expect(await page.pageErrors()).toEqual([]);
});

test("A power can be chosen from the full collection and carried through a pause", async ({page},info)=>{
  const es=info.project.metadata.language==="es-MX";
  await page.goto("/games/comet-quest/?lang="+info.project.metadata.language);
  await page.locator("#help").click();
  await page.locator("#guide").click();
  await expect(page.locator(".catalog .power-card")).toHaveCount(15);
  await page.locator("#toHelp").click();
  await page.locator("#close").click();
  await page.locator("#launch").click();
  await page.locator("#rescue").click();
  const n=Number((await page.locator(".quiz h2").innerText()).match(/\d+/)![0]);
  await page.locator('[data-answer="'+(n+1)+'"]').click();
  await page.locator("#morePowers").click();
  await page.locator('[data-power="magnet"]').click();
  await expect(page.locator("#pickup")).toContainText(es?"Imán":"Magnet");
  await expect(page.locator("#rally")).toContainText("18s");
  await page.locator("#pause").click();
  await expect(page.locator("#pickup")).toBeHidden();
  await page.locator("#close").click();
  await expect(page.locator("#rally")).toBeVisible();
  await expect(page.locator("#clock")).toHaveText("1:30");
  expect(await page.pageErrors()).toEqual([]);
});

test("Math opens once after active play and is always easy to find before a rescue", async ({page,hasTouch},info)=>{
 const es=info.project.metadata.language==="es-MX";
 const now=Date.now();
 await page.clock.install({time:now});
 await page.clock.pauseAt(now+1000);
 await page.goto("/games/comet-quest/?lang="+(es?"es-MX":"en"));
 const press=async (selector:string)=>{
   const button=page.locator(selector);
   if(hasTouch)await button.tap();
   else await button.click();
 };
 const question=page.locator(".quiz h2");
 await press("#launch");
 await expect(page.locator("#rescue")).toHaveText(es?"Mate":"Math");
 await page.clock.runFor(7000);
 await expect(question).toHaveCount(0);
 await press("#pause");
 await page.clock.runFor(30000);
 await expect(question).toHaveCount(0);
 await press("#close");
 await page.clock.runFor(18000);
 await expect(question).toBeVisible();
 const text=await question.innerText();
 await press("#playOn");
 await page.clock.runFor(900);
 await expect(question).toHaveCount(0);
 await press("#rescue");
 await expect(question).toHaveText(text);
 const number=Number(text.match(/\d+/)![0]);
 await expect(page.locator(".choice")).toHaveCount(4);
 await press('[data-answer="'+(number+1)+'"]');
 await expect(page.locator("#gems svg:not(.dim)")).toHaveCount(1);
 await expect(page.locator(".reward")).toContainText(es?"90 segundos":"90 seconds");
 expect(await page.pageErrors()).toEqual([]);
});
