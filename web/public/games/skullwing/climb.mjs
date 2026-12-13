import { bodyType } from './fighters.mjs';
// The grip belongs to one facade. Releasing the movement controls holds its current height.
export function releaseWall(city, jumpGrace=false) {
  const actor=city.actor;
  if(!actor.cling)return;
  const building=actor.cling.building;
  actor.cling=null;
  actor.grounded=false;
  actor.support=null;
  actor.coyote=jumpGrace?.12:0;
  actor.airTime=0;
  actor.vy=0;
  city.events.push({kind:'wallRelease',building});
}

function nearestFace(city) {
  const actor=city.actor;
  let nearest=null,best=65;
  for(const building of city.buildings){
    if(building.hp<=0||actor.y>=building.h)continue;
    const side=Math.sign(actor.x-building.x)||-actor.face;
    const edge=building.x+side*building.w/2;
    const distance=Math.abs(actor.x-edge);
    if(distance<best){
      best=distance;
      nearest={building,side};
    }
  }
  return nearest;
}

function gripWall(city,descending,announce) {
  const actor=city.actor;
  if(actor.haul||actor.dive)return false;
  let face;
  if(descending&&actor.support?.hp>0){
    const roof=actor.support;
    face={building:roof,side:Math.sign(actor.x-roof.x)||actor.face};
  }else if(!descending||!actor.grounded){
    face=nearestFace(city);
  }
  if(!face){
    if(announce)city.events.push({kind:'climbMiss'});
    return false;
  }
  const {building,side}=face;
  const wallDistance=city.monster==='skullwing'||bodyType(city.monster)==='frostfang'?47:24;
  actor.cling=face;
  actor.x=building.x+side*(building.w/2+wallDistance);
  actor.y=Math.max(actor.y,Math.min(9,building.h*.25));
  actor.vx=actor.vy=0;
  actor.face=actor.yaw=-side;
  actor.grounded=false;
  actor.support=null;
  actor.climbStride=0;
  actor.coyote=actor.jumpBuffer=actor.glide=actor.flight=0;
  actor.splashPose=actor.slamDrive=actor.throwPose=0;
  actor.diveStyle=null;
  city.events.push({kind:'wallCling',building});
  return true;
}

export function toggleWallGrip(city) {
  if(city.actor.cling){releaseWall(city,true);return;}
  gripWall(city,false,true);
}

export function climbWall(city,distance,announce=false) {
  const actor=city.actor;
  if(!actor.cling&&!gripWall(city,distance<0,announce))return false;
  const {building,side}=actor.cling;
  const y=Math.max(0,Math.min(building.h,actor.y+distance));
  actor.climbStride+=(y-actor.y)*2*Math.PI/76;
  actor.y=y;
  if(y>0&&y<building.h)return true;
  const onRoof=y===building.h;
  actor.cling=null;
  actor.grounded=true;
  actor.support=onRoof?building:null;
  actor.landTime=0;
  actor.airFlaps=1;
  if(onRoof)actor.x=building.x+side*(building.w/2-9);
  city.events.push({kind:onRoof?'wallTop':'wallBase',building});
  return true;
}
