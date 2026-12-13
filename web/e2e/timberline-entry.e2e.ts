import { expect, test } from "@playwright/test";

test.use({ serviceWorkers: "block" });

test("Timberline opens from the map, plays a hunt and returns to the game arcade", async ({ page }, info) => {
  const es = info.project.metadata.language === "es-MX";
  const lang = es ? "es-MX" : "en";
  await page.goto("/?lang=" + lang);
  await page.getByTestId("open-timberline-hunt").click();
  await expect(page).toHaveURL("/games/timberline-hunt/?lang=" + lang);
  await expect(page.locator("html")).toHaveAttribute("lang", lang);
  await expect(page).toHaveTitle("Timberline Hunt");
  await page.getByRole("button", { name: es ? "Cazar" : "Hunt now", exact: true }).click();
  await expect(page.getByRole("button", { name: es ? "Pausar caza" : "Pause hunt" })).toBeVisible();
  await page.getByRole("button", { name: es ? "Terminar caza" : "Finish hunt" }).click();
  await expect(page.getByRole("heading", { name: es ? "Caza terminada" : "Hunt complete" })).toBeVisible();
  await page.locator("#arcade-return").click();
  await expect(page.getByTestId("open-timberline-hunt")).toBeVisible();
  await expect(page.getByTestId("open-starfall-anglers")).toBeVisible();
  await expect(page.getByTestId("open-monster-garage")).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", lang);
});
