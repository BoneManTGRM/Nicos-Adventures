(() => {
'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(x,y,a,b)=>Math.hypot(x-a,y-b);
function open({mode,exit,sound,reward,visitVillage}){
 const root=document.createElement('section');root.className='race wildwood';
 root.innerHTML='<canvas class="race-sky" aria-label="Drag anywhere to steer, or tap a spot to fly there, or use arrow keys"></canvas><header><div><b class="ww-place"></b><small class="ww-status"></small></div><button class="ww-pause" aria-label="Pause Wildwood">Ⅱ</button></header><button class="ww-mission">✦ Lantern Rescue</button><p class="ww-tip" role="status"></p><footer><button data-a="grab">Grab</button><button data-a="sword">⚔ Slash</button><button data-a="eye">Third eye</button></footer><div class="race-sheet" hidden></div>';document.querySelector('#app').append(root);
 const el=s=>root.querySelector(s),c=el('canvas'),g=c.getContext('2d'),sheet=el('.race-sheet'),grab=el('[data-a=grab]'),status=el('.ww-status'),place=el('.ww-place'),tip=el('.ww-tip');
 const imgs={};for(const [k,f] of Object.entries({apple:'pickup-apple',home:'pickup-home',spider:'berry-spinner',friend:'villager-wisp',hatch0:'villager-bram',hatch1:'villager-pippa',hatch2:'villager-wisp'})){imgs[k]=new Image();imgs[k].src='assets/'+f+'.webp';}
 let rescue=null,dash=0,dashCool=0;
 let x,y,vx,vy,face,target,holding,cart,blocks,anchors,spider,apples,shots,parts,cam,scale,off,vw,t,act,eye,eyeCool,immune,webKick,hearts,paused=false,raf,prev,tipUntil,secret,awarded,broken,dirty=true;const keys=new Set();const floor=352,end=1850;
 function say(s,sec=2.6){tip.textContent=s;tipUntil=t+sec;}
 function spark(xx,yy,col,count=13){for(let n=0;n<count;n++)parts.push({x:xx,y:yy,vx:(Math.random()-.5)*190,vy:-Math.random()*155,life:.8,c:col});}
 function reset(){
  rescue=null;dash=dashCool=0;el('.ww-mission').hidden=false;x=85;y=280;vx=vy=0;face=1;target=holding=null;cart={x:302,v:0,ride:false};blocks=[];for(let j=0;j<3;j++)for(let k=0;k<3+j%2;k++)blocks.push({x:440+j*73,y:floor-16-k*31,col:j,row:k,fallen:false,vx:0,vy:0,r:0});
  anchors=[{x:1280,y:134},{x:1475,y:90},{x:1690,y:142}].map(a=>({...a,cut:false}));
  spider={x:1480,y:190,caught:false,fall:0,next:2};apples=[150,196,640,820,1100,1500].map((a,j)=>({x:a,y:floor-19,vx:0,vy:0,thrown:false,home:a}));
  shots=[];parts=[];cam=0;t=act=eye=eyeCool=immune=webKick=broken=0;hearts=3;secret=awarded=false;keys.clear();paused=false;prev=0;sheet.hidden=true;dirty=true;hint();say('Drag to steer or tap an apple to fly there.',5);raf=requestAnimationFrame(frame);
 }
 function hint(){if(rescue){place.textContent="Lantern Rescue";status.textContent=rescue.status();return;}const region=x<720?'Squirrel Picnic':x<1200?'Whisper Falls':'Silkwood Hollow';place.textContent=region;status.textContent=(broken?'Fort down':'Twig fort')+' · '+(secret?'Friend found':'Hidden friend')+' · '+(spider.caught?'Spider caught':anchors.filter(p=>p.cut).length+'/3 knots')+(mode==='adventure'?' · '+'♥'.repeat(hearts):'');}
 function panel(title,body,buttons){paused=true;cancelAnimationFrame(raf);clearSteering();keys.clear();sheet.hidden=false;sheet.innerHTML='<div><h2>'+title+'</h2><p>'+body+'</p>'+buttons.map(([id,label])=>'<button data-do="'+id+'">'+label+'</button>').join('')+'</div>';sheet.querySelector('button').focus();}
 function briefing(){panel('Lantern Rescue','Three hatchlings are lost along the trail. Follow each nest marker and open your third eye to call the hatchling. Lead all three to the lantern village. Wing dash through gold rings. Slash burrs before they hit. Fly a clean three-ring run in 36 seconds for gold.',[['launch','Fly to the rescue'],['resume','Back to Wildwood']]);}
 function launchRescue(){
  reset();el('.ww-mission').hidden=true;
  rescue=LanternRescue.expedition({sound,spark,say,onFinish:({time,best,medals,clears,rings})=>{
   reward(medals);sound('home');panel('The lanterns are lit!', 'Pip, Fern, and Luma made it home. '+['','Bronze','Silver','Gold'][medals]+' medal · '+time+'s (best '+best+'s) · '+rings+'/3 rings · '+clears+' burrs cleared. Your treehouse holds your best medal. You earned 18 pantry apples.',[['village','Visit the village'],['launch','Race again'],['reset','Explore Wildwood']]);
  }});hint();say('Find Pip in the high branches. Fly close and tap Third eye.',4);
 }
 el('.ww-mission').onclick=briefing;
 function pause(){if(!paused)panel('Wildwood paused','Drag anywhere to steer. Tap a spot for a short flight. Arrow keys also steer. G grabs or throws, Space swings, and E opens the third eye.',[['resume','Keep playing'],['reset','Rebuild playground'],['home','Home']]);}
 function close(){paused=true;cancelAnimationFrame(raf);window.removeEventListener('keydown',kd);window.removeEventListener('keyup',ku);document.removeEventListener('visibilitychange',vis);root.remove();exit();}
 sheet.onclick=e=>{const a=e.target.closest('button')?.dataset.do;if(a==='village'){close();visitVillage();}else if(a==='launch')launchRescue();else if(a==='home')close();else if(a==='reset')reset();else if(a==='resume'){paused=false;sheet.hidden=true;prev=0;raf=requestAnimationFrame(frame);}};
 function collapse(b,force){if(b.fallen)return;for(const p of blocks){if(p.col!==b.col||p.row<b.row||p.fallen)continue;p.fallen=true;p.vx=force*.4+20+Math.random()*80;p.vy=-70-Math.random()*60;spark(p.x,p.y,'#d3a462',5);}broken=blocks.filter(p=>p.fallen).length>=6;dirty=true;sound('cut');}
 function action(kind){if(paused)return;
  if(rescue&&kind==='grab'){
   if(dashCool<=0){dash=.5;dashCool=1.8;sound('burst');spark(x-face*15,y,'#a6f4e3',12);}
   return;
  }
  if(rescue&&kind==='eye'){if(eyeCool<=0){eye=2;eyeCool=1.35;sound('burst');rescue.useEye({x,y});hint();}return;}
  if(rescue&&kind==='sword'&&act<=0)rescue.slash({x,y});
  if(kind==='grab'){
   if(cart.ride){cart.ride=false;vy=-140;say('Lift off!');}
   else if(holding){holding.thrown=true;holding.vx=face*505;holding.vy=-65;holding=null;sound('slash');say('Apple away!',.8);}
   else{const nearest=apples.filter(a=>dist(x,y,a.x,a.y)<91).sort((a,b)=>dist(x,y,a.x,a.y)-dist(x,y,b.x,b.y))[0];
    if(Math.abs(x-cart.x)<67&&Math.abs(y-(floor-26))<70&&(!nearest||dist(x,y,cart.x,floor-25)<dist(x,y,nearest.x,nearest.y))){cart.ride=true;cart.v=face*320;say('Ride the cart! Fly up or tap Hop off to leave.');}
    else if(nearest){holding=nearest;holding.thrown=false;sound('apple');say('Face your target and tap Throw.');}
    else say('Get closer to an apple or the beetle cart.',1.4);}
  }else if(kind==='sword'&&act<=0){act=.32;sound('slash');let struck=false;
   for(const a of anchors){if(!a.cut&&dist(x,y,a.x,a.y)<84){a.cut=true;struck=true;spark(a.x,a.y,'#fff0cc');sound('gate');say('Web knot cut!');}}
   for(const b of blocks)if(!b.fallen&&dist(x,y,b.x,b.y)<63)collapse(b,face*180);
   if(!spider.caught&&anchors.every(a=>a.cut)){spider.caught=true;spider.fall=0;shots=[];say('Got him! His own web caught him.',3);sound('rescue');}
   if(!struck&&!spider.caught&&dist(x,y,spider.x,spider.y)<94){spider.next=t+2;spark(spider.x,spider.y,'#d19cef');say('Stunned! Cut the three glowing knots.');}
   dirty=true;
  }else if(kind==='eye'&&eyeCool<=0){eye=2;eyeCool=3;sound('burst');if(!secret&&dist(x,y,985,274)<154){secret=true;say('Wisp was hiding in the hollow stump!',3);sound('rescue');}else say(x<850?'A secret is glowing behind Whisper Falls.':x<1180?'Look inside the stump at the foot of the falls.':'The glowing web knots are within sword reach.');dirty=true;}
 }
 root.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>action(b.dataset.a));el('.ww-pause').onclick=pause;
 function kd(e){if(e.key==='Escape'){pause();return;}if(paused)return;const k=e.key.toLowerCase();if(!['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d','g',' ','e'].includes(k))return;e.preventDefault();keys.add(k);if(!e.repeat){if(k==='g')action('grab');if(k===' ')action('sword');if(k==='e')action('eye');}}
 function ku(e){keys.delete(e.key.toLowerCase());}function vis(){if(document.hidden)pause();}
 window.addEventListener('keydown',kd);window.addEventListener('keyup',ku);document.addEventListener('visibilitychange',vis);
 let finger=null,stick=null;
 function clearSteering(){finger=null;stick=null;target=null;}
 function localPoint(e){const box=c.getBoundingClientRect();return {x:e.clientX-box.left,y:e.clientY-box.top};}
 function moveStick(e){
  if(e.pointerId!==finger||!stick)return;
  const p=localPoint(e),sx=p.x-stick.ox,sy=p.y-stick.oy,distance=Math.hypot(sx,sy);
  if(distance>7)stick.dragged=true;
  const extent=Math.min(42,distance),factor=distance?extent/distance:0;
  stick.dx=sx*factor;stick.dy=sy*factor;
 }
 c.onpointerdown=e=>{
  if(paused||finger!==null||e.button!==0)return;
  const p=localPoint(e);finger=e.pointerId;target=null;
  stick={ox:p.x,oy:p.y,dx:0,dy:0,dragged:false};c.setPointerCapture(finger);
 };
 c.onpointermove=moveStick;
 c.onpointerup=e=>{
  if(e.pointerId!==finger||!stick)return;
  moveStick(e);const tap=!stick.dragged,p=localPoint(e);clearSteering();
  if(tap&&scale)target={x:clamp(cam+p.x/scale,25,end),y:clamp((p.y-off)/scale,57,floor-22)};
 };
 c.onpointercancel=c.onlostpointercapture=e=>{if(e.pointerId===finger)clearSteering();};
 function step(dt){
  dash=Math.max(0,dash-dt);dashCool=Math.max(0,dashCool-dt);t+=dt;act=Math.max(0,act-dt);eye=Math.max(0,eye-dt);eyeCool=Math.max(0,eyeCool-dt);immune=Math.max(0,immune-dt);webKick=Math.max(0,webKick-dt);
  const oldx=x,oldy=y;let dx=(keys.has('arrowright')||keys.has('d')?1:0)-(keys.has('arrowleft')||keys.has('a')?1:0),dy=(keys.has('arrowdown')||keys.has('s')?1:0)-(keys.has('arrowup')||keys.has('w')?1:0);
  if(dx||dy)target=null;
  if(stick?.dragged){
   const distance=Math.hypot(stick.dx,stick.dy),gain=clamp((distance-5)/37,0,1);
   dx=distance?stick.dx/distance*gain:0;dy=distance?stick.dy/distance*gain:0;
  }else if(target){
   dx=clamp((target.x-x)/32,-1,1);dy=clamp((target.y-y)/30,-1,1);
   if(dist(x,y,target.x,target.y)<1.2){target=null;dx=dy=vx=vy=0;}
  }
  if(dash&&!dx&&!dy)dx=face;
  const len=Math.max(1,Math.hypot(dx,dy));vx+=(dx/len*(dash?465:235)-vx)*(1-Math.exp(-dt*(dx?18:36)));vy+=((webKick?-320:dy/len*(dash?360:210))-vy)*(1-Math.exp(-dt*(dy||webKick?18:36)));if(Math.abs(vx)>20)face=Math.sign(vx);
  if(cart.ride&&dy<-.55){cart.ride=false;vy=-180;}
  if(!cart.ride){x=clamp(x+vx*dt,25,end);y=clamp(y+vy*dt,57,floor-22);}
  cart.x+=cart.v*dt;cart.v*=Math.exp(-dt*(cart.ride?.05:.38));if(cart.x<25||cart.x>end){cart.x=clamp(cart.x,25,end);cart.v*=-.65;}
  if(cart.ride){x=cart.x;y=floor-55;face=Math.sign(cart.v)||face;}
  for(const a of apples){if(a===holding){a.x=x+face*27;a.y=y-9;continue;}a.x+=a.vx*dt;a.y+=a.vy*dt;a.vy+=330*dt;if(a.y>floor-15){a.y=floor-15;a.vy*=-.35;a.vx*=Math.exp(-dt*1.4);}if(a.x<18||a.x>end){a.x=clamp(a.x,18,end);a.vx*=-.48;}if(!a.thrown)continue;
   if(Math.abs(a.vx)>70&&dist(a.x,a.y,cart.x,floor-25)<54){cart.v=Math.sign(a.vx)*410;a.vx*=-.25;a.vy=-115;a.thrown=false;sound('cut');say('Runaway cart!',1.4);}
   for(const b of blocks)if(!b.fallen&&dist(a.x,a.y,b.x,b.y)<39&&Math.abs(a.vx)>75){collapse(b,a.vx);a.vx*=.65;}
   if(Math.abs(a.vx)<20)a.thrown=false;}
  for(const b of blocks){if(!b.fallen&&Math.abs(cart.v)>65&&Math.abs(cart.x-b.x)<43&&b.row===0){collapse(b,cart.v);cart.v*=.91;}
   if(b.fallen){b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=340*dt;b.r+=b.vx*dt*.012;if(b.y>floor-8){b.y=floor-8;b.vy*=-.26;b.vx*=Math.exp(-dt*2);}if(Math.abs(b.vx)>57)for(const q of blocks)if(!q.fallen&&dist(b.x,b.y,q.x,q.y)<34)collapse(q,b.vx);}}
  if(spider.caught){spider.fall=Math.min(1,spider.fall+dt*1.5);spider.y+=(287-spider.y)*dt*4;}
  else{spider.x=1480+Math.sin(t*1.5)*87;spider.y=172+Math.cos(t*1.7)*42;
   if(!rescue&&x>1200&&t>spider.next){spider.next=t+2.9;const dd=Math.max(1,dist(x,y,spider.x,spider.y));shots.push({x:spider.x,y:spider.y,vx:(x-spider.x)/dd*165,vy:(y-spider.y)/dd*165,life:4});}}
  if(!rescue&&x>1290&&x<1680&&oldy<=303&&y>303){webKick=.5;sound('gate');spark(x,303,'#b5ecf0');say('Web bounce! Aim for a glowing knot.',1.5);}
  for(const s of shots){s.x+=s.vx*dt;s.y+=s.vy*dt;s.life-=dt;if(dist(s.x,s.y,x,y)<(act?51:24)&&!immune){s.life=0;if(act){sound('cut');spark(s.x,s.y,'#ffdb82');}else{immune=1;sound('hit');if(mode==='adventure'&&--hearts===0){hearts=3;x=1160;y=245;target=null;say('Wisp helped you back to the falls. Your progress is saved here.');}else{vy=-130;say('Silkball! Dodge it or slash it.',1.3);}dirty=true;}}}shots=shots.filter(s=>s.life>0);
  for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=250*dt;p.life-=dt;}parts=parts.filter(p=>p.life>0);
  if(t>tipUntil)tip.textContent='';
  if(dirty||Math.floor(oldx/10)!==Math.floor(x/10)){hint();dirty=false;}grab.textContent=holding?'Throw':cart.ride?'Hop off':dist(x,y,cart.x,floor-25)<70?'Ride / Grab':'Grab';
  if(rescue){
   rescue.update(dt,{x,y,face});hint();
   grab.textContent=dashCool>.01?'Dash '+dashCool.toFixed(1):'Wing dash';
  }
  if(!rescue&&!awarded&&secret&&broken&&spider.caught){awarded=true;reward();sound('home');panel('Wildwood untangled!','You flattened the fort, found Wisp, and caught the spider in its own silk. You earned 18 pantry apples. Keep flying or rebuild everything for another round.',[['resume','Keep exploring'],['reset','Rebuild'],['home','Home']]);}
 }
 function paint(w,h){
  g.setTransform(c.width/w,0,0,c.height/h,0,0);window.drawHollowWorld(g,w,h,x*.8,t,x>720?1:0);
  g.save();g.translate(-cam*scale,off);g.scale(scale,scale);
  const img=(k,xx,yy,ww,hh)=>{const im=imgs[k];if(im.complete&&im.naturalWidth)g.drawImage(im,xx,yy,ww,hh);};
  const line=(a,b,cc,dd,col,width)=>{g.beginPath();g.moveTo(a,b);g.lineTo(cc,dd);g.strokeStyle=col;g.lineWidth=width;g.stroke();};
  const dot=(xx,yy,r,col)=>{g.beginPath();g.arc(xx,yy,r,0,7);g.fillStyle=col;g.fill();};
  const plank=g.createLinearGradient(0,floor,0,floor+55);plank.addColorStop(0,'#90a85d');plank.addColorStop(.12,'#755036');plank.addColorStop(1,'#292a30');g.fillStyle=plank;g.fillRect(0,floor,end+100,90);
  img('home',-35,163,203,202);
  if(!rescue)for(const [sx,label] of [[220,'Twig fort  ›'],[703,'Whisper Falls  ›'],[1152,'Spider web  ›']]){
   line(sx,floor-62,sx,floor,'#66472f',5);g.font='600 13px Georgia';g.textAlign='center';
   const width=g.measureText(label).width+16;g.fillStyle='#4c3729';g.fillRect(sx-width/2,floor-76,width,23);
   g.fillStyle='#fff0be';g.fillText(label,sx,floor-60);
  }
  for(const b of blocks){g.save();g.translate(b.x,b.y);g.rotate(b.r);g.fillStyle=b.row%2?'#ac7650':'#825034';g.strokeStyle='#483121';g.lineWidth=2;g.fillRect(-30,-14,60,28);g.strokeRect(-30,-14,60,28);line(-25,10,25,-10,'#d5ad79',5);line(-25,-9,23,9,'#d5ad79',3);g.restore();}
  g.save();g.translate(cart.x,floor-22);g.fillStyle='#7a4929';g.fillRect(-31,-18,62,24);line(-35,-17,34,-17,'#e4b56e',4);for(const k of [-19,19]){dot(k,13,11,'#353033');dot(k,13,5,'#c7985b');}g.restore();
  for(const a of apples)img('apple',a.x-39,a.y-39,78,78);
  g.fillStyle='#583829';g.fillRect(945,259,82,93);dot(986,293,27,'#1c2625');if(secret)img('friend',961,255+Math.sin(t*4)*3,52,73);
  g.save();g.globalAlpha=secret?.25:.63;for(let j=0;j<12;j++){line(932+j*9,60,927+j*9,342,['#b8ebf3','#73c8d8','#acdce5'][j%3],7);dot(929+j*9,102+(t*135+j*27)%235,3,'#edffff');}g.restore();
  if(eye>0){g.strokeStyle='#b5ffbe';g.lineWidth=3;g.beginPath();g.arc(x,y,32+(2-eye)*74,0,7);g.stroke();dot(985,280,7,'#ffda72');}
  if(!rescue){for(const a of anchors)if(!a.cut){line(a.x,a.y,spider.x,spider.y,'#e0e4ef',2);dot(a.x,a.y,12,'#a57247');dot(a.x,a.y,7+Math.sin(t*4)*2,'#ffdf7b');}
  for(let j=0;j<3;j++){g.beginPath();g.moveTo(1260,283+j*6);g.quadraticCurveTo(1470,342+j*4,1710,280+j*6);g.strokeStyle='#d7dbed';g.lineWidth=2;g.stroke();}
  img('spider',spider.x-95,spider.y-59,190,120);if(spider.caught){for(let j=0;j<5;j++)line(spider.x-67,spider.y-24+j*11,spider.x+65,spider.y+9+j*6,'#e4e5ec',2);}
  for(const s of shots){dot(s.x,s.y,9,'#c9b5db');dot(s.x-2,s.y-2,5,'#fff5ea');}
  }
  if(dash){for(let j=1;j<=4;j++)line(x-face*(12+j*7),y-10+j*4,x-face*(38+j*8),y-10+j*4,"#a9f8d6",2);}
  if(rescue)rescue.draw(g,{x,y},t,cam,vw,{dot,line,img});
  g.globalAlpha=immune&&Math.sin(t*26)>0?.55:1;window.drawHollowDragon(g,x,y,58,t,vy/700,act?1-act/.32:0,face,{burst:eye/2});g.globalAlpha=1;
  if(act){g.strokeStyle='#ffe4a0';g.lineWidth=4;g.beginPath();g.arc(x,y,45,face>0?-1.3:1.9,face>0?1.3:4.4);g.stroke();}
  for(const p of parts){g.globalAlpha=Math.min(1,p.life*2);g.fillStyle=p.c;g.fillRect(p.x,p.y,4,4);}g.restore();
 }
 function frame(ms){if(paused)return;const dt=prev?Math.min(.045,(ms-prev)/1000):0;prev=ms;const w=c.clientWidth,h=c.clientHeight,r=Math.min(devicePixelRatio||1,2);if(c.width!==Math.round(w*r)||c.height!==Math.round(h*r)){c.width=Math.round(w*r);c.height=Math.round(h*r);}scale=Math.min(h/420,w/410);vw=w/scale;off=h*.5-200*scale;cam=clamp(x-vw*.4,0,Math.max(0,end+40-vw));step(dt);paint(w,h);
  if(stick?.dragged){
   g.save();g.strokeStyle='#fff2c499';g.fillStyle='#17393266';g.lineWidth=2;
   for(const [xx,yy,radius] of [[stick.ox,stick.oy,42],[stick.ox+stick.dx,stick.oy+stick.dy,12]]){
    g.beginPath();g.arc(xx,yy,radius,0,Math.PI*2);g.fill();g.stroke();
   }g.restore();
  }if(!paused)raf=requestAnimationFrame(frame);}
 reset();
}
window.HollowWildwood={open};
})();
