// node web/scripts/check-volcan-sports-art.mjs http://127.0.0.1:8787 [--webkit]
// Touch controls only, no room creation or remote writes.
import assert from 'node:assert/strict';
import { chromium, webkit } from '@playwright/test';

const origin = new URL(process.argv[2] || 'http://127.0.0.1:8787');
const engine = process.argv.includes('--webkit') ? webkit : chromium;
const proxy = origin.protocol === 'https:' && process.env.HTTPS_PROXY;
const browser = await engine.launch({
  executablePath:engine === chromium ? process.env.CHROMIUM_PATH : undefined,
  proxy:proxy ? {server:proxy} : undefined
});
const names = ['Nico','Cody','Sara','Mimi','Paco','Jaguar','Nova','Volcán'];
const arenas = ['plaza','coast','night','summit'];

// Track images actually painted on the match canvas, including cached scenery.
// A successful preload alone would still pass with the old floating equipment.
function trackArt() {
  const artwork = new WeakMap();
  const draw = CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage = function(image,...args) {
    draw.call(this,image,...args);
    if (!artwork.has(this.canvas)) artwork.set(this.canvas,new Set());
    const paths = artwork.get(this.canvas);
    if (image instanceof HTMLImageElement) paths.add(new URL(image.src).pathname.split('/').pop());
    for (const file of artwork.get(image) || []) paths.add(file);
  };
  window.painted = canvas => [...(artwork.get(canvas) || [])];
}

async function check(sport,lang,width,height,ids,stage) {
  const page = await browser.newPage({
    viewport:{width,height},isMobile:true,hasTouch:true,locale:lang,serviceWorkers:'block',
    reducedMotion:lang==='es-MX' ? 'reduce' : 'no-preference'
  });
  const errors = [];
  page.on('pageerror',e=>errors.push(e.message));
  const get = selector => page.locator(selector);
  const tap = selector => get(selector).tap();
  try {
    await page.addInitScript(trackArt);
    await page.goto(new URL('/games/nico-volcan-cup/?lang='+lang,origin).href,{waitUntil:'domcontentloaded'});
    await get('#sports [data-sport=fight][aria-pressed=true]').waitFor();
    await page.evaluate(()=>document.fonts.ready);
    await tap('#audio');
    for (const id of ids) await tap('#roster [data-id="'+id+'"]');
    await tap('#sports [data-sport='+sport+']');
    await tap('#stage');
    await get('#panel .dialog-btn').nth(stage).tap();
    const assertArt = async selector => {
      const view = get(selector+'[data-art=ready]');
      const painted = await view.evaluate(el=>window.painted(el));
      for (const key of [arenas[stage],...ids.map(id=>'fighter-'+id)]) {
        assert(painted.includes(key+'.webp'),key+' missing from '+selector+' ('+painted.join(', ')+')');
      }
    };
    await assertArt('#opponent canvas');
    await tap('#solo');
    await assertArt('#sport-match[data-mode=solo][data-sport='+sport+'] #sport-court');
    await page.evaluate(()=>document.fonts.ready);
    if (process.env.VOLCAN_SHOTS) await page.screenshot({
      path:process.env.VOLCAN_SHOTS+'/'+[engine.name(),sport,lang,width,'art'].join('-')+'.png'
    });
    assert.equal(await get('#sp-leave').textContent(),lang==='es-MX'?'Salir':'Leave');
    for (const [side,id] of ids.entries()) {
      const board = get('.sp-'+side);
      assert((await board.textContent()).includes(names[id]),'Expected '+names[id]);
      const face = board.locator('.face');
      assert(await face.isVisible(),names[id]+' portrait missing');
      const portrait = el=>getComputedStyle(el).backgroundPosition;
      assert((await face.evaluate(el=>getComputedStyle(el).backgroundImage)).includes('faces.webp'));
      assert.equal(await face.evaluate(portrait),await get('#roster [data-id="'+id+'"] .face').evaluate(portrait));
    }
    const clipped = await page.evaluate(()=>{
      const selectors = '.sp-player,.sp-player b,.sp-player span,[data-points],#sp-count,#sport-court,.sport-answer';
      return [...document.querySelectorAll(selectors)].filter(el=>{
        const r=el.getBoundingClientRect();
        const card=el.closest('.sp-player')?.getBoundingClientRect();
        if (card && (r.left < card.left-1 || r.right > card.right+1)) return true;
        return r.left < -1 || r.right > innerWidth+1 || r.top < -1 || r.bottom > innerHeight+1 ||
          el.scrollWidth > el.clientWidth+1;
      }).map(el=>el.id||el.className);
    });
    assert.deepEqual(clipped,[],sport+' '+width+' cropped components');
    const q = await get('#sport-equation').textContent();
    const sum = q.match(/\d+/g).reduce((n,v)=>n+Number(v),0);
    await tap('.sport-answer[data-value="'+sum+'"]');
    await get('.sp-1.sp-active').waitFor();
    await get('.sport-answer:enabled').first().waitFor();
    await tap('#sp-leave');
    await get('#solo').waitFor();
    assert.deepEqual(errors,[]);
    console.log('PASS',engine.name(),sport,lang,width+'x'+height,arenas[stage],...ids.map(i=>names[i]));
  } finally {
    await page.close();
  }
}

// Simulate a missing stage in a partial offline cache. Restoring the
// connection must replace the matchup card without resetting the rally.
async function recover() {
  const page=await browser.newPage({viewport:{width:354,height:625},serviceWorkers:'block',hasTouch:true,isMobile:true});
  try {
    await page.addInitScript(trackArt);
    await page.route('**/art/plaza.webp',route=>route.abort());
    await page.goto(new URL('/games/nico-volcan-cup/?lang=en',origin).href);
    await page.locator('#sports [data-sport=tennis]').tap();
    await page.locator('#solo').tap();
    const court=page.locator('#sport-court');
    await page.locator('#sport-court[data-art=fallback]').waitFor();
    assert((await court.evaluate(el=>window.painted(el))).includes('faces.webp'));
    const equation=await page.locator('#sport-equation').textContent();
    assert.equal(await page.locator('.sport-answer:enabled').count(),3);
    await page.unroute('**/art/plaza.webp');
    await page.evaluate(()=>window.dispatchEvent(new Event('online')));
    await page.locator('#sport-court[data-art=ready]').waitFor();
    assert.equal(await page.locator('#sport-equation').textContent(),equation);
    assert((await court.evaluate(el=>window.painted(el))).includes('plaza.webp'));
    console.log('PASS',engine.name(),'matchup card, playable offline, art recovery');
  } finally {
    await page.close();
  }
}

try {
  if (['localhost','127.0.0.1','[::1]'].includes(origin.hostname)) await recover();
  await check('tennis','en',354,625,[0,5],0);
  await check('basketball','es-MX',320,568,[7,3],1);
  await check('tennis','es-MX',568,320,[2,4],2);
  await check('basketball','en',844,390,[6,1],3);
} finally {
  await browser.close();
}
