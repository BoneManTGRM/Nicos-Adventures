import { test, expect } from "@playwright/test";

test.use({ serviceWorkers: "block" });

test("Volcán Cup is separate math practice and returns to Labs in the chosen language", async ({ page }, info) => {
  const es = info.project.metadata.language === "es-MX";
  const lang = es ? "es-MX" : "en";
  await page.goto("/?lang=" + lang);
  await expect(page.getByTestId("world-labs")).toBeVisible();
  await expect(page.locator('.shelf-track a[href*="/games/nico-volcan-cup/"]')).toHaveCount(0);
  await page.getByTestId("world-labs").click();
  const card = page.getByTestId("labs-volcan-cup");
  const workshops = page.locator(".nl-grid button");
  await expect(card).toContainText(es ? "Copa Volcán de Nico" : "Nico’s Volcán Cup");
  await expect(workshops).toHaveCount(31);
  await page.locator('[data-topic="science"]').click();
  await expect(card).toHaveCount(0);
  await page.locator('[data-topic="math"]').click();
  await expect(workshops).toHaveCount(5);
  await expect(card).toHaveAttribute("href", "/games/nico-volcan-cup/?lang=" + lang);
  await card.click();
  await expect(page.locator("#play")).toBeEnabled();
  await expect(page.locator("#labs")).toHaveText("Nico Labs");
  await expect(page.locator("#labs")).toHaveAttribute("href", "/?play=nico-labs&topic=math&lang=" + lang);
  await page.locator("#language").click();
  await page.locator("#labs").click();
  await expect(page).toHaveURL(url => url.searchParams.get("lang") === (es ? "en" : "es-MX"));
  await expect(page.locator('[data-topic="math"]')).toHaveAttribute("aria-pressed", "true");
  await expect(card).toContainText(es ? "Nico’s Volcán Cup" : "Copa Volcán de Nico");
  await expect(workshops).toHaveCount(5);
  await page.locator("#lab-fractions").click();
  await page.locator(".nl-back").click();
  await expect(page.locator("#lab-fractions")).toBeFocused();
  await expect(workshops).toHaveCount(5);
  await page.locator('[data-topic="all"]').click();
  await page.reload();
  await expect(workshops).toHaveCount(31);
});

test("the game can be opened above the phone navigation without scrolling", async ({page}, info) => {
  const lang = info.project.metadata.language === "es-MX" ? "es-MX" : "en";
  await page.setViewportSize({width:390, height:715});
  await page.goto("/?play=nico-labs&lang="+lang);
  const card = page.getByTestId("labs-volcan-cup");
  await expect(card).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  for (const topic of ["all", "math"]) {
    if (topic === "math") await page.locator('[data-topic="math"]').click();
    await expect(page.locator('[data-topic="'+topic+'"]')).toHaveAttribute("aria-pressed","true");
    await expect(page.locator(".nl-subjects + #cup-link")).toHaveCount(1);
    await expect.poll(() => card.evaluate(element => {
      const box = element.querySelector(".nl-cup-play")!.getBoundingClientRect();
      const hit = document.elementFromPoint(box.x+box.width/2, box.y+box.height/2);
      return window.scrollY === 0 && box.bottom <= window.innerHeight && element.contains(hit);
    })).toBe(true);
  }
  await card.locator(".nl-cup-play").click();
  await expect(page.locator("#labs")).toHaveText("Nico Labs");
  await expect(page.locator("#play")).toBeEnabled();
});
