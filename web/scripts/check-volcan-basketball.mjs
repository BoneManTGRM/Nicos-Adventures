// node web/scripts/check-volcan-basketball.mjs http://127.0.0.1:8787 [--webkit]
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
    const {drawBasketball} = await import('./basketball.js');
    const {rects} = await import('./frames.js');
    async function art(name) {
      const image = new Image();
      image.src='./art/'+name+'.webp';
      await image.decode();
      return image;
    }
    const stages = await Promise.all(['plaza','coast','night','summit'].map(art));
    const roster = await Promise.all(rects.map(async(_,id)=>({id,sheet:await art('fighter-'+id)})));
    const width=600, height=338;
    function court(){
      const canvas=document.createElement('canvas');
      canvas.width=width;
      canvas.height=height;
      return canvas.getContext('2d',{willReadFrequently:true});
    }
    const game=court(), bare=court(), {drawImage}=bare;
    // The raised hand is the highest part of every victory pose. Measure
    // it directly from the sprite, independently of the game's grip offsets.
    const tips=roster.map(({sheet,id})=>{
      bare.clearRect(0,0,200,320);
      bare.drawImage(sheet,...rects[id][7],0,0,200,320);
      const data=bare.getImageData(0,0,200,12).data;
      let x=0,n=0;
      for(let i=0;i<data.length;i+=4)if(data[i+3]>128){x+=i/4%200;n++}
      if(!n)throw Error('No lifted hand in pose for '+id);
      return x/n/200;
    });
    // Render at phone resolution while preserving the court aspect ratio.
    for(const c of [game,bare])c.scale(width/1200,width/1200);
    const hands=[], balls=[], beforeGrip=[];
    // Capture the finished ball (including seams) just before anything is
    // painted over it. Compare actual pixels, without assuming a glove color
    // or reusing the renderer’s hand offsets.
    let inspectGrip=false, pending;
    const {restore}=game;
    game.drawImage=(image,...args)=>{
      if(inspectGrip && image.width===256 && image.height===256){
        const m=game.getTransform(), r=128*Math.hypot(m.a,m.b);
        pending=[m.e-r,m.f-r,2*r,2*r];
      }
      drawImage.call(game,image,...args);
    };
    game.restore=()=>{
      restore.call(game);
      if(pending){
        beforeGrip.push(game.getImageData(...pending));
        pending=null;
      }
    };
    function checkGrip(frame,label,{x,y,r},before,after){
      if(!before)throw Error(label+' missing ball before grip');
      let support=0,edge=0,center=0;
      for(let i=0;i<after.length;i+=4){
        const diff=k=>Math.abs(before.data[i+k]-after[i+k]);
        if(Math.max(diff(0),diff(1),diff(2))<30)continue;
        const u=(Math.floor(x-r)+i/4%before.width+.5-x)/r;
        const v=(Math.floor(y-r)+Math.floor(i/4/before.width)+.5-y)/r;
        const radius=Math.hypot(u,v);
        if(radius<.16)center++;
        if(radius>.94)continue;
        // A ready grip comes from the player's side. During the lift
        // it can move underneath, where it supports the victory ball.
        const near=x<width/2?-u:u;
        if(frame.done ? v>.25 : near>.15 || (frame.last && v>.15)){
          support++;
          if(radius>.78)edge++;
        }
      }
      if(support<r*r*.035 || edge<r*r*.008)
        throw Error(label+' no visible grip along ball edge '+[x,y,support,edge]);
      if(center>r*r*.015)throw Error(label+' hand covers ball center '+[x,y,center]);
    }
    // Compare with the identical final pixels minus the leather texture.
    // This catches a ball hidden behind another layer as well as a missing one.
    bare.drawImage=(image,...args)=>{
      const m=bare.getTransform();
      if(image.width===256 && image.height===256){
        balls.push({x:m.e,y:m.f,r:128*Math.hypot(m.a,m.b)});
        return;
      }
      const id=roster.findIndex(p=>image===p.sheet);
      if(id>=0 && args[0]===rects[id][7][0] && args[1]===rects[id][7][1]){
        hands.push(m.transformPoint({x:args[4]+args[6]*tips[id],y:args[5]+args[7]*.02}));
      }
      drawImage.call(bare,image,...args);
    };
    let count=0;
    function render(frame){
      const label=frame.players.map(p=>p.id).join(' vs ')+' at '+frame.age+'ms';
      hands.length=balls.length=beforeGrip.length=0;
      inspectGrip=frame.done || !frame.last || frame.age===304;
      drawBasketball(game,frame);
      drawBasketball(bare,frame);
      const expected=frame.done && frame.winner===null ? 2 : 1;
      if(balls.length!==expected)throw Error(label+' expected '+expected+' visible, found '+balls.length);
      for(const [index,ball] of balls.entries()){
        const {x,y,r}=ball;
        if(r<12 || x<r || x>width-r || y<r || y>height-r)throw Error(label+' cropped or tiny ball');
        const pixels=c=>c.getImageData(x-r,y-r,2*r,2*r).data;
        const a=pixels(game),b=pixels(bare);
        if(inspectGrip)checkGrip(frame,label,ball,beforeGrip[index],a);
        let visible=0;
        for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])>45)visible++;
        if(visible<Math.PI*r*r*.25)throw Error(label+' obscured ball');
        if(frame.done){
          if(frame.winner!==null && (x<width/2?0:1)!==frame.winner)throw Error(label+' wrong winner');
          const hand=hands.find(p=>(p.x<width/2)===(x<width/2));
          if(!hand || Math.abs(hand.x-x)>r || Math.abs(hand.y-y-r)>r*.55)
            throw Error(label+' ball detached from raised hand '+[x,y,r,hand?.x,hand?.y]);
        }
      }
      count++;
      return balls[0];
    }
    for(let id=0;id<roster.length;id++){
      const frame={players:[roster[id],roster[(id+5)%8]],background:stages[id%4]};
      for(const winner of [0,1,null])for(const reduced of [false,true]){
        render({...frame,winner,reduced,age:reduced?960:1400,done:true,active:null,last:{side:1,correct:winner!==0}});
      }
      for(const side of [0,1]){
        const ready=render({...frame,active:side,age:Infinity});
        if((ready.x<width/2?0:1)!==side)throw Error('Ball on wrong side at rest');
        for(const correct of [true,false]){
          const shot={...frame,active:1-side,last:{side,correct}};
          let prior=ready;
          // Sample the gather and release one display frame apart.
          for(let age=0;age<=480;age+=16){
            const next=render({...shot,age});
            if(Math.hypot(next.x-prior.x,next.y-prior.y)>prior.r)throw Error(id+' shot jumped at '+age+'ms');
            prior=next;
          }
          for(const age of [620,790,890,960,1060,1180])render({...shot,age});
          // A make must drop through the net. A miss bounces to one side.
          const rebound=render({...shot,age:1000});
          const inNet=Math.abs(rebound.x-width/2)<rebound.r && rebound.y>height/3;
          if(inNet!==correct)throw Error('Shot outcome disagrees with the math answer');
          const start=render({...shot,age:10,reduced:true});
          const end=render({...shot,age:920,reduced:true});
          if(start.x!==end.x || start.y!==end.y || start.r!==end.r)throw Error('Reduced motion drift');
        }
      }
    }
    return count;
  });
  console.log('PASS',engine.name(),frames,'free throw frames, visible grips, continuous releases and supported victory balls');
} finally {
  await browser.close();
}
