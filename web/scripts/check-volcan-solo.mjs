// node web/scripts/check-volcan-solo.mjs http://127.0.0.1:8787 [--webkit]
// Only the clock is accelerated. Play offline with the actual opponent and scoreboard.
import assert from 'node:assert/strict';
import { chromium, webkit } from '@playwright/test';

const origin = new URL(process.argv[2] || 'http://127.0.0.1:8787');
assert(['127.0.0.1','localhost','[::1]'].includes(origin.hostname), 'Use a local game server');
const engine = process.argv.includes('--webkit') ? webkit : chromium;
const browser = await engine.launch(engine === webkit ? {} : {executablePath:process.env.CHROMIUM_PATH});

// Solve the visible equation independently, including hidden operands.
function solves(prompt, value) {
  const [a, op, b, equals, c] = prompt.replace('?', String(value)).split(' ');
  assert.equal(equals, '=', prompt);
  return ({'+': +a + +b, '−': a-b, '×': a*b, '÷': a/b})[op] === Number(c);
}

async function match(sport,lang) {
  const es = lang === 'es-MX';
  const tennis = sport === 'tennis';
  const page = await browser.newPage({
    viewport:es ? {width:390,height:715} : {width:844,height:390},
    locale:lang,reducedMotion:es ? 'reduce' : 'no-preference',serviceWorkers:'block'
  });
  page.setDefaultTimeout(10000);
  const errors = [];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{
    if (new URL(r.url()).pathname.startsWith('/api/')) errors.push('Unexpected API call '+r.url());
  });
  const get = selector => page.locator(selector);
  const click = selector => get(selector).evaluate(el=>el.click());
  const answers = get('.sport-answer:enabled');
  const result = get('#sport-result');
  const points = () => get('[data-points]').evaluateAll(nodes=>nodes.map(el=>Number(el.textContent)));
  const shot = async label => {
    if (process.env.VOLCAN_SHOTS) await page.screenshot({
      path:process.env.VOLCAN_SHOTS+'/'+[engine.name(),sport,lang,label].join('-')+'.png'
    });
  };
  try {
    await page.clock.install({time:new Date('2026-01-01T12:00:00Z')});
    await page.goto(origin.origin+'/games/nico-volcan-cup/?lang='+lang);
    await get('#sports [data-sport=fight][aria-pressed=true]').waitFor();
    await page.clock.pauseAt(new Date('2026-01-01T12:00:30Z'));
    await click('#audio');
    await click('#sports [data-sport='+sport+']');
    await click('#roster [data-id="2"]');
    if (es) {
      for (const setting of ['#level','#rank']) {
        await click(setting);
        await get('#panel .dialog-btn').nth(2).evaluate(el=>el.click());
      }
    }
    for (const selector of ['#solo','#play','#online']) assert(await get(selector).isVisible(), selector);
    await shot('menu');
    await page.context().setOffline(true);
    await click('#solo');
    await get('#sport-match[data-mode=solo][data-sport='+sport+'] #sport-court').waitFor();
    assert.match(await get('.sp-0').textContent(),/Sara/);
    assert.match(await get('.sp-1').textContent(),/CPU/i);
    assert.equal(await get('#sp-leave').textContent(), es ? 'Salir' : 'Leave');
    assert.deepEqual(await points(),[0,0]);
    await page.clock.fastForward(120);
    assert(await get('#sport-court').evaluate(c=>c.getContext('2d').getImageData(c.width/2,c.height/2,1,1).data[3]>0));
    await shot('court');

    let turns=0, correct=0;
    while (!await result.count()) {
      assert(turns < (tennis ? 10 : 8),'Unexpected extra player turn');
      const equation = await get('#sport-equation').textContent();
      assert.match(equation,es ? /[×÷]/ : /\+/);
      const values = await answers.evaluateAll(nodes=>nodes.map(el=>Number(el.dataset.value)));
      assert.equal(new Set(values).size,3);
      assert.equal(values.filter(value=>solves(equation,value)).length,1,equation);
      const hit = !es || turns>0;
      const index = values.findIndex(value=>solves(equation,value)===hit);
      await answers.nth(index).evaluate(el=>el.click());
      turns++;
      if (hit) correct++;
      assert.equal(await answers.count(),0,'An answer cannot be submitted twice');
      assert(solves(await get('#sport-equation').textContent()),'Show the correct equation after each shot');
      // The CPU's problem must never accept input from the player.
      await page.clock.fastForward(1500);
      if (!await result.count()) {
        assert.equal(await get('.sport-answer:disabled').count(),3);
        assert.match(await get('#sp-summary').textContent(),/CPU/);
      }
      // Advance through the CPU shot and its animation.
      for (let step=0; step<8 && !await result.count() && !await answers.count(); step++)
        await page.clock.fastForward(1500);
    }
    const [human,cpu] = await points();
    if (tennis) assert.equal(Math.max(human,cpu),3);
    else {
      assert(turns>=5 && turns<=8);
      assert.equal(human,correct);
    }
    assert.equal(await result.getAttribute('data-winner'), human===cpu?'draw':human>cpu?'0':'1');
    assert((await result.textContent()).replace(/\s/g,'').includes(correct+'/'+turns));
    assert.equal(await answers.count(),0);
    await shot('result');

    await click('#sp-rematch');
    assert.deepEqual(await points(),[0,0]);
    assert.equal(await answers.count(),3);
    await answers.first().evaluate(el=>el.click());
    await click('#sp-leave');
    await page.clock.fastForward(10000);
    assert(await get('#sport-match').isHidden());
    assert(await get('#solo').isVisible());
    await page.context().setOffline(false);
    for (const entry of ['#play','#online']) {
      await click(entry);
      assert(await get('#host').isVisible());
      assert(await get('#join-code').isVisible());
      await click('#panel .minor');
    }
    assert.deepEqual(errors,[]);
    console.log('PASS',engine.name(),sport,lang,'offline vs CPU',human+'–'+cpu,'rematch, leave, friend menu');
  } finally {
    await page.close();
  }
}

try {
  for (const sport of ['tennis','basketball']) for (const lang of ['en','es-MX']) await match(sport,lang);
} finally {
  await browser.close();
}
