import { test, expect } from '@playwright/test';

const route = '/games/mascaras-del-volcan/';
test('older tag checkpoint, roster unlocks and daily loan stay separate', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(route + '?lang=es-MX');
  const cp = { round: 1, mask: 0, partner: 5, level: 'family', format: 'team' };
  await page.evaluate((save) => {
    localStorage.setItem('volcan.tour2', JSON.stringify(save));
    localStorage.setItem(
      'volcan.records2',
      JSON.stringify({ 'team:family:0': { points: 2158, stars: 3 }, 'arcade:1': { points: 500, stars: 1 } }),
    );
  }, cp);
  await page.reload();
  const click = (selector: string) => page.locator(selector).click();
  await expect(page.locator('#collection')).toContainText('5/8');
  await click('#playerPick');
  await expect(page.locator('[data-mask="3"]')).toBeDisabled();
  await click('[data-mask="6"]');
  await expect(page.locator('#signature')).toHaveText('Reina Relámpago');
  await click('#daily');
  await click('#challenge');
  await expect(page.locator('#teamHud')).toBeHidden();
  await click('#pause');
  await click('#oQuit');
  await expect(page.locator('#signature')).toHaveText('Reina Relámpago');
  await click('#start');
  await click('#closeBook');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('volcan.tour2')!))).toEqual(cp);
  await click('#continueTour');
  await expect(page.locator('#stage')).toContainText('2 / 5');
  await expect(page.locator('#venue')).toHaveText('Xochimilco');
  await expect(page.locator('#benchName')).toHaveText('El Mil Usos');
  await click('#pause');
  await click('#oAction');
  await click('#ring');
  await page.waitForTimeout(150);
  await click('[data-key=tag]');
  await expect(page.locator('#yourName')).toHaveText('El Mil Usos');
  await click('#pause');
  await click('#oQuit');
  await click('#lang');
  await click('#album');
  await expect(page.locator('#pages')).toContainText('2158');
  await expect(page.locator('.record span').first()).toHaveText('★★★ · 2158');
  await expect(page.locator('.record span').last()).toHaveText('☆☆☆ · 0');
  expect(errors).toEqual([]);
});
test('phone controls fit in portrait and landscape and a tap closes distance', async ({ page }) => {
  await page.goto(route + '?lang=en');
  await page.locator('#start').click();
  await page.locator('[data-key=strike]').click();
  await expect(page.locator('#points')).not.toHaveText(/Points\s+0$/);
  for (const [width, height] of [
    [390, 844],
    [320, 568],
    [812, 375],
    [568, 320],
  ]) {
    await page.setViewportSize({ width, height });
    const within = await page.locator('[data-key]').evaluateAll((buttons) =>
      buttons.every((b) => {
        const r = b.getBoundingClientRect();
        return (
          r.left >= 0 &&
          r.right <= innerWidth + 1 &&
          r.top >= 0 &&
          r.bottom <= innerHeight + 1 &&
          r.width >= 36 &&
          r.height >= 32
        );
      }),
    );
    expect(within, width + ' × ' + height).toBeTruthy();
  }
});
