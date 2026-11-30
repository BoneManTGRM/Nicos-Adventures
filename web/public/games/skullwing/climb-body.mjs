// The climbing torso tilts about the pelvis and leans over the cornice.
// Both the painted face and the hand's bite destination use this transform.
export function climbBody(a, monster) {
  const left=Math.max(0,a.cling.building.h-a.y);
  const t=Math.max(0,Math.min(1,(86-left)/86)),mantle=t*t*(3-2*t);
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
  return {
    x:(ape?23:0)+mantle*(ape?29:20)+22*reach, y:(ape?31:53)*mantle+18*reach,
    tilt:(ape?-.36:.06)+(ape?.67:.32)*mantle+.10*reach, mantle
  };
}

export function climbSocket(body,x,y) {
  const dy=y+66,cos=Math.cos(body.tilt),sin=Math.sin(body.tilt);
  return {x:body.x+x*cos-dy*sin,y:body.y-66+x*sin+dy*cos};
}

export function climbMouth(a, monster) {
  const ape=monster==='skullwing';
  const mouth=climbSocket(climbBody(a,monster),ape?68:10,ape?-96:-116);
  return {x:mouth.x,y:-mouth.y};
}
