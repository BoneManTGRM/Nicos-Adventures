import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";

test.use({ serviceWorkers: "block" });

test("Measure a horizon, launch stars and light, tilt the gas disk and compare two clocks", async ({ page }, info) => {
  const es = info.project.metadata.language === "es-MX";
  if ((page.viewportSize()?.width ?? 0) <= 430) await page.setViewportSize({ width: 320, height: 600 });
  await page.goto("/?play=nico-labs&lab=blackhole&lang=" + (es ? "es-MX" : "en"));
  const lab = page.locator(".nl-blackhole");
  const scene = lab.locator("[data-bh-scene]");
  const finding = lab.locator("[data-bh-finding]");
  const audio = lab.locator("audio");
  const run = lab.locator("[data-bh-run]");
  const range = lab.locator("[data-bh-range]");
  const preset = (value: number) => lab.locator('[data-bh-preset="' + value + '"]').click();
  async function checkScene(number: number, view: string) {
    if (number > 1) await lab.locator('[data-bh-tab="' + number + '"]').click();
    await expect(scene).toHaveAttribute("data-bh-scene", view);
    await expect(page.locator("[data-pick-lesson]")).toHaveValue(String(number));
    expect(new URL(page.url()).searchParams.get("lesson") ?? "1").toBe(String(number));
    const clip=2*(number-1)+Number(es);
    await expect(audio).toHaveAttribute("src",new RegExp("/nl-voice-milo-"+clip+"-[^/]+[.]mp3$"));
    await audio.evaluate((el:HTMLAudioElement)=>{el.preload="metadata";el.load()});
    await expect.poll(()=>audio.evaluate((el:HTMLAudioElement)=>{
      return !el.error && Number.isFinite(el.duration) && el.duration>0;
    })).toBe(true);
    await expect(finding).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  }
  async function finish(outcome?: string) {
    await run.click();
    // Offscreen simulation pauses. Keep it visible even on a short phone viewport.
    await scene.evaluate(c => c.scrollIntoView({ block: "center" }));
    await expect(scene).toHaveAttribute("data-bh-phase", "done", { timeout: 25_000 });
    if (outcome) await expect(scene).toHaveAttribute("data-bh-result", outcome);
  }

  await checkScene(1, "size");
  const listen = lab.locator("[data-bh-listen]");
  await listen.click();
  await expect.poll(() => audio.evaluate((a: HTMLAudioElement) => a.currentTime)).toBeGreaterThan(0.1);
  await listen.click();
  await expect(listen).toHaveAttribute("aria-pressed", "false");
  await preset(5);
  await expect(finding).toContainText("14.8 km");
  await lab.locator("[data-bh-ruler]").click();
  await expect(lab.locator("[data-bh-ruler]")).toHaveAttribute("aria-pressed", "true");
  await preset(10);
  await expect(finding).toContainText("29.5 km");
  await range.press("End");
  await expect(finding).toContainText("88.6 km");
  await lab.locator("[data-bh-ruler]").click();
  const pending = page.waitForEvent("download");
  await lab.locator("[data-bh-save]").click();
  const picture = await pending;
  expect(picture.suggestedFilename()).toBe("Nico-Labs-size.png");
  const png = await readFile(await picture.path());
  expect(png.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1260, 1100]);
  expect(png.length).toBeGreaterThan(30_000);
  const feedback = lab.locator(".bh-challenge").getByRole("status");
  await lab.locator('[data-bh-answer="1"]').click();
  await expect(feedback).toContainText(es ? "5 soles" : "5 Suns");
  await lab.locator('[data-bh-answer="0"]').click();
  await expect(feedback).toContainText("30 km");

  await checkScene(2, "orbit");
  await preset(50);
  await run.click();
  await expect(scene).toHaveAttribute("data-bh-phase", "running");
  await run.click();
  await expect(scene).toHaveAttribute("data-bh-phase", "paused");
  await finish("orbit");
  await expect(run).toHaveText(es ? "Repetir" : "Replay");
  await run.click();
  await expect(scene).toHaveAttribute("data-bh-phase", "running");
  await lab.locator("[data-bh-reset]").click();
  await expect(scene).toHaveAttribute("data-bh-phase", "ready");
  await preset(20);
  await finish("captured");
  await preset(90);
  await finish("escaped");

  await checkScene(3, "light");
  await preset(3.6);
  await finish("escaped");
  await preset(2.6);
  await finish("escaped");
  await expect(finding).toContainText(es ? "vuelta" : "loop");
  await scene.click();
  expect(Number(await range.inputValue())).toBeLessThan(0.2);
  await finish("captured");
  await expect(finding).toContainText(es ? "horizonte" : "horizon");

  await checkScene(4, "glow");
  await preset(0);
  await expect(range).toHaveValue("0");
  await preset(85);
  await expect(finding).toContainText(es ? "otro lado" : "far side");
  const disk = lab.locator("[data-bh-disk]");
  await disk.click();
  await expect(lab.locator("[data-bh-motion]")).toBeDisabled();
  await expect(finding).toContainText(es ? "sombra" : "shadow");
  await disk.click();
  await expect(lab.locator("[data-bh-motion]")).toBeEnabled();

  await checkScene(5, "time");
  await preset(1.1);
  await finish();
  await expect(finding).toContainText("3.0 s");
  await preset(10);
  await finish();
  await expect(finding).toContainText("9.5 s");
  await lab.locator('[data-bh-answer="0"]').click();
  await expect(feedback).toContainText(es ? "3 segundos" : "3 seconds");
  await lab.locator("[data-bh-next]").click();
  await checkScene(1, "size");
  expect(await page.pageErrors()).toEqual([]);
});

test("Five checkpoints in any order unlock a card that survives reload and a language change", async ({ page }, info) => {
  const es = info.project.metadata.language === "es-MX";
  await page.goto("/?play=nico-labs&lab=blackhole&lang=" + (es ? "es-MX" : "en"));
  const progress = page.locator("[data-bh-progress]");
  const award = page.locator("[data-bh-award]");
  const card = award.locator("canvas[data-bh-card]");
  await expect(progress).toContainText(/0\s*\/\s*5/);
  for (const [i, lesson] of [3, 1, 2, 4, 5].entries()) {
    await expect(award).toBeHidden();
    await page.locator('[data-bh-tab="' + lesson + '"]').click();
    const answer = [0, 1, 0, 1, 0][lesson - 1];
    await page.locator('[data-bh-answer="' + answer + '"]').click();
    await expect(progress).toContainText(new RegExp((i + 1) + "\\s*/\\s*5"));
  }
  await expect(card).toBeVisible();
  const pending = page.waitForEvent("download");
  await award.locator("[data-bh-download]").click();
  const download = await pending;
  expect(download.suggestedFilename()).toBe("Nico-Labs-Black-Hole.png");
  const png = await readFile(await download.path());
  expect(png.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 1600]);

  await page.reload();
  await expect(progress).toContainText(/5\s*\/\s*5/);
  await expect(card).toBeVisible();
  const label = await award.locator("[data-bh-download]").innerText();
  await page.locator(".world-lang").click();
  await expect(page.locator("html")).toHaveAttribute("lang", es ? "en" : "es-MX");
  await expect(progress).toContainText(/5\s*\/\s*5/);
  await expect(card).toBeVisible();
  await expect(award.locator("[data-bh-download]")).not.toHaveText(label);
});

test("Compare tracks, scrub a paused flight and score each prediction once", async ({page})=>{
  await page.goto("/?play=nico-labs&lab=blackhole&lesson=2&lang=en");
  const lab=page.locator(".nl-blackhole");
  await lab.locator('[data-bh-tab="2"]').click();
  const scene=lab.locator("[data-bh-scene]");
  const run=lab.locator("[data-bh-run]");
  const pin=lab.locator("[data-bh-pin]");
  await pin.click();
  await lab.locator('[data-bh-preset="90"]').click();
  await expect(pin).toHaveAttribute("aria-pressed","true");
  await run.click();
  await run.click();
  await lab.locator("[data-bh-seek]").press("Home");
  await expect(scene).toHaveAttribute("data-bh-phase","paused");
  await lab.locator("[data-bh-predict]").click();
  await expect(run).toBeDisabled();
  await lab.locator('[data-bh-guess="captured"]').click();
  for(let i=0;i<2;i++){
    await run.click();
    await scene.evaluate(c=>c.scrollIntoView({block:"center"}));
    await expect(scene).toHaveAttribute("data-bh-result","captured",{timeout:25000});
    await expect(lab.locator("[data-bh-predict]")).toContainText("1/7");
  }
  await lab.locator("[data-bh-next-trial]").click();
  await expect(run).toBeDisabled();
});
