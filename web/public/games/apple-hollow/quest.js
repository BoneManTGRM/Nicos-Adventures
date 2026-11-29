(() => {
'use strict';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const names=['Lanternwood','The broken aqueduct','Moonspire'];
// Positions are in world units. Heights are the walkable surface measured from the top.
const courses=[
 [[0,400,300],[440,190,267],[665,155,236],[852,250,290],[1180,210,249],[1440,280,282],[1770,220,245],[2020,370,280],[550,94,165],[722,100,130],[1265,90,142]],
 [[0,295,295],[345,182,265],[590,150,222],[820,235,277],[1120,130,250],[1350,180,219],[1570,200,267],[1840,165,232],[2070,330,278],[896,100,160],[1062,105,124]],
 [[0,305,292],[354,145,249],[570,130,225],[774,180,277],[1020,144,240],[1240,168,209],[1485,170,263],[1720,145,224],[1940,130,194],[2130,307,244],[826,91,155],[1000,100,123]]];
const missions=['Find Bram beyond the lantern bridge.','Cross the water and free Pippa.','Reach the moon gate and free Wisp.'];
const friends=['bram','pippa','wisp'];
function level(i){
 const ledges=courses[i].map(([x,w,y],n)=>({x,w,y,bx:x,move:i>0&&[2,4].includes(n),breakable:i===2&&[3,6].includes(n),fall:-1, spring:n===1||n===4}));
 const final=ledges.filter(p=>p.x>2000).at(-1);
 return {ledges,end:final.x+final.w-52,base:final.y,foes:[3,5,7].map((n,j)=>({p:ledges[n],t:j*2,dead:false})),gem:{x:ledges.at(-1).x+45,y:ledges.at(-1).y-22,got:false},saved:false};
}
function open({mode,exit,reward,sound}){
 const root=document.createElement('section');root.className='race quest';
 root.innerHTML='<canvas class="race-sky" aria-label="Platform adventure"></canvas><header><div><b class="q-name"></b><small class="q-stats"></small></div><button class="q-pause" aria-label="Pause adventure">Ⅱ</button></header><p class="q-note" role="status"></p><footer><div><button data-key="left" aria-label="Move left">◀</button><button data-key="right" aria-label="Move right">▶</button></div><div><button data-key="jump">Jump</button><button data-key="slash">Slash</button></div></footer><div class="race-sheet" hidden></div>';
 document.querySelector('#app').append(root);const el=s=>root.querySelector(s),canvas=el('canvas'),g=canvas.getContext('2d'),sheet=el('.race-sheet');
 const imgs={};for(const id of friends){imgs[id]=new Image();imgs[id].src='assets/villager-'+id+'.webp';}
 const held=new Set(), easy=mode==='easy';let i=0,world,px,py,vx,vy,ground,flaps,face,cam,t=0,total=0,checkpoint,hearts,hit,slash,dash,cool,treasure=0,cutCount=0,paused=false,done=false,last=0,raf,notice=0,checkpointHit=false,dust=[],jumpBuffer=0,coyote=0,step=0;
 const note=(s,n=2.4)=>{el('.q-note').textContent=s;notice=n;};
 function load(n){i=n;world=level(i);checkpoint=54;checkpointHit=false;hearts=3;px=54;py=world.ledges[0].y;vx=vy=0;ground=world.ledges[0];flaps=2;face=1;cam=0;t=hit=slash=dash=cool=jumpBuffer=coyote=0;dust=[];el('.q-name').textContent=names[i];note(missions[i]+(matchMedia('(pointer:coarse)').matches?' Tap Jump twice to flap.':' Arrows move · Space jumps · X slashes.'),4);update();}
 function update(){el('.q-stats').textContent=(i+1)+'/3 · '+(easy?'Easy':'♥'.repeat(hearts))+' · '+treasure+' moon gems';}
 function sparks(x,y,color){for(let j=0;j<14;j++)dust.push({x,y,vx:(Math.random()-.5)*180,vy:-Math.random()*145,life:.55,color});}
 function strike(){if(cool>0)return;slash=.34;dash=.16;cool=.48;sound('slash');}
 function press(k){if(paused||done)return;held.add(k);if(k==='jump')jumpBuffer=.13;if(k==='slash')strike();}
 function resetPos(){const p=checkpointHit?world.ledges[5]:world.ledges[0];px=checkpoint;py=p.y;ground=p;flaps=2;vx=vy=0;hit=1.2;dash=0;cam=Math.max(0,px-130);}
 function harm(fall){if(hit>0&&!fall)return;if(!easy)hearts=Math.max(0,hearts-1);sound('hit');update();if(!hearts){paused=true;held.clear();dialog('Catch your breath','Resume at your last lantern.',['Continue','Home']);return;}if(fall)resetPos();else{hit=1.2;vy=-210;ground=null;}note(fall?'Back at the lantern. Jump again in midair.':'Stomp or slash the thorn beetles.');}
 function dialog(title,msg,buttons){sheet.hidden=false;sheet.innerHTML='<div><h2>'+title+'</h2><p>'+msg+'</p>'+buttons.map(a=>'<button data-go="'+a+'">'+a+'</button>').join('')+'</div>';sheet.querySelector('button').focus();}
 function pause(){if(done||paused)return;paused=true;held.clear();cancelAnimationFrame(raf);dialog('Adventure paused',names[i],['Continue','Home']);}
 function finish(){world.saved=true;held.clear();paused=true;sound('rescue');if(i===2){done=true;const apples=18+treasure*5;reward(apples);dialog('The village lights are back!', 'All three friends are home. '+treasure+'/3 moon gems · '+cutCount+' beetles cleared · '+Math.floor(total)+' seconds. Your pantry earned '+apples+' apples.',['Play again','Home']);}else dialog(['Bram is free!','Pippa is free!'][i],'Your next trail leads to '+names[i+1]+'.',['Next chapter','Home']);}
 function nextFrame(){paused=false;sheet.hidden=true;last=0;raf=requestAnimationFrame(frame);}
 sheet.onclick=e=>{const b=e.target.closest('[data-go]');if(!b)return;switch(b.dataset.go){case 'Home':close();return;case 'Continue':if(!hearts){hearts=3;resetPos();update();}break;case 'Next chapter':load(i+1);break;case 'Play again':done=false;total=treasure=cutCount=0;load(0);break;}nextFrame();};
 function close(){cancelAnimationFrame(raf);window.removeEventListener('keydown',kd);window.removeEventListener('keyup',ku);document.removeEventListener('visibilitychange',visibility);root.remove();exit();}
 const map={ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right',' ':'jump',ArrowUp:'jump',w:'jump',x:'slash',j:'slash'};
 function kd(e){if(e.key==='Escape'){pause();return;}if(!map[e.key]||paused||done)return;e.preventDefault();if(!e.repeat)press(map[e.key]);}
 function ku(e){held.delete(map[e.key]);}
 function visibility(){if(document.hidden)pause();}
 window.addEventListener('keydown',kd);window.addEventListener('keyup',ku);document.addEventListener('visibilitychange',visibility);el('.q-pause').onclick=pause;
 root.querySelectorAll('[data-key]').forEach(b=>{const k=b.dataset.key;b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);press(k);};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>held.delete(k);b.onclick=e=>{if(!e.detail&&!held.has(k)&&e.pointerType==='' ){press(k);held.delete(k);}};});
 function tick(dt){
  t+=dt;total+=dt;notice-=dt;if(notice<=0)el('.q-note').textContent='';
  hit=Math.max(0,hit-dt);slash=Math.max(0,slash-dt);dash=Math.max(0,dash-dt);cool=Math.max(0,cool-dt);coyote=ground?.10:Math.max(0,coyote-dt);
  for(const p of world.ledges){if(p.move){const old=p.x;p.x=p.bx+Math.sin(t*1.45)*38;if(ground===p)px+=p.x-old;}if(p.fall>=0){p.fall+=dt;if(p.fall>3.2)p.fall=-1;}}
  const dir=(held.has('right')?1:0)-(held.has('left')?1:0);if(dir)face=dir;
  vx+=((dash?face*445:dir*225)-vx)*(1-Math.exp(-dt*(dash?42:15)));
  if(jumpBuffer>0&&(flaps>0||coyote>0)){if(coyote>0)flaps=2;vy=flaps===2?-390:-332;flaps--;ground=null;coyote=0;jumpBuffer=0;sparks(px,py,'#c9ffbd');sound('choose');}jumpBuffer-=dt;
  const prevY=py;px=clamp(px+vx*dt,12,world.end+20);vy+=930*dt;if(held.has('jump')&&vy>72)vy=72;py+=vy*dt;ground=null;
  if(vy>=0){for(const p of world.ledges){if(p.fall>.58||px<p.x-7||px>p.x+p.w+7||prevY>p.y+1||py<p.y)continue;py=p.y;vy=0;flaps=2;ground=p;if(p.breakable&&p.fall<0)p.fall=0;
    if(p.spring&&Math.abs(px-(p.x+p.w*.72))<14){vy=-560;ground=null;flaps=1;sound('gate');sparks(px,py,'#ffda88');}break;}}
  if(px>=world.ledges[5].x+28&&!checkpointHit){checkpointHit=true;checkpoint=world.ledges[5].x+28;sound('gate');note('Lantern lit · checkpoint');}
  for(const f of world.foes){if(f.dead)continue;f.t+=dt;f.x=f.p.x+f.p.w*(.5+.35*Math.sin(f.t*1.9));const fy=f.p.y-13;
   if(Math.abs(f.x-px)<(slash?62:25)&&Math.abs(fy-(py-16))<30){if(slash||vy>0&&prevY<=fy+5){f.dead=true;cutCount++;if(!slash)vy=-308;sparks(f.x,fy,'#ffc292');sound('cut');}else harm(false);if(paused)return;}}
  const z=world.gem;if(!z.got&&Math.hypot(px-z.x,py-18-z.y)<33){z.got=true;treasure++;update();sound('gold');sparks(z.x,z.y,'#d1b8ff');note('Hidden moon gem!');}
  if(Math.abs(px-world.end)<64&&Math.abs(py-world.base)<64){if(slash){sparks(world.end,py-20,'#ffdf78');finish();return;}note('Slash the vines to open the cage.',.3);}
  if(py>425){harm(true);if(paused)return;}
  for(const d of dust){d.life-=dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.vy+=210*dt;}dust=dust.filter(d=>d.life>0);
 }
 function draw(){
  const w=canvas.clientWidth,h=canvas.clientHeight,ratio=Math.min(devicePixelRatio||1,2);if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);}
  g.setTransform(ratio,0,0,ratio,0,0);window.drawHollowWorld(g,w,h,px*.85,t,i);
  const scale=Math.min(h/385,w/385),vw=w/scale,offset=h*.54-195*scale;
  cam=clamp(px-vw*.33,0,Math.max(0,world.end+100-vw));g.save();g.translate(-cam*scale,offset);g.scale(scale,scale);
  for(const p of world.ledges){if(p.x+p.w<cam||p.x>cam+vw||p.fall>.58)continue;const {x,y,w}=p;g.save();g.translate(x,y+(p.fall>0?Math.sin(t*55)*2:0));const bark=g.createLinearGradient(0,0,0,37);bark.addColorStop(0,'#7b5837');bark.addColorStop(.36,'#59402b');bark.addColorStop(1,'#282731');g.fillStyle=bark;g.beginPath();g.moveTo(0,0);g.lineTo(w,0);g.quadraticCurveTo(w-12,24,w*.7,27);g.lineTo(w*.44,39);g.lineTo(w*.32,30);g.quadraticCurveTo(8,35,0,0);g.fill();g.lineWidth=2;g.strokeStyle='#9c754a';for(let j=0;j<3;j++){g.beginPath();g.moveTo(10+j*13,9+j*5);g.quadraticCurveTo(w*.55,22+j*4,w-15-j*15,8+j*3);g.stroke();}g.fillStyle=p.breakable?'#d7a66c':'#608555';g.fillRect(0,-4,w,7);g.fillStyle='#b8d384';for(let a=3;a<w;a+=13){g.beginPath();g.ellipse(a,-3,6,2.4,Math.sin(a)*.35,0,7);g.fill();}
   if(p.spring){g.fillStyle='#eb8058';g.beginPath();g.ellipse(w*.72,-6,17,7,0,0,7);g.fill();g.fillStyle='#fff1bc';g.fillRect(w*.72-5,-10,5,3);}
   if(p===world.ledges[5]){g.fillStyle='#724b2f';g.fillRect(24,-40,3,40);g.fillStyle=checkpointHit?'#ffe77f':'#b9aa81';g.fillRect(17,-42,16,15);}g.restore();}
  const z=world.gem;if(!z.got){g.save();g.translate(z.x,z.y+Math.sin(t*3)*4);g.rotate(Math.PI/4);g.fillStyle='#e7b4ff';g.shadowBlur=14;g.shadowColor='#bc62ff';g.fillRect(-8,-8,16,16);g.restore();}
  for(const f of world.foes){if(f.dead)continue;const xx=f.x??f.p.x+f.p.w*.5,yy=f.p.y-13;g.strokeStyle='#312032';g.lineWidth=3;for(let k=-1;k<=1;k++){g.beginPath();g.moveTo(xx+k*8,yy);g.lineTo(xx+k*9+Math.sin(t*17+k)*4,yy+13);g.stroke();}const art=window.HollowFlightArt.get('thorn');if(art)g.drawImage(art,xx-23,yy-24,46,46);else{g.fillStyle='#bd5470';g.fillRect(xx-14,yy-9,28,18);}g.fillStyle='#ffef8e';g.fillRect(xx-7,yy-3,4,3);g.fillRect(xx+3,yy-3,4,3);}
  const xx=world.end,yy=world.base;const img=imgs[friends[i]];if(img.complete&&img.naturalWidth)g.drawImage(img,xx-23,yy-55,46,55);
  g.strokeStyle='#72543a';g.lineWidth=4;g.strokeRect(xx-29,yy-60,58,60);for(let j=-20;j<27;j+=11){g.beginPath();g.moveTo(xx+j,yy);g.quadraticCurveTo(xx+j-6,yy-25,xx+j+4,yy-60);g.stroke();}
  if(hit<.01||Math.floor(hit*12)%2===0)window.drawHollowDragon(g,px,py-25+(ground?Math.sin(t*16)*Math.min(2,Math.abs(vx)/100):0),51,t,0,slash?1-slash/.34:0,face,{land:ground?.7:0});
  if(slash){g.strokeStyle='#ffe2a1';g.lineWidth=4;g.beginPath();g.arc(px,py-25,41,face>0?-1.3:1.8,face>0?1:4.4);g.stroke();}
  for(const d of dust){g.fillStyle=d.color;g.globalAlpha=Math.min(1,d.life*3);g.fillRect(d.x,d.y,3,3);}g.restore();
 }
 function frame(ms){if(paused||done)return;const dt=last?Math.min((ms-last)/1000,.06):1/60;last=ms;for(let j=0;j<3&&!paused;j++)tick(dt/3);draw();if(!paused&&!done)raf=requestAnimationFrame(frame);}
 load(0);nextFrame();
}
window.HollowQuest={open};
})();
