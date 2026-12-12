import {altitude} from './highlands.js';

// X, height relative to the rising air current, Z. Fixed routes make each
// run comparable with the last. The tour can be won with sideways taps;
// the tighter switchbacks on the ace route need both steering axes.
const routes={
  tour:{
    speed:6.2,target:5,radius:3.5,
    path:[
      [0,0,32],[-4.6,.4,11],[1.2,2.45,-9],[5.3,.8,-29],
      [.3,-1.8,-50],[-5.6,1.1,-71],[4.6,2.8,-93],[0,.9,-115]
    ]
  },
  ace:{
    speed:7.1,target:9,radius:2.7,
    path:[
      [2.2,2.2,35],[6,4,21],[-2,-1.5,7],[-6,2.2,-7],
      [1.5,4,-21],[5.5,-1.6,-35],[-2.2,3.6,-49],[-6.5,-2.1,-63],
      [2.35,2.5,-77],[6.3,4.1,-91],[-1.2,-2.9,-105],[-3.2,.7,-119]
    ]
  }
};
const launch=52,deck=-132,length=launch-deck;
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
function ease(t){
  const k=clamp(t,0,1);
  return k*k*(3-2*k);
}

// Start climbing five metres ahead of the terrain. Even at full descent
// the basket clears the pine canopy and the cross on the church tower.
function current(z){
  const tower=ease((18-Math.abs(z+16))/10);
  return 11.5+3.25*ease((launch-z)/21)+1.4*tower+altitude(z-5);
}

export function newFlight(course='tour'){
  if(course!=='ace')course='tour';
  const {speed,target,radius,path}=routes[course];
  const gates=path.map(([x,h,z])=>({x,y:current(z)+h,z,hit:null,center:false,at:null}));
  return {
    course,gates,target,radius,speed,
    x:0,y:current(launch),z:launch,drive:0,lift:0,boosting:false,
    time:0,progress:0,index:0,passed:0,centers:0,score:0,bonus:0,
    won:false,done:false,perfect:false
  };
}

// Speed eases 90% of the way to its target in 0.23 s. Integrate that
// curve for both live play and the sight, including mid-boost crossings.
function advance(f,end,dt){
  const target=routes[f.course].speed*(f.boosting?1.5:1);
  const diff=f.speed-target;
  const speed=t=>target+diff*Math.exp(-10*t);
  const distance=t=>target*t-diff*Math.expm1(-10*t)/10;
  let step=dt,z=f.z-distance(dt);
  if(z<=end){
    const gap=f.z-end;
    z=end;
    step=gap/target;
    // Refine the crossing time using the actual speed at each estimate.
    for(let i=0;i<5&&diff;i++){
      const error=distance(step)-gap;
      if(Math.abs(error)<1e-10)break;
      step-=error/speed(step);
    }
  }
  f.speed=speed(step);
  return {z,step};
}

function steer(f,z,dt,right,forward){
  if(f.course==='tour')forward=0;
  const magnitude=Math.max(1,Math.hypot(right,forward));
  const dx=right/magnitude,dy=forward/magnitude;
  const blend=1-Math.exp(-9*dt);
  const drive=f.drive+(dx-f.drive)*blend,lift=f.lift+(dy-f.lift)*blend;
  // Integrate the eased velocity so short taps cover the same distance
  // on high-refresh displays and on phones rendering fewer frames.
  f.x=clamp(f.x+8.7*(dx*dt+(f.drive-drive)/9),-10,10);
  f.drive=drive;
  const base=current(z);
  if(f.course==='tour'){
    // Follow the current and ease between the rings' relative heights.
    // Only the pilot controls sideways motion, even when the stick tilts.
    const [,h,end]=routes.tour.path[f.index];
    const [,from,start]=routes.tour.path[f.index-1]??[0,0,launch];
    const t=(start-z)/(start-end);
    f.y=base+from+(h-from)*ease(t);
    f.lift=(h-from)*6*t*(1-t)*f.speed/(start-end)/6.4;
    return;
  }
  const offset=f.y-current(f.z)+6.4*(dy*dt+(f.lift-lift)/9);
  f.y=base+clamp(offset,Math.max(-3,11.5-base),5);
  f.lift=lift;
}

// How far to steer right/up if we release the stick and keep the boost setting.
export function flightAim(f){
  const g=f.gates[f.index];
  if(!g)return null;
  const p={...f};
  while(p.z>g.z){
    // Only the launch has a moving lower limit. Follow it in short steps
    // while descending, then integrate the rest of the glide in one step.
    const dt=f.index===0&&p.lift<-.001?1/60:Infinity;
    const {z,step}=advance(p,g.z,dt);
    steer(p,z,step,0,0);
    p.z=z;
  }
  return {dx:g.x-p.x,dy:f.course==='tour'?0:g.y-p.y};
}

function cross(f,g){
  const d=Math.hypot(g.x-f.x,g.y-f.y);
  g.at=f.time;
  g.hit=d<=f.radius;
  g.center=d<=f.radius/2;
  f.index++;
  if(!g.hit)return 'miss';
  f.passed++;
  if(g.center)f.centers++;
  f.score+=g.center?125:100;
  return 'ring';
}

export function tickFlight(f,dt,{right=0,forward=0,boost=false}={}){
  if(f.done||!Number.isFinite(dt)||dt<=0)return null;
  const cruise=routes[f.course].speed;
  f.boosting=!!boost;
  let event=null;
  // Split at gate planes, not frame boundaries. Even if rendering stalls,
  // every ring is judged once at its exact crossing position.
  while(dt>0&&!f.done){
    const next=f.gates[f.index],end=next?.z??deck;
    const {z,step}=advance(f,end,dt);
    if(next){
      steer(f,z,step,right,forward);
    }else{
      // Let go after the last ring and glide to the centre of the sky deck.
      const last=f.gates.at(-1).z;
      const remaining=v=>ease((v-deck)/(last-deck));
      const ratio=remaining(z)/remaining(f.z);
      f.x*=ratio;
      f.y=25.5+(f.y-25.5)*ratio;
      f.drive*=ratio;f.lift*=ratio;
    }
    f.z=z;f.time+=step;f.progress=(launch-z)/length;
    dt-=step;
    if(z!==end)break;
    if(next){
      event=cross(f,next);
    }else{
      f.done=true;
      f.won=f.passed>=f.target;
      f.perfect=f.passed===f.gates.length;
      f.bonus=f.won?Math.max(0,Math.round((length/cruise-f.time)*10)):0;
      f.score+=f.bonus;
      f.boosting=false;f.speed=0;
      event=f.won?'win':'lose';
    }
  }
  return event;
}
