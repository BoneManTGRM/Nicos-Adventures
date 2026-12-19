import { expect, test } from "@playwright/test";

test.use({ serviceWorkers: "block" });

test("Nico Labs is open from home and Create, with 32 bilingual workshops", async ({ page }, info) => {
  const es = info.project.metadata.language === "es-MX";
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto(es ? "/?lang=es-MX" : "/?lang=en");
  await page.getByTestId("world-labs").click();
  const grid = page.locator(".nl-grid");
  await expect(grid.getByRole("button")).toHaveCount(32);
  await expect.poll(() => grid.locator("img").evaluateAll(imgs =>
    imgs.filter(i => (i as HTMLImageElement).naturalWidth > 0).length)).toBe(32);

  async function enter(id: string) {
    await page.locator("#lab-" + id).click();
    await expect(page.locator(".nl-" + id)).toBeVisible();
    await expect(page.locator("#nl-title")).toBeFocused();
    await expect(page.locator(".nl-pair strong")).toHaveText(es ? "Para hacer juntos" : "Try it together");
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  }
  async function back(id: string) {
    await page.locator(".nl-back").click();
    await expect(page.locator("#lab-" + id)).toBeFocused();
  }

  await enter("planet");
  await page.locator(".nl-planet-swatch").nth(1).click();
  await page.locator(".world-lang").click();
  await expect(page.locator("#nl-title")).toHaveText(es ? "Planet Maker" : "Crea planetas");
  await expect(page.locator(".nl-planet-swatch").nth(1)).toHaveAttribute("aria-pressed", "true");
  await page.locator(".world-lang").click();
  await back("planet");

  await enter("creature");
  const current = await page.locator(".nc-picture [data-card-art]").getAttribute("aria-label");
  await page.locator(".nc-actions button").first().click();
  await expect(page.locator(".nc-picture [data-card-art]")).not.toHaveAttribute("aria-label", current!);
  await back("creature");

  await enter("drawbot");
  await page.locator('[data-action="clear"]').click();
  await page.locator('[data-block="step"]').click();
  await expect(page.locator(".db-sheet line")).toHaveCount(1);
  await back("drawbot");

  await enter("camera");
  await page.locator(".nl-cam-powers button").nth(1).click();
  await expect(page.locator(".nl-cam-powers button").nth(1)).toHaveAttribute("aria-pressed", "true");
  await page.locator(".nl-camera canvas").press("ArrowLeft");
  await back("camera");

  await enter("sound");
  const step = page.locator(".nl-sound-step").first();
  await expect(page.locator(".nl-sound-step")).toHaveCount(48);
  await step.click();
  await expect(step).toHaveAttribute("aria-pressed", "false");
  await back("sound");

  await enter("gravity");
  await page.locator(".nl-gravity-drop").click();
  await expect(page.locator(".nl-gravity-summary")).toContainText("2.94 s");
  await back("gravity");

  await enter("light");
  await page.locator(".nl-light-channel button").first().click();
  await expect(page.locator(".nl-light-readout")).toContainText("#FFFFFF");
  await back("light");

  await enter("stars");
  await page.locator(".nl-stars-sky").press("Enter");
  await expect(page.locator(".nl-stars-edit button").first()).toBeEnabled();
  await back("stars");

  await page.locator(".fw-brand").click();
  await expect(page.locator("#atlas-places").getByRole("button", { name: /^Nico Labs/ })).toContainText(es ? "Visitado" : "Visited");
  await page.getByTestId("world-create").click();
  await page.locator('[data-menu-destination="nico-labs"]').click();
  await expect(grid).toBeVisible();
  expect(errors).toEqual([]);
});

test("a direct lab link can be opened and left", async ({page}) => {
  await page.goto("/?play=nico-labs");
  await expect(page.locator(".nl-grid")).toBeVisible();
  await page.locator(".fw-brand").click();
  await expect(page.getByTestId("world-labs")).toBeVisible();
  await expect(page.locator("#atlas-places").getByRole("button", { name: /^Nico Labs/ })).toContainText(/Visited|Visitado/);
  expect(new URL(page.url()).searchParams.has("play")).toBe(false);
});

test("a camera link opens all four pages of powers and preserves editable layers", async ({page}, info) => {
  const lang = info.project.metadata.language;
  await page.goto("/?play=nico-labs&lab=camera&lang=" + lang);
  const camera = page.locator(".nl-camera");
  const choices = camera.locator(".nl-cam-powers button");
  const layers = camera.locator(".nl-cam-layers button");
  const ids: string[] = [];
  for (const count of [8, 8, 8, 4]) {
    await expect(choices.locator("img")).toHaveCount(count);
    ids.push(...await choices.evaluateAll(items => items.map(item => item.dataset.power!)));
    await camera.locator(".nl-cam-pages button").last().click();
  }
  expect(new Set(ids).size).toBe(28);
  await camera.locator("[data-power=firedragon]").click();
  await camera.locator("[data-panel=style]").click();
  await expect(camera.locator(".nl-cam-save")).toBeEnabled();
  const canvas = camera.locator("canvas");
  const pixels = () => canvas.evaluate(c => (c as HTMLCanvasElement).toDataURL("image/png"));
  const original = await pixels();
  const glow = camera.locator(".nl-cam-style input").last();
  await glow.press("Home");
  await expect(glow).toHaveValue("0");
  expect(await pixels() !== original).toBe(true);
  await camera.locator("[data-action=undo]").click();
  expect(await pixels() === original).toBe(true);
  await camera.locator(".nl-cam-colors button").nth(2).click();
  await camera.locator("[data-panel=layers]").click();
  await camera.locator("[data-action=duplicate]").click();
  await expect(layers).toHaveCount(2);
  await camera.locator("[data-action=down]").click();
  await expect(layers.first()).toHaveAttribute("aria-pressed", "true");
  await camera.locator("[data-action=delete]").click();
  await expect(layers).toHaveCount(1);
  await camera.locator("[data-action=undo]").click();
  await expect(layers).toHaveCount(2);
  await page.locator(".world-lang").click();
  await expect(layers.first()).toHaveAccessibleName(lang === "en" ? "1 Dragón" : "1 Dragon");
  await page.locator(".nl-back").click();
  await expect(page.locator("#lab-camera")).toBeFocused();
  expect(new URL(page.url()).searchParams.has("lab")).toBe(false);
  await page.locator("#lab-gravity").click();
  await expect(page.locator(".nl-gravity")).toBeVisible();
  expect(new URL(page.url()).searchParams.get("lab")).toBe("gravity");
  await page.locator(".fw-brand").click();
  await expect(page.getByTestId("world-labs")).toBeVisible();
  expect(new URL(page.url()).searchParams.has("lab")).toBe(false);
});

test("Gravity Lab offers all eight planets and compares jumps", async ({page}) => {
  await page.goto("/?play=nico-labs&lab=gravity");
  await page.locator(".nl-gravity-choice button").first().click();
  const worlds = page.locator(".ng-dialog [data-world]");
  await expect(worlds).toHaveCount(14);
  expect(await worlds.evaluateAll(items => items.map(i => i.dataset.world))).toEqual(expect.arrayContaining([
    "Mercury", "Venus", "Earth", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune",
  ]));
  await page.locator('[data-world="Jupiter"]').click();
  await page.locator('[data-mode="jump"]').click();
  await page.locator(".ng-rates button").last().click();
  await page.locator(".nl-gravity-drop").click();
  await expect(page.locator(".nl-gravity-summary")).toContainText("0.19 m");
  await expect(page.locator(".nl-gravity-summary")).toContainText("2.78 m");
  await page.locator(".ng-timeline input").press("Home");
  await expect(page.locator(".nl-gravity-summary")).toHaveCount(0);
});

test("Draw Bot can remix a design in neon and undo a change", async ({page}) => {
  await page.goto("/?play=nico-labs&lab=drawbot");
  const tabs = page.locator(".db-tools button");
  await tabs.nth(1).click();
  await expect(page.locator(".db-designs button")).toHaveCount(16);
  await page.locator(".db-designs button").nth(1).click();
  await expect(page.locator(".db-sheet line")).toHaveCount(5);
  await tabs.nth(2).click();
  await page.locator(".db-ink button").nth(3).click();
  await expect(page.locator(".db-sheet")).toHaveAttribute("data-night", "true");
  await tabs.first().click();
  await page.locator("[data-action=undo]").click();
  await expect(page.locator(".db-sheet")).toHaveAttribute("data-night", "false");
  await page.locator("[data-action=redo]").click();
  await expect(page.locator(".db-sheet")).toHaveAttribute("data-night", "true");
});

test("Nico's field guide preserves the chosen baseline after a dial change", async ({page},info) => {
  const es = info.project.metadata.language === "es-MX";
  await page.goto("/?play=nico-labs&studio=1.bridge&lang="+(es?"es-MX":"en"));
  await page.locator(".fg-launch").click();
  await page.locator(".fg-choices button").first().click();
  await expect(page.locator(".fg output")).toHaveText("1 ×");
  await page.locator(".fg-plot input").press("ArrowLeft");
  await expect(page.locator(".fg output")).toHaveText("1.49 ×");
  await page.locator(".fg .xp-primary").click();
  const sliders = page.locator(".xp-split input[type=range]");
  await expect(sliders.nth(1)).toHaveValue("35");
  await sliders.nth(1).press("ArrowLeft");
  await expect(page.locator(".xp-split .xp-readout")).toContainText("8 ×");
  await expect(page.locator(".xp-compare")).toHaveCount(0);
});
