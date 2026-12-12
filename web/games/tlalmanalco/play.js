import {start,flowers,walkable,insideNave,churchDoor,limits,landmarks} from './layout.js';

const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const turn=(from,to,k)=>from+Math.atan2(Math.sin(to-from),Math.cos(to-from))*k;
export const all=(1<<flowers.length)-1;
export function newPlayer(){
  return {...start,yaw:0,pitch:0,angle:0,jump:0,vy:0,speed:0,pose:0,win:false,inside:false,firstPerson:false,collected:0,stamps:0,route:[],minutes:480};
}
export function visitChurch(p,inside){
  Object.assign(p,newPlayer(),{
    collected:p.collected,stamps:p.stamps,minutes:p.minutes,inside,
    x:inside?0:churchDoor.x,z:inside?8.55:-5.7,angle:Math.PI,
  });
}
export function travelTo(p,place){
  const i=landmarks.indexOf(place);
  if(i<0)return;
  Object.assign(p,newPlayer(),{
    x:place.x,z:place.z,collected:p.collected,stamps:p.stamps|(1<<i),minutes:p.minutes,
    angle:i===3?0:Math.PI
  });
}
export function restore(data) {
  const p=newPlayer();
  if(!data||!Number.isInteger(data.collected)||data.collected<0||data.collected>all)return p;
  p.collected=data.collected;
  if(Number.isInteger(data.stamps)&&data.stamps>=0&&data.stamps<16)p.stamps=data.stamps;
  if(data.inside===true)visitChurch(p,true);
  const allowed=p.inside?insideNave:walkable;
  if(Number.isFinite(data.x)&&Number.isFinite(data.z)&&allowed(data.x,data.z)){
    p.x=data.x; p.z=data.z;
    if(Number.isFinite(data.yaw))p.yaw=data.yaw%(2*Math.PI);
    p.angle=p.yaw+(p.inside?Math.PI:0);
  }
  if(data.minutes>=480&&data.minutes<1080&&Number.isFinite(data.minutes))p.minutes=data.minutes;
  return p;
}

// Half-metre navigation cells. Smooth out visible corners only after checking
// each shortcut against the same collision rules as manual movement.
function clear(a,b){
  const n=Math.ceil(dist(a,b)*15);
  for(let i=1;i<=n;i++)if(!walkable(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false;
  return true;
}
let cells;
function grid(){
  if(cells)return cells;
  cells=new Map();
  for(let u=limits.left*2;u<=limits.right*2;u++) for(let v=limits.top*2;v<=limits.bottom*2;v++) {
    if(walkable(u/2,v/2))cells.set(u+v*256,{x:u/2,z:v/2});
  }
  return cells;
}
export function findRoute(from,to){
  if(clear(from,to))return [to];
  const table=grid(),seen=new Map(),q=[];
  const origin=Math.round(from.x*2)+Math.round(from.z*2)*256;
  for(let j=-1;j<=1;j++) for(let i=-1;i<=1;i++){
    const k=origin+j*256+i;
    if(table.has(k)&&clear(from,table.get(k))) {q.push(k);seen.set(k,null)}
  }
  for(let i=0;i<q.length;i++){
    const k=q[i],at=table.get(k);
    if(dist(at,to)<.8&&clear(at,to)){
      const path=[to];
      for(let n=k;n!=null;n=seen.get(n))path.unshift(table.get(n));
      const route=[];
      let a=from;
      for(let j=0;j<path.length;j++){
        if(!clear(a,path[j])){a=path[j-1];route.push({x:a.x,z:a.z})}
      }
      route.push(to);return route;
    }
    if(!at.edges){
      at.edges=[];
      for(const step of [1,-1,256,-256,257,-257,-255,255]){
        const n=k+step,b=table.get(n);
        if(b&&clear(at,b))at.edges.push(n);
      }
    }
    for(const n of at.edges)if(!seen.has(n)){seen.set(n,k);q.push(n)}
  }
  return [];
}
export function step(p,dt,input,onFlower) {
  const {right,forward,pan}=input;
  p.minutes=480+(p.minutes-480+dt*.8)%600;
  const moving=!!(right||forward);
  if(moving||pan)p.route=[];
  p.yaw+=pan*dt*2.35;
  let dx=0,dz=0;
  if(moving){
    const c=Math.cos(p.yaw),s=Math.sin(p.yaw);
    const length=Math.max(1,Math.hypot(right,forward));
    dx=(c*right-s*forward)/length;dz=(-s*right-c*forward)/length;
  }
  if(p.vy||p.jump){
    p.vy-=dt*18;p.jump=Math.max(0,p.jump+p.vy*dt);
    if(!p.jump)p.vy=0;
  }
  const allowed=p.inside?insideNave:walkable;
  const move=dt*(p.inside?3.9:5.65),ox=p.x,oz=p.z;
  if(p.route.length){
    const next=p.route[0],d=dist(next,p);
    const k=d>0?Math.min(1,move/d):1;
    p.x+=(next.x-p.x)*k;p.z+=(next.z-p.z)*k;
    if(d<=move)p.route.shift();
  } else if(moving){
    if(allowed(p.x+dx*move,p.z))p.x+=dx*move;
    if(allowed(p.x,p.z+dz*move))p.z+=dz*move;
  }
  p.speed=move?Math.hypot(p.x-ox,p.z-oz)/move:0;
  p.pose=Math.max(0,p.pose-dt);
  if(p.speed>.001) {
    p.pose=0;
    const target=Math.atan2(p.x-ox,p.z-oz);
    p.angle=turn(p.angle,target,1-Math.exp(-17*dt));
    if(p.route.length&&!input.reduced)p.yaw=turn(p.yaw,target+Math.PI,1-Math.exp(-3*dt));
  }
  if(p.pose>0||p.win)p.angle=turn(p.angle,p.yaw,1-Math.exp(-14*dt));
  if(p.inside)return;
  flowers.forEach((f,i)=>{
    if(!(p.collected&(1<<i))&&dist(f,p)<1.47){
      p.collected|=1<<i;
      if(p.route.at(-1)===f||p.collected===all)p.route=[];
      p.win=p.collected===all;
      onFlower(i);
    }
  });
}
