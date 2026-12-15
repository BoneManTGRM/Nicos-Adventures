// Local development server or the self-contained HTML, e.g.
// node web/scripts/check-volcan-signatures.mjs http://127.0.0.1:8787 [--webkit]
// Use Playwright's clock to advance real game frames, without replacing any
// match, answer, scoring, persistence or rendering code.
import assert from 'node:assert/strict';
import { chromium, webkit } from '@playwright/test';

const url=new URL(process.argv[2] || 'http://127.0.0.1:8787');
if (url.protocol!=='file:') {
  assert(['localhost','127.0.0.1','[::1]'].includes(url.hostname));
  url.pathname='/games/nico-volcan-cup/';
}
const names=[
  ['Star Dragon','Dragón estelar'], ['Thunder Titan','Titán del trueno'],
  ['Solar Phoenix','Fénix solar'], ['Comet Hearts','Corazones de luz'],
  ['Axolotl Cyclone', 'Ciclón de ajolote'], ['Jade Roar','Rugido de jade'],
  ['Galaxy Spin','Giro galáctico'], ['Magma Crown','Corona de magma']
];
const shared=[
  ['Star Rush','Ráfaga estelar','star-rush'],
  ['Rainbow Wave','Ola arcoíris','rainbow-wave'],
  ['Volcano Pop','Fiesta volcánica','volcano-pop']
];
const useWebkit=process.argv.includes('--webkit');
const engine=useWebkit ? webkit : chromium;
const browser=await engine.launch(useWebkit ? {} : {executablePath:process.env.CHROMIUM_PATH});
const shots=process.env.VOLCAN_SHOTS;
const failed=[];
try {
  for(let run=0;run<names.length+shared.length;run++){
    const sharedIndex=run-names.length;
    const id=sharedIndex<0 ? run : 0;
    const style=sharedIndex<0 ? 3+id : sharedIndex;
    const key=sharedIndex<0 ? 'victory-'+id : shared[style][2];
    const lang=(run+Number(useWebkit))%2;
    const signature=names[id][lang].toUpperCase();
    const title=sharedIndex<0 ? signature : shared[style][lang].toUpperCase();
    url.searchParams.set('lang',lang?'es-MX':'en');
    const [width,height]=sharedIndex<0 ? [[390,844],[320,568],[844,390],[1280,800]][id%4] :
      [[320,568],[844,390],[390,650]][style];
    const page=await browser.newPage({viewport:{width,height},reducedMotion:id>3||style===1?'reduce':'no-preference'});
    page.setDefaultTimeout(12000);
    page.on('pageerror',error=>failed.push(error.message));
    page.on('request',req=>{
      if(url.protocol==='file:' && req.url().startsWith('http'))failed.push(req.url());
    });
    const get=s=>page.locator(s);
    const click=s=>get(s).evaluate(el=>el.click());
    const capture=async n=>{
      if(shots)await page.screenshot({path:shots+'/'+engine.name()+run+n+'.png',animations:'disabled'});
    };
    async function advance(selector) {
      for(let n=0;n<36;n++){
        if(await get(selector).count())return;
        await page.clock.fastForward(210);
      }
      assert.fail('Timed out waiting for '+selector+' on fighter '+id+' '+failed.join(' '));
    }
    async function fits(selector){
      const clipped=await get(selector).evaluateAll(items=>items.filter(b=>{
        const box=b.getBoundingClientRect();
        return box.width<1 || box.height<1 || box.left < -1 || box.top < -1 ||
          box.right>innerWidth+1 || box.bottom>innerHeight+1;
      }).map(b=>b.innerText));
      assert.deepEqual(clipped,[],title+' clipped '+selector+' '+clipped.join(' '));
    }
    await page.clock.install({time:new Date('2026-01-01T12:00:00Z')});
    await page.goto(url.href);
    await get('#play svg').waitFor();
    await page.clock.pauseAt(new Date('2026-01-01T12:00:30Z'));
    await click('#audio');
    await click('#roster [data-id="'+id+'"]');
    assert.equal((await get('#player .move').textContent()).trim().toUpperCase(),signature);
    await fits('#player .move,#opponent .move,#play');
    if(run===0)await capture('menu');
    await click('#summit');
    await click('#panel .primary');
    await get('#game').waitFor();
    for(let n=0;n<3;n++){
      await advance('#pads .answer:enabled');
      const prompt=await get('#equation').textContent();
      const m=prompt.match(/^(\d+) \+ (\d+) = \?$/);
      assert(m,prompt);
      await click('#pads .answer[data-value="'+(Number(m[1])+Number(m[2]))+'"]');
    }
    await advance('#panel[open] .signature-card');
    await fits('[data-style],#panel .minor');
    const offered=await get('[data-style]').evaluateAll(items=>items.map(b=>Number(b.dataset.style)));
    assert.deepEqual(offered,[id+3,0,1,2]);
    assert.equal((await get('.signature-card b').textContent()).toUpperCase(),signature);
    assert.equal(await get('[data-style] img').count(),4);
    await get('[data-style] img').evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode())));
    const choice='[data-style="'+style+'"]';
    const source=await get(choice+' img').evaluate(img=>img.src);
    if(url.protocol!=='file:')assert(source.endsWith('/art/'+key+'.webp'));
    const earned=()=>page.evaluate(()=>localStorage.getItem('nicos-world-summit-v1:guest'));
    const original=await earned();
    assert.equal(JSON.parse(original).stars[0],3);
    await capture('menu-card');
    await click(choice);
    const prompt=await get('#combo-equation').textContent();
    const sum=prompt.match(/\d+/g).reduce((acc,x)=>acc+Number(x),0);
    const correct='[data-combo-value="'+sum+'"]';
    await get('[data-combo-value]:not('+correct+')').first().evaluate(el=>el.click());
    assert.equal(await get('#panel .clue').count(),1);
    assert.equal(await get('#replay-combo').count(),0);
    assert.equal(await get('#combo-equation').textContent(),prompt);
    await click(correct);
    await advance('#pads[data-result=finale]');
    assert((await get('#pads').textContent()).toUpperCase().includes(title));
    await advance('.encore.revealed');
    await page.clock.fastForward(350);
    const poster=get('.encore.revealed');
    assert.equal(await poster.getAttribute('data-power'),String(style));
    assert(await poster.locator('.painting').evaluate((el,src)=>getComputedStyle(el).backgroundImage.includes(src),source));
    assert.equal(await poster.locator('.solution b').last().textContent(),String(sum));
    await poster.evaluate(el=>el.getAnimations({subtree:true}).forEach(animation=>animation.finish()));
    await fits('.champ,.encore h2,.solution span,.encore button');
    await capture('still');
    await advance('#panel[open][data-page=result] #replay-combo');
    assert((await get('#replay-combo').textContent()).toUpperCase().includes(title));
    const card='#panel[open][data-page=result] #victory-card';
    await get(card+' canvas').waitFor({state:'visible'});
    assert((await get(card).getAttribute('aria-label')).toUpperCase().includes(title));
    await fits('#replay-combo,#victory-card,#victory-card canvas');
    const thumb=await get(card).boundingBox();
    await capture('result');
    await click(card);
    const large='#panel[open][data-page=art] canvas';
    await get(large).waitFor({state:'visible'});
    await fits(large);
    assert((await get(large).boundingBox()).width>thumb.width);
    assert.deepEqual(await get(large).evaluate(c=>[c.width,c.height]),[1672,941]);
    await capture('large');
    if(id%2)await click('#panel .primary');
    else await page.keyboard.press('Escape');
    await get(card).waitFor({state:'visible'});
    assert.equal(await earned(),original);
    await click('#replay-combo');
    await advance('#pads[data-result=finale] button');
    await page.clock.fastForward(300);
    await click('#pads button');
    assert.equal(await get('#panel[open][data-page=result]').count(),1);
    assert.equal(await earned(),original);
    assert.deepEqual(failed,[]);
    console.log('PASS',engine.name(),title,width+'x'+height);
    await page.close();
  }
}finally{
  await browser.close();
}
