import {stops,trailhead} from './highlands.js';
import {start,flowers,walkable,insideNave,churchDoor,landmarks} from './layout.js';

const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const turn=(from,to,k)=>from+Math.atan2(Math.sin(to-from),Math.cos(to-from))*k;
export const all=(1<<flowers.length)-1;
export function newPlayer(){
  return {...start,yaw:0,pitch:0,angle:0,jump:0,vy:0,speed:0,pose:0,win:false,inside:false,firstPerson:false,collected:0,stamps:0,sightings:0,companion:true,route:[],minutes:480};
}
// Change locations without carrying a jump, camera mode or auto-walk across the transition.
export function relocate(p,arrival={}){
  const {collected,stamps,sightings,companion,minutes}=p;
  Object.assign(p,newPlayer(),{collected,stamps,sightings,companion,minutes},arrival);
}
export function visitChurch(p,inside){
  relocate(p,{inside,x:inside?0:churchDoor.x,z:inside?8.55:-5.7,angle:Math.PI});
}
export function travelTo(p,place){
  const i=landmarks.indexOf(place);
  if(i<0)return;
  relocate(p,{x:place.x,z:place.z,stamps:p.stamps|(1<<i),angle:i===3?0:Math.PI});
}
export function visitTrail(p,place){
  if(place!==trailhead&&!stops.includes(place))return;
  relocate(p,{x:place.x,z:place.z,angle:Math.PI});
}
export function nearbyAnimal(p){
  if(p.inside||p.z> -72)return -1;
  return stops.findIndex(({target},i)=>!(p.sightings&(1<<i))&&dist(p,target)<5);
}
export function observe(p){
  const i=nearbyAnimal(p);
  if(i>=0){
    p.sightings|=1<<i;
    if(p.sightings===7)p.companion=true;
  }
  return i;
}
export function restore(data) {
  const p=newPlayer();
  if(!data||!Number.isInteger(data.collected)||data.collected<0||data.collected>all)return p;
  p.collected=data.collected;
  if(Number.isInteger(data.stamps)&&data.stamps>=0&&data.stamps<16)p.stamps=data.stamps;
  if(Number.isInteger(data.sightings)&&data.sightings>=0&&data.sightings<=7)p.sightings=data.sightings;
  if(data.companion===false&&p.sightings===7)p.companion=false;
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
// A* discovers nearby half-metre cells on demand. The key stride exceeds
// the whole map width, so an eastward step cannot wrap into another row.
const key=(x,z)=>Math.round(x*2)+Math.round(z*2)*256;
export function findRoute(from,to){
  if(!walkable(from.x,from.z)||!walkable(to.x,to.z))return [];
  if(clear(from,to))return [to];
  const heap=[],best=new Map();
  function push(node){
    best.set(node.key,node);
    let i=heap.length;
    while(i&&heap[(i-1)>>1].score>node.score){
      heap[i]=heap[(i-1)>>1];i=(i-1)>>1;
    }
    heap[i]=node;
  }
  function pop(){
    const first=heap[0],last=heap.pop();
    if(heap.length){
      let i=0;
      while(2*i+1<heap.length){
        let j=i*2+1;
        if(j+1<heap.length&&heap[j+1].score<heap[j].score)j++;
        if(heap[j].score>=last.score)break;
        heap[i]=heap[j];i=j;
      }
      heap[i]=last;
    }
    return first;
  }
  function expand(at,parent,cost){
    const k=key(at.x,at.z);
    if((best.get(k)?.cost??Infinity)<=cost||!walkable(at.x,at.z)||!clear(parent??from,at))return;
    push({...at,key:k,parent,cost,score:cost+dist(at,to)});
  }
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    const a={x:(Math.round(from.x*2)+i)/2,z:(Math.round(from.z*2)+j)/2};
    expand(a,null,dist(a,from));
  }
  while(heap.length){
    const at=pop();
    if(best.get(at.key)!==at)continue;
    if(dist(at,to)<.8&&clear(at,to)){
      const path=[to],route=[];
      for(let v=at;v;v=v.parent)path.push({x:v.x,z:v.z});
      let anchor=from;
      for(let j=path.length-2;j>=0;j--){
        if(!clear(anchor,path[j])){anchor=path[j+1];route.push(anchor)}
      }
      route.push(to);return route;
    }
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)if(i||j){
      expand({x:at.x+.5*i,z:at.z+.5*j},at,at.cost+((i&&j)?Math.SQRT1_2:.5));
    }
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
    if(p.route.length&&!input.reduced){
      const destination=p.route.at(-1);
      const arriving=(stops.includes(destination)||destination.faceNorth)&&dist(p,destination)<4.7;
      p.yaw=turn(p.yaw,arriving?0:target+Math.PI,1-Math.exp(-4*dt));
    }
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
