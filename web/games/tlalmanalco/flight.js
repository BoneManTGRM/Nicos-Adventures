import {altitude} from './highlands.js';

// X, height relative to the rising air current, Z. Fixed routes make each
// run comparable with the last. The tour can be flown with sideways drags;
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
export function current(z){
  const tower=ease((18-Math.abs(z+16))/10);
  return 11.5+3.25*ease((launch-z)/21)+1.4*tower+altitude(z-5);
}

export function newFlight(course='tour'){
  if(course!=='ace')course='tour';
  const {speed,target,radius,path}=routes[course];
  const gates=path.map(([x,h,z])=>({x,y:current(z)+h,z,hit:null,center:false,at:null}));
  return {
    course,gates,target,radius,speed,
    x:0,y:current(launch),z:launch,drive:0,lift:0,boosting:false,seeking:false,padHeight:null,
    time:0,progress:0,index:0,passed:0,centers:0,score:0,bonus:0,
    won:false,done:false,perfect:false
  };
}

// Speed eases 90% of the way to its target in 0.23 s. Integrate that
// curve through every crossing independently of lateral steering.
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

// A fixed point on the round pad selects a fixed lane and height relative
// to the rising air. A tap and a long hold at that point are identical.
// Keep X and Y independent, including near the edge of a diagonal.
export const padRadius=.35;
export function placeFlight(f,x,y){
  if(!f.gates[f.index])return;
  f.seeking=false;
  f.x=10*clamp(x,-1,1);
  f.padHeight=clamp(y,-1,1)*(y<0?3:5);
  f.y=Math.max(11.5,current(f.z)+f.padHeight);
  f.drive=f.lift=0;
}

// Invert the same mapping for both the control under the thumb and its
// unobstructed copy at the top. A positive height is up on the screen.
export function flightPad(f){
  const g=f.gates[f.index];
  if(!g)return null;
  const height=h=>h/(h<0?3:5);
  return {
    x:f.x/10,y:height(f.padHeight??(f.y-current(f.z))),
    starX:g.x/10,starY:height(g.y-current(g.z))
  };
}

// A drag is displacement, never a command to keep travelling. Apply each
// delta when it arrives, including swipes completed entirely between frames.
export function dragFlight(f,dx,dy,shortEdge){
  if(!f.gates[f.index]||shortEdge<=0)return;
  const scale=20/clamp(shortEdge,320,680);
  f.seeking=false;
  f.padHeight=null;
  f.x=clamp(f.x+dx*scale,-10,10);
  if(f.course==='ace'){
    const base=current(f.z);
    f.y=clamp(f.y-dy*scale,Math.max(11.5,base-3),base+5);
  }
}

// A Tour tap steers toward exactly one ring. It never scores a gate early
// or carries over to the next gate, and manual input always takes priority.
export function targetRing(f,index){
  if(f.course==='tour'&&index===f.index&&f.gates[index]){
    f.seeking=true;
    f.padHeight=null;
  }
}

function steer(f,z,dt,right,forward){
  if(f.course==='tour')forward=0;
  const magnitude=Math.max(1,Math.hypot(right,forward));
  const dx=right/magnitude,dy=forward/magnitude;
  if(dx)f.seeking=false;
  // Ease the hanging rig in the renderer. Player steering starts, stops
  // and reverses immediately even while the basket is still banking.
  const delta=f.gates[f.index].x-f.x;
  const step=f.seeking?clamp(delta,-12*dt,12*dt):8.7*dx*dt;
  f.x=clamp(f.x+step,-10,10);
  f.drive=f.seeking?Math.sign(step):dx;
  const base=current(z);
  if(dx||dy)f.padHeight=null;
  if(f.padHeight!==null){
    f.y=Math.max(11.5,base+f.padHeight);
    f.lift=0;
    return;
  }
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
  const offset=f.y-current(f.z)+6.4*dy*dt;
  f.y=base+clamp(offset,Math.max(-3,11.5-base),5);
  f.lift=dy;
}

// Aim in the rising air's coordinate system. A released manual control
// always holds its lane, regardless of changes in forward speed.
export function flightAim(f){
  const g=f.gates[f.index];
  if(!g)return null;
  const auto=f.course==='tour'&&f.padHeight===null;
  return {dx:g.x-f.x,dy:auto?0:g.y-current(g.z)-(f.padHeight??(f.y-current(f.z)))};
}

function cross(f,g){
  const d=Math.hypot(g.x-f.x,g.y-f.y);
  g.at=f.time;
  g.hit=d<=f.radius;
  g.center=d<=f.radius/2;
  f.seeking=false;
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
