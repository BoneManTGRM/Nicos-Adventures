import {wallPlacement} from './wall-painting.mjs';

// The climbing torso tilts about the pelvis and leans over the cornice.
// Both the painted face and the hand's bite destination use this transform.
export function climbBody(a, monster) {
  const left=Math.max(0,a.cling.building.h-a.y);
  const t=Math.max(0,Math.min(1,(94-left)/94)),mantle=t*t*(3-2*t);
  const ape=monster==='skullwing',h=a.haul;
  // Shorter arms need the shoulder to follow the hand into the open window.
  let reach=0;
  if(!ape&&h?.kind==='resident'&&h.phase==='lift'){
    const reachIn=Math.min(1,h.age/.08);
    const pullBack=Math.max(0,Math.min(1,(h.age-.12)/.24));
    reach=reachIn*(1-pullBack*pullBack*(3-2*pullBack));
  }else if(!ape&&!h&&a.swipe>0){
    const progress=1-a.swipe;
    const forward=Math.max(0,Math.min(1,(progress-.14)/.18));
    const back=Math.max(0,Math.min(1,(progress-.6)/.4));
    reach=forward*(1-back);
  }
  // Hang the hips away from the wall. The working shoulder rises towards
  // the next grip as the weight of the body shifts onto the planted foot.
  const shift=Math.sin(a.climbStride),push=Math.cos(a.climbStride*2);
  const contact=1-mantle;
  const body={
    x:(ape?-9:-18)+(ape?32:26)*mantle+contact*(2.3*shift+1.6*push),
    y:(ape?-2:-1)+(ape?31:39)*mantle+contact*2.1*push,
    tilt:(ape?-.44:.25)+(ape?.82:.54)*mantle+contact*.045*shift+.08*reach,
    scale:monster==='gingerbread'?1:ape?.80:.86,mantle
  };
  if(monster!=='gingerbread'){
    // Register the action art at the painted lip before the arm takes over.
    // This keeps a punch or a grab from jumping the head to a different floor.
    const aim=wallPlacement(a,monster).mouth;
    const lip=climbSocket(body,ape?68:10,ape?-96:-116);
    body.x+=aim.x-lip.x;body.y+=aim.y-lip.y;
  }
  body.x+=36*reach;body.y+=22*reach;
  return body;
}

export function climbSocket(body,x,y) {
  const dy=y+66,cos=Math.cos(body.tilt),sin=Math.sin(body.tilt);
  const scale=body.scale??1;
  return {x:body.x+(x*cos-dy*sin)*scale,y:body.y-66+(x*sin+dy*cos)*scale};
}

export function climbMouth(a, monster) {
  const ape=monster==='skullwing';
  const mouth=climbSocket(climbBody(a,monster),ape?68:10,ape?-96:-116);
  return {x:mouth.x,y:-mouth.y};
}
