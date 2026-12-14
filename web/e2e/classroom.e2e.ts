import { expect, test, type Page } from "@playwright/test";

test.use({ serviceWorkers: "block" });

function workshops(page: Page, language: string) {
  let first = true;
  return async (id: string) => {
    if (first) {
      await page.goto("/?play=nico-labs&lab=" + id + "&lang=" + language);
      first = false;
    } else {
      await page.locator(".nl-back").click();
      await page.locator("#lab-" + id).click();
    }
    await expect(page.locator(".nl-" + id)).toBeVisible();
    expect(new URL(page.url()).searchParams.get("lab")).toBe(id);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  };
}

test.afterEach(async ({page}) => {
  expect((await page.pageErrors()).map(error => error.message)).toEqual([]);
});

test("Moon chart, teacher resources, elapsed time and leap day", async ({page}, info) => {
  const language = info.project.metadata.language;
  const es = language === "es-MX";
  const open = workshops(page, language);
  await open("moon");
  await expect(page.locator('[data-moon-day="28"]')).toBeVisible();
  await page.locator("[data-moon-mode=phases]").click();
  await expect(page.locator("[data-moon-phase]")).toHaveCount(8);
  await page.locator('[data-moon-phase="4"]').click();
  const phase = page.locator(".lm-readout strong");
  await expect(phase).toHaveText(es ? "Luna llena" : "Full Moon");
  await expect(page.locator(".lm-readout")).toContainText("100%");

  await page.locator(".nl-class-open").click();
  const link = page.locator(".nl-share input");
  const url = "https://nicos-world.com/?play=nico-labs&lab=moon&lang=";
  await expect(link).toHaveValue(url + language);
  await page.locator(".nl-class details summary").click();
  await expect(page.locator(".nl-class details p")).toBeVisible();
  await page.locator(".world-lang").click();
  await expect(phase).toHaveText(es ? "Full Moon" : "Luna llena");
  await expect(link).toHaveValue(url + (es ? "en" : "es-MX"));

  await open("clock");
  await expect(page.locator(".nl-class-open")).toHaveAttribute("aria-expanded", "false");
  await page.locator("[data-mode=elapsed]").click();
  await page.locator('[data-change="5"]').click();
  await expect(page.locator(".nt-elapsed [role=status]")).toContainText("1 h 30 min");

  await open("calendar");
  await page.locator("[data-action=leap]").click();
  await expect(page.locator('[data-day="29"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".ncal-facts")).toContainText("366");
  await page.locator('[data-jump="1"]').click();
  await expect(page.locator('[data-day="1"]')).toHaveAttribute("aria-pressed", "true");
});

test("Match a half, count equal groups, and move the ruler by a millimeter", async ({page}, info) => {
  const open = workshops(page, info.project.metadata.language);
  await open("fractions");
  await page.locator("[data-fraction-mode=match]").click();
  await page.locator('[data-plate=B] [data-piece="0"]').click();
  await page.locator('[data-plate=B] [data-piece="1"]').click();
  await page.locator("[data-action=check]").click();
  await expect(page.locator(".nf-sign")).toHaveText("=");

  await open("numbers");
  await page.locator("[data-number-mode=arrays]").click();
  await page.locator("[data-practice=true]").click();
  await page.locator(".nn-actions input").fill("12");
  await page.locator("[data-action=check]").click();
  await expect(page.locator(".nm-feedback")).toHaveAttribute("data-win", "true");
  await expect(page.locator(".nn-equation")).toHaveText("3 × 4 = 12");

  await open("measure");
  await expect(page.locator(".nm-reading output")).toHaveText("3 cm");
  await page.locator("[data-unit=mm]").click();
  await page.locator("[data-move=more]").click();
  await expect(page.locator(".nm-reading output")).toHaveText("31 mm");
});

test("Experiment with soil and runoff, then enter and undo a class vote", async ({page}, info) => {
  const open = workshops(page, info.project.metadata.language);
  await open("plants");
  await page.locator("[data-plant-mode=grow]").click();
  await page.locator("[data-soil=dry]").click();
  await page.locator("[data-grow]").click();
  await expect(page.locator(".nlb-check")).toBeVisible();
  await expect(page.locator(".nln-note")).toHaveAttribute("data-stage", "0");
  await page.locator("[data-soil=damp]").click();
  await page.locator("[data-grow]").click();
  await expect(page.locator(".nln-note")).toHaveAttribute("data-stage", "1");

  await open("water");
  const runoff = page.locator(".nlw-gauge strong").last();
  await expect(runoff).toContainText("→ 3");
  await page.locator("[data-surface=paving]").click();
  await expect(runoff).toContainText("→ 9");

  await open("graphs");
  await page.locator("[data-survey=class]").click();
  const votes = page.locator(".nv-total output");
  await expect(votes).toHaveText("0");
  await page.locator("[data-vote=plus]").first().click();
  await expect(votes).toHaveText("1");
  await page.locator("[data-graph=undo]").click();
  await expect(votes).toHaveText("0");
});

test("Find a story clue, change subject and tense, then navigate the map", async ({page}, info) => {
  const language = info.project.metadata.language;
  const open = workshops(page, language);
  await open("reading");
  await page.locator(".nw-clue button").click();
  await expect(page.locator(".nw-passage [data-clue=true]")).toHaveCount(1);
  await page.locator('[data-answer="1"]').click();
  await expect(page.locator(".nw-next")).toBeVisible();

  await open("sentences");
  await page.locator('[data-count="2"]').click();
  await page.locator('[data-tense="2"]').click();
  await page.locator("[data-translate]").click();
  const en = "Two cats will sing at the beach.";
  const mx = "Dos gatos cantarán en la playa.";
  await expect(page.locator(".nw-sentence")).toHaveText(language === "en" ? en : mx);
  await expect(page.locator(".nw-translation")).toHaveText(language === "en" ? mx : en);

  await open("map");
  await expect(page.locator(".nmap-location")).toContainText("B4");
  await page.locator("[data-move=north]").click();
  await expect(page.locator(".nmap-location")).toContainText("B3");
});
