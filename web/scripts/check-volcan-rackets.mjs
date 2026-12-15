// node web/scripts/check-volcan-rackets.mjs http://127.0.0.1:8787 [--webkit]
import assert from 'node:assert/strict';
import { chromium, webkit } from '@playwright/test';

const origin = new URL(process.argv[2] || 'http://127.0.0.1:8787');
assert(['127.0.0.1','localhost','[::1]'].includes(origin.hostname));
const engine = process.argv.includes('--webkit') ? webkit : chromium;
const browser = await engine.launch(engine===webkit ? {} : {executablePath:process.env.CHROMIUM_PATH});
try {
  const page = await browser.newPage({serviceWorkers:'block'});
  await page.goto(new URL('/games/nico-volcan-cup/',origin).href);
  const frames = await page.evaluate(async()=>{
    const {drawTennis} = await import('./tennis.js');
    async function art(name) {
      const image = new Image();
      image.src='./art/'+name+'.webp';
      await image.decode();
      return image;
    }
    const stages = await Promise.all(['plaza','coast','night','summit'].map(art));
    const roster = await Promise.all(Array.from({length:8},async(_,id)=>({id,sheet:await art('fighter-'+id)})));
    function court(){
      const canvas=document.createElement('canvas');
      canvas.width=1200;
      canvas.height=675;
      return canvas.getContext('2d',{willReadFrequently:true});
    }
    // Suppress just the crosshatched strings in a second rendering. Compare
    // final pixels so a player painted over a racket also fails the check.
    const game=court(), bare=court();
    const beds=[];
    let lines=0;
    const {beginPath,moveTo,stroke}=bare;
    bare.beginPath=()=>{lines=0;beginPath.call(bare)};
    bare.moveTo=(x,y)=>{lines++;moveTo.call(bare,x,y)};
    bare.stroke=()=>{
      if(lines<10)return stroke.call(bare);
      const {e,f}=bare.getTransform();
      beds.push({x:Math.round(e),y:Math.round(f)});
    };
    let count=0;
    function check(frame,label){
      const context=frame.players.map(p=>p.id).join(' vs ')+' '+label;
      beds.length=0;
      drawTennis(game,frame);
      drawTennis(bare,frame);
      if(beds.length!==2)throw Error(context+' expected 2 rackets, found '+beds.length);
      for(const side of [0,1]){
        const bed=beds.find(({x})=>side ? x>600 : x<600);
        if(!bed)throw Error(context+' missing racket on side '+side);
        const {x,y}=bed;
        const pixels=c=>c.getImageData(x-100,y-100,200,200).data;
        const a=pixels(game), b=pixels(bare);
        let visible=0;
        for(let i=0;i<a.length;i+=4){
          if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])<40)continue;
          const u=x-100+i/4%200, v=y-100+Math.floor(i/800);
          if(u<4||u>=1196||v<4||v>=671)throw Error(context+' strings cropped at '+[u,v]);
          visible++;
        }
        if(visible<500)throw Error(context+' obscured racket on side '+side+' ('+visible+' pixels)');
      }
      count++;
    }
    for(let id=0;id<8;id++){
      const players=[roster[id],roster[(id+5)%8]];
      const frame={players,background:stages[id%4],time:0,active:0,age:Infinity};
      check(frame,'ready');
      for(const side of [0,1]){
        const shot={...frame,active:1-side,last:{side,correct:true}};
        for(const age of [90,180,262,380,560])check({...shot,age},'side '+side+' at '+age+'ms');
      }
      for(const winner of [0,1,null]){
        const last=winner===null ? {side:1,correct:true,shared:true} : {side:1-winner,correct:false};
        for(const reduced of [false,true]){
          check({...frame,last,reduced,done:true,winner,active:null,age:reduced?0:1400},
            (winner===null?'draw':'winner '+winner)+' reduced '+reduced);
        }
      }
    }
    return count;
  });
  console.log('PASS',engine.name(),frames,'tennis frames, two visible rackets through swings and celebrations');
} finally {
  await browser.close();
}
