// Run against the local Worker with the built game, e.g.
// node web/scripts/check-volcan-sports.mjs http://127.0.0.1:8787 --chromium-only
// Optional: --overtime, --tennis-only or --basketball-only, CHROMIUM_PATH and SHOTS_DIR.
// Two separate browser contexts always participate. No mocked rooms or shared storage.
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {join} from 'node:path';
import {chromium, webkit, devices} from '@playwright/test';

const flags = new Set(process.argv.slice(2).filter(arg => arg.startsWith('--')));
const origin = new URL(process.argv.slice(2).find(arg => !arg.startsWith('--')) || 'http://127.0.0.1:8787');
assert(['localhost','127.0.0.1','[::1]'].includes(origin.hostname), 'Use a local test Worker');
assert(!(flags.has('--tennis-only') && flags.has('--basketball-only')), 'Choose one sport or both');
const chromiumOnly = flags.has('--chromium-only');
const shots = process.env.SHOTS_DIR;
if (shots) await mkdir(shots, {recursive:true});
const game = origin.origin + '/games/nico-volcan-cup/?lang=';
const enabled = '.sport-answer[data-value]:enabled';
const errors = [];

function replyFor(page, action) {
  return page.waitForResponse(r => r.url() === origin.origin + '/api/school' &&
    r.request().method() === 'POST' && r.request().postDataJSON().action === 'volcan-' + action);
}

// Solve the rendered equation without consulting the referee's answer.
function solves(prompt, choice) {
  const [a, sign, b, equals, c] = prompt.replace('?', String(choice)).trim().split(/\s+/);
  assert.equal(equals, '=', prompt);
  return ({'+': +a + +b, '−': a-b, '×': a*b, '÷': a/b})[sign] === Number(c);
}

async function play(page, correct) {
  const prompt = await page.locator('#sport-equation').innerText();
  const answers = page.locator(enabled);
  const values = await answers.evaluateAll(nodes => nodes.map(n => Number(n.dataset.value)));
  assert.equal(values.length, 3);
  assert.equal(new Set(values).size, 3);
  assert.equal(values.filter(n => solves(prompt,n)).length, 1, prompt);
  const response = replyFor(page, 'play');
  await answers.nth(values.findIndex(n => solves(prompt,n) === correct)).click();
  const result = await response;
  assert.equal(result.status(), 200);
  const next = await result.json();
  assert.equal(next.last.correct, correct);
  if (next.question) assert(!('answer' in next.question));
  return next;
}

async function screenshot(page, label) {
  if (shots) await page.screenshot({path:join(shots,label + '.jpg'), quality:87});
}

async function round(browsers, sport) {
  const tennis = sport === 'tennis';
  const overtime = !tennis && flags.has('--overtime');
  const host = await browsers[0].newPage({viewport:{width:1280,height:800}, locale:'en-US'});
  const guest = await browsers.at(-1).newPage({
    ...devices[chromiumOnly ? 'Pixel 7' : 'iPhone 13'], deviceScaleFactor:1, locale:'es-MX'
  });
  const players = [host,guest];
  const match = '#sport-match[data-sport="' + sport + '"]';
  try {
    await Promise.all(players.map(async (page,side) => {
      page.setDefaultTimeout(20_000);
      page.on('pageerror', error => errors.push(error.message));
      const lang = side ? 'es-MX' : 'en';
      await page.goto(game + lang);
      assert.equal(await page.locator('html').getAttribute('lang'), lang);
      if (side === 0) {
        await page.click('[data-sport="' + sport + '"]:visible');
        await screenshot(page,sport + '-menu');
        await page.click('#play');
      } else {
        await page.click('#roster [data-id="5"]');
        await page.click('#online'); // Guest does not need to know which game the host chose.
      }
    }));
    await host.click('#host');
    const code = (await host.locator('#room-code').innerText()).replace(/[\s-]/g,'');
    assert.match(code,/^[A-HJ-NP-Z2-9]{8}$/);
    await guest.fill('#join-code',code);
    const joining = replyFor(guest,'join');
    await guest.click('#join');
    let state = await (await joining).json();
    const first = state.active;
    assert([0,1].includes(first));
    assert.equal(state.sport,sport);
    assert.equal(state.side,1);
    assert.deepEqual(state.points,[0,0]);
    assert(!('answer' in state.question));
    await Promise.all(players.map(page => page.locator(match + ' #sport-court').waitFor()));

    const points = [0,0], attempts = [0,0];
    // Tennis awards both players a point at six good returns. Then P2 misses twice.
    // Basketball awards a point per basket. Optional overtime ties at 4–4 after five each.
    const winner = tennis ? 0 : 1;
    for (let i=0; state.phase !== 'done'; i++) {
      assert(i < (tennis ? 10 : overtime ? 12 : 10), 'Unexpected extra turn in ' + sport);
      const side = (first+i)%2;
      assert.equal(state.active,side);
      const actor = players[side];
      await actor.locator(enabled).first().waitFor();
      assert.equal(await players[1-side].locator(enabled).count(),0,'Only one player may answer');
      if (i === 0) {
        await Promise.all(players.map(async (page,n) => {
          const box = await page.locator('#sport-court').boundingBox();
          assert(box && box.width > 200 && box.height > 100, 'Court must be visible');
          assert(box.x >= -1 && box.x + box.width <= page.viewportSize().width + 1, 'Court must fit');
          await screenshot(page,sport + (n ? '-mobile' : '-desktop'));
        }));
      }
      const correct = tennis ? i < 6 || side === 0 :
        overtime && i < 10 ? i < 8 : side === 1;
      state = await play(actor,correct);
      attempts[side]++;
      if (tennis && i === 5) {
        assert.equal(state.last.shared,true);
        points[0]++;
        points[1]++;
      } else if (tennis && !correct) points[1-side]++;
      else if (!tennis && correct) points[side]++;
      assert.equal(state.turn,i+1);
      assert.equal(state.last.side,side);
      assert.equal(state.sport,sport);
      assert.deepEqual(state.total,attempts);
      assert.deepEqual(state.points,points);
      if (i === 0) {
        await actor.reload();
        await actor.locator(match + ' #sport-court').waitFor();
        assert.equal(await actor.locator(enabled).count(),0,'Refreshing must not grant another turn');
      }
    }
    assert.equal(state.winner,winner);
    assert.deepEqual(state.points,tennis ? [3,1] : overtime ? [4,5] : [0,5]);
    if (!tennis) assert.deepEqual(state.total,overtime ? [6,6] : [5,5]);
    await Promise.all(players.map(async (page,n) => {
      const result = page.locator('#sport-result');
      await result.waitFor();
      assert.equal(await result.getAttribute('data-winner'),String(winner));
      for (const side of [0,1]) {
        const score = await page.locator('[data-points="' + side + '"]').textContent();
        assert.equal(score.trim(),String(points[side]));
      }
      assert.equal(await page.locator(enabled + ':visible').count(),0);
      assert(!page.url().includes(code));
      await screenshot(page,sport + '-final-' + (n ? 'mobile' : 'desktop'));
    }));
    assert.deepEqual(errors,[]);
    console.log('PASS', sport, 'EN desktop + es-MX', chromiumOnly ? 'Chromium' : 'WebKit',
      'phone, code join, reload,',state.turn,'turns, final',state.points.join('–'));
  } catch (error) {
    await Promise.allSettled(players.map((page,n) => screenshot(page,sport + '-failure-' + n)));
    if (errors.length) console.error(errors);
    throw error;
  } finally {
    await Promise.all(players.map(page => page.close()));
  }
}

const browsers = [];
try {
  browsers.push(await chromium.launch({executablePath:process.env.CHROMIUM_PATH}));
  if (!chromiumOnly) browsers.push(await webkit.launch());
  if (!flags.has('--basketball-only')) await round(browsers,'tennis');
  if (!flags.has('--tennis-only')) await round(browsers,'basketball');
} finally {
  await Promise.all(browsers.map(browser => browser.close()));
}
