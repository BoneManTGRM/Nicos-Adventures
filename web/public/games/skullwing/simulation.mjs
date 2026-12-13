import {punchBlock} from './block-items.mjs';
import {releaseWall,toggleWallGrip,climbWall} from './climb.mjs';
import {makeAirPatrol,stepPlanes} from './planes.mjs';
import {isFighter} from './fighters.mjs';
import {advanceCast,beginCast,churroHits,diveKick,startSwing,stepMoves,warpStep,strideLength,specials} from './hunt.mjs';
import {makeRooms,punchRoomTarget,openRoom,clearRooms} from './residents.mjs';
import {grabSpecial,liftOrThrow,releaseHaul,punchPeople,stepHauls,chooseHeld,attackThrows} from './nacho-moves.mjs';
import {makePedestrians,stepPedestrians} from './pedestrians.mjs';
import {grabWall,stepFlyingWalls} from './wall-tear.mjs';
import {cities} from './cities.mjs';
import {makeDefense,stepDefense,disruptDrone} from './defense.mjs';
import {makeTraffic,hitTraffic,stepTraffic} from './traffic.mjs';

// Positions use world units. The monster's height above the street is positive.
export const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
const motionDecay = {roar:1.32,land:3.3,flap:2.45,turn:4.2,slide:3.2};
const timedMotions = Object.keys(motionDecay);
const floorImpacts = [.35,.57,.83];
const approach = (a, b, amount) => a + clamp(b - a, -amount, amount);
function seeded(seed) {
  return () => { seed = (Math.imul(1664525, seed) + 1013904223) >>> 0; return seed / 4294967296; };
}
export function newCity(district,difficulty='easy',monster='skullwing') {
  const route=cities[district];
  const rand = seeded(5903 + district * 977);
  const buildings = [];
  let x = 134;
  for (let i=0;i<route.count;i++) {
    const landmark=!!route.landmark&&i===1;
    let w,h;
    if(route.heights){
      w=landmark?route.landmark.w:route.width+Math.round((rand()-.5)*23);
      h=landmark?route.landmark.h:route.heights[i%route.heights.length]+Math.round((rand()-.5)*12);
    }else{
      w=Math.round(67+rand()*41);
      h=i===0?69:Math.round(64+rand()*(104+district*12));
    }
    const tier = h >= 170 ? 6 : h > 147 ? 5 : h > 88 ? 4 : 3;
    const hp = 10 + (tier - 3) * 2;
    // Score the size of the tower independently of how many hits its structure can take.
    h=Math.max(i===0?135:0,h+76);
    const building={x:x + w / 2,w,h,landmark,kind:(i + district * 2) % 5,seed:Math.floor(rand()*65535),
      hp,maxHp:hp,collapsePoints:tier*20,openingGraceUntil:0,impact:0,tilt:0,fall:0,fallDir:1,domino:false,ruin:false,impactStage:0,
      hitX:0,hitY:h/2,breakStyle:'punch',damageSites:[]};
    building.rooms=makeRooms(building,district,i);
    buildings.push(building);
    x+=w+(route.gaps?route.gaps[i%route.gaps.length]+rand()*7:17+rand()*32);
  }
  const cars=makeTraffic(buildings,district,x+100);
  return {district,difficulty,air:makeAirPatrol(),monster:isFighter(monster)?monster:'skullwing',defense:difficulty==='hard'?makeDefense():null,outcome:null,buildings,cars,people:makePedestrians(buildings,district),length:x+100,time:0,actor:{
    x:77,y:0,vx:0,vy:0,face:1,yaw:1,airTime:0,landTime:1,turn:0,walk:0,stride:0,idle:0,grounded:true,support:null,
    coyote:.09,jumpBuffer:0,jumpHeld:false,airFlaps:1,flight:0,glide:0,dive:false,diveStyle:null,ninjaFlip:0,spinKick:0,
    haul:null,cling:null,smashPause:null,climbStride:0,wallDirection:0,throwPose:0,splashPose:0,slamDrive:0,flopWindup:0,grip:null,swipe:0,hand:0,roar:0,land:0,flap:0,slide:0,attackWait:0
  },wrecks:{car:0,police:0,tank:0},score:0,fury:0,ultimate:0,cleared:0,combo:0,maxCombo:0,chainClock:0,charge:1,chunks:[],waves:[],events:[],done:false,finishWait:0};
}
function emit(s,kind,props={}) {s.events.push({kind,district:s.district,monster:s.monster,...props});}
function hitBuilding(s,b,amount,direction,worldX,height,style,chunk) {
  if(b.hp<=0) return false;
  if(style==='punch' && b.frozenUntil>s.time)amount*=2;
  const incidental=style==='crash'||style==='blast';
  const opening=s.actor.smashPause?.building===b;
  const preserveOpening=(style==='punch'&&opening)||(incidental&&(opening||s.time<b.openingGraceUntil));
  const remaining=Math.max(preserveOpening?1:0,b.hp-amount);
  if(remaining===b.hp&&incidental)return false;
  b.hp=remaining; b.impact=1; b.tilt=direction; s.charge=clamp(s.charge+.05,0,1);
  b.hitX=clamp(worldX-b.x,-b.w*.49,b.w*.49);b.hitY=clamp(height,4,b.h-2);
  b.breakStyle=style;b.damageSites.push({x:b.hitX,y:b.hitY,side:Math.sign(b.hitX)||-direction,chunk});
  const monster=style==='ultimate'?s.cast.monster:s.monster;
  emit(s,'hit',{b,x:b.x+b.hitX,y:b.hitY,direction,style,monster});s.score+=8;
  if(style!=='ultimate')s.fury=Math.min(100,s.fury+(b.hp===0?18:3));
  if(b.hp===0){
    clearRooms(b);
    b.fall=.0001;b.fallDir=direction||1;s.cleared++;s.combo=s.chainClock>0?s.combo+1:1;
    s.maxCombo=Math.max(s.combo,s.maxCombo);s.chainClock=7;
    s.score+=100*s.combo+b.collapsePoints+(b.landmark?250:0);
    emit(s,'collapse',{b,direction:b.fallDir,style,combo:s.combo,monster});
    if(s.run&&s.cleared<s.buildings.length&&style!=='stomp'){
      for(const a of new Set([s.actor,s.run.partner?.actor,s.run.first])){
        if(a&&a.y>=68&&(a.cling?.building===b||a.support===b)){
          a.escape=.64;
          emit(s,'crumble',{x:a.x,y:a.y});
        }
      }
    }
    if(s.actor.cling?.building===b)releaseWall(s,!!s.run);
    if(s.actor.support===b){s.actor.support=null;s.actor.grounded=false;}
    if(s.cleared===s.buildings.length) s.finishWait=2.18;
  }
  return true;
}
function punchBuilding(s,building,x,y,target,kick=false) {
  if(s.run){
    const {damage,hitY}=punchBlock(s,building,y);
    if(!s.outcome)hitBuilding(s,building,damage+(kick?1:0),s.actor.face,x,hitY,'punch');
    return;
  }
  if(target?.building===building){
    x=building.x+target.room.x;
    y=target.room.y;
    if(openRoom(s,building,target.room)){
      // One deliberate opening gives the player time to switch from Smash to Grab,
      // including when that same punch sent nearby traffic into the wall.
      building.openingGraceUntil=s.time+2.5;
      s.actor.smashPause={building,travelX:0,travelY:0};
      if(s.monster==='nico'&&s.actor.grounded&&s.actor.hand)s.actor.smashPause.followUp=s.actor.face;
    }
  }
  hitBuilding(s,building,kick?2:1,s.actor.face,x,y,'punch');
}
function jump(s, horizontal=0) {
  const a=s.actor;
  if(a.dive) return;
  if(a.cling){
    if(horizontal!==a.cling.side){climbWall(s,7);return;}
    releaseWall(s,true);
    a.face=horizontal;a.vx=horizontal*175;
  }
  if(a.grounded || a.coyote>0){
    // A short dive may land during its windup cooldown. The next leap is a new attack.
    if(a.diveStyle && a.splashPose>0)a.attackWait=0;
    a.splashPose=0;a.throwPose=0;a.diveStyle=null;
    if(s.monster!=='skullwing')a.swipe=0;
    a.airTime=0;a.vy=s.monster==='skullwing'?425:550;a.grounded=false;a.support=null;a.coyote=0;a.airFlaps=1;a.flap=.7;
    emit(s,'leap',{x:a.x,y:a.y});
  }else if(s.monster!=='nacho'&&a.airFlaps>0){
    if(s.monster==='nico')a.ninjaFlip=1;
    a.airFlaps--;a.vy=355;a.flap=1;emit(s,'flap',{x:a.x,y:a.y+70});
  }else{a.jumpBuffer=.11;}
}
function swing(s,bellyFlop=false) {
  const a=s.actor;
  if(!bellyFlop&&attackThrows(a.haul?.kind)){
    chooseHeld(s,'throw');
    return;
  }
  const airKick=s.monster==='nico'&&!a.grounded&&!a.cling;
  if(a.dive || (a.attackWait>0&&!airKick) || a.haul?.phase==='eat' || a.haul?.phase==='tear') return;
  if(a.cling){
    const {building,side}=a.cling,edge=building.x+side*building.w/2;
    startSwing(s);
    punchBuilding(s,building,edge,a.y+54,punchRoomTarget(s));
    emit(s,'swing',{hand:a.hand,x:building.x+building.hitX,y:building.hitY,face:a.face,hit:true});
    return;
  }
  if(!a.grounded) {
    if(airKick){
      diveKick(a);
      emit(s,'dive',{x:a.x,y:a.y,style:a.diveStyle});
      return;
    }
    a.diveStyle=s.monster==='nacho'||bellyFlop?'belly':'meteor';
    if(a.diveStyle==='belly'){
      if(a.haul)releaseHaul(s);
      a.vx+=a.face*95;
      a.flopWindup=.13;
      a.vy=Math.max(85,Math.min(a.vy,235));
    }else{
      a.flopWindup=.105;a.vy=Math.min(165,Math.max(65,a.vy));a.vx+=a.face*65;
    }
    a.dive=true;a.attackWait=.22;emit(s,'dive',{x:a.x,y:a.y,style:a.diveStyle});return;
  }
  a.diveStyle=null;
  if(s.monster!=='skullwing'){a.splashPose=0;a.throwPose=0;}
  startSwing(s);
  if(s.monster!=='skullwing' && a.haul){
    const item=a.haul.kind;
    releaseHaul(s,true);
    emit(s,'swing',{hand:a.hand,x:a.x+a.face*40,y:a.y+(item==='car'?108:72),face:a.face,hit:true});
    return;
  }
  const kick=s.monster==='nico'&&a.hand===0;
  const reach=a.x+a.face*(kick?81:52), height=a.y+(kick?85:49);
  // A little braking drift between punch and kick must not open another pane.
  const windowTarget=s.run?null:a.smashPause?s.opening:punchRoomTarget(s);
  const targets=s.buildings.filter(b=>b===windowTarget?.building||
    (b.hp>0 && Math.abs(b.x-reach)<b.w/2+42 && b.h+24>=a.y));
  if(s.run){
    const closest=a.support||targets.sort((b,c)=>Math.abs(reach-b.x)-Math.abs(reach-c.x))[0];
    if(closest)punchBuilding(s,closest,reach,height,null,kick);
  }else for(const b of targets)punchBuilding(s,b,reach,height,windowTarget,kick);
  disruptDrone(s,reach,a.y+(kick?85:56),65);
  const carsHit=hitTraffic(s,reach,a.y+23,53,kick?2:1,a.face);
  const peopleHit=s.monster!=='skullwing'&&punchPeople(s,reach);
  const hitX=windowTarget?windowTarget.building.x+windowTarget.room.x:reach;
  const hitY=windowTarget?windowTarget.room.y:a.y+(kick?85:58);
  emit(s,'swing',{hand:a.hand,x:hitX,y:hitY,face:a.face,kick,hit:targets.length>0||carsHit>0||peopleHit});
}
const cityPowers = {
  skullwing:{radius:254,damage:8}, nacho:{radius:216,damage:10}, gingerbread:{radius:282,damage:6},
  cinderjaw:{radius:177,damage:4}, frostfang:{radius:258,damage:6}, voidveil:{radius:180,damage:9},
  axel:{radius:213,damage:9}, crocwing:{radius:180,damage:3}, pip:{radius:64,damage:6},
  nico:{radius:92,damage:3}
};
// Choose a compact route once so a tower falling mid-pounce never teleports Churro.
function pounceTargets(s){
  const {x,y,face}=s.cast;
  const nearby=s.buildings.filter(b=>b.hp&&Math.abs(b.x-x)<=245+b.w/2)
    .sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x)).slice(0,3)
    .sort((a,b)=>face*(a.x-b.x));
  const path=nearby.length===3?[0,1,2,1,0]:nearby.length===2?[0,1,0,1,0]:[0,0,0,0,0];
  return churroHits.map((_,i)=>{
    const b=nearby[path[i]];
    const at=b?b.x+(i%2?16:-16)*face:x+(i%2?154:72)*face;
    const height=b?Math.min(y,b.h-54):0;
    return {x:clamp(at,26,s.length-26),y:height+(i%2?46:8)};
  });
}
function powerHit(s,point){
  const {monster,face,radius}=s.cast;
  const center=point?.x??s.cast.center;
  const pull=monster==='crocwing';
  for(const b of s.buildings){
    if(!b.hp || Math.abs(center-b.x)>radius+b.w*.5)continue;
    if(monster==='frostfang')b.frozenUntil=s.time+4;
    const dir=Math.sign(b.x-center)||face;
    hitBuilding(s,b,cityPowers[monster].damage,pull?-dir:dir,center,point?.y??b.h*.68,'ultimate');
  }
  hitTraffic(s,center,point?.y??10,radius,4,0);
  if(pull||monster==='nico')disruptDrone(s,center,104,radius);
}
function cityPower(s){
  const cast=beginCast(s), a=s.actor;
  const {monster,x,y,face}=cast;
  cast.center??=x;
  cast.radius=cityPowers[monster].radius;
  if(monster==='pip')cast.pounces=pounceTargets(s);
  if(monster==='crocwing')cast.center=clamp(x+72*face,26,s.length-26);
  if(monster==='voidveil'){
    // Aim the rift down the street. At the city limits, travel back into play.
    const dir=(face===1?s.length-24-x:x-26)<88?-face:face;
    cast.end=clamp(x+dir*246,26,s.length-24);
    cast.center=(x+cast.end)/2;
    cast.warping=true;
    cast.elapsed=0;
    releaseWall(s,true);
    a.escape=0;
    a.smashPause=null;
    if(s.defense)s.defense.attacks.length=0;
  }
  if(monster==='frostfang'&&s.defense){
    disruptDrone(s,x,y,Infinity);
    s.defense.attacks.length=0;
    s.defense.next=Math.max(s.defense.next,4);
  }
  if(monster==='gingerbread'&&s.defense)s.defense.hp=Math.min(s.defense.maxHp,s.defense.hp+1);
  if(monster!=='nacho')s.charge=1;
  emit(s,'ultimate',{x,y:y+60});
  if(monster!=='pip'&&monster!=='nico')powerHit(s);
}
const roarStats = {
  cinderjaw: {speed:320,radius:158,force:3},
  voidveil: {speed:645,radius:314},
  axel: {speed:540,radius:136,force:4},
  crocwing: {speed:580,radius:270,pull:true},
  pip: {speed:610,radius:192},
};
const spinDuration=.52;
const secondTurn=1-.21/spinDuration;
function spinWave(s){
  const a=s.actor;
  s.waves.push({
    x:a.x,y:a.y+60,age:0,hit:new Set(),vehicles:new Set(),
    color:specials.nico[2],speed:710,radius:145,force:2,spin:true,
  });
}
export function press(s,action,input={}){
  if(s.done || s.outcome || s.finishWait>0) return;
  const a=s.actor;
  if(action!=='attack'){
    a.pendingPunch=null;
    if(a.smashPause)a.smashPause.followUp=0;
  }
  if(action==='power'){
    if(s.fury>=100)cityPower(s);
    return;
  }
  if(s.cast?.warping&&s.cast.actor===a&&['climb','up','down'].includes(action))return;
  if(action==='climb'){toggleWallGrip(s);return;}
  if(action==='up'||action==='down'){
    if(s.run&&a.escape)return;
    const direction=action==='up'?1:-1;
    if(climbWall(s,direction*7,true))a.wallDirection=direction;
    return;
  }
  if(action==='grab'&&grabSpecial(s))return;
  if(action==='extra'&&a.cling&&a.haul){
    chooseHeld(s,s.monster==='nacho'?'eat':'throw');
    return;
  }
  if(action==='plane'){liftOrThrow(s,'plane');return;}
  if(action==='tear'){
    if(a.haul?.kind==='wall')chooseHeld(s,'throw');else grabWall(s);
    return;
  }
  if(a.cling&&action!=='jump'&&action!=='attack'&&!(action==='roar'&&s.monster!=='nacho'))return;
  if(action==='jump'){a.jumpHeld=true;jump(s,Number(!!input.right)-Number(!!input.left));}
  if(action==='extra'){
    if(s.monster==='nacho')chooseHeld(s,'eat');
    else if(a.haul)chooseHeld(s,'throw');else liftOrThrow(s,'car');
    return;
  }
  if(action==='grab'){
    if(s.monster==='nacho')liftOrThrow(s,'car');
    else if(a.haul)chooseHeld(s,'eat');else liftOrThrow(s,'person');
    return;
  }
  if(action==='roar'&&s.monster==='nacho'){liftOrThrow(s,'person');return;}
  if(action==='attack'){
    a.smashPause=null;
    if(a.attackWait>0&&a.swipe>0&&(a.cling||a.grounded)&&!a.haul){
      a.pendingPunch={face:a.face,wall:a.cling?.building,roof:a.support};
    }else{
      a.pendingPunch=null;swing(s);
    }
  }
  if(action==='flop' && s.monster==='gingerbread' && !a.grounded) swing(s,true);
  if(action==='roar' && s.charge>=.999 && !a.dive){
    if(s.monster==='nico'){
      s.charge=0;
      a.swipe=a.ninjaFlip=0;
      a.spinKick=1;
      a.attackWait=spinDuration;
      spinWave(s);
      emit(s,'roar',{x:a.x,y:a.y+60,spin:true});
      return;
    }
    // Pip's quick honk takes less charge than a full roar.
    s.charge=s.monster==='pip'?.35:0;
    a.roar=1;s.waves.push({
      x:a.x,y:a.y+68,age:0,hit:new Set(),vehicles:new Set(),
      color:specials[s.monster][2],speed:470,radius:225,force:2,
      chill:s.monster==='frostfang',...roarStats[s.monster]
    });
    emit(s,'roar',{x:a.x,y:a.y+68});
  }
}
function land(s,roof,impactSpeed){
  const a=s.actor, stomp=a.dive;
  a.ninjaFlip=0;
  a.landTime=0;a.grounded=true;a.support=roof;a.y=roof?.h ?? 0;a.vy=0;a.dive=false;a.airFlaps=1;
  a.land=stomp?1:clamp(impactSpeed/600,.2,.74);
  const belly=stomp&&a.diveStyle==='belly';
  const kick=stomp&&a.diveStyle==='kick';
  const impactX=a.x+a.face*(kick?36:belly?18:0);
  if(stomp)a.splashPose=1;
  emit(s,stomp?'stomp':'land',{x:impactX,y:a.y,power:a.land,belly,kick,meteor:stomp&&!belly&&!kick,monster:s.monster});
  if(stomp){
    const damage=kick?5:belly?4:3;
    if(kick)a.attackWait=.2;
    let brokeFloor=false;
    for(const b of s.buildings){
      if(Math.abs(b.x-impactX)>b.w/2+(kick?80:belly?110:100) || b.h+40<a.y) continue;
      hitBuilding(s,b,damage,Math.sign(b.x-impactX)||a.face,impactX,a.y+8,'stomp');
      if(b===roof&&b.hp===0) brokeFloor=true;
    }
    hitTraffic(s,impactX,a.y+5,kick?90:belly?130:104,damage,0);
    disruptDrone(s,kick?impactX:a.x,a.y+22,112);
    if(brokeFloor){a.grounded=false;a.support=null;a.vy=-145;}
  }
  if(a.jumpBuffer>0 && a.grounded){a.jumpBuffer=0;jump(s);}
}
export function step(s,input,dt) {
  if(s.done)return;
  const a=s.actor; s.time+=dt;
  advanceCast(s,dt,powerHit);
  if(s.outcome==='defeat'){
    s.downTime=Math.min(1,s.downTime+dt);
    const floor=a.support?.h||0;
    if(a.y>floor){a.vy=Math.min(0,a.vy)-dt*780;a.y=Math.max(floor,a.y+a.vy*dt);}
    s.defense.hurt=Math.max(0,s.defense.hurt-dt);
    if(s.downTime>=1){s.done=true;emit(s,'defeat');}
    return;
  }
  s.chainClock=Math.max(0,s.chainClock-dt);if(!s.chainClock)s.combo=0;
  s.charge=Math.min(1,s.charge+dt*.044);
  stepActor(s,input,dt);
  if(s.outcome)return;
  for(const wave of s.waves) {
    wave.age+=dt;
    for(const b of s.buildings){
      if(wave.hit.has(b)||b.hp<=0)continue;
      const dx=Math.max(0,Math.abs(b.x-wave.x)-b.w/2),dy=Math.max(0,wave.y-b.h);
      if(Math.hypot(dx,dy)<Math.min(wave.radius,wave.age*wave.speed)){
        if(wave.chill)b.frozenUntil=Math.max(b.frozenUntil||0,s.time+2);
        const dir=Math.sign(b.x-wave.x)||a.face;
        wave.hit.add(b);hitBuilding(s,b,wave.force,wave.pull?-dir:dir,wave.x,wave.y,'roar');
      }
    }
    const radius=Math.min(wave.radius-5,wave.age*wave.speed);
    hitTraffic(s,wave.x,wave.y,radius,wave.force,0,wave.vehicles);
    disruptDrone(s,wave.x,wave.y,radius);
  }
  s.waves=s.waves.filter(w=>w.age<(w.spin ? .24 : .62));
  for(let i=0;i<s.buildings.length;i++){
    const b=s.buildings[i];b.impact=Math.max(0,b.impact-dt*2.45);
    if(!b.fall||b.ruin)continue;
    b.fall=Math.min(1,b.fall+dt/1.55);
    if(b.impactStage<floorImpacts.length && b.fall>=floorImpacts[b.impactStage]){
      const k=b.impactStage++,x=b.x+b.fallDir*(k-1)*b.w*.25;
      emit(s,'floorImpact',{x,y:1,width:b.w*(.46+k*.15),dir:b.fallDir,district:s.district});
      if(k===1)hitTraffic(s,x,4,b.w*.58,3,0);
    }
    if(!b.domino&&b.fall>.45){
      b.domino=true;const neighbor=s.buildings[i+b.fallDir];
      if(neighbor&&Math.abs(neighbor.x-b.x)-(b.w+neighbor.w)/2<b.h*.33)hitBuilding(s,neighbor,1,b.fallDir,b.x,b.h*.47,'crash');
    }
    if(b.fall>=1){b.ruin=true;emit(s,'settle',{x:b.x,y:6,w:b.w});}
  }
  stepHauls(s,dt,hitBuilding);
  stepSlam(a,dt);
  if(s.chunks.length)stepFlyingWalls(s,dt,hitBuilding,hitTraffic);
  stepTraffic(s,dt,hitBuilding);
  stepPlanes(s,dt,hitBuilding);
  stepDefense(s,dt);
  if(s.outcome==='defeat'&&a.cling)releaseWall(s);
  if(!s.outcome)stepPedestrians(s,dt);
  if(s.finishWait>0){s.finishWait-=dt;if(s.finishWait<=0){s.done=true;s.outcome='clear';emit(s,'clear');}}
}

export function stepSlam(a,dt){
  const impact=a.splashPose,release=clamp((impact-.08)/.66,0,1);
  const slamTarget=a.dive?1:release*release*(3-2*release);
  a.slamDrive+=(slamTarget-a.slamDrive)*(1-Math.exp(-dt*(a.dive?17:24)));
}

export function stepActor(s,input,dt){
  const a=s.actor,previousY=a.y;
  for(const key of timedMotions) a[key]=Math.max(0,a[key]-dt*motionDecay[key]);
  stepMoves(a,dt);
  // Each turn of the spin strikes around Nico's current position.
  if(a.spinKick>0){
    const spin=a.spinKick;
    a.spinKick=Math.max(0,spin-dt/spinDuration);
    if(spin>secondTurn&&a.spinKick<=secondTurn)spinWave(s);
  }
  a.jumpBuffer=Math.max(0,a.jumpBuffer-dt);
  const warping=warpStep(s,dt);
  const wallDirection=warping?0:Number(!!input.up)-Number(!!input.down);
  // One continuous hold comes to rest at the roof or pavement. A fresh press can change walls.
  if(wallDirection&&!a.escape&&(a.cling||wallDirection!==a.wallDirection)){
    if(climbWall(s,wallDirection*(s.run?146:68)*dt))a.wallDirection=wallDirection;
  }else if(!wallDirection)a.wallDirection=0;
  const divingKick=a.dive&&a.diveStyle==='kick';
  const axis=a.cling||warping||divingKick?0:Number(!!input.right)-Number(!!input.left);
  if(axis && a.face!==axis){a.turn=1;if(a.grounded&&Math.abs(a.vx)>110)a.slide=1;a.face=axis;}
  const acceleration=s.run?1380:a.grounded?690:430;
  if(!divingKick)a.vx=approach(a.vx,axis*(a.dive?120:a.roar>.55?116:227),dt*(axis?acceleration:s.run&&a.grounded?1660:a.grounded?670:118));
  const previousX=a.x;
  a.yaw=approach(a.yaw,a.face,dt*12);
  a.x=clamp(a.x+a.vx*dt,26,s.length-24);
  const speed=Math.abs(a.x-previousX)/(227*dt)||0;
  a.walk+=(speed-a.walk)*(1-Math.exp(-10*dt));a.idle+=dt;
  if(a.grounded){
    // One cycle covers one complete left-right stride in world space.
    const length=strideLength(s.monster);
    a.stride+=(a.x-previousX)*a.face*2*Math.PI/length;
    a.landTime+=dt;
  }else a.airTime+=dt;
  a.jumpHeld=!!input.jump;
  if(a.grounded && a.support && (a.support.hp<=0 || Math.abs(a.x-a.support.x)>a.support.w/2+5)){
    a.grounded=false;a.support=null;a.coyote=.08;
  }
  if(a.cling){
    if(a.jumpHeld&&!input.up&&!input.down)climbWall(s,68*dt);
  }else if(!a.grounded){
    a.coyote=Math.max(0,a.coyote-dt);
    const gliding=s.monster!=='nacho' && a.jumpHeld && a.vy<0 && !a.dive;
    a.glide+=(Number(gliding)-a.glide)*(1-Math.exp(-9*dt));
    const old=a.y;
    if(a.flopWindup>0){
      a.flopWindup=Math.max(0,a.flopWindup-dt);
      a.vy=a.flopWindup>0?a.vy-dt*780:(a.diveStyle==='belly'?-390:-575);
    }else a.vy=Math.max(gliding?-75:-780,a.vy-dt*(a.dive?1880:gliding?300:a.jumpHeld?730:1080));
    a.y+=a.vy*dt;
    if(a.vy<=0){
      let roof=null;
      for(const b of s.buildings) {
        if(b.hp>0 && Math.abs(a.x-b.x)<=b.w/2+4 && old>=b.h-.1 && a.y<=b.h && (!roof||b.h>roof.h))roof=b;
      }
      if(roof || a.y<=0)land(s,roof,-a.vy);
    }
  }else{a.glide=Math.max(0,a.glide-dt*8);a.coyote=.085;}
  a.flight+=((a.grounded||a.cling?0:1)-a.flight)*(1-Math.exp(-12*dt));
  const pause=a.smashPause;
  if(pause){
    // Count travel under player control. Braking drift and an automatic fall
    // shouldn't turn a held Smash into another punch or change the chosen room.
    const dx=a.x-previousX,dy=a.y-previousY;
    const climbAxis=wallDirection||(a.cling&&a.jumpHeld?1:0);
    if(dx*axis>0)pause.travelX+=dx;
    if(dy*climbAxis>0)pause.travelY+=dy;
    if(!input.attack||Math.abs(pause.travelX)>48||Math.abs(pause.travelY)>36)a.smashPause=null;
  }
  const pending=a.pendingPunch;
  if(pending&&(a.haul||a.dive||!a.grounded&&!a.cling||a.face!==pending.face||
      a.cling?.building!==pending.wall||a.support!==pending.roof))a.pendingPunch=null;
  // A thumb held on Throw must lift before the same button starts punching again.
  if(!input.attack)a.waitAttackRelease=false;
  else if(attackThrows(a.haul?.kind))a.waitAttackRelease=true;
  // Finish Nico's one-two on a held Combo. Keep the window protected during
  // the kick and pause there until the player releases or chooses Grab.
  const followUp=a.grounded&&!a.haul&&a.smashPause?.followUp===a.face;
  if(((input.attack&&!a.waitAttackRelease)||a.pendingPunch) && (!a.smashPause||followUp) && !attackThrows(a.haul?.kind) &&
      (a.grounded||a.cling) && a.attackWait===0 && !s.finishWait){
    if(followUp)a.smashPause.followUp=0;
    a.pendingPunch=null;swing(s);
  }
}
