import { expect, test } from '@playwright/test';

test('playable titans and challengers keep their powers when switching from city to hunt', async ({ page }, info) => {
  const es = info.project.metadata.language === 'es-MX';
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/games/skullwing/?lang=' + (es ? 'es-MX' : 'en'));
  await expect(page.locator('#fighters > button')).toHaveCount(10);
  const select = async (selector: string) => {
    const button = page.locator(selector);
    if (info.project.use.hasTouch) await button.tap();
    else await button.click();
  };
  for (const [id, name, power, wave] of [
    ['cinderjaw', 'Cinderjaw', es ? 'Erupción' : 'Eruption', es ? 'Llama' : 'Blaze'],
    ['frostfang', 'Frostfang', es ? 'Era glacial' : 'Ice Age', es ? 'Frío' : 'Chill'],
    ['voidveil', 'Voidveil', es ? 'Portal' : 'Warp', es ? 'Pulso' : 'Pulse'],
    ['axel', 'Axel', es ? 'Runa' : 'Runebreak', es ? 'Runa' : 'Rune'],
    ['crocwing', 'Crocwing', es ? 'Vórtice' : 'Vortex', es ? 'Ráfaga' : 'Gust'],
    ['nico', 'Nico', es ? 'Dragón de fuego' : 'Fire Dragon', es ? 'Giro' : 'Spin Kick'],
    ['pip', 'Pip & Churro', es ? 'Furia de Churro' : 'Churro Rush', es ? 'Grito' : 'Honk'],
  ]) {
    await select('#' + id);
    const poster = ['axel', 'crocwing', 'pip', 'nico'].includes(id) ? '#challengerPoster' : '#titanPoster';
    await expect(page.locator(poster)).toBeVisible();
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

for (const [id, hits] of [['axel', 1], ['crocwing', 4], ['pip', 5], ['nico', 5]] as const) {
  test(`${id} can charge and land the full special against a titan`, async ({ page }, info) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    const lang = info.project.metadata.language;
    await page.goto(`/games/skullwing/?monster=${id}&lang=${lang}`);
    await expect(page.locator('#' + id)).toHaveAttribute('aria-pressed', 'true');
    // Observe the real collision events without changing charge, timing or input.
    await page.evaluate(async () => {
      const path = '/games/skullwing/renderer.mjs';
      const { Renderer } = await import(path);
      const original = Renderer.prototype.event;
      let impacts = 0, pounces = 0;
      Renderer.prototype.event = function (e: {kind: string; move?: string}) {
        if (e.kind === 'titanHit' && e.move === 'super') document.body.dataset.impacts = String(++impacts);
        if (e.kind === 'churroHit') document.body.dataset.pounces = String(++pounces);
        return original.call(this, e);
      };
    });
    await page.locator('#hunt').click();
    await expect(page.locator('#duelHud')).toBeVisible();
    await page.keyboard.down('x');
    const special = page.locator('#power');
    await expect(special).toHaveAttribute('aria-disabled', 'false');
    await page.keyboard.up('x');
    if (info.project.use.hasTouch) await special.tap();
    else await page.keyboard.press('q');
    await expect(page.locator('body')).toHaveAttribute('data-impacts', String(hits));
    if (id === 'pip') await expect(page.locator('body')).toHaveAttribute('data-pounces', '5');
    await expect(special).toHaveAttribute('aria-disabled', 'true');
    expect(errors).toEqual([]);
  });
}
