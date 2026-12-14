import { expect, test } from "@playwright/test";

test.use({ serviceWorkers: "block" });

test("Nico Labs is open from home and Create, with eight working bilingual workshops", async ({ page }, info) => {
  const es = info.project.metadata.language === "es-MX";
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto(es ? "/?lang=es-MX" : "/?lang=en");
  await page.getByTestId("world-labs").click();
  const grid = page.locator(".nl-grid");
  await expect(grid.getByRole("button")).toHaveCount(8);
  await expect.poll(() => grid.locator("img").evaluateAll(imgs =>
    imgs.filter(i => (i as HTMLImageElement).naturalWidth > 0).length)).toBe(8);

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
  const current = await page.locator(".nc-picture svg").getAttribute("aria-label");
  await page.locator(".nc-actions button").first().click();
  await expect(page.locator(".nc-picture svg")).not.toHaveAttribute("aria-label", current!);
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
