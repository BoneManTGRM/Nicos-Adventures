import {tracks} from './director.js';

// Registration is the skater's weight-bearing point in each photograph,
// measured across the crop. Contact points are the wheels touching the road.
// Keeping the pivot under the planted foot prevents a backwards jump when the
// pushing leg or a balancing arm extends beyond the board.
const feet={
  skater:{
    glide:[.50,.286,.745], push:[.68,.52,.833], coast:[.50,.207,.8],
    lean:[.47,.268,.66], turn:[.49,.28,.52,.69], front:[.46,.33,.56],
    wave:[.5,.19,.802], crouch:[.49,.20,.807], launch:[.49],
    trick:[.54], land:[.51,.294,.74]
  },
  roller:{
    glide:[.396,.174,.49,.65], push:[.606,.6,.74], coast:[.476,.178,.369,.533,.739],
    lean:[.376,.197,.3,.407,.545], bank:[.383,.07,.29], front:[.495,.168,.784],
    wave:[.513,.25,.797], crouch:[.604,.425,.618], rise:[.49],
    trick:[.494], land:[.395,.17,.368]
  },
  dog:{glide:[.5,.237,.762],trick:[.508]},
  car:{glide:[.5,.222,.844]},
  ball:{glide:[.5]}
};

// Signed seconds since the nearest change of direction. A route can also
// reflect off a screen edge after a drag. Solve for that edge on this
// branch of the sine curve so a near miss never looks like a turn.
function turnDistance(a,p,phase,sweep,period){
  const r=period/(2*Math.PI);
  let distance=(phase-Math.PI/2-Math.round((phase-Math.PI/2)/Math.PI)*Math.PI)*r;
  if(!a.offset&&!a.loop)return distance;
  const sin=Math.sin(phase),sign=Math.cos(phase)<0?-1:1;
  for(const edge of [.075,.925]){
    const at=sin+sign*p.dir*(edge-p.x)/sweep;
    if(Math.abs(at)>1)continue;
    const dt=(Math.asin(sin)-Math.asin(at))*sign*r;
    if(Math.abs(dt)<Math.abs(distance))distance=dt;
  }
  return distance;
}

function stride(id,u){
  // A short push accelerates the rider out of the bend, followed by a
  // longer glide. The roller skater alternates pushes more frequently.
  if(id==='skater'){
    if(u<.15||u>.85)return 'glide';
    if(u<.21||u>.74)return 'coast';
    if(u<.29||u>.54&&u<.60)return 'push';
    return u<.46||u>.69?'glide':'lean';
  }
  if(u<.14||u>.87)return 'glide';
  if(u<.21||u>.77)return 'coast';
  const beat=(u-.21)% .19;
  return beat<.066?'push':beat<.13?'glide':'lean';
}

// The time belongs to the recorded performance, even if a different
// character now plays it. No wall clock or previous-frame state is needed.
export function choreography(a,p){
  const {id}=a,time=p.motionTime;
  const source=a.loop&&a.loop.source!=='world'?a.loop.source:id;
  const [,,start,period]=tracks[source];
  const phase=start+time*2*Math.PI/period;
  const segment=phase/Math.PI+.5;
  const u=segment-Math.floor(segment);
  const frame=(key,dir=p.dir)=>{
    const [pivot,...contacts]=feet[id][key];
    return {key,dir,pivot,contacts,time};
  };
  if(id==='car'||id==='ball')return frame('glide');
  if(id==='dog')return frame(p.air>.077?'trick':'glide');
  const board=id==='skater';
  const turn=turnDistance(a,p,phase,tracks[source][1],period);
  const bend=Math.abs(turn),bank=board?'turn':'bank';
  const elapsed=p.jumpTime;
  if(elapsed!==null&&elapsed>=0&&elapsed<1.88){
    // Keep the takeoff heading through a jump. If the rider changed
    // direction in the air, finish the turn on landing.
    const dir=p.jumpFacing??p.dir;
    if(elapsed<.10)return frame('crouch',dir);
    if(elapsed<.35)return frame(board?'launch':'rise',dir);
    if(elapsed<1.31)return frame('trick',dir);
    if(elapsed<1.48)return frame(board?'launch':'rise',dir);
    if(elapsed<1.70)return frame('land',dir);
    if(dir!==p.dir)return frame(elapsed<1.80?'front':bank,elapsed<1.80?1:p.dir);
    return frame('glide');
  }
  if(p.greeting>0)return frame('wave',1);
  if(p.air>.077)return frame('trick');
  if(bend<.2)return frame('front',1);
  if(bend<.49)return frame(bank);
  return frame(stride(id,u));
}
