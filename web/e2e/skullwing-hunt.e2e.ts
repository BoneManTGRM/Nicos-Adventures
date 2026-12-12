import { test, expect } from '@playwright/test';

test('Titan Hunt has its own controls, pause, quick restart and city selection', async ({ page }, info) => {
  const es = info.project.metadata.language === 'es-MX';
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/games/skullwing/?lang=' + (es ? 'es-MX' : 'en'));
  await page.locator('#gingerbread').click();
  await page.locator('.district-card').nth(2).click();
  await expect(page.locator('#bossName')).toContainText('Frostfang');
  await page.locator('#localHunt').click();
  await expect(page.locator('#duelHud')).toBeVisible();
  await expect(page.locator('#controls button:visible')).toHaveCount(6);
  await expect(page.locator('#enemy')).toContainText('Frostfang');
  await page.locator('[data-action=attack]').click();
  await expect(page.locator('#score')).not.toHaveText('0');
  await page.locator('#pause').click();
  await expect(page.locator('#mission')).toContainText('30');
  await page.locator('#dialogActions button').nth(1).click();
  await expect(page.locator('#score')).toHaveText('0');
  await expect(page.locator('#enemy')).toContainText('Frostfang');
  await page.locator('#pause').click();
  await page.locator('#dialogActions button').last().click();
  await page.locator('#start').click();
  await expect(page.locator('#duelHud')).toBeHidden();
  await expect(page.locator('.game-hud #power')).toBeVisible();
  await expect(page.locator('[data-action=grab]')).toBeVisible();
  expect(errors).toEqual([]);
});
test('Titan trophy vault keeps old city records and equipped auras across reloads', async ({ page }) => {
  await page.goto('/games/skullwing/?lang=en');
  await page.evaluate(() => {
    localStorage.setItem('skullwing.records', JSON.stringify({ '0': 5838, 'hunt-skullwing-easy-0': 4311 }));
    localStorage.setItem('skullwing.trophies', JSON.stringify({ medals: [3, 3] }));
  });
  await page.reload();
  await expect(page.locator('#total')).toHaveText('6/54');
  await expect(page.locator('.record')).toHaveText('Best 5,838');
  await expect(page.locator('#bossName')).toContainText('4,311');
  await page.locator('#vault').click();
  await expect(page.locator('[data-skin="3"]')).toBeDisabled();
  await page.locator('[data-skin="2"]').click();
  await page.reload();
  await page.locator('#vault').click();
  await expect(page.locator('[data-skin="2"]')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#dismiss').click();
  await expect(page.locator('#locker')).toBeHidden();
});
