(() => {
'use strict';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const names=['Lanternwood','The broken aqueduct','Moonspire'];
const missions=['Bounce on red caps to find Bram.','Ride the rafts to free Pippa.','Leap off cracked stones to save Wisp.'];
const friends=['bram','pippa','wisp'];
// Gap, length, surface height, feature. Each line ends in a permanent safe landing.
// Horizontal rafts travel ±25; lifts travel ±20. The lower trail never needs a boost.
const courses=[
 [
  [0,315,296],[42,214,269,'cap'],[52,205,267,'beetle'],[51,185,233],[64,235,277,'lantern'],
  [40,230,255,'briar'],[62,153,220],[68,208,264,'cap'],[53,233,276,'beetle'],[65,207,254,'lantern'],
  [60,172,221],[61,210,269,'pod'],[39,184,236,'briar'],[64,168,252,'raft'],[57,202,279,'lantern'],
  [51,196,252,'cap'],[60,185,251,'beetle'],[70,167,234,'raft'],[46,219,256,'pod'],[52,217,230,'lantern'],
  [64,160,260,'briar'],[66,138,223],[76,224,250,'beetle'],[67,306,280,'gate']
 ],
 [
  [0,280,287],[66,146,265,'raft'],[76,172,252,'cap'],[54,203,271,'briar'],[58,157,248,'lift'],[71,215,239,'lantern'],
  [72,153,256,'raft'],[68,171,226,'beetle'],[86,158,240,'lift'],[63,211,269,'cap'],[71,180,263,'beetle'],[66,268,239,'lantern'],
  [68,151,212,'raft'],[69,160,238,'lift'],[70,149,251,'raft'],[70,206,270,'beetle'],[79,210,259,'lantern'],
  [56,183,237,'briar'],[61,197,270,'cap'],[69,163,256,'raft'],[76,133,230,'lift'],[55,205,240,'lantern'],
  [72,142,266,'raft'],[69,189,229,'pod'],[65,134,209,'raft'],[73,290,245,'gate']
 ],
 [
  [0,277,288],[68,145,249,'crack'],[81,190,263,'cap'],[72,181,254,'briar'],[68,131,234,'crack'],[76,207,263,'lantern'],
  [58,146,239,'lift'],[82,134,218,'crack'],[74,190,250,'beetle'],[71,123,223,'raft'],[75,220,248,'lantern'],
  [82,210,266,'cap'],[69,170,264,'briar'],[79,131,234,'crack'],[82,136,211,'crack'],[68,208,255,'lantern'],
  [80,173,227,'pod'],[69,150,245,'lift'],[65,178,268,'cap'],[76,140,250,'crack'],[72,274,226,'lantern'],
  [72,151,239,'raft'],[66,152,207,'crack'],[76,177,240,'briar'],[80,129,215,'lift'],[78,200,251,'lantern'],
  [80,119,224,'crack'],[88,185,249,'pod'],[74,126,222,'crack'],[89,290,244,'gate']
 ]
];
function level(i){
 let edge=0;
 const ledges=courses[i].map(([gap,w,y,type],n)=>{
  const x=edge+gap; edge=x+w;return {n,x,w,y,type,bx:x,by:y,fall:-1};
 });
 const final=ledges.at(-1),lanterns=ledges.filter(p=>p.type==='lantern');
 const foes=ledges.filter(p=>['pod','beetle','briar'].includes(p.type)).map(p=>({p,x:p.x+p.w/2,y:p.y-15,dead:false}));
 // One raised branch per mushroom. The center detour contains the chapter jewel.
 const loot=[];
 ledges.filter(p=>p.type==='cap').forEach((p,j)=>{
  const x=p.x+p.w*.7;
  for(let k=0;k<2;k++){
   const sx=x+88+k*182,sy=p.y-(k?143:111);
   ledges.push({x:sx,w:126,y:sy,type:'high',fall:-1});
   if(k)loot.push({x:sx+63,y:sy-23,gem:j===1,got:false});
  }
 });
 return {ledges,lanterns,foes,loot,end:final.x+final.w-55,base:final.y,saved:false};
}
function open({mode,exit,reward,sound}){
 const root=document.createElement('section');root.className='race quest';
 root.innerHTML=`<style>
.quest .q-stats{font-size:clamp(11px,3vw,14px)}
@media(orientation:portrait){.quest .q-note{top:max(90px,calc(env(safe-area-inset-top) + 82px))}}

.quest .q-pause::before{content:"";display:block;width:5px;height:16px;border-inline:4px solid currentColor;margin:auto}
.quest [data-key=left]::before,.quest [data-key=right]::before{content:"";display:block;width:11px;height:11px;border-top:3px solid currentColor;border-right:3px solid currentColor;margin:auto;transform:rotate(45deg)}
.quest [data-key=left]::before{transform:rotate(-135deg)}
.quest .q-path{display:block;background:#0d1b1c;border-radius:8px;margin:5px 0 1px;overflow:hidden}
.quest .q-path i{display:block;background:linear-gradient(90deg,#d39946,#fff098);height:3px;transform-origin:left}
.quest .race-sheet>div{max-height:85dvh;overflow:auto}
.quest footer button{padding:8px clamp(7px,2vw,14px)}
@media(max-height:470px){
 .quest header div{padding:5px 10px}
 .quest header b{font-size:17px}
 .quest .race-sheet>div{padding:13px}
}
</style>`+'<canvas class="race-sky" aria-label="Platform adventure"></canvas><header><div><b class="q-name"></b><small class="q-stats"></small><span class="q-path" aria-hidden="true"><i></i></span></div><button class="q-pause" aria-label="Pause adventure"></button></header><p class="q-note" role="status"></p><footer><div><button data-key="left" aria-label="Move left"></button><button data-key="right" aria-label="Move right"></button></div><div><button data-key="jump">Jump</button><button data-key="slash">Slash</button></div></footer><div class="race-sheet" hidden></div>';
 document.querySelector('#app').append(root);const el=s=>root.querySelector(s),canvas=el('canvas'),g=canvas.getContext('2d'),sheet=el('.race-sheet'),meter=el('.q-path i');
 const imgs={};for(const id of friends){imgs[id]=new Image();imgs[id].src='assets/villager-'+id+'.webp';}
 const held=new Set(), easy=mode==='easy',crumble=easy?1.45:.84,still=matchMedia('(prefers-reduced-motion: reduce)').matches;let i=0,world,px,py,vx,vy,ground,flaps,face,cam,t=0,total=0,checkpoint,hearts,hit,slash,dash,cool,treasure=0,cutCount=0,paused=false,done=false,last=0,raf,notice=0,lit=0,ward=false,dust=[],jumpBuffer=0,coyote=0,liftCam=0;
 const note=(s,n=2.4)=>{el('.q-note').textContent=s;notice=n;};
 function load(n){i=n;world=level(i);checkpoint=world.ledges[0];lit=liftCam=0;ward=false;hearts=3;px=54;py=world.ledges[0].y;vx=vy=0;ground=world.ledges[0];flaps=2;face=1;cam=0;t=hit=slash=dash=cool=jumpBuffer=coyote=0;dust=[];el('.q-name').textContent=names[i];window.HollowAudio?.setScene('flight',i);note(missions[i]+(matchMedia('(pointer:coarse)').matches?' Tap Jump twice to flap.':' Arrows · Space twice · X to slash'),4);update();}
 function update(){el('.q-stats').textContent=(i+1)+'/3 · '+(easy?'Easy':'♥'.repeat(hearts))+' · '+lit+'/'+world.lanterns.length+' lamps · '+treasure+'/3 gems';}
 function sparks(x,y,color){if(still)return;for(let j=0;j<14;j++)dust.push({x,y,vx:(Math.random()-.5)*180,vy:-Math.random()*145,life:.55,color});}
 function strike(){if(cool>0)return;slash=.34;dash=.16;cool=.48;sound('slash');}
 function press(k){if(paused||done)return;held.add(k);if(k==='jump')jumpBuffer=.15;if(k==='slash')strike();}
 function resetPos(){const p=checkpoint;px=lit?p.x+36:54;liftCam=slash=jumpBuffer=coyote=0;py=p.y;ground=p;flaps=2;vx=vy=0;hit=1.2;dash=0;cam=Math.max(0,px-130);}
 function harm(fall){if(hit>0&&!fall)return;if(!fall&&ward){ward=false;hit=1.5;sound('gate');sparks(px,py-20,'#b4fff4');note('Shield saved you!',1);return;}if(!easy)hearts=Math.max(0,hearts-1);sound('hit');update();if(!hearts){paused=true;held.clear();dialog('Catch your breath','Resume at your last lantern.',['Continue','Home']);return;}if(fall)resetPos();else{hit=1.2;vy=-210;ground=null;}note(fall?'Back at the lantern. Jump again in midair.':'Jump on top or slash to clear the way.');}
 function dialog(title,msg,buttons){sheet.hidden=false;sheet.innerHTML='<div><h2>'+title+'</h2><p>'+msg+'</p>'+buttons.map(a=>'<button data-go="'+a+'">'+a+'</button>').join('')+'</div>';sheet.querySelector('button').focus();}
 function pause(){if(done||paused)return;paused=true;held.clear();cancelAnimationFrame(raf);dialog('Adventure paused',names[i],['Continue','Home']);}
 function finish(){world.saved=true;held.clear();paused=true;sound('rescue');if(i===2){done=true;const apples=18+treasure*5;reward(apples);dialog('The village lights are back!', 'All three friends are home. '+treasure+'/3 moon gems · '+cutCount+' obstacles cleared · '+Math.floor(total)+' seconds. Your pantry earned '+apples+' apples.',['Play again','Home']);}else dialog(['Bram is free!','Pippa is free!'][i],'Your next trail leads to '+names[i+1]+'.',['Next chapter','Home']);}
 function nextFrame(){paused=false;sheet.hidden=true;last=0;raf=requestAnimationFrame(frame);}
 sheet.onclick=e=>{const b=e.target.closest('[data-go]');if(!b||!paused)return;switch(b.dataset.go){case 'Home':close();return;case 'Continue':if(!hearts){hearts=3;resetPos();update();}break;case 'Next chapter':load(i+1);break;case 'Play again':done=false;total=treasure=cutCount=0;load(0);break;}nextFrame();};
 function close(){cancelAnimationFrame(raf);window.removeEventListener('keydown',kd);window.removeEventListener('keyup',ku);document.removeEventListener('visibilitychange',visibility);root.remove();exit();}
 const map={ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right',' ':'jump',ArrowUp:'jump',w:'jump',x:'slash',j:'slash'};
 function kd(e){if(e.key==='Escape'){pause();return;}if(!map[e.key]||paused||done)return;e.preventDefault();if(!e.repeat)press(map[e.key]);}
 function ku(e){held.delete(map[e.key]);}
 function visibility(){if(document.hidden)pause();}
 window.addEventListener('keydown',kd);window.addEventListener('keyup',ku);document.addEventListener('visibilitychange',visibility);el('.q-pause').onclick=pause;
 root.querySelectorAll('[data-key]').forEach(b=>{const k=b.dataset.key;b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);press(k);};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>held.delete(k);b.onclick=e=>{if(!e.detail&&!held.has(k)&&e.pointerType==='' ){press(k);held.delete(k);}};});
 function tick(dt){
  t+=dt;total+=dt;
  if(notice>0&&(notice-=dt)<=0)el('.q-note').textContent='';
  hit=Math.max(0,hit-dt);slash=Math.max(0,slash-dt);dash=Math.max(0,dash-dt);cool=Math.max(0,cool-dt);
  coyote=ground?.115:Math.max(0,coyote-dt);
  for(const p of world.ledges){
   if(p.type==='lift'||p.type==='raft'){
    const ox=p.x,oy=p.y,d=Math.sin(t*(easy?1.12:1.58)+p.n*1.8);
    if(p.type==='lift')p.y=p.by+d*20;else p.x=p.bx+d*25;
    if(p===ground){px+=p.x-ox;py+=p.y-oy;}
   }
   if(p.fall>=0){p.fall+=dt;if(p.fall>3.4)p.fall=-1;}
  }
  const dir=Number(held.has('right'))-Number(held.has('left'));if(dir)face=dir;
  vx+=((dash?face*445:dir*225)-vx)*(1-Math.exp(-dt*(dash?42:15)));
  if(jumpBuffer>0&&(flaps>0||coyote>0)){
   if(coyote>0)flaps=2;
   vy=flaps===2?-390:-332;flaps--;ground=null;coyote=0;jumpBuffer=0;
   sparks(px,py,'#c9ffbd');sound('choose');
  }
  jumpBuffer-=dt;
  const prevY=py;
  px=clamp(px+vx*dt,12,world.end+20);vy+=930*dt;
  if(held.has('jump')&&vy>72)vy=72;
  py+=vy*dt;ground=null;
  if(vy>=0)for(const p of world.ledges){
   if(p.fall>=crumble||px<p.x-7||px>p.x+p.w+7||prevY>p.y+1||py<p.y)continue;
   py=p.y;vy=0;flaps=2;ground=p;
   if(p.type==='crack'&&p.fall<0)p.fall=0;
   if(p.type==='cap'&&Math.abs(px-(p.x+p.w*.7))<18){
    vy=-548;ground=null;coyote=0;flaps=1;sound('gate');sparks(px,py,'#ffda88');
   }
   break;
  }
  const next=world.lanterns[lit];
  if(next&&px>=next.x+36&&py<=next.y+8){
   lit++;checkpoint=next;sound('gate');sparks(next.x+36,next.y-51,'#ffe8a3');
   note('Lantern '+lit+' of '+world.lanterns.length+' lit · Checkpoint',1.35);update();
  }
  for(const f of world.foes){
   if(f.dead)continue;
   const p=f.p,phase=t*(easy?1.4:2)+p.n;
   const pod=p.type==='pod',beetle=p.type==='beetle';
   f.x=p.x+p.w*.5+(beetle?p.w*.32*Math.sin(phase):0);
   f.y=p.y-15-(pod?Math.max(0,Math.sin(phase))*82:0);
   f.warning=pod&&Math.sin(phase)<0&&Math.cos(phase)>.58;
   if(Math.abs(f.x-px)>(slash?60:24)||Math.abs(f.y-(py-16))>(slash?44:29))continue;
   if(slash||vy>0&&prevY<=f.y+4){
    f.dead=true;cutCount++;
    if(!slash){vy=-308;ground=null;flaps=1;coyote=0;}
    sparks(f.x,f.y,'#ffc292');sound('cut');
   }else harm(false);
   if(paused)return;
  }
  for(const z of world.loot){
   if(z.got||Math.hypot(px-z.x,py-18-z.y)>34)continue;
   z.got=true;
   if(z.gem){treasure++;note('Moon gem · 5 bonus apples at the finish!');}
   else {ward=true;note('Firefly shield · Blocks one hit!');}
   update();sound('gold');sparks(z.x,z.y,z.gem?'#e9baff':'#b4ffee');
  }
  if(Math.abs(px-world.end)<64&&Math.abs(py-world.base)<64){
   if(slash){sparks(world.end,py-20,'#ffdf78');finish();return;}
   if(notice<.3)note('Slash the vines to open the cage.',.5);
  }
  if(py>425){harm(true);if(paused)return;}
  for(const d of dust){d.life-=dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.vy+=210*dt;}
  dust=dust.filter(d=>d.life>0);
  liftCam+=(clamp(126-py,0,126)-liftCam)*(1-Math.exp(-dt*9));
 }
 function oval(x,y,a,b,color,angle=0){g.fillStyle=color;g.beginPath();g.ellipse(x,y,a,b,angle,0,2*Math.PI);g.fill();}
 function stroke(points,color,width=1){
  g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.moveTo(points[0],points[1]);
  for(let j=2;j<points.length;j+=2)g.lineTo(points[j],points[j+1]);g.stroke();
 }
 function polygon(points,color){
  g.fillStyle=color;g.beginPath();g.moveTo(points[0],points[1]);
  for(let j=2;j<points.length;j+=2)g.lineTo(points[j],points[j+1]);g.closePath();g.fill();
 }
 function wash(h,colors){
  const b=g.createLinearGradient(0,0,0,h);
  colors.forEach((c,j)=>b.addColorStop(j/(colors.length-1),c));return b;
 }
 function glow(x,y,r,tint){
  const haze=g.createRadialGradient(x,y,0,x,y,r);
  haze.addColorStop(0,tint);haze.addColorStop(1,tint.slice(0,7)+'00');oval(x,y,r,r,haze);
 }
 function lantern(x,y,on){
  g.save();g.translate(x,y);
  stroke([-14,0,-14,-62,0,-67,0,-58],'#301b24',6);
  stroke([-15,0,-15,-62,0,-67,0,-58],'#c38b45',3);
  if(on)glow(0,-46,40,'#ffcf56cc');
  polygon([-10,-56,10,-56,8,-35,0,-29,-8,-35],'#3d2633');
  polygon([-7,-54,7,-54,5,-37,0,-34,-5,-37],on?'#ffbb35':'#998164');
  oval(0,-45,3,8,on?'#ffffcf':'#d4c09a');
  polygon([-13,-55,0,-63,13,-55],'#eaba6f');
  stroke([-8,-36,8,-36],'#f4d396',2);g.restore();
 }
 function platform(p){
  const {x,y,w,type}=p,ride=type==='raft'||type==='lift',high=type==='high',wood=ride||high||i===0;
  if(p.fall>crumble+.4)return;
  g.save();
  if(p.fall>crumble){g.globalAlpha=1-(p.fall-crumble)/.4;g.translate(0,700*(p.fall-crumble)**2);}
  g.translate(x,y+(p.fall>0&&!still?Math.sin(t*43)*1.7:0));
  const rock=i===2?['#65567b','#342852','#171832']:['#7e8582','#364950','#162835'];
  if(wood){
   const depth=high?20:ride?24:37;
   polygon([0,0,w,0,w-8,depth*.64,w*.79,depth*.89,w*.58,depth*.81,w*.36,depth,10,depth*.63],wash(depth,['#ac7442','#553428','#231d27']));
   for(let k=0;k<4;k++){
    const r=7+k*3.6;
    stroke([11,r,w*.36,r+Math.sin(k)*4,w*.61,r+2,w-14,r-1],k%2?'#d7a56a63':'#25142766',1.4);
   }
   if(!ride&&!high){
    for(let a=21;a<w-30;a+=64){
     const depth=32+13*Math.cos(a*.3),sway=still?0:Math.sin(t*1.6+a)*2;
     stroke([a,9,a-3,21,a+sway,depth+14],'#264331',1.7);
     for(let j=0;j<4;j++){
      const side=j%2?1:-1;
      oval(a+side*3+sway*j/4,Math.min(depth+12,19+j*7),6,2.5,j%2?'#6c9345':'#9cba57',side*.8);
     }
    }
   }
   if(ride){
    const lift=type==='lift';
    for(const a of [13,w-13])for(let j=-1;j<=1;j++)stroke([a+j*4,-3,a+4+j*4,19],'#edc07b',2.5);
    glow(w*.5,11,24,'#7ad9ee88');
    for(const s of [-1,1]){
     g.save();g.translate(w*.5,11);if(lift)g.rotate(Math.PI/2);
     stroke([s*5,-5,s*12,0,s*5,5],'#affcff',2);g.restore();
    }
   }
  }else{
   const stone=wash(46,rock);
   for(let a=0;a<w-1;a+=32){
    const d=34+12*Math.cos(a*2),b=Math.min(w,a+32);
    polygon([a+.5,0,b,0,b-1,d*.64,(b+a)*.5,d,a+1,d*.78],stone);
    stroke([a+3,d*.66,a+2,7,b-2,7],'#e3daea4d',1.3);
   }
   if(i===1){
    const stream=wash(140,['#c6ffffa6','#83d6eb55','#8be9ff00']);
    for(const a of [11,w-17]){
     g.fillStyle=stream;g.fillRect(a,8,8,125);
     for(let k=0;k<4;k++){const h=12+((still?0:t*73)+k*23+a)%85;stroke([a+3,h,a+3,h+9],'#bdeaff7a',1);}
    }
   }else{
    for(let a=12;a<w-15;a+=42){
     const d=32+18*Math.sin(a);
     polygon([a,14,a+10,8,a+15,16,a+5,d],'#776599');
     polygon([a+10,8,a+15,16,a+5,d],'#b5a6df');
    }
   }
  }
  const rim=ride?'#91eeef':high?'#ffd785':type==='crack'?'#ffa987':['#c2d979','#a8dbce','#d7c3ff'][i];
  g.fillStyle='#1d202b';g.fillRect(0,-3,w,7);g.fillStyle=rim;g.fillRect(0,-3,w,3.4);
  if(!ride&&(high||i===0))for(let a=4;a<w-4;a+=9){
   oval(a,1,7,3,high?'#bb8748':'#679453',Math.sin(a)*.45);
   oval(a,-2,6,1.7,rim,Math.sin(a)*.45);
   if(a%5===0&&!high){stroke([a,1,a+1,-7],'#638345',1.6);oval(a,-7,2,2,'#f1c76e');}
  }
  if(type==='cap'){
   const a=w*.7;
   oval(a,-5,15,5,'#432433');oval(a,-8,7,10,'#fff1ce');
   oval(a,-14,19,9,'#9d2840');oval(a,-17,18,7,'#ff6f43');
   for(const j of [-1,0,1])oval(a+10*j,-20+2*Math.abs(j),2.6,1.8,'#ffe5bd');
   const y=-34+(still?0:Math.sin(t*4)*2);
   stroke([a-7,y,a,y-6,a+7,y],'#fff7b9',3);
  }
  if(type==='crack')for(let a=20;a<w-10;a+=37){
   const crack=[a,-4,a-7,7,a+1,10,a-5,24];
   stroke(crack,'#281328',5);stroke(crack,p.fall<0?'#e29b8c':'#ffe8a7',2);
  }
  if(type==='lantern')lantern(36,0,x<=checkpoint.x);
  g.restore();
 }
 function prize(z){
  const x=z.x,y=z.y+(still?0:Math.sin(t*3)*3);
  glow(x,y,32,z.gem?'#cd82ffee':'#7feabcee');
  if(z.gem){
   polygon([x,y-16,x+12,y,x,y+16,x-12,y],'#662f98');
   polygon([x,y-13,x+9,y,x,y+13,x-9,y],'#d495ff');
   polygon([x,y-13,x,y,x-9,y],'#fce2ff');polygon([x,y,x+9,y,x,y+13],'#9857e9');
  }else{
   for(const s of [-1,1])oval(x+8*s,y-4,8,4,'#c5fff7',-s*.6);
   oval(x,y,6,8,'#205862');oval(x,y,3.8,5.5,'#fff9a3');
  }
 }
 function cage(){
  const x=world.end,y=world.base,img=imgs[friends[i]];
  glow(x,y-42,73,'#ffc76480');
  if(img.complete&&img.naturalWidth)g.drawImage(img,x-23,y-55,46,55);
  for(const s of [-1,1]){
   const stem=[x+s*33,y,x+s*26,y-40,x+s*27,y-61,x,y-77];
   stroke(stem,'#342034',9);stroke(stem,'#946235',5);
   for(let j=0;j<4;j++)oval(x+s*32,y-10-j*14,9,4,'#83a74e',-.8*s);
   stroke([x+s*15,y,x+s*10,y-28,x+s*15,y-67],'#613d38',3);
  }
  stroke([x-32,y-18,x+32,y-18],'#c48a42',3);
  oval(x,y-18,8,8,'#fcca6d');oval(x,y-18,3,4,'#4a2636');
 }
 function draw(){
  const w=canvas.clientWidth,h=canvas.clientHeight,ratio=Math.min(devicePixelRatio||1,2);
  if(w<1||h<1)return;
  if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);}
  g.setTransform(ratio,0,0,ratio,0,0);window.drawHollowWorld(g,w,h,px*.85,still?0:t,i,px/world.end);
  const scale=Math.min(h/429,w/407),vw=w/scale,offset=h*.51+(liftCam-199)*scale;
  meter.style.transform='scaleX('+clamp(px/world.end,0,1)+')';
  cam=clamp(px-vw*.33,0,Math.max(0,world.end+100-vw));
  g.save();g.translate(-cam*scale,offset);g.scale(scale,scale);g.lineJoin='round';g.lineCap='round';
  for(const p of world.ledges)if(p.x+p.w>cam-30&&p.x<cam+vw+30)platform(p);
  for(const z of world.loot)if(!z.got&&z.x>cam-40&&z.x<cam+vw+40)prize(z);
  for(const f of world.foes){
   if(f.dead||f.x<cam-60||f.x>cam+vw+60)continue;
   const {x,y,p}=f;
   oval(x,p.y-3,16,3,'#17202e77');
   if(f.warning){stroke([x-7,y-26,x,y-33,x+7,y-26],'#fff396',3);}
   if(p.type!=='beetle'&&window.HollowHazards){window.HollowHazards.draw(g,p.type,x,y,19,still?0:t,i,0,f.warning);continue;}
   for(let j=-1;j<=1;j++)stroke([x+j*8,y,x+j*10+Math.sin(t*15+j)*4,y+13],'#312032',3);
   const art=window.HollowFlightArt?.get('thorn');
   if(art)g.drawImage(art,x-23,y-24,46,46);else oval(x,y,16,13,'#ac4862');
   for(const s of [-1,1])oval(x+s*5,y-2,2,2,'#fff398');
  }
  if(world.end<cam+vw+60)cage();
  if(ward){
   glow(px,py-22,36,'#91f6de77');
   g.beginPath();g.arc(px,py-22,27,0,Math.PI*2);g.lineWidth=1.7;g.strokeStyle='#b4ffef';g.stroke();
  }
  if(still||hit<.01||Math.floor(hit*12)%2===0)window.drawHollowDragon(g,px,py-25+(ground?Math.sin(t*16)*Math.min(2,Math.abs(vx)/100):0),51,t,0,slash?1-slash/.34:0,face,{land:ground?.7:0});
  if(slash){g.strokeStyle='#ffe2a1';g.lineWidth=4;g.beginPath();g.arc(px,py-25,41,face>0?-1.3:1.8,face>0?1:4.4);g.stroke();}
  for(const d of dust){g.fillStyle=d.color;g.globalAlpha=Math.min(1,d.life*3);g.fillRect(d.x,d.y,3,3);}g.restore();
 }
 function frame(ms){if(paused||done)return;const dt=last?Math.min((ms-last)/1000,.06):1/60;last=ms;for(let j=0;j<3&&!paused;j++)tick(dt/3);draw();if(!paused&&!done)raf=requestAnimationFrame(frame);}
 load(0);nextFrame();
}
window.HollowQuest={open};
})();
