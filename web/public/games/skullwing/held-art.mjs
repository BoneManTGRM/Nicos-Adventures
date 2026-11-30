import {drawVehicle} from './vehicle-art.mjs';
import {drawPerson} from './pedestrian-art.mjs';
import {drawWallChunk} from './demolition-art.mjs';
import {drawAttackPlane} from './plane-art.mjs';
import {carryAnchor,nachoCarBite} from './nacho-moves.mjs';
import {BITE} from './pedestrians.mjs';

export function drawHeld(c,a,facing,time,reduced,anchor=null) {
  const h=a.haul;
  if(!h||h.bit||(h.kind==='wall'&&!h.target.detached))return;
  const carBite=a.cling?null:nachoCarBite(h),hand=anchor??carryAnchor(a,carBite);
  c.save();c.translate((hand.x-a.x)*facing,a.y-hand.y);
  if(carBite){
    c.rotate(carBite.angle);c.scale(carBite.scale,carBite.scale);
  }else if(h.phase==='eat'){
    const t=Math.min(1,h.age/BITE);
    const cookiePerson=h.monster==='gingerbread'&&(h.kind==='resident'||h.kind==='person');
    const enter=Math.max(0,Math.min(1,(t-.70)/.29));
    const scale=cookiePerson?1-.75*enter*enter*(3-2*enter):1-t*t*.89;
    c.scale(scale,scale);c.rotate(-.48*t);
  }
  if(h.kind==='wall')drawWallChunk(c,h.target);
  else if(h.kind==='plane')drawAttackPlane(c,h.target.dir*facing,time,reduced);
  else if(h.kind==='car')drawVehicle(c,{...h.target,x:0,y:0,angle:0,dir:h.target.dir*facing},time,reduced);
  else{
    const lifted=h.phase==='lift'?Math.max(0,Math.min(1,(h.age-.12)/.35)):1;
    c.rotate(-.22*lifted);c.translate(0,8);
    drawPerson(c,h.target,0,'alert',h.target.dir*facing);
  }
  c.restore();
}
