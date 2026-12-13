import { expect, test } from "@playwright/test";

test.use({ serviceWorkers: "block" });

test("a favorite follows the player between home and the arcade in both languages", async ({ page }, info) => {
  const es = info.project.metadata.language === "es-MX";
  await page.goto(es ? "/?lang=en" : "/?lang=es-MX");
  const shelf = page.locator(".world-game-shelf");
  const favorite = (spanish: boolean) => page.getByRole("button", {
    name: spanish ? "Favorito · Valle Manzana" : "Favorite · Apple Hollow", exact: true,
  });
  const original = favorite(!es);
  await expect(original).toHaveAttribute("aria-pressed", "false");
  await original.click();
  await expect(original).toHaveAttribute("aria-pressed", "true");

  const language = page.locator(".world-lang");
  await language.click();
  const heart = favorite(es);
  await expect(heart).toHaveAttribute("aria-pressed", "true");
  const all = shelf.getByRole("button", { name: es ? "Todos los juegos" : "All games" });
  await all.click();
  await page.reload();
  await page.getByRole("button", { name: es ? "Favoritos" : "Favorites", exact: true }).click();
  await expect(page.getByTestId("open-apple-hollow")).toBeVisible();
  await expect(page.getByTestId("open-moonpaw")).toHaveCount(0);
  await expect(heart).toHaveAttribute("aria-pressed", "true");
  await heart.click();
  await expect(page.getByTestId("open-apple-hollow")).toHaveCount(0);
  await page.locator(".fw-brand").click();
  await expect(shelf).toBeVisible();
  await expect(heart).toHaveAttribute("aria-pressed", "false");
});

test("featured games can be paged on desktop and reached on phones", async ({ page, browserName }) => {
  await page.goto("/");
  const row = page.locator(".shelf-track");
  await row.scrollIntoViewIfNeeded();
  const first = page.getByTestId("open-apple-hollow");
  const last = page.getByTestId("open-timberline-hunt");
  await expect(first).toBeInViewport();
  await expect(last).not.toBeInViewport();

  const next = page.getByRole("button", { name: /^(Next games|Más juegos)$/ });
  if (await next.isVisible()) {
    const prev = page.getByRole("button", { name: /^(Previous games|Juegos anteriores)$/ });
    await expect(prev).toBeDisabled();
    await next.click();
    await expect(first).not.toBeInViewport();
    await expect(prev).toBeEnabled();
    await prev.click();
    await expect(prev).toBeDisabled();
    await expect(first).toBeInViewport();
  } else {
    const box = (await row.boundingBox())!;
    const x = box.x + box.width * .88, y = box.y + box.height / 2;
    if (browserName === "chromium") {
      const session = await page.context().newCDPSession(page);
      await session.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
      for (let i = 1; i <= 8; i++) {
        await session.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: x - box.width * .1 * i, y }] });
      }
      await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      await session.detach();
    } else {
      // Mobile WebKit has no swipe or wheel support in Playwright. Test focus scrolling.
      await last.focus();
      await expect(last).toBeInViewport();
    }
    await expect(first).not.toBeInViewport();
  }
});

test("different local players see their own favorites", async ({ page }) => {
  await page.goto("/");
  const apple = page.getByRole("button", { name: /^(Favorite · Apple Hollow|Favorito · Valle Manzana)$/ });
  const profile = page.locator(".world-profile");
  await apple.click();
  await expect(apple).toHaveAttribute("aria-pressed", "true");
  await profile.click();
  await page.getByLabel(/^(New friend|Nuevo amigo)$/).fill("Jules");
  await page.getByRole("button", { name: /Add profile|Agregar perfil/ }).click();
  await expect(profile).toContainText("Jules");
  await expect(apple).toHaveAttribute("aria-pressed", "false");
  await profile.click();
  await page.getByLabel(/Active profile|Perfil activo/).selectOption({ index: 0 });
  await page.locator(".fw-brand").click();
  await expect(apple).toHaveAttribute("aria-pressed", "true");
});
