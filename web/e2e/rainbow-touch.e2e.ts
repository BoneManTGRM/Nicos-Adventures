import { expect, test } from "@playwright/test";

// A synthetic element.click() misses buttons that move away between down and up.
test.use({ hasTouch: true, contextOptions: { reducedMotion: "reduce" }, serviceWorkers: "block" });

test("each kingdom and the paused flight respond to a single tap", async ({page}, info) => {
  const es = info.project.metadata.language === "es-MX";
  await page.goto("/?play=becca-corner&lang=" + (es ? "es-MX" : "en"));
  await page.getByRole("button", {name: es ? "Misiones" : "Quests", exact: true}).tap();
  const map = page.locator("#rainbows");
  const pins = map.locator(".rr-pin");
  await expect(pins).toHaveCount(7);
  for (let i = 0; i < 7; i++) {
    const pin = pins.nth(i);
    const title = await pin.getAttribute("aria-label");
    await pin.tap();
    await expect(map.locator("h3").first()).toHaveText(title!);
    await expect(map.locator(".rr-challenge")).toHaveCount(3);
    await map.locator(".rr-nav button").first().tap();
  }
  const flight = page.locator("#sky-trail");
  await flight.locator(".bc-bottom .bc-main").tap();
  const pause = flight.getByRole("button", {name: es ? "Pausa" : "Pause", exact: true});
  await pause.tap();
  await flight.locator(".bc-resume").tap();
  await expect(pause).toBeVisible();
});

test("language changes keep the open story page, decision and custom hero", async ({page}) => {
  await page.goto("/?play=story-castle&lang=en");
  await page.locator(".story-choice-grid input[list]").fill("Ari");
  await page.locator(".story-page-turner button").last().tap();
  const choice = page.locator('[data-story-choice="0-1"]');
  await choice.tap();
  const reader = page.locator(".story-reader__text");
  const original = await reader.innerText();
  await page.locator(".world-lang").tap();
  await expect(reader).toContainText("El camino");
  await expect(reader).toContainText("Ari");
  await expect(choice).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".story-print-only h1")).toHaveText("La aventura del faro estelar");
  await page.locator(".story-choice-grid select").first().selectOption("en");
  await expect(reader).toHaveText(original);
  await expect(choice).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});
