// Each subject and the background have an independent, signed clock.
// Motion is evaluated at the clock value so reversing a take follows the
// exact same path, including the apex of a jump, at any refresh rate.
export const subjects=['skater','roller','dog','car','ball'];
export const channels=['Tlalmanalco','Acapulco','Ciudad de México'];
export const cap=(n,a,b)=>Math.max(a,Math.min(b,n));
const mod=(t,d)=>((t%d)+d)%d;
const tau=2*Math.PI;
// Centre, sweep, phase, period, ground contact, height in the camera frame.
export const tracks={
  skater:[.34,.166,-.37,9.4,.843,.393],
  roller:[.74,.126,2.83,11,.748,.264],
  dog:[.703,.21,.42,8.4,.915,.184],
  car:[.5,.38,-1.2,17.2,.683,.108],
  ball:[.49,.316,.15,6.9,.907,.103]
};
export const duration=6;
function actor(id){
  return {id,time:0,rate:1,size:1,muted:false,offset:0,up:0,hop:null,greet:null,loop:null};
}
export function scene(){
  const cast=Object.fromEntries(subjects.map(id=>[id,actor(id)]));
  return {cast,world:actor('world'),target:'skater',channel:0,tape:null,rec:null};
}
export const selected=s=>s.target==='world'?s.world:s.cast[s.target];
const members=s=>s.target==='world'?Object.values(s.cast):[selected(s)];
const all=s=>s.target==='world'?[s.world,...members(s)]:members(s);
function mirror(t){return 1-Math.abs(1-mod(t,2))}
function route(a){
  const [cx,sweep,start,period]=tracks[a.id],p=start+tau*a.time/period;
  return {x:cx+sweep*Math.sin(p),dir:Math.cos(p)>=0?1:-1};
}
function sample(a){
  const {frames,span,at}=a.loop;
  // Play back at recorded speed, including the original pauses.
  const cursor=mod(a.time-at,span);
  const t=span-cursor<1e-9?0:cursor;
  let lo=0,hi=frames.length-1;
  while(hi-lo>1){
    const m=(lo+hi)>>1;
    if(t>=frames[m].t)lo=m;else hi=m;
  }
  const from=frames[lo],to=frames[hi];
  const u=cap((t-from.t)/(to.t-from.t||1),0,1);
  const mix=k=>from[k]+(to[k]-from[k])*u;
  return {x:mix('x'),y:mix('y'),air:mix('air'),dir:from.dir,
    motionTime:mix('motionTime'),greeting:mix('greeting'),jumpFacing:from.jumpFacing,
    jumpTime:from.jumpTime===null||to.jumpTime===null?from.jumpTime:mix('jumpTime')};
}
export function pose(a){
  if(a.loop)return sample(a);
  const {x,dir}=route(a);
  const u=(x+a.offset-.075)/.85;
  const jumpTime=a.hop?(a.time-a.hop.at)*a.hop.dir:null;
  const phase=cap((jumpTime??0)/1.58,0,1);
  const since=a.greet?(a.time-a.greet.at)*a.greet.dir:-1;
  const arc=4*phase*(1-phase);
  const bounce=a.id==='ball'?.394*4*mod(a.time/2.34+.29,1)*(1-mod(a.time/2.34+.29,1)):0;
  const air=bounce+arc*(a.id==='ball'?.175:.28)+a.up;
  const base=tracks[a.id][4];
  const y=cap(base-air,.15,.952);
  return {x:.075+.85*mirror(u),y,dir:dir*(mod(u,2)>1?-1:1),air:base-y,motionTime:a.time,
    greeting:since<0?0:Math.max(0,1-since/1.6),jumpTime,jumpFacing:a.hop?.facing??null};
}
export function rate(s,command){
  const r=transport(selected(s).rate,command);
  for(const a of all(s))a.rate=r;
}
export function transport(current,command){
  return command==='back'?(current===-1?-2:current===-2?-4:-1):
    command==='fast'?(current===2?4:2):command==='slow'?.25:
    command==='pause'?0:1;
}
// A drag on the display jogs time in 1/30 s increments. Always use the
// clocks captured on contact so reversing the drag undoes every step.
export function jogWheel(s){
  const clocks=all(s).map(a=>[a,a.time]);
  return seconds=>{
    const offset=Math.round(seconds*30)/30;
    for(const [subject,time] of clocks){
      subject.rate=0;
      subject.time=time+offset;
    }
    return offset;
  };
}
export function size(s,d){
  for(const a of all(s))a.size=cap(Math.round((a.size+d*.25)*100)/100,.25,3);
}
export function mute(s){
  const value=!selected(s).muted;
  for(const a of all(s))a.muted=value;
}
// Take over from a tape without jumping back to the starting line.
function anchor(a,x,y){
  a.loop=null;
  a.offset=x-route(a).x;
  a.up=0;
  a.up=pose(a).y-y;
}
export function place(a,x,y){
  a.hop=null;
  anchor(a,cap(x,.075,.925),cap(y,.15,.952));
  a.rate=0;
}
export function nudge(s,dx,dy){
  for(const a of members(s)){
    const p=pose(a);place(a,p.x+dx,p.y+dy);
  }
}
export function wave(a){
  if(a.loop){const p=pose(a);anchor(a,p.x,p.y)}
  a.hop=null;
  if(!a.rate)a.rate=1;
  a.greet={at:a.time,dir:Math.sign(a.rate)};
}
export function jump(s){
  for(const a of members(s)){
    if(a.loop){const p=pose(a);anchor(a,p.x,p.y)}
    if(!a.rate)a.rate=1;
    a.hop={at:a.time,dir:Math.sign(a.rate),facing:pose(a).dir};
  }
}
export function tune(s,n){s.channel=mod(n,channels.length)}
export function reset(s){
  if(s.target==='world'){
    // Keep the take, channel and collected stars through a scene reset.
    s.world=actor('world');s.cast=scene().cast;
  }else s.cast[s.target]=actor(s.target);
}
function frame(s){
  const r=s.rec;
  for(const [id,frames] of Object.entries(r.paths)){
    const last=frames.at(-1);
    if(last?.t===r.elapsed)frames.pop();
    frames.push({t:r.elapsed,...pose(s.cast[id])});
  }
}
export function record(s){
  if(s.rec)return finish(s);
  s.rec={source:s.target,elapsed:0,paths:Object.fromEntries(members(s).map(a=>[a.id,[]]))};
  frame(s);
  return 'record';
}
function finish(s){
  frame(s);
  const r=s.rec;
  s.rec=null;
  if(r.elapsed+1e-9<.1)return 'short';
  s.tape=r;
  return 'saved';
}
// One solo recording can be pasted on any other subject. A whole-scene
// take uses each subject's own path when played back.
export function copy(s){
  if(s.rec)finish(s);
  if(!s.tape)return false;
  const tape=s.tape;
  for(const a of members(s)){
    const frames=tape.paths[tape.source==='world'?a.id:tape.source];
    a.loop={frames,at:a.time,span:tape.elapsed,source:tape.source};
    a.rate=1;
  }
  return true;
}
function advance(s,dt){
  s.world.time+=dt*s.world.rate;
  for(const a of Object.values(s.cast))a.time+=dt*a.rate;
}
export function tick(s,dt){
  if(!s.rec)return advance(s,dt);
  const r=s.rec,left=duration-r.elapsed;
  if(dt>=left-1e-9){
    advance(s,left);
    r.elapsed=duration;
    const result=finish(s);
    if(dt>left)advance(s,dt-left);
    return result;
  }
  advance(s,dt);
  r.elapsed+=dt;
  if(r.elapsed-Object.values(r.paths)[0].at(-1).t>=1/40)frame(s);
}
