import { expect, test } from '@playwright/test';

test('playable titans keep their powers when switching from city to hunt', async ({ page }, info) => {
  const es = info.project.metadata.language === 'es-MX';
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/games/skullwing/?lang=' + (es ? 'es-MX' : 'en'));
  await expect(page.locator('#fighters > button')).toHaveCount(6);
  const select = async (selector: string) => {
    const button = page.locator(selector);
    if (info.project.use.hasTouch) await button.tap();
    else await button.click();
  };
  for (const [id, name, power, wave] of [
    ['cinderjaw', 'Cinderjaw', es ? 'Erupción' : 'Eruption', es ? 'Llama' : 'Blaze'],
    ['frostfang', 'Frostfang', es ? 'Era glacial' : 'Ice Age', es ? 'Frío' : 'Chill'],
    ['voidveil', 'Voidveil', es ? 'Portal' : 'Warp', es ? 'Pulso' : 'Pulse'],
  ]) {
    await select('#' + id);
    await expect(page.locator('#titanPoster')).toBeVisible();
    await expect(page.locator('#pitch')).toContainText(power);
    await select('#start');
    await expect(page.locator('#powerText')).toContainText(power);
    await expect(page.locator('#roarName')).toHaveText(wave);
    await select('[data-action="roar"]');
    await expect(page.locator('#score')).not.toHaveText('0');
    await page.goBack();
    await expect(page.locator('#' + id)).toHaveAttribute('aria-pressed', 'true');
    await select('#hunt');
    await expect(page.locator('#fighterLife')).toHaveText(name);
    await expect(page.locator('#powerText')).toContainText(power);
    await select('[data-action="attack"]');
    await expect(page.locator('#score')).not.toHaveText('0');
    await page.goBack();
    await expect(page.locator('#menu')).toBeVisible();
  }
  expect(errors).toEqual([]);
});
