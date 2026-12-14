import { test, expect } from "@playwright/test";

test("run to an egg, use a family clue, race again and keep a hatchling in the valley", async ({page}, info) => {
  const lang = info.project.metadata.language;
  const key = "nicos-world-local-save-v4";
  await page.goto("/");
  await expect(page.locator(".fw-brand")).toBeVisible();
  // Use a returning explorer. destination-guide.e2e covers the first trip over the bridge.
  const stars = await page.evaluate(({key, lang}) => {
    const store = JSON.parse(localStorage.getItem(key)!);
    const player = store.profiles[0];
    player.language = lang;
    player.selectedSection = "dinosaur-valley";
    player.sectionVisits["dinosaur-valley"] = 1;
    localStorage.setItem(key, JSON.stringify(store));
    return player.stars;
  }, { key, lang });
  await page.reload();
  const dash = page.locator(".dd");
  await expect(dash).toContainText(lang === "es-MX" ? "Dinocarrera" : "Dino Dash");
  await expect(dash.locator("[data-dash-runner]")).toHaveCount(6);
  await dash.locator("[data-dash-runner=stegosaurus]").click();
  await dash.locator("[data-dash-start=run]").click();
  await dash.locator("[data-dash-pause]").click();
  await expect(dash).toHaveAttribute("data-paused", "true");
  await dash.locator("[data-dash-pause]").click();
  await dash.locator("[data-dash-move=duck]").click();
  await expect(dash).toHaveAttribute("data-dash", "hint");
  for (let i = 0; i < 6; i++) {
    await expect(dash).toHaveAttribute("data-dash", /^(approach|hint)$/);
    const log = await dash.locator("[data-dash-obstacle]").getAttribute("data-dash-obstacle") === "log";
    if (i === 0) await dash.press("ArrowUp");
    else await dash.locator(log ? "[data-dash-move=jump]" : "[data-dash-move=duck]").click();
  }
  await expect(dash).toHaveAttribute("data-dash", "nest");
  const other = dash.locator("[data-dash-match]:not([data-dash-match=trex])").first();
  await other.click();
  await expect(other).toBeDisabled();
  await dash.locator("[data-dash-match=trex]").click();
  await expect(dash.locator("[data-dash-hatched=trex]")).toBeVisible();
  await expect(page.locator(".world-score")).toHaveText(String(stars + 1));
  await dash.locator("[data-dash-home]").click();
  await dash.locator("[data-dash-start=step]").click();
  await expect(dash).toHaveAttribute("data-dash","approach");
  await page.reload();
  await expect(dash.locator("[data-dash-runner=trex] b")).toHaveText("★");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
});
