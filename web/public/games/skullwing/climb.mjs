// The grip belongs to one facade. It stays in place when the player lets go of Jump.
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

export function toggleWallGrip(city) {
  const actor=city.actor;
  if(actor.cling){releaseWall(city,true);return;}
  if(actor.haul||actor.dive)return;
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
  if(!nearest){city.events.push({kind:'climbMiss'});return;}
  const {building,side}=nearest;
  const wallDistance=city.monster==='skullwing'?47:24;
  actor.cling=nearest;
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
}

export function ascendWall(city,distance) {
  const actor=city.actor,{building,side}=actor.cling;
  const rise=Math.min(distance,building.h-actor.y);
  actor.y+=rise;
  actor.climbStride+=rise*2*Math.PI/76;
  if(actor.y<building.h)return;
  actor.cling=null;
  actor.support=building;
  actor.grounded=true;
  actor.landTime=0;
  actor.airFlaps=1;
  actor.x=building.x+side*(building.w/2-9);
  city.events.push({kind:'wallTop',building});
}
