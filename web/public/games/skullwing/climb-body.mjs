import { bodyType } from './fighters.mjs';
const ramp=n=>{const t=Math.max(0,Math.min(1,n));return t*t*(3-2*t);};

// The body uses the same pelvis pivot on the street and wall. All movement
// here is translation or rotation; the attached bite uses the same sockets.
export function climbBody(a,monster) {
  const ape=monster==='skullwing',cookie=monster==='gingerbread',h=a.haul;
  const {building,side}=a.cling,wall=(building.x+side*building.w/2-a.x)*a.face;
  const left=building.h-a.y;
  const mantle=ramp((91-left)/91),stand=ramp((31-left)/31),brace=mantle*(1-stand);
  let reach=0;
  if(!ape&&(h?.phase==='lift'||h?.phase==='tear')){
    reach=ramp(h.age/.085)*(1-ramp((h.age-.12)/.24));
  }else if(!ape&&!h&&a.swipe>0){
    const progress=1-a.swipe;
    reach=ramp((progress-.14)/.18)*(1-ramp((progress-.6)/.4));
  }
  const shift=Math.sin(a.climbStride),lift=Math.cos(a.climbStride*2);
  const hangX=(ape?5:-11)+(2.2*shift+1.4*lift);
  const hangTilt=(ape?-.61:.22)+.04*shift;
  if(cookie){
    // Keep the pelvis behind the feet until the lead boot can reach the roof.
    const over=ramp((63-left)/63),upright=ramp((28-left)/28);
    const rock=over*(1-upright),hang=-18+1.6*shift;
    return {x:hang+(wall+9-hang)*over+17*reach,
      y:lift*(1-over)+6*rock+4*reach,
      tilt:(.20+.025*shift)*(1-over)+.34*rock+.055*reach,mantle:over,stand:upright};
  }
  const x=hangX+(wall+9-hangX)*mantle+reach*(ape?0:27);
  const y=(1.5*lift)*(1-mantle)+(ape?8:36)*brace+16*reach;
  const tilt=hangTilt*(1-mantle)+(ape?.32:.72)*brace+.07*reach;
  return {x,y,tilt,mantle,stand};
}

export function climbSocket(body,x,y) {
  const dy=y+66,cos=Math.cos(body.tilt),sin=Math.sin(body.tilt);
  return {x:body.x+x*cos-dy*sin,y:body.y-66+x*sin+dy*cos};
}

export function climbMouth(a,monster) {
  const ape=monster==='skullwing';
  const mouth=climbSocket(climbBody(a,monster),ape?68:bodyType(monster)==='cinderjaw'?40:10,ape?-96:-116);
  return {x:mouth.x,y:-mouth.y};
}

// Center of the dark opening in the 248 x 242 open-face painting. Project
// it through the same neck, torso and pelvis pivots used to paint this frame.
export function gingerbreadMouth(body,root,roar) {
  const x=-35+77*145/248, dy=-177+77*190/242+104;
  const nod=-.075*roar;
  const jaw=climbSocket(body,x*Math.cos(nod)-dy*Math.sin(nod),-104+x*Math.sin(nod)+dy*Math.cos(nod));
  const y=jaw.y+66,sin=Math.sin(root.angle),cos=Math.cos(root.angle);
  return {x:root.x+jaw.x*cos-y*sin,y:-(root.y+jaw.x*sin+y*cos)};
}
