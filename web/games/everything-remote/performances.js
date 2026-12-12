import {cap,duration,transport} from './director.js';

// All positions are signed, fractional frame indices until presentation.
// Frame landmarks were marked against the cropped 24 fps performances.
export const fps=24;
export const films=[
  {id:'pass',station:3,frames:108,move:['Pass','Pase'],name:['Hoops','Básquet'],hit:86,
    marks:[[49,9,'Drag him into a pass. Lift in gold.','Desliza para pasar. Suelta en dorado.'],
      [89,5,'Freeze the catch with both hands.','Congela el balón entre sus manos.']]},
  {id:'toss',station:3,frames:96,move:['Toss','Tiro'],name:['Hoops','Básquet'],hit:65,
    marks:[[48,6,'Hold the ball above his fingertip.','Deja el balón sobre la punta del dedo.'],
      [81,5,'Catch the start of his smile.','Captura su primera sonrisa.']]},
  {id:'flip',station:4,frames:96,move:['Flip','Giro'],name:['Skate park','Pista'],hit:75,
    marks:[[32,6,'Stop his board halfway through the flip.','Detén la tabla a mitad del giro.'],
      [75,4,'Freeze the wheels as they touch down.','Congela las ruedas al tocar el piso.']]},
  {id:'dance',station:5,frames:96,move:['Dance','Baila'],name:['Sunset','Atardecer'],
    marks:[[24,6,'Freeze both arms above her head.','Congela los brazos sobre su cabeza.'],
      [68,5,'Catch her turning back into the light.','Atrapa su giro hacia la luz.']]}
];
export const total=films.length*2;
export const number=r=>films.indexOf(r.film)*2+r.mark;
export const frameOf=r=>cap(Math.round(r.position),0,r.film.frames-1);
export function inZone(r){
  const [at,radius]=r.film.marks[r.mark];
  return Math.abs(frameOf(r)-at)<=radius;
}
export function performanceAt(i,paused=false){
  return {film:films[Math.floor(i/2)],mark:i%2,position:0,rate:paused?0:1,
    once:false,size:1,muted:false,done:false,tape:null,rec:null,loop:null};
}
function wrap(n,length){
  const t=((n%length)+length)%length;
  return length-t<1e-9?0:t;
}
export function hold(r,position){
  r.position=cap(Math.round(position),0,r.film.frames-1);
  r.rate=0;r.loop=null;r.once=false;
}
export function command(r,id){
  if(id==='trigger'||id==='jump'){
    // The remote continues a frozen move. The move chip always restarts it.
    if(id==='jump'||r.rate||frameOf(r)>=r.film.frames-1)r.position=0;
    r.rate=1;r.loop=null;r.once=true;
    return;
  }
  if(id==='left'||id==='right')return hold(r,frameOf(r)+(id==='left'?-1:1));
  if(id==='up'||id==='down')return hold(r,frameOf(r)+(id==='up'?6:-6));
  if(id==='grow'||id==='shrink'){
    r.size=cap(r.size+(id==='grow'?.125:-.125),1,2);
    if(r.loop)r.loop.zoom=r.size;
    return;
  }
  if(id==='mute'){r.muted=!r.muted;return}
  if(id==='reset'){
    const {tape,done}=r;
    Object.assign(r,performanceAt(number(r)),{tape,done});
    return;
  }
  if(id==='record')return capture(r);
  if(id==='copy'){
    if(r.rec)capture(r);
    if(!r.tape)return 'empty';
    r.loop={at:0};r.rate=1;
    replay(r);
    return 'loop';
  }
  r.rate=transport(r.rate,id);r.once=false;
}
function keyframe(r){
  const {elapsed,keys}=r.rec;
  if(keys.at(-1)?.t===elapsed)keys.pop();
  keys.push({t:elapsed,position:r.position,size:r.size});
}
function capture(r){
  if(!r.rec){
    r.rec={keys:[],elapsed:0};keyframe(r);
    return 'record';
  }
  keyframe(r);
  const take=r.rec;r.rec=null;
  if(take.elapsed<.1)return 'short';
  r.loop=null;r.tape=take;
  return 'saved';
}
// Preserve holds, cuts and changes in direction. Recording captures the
// hand's timing and zoom, never a second copy of the source pictures.
function replay(r){
  const {keys,elapsed}=r.tape;
  const time=wrap(r.loop.at,elapsed);
  let lo=0,hi=keys.length;
  while(hi-lo>1){
    const mid=(lo+hi)>>1;
    if(keys[mid].t<=time)lo=mid;else hi=mid;
  }
  r.position=keys[lo].position;r.size=r.loop.zoom??keys[lo].size;
}
export function advance(r,dt){
  let stopped=false;
  if(r.rate){
    if(r.loop){r.loop.at+=dt*r.rate;replay(r)}
    else{
      const next=r.position+dt*r.rate*fps;
      if(r.once&&next>=r.film.frames-1){hold(r,r.film.frames-1);stopped=true}
      else r.position=wrap(next,r.film.frames);
    }
  }
  if(r.rec){
    r.rec.elapsed=Math.min(duration,r.rec.elapsed+dt);
    if(r.rec.elapsed>=duration-1e-8)return capture(r);
    if(r.rec.elapsed-r.rec.keys.at(-1).t>=1/60-1e-8)keyframe(r);
  }
  if(stopped)return 'stopped';
}
