// With wrangler dev --local running, use node web/scripts/check-volcan-online.mjs http://127.0.0.1:8787
// --guest-wins exercises table facts and a guest-owned bonus.
// --signature selects the winner's exclusive move instead of Rainbow Wave.
// --chromium-only uses two isolated Chromium contexts on lower-memory hosts.
// Requires Playwright Chromium and WebKit. CHROMIUM_PATH can select a local Chromium.
import assert from 'node:assert/strict';
import { chromium, webkit, devices } from '@playwright/test';

const origin = new URL(process.argv[2] ?? 'http://127.0.0.1:8787');
assert(['localhost', '127.0.0.1', '[::1]'].includes(origin.hostname), 'Use a local test Worker');
const url = lang => origin.origin + '/games/nico-volcan-cup/?lang=' + lang;
const winner = process.argv.includes('--guest-wins') ? 1 : 0;
const signature = winner ? 8 : 3;
const style = process.argv.includes('--signature') ? signature : 1;
const titles = style === 1 ? [/Rainbow Wave/i, /Ola arcoíris/i] :
  winner ? [/Jade Roar/i, /Rugido de jade/i] : [/Star Dragon/i, /Dragón estelar/i];
const chromiumOnly = process.argv.includes('--chromium-only');
const errors = [];

// Evaluate the displayed math independently, including blanks on either side
// of the operator. Each arrow feeds the previous answer into the next step.
function solves(prompt, n) {
  const [expression, target] = prompt.replace('?', String(n)).split('=');
  const [first, ...steps] = expression.replaceAll('→', ' ').trim().split(/\s+/);
  let value = Number(first);
  for (let i=0; i<steps.length; i+=2) {
    const b = Number(steps[i+1]);
    value = ({'+':value+b, '−':value-b, '×':value*b, '÷':value/b})[steps[i]];
  }
  return value === Number(target);
}

async function within(page, selector) {
  const bad = await page.locator(selector).evaluateAll(nodes => nodes.filter(node => {
    const box = node.getBoundingClientRect();
    return !box.width || !box.height || box.x < -1 || box.y < -1 ||
      box.right > innerWidth+1 || box.bottom > innerHeight+1;
  }).map(node => node.outerHTML.slice(0, 125)));
  assert.deepEqual(bad, [], 'Controls must fit the viewport: '+bad.join(', '));
}

async function answer(page, right, bonus = false) {
  const selector = bonus ? '[data-combo-value]:enabled' : '.answer:enabled';
  const buttons = page.locator(selector);
  await buttons.first().waitFor();
  const question = bonus ? '#combo-equation' : '#equation';
  const prompt = await page.locator(question).innerText();
  await within(page, selector+', '+question);
  const values = await buttons.evaluateAll(nodes => nodes.map(n=>Number(n.dataset.comboValue ?? n.dataset.value)));
  assert.equal(values.length, 3);
  assert.equal(new Set(values).size, 3);
  assert.equal(values.filter(n => solves(prompt, n)).length, 1, prompt);
  const response = page.waitForResponse(r => r.url() === origin.origin+'/api/school' &&
    r.request().postDataJSON().action === (bonus ? 'volcan-finish' : 'volcan-play'));
  await buttons.nth(values.findIndex(n => solves(prompt, n) === right)).click();
  const reply = await response;
  assert.equal(reply.status(), 200);
  const state = await reply.json();
  if (state.question) assert(!('answer' in state.question));
  return state;
}

const browsers = [];
try {
  browsers.push(await chromium.launch({executablePath:process.env.CHROMIUM_PATH}));
  if (!chromiumOnly) browsers.push(await webkit.launch());
  const host = await browsers[0].newPage({viewport:{width:1280,height:800}, locale:'en-US'});
  const guest = await browsers.at(-1).newPage({
    ...devices[chromiumOnly ? 'Pixel 7' : 'iPhone 13'], deviceScaleFactor:1, locale:'es-MX'
  });
  const players = [host, guest];
  const victor = players[winner];
  await Promise.all(players.map(async (page,i) => {
    page.setDefaultTimeout(20_000);
    page.on('pageerror', error => errors.push(error.message));
    const lang = i ? 'es-MX' : 'en';
    await page.goto(url(lang));
    assert.equal(await page.locator('html').getAttribute('lang'), lang);
    if (i) await page.locator('#roster [data-id="5"]').click();
    await within(page, '#online, #play, #rank');
    if (!i && winner === 1) {
      for (const option of ['#level', '#rank']) {
        await page.click(option);
        await page.locator('#panel .dialog-btn').nth(2).click();
      }
    }
    await page.click('#online');
  }));
  await within(host, '#host, #join-code, #join');
  await within(guest, '#host, #join-code, #join');
  await host.click('#host');
  const code = (await host.locator('#room-code').innerText()).replace(/[\s-]/g,'');
  assert.match(code, /^[A-HJ-NP-Z2-9]{8}$/);
  await within(host, '#room-code');
  await guest.fill('#join-code', code);
  const ready = guest.waitForResponse(r => r.url() === origin.origin+'/api/school' &&
    r.request().postDataJSON().action === 'volcan-join');
  await guest.click('#join');
  const first = (await (await ready).json()).active;
  assert([0,1].includes(first));
  const totals = first === 0 ? [4,3] : [3,4];
  await guest.locator('#game').waitFor();

  // Alternate right answers and misses. One round ends on the seventh turn.
  for (let i=0; i<7; i++) {
    const side = (first+i)%2;
    await players[side].locator('.answer:enabled').first().waitFor();
    assert.equal(await players[1-side].locator('.answer:enabled').count(), 0);
    const state = await answer(players[side], side === winner);
    assert.equal(state.turn, i+1);
    assert.equal(state.side, side);
    assert.equal(state.last.correct, side === winner);
    if (i === 0) {
      await host.reload();
      await host.locator('#game').waitFor();
    }
    if (i === 6) {
      assert.equal(state.phase, 'bonus');
      assert.equal(state.winner, winner);
      if (winner === 1) assert.deepEqual([state.level, state.rank], [2,2]);
      assert.deepEqual(state.correct, winner ? [0,totals[1]] : [totals[0],0]);
      assert.deepEqual(state.hp, winner ? [0,100] : [100,0]);
    }
  }

  const cards = victor.locator('#panel [data-style]:enabled');
  await cards.first().waitFor();
  await within(victor, '#panel [data-style]:enabled');
  const offered = await cards.evaluateAll(buttons=>buttons.map(b=>Number(b.dataset.style)));
  assert.deepEqual(offered.sort((a,b)=>a-b), [0,1,2,signature]);
  const selected = victor.locator('#panel [data-style="'+style+'"]');
  assert.match(await selected.innerText(), titles[winner]);
  await selected.click();
  assert.equal(await players[1-winner].locator('[data-style]:enabled').count(), 0);
  const retry = await answer(victor, false, true);
  assert.equal(retry.phase, 'bonus');
  assert(retry.retry);
  await victor.locator('#panel .clue').waitFor();
  const result = await answer(victor, true, true);
  assert.equal(result.phase, 'done');
  assert.equal(result.last.side, winner);
  assert.equal(result.last.style, style);
  assert.equal(result.last.prompt, retry.question.prompt);
  assert.equal(result.last.correct, true);
  assert.deepEqual(result.total, totals);
  await Promise.all(players.map(async page => {
    await page.locator('#pads[data-result="finale"]').waitFor();
    await page.locator('#panel[data-page="result"]').waitFor();
    await within(page, '#panel');
    assert.match(await page.locator('#panel-title').innerText(), winner ? /Jaguar/i : /Nico/i);
    assert.match(await page.locator('#panel').innerText(), titles[page === host ? 0 : 1]);
    assert(!page.url().includes(code));
  }));
  assert.deepEqual(errors, []);
  console.log('PASS: Chromium desktop +',chromiumOnly ? 'Chromium' : 'WebKit',
    'phone, EN/es-MX, private turns, reload, retry, combo '+style+', first P'+(first+1)+', winner P'+(winner+1));
} finally {
  await Promise.all(browsers.map(b => b.close()));
}
