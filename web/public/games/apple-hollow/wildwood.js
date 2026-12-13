(() => {
'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(x,y,a,b)=>Math.hypot(x-a,y-b);
function open({mode,exit,sound,reward,visitVillage}){
 const root=document.createElement('section');root.className='race wildwood';
 root.innerHTML='<canvas class="race-sky" aria-label="Drag anywhere to steer, or tap a spot to fly there, or use arrow keys"></canvas><header><div><b class="ww-place"></b><small class="ww-status"></small></div><button class="ww-pause" aria-label="Pause Wildwood"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="currentColor"><rect x="3" y="1" width="4" height="16" rx="1"/><rect x="11" y="1" width="4" height="16" rx="1"/></svg></button></header><button class="ww-mission">✦ Lantern Rescue</button><p class="ww-tip" role="status"></p><footer><button data-a="grab">Grab</button><button data-a="sword">⚔ Slash</button><button data-a="eye">Third eye</button></footer><div class="race-sheet" hidden></div>';document.querySelector('#app').append(root);
 const el=s=>root.querySelector(s),c=el('canvas'),g=c.getContext('2d'),sheet=el('.race-sheet'),grab=el('[data-a=grab]'),status=el('.ww-status'),place=el('.ww-place'),tip=el('.ww-tip');
 const imgs={};for(const [k,f] of Object.entries({thorn:'pickup-thorn',branch:'moss-branch',crate:'twig-crate',cart:'orchard-cart',stump:'wisp-stump',apple:'pickup-apple',home:'pickup-home',spider:'berry-spinner',friend:'villager-wisp',hatch0:'villager-bram',hatch1:'villager-pippa',hatch2:'villager-wisp'})){imgs[k]=new Image();imgs[k].src='assets/'+f+'.webp';}
 let rescue=null,dash=0,dashCool=0;
 let x,y,vx,vy,face,target,holding,cart,blocks,anchors,spider,apples,shots,parts,cam,scale,off,vw,t,act,eye,eyeCool,immune,webKick,hearts,paused=false,raf,prev,tipUntil,secret,awarded,broken,dirty=true;const keys=new Set();const floor=352,end=5240;
 // Three optional tasks share the same flight controls and preserve the first playground's reward.
 const areas=['Millpond','Briar Arch','Moonbell Ridge'];
 const goals=['Fly through the blue rings to turn the mill.','Slash the thorn cages to free the fireflies.','Use Third eye near each bell to light the ridge.'];
 const zone=xx=>xx<1850?-1:xx<2940?0:xx<4070?1:2;
 const checkpoint=[1870,2960,4100];
 let marks,guards,visited,bonus,millStart;
 function newTrail(){
  visited=new Set();bonus=false;millStart=null;
  marks=[
   [[2020,234],[2320,112],[2640,225]],
   [[3080,150],[3430,262],[3820,132]],
   [[4240,255],[4590,123],[4960,222]]
  ].flatMap((group,area)=>group.map(([xx,yy])=>({x:xx,y:yy,area,lit:false})));
  guards=[2160,2490,3255,3620,4410,4780].map((base,i)=>({base,x:base,y:180,kind:i<2?'pod':i<4?'briar':'moth',gone:false}));
 }
 const litCount=i=>marks.filter(m=>m.area===i&&m.lit).length;
 function light(m){
  if(m.lit)return;
  m.lit=true;dirty=true;
  spark(m.x,m.y,['#9bfaff','#fdff8e','#ffbb7a'][m.area],24);
  sound(['gate','rescue','apple'][m.area]);
  const n=litCount(m.area);
  if(n===3){
    if(m.area===0)millStart=t;
    hearts=3;
    say(['The mill spins! Free the fireflies ahead.','All free! Fly on to Moonbell Ridge.','The bells are singing!'][m.area],3);
  }else say(['Current rings','Fireflies','Moonbells'][m.area]+' · '+n+'/3',1.1);
 }
 function pop(o){o.gone=true;sound('cut');spark(o.x,o.y,'#ffc985',17);}
 function trailStep(){
  const i=zone(x);
  if(i>=0&&!visited.has(i)){visited.add(i);say(goals[i],3.6);}
  for(const m of marks)if(!m.lit){
   const d=dist(x,y,m.x,m.y);
   if((m.area===0&&d<48)||(m.area===1&&act&&d<86)||(m.area===2&&eye&&d<118))light(m);
   if(m.area===1&&!m.lit&&apples.some(a=>a.thrown&&dist(a.x,a.y,m.x,m.y)<43))light(m);
  }
  for(const o of guards){
   if(o.gone)continue;
   const wave=t*(mode==='adventure'?1.95:1.32)+o.base;
   o.angle=Math.sin(wave)*.53;
   o.x=o.base+Math.sin(o.angle)*(o.kind==='pod'?181:82);
   o.y=o.kind==='pod'?22+181*Math.cos(o.angle):187+Math.cos(wave)*90;
   const d=dist(x,y,o.x,o.y);
   if((act&&d<82)||apples.some(a=>a.thrown&&dist(a.x,a.y,o.x,o.y)<43)){pop(o);continue;}
   if(d>39||immune>0)continue;
   immune=1.55;dirty=true;sound('hit');spark(x,y,'#ffbba4');vy=y<195?195:-195;
   if(mode==='adventure'&&--hearts<=0){
    hearts=3;x=checkpoint[Math.max(0,i)];y=219;vx=vy=0;cart.ride=false;target=null;
    say('Back at the trail marker. Your lights are safe.');
   }else say('Dodge or slash the moving guards!',1.3);
  }
  if(!bonus&&marks.every(m=>m.lit)){
   bonus=true;reward();sound('home');
   panel('The ridge is glowing!','You started the mill, freed the fireflies and woke the bells. You earned 18 pantry apples.',[['resume','Keep flying'],['brief','Try Lantern Rescue'],['reset','Play again']]);
  }
 }
 function trailArt({dot,line,img}){
  const visible=xx=>xx>cam-140&&xx<cam+vw+140;
  const tau=2*Math.PI;
  function glow(xx,yy,r,color){
   const h=g.createRadialGradient(xx,yy,0,xx,yy,r);
   h.addColorStop(0,color);h.addColorStop(1,'transparent');dot(xx,yy,r,h);
  }
  function hoop(xx,yy,w,h,color,b){
   g.beginPath();g.ellipse(xx,yy,w,h,0,0,tau);g.lineWidth=b;g.strokeStyle=color;g.stroke();
  }
  g.save();g.lineCap='round';
  if(visible(2820)){
   // A working overshot wheel. Its paddles throw spray back into the pool.
   const running=!!rescue||millStart!==null;
   g.save();g.translate(2820,255);
   for(const x1 of [-54,54])line(0,0,x1,99,'#3b2921',13);
   g.save();g.rotate(.27+(running?(t-(millStart??0))*1.15:0));
   hoop(-8,-4,81,81,'#2a2526',12);
   for(let j=0;j<12;j++){
    g.rotate(tau/12);
    line(72,-5,93,4,'#613821',16);
    line(72,-8,93,1,'#986245',7);
    line(73,-11,92,-2,'#c18954',1.5);
   }
   hoop(0,0,81,81,'#392925',12);hoop(0,0,81,81,'#9d5732',7);hoop(0,-1,83,83,'#e8ac65',1.2);
   hoop(0,1,78,78,'#663f27',2);
   for(let j=0;j<12;j++){
    g.rotate(tau/12);
    line(0,0,81,0,'#533329',8);line(0,0,81,0,'#985634',5);
    line(0,-2,81,-2,'#d09059',1.3);
    line(21,1,72,1.5,'#643a27',.8);
    line(53,0,63,-1,'#fff5bd',.6);
    line(83,-12,94,10,'#442b26',10);line(82,-12,93,10,'#e3b480',5);
    dot(81,0,3.4,'#46352c');dot(81,-.6,2,'#ffd778');
   }
   g.restore();dot(0,0,18,'#412b2b');dot(0,0,15,'#b66f44');
   hoop(0,0,12,12,'#743e27',2);dot(0,0,8,'#493533');dot(0,-1,6,'#ffd08a');dot(0,0,3,'#9c6640');
   if(running)for(let j=0;j<30;j++){
    const p=(t*1.3+j*.127)%1;
    dot(4+Math.cos(j*2)*80+p*44,90-Math.sin(p*Math.PI)*(13+j%5*8),1+j%3,'#b4fcffbb');
   }
   g.restore();
  }
  if(!rescue){
   const bells=marks.filter(m=>m.area===2);
   for(let j=1;j<bells.length;j++){
    const a=bells[j-1],b=bells[j];
    if(a.lit&&b.lit){
     line(a.x,a.y,b.x,b.y,'#ffd87979',1.6);
     for(let k=1;k<=8;k++)dot(a.x+(b.x-a.x)*k/9,a.y+(b.y-a.y)*k/9,2+Math.sin(t*3+k),'#ffeb9b');
    }
   }
   for(const m of marks){
    if(!visible(m.x))continue;
    const {x:xx,y:yy,lit}=m;
    if(m.area===0){
     if(!lit){
      hoop(xx,yy,31,42,'#17384d',9);hoop(xx,yy,31,42,'#77effb',4);
      for(let j=0;j<8;j++)dot(xx+31*Math.cos(t+j*tau/8),yy+42*Math.sin(t+j*tau/8),3,'#f6ffff');
     }else{glow(xx,yy,27,'#63edff9e');dot(xx,yy,4,'#ccffff');}
    }else if(m.area===1){
     if(!lit){
      line(xx,0,xx,yy-23,'#462936',4);
      if(window.HollowHazards)window.HollowHazards.draw(g,'briar',xx,yy,37,t,2,0,false);
      else img('thorn',xx-45,yy-45,90,90);
     }
     const u=xx+(lit?Math.sin(t*2)*33:0),v=yy+(lit?Math.cos(t*3)*19:0);
     glow(u,v,31,'#ffff6add');
     for(const a of [-1,1])dot(u+a*8,v-3+Math.sin(t*16)*2,5,'#ddfff6c5');
     dot(u,v,6,'#fff976');dot(u-1,v-2,3,'#fffde4');
    }else{
     line(xx,0,xx,yy-26,'#422b2c',4);line(xx+1,0,xx+1,yy-26,'#cd9460',1.2);
     g.save();g.translate(xx,yy-25);g.rotate(Math.sin(t*(lit?4:1)+xx)*(lit?.24:.06));
     if(lit)glow(0,29,65,'#ffdf748c');
     dot(0,1,7,'#f4c473');dot(0,47,7,'#f9b866');
     const metal=g.createLinearGradient(-22,0,22,0);
     (lit?['#9c4f27','#fff6af','#ffcd5b','#b26424']:['#263c58','#c5e7ff','#779fbf','#324761']).forEach((color,j)=>metal.addColorStop(j/3,color));
     g.beginPath();g.moveTo(-24,43);g.bezierCurveTo(-9,29,-23,6,0,4);g.bezierCurveTo(23,6,9,29,24,43);g.closePath();
     g.lineWidth=5;g.strokeStyle='#342436';g.stroke();g.fillStyle=metal;g.fill();line(-22,42,22,42,'#fff4c8',3);
     hoop(0,26,10,5,'#352b49',2);dot(0,26,4,lit?'#fff3a0':'#352b49');g.restore();
    }
   }
   for(const o of guards)if(!o.gone&&visible(o.x)){
    if(o.kind==='pod')line(o.base,22,o.x,o.y,'#573b32',4);
    if(window.HollowHazards)window.HollowHazards.draw(g,o.kind,o.x,o.y,26,t,o.base<2900?1:2,o.angle,false);
    else img('thorn',o.x-37,o.y-37,74,74);
   }
   if(visible(5170)){
    img('home',5094,172,152,187);
    for(let j=0;j<9;j++)dot(5090+20*j,193-82*Math.sin(j*Math.PI/8),4,marks[j].lit?'#ffe398':'#392537');
   }
   if(x>=1850){
    const missed=marks.filter(m=>!m.lit&&(m.area===zone(x)||x>5030)).sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x))[0];
    if(missed){
     const caption=['Fly through','Slash','Third eye'][missed.area];
     const sx=clamp(missed.x,cam+62,cam+vw-62),sy=missed.y-60;
     g.fillStyle='#152d35';g.beginPath();g.roundRect(sx-55,sy-13,110,24,12);g.fill();
     g.font='bold 13px system-ui';g.textAlign='center';g.fillStyle='#fff1b7';
     g.fillText((missed.x<sx?'← ':'')+caption+(missed.x>sx?' →':''),sx,sy+4);
    }
   }
  }
  g.restore();
 }

 function say(s,sec=2.6){tip.textContent=s;tipUntil=t+sec;}
 function spark(xx,yy,col,count=13){for(let n=0;n<count;n++)parts.push({x:xx,y:yy,vx:(Math.random()-.5)*190,vy:-Math.random()*155,life:.8,c:col});}
 function reset(){
  newTrail();rescue=null;dash=dashCool=0;el('.ww-mission').hidden=false;x=85;y=280;vx=vy=0;face=1;target=holding=null;cart={x:302,v:0,ride:false};blocks=[];for(let j=0;j<3;j++)for(let k=0;k<3+j%2;k++)blocks.push({x:440+j*73,y:floor-16-k*31,col:j,row:k,fallen:false,vx:0,vy:0,r:0});
  anchors=[{x:1280,y:134},{x:1475,y:90},{x:1690,y:142}].map(a=>({...a,cut:false}));
  spider={x:1480,y:190,caught:false,fall:0,next:2};apples=[150,196,640,820,1100,1500,1910,2510,2990,3340,3670,4220,4620,4930].map((a,j)=>({x:a,y:floor-19,vx:0,vy:0,thrown:false,home:a}));
  shots=[];parts=[];cam=0;t=act=eye=eyeCool=immune=webKick=broken=0;hearts=3;secret=awarded=false;keys.clear();paused=false;prev=0;sheet.hidden=true;dirty=true;hint();say('Drag to steer or tap an apple to fly there.',5);raf=requestAnimationFrame(frame);
 }
 function hint(){if(rescue){place.textContent="Lantern Rescue";status.textContent=rescue.status();return;}const i=zone(x);
 if(i>=0){
   place.textContent=areas[i];status.textContent=litCount(i)+'/3 '+['rings','fireflies','bells'][i]+' · '+marks.filter(m=>m.lit).length+'/9 lights'+(mode==='adventure'?' · '+'♥'.repeat(hearts):'');return;
 }
 const region=x<720?'Squirrel Picnic':x<1200?'Whisper Falls':'Silkwood Hollow';place.textContent=region;status.textContent=(broken?'Fort down':'Twig fort')+' · '+(secret?'Friend found':'Hidden friend')+' · '+(spider.caught?'Spider caught':anchors.filter(p=>p.cut).length+'/3 knots')+(mode==='adventure'?' · '+'♥'.repeat(hearts):'');}
 function panel(title,body,buttons){paused=true;cancelAnimationFrame(raf);clearSteering();keys.clear();sheet.hidden=false;sheet.innerHTML='<div><h2>'+title+'</h2><p>'+body+'</p>'+buttons.map(([id,label])=>'<button data-do="'+id+'">'+label+'</button>').join('')+'</div>';sheet.querySelector('button').focus();}
 function briefing(){panel('Lantern Rescue','Call the three hatchlings with Third eye and lead them home. Wing dash through gold rings. Dodge or slash burrs. Six rings earn silver. For gold, get all nine in '+LanternRescue.goldTime+' seconds without a hit.',[['launch','Fly to the rescue'],['resume','Back to Wildwood']]);}
 function launchRescue(){
  reset();el('.ww-mission').hidden=true;
  rescue=LanternRescue.expedition({sound,spark,say,mode,onFinish:({time,best,medals,clears,rings})=>{
   reward(medals);sound('home');panel('The lanterns are lit!', 'Pip, Fern, and Luma made it home. '+['','Bronze','Silver','Gold'][medals]+' medal · '+time+'s (best '+best+'s) · '+rings+'/'+LanternRescue.ringCount+' rings · '+clears+' burrs cleared. Your treehouse holds your best medal. You earned 18 pantry apples.',[['village','Visit the village'],['launch','Race again'],['reset','Explore Wildwood']]);
  }});hint();say('Find Pip in the high branches. Fly close and tap Third eye.',4);
 }
 el('.ww-mission').onclick=briefing;
 function pause(){if(!paused)panel('Wildwood paused','Drag, tap or use arrows to fly. Space slashes. E opens Third eye. '+(rescue?'G dashes. Follow the nests and lead everyone home.':'G grabs or throws. '+(zone(x)<0?'Keep flying past the spider for three more stops.':goals[zone(x)])),[['resume','Keep playing'],['reset','Rebuild playground'],['home','Home']]);}
 function close(){paused=true;cancelAnimationFrame(raf);window.removeEventListener('keydown',kd);window.removeEventListener('keyup',ku);document.removeEventListener('visibilitychange',vis);root.remove();exit();}
 sheet.onclick=e=>{const a=e.target.closest('button')?.dataset.do;if(a==='village'){close();visitVillage();}else if(a==='brief')briefing();else if(a==='launch')launchRescue();else if(a==='home')close();else if(a==='reset')reset();else if(a==='resume'){paused=false;sheet.hidden=true;prev=0;raf=requestAnimationFrame(frame);}};
 function collapse(b,force){if(b.fallen)return;for(const p of blocks){if(p.col!==b.col||p.row<b.row||p.fallen)continue;p.fallen=true;p.vx=force*.4+20+Math.random()*80;p.vy=-70-Math.random()*60;spark(p.x,p.y,'#d3a462',5);}broken=blocks.filter(p=>p.fallen).length>=6;dirty=true;sound('cut');}
 function action(kind){if(paused)return;
  if(rescue&&kind==='grab'){
   if(dashCool<=0){dash=.5;dashCool=1.8;sound('burst');spark(x-face*15,y,'#a6f4e3',12);}
   return;
  }
  if(rescue&&kind==='eye'){if(eyeCool<=0){eye=2;eyeCool=1.35;sound('burst');rescue.useEye({x,y});hint();}return;}
  if(rescue&&kind==='sword'&&act<=0){rescue.slash({x,y});act=.32;sound('slash');return;}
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
  }else if(kind==='eye'&&eyeCool<=0){eye=2;eyeCool=3;sound('burst');if(!secret&&dist(x,y,985,274)<154){secret=true;say('Wisp was hiding in the hollow stump!',3);sound('rescue');}else if(x>=1850)say(goals[zone(x)]);else say(x<850?'A secret is glowing behind Whisper Falls.':x<1180?'Look inside the stump at the foot of the falls.':'The glowing web knots are within sword reach.');dirty=true;}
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
   if(!rescue&&x>1200&&x<1850&&t>spider.next){spider.next=t+2.9;const dd=Math.max(1,dist(x,y,spider.x,spider.y));shots.push({x:spider.x,y:spider.y,vx:(x-spider.x)/dd*165,vy:(y-spider.y)/dd*165,life:4});}}
  if(!rescue&&x>1290&&x<1680&&oldy<=303&&y>303){webKick=.5;sound('gate');spark(x,303,'#b5ecf0');say('Web bounce! Aim for a glowing knot.',1.5);}
  for(const s of shots){s.x+=s.vx*dt;s.y+=s.vy*dt;s.life-=dt;if(dist(s.x,s.y,x,y)<(act?51:24)&&!immune){s.life=0;if(act){sound('cut');spark(s.x,s.y,'#ffdb82');}else{immune=1;sound('hit');if(mode==='adventure'&&--hearts===0){hearts=3;x=1160;y=245;target=null;say('Wisp helped you back to the falls. Your progress is saved here.');}else{vy=-130;say('Silkball! Dodge it or slash it.',1.3);}dirty=true;}}}shots=shots.filter(s=>s.life>0);
  if(!rescue)trailStep();
  for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=250*dt;p.life-=dt;}parts=parts.filter(p=>p.life>0);
  if(t>tipUntil)tip.textContent='';
  if(dirty||zone(oldx)!==zone(x)||Math.floor(oldx/10)!==Math.floor(x/10)){hint();dirty=false;}grab.textContent=holding?'Throw':cart.ride?'Hop off':dist(x,y,cart.x,floor-25)<70?'Ride / Grab':'Grab';
  if(rescue){
   rescue.update(dt,{x,y,face});hint();
   grab.textContent=dashCool>.01?'Dash '+dashCool.toFixed(1):'Wing dash';
  }
  if(!rescue&&!awarded&&secret&&broken&&spider.caught){awarded=true;reward();sound('home');panel('Wildwood untangled!','You flattened the fort, found Wisp, and caught the spider in its own silk. You earned 18 pantry apples. Fly past the spider to wake the mill and find nine more lights.',[['resume','Keep exploring'],['reset','Rebuild'],['home','Home']]);}
 }
 function paint(w,h){
  g.setTransform(c.width/w,0,0,c.height/h,0,0);const stage=x<1830?0:x<2990?1:2;
  const start=[0,1830,2990][stage],stop=[1830,2990,end][stage];
  const blend=stage?clamp((x-start)/230,0,1):1;
  if(blend<1)window.drawHollowWorld(g,w,h,cam,t,stage-1,1);
  g.save();g.globalAlpha=blend;window.drawHollowWorld(g,w,h,cam,t,stage,clamp((x-start)/(stop-start),0,1));g.restore();
  g.save();g.translate(-cam*scale,off);g.scale(scale,scale);
  const img=(k,xx,yy,ww,hh)=>{const im=imgs[k];if(im.complete&&im.naturalWidth)g.drawImage(im,xx,yy,ww,hh);};
  const line=(a,b,cc,dd,col,width)=>{g.beginPath();g.moveTo(a,b);g.lineTo(cc,dd);g.strokeStyle=col;g.lineWidth=width;g.stroke();};
  const dot=(xx,yy,r,col)=>{g.beginPath();g.arc(xx,yy,r,0,7);g.fillStyle=col;g.fill();};
  if(cam+vw>1800)trailArt({dot,line,img});
  const tile=498;
  for(let n=Math.floor(cam/tile);n<=Math.ceil((cam+vw)/tile);n++){
   g.save();g.translate((n+(n%2))*tile,floor-58);g.scale(n%2?-1:1,1);
   img('branch',-.5,0,tile+1,164);g.restore();
  }
  if(!rescue)for(const [sx,label] of [[220,'Twig fort  ›'],[703,'Whisper Falls  ›'],[1152,'Spider web  ›'],[1780,'Millpond  ›'],[2900,'Briar Arch  ›'],[4010,'Moonbells  ›']]){
   line(sx,floor-62,sx,floor,'#66472f',5);g.font='600 13px Georgia';g.textAlign='center';
   const width=g.measureText(label).width+16;g.fillStyle='#4c3729';g.fillRect(sx-width/2,floor-76,width,23);
   g.fillStyle='#fff0be';g.fillText(label,sx,floor-60);
  }
  for(const b of blocks){g.save();g.translate(b.x,b.y);g.rotate(b.r);img('crate',-32,-17,64,34);g.restore();}
  img('cart',cart.x-42,floor-48,84,51);
  for(const a of apples)img('apple',a.x-39,a.y-39,78,78);
  img('stump',914,237,146,119);if(secret)img('friend',961,258+Math.sin(t*4)*3,52,73);
  if(!secret && !rescue){for(let j=0;j<6;j++){const pulse=.5+.5*Math.sin(t*2+j);g.globalAlpha=.18+pulse*.58;dot(974+Math.sin(t+j*2)*19,279+Math.cos(t*.75+j)*18,1.8,'#cbffe4');}g.globalAlpha=1;}
  if(eye>0){g.strokeStyle='#b5ffbe';g.lineWidth=3;g.beginPath();g.arc(x,y,32+(2-eye)*74,0,7);g.stroke();dot(985,280,7,'#ffda72');}
  if(!rescue){for(const a of anchors)if(!a.cut){line(a.x,a.y,spider.x,spider.y,'#e0e4ef',2);dot(a.x,a.y,12,'#a57247');dot(a.x,a.y,7+Math.sin(t*4)*2,'#ffdf7b');}
  for(let j=0;j<3;j++){g.beginPath();g.moveTo(1260,283+j*6);g.quadraticCurveTo(1470,342+j*4,1710,280+j*6);g.strokeStyle='#d7dbed';g.lineWidth=2;g.stroke();}
  img('spider',spider.x-95,spider.y-59,190,120);if(spider.caught){for(let j=0;j<5;j++)line(spider.x-67,spider.y-24+j*11,spider.x+65,spider.y+9+j*6,'#e4e5ec',2);}
  for(const s of shots){dot(s.x,s.y,9,'#c9b5db');dot(s.x-2,s.y-2,5,'#fff5ea');}
  }
  if(dash){for(let j=1;j<=4;j++)line(x-face*(12+j*7),y-10+j*4,x-face*(38+j*8),y-10+j*4,"#a9f8d6",2);}
  if(rescue)rescue.draw(g,{x,y},t,cam,vw,{dot,line,img});
  g.globalAlpha=immune&&Math.sin(t*26)>0?.55:1;window.drawHollowDragon(g,x,y,68,t,vy/700,act?1-act/.32:0,face,{burst:eye/2});g.globalAlpha=1;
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
