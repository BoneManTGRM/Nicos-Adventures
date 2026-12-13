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

test("habitat motion leaves every tap target in place and respects reduced motion", async ({ page }) => {
  const ocean = page.locator('button[data-habitat="Ocean"]');
  await ocean.click();
  const whale = page.locator('.safari-target[data-species="blue-whale"]');
  await expect(whale).toBeVisible();
  await expect(whale).toHaveAttribute("data-pose", "swim");
  const isSwimming = () =>
    whale.locator("i").evaluate((el) => getComputedStyle(el).animationName === "af-swim");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect.poll(isSwimming).toBe(true);
  const targets = page.locator(".safari-target");
  const bounds = () =>
    targets.evaluateAll((nodes) =>
      nodes.map((el) => {
        const { x, y, width, height } = el.getBoundingClientRect();
        return { x, y, width, height };
      }),
    );
  const before = await bounds();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(isSwimming).toBe(false);
  await expect(page.locator(".safari-play .af-air")).toBeHidden();
  expect(await bounds()).toEqual(before);

  await page.locator('[data-forest-tab="guide"]').click();
  await page.locator('[data-id="blue-whale"] .animal-open-spotlight').click();
  const portrait = page.locator(".af-dialog .local-wildlife-art");
  await expect(portrait.locator("canvas")).toHaveAttribute("data-art-state", "ready");
  await page.locator(".animal-field-station__movements button").nth(1).click();
  await expect(portrait).toHaveAttribute("data-motion", "leap");
  await expect(portrait.locator("canvas")).toHaveCSS("animation-name", "none");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(portrait.locator("canvas")).toHaveCSS("animation-name", "wildlife-dive");
  await page.locator(".animal-field-station__actions button").last().click();
  await expect(portrait).toHaveAttribute("data-pose", "float");
  await expect(portrait).toHaveAttribute("data-motion", "idle");
});

test("the clue fits in landscape and Guide reveals the selected habitat on a small phone", async ({
  page,
}) => {
  await page.setViewportSize({ width: 844, height: 390 });
  const mountains = page.locator('button[data-habitat="Mountains"]');
  await mountains.click();
  await expect(page.locator(".safari-clue")).toBeInViewport({ ratio: 0.99 });
  await expect(page.locator(".animal-forest-illustration__art")).toBeInViewport({ ratio: 0.99 });
  await page.setViewportSize({ width: 320, height: 568 });
  await page.locator('[data-forest-tab="guide"]').click();
  await expect(mountains).toBeInViewport({ ratio: 0.99 });
  await expect(page.locator(".fw-creature-card")).toHaveCount(4);
  await expect(page.locator(".af-tabs")).toBeInViewport({ ratio: 0.99 });
});

test("Animal Forest shows the habitat through animal silhouettes in Safari and the Guide", async ({ page }) => {
  // These are gaps between limbs, not white markings. Coordinates are in the
  // original 320px cells, before the Guide adds 3.5% padding on each side.
  const gaps = {
    sloth: [[265, 118]],
    "poison-dart-frog": [[213, 224], [157, 249], [110, 264], [226, 265]],
    "giant-pacific-octopus": [[75, 256], [140, 238], [197, 249], [248, 241]],
    lion: [[108, 109]],
    "african-elephant": [[65, 146]],
    giraffe: [[222, 230]],
    meerkat: [[132, 279]],
    roadrunner: [[123, 284]],
    "gila-monster": [[205, 254]],
    axolotl: [[271, 163]],
    flamingo: [[179, 200], [136, 110]],
    platypus: [[193, 271], [256, 259]],
    "snow-leopard": [[171, 278], [238, 266]],
    "mountain-goat": [[98, 47], [105, 45]],
  };

  // Safari uses the animated CSS sprite, independently of the canvas renderer.
  for (const [habitat, id] of [
    ["Jungle", "poison-dart-frog"],
    ["Ocean", "giant-pacific-octopus"],
    ["Savanna", "african-elephant"],
  ] as const) {
    await page.locator(`button[data-habitat="${habitat}"]`).click();
    const sprite = page.locator(`.safari-target[data-species="${id}"] i`);
    const alpha = await sprite.evaluate(async (node, points) => {
      const url = getComputedStyle(node).maskImage.match(/^url\(["']?(data:image\/svg\+xml,[^"']+)["']?\)$/)?.[1];
      if (!url) throw new Error("Missing Safari silhouette");
      const image = new Image();
      image.src = url;
      await image.decode();
      const mask = document.createElement("canvas");
      mask.width = mask.height = 320;
      const ctx = mask.getContext("2d")!;
      ctx.drawImage(image, 0, 0);
      return [[160, 152], ...points].map(([x, y]) => ctx.getImageData(x, y, 1, 1).data[3]);
    }, gaps[id]);
    expect(alpha, id).toEqual([255, ...gaps[id].map(() => 0)]);
  }

  await page.locator('[data-forest-tab="guide"]').click();
  await page.locator('button[data-habitat="All"]').click();
  await expect(page.locator('.animal-card-v2 [data-art-state="ready"]')).toHaveCount(32);
  for (const [id, points] of Object.entries(gaps)) {
    const alpha = await page.locator(`.animal-card-v2[data-id="${id}"] canvas`).evaluate((node, coords) => {
      const ctx = (node as HTMLCanvasElement).getContext("2d")!;
      const padded = (n: number) => Math.round(11.2 + n * .93);
      return coords.map(([x, y]) => ctx.getImageData(padded(x), padded(y), 1, 1).data[3]);
    }, points);
    alpha.forEach((value, i) => expect(value, `${id} gap at ${points[i]}`).toBeLessThan(8));
  }
});
