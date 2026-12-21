import { test, expect } from '@playwright/test';
test('Arcade Run clears a block and carries the score and high score into day two', async ({
  page,
}, info) => {
  test.setTimeout(150000);
  const now=Date.now();
  await page.clock.install({time:now});
  await page.clock.pauseAt(now+1000);
  const es = info.project.metadata.language === 'es-MX';
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/games/skullwing/?lang=' + (es ? 'es-MX' : 'en'));
  await page.locator('#solo').click();
  await expect(page.locator('#controls button:visible')).toHaveCount(6);
  await expect(page.locator('#day')).toContainText('01');
  await page.keyboard.down('x');
  for (let n = 1; n <= 4; n++) {
    const towers=page.locator('#towers');
    for(let frame=0;frame<68;frame++){
      await page.clock.runFor(100);
      if((await towers.textContent())?.includes(n+'/4'))break;
    }
    await expect(towers).toContainText(n+'/4');
    if (n < 4) {
      await page.keyboard.down('ArrowRight');
      await page.clock.runFor(610);
      await page.keyboard.up('ArrowRight');
    }
  }
  await page.keyboard.up('x');
  await page.clock.runFor(2700);
  await page.clock.resume();
  await expect(page.locator('#dialogTitle')).toContainText(es ? 'arrasada' : 'cleared');
  const score = await page.locator('#score').innerText();
  expect(Number(score)).toBeGreaterThan(500);
  await page.locator('#dialogActions button').first().click();
  await expect(page.locator('#day')).toContainText('02');
  await expect(page.locator('#score')).toHaveText(score);
  await page.locator('#pause').click();
  await page.locator('#dialogActions button').last().click();
  await page.reload();
  await expect(page.locator('#runCaption')).toContainText(score);
  expect(errors).toEqual([]);
});
test('Arcade co-op handles two climbers, a shared pause and independent buttons', async ({ page }, info) => {
  const es = info.project.metadata.language === 'es-MX';
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/games/skullwing/?lang=' + (es ? 'es-MX' : 'en'));
  await page.locator('#duo').click();
  await expect(page.locator('#secondPad button:visible')).toHaveCount(6);
  await page.keyboard.down('w');
  await page.keyboard.down('ArrowUp');
  const held = page.locator('.move-pad .held');
  await expect(held).toHaveCount(2);
  await page.keyboard.up('ArrowUp');
  await expect(held).toHaveCount(1);
  await page.keyboard.up('w');
  await page.locator('#p2attack').click();
  await expect(page.locator('#score')).not.toHaveText('000000');
  await page.locator('#pause').click();
  await expect(page.locator('#cityMovesHelp')).toContainText('P2');
  await page.locator('#dialogActions button').first().click();
  const before = Number(await page.locator('#score').innerText());
  await page.locator('#controls [data-action="attack"]').click();
  await expect.poll(async () => Number(await page.locator('#score').innerText())).toBeGreaterThan(before);
  await page.goBack();
  await expect(page.locator('#menu')).toBeVisible();
  await page.goForward();
  await expect(page.locator('#veil')).toBeVisible();
  await page.locator('#dialogActions button').first().click();
  await expect(page.locator('#secondPad')).toBeVisible();
  expect(errors).toEqual([]);
});
