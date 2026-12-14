import { readFile } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";

test.use({ serviceWorkers: "block" });

const safari = "/games/timberline-hunt/";
const title = (es: boolean) => es ? "Safari fotográfico" : "Wildlife Photo Safari";

async function takePhoto(page: Page, animal: string, correct: number) {
  await page.locator(`[data-animal="${animal}"]`).click();
  await page.locator("#snap").click();
  await page.locator(`[data-answer="${correct}"]`).click();
  await expect(page.locator("#reply")).toHaveAttribute("data-star", "true");
  await page.locator("#next").click();
}

test("the safari opens from home and saves an animal postcard across language changes", async ({ page }, info) => {
  const es = info.project.metadata.language === "es-MX";
  const lang = es ? "es-MX" : "en";
  const other = es ? "en" : "es-MX";
  const favorite = page.getByRole("button", { name: (es ? "Favorito · " : "Favorite · ") + title(es), exact: true });
  const entry = page.getByTestId("open-timberline-hunt");
  await page.goto("/?lang=" + lang);
  await favorite.click();
  await expect(entry).toHaveAccessibleName((es ? "Jugar " : "Play ") + title(es));
  await entry.click();
  await expect(page).toHaveURL(safari + "?lang=" + lang);
  await expect(page.locator("html")).toHaveAttribute("lang", lang);
  await expect(page).toHaveTitle(title(es));
  await expect(page.locator("#viewfinder")).toBeVisible();
  await takePhoto(page, "elephant", 0);

  await page.locator("#nico-language").click();
  await expect(page).toHaveTitle(title(!es));
  await expect(page).toHaveURL(safari + "?lang=" + other);
  await page.reload();
  await page.locator("#album").click();
  const saved = page.locator('[data-card="elephant"]');
  await expect(saved).toContainText(es ? /elephant/i : /elefante/i);
  await saved.click();
  const pending = page.waitForEvent("download");
  await page.locator("#save-photo").click();
  const file = await pending;
  expect(file.suggestedFilename()).toMatch(/\.png$/i);
  const png = await readFile(await file.path());
  expect(png.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
  expect(png.byteLength).toBeGreaterThan(15_000);
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1152, 1008]);

  await page.locator("#picture [data-close]").click();
  await page.locator("#album-page [data-close]").click();
  await page.locator("#nico-language").click();
  await expect(page).toHaveTitle(title(es));
  await page.locator("#arcade-return").click();
  await expect(entry).toBeVisible();
  await expect(favorite).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByTestId("open-starfall-anglers")).toBeVisible();
  await expect(page.getByTestId("open-monster-garage")).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", lang);
});

test("a science star from each habitat unlocks the bear island on an old bookmark", async ({ page }, info) => {
  const lang = info.project.metadata.language;
  await page.goto(safari + "?from=arcade&lang=" + lang);
  const island = page.locator("#island");
  const scene = page.locator("#screen");
  await expect(scene).toHaveAttribute("data-habitat", "savanna");
  await island.click();
  await expect(island).toContainText(lang === "es-MX" ? "Contesta una pregunta" : "Answer one question");
  await expect(scene).toHaveAttribute("data-habitat", "savanna");
  await takePhoto(page, "elephant", 0);
  await page.locator('[data-zone="forest"]').click();
  await takePhoto(page, "elk", 1);
  await expect(page.locator("#keys")).toHaveText("2/3");
  await expect(island).not.toHaveClass(/unlocked/);
  await page.locator('[data-zone="ice"]').click();
  await takePhoto(page, "arcticfox", 0);
  await expect(island).toHaveClass(/unlocked/);
  await expect(scene).toHaveAttribute("data-habitat", "island");
  await page.reload();
  await island.click();
  await takePhoto(page, "kodiak", 1);
  await page.locator("#album").click();
  for (const id of ["elephant", "elk", "arcticfox", "kodiak"]) {
    await expect(page.locator(`[data-card="${id}"].printed`)).toBeEnabled();
  }
});
