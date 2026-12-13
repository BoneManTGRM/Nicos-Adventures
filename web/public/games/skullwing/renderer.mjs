import {blockSky,drawPrizes,playerTag} from './block-art.mjs';
import {atlas,drawTitan,drawAura,drawSpecial} from './titan-art.mjs';
import {drawGingerbread} from './gingerbread-art.mjs';
import {drawNacho} from './nacho-art.mjs';
import {drawPerson} from './pedestrian-art.mjs';
import {drawStreetPeople} from './pedestrian-art.mjs';
import {grabTarget} from './pedestrians.mjs';
import {drawPlane,drawAirFlash} from './plane-art.mjs';
import {drawDefense} from './defense-art.mjs';
import {drawRooms} from './window-art.mjs';
import {reachableRoom} from './residents.mjs';
import {drawStructure,drawWallChunk} from './demolition-art.mjs';
import {drawVehicle} from './vehicle-art.mjs';
import {SmashFX} from './smash-fx.mjs';
import {drawBackdrop,drawStreet} from './city-art.mjs';
import {drawSkullwing} from './skullwing-art.mjs';
import {drawMeteorTrail,drawMeteorImpact} from './meteor-art.mjs';
import {clamp} from './simulation.mjs';

import {drawHeld} from './held-art.mjs';
import {behindChallengers,inFrontOfChallengers,pawImpact,rushView} from './challenger-effects.mjs';
import {challengers,challengerImage} from './fighters.mjs';
import {drawAxel} from './axel.mjs';
import {drawCrocwing} from './crocwing.mjs';
import {drawNico} from './nico.mjs';
import {drawDragon} from './fire-dragon.mjs';
import {drawPip} from './pip.mjs';
import {drawCinderjaw} from './cinderjaw.mjs';
import {drawFrostfang} from './frostfang.mjs';
import {drawVoidveil} from './voidveil.mjs';

const rigs={cinderjaw:drawCinderjaw, frostfang:drawFrostfang, voidveil:drawVoidveil,axel:drawAxel,crocwing:drawCrocwing,pip:drawPip,nico:drawNico};
function drawFighter(c,a,time,monster,reduced,s){
  const facing=Math.sign(a.yaw??a.face)||a.face;
  // Compress into the pivot, then open the stance in the new direction.
  const pivot=reduced||a.haul?0:1-Math.abs(a.yaw??a.face);
  c.scale(1-.21*pivot,1-.045*pivot);
  if(monster==='gingerbread')drawGingerbread(c,a,time,a.face,reduced);
  else if(monster==='nacho')drawNacho(c,a,time,a.face,reduced);
  else if(monster==='skullwing')drawSkullwing(c,a,time,a.face,reduced);
  else {
    const sheet=challengerImage(monster)??atlas;
    if(!sheet.naturalWidth)return;
    c.scale(facing,1);
    rigs[monster](c,a,time,reduced,sheet,s);
    drawHeld(c,a,facing,time,reduced);
  }
}

// Render between the last two 120 Hz physics samples. The view copies
// current actions and holds, without ever writing visual positions to physics.
// Its identity is stable across frames for the rig's pose transition cache.
const motionKeys=['x','y','yaw','walk','stride','climbStride','flight','glide','slamDrive','ninjaFlip','spinKick'];
const samples=new WeakMap();
function capture(actor){
  let pair=samples.get(actor);
  if(!pair){
    pair={previous:{},view:{}};
    samples.set(actor,pair);
  }
  pair.cling=actor.cling;
  for(const key of motionKeys)pair.previous[key]=actor[key];
}
export function captureMotion(s){
  capture(s.actor);
  if(s.run?.partner)capture(s.run.partner.actor);
}
function interpolate(actor,k){
  const pair=samples.get(actor);
  if(!pair)return actor;
  const {previous,view}=pair;
  Object.assign(view,actor);
  // Grabbing a facade and stepping onto its roof both move the local origin.
  if(pair.cling!==actor.cling)k=1;
  for(const key of motionKeys){
    // New flips and kicks start at 1. Never tween backwards through an action.
    if((key==='ninjaFlip'||key==='spinKick') && (actor[key]>previous[key]||!actor[key]))continue;
    view[key]=previous[key]+(actor[key]-previous[key])*k;
  }
  return view;
}

// Reserve space for the highest point in the flight cycle, including the
// raised wings and the cookie's hat. A co-op tag sits above either player.
function headroom(monster,base) {
  if(monster==='crocwing'||monster==='skullwing')return 224;
  if(monster==='axel'||monster==='pip'||monster==='gingerbread')return 209;
  if(monster==='nico')return 190;
  return base;
}

export class Renderer {
  constructor(canvas,reduced) {
    this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:false});
    this.maxRatio=Math.min(window.devicePixelRatio||1,1.75);this.ratio=this.maxRatio;
    this.sampleSeconds=0;this.sampleFrames=0;this.stableSeconds=0;
    this.reduced=reduced;this.smashFX=new SmashFX(reduced);this.reset();
  }
  reset(){this.smashFX.clear();this.camera=0;this.blockHeight=470;this.arenaHeight=264;this.lift=0;this.shake=0;this.parts=[];this.rings=[];this.labels=[];this.frame=0;this.foot=0;this.turnFace=1;}
  resize(){
    const box=this.canvas.getBoundingClientRect();if(!box.width||!box.height)return;
    this.maxRatio=Math.min(window.devicePixelRatio||1,1.75);
    const ratio=Math.min(this.ratio,this.maxRatio);
    const w=Math.round(box.width*ratio),h=Math.round(box.height*ratio);
    if(this.canvas.width!==w||this.canvas.height!==h){this.canvas.width=w;this.canvas.height=h;}
    this.scale=Math.min(box.width/318,Math.max(.80,box.height/303),2.22);
    this.width=box.width/this.scale;this.height=box.height/this.scale;
    this.pixel=this.canvas.width/this.width;
  }
  pace(dt){
    if(dt<=0)return;
    this.sampleSeconds+=dt;this.sampleFrames++;
    if(this.sampleSeconds<.8)return;
    const interval=this.sampleSeconds/this.sampleFrames;
    this.stableSeconds=interval<.018?this.stableSeconds+this.sampleSeconds:0;
    this.sampleSeconds=0;this.sampleFrames=0;
    let next=this.ratio;
    if(interval>.023)next=Math.max(Math.min(1,this.maxRatio),this.ratio-.25);
    else if(this.stableSeconds>=12){next=Math.min(this.maxRatio,this.ratio+.25);this.stableSeconds=0;}
    if(next!==this.ratio){this.ratio=next;this.resize();}
  }
  burst(x,y,count,type,dir=0){
    const colors=type==='chips'?['#f5bc77','#abadbc','#8e769e','#506685','#fce4a0']:
      type==='glass'?['#b0e3de','#f4fff5','#74bccc','#ffd989']:
      type==='crumbs'?['#fff9ea','#c18246','#f4c78b','#fffdf9','#a95428']:
      type==='spark'?['#fff3ad','#ffaa5a','#ffd661']:['#dbc6ca','#8d8da6','#d3bdad'];
    const n=this.reduced?Math.ceil(count*.46):count;
    for(let i=0;i<n;i++){
      const dust=type==='dust',life=dust?.48+Math.random()*.43:.45+Math.random()*.8;
      this.parts.push({x,y,vx:(Math.random()-.5)*(dust?110:230)+dir*(dust?15:45),vy:30+Math.random()*(dust?75:190),life,max:life,
        size:dust?4+Math.random()*7:2+Math.random()*5,spin:(Math.random()-.5)*9,angle:Math.random()*6,color:colors[i%colors.length],type});
    }
    if(this.parts.length>205)this.parts.splice(0,this.parts.length-205);
  }
  event(e){
    if(e.kind==='churroHit'){
      this.rings.push({type:'paw',x:e.x,y:e.y,dir:e.face,age:0,max:.29});
      this.shake=Math.max(this.shake,2);
    }
    if(e.kind==='pickup'){
      this.labels.push({x:e.x,y:e.y,age:0,text:e.item==='zap'?'−1 ♥':e.item==='burger'?'+150 ♥':' +500'});
      this.burst(e.x,e.y,11,e.item==='zap'?'glass':'spark');
    }
    if(e.kind==='titanHit'||e.kind==='collapse'){
      // Five fast hits would stack numbers on top of the titan's face.
      if(e.dragon){
        let tally=this.labels.find(label=>label.dragon);
        if(!tally){tally={dragon:true,total:0};this.labels.push(tally);}
        tally.total+=e.damage;
        Object.assign(tally,{x:e.x,y:e.y,age:0,text:'−'+tally.total});
      }else this.labels.push({x:e.b?.x??e.x,y:e.b?e.b.h*.7:e.y,age:0,text:e.b?'+'+(100*e.combo+e.b.collapsePoints):'−'+e.damage});
      if(!e.b){this.shake=Math.max(this.shake,2.8);this.burst(e.x,e.y,10,'spark');}
    }
    if(e.kind==='vanquish'||e.kind==='ultimate'){this.shake=5;this.burst(e.x,e.y,36,'spark');}
    this.smashFX.reduced=this.reduced;
    this.smashFX.event(e);
    if(e.kind==='wallRip'||e.kind==='wallBreak'){this.burst(e.x,e.y,16,'chips');this.shake=Math.max(this.shake,2.7);}
    if(e.kind==='stomp'&&e.meteor)this.rings.push({x:e.x+13,y:e.y,age:0,max:.53,size:118,type:'meteor',monster:e.monster});
    if(e.kind==='roomOpen')this.burst(e.x,e.y,8,'glass');
    if(e.kind==='planeCrash'){
      this.burst(e.x,e.y,13,'spark');this.burst(e.x,e.y,8,'dust');
      this.shake=Math.max(this.shake,2);
    }
    if(e.kind==='personLanded')this.burst(e.x,e.y,4,'dust');
    if(e.kind==='hit')this.shake=Math.max(this.shake,1.35);
    else if(e.kind==='collapse')this.shake=Math.max(this.shake,3.2);
    else if(e.kind==='floorImpact')this.shake=Math.max(this.shake,1.7);
    else if(e.kind==='droneHit')this.burst(e.x,e.y,10,'spark');
    else if(e.kind==='knockout')this.burst(e.x,e.y+4,14,'dust');
    else if(e.kind==='hurt')this.shake=Math.max(this.shake,2.6);
    else if(e.kind==='vehicleExplosion')this.shake=Math.max(this.shake,e.type==='tank'?3.7:2.1);
    else if(e.kind==='stomp'||e.kind==='land'||e.kind==='leap'){
      this.burst(e.x,e.y+3,e.kind==='stomp'?22:7,'dust');
      if(e.kind==='stomp'){
        if(e.monster==='gingerbread'&&e.belly)this.burst(e.x,e.y+8,13,'crumbs');
        this.rings.push({x:e.x,y:e.y,age:0,max:.45,size:e.belly?154:120,type:'floor'});
        this.shake=Math.max(this.shake,5);
      }
    }else if(e.kind==='swing')this.rings.push({x:e.x,y:e.y,dir:e.face,age:0,max:.22,size:35,type:'swipe',monster:e.monster});
    else if(e.kind==='flap')this.rings.push({x:e.x,y:e.y,age:0,max:.38,size:65,type:'wind'});
    else if(e.kind==='ricochet')this.burst(e.x,e.y,9,'spark');
    else if(e.kind==='roar')this.shake=Math.max(this.shake,3.5);
  }
  render(s,dt,blend=1){
    this.pace(dt);
    if(s.run){
      const other=s.run.partner;
      const peak=Math.max(s.actor.y+headroom(s.monster,other?188:172),other?other.actor.y+headroom(other.monster,188):0);
      const target=Math.max(470,(peak+(other?16:0))/.845);
      this.blockHeight=Math.max(target,this.blockHeight-dt*245);
    }
    // Follow a double jump without cropping the horns or the warning cues.
    // The slower return keeps the camera stable through an immediate dive.
    const a=interpolate(s.actor,blend);
    const room=headroom(s.monster,s.hunt?168:188);
    if(s.hunt){
      const dragon=s.ultimate&&s.cast.monster==='nico'?Math.min(1,(1-s.ultimate)/.3,s.ultimate/.22):0;
      const needed=Math.max(a.y+room+26,264+90*dragon*dragon*(3-2*dragon));
      this.arenaHeight=this.reduced?Math.max(360,needed):Math.max(264,needed,this.arenaHeight-dt*168);
    }
    const rush=rushView(s,this.width,this.height);
    const edges=s.run&&challengers.includes(s.monster)?136:72;
    const factor=s.run?Math.min(this.width/(s.length+edges),this.height/this.blockHeight):
      s.hunt?Math.min(this.width/410,this.height/this.arenaHeight):rush?.scale??1;
    const c=this.ctx,W=this.width/factor,H=this.height/factor;if(!W||!H)return;
    this.frame+=dt;
    const trackingWidth=rush?this.width:W;
    const look=trackingWidth*.42-clamp(a.vx*.15,-27,27);
    // Leave enough street in view for a full wingspan or a sweeping tail at the boundary.
    const margin=96;
    const target=clamp(a.x-look,-margin,Math.max(0,s.length-trackingWidth+margin));
    if(this.frame===0)this.camera=target;
    this.camera+=(target-this.camera)*(1-Math.exp(-7.5*dt));
    if(s.hunt)this.camera=(410-W)/2;
    if(s.run)this.camera=(s.length-W)/2;
    const base=H*(s.run?.845:s.hunt?.75:H<W*.63?.84:.78);
    // Keep the rival's feet on screen in the arena during a high jump.
    const up=s.run?0:s.hunt?clamp(a.y+room+Math.max(0,a.vy)*.045-base,0,H-base-9):Math.max(0,a.y+room-base);
    this.lift+=(up-this.lift)*(1-Math.exp(-11*dt));
    const ground=base+this.lift*(1-(rush?.k??0)),t=s.time;
    let camera=this.camera;
    if(rush){
      const framed=clamp(rush.midpoint-W*.5,-margin,Math.max(0,s.length-W+margin));
      const normal=camera+(this.width-W)*.5;
      camera=normal+(framed-normal)*rush.k;
    }
    this.shake=Math.max(0,this.shake-dt*15);
    c.setTransform(this.pixel,0,0,this.pixel,0,0);
    c.save();c.scale(factor,factor);
    const shake=this.reduced?0:this.shake;
    c.translate(Math.sin(t*73)*shake*.62,Math.cos(t*88)*shake*.4);
    const targetRoom=s.run?null:reachableRoom(s);
    const v={district:s.district,width:W,height:H,ground,camera,time:t,levelWidth:s.length,reduced:this.reduced,targetRoom};
    if(s.run)blockSky(c,v,factor);else drawBackdrop(c,v);drawStreet(c,v);
    c.save();c.translate(-camera,ground);
    for(const b of s.buildings){
      if(b.x+b.w+124<camera || b.x-b.w-124>camera+W) continue;
      c.save();c.translate(b.x,0);drawStructure(c,b,v);
      if(b.hp>0){drawRooms(c,b,v);if(s.run)drawPrizes(c,b,this.reduced?0:t);}
      c.restore();
    }
    for(const car of s.cars){
      if(car.state!=='held'&&car.x>=camera-55&&car.x<=camera+W+55)drawVehicle(c,car,t,this.reduced);
    }
    drawStreetPeople(c,s.people,a.grip||a.haul ? null : grabTarget(s),camera,W,t,this.reduced);
    for(const p of s.people){
      if(!p.toss||p.x<camera-20||p.x>camera+W+20)continue;
      c.save();c.translate(p.x,-p.toss.y-8);c.rotate(this.reduced?p.toss.angle*.2:p.toss.angle);
      c.translate(0,8);drawPerson(c,p,0,'alert');c.restore();
    }
    for(const chunk of s.chunks){
      c.save();c.translate(chunk.x,-chunk.y);c.rotate(chunk.angle);drawWallChunk(c,chunk);c.restore();
    }
    for(const plane of s.air.planes){
      if(plane.state!=='held'&&plane.x>=camera-55&&plane.x<=camera+W+55)drawPlane(c,plane,t,this.reduced);
    }
    for(const pulse of s.air.flashes)drawAirFlash(c,pulse);
    if(a.dive&&a.diveStyle==='meteor')drawMeteorTrail(c,a,t,this.reduced,s.monster);
    if(s.defense)drawDefense(c,s,this.reduced,'back');
    behindChallengers(c,s,this.reduced);
    if(s.hunt)drawTitan(c,s,this.reduced);
    drawDragon(c,s,this.reduced,v);
    drawAura(c,s,this.reduced);
    const partner=s.run?.partner;
    if(partner){
      const other=interpolate(partner.actor,blend);
      if(other.dive&&other.diveStyle==='meteor')drawMeteorTrail(c,other,t,this.reduced,partner.monster);
      c.save();c.translate(other.x,-other.y);
      drawFighter(c,other,t,partner.monster,this.reduced,s);
      c.restore();
    }
    const shadeHeight=a.support?.h||0;
    c.fillStyle='rgba(15,13,28,.37)';c.beginPath();c.ellipse(a.x,-shadeHeight+2,Math.max(11,40-(a.y-shadeHeight)*.09),5,0,0,Math.PI*2);c.fill();
    const foot=Math.floor(a.stride/Math.PI);
    if(foot!==this.foot && a.walk>.48 && a.grounded && !this.reduced)this.burst(a.x-a.face*13,a.y+3,3,'dust',-a.face);
    this.foot=foot;
    if(a.dive || a.glide>.35){
      const length=a.dive?35:22;
      c.save();c.strokeStyle='rgba(171,233,255,.46)';c.lineWidth=1.2;
      for(let i=0;i<4;i++){const ox=a.x-(27+i*6)*a.face,oy=-a.y-42-i*10;const wave=Math.sin(t*9+i)*4;
        c.beginPath();c.moveTo(ox,oy);c.quadraticCurveTo(ox-a.face*(11+wave),oy-(a.dive?24:3),ox-a.face*length,oy-(a.dive?45:1));c.stroke();}
      c.restore();
    }
    c.save();c.translate(a.x,-a.y);
    if(s.outcome==='defeat')c.rotate(a.face*Math.min(1,(s.downTime||0)*1.65)*(this.reduced?.13:.52));
    drawFighter(c,a,t,s.monster,this.reduced,s);
    c.restore();
    if(partner){
      c.save();playerTag(c,a,1);playerTag(c,partner.actor,2);c.restore();
    }
    this.smashFX.draw(c,dt,v);
    for(const wave of s.waves){
      const r=Math.max(2,wave.age*(wave.speed||470));
      c.save();c.globalAlpha=clamp(1-wave.age/(wave.spin?.24:.62),0,1);
      for(let i=0;i<3;i++){
        c.strokeStyle=wave.spin?['#ff5b1f','#ffd957','#fff9a9'][i]:[wave.color||'#dffcff','#a8a9ff','#f5ceff'][i];c.lineWidth=3-i*.55;
        c.beginPath();c.ellipse(wave.x,-wave.y,Math.max(1,r-i*8),Math.max(1,r*(wave.spin?.3:.62)-i*5),wave.spin?-.16:0,0,Math.PI*2);c.stroke();
      }c.restore();
    }
    for(const ring of this.rings){
      const k=ring.age/ring.max;c.save();c.translate(ring.x,-ring.y);c.globalAlpha=1-k;
      c.lineWidth=2.6*(1-k)+.6;c.strokeStyle=ring.type==='floor'?'#ffe6a2':'#c1faff';
      if(ring.type==='paw')pawImpact(c,k,ring.dir,this.reduced);
      else if(ring.type==='meteor')drawMeteorImpact(c,ring,this.reduced);
      else if(ring.type==='swipe'){
        if(ring.monster==='nico')c.strokeStyle='#ffb039';
        if(ring.monster==='axel')c.strokeStyle='#42ffcc';
        if(ring.monster==='crocwing')c.strokeStyle='#e38dff';
        if(ring.monster==='pip')c.strokeStyle='#ffcb4b';
        if(ring.monster==='nacho')c.strokeStyle='#ffcb4b';
        if(ring.monster==='gingerbread')c.strokeStyle='#ff95ae';
        c.scale(ring.dir,1);for(let i=0;i<3;i++){c.beginPath();c.moveTo(-24+i*3,-23+i*8);c.quadraticCurveTo(23+k*12,-8+i*7,17+k*10,14+i*6);c.stroke();}
      }else{c.beginPath();c.ellipse(0,0,Math.max(1,ring.size*k),Math.max(1,ring.size*k*(ring.type==='floor'?.14:.29)),0,0,Math.PI*2);c.stroke();}
      c.restore();ring.age+=dt;
    }this.rings=this.rings.filter(r=>r.age<r.max);
    for(const p of this.parts){
      p.life-=dt;if(p.life<=0)continue;
      const dust=p.type==='dust';p.x+=p.vx*dt;p.y+=p.vy*dt;p.angle+=p.spin*dt;p.vy-=(dust?65:380)*dt;
      if(p.y<0){p.y=0;p.vy=Math.abs(p.vy)*.27;p.vx*=.72;}
      c.save();c.translate(p.x,-p.y);c.rotate(p.angle);c.fillStyle=p.color;
      c.globalAlpha=Math.min(1,p.life*4)*(dust?.42:1);
      if(dust){c.beginPath();c.ellipse(0,0,p.size*(1.9-p.life/p.max),p.size*.72,0,0,Math.PI*2);c.fill();}
      else{c.beginPath();c.moveTo(-p.size,0);c.lineTo(1,-p.size*.7);c.lineTo(p.size*.76,1);c.lineTo(0,p.size*.55);c.closePath();c.fill();}
      c.restore();
    }this.parts=this.parts.filter(p=>p.life>0);
    drawSpecial(c,s,this.reduced);
    inFrontOfChallengers(c,s,this.reduced);
    for(const label of this.labels){
      label.age+=dt;
      c.save();c.font='19px Anton, sans-serif';c.fillStyle='#fff1a8';c.strokeStyle='#2a173d';c.lineWidth=4;c.textAlign='center';c.globalAlpha=clamp((.77-label.age)*3,0,1);
      const y=-label.y-34-(this.reduced?0:label.age*41);
      c.strokeText(label.text,label.x,y);c.fillText(label.text,label.x,y);c.restore();
    }
    this.labels=this.labels.filter(p=>p.age<.77);
    if(s.defense)drawDefense(c,s,this.reduced,'front');
    c.restore();c.restore();
  }
}
