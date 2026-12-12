import { test, expect } from '@playwright/test';
const guest = 'nico-luma-lagoon-guest-v1';
const route = '/games/luma-lagoon/';
test('raise a pet, finish the daily routine and return home with decor', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(route);
  const tap = async (selector: string) => page.locator(selector).click();
  const read = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), guest);
  const action = (name: string) => tap('[data-action="' + name + '"]');
  await tap('[data-color=mint]');
  await page.fill('#petName', 'Nube');
  await tap('#hatch');
  await expect(page.locator('#phase')).toContainText('Nube');
  await tap('#petTouch');
  await expect(page.locator('#wallet')).toContainText('2');
  await action('feed');
  await tap('[data-snack="0"]');
  await expect(page.locator('#wallet')).toContainText('4');
  await action('play');
  await tap('[data-trick=bubbles]');
  for (let i = 0; i < 10; i++) await tap('#target');
  await expect(page.locator('.task.checked')).toHaveCount(3);
  expect((await read()).journey.pearls).toBeGreaterThanOrEqual(11);
  await action('wash');
  for (let i = 0; i < 5; i++) await tap('#petTouch');
  await expect(page.locator('#quitPlay')).toBeHidden();
  expect((await read()).clean).toBeGreaterThan(86);
  await action('nap');
  await tap('#trayContent .toy');
  for (let i = 0; i < 3; i++) await tap('#target');
  await expect(page.locator('#habitat')).not.toHaveClass(/asleep/);
  expect((await read()).energy).toBeGreaterThan(99);
  await tap('#decorate');
  await tap('.object[data-item="1"]');
  await expect(page.locator('#decor i')).toHaveCount(1);
  await tap('#camera');
  await expect(page.locator('a.savePhoto')).toHaveAttribute('href', /^data:image\/png/);
  await tap('#closeDetails');
  await tap('[data-view=map]');
  await expect(page.locator('#route-0')).toBeVisible();
  await tap('[data-view=studio]');
  await tap('#outfit-1');
  await tap('[data-view=lagoon]');
  await page.reload();
  await expect(page.locator('#decor i')).toHaveCount(1);
  await expect(page.locator('.task.checked')).toHaveCount(3);
  expect((await read()).journey.wear).toBe(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
  expect(errors).toEqual([]);
});
test('old guardian keeps home and inventory and can finish a Spanish wish', async ({ page }) => {
  await page.goto(route + '?lang=es-MX');
  await page.evaluate(
    (k) =>
      localStorage.setItem(
        k,
        JSON.stringify({
          version: 1,
          color: 'violet',
          name: 'Luz',
          born: Date.now() - 86400000,
          updated: Date.now(),
          sleeping: false,
          bond: 37,
          belly: 34,
          joy: 80,
          clean: 99,
          energy: 86,
          journey: { wear: 1, owned: 3, pearls: 5, home: 1, wins: [2, 0, 0, 0], wishes: 2 },
        }),
      ),
    guest,
  );
  await page.reload();
  await expect(page.locator('#phase')).toContainText('Luz · Guardián');
  await expect(page.locator('#placeName')).toHaveText('Ruta de los lirios');
  await tap('#wish');
  for (let i = 0; i < 5; i++) await tap('#bug');
  await expect(page.locator('#wallet')).toContainText('7 perlas');
  await tap('#lang');
  await expect(page.locator('#placeName')).toHaveText('Lily Run');
  await tap('#profileButton');
  await expect(page.locator('#detailsContent')).toContainText('Luz');
  async function tap(s: string) {
    await page.locator(s).click();
  }
});
