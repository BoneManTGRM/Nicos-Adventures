import { test, expect, type Page } from "@playwright/test";

test.beforeEach(async ({ page }, info) => {
  await page.goto("/?play=animal-forest");
  await expect(page.locator(".safari-target")).toHaveCount(4);
  if (info.project.metadata.language === "es-MX") {
    await page.getByRole("button", { name: "Cambiar a español de México" }).click();
    await expect(page.locator(".safari-clue button")).toHaveText("Ayuda");
  }
});

async function finishTrail(page: Page) {
  const targets = page.locator(".safari-target");
  const seen = new Set<string>();
  for (let i = 0; i < 4; i++) {
    await page.locator(".safari-clue>button").click();
    const clue = await page.locator(".af-tip").innerText();
    const names = await targets.evaluateAll((els) => els.map((el) => el.getAttribute("aria-label")!));
    const answer = names.findIndex((name) => clue.endsWith(name + "."));
    expect(answer).toBeGreaterThanOrEqual(0);
    seen.add(names[answer]);
    if (!i) {
      const other = targets.nth((answer + 1) % 4);
      await other.click();
      await expect(other).toHaveAttribute("data-answer", "wrong");
    }
    await targets.nth(answer).click();
    await expect(targets.nth(answer)).toHaveAttribute("data-answer", "correct");
    if (i < 3) await page.locator(".af-next button").first().click();
  }
  expect(seen.size).toBe(4);
  await expect(page.locator(".safari-stamp")).toBeVisible();
}

test("Animal Forest saves a stamp, awards it once and starts the next trail", async ({ page }) => {
  const stars = page.locator(".animal-field-dashboard strong").last();
  await finishTrail(page);
  await expect(stars).toHaveText("6");
  await page.reload();
  await expect(page.locator(".af-trail-title span")).toContainText("1/9");
  await expect(page.locator(".af-collection>header strong")).toHaveText("4/32");
  await finishTrail(page);
  await expect(stars).toHaveText("6");
  await page.locator(".af-next button").first().click();
  await expect(page.locator("[data-habitat-art]")).toHaveAttribute("data-habitat-art", "Ocean");
  await page.locator('[data-forest-tab="missions"]').click();
  await page.locator(".field-mission-grid article.ready button").first().click();
  await expect(stars).toHaveText("8");
});

test("Animal Forest guide keeps favorites, discoveries and the bottom bar clear", async ({ page }) => {
  const guide = page.locator('[data-forest-tab="guide"]');
  await guide.click();
  const ocean = page.locator('button[data-habitat="Ocean"]');
  await ocean.press("Enter");
  const cards = page.locator(".fw-creature-card");
  await expect(cards).toHaveCount(4);
  await cards.first().locator(".animal-open-spotlight").click();
  await expect(page.locator("dialog[open]")).toBeVisible();
  await page.locator(".animal-field-station__discover").click();
  await expect(cards.first()).toHaveClass(/is-discovered/);
  await cards.first().locator(".af-heart").click();
  await expect(cards.first().locator(".af-heart")).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await guide.click();
  await page.locator(".af-filters button").last().click();
  await expect(cards).toHaveCount(1);
  await expect(cards).toHaveAttribute("data-id", "blue-whale");
  await expect(cards).toHaveClass(/is-discovered/);
  const root = page.locator("#root");
  const nav = page.locator(".fw-bottom-nav");
  if (await nav.isVisible()) {
    const bar = await nav.boundingBox();
    const view = await root.boundingBox();
    expect(view!.height + view!.y).toBeLessThanOrEqual(bar!.y);
  }
  expect(await root.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
  await page.locator('[data-forest-tab="quiz"]').click();
  await page
    .locator(".animal-quiz__answers button")
    .filter({ hasText: /Octopus|Pulpo/i })
    .click();
  await page.locator(".animal-generate-button").click();
  await expect(page.locator(".af-collection>header strong")).toHaveText("2/32");
  await page.locator(".fw-brand").click();
  await expect(guide).toHaveCount(0);
});
