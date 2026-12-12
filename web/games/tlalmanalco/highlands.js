// North is negative Z. The three clearings are level, with sloping paths between them.
export const trailhead={x:0,z:-55,en:'Trailhead',es:'Inicio de la ruta'};
export const stops=[
  {x:-29,z:-76,en:'Lake',es:'Lago',animal:'monarch',names:['Monarch butterfly','Mariposa monarca'],target:{x:-30.46,z:-78.15}},
  {x:31,z:-81,en:'Cabin',es:'Cabaña',animal:'rabbit',names:['Volcano rabbit','Teporingo'],target:{x:32.64,z:-82.9}},
  {x:0,z:-132,en:'Sky deck',es:'Mirador',animal:'hummingbird',names:['Hummingbird','Colibrí'],target:{x:-1.55,z:-134.35}}
];
export const trails=[
  [[0,-47],[0,-55],[-6,-60],[-18,-63],[-26,-69],[-29,-76]],
  [[0,-55],[12,-57],[23,-65],[31,-69],[31,-81]],
  [[-29,-76],[-21,-74],[-10,-76],[0,-81],[11,-84],[20,-81],[31,-81]],
  [[0,-81],[5,-93],[-10,-106],[-12,-111],[6,-118],[9,-123],[0,-128],[0,-132]],
  [[31,-81],[20,-88],[20,-97],[11,-105],[-10,-106]],
  [[-29,-76],[-45,-83],[-46,-95],[-37,-105],[-22,-109],[-10,-106]],
  [[31,-81],[45,-86],[45,-100],[32,-111],[14,-117],[6,-118]],
  [[-12,-111],[-29,-117],[-33,-127],[-23,-133],[-11,-131],[0,-128]],
  [[9,-123],[21,-127],[28,-136],[42,-130],[45,-119],[32,-111]]
];
const smooth=t=>t*t*(3-2*t);
export function altitude(z){
  if(z>=-48)return 0;
  if(z>-73)return 5*smooth((-z-48)/25);
  if(z>=-104)return 5;
  if(z>-126)return 5+8*smooth((-z-104)/22);
  return 13;
}
export function groundLevel(x,z){
  return altitude(z)+(x*x+(z+132)**2<=25?.18:0);
}
export const trailSolids=[
 {x:-29,z:-91,r:12.25,h:8},{x:31,z:-91,w:5.8,d:4.3,a:0,h:9},
 {x:2.53,z:-134.05,r:.45,h:2},{x:3.48,z:-133.18,r:.69,h:2},
 ...Array.from({length:13},(_,k)=>{
    const a=(k-6)*Math.PI/8;
    return {x:4.72*Math.sin(a),z:-132-4.72*Math.cos(a),r:.27,h:1.4};
 }),
 ...Array.from({length:12},(_,k)=>{
    const a=(k-5.5)*Math.PI/8;
    return {x:4.63*Math.sin(a),z:-132-4.63*Math.cos(a),a:-a,w:.94,d:.09,h:1.15};
 })
];
const sq=x=>x*x;
function distanceToTrail(x,z){
  let d=Infinity;
  for(const path of trails)for(let i=1;i<path.length;i++){
    const [u,v]=path[i-1],[s,t]=path[i],dx=s-u,dz=t-v;
    const a=Math.max(0,Math.min(1,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz)));
    d=Math.min(d,sq(x-u-a*dx)+sq(z-v-a*dz));
  }
  return Math.sqrt(d);
}
export const forest=[];
let seed=8484;
const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
for(let n=0;n<440;n++){
  const x=rnd()*103-51.5,z=-50-rnd()*94;
  if((z< -123&&Math.abs(x)<14)||distanceToTrail(x,z)<3.2||
     Math.hypot(x+29,z+91)<14||Math.hypot(x-31,z+91)<9||
     forest.some(t=>sq(x-t.x)+sq(z-t.z)<12))continue;
  const scale=(.54+rnd()*.88)*(z< -116?.77:1);
  forest.push({x,z,scale,r:.24*scale,h:8*scale,tree:true});
}
