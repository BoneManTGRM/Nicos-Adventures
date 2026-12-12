import {trailSolids,forest} from './highlands.js';
export const start = {x:0, z:21};
export const limits={left:-53,right:53,top:-145,bottom:56};
export const bridges=[-30,0,30];
export const landmarks=[
  {x:0,z:-30,en:'Bandstand',es:'Kiosco',site:{x:0,z:-38,r:4.54,h:8}},
  {x:-41,z:2,en:'Paper mill',es:'Fábrica de papel',site:{x:-41,z:-6,a:0,w:7,d:4.5,h:14}},
  {x:41,z:3,en:'Waterfall',es:'Cascada',site:{x:41,z:-6,a:0,w:8,d:6,h:12}},
  {x:0,z:46,en:'Lucha ring',es:'Cuadrilátero',site:{x:0,z:46}}
];
// Road centerlines also drive the overview map.
export const roads=[
  [[0,-42],[0,-48]],
  [[-49,6],[46,6]], [[-47,29],[47,29]],
  [[-30,44],[-30,-29],[30,-29],[30,44]],
  [[-45,44],[45,44]], [[0,29],[0,53]], [[0,-30],[0,-18]],
  [[-41,7],[-41,1]],[[41,7],[41,1]],
  [[-30,-16],[-14,-16],[-14,-9]],[[30,-8],[24,-8],[15,-6]],
  [[-15,-29],[-15,-42],[16,-42],[16,-29]],
  [[-48,6],[-48,12],[-30,12]],[[48,5],[48,12],[30,12]],
  [[-30,37],[-44,37],[-44,44]],[[30,37],[44,37],[44,44]]
];
export const flowers = [
  {x:-1.23,z:11.7,en:'Bridge',es:'Puente'},
  {x:-15,z:5,en:'Market',es:'Mercado'},
  {x:-7,z:-10,en:'Chapel',es:'Capilla'},
  {x:6,z:-19,en:'Lookout',es:'Mirador'},
  {x:15,z:-6,en:'Garden',es:'Jardín'}
];
export const fountain={x:2.6,z:-1.5};
export const stalls=[[-17,2,0],[-12.6,2,0],[-19.2,6.4,Math.PI/2]];
export const houses=[
  [-9,9,0xffab43,.32], [9.7,7.7,0x3cc9c3,-.44],
  [-18,11,0xea6176,0], [18.5,10.7,0xffcf58,0],
  [-21,-5,0x25beb5,Math.PI/2],[-20,-14,0xffc050,Math.PI/2],
  [21,0,0xfc7a54,-Math.PI/2],[21,-12,0xef6198,-Math.PI/2],
  [11,-14.5,0xffab45,0],[14,-23,0x20c2bc,0],
  [-10,32,0x30b9c4,Math.PI],[9,32,0xffb846,Math.PI]
];
export const church={x:-2.65,z:-16.5};
export const trees=[[-5.35,13.4,1.13],[5.3,13.4,1.06],[11.8,12.9,.62],[-10,4,.84],
  [-9.8,-3,.8],[7.7,-4.8,.91],[13,-7.5,1.22],[-15,-9,.8],
  [16.4,4,.86],[16,-17,.95],[-15,14,.87],[-16,-18,.9],[-2,-22,.86],
  [-5.7,27.6,.92],[6.4,27.7,1],[13,-1,.8],[6,-10,.87],[-16,-2,.81]];
// The outer streets leave the historic center and bridge approach intact.
const colors=[0xf09364,0x4abab7,0xe96c87,0xffbc4b,0x86b950,0xbe79bd];
export const pines=[];
for (const dir of [-1,1]){
  const side=(x,z,c,a=0)=>houses.push([dir*x,z,colors[c],a]);
  side(38,-19,3);side(47,-20,1);side(21,-36,2);side(37,-35,5);
  side(23,35,0,Math.PI);side(13,35,3,Math.PI);side(37,51,2,Math.PI);
  side(23,51,4,Math.PI);side(13,51,1,Math.PI);
  side(39,33,1,Math.PI);side(42,11,0,Math.PI);
  trees.push([dir*7,-35,.87],[dir*11,-40,1.02],[dir*24,-28,.83],
    [dir*34,10,.82],[dir*25,1,.82],[dir*34,33,.85],
    [dir*6.5,38,.95],[dir*7.9,50,1.06],[dir*27,42,.74],
    [dir*47,40,.82],[dir*36,40,.92]);
  for(const [x,z,k] of [[4,-45,1.06],[18,-46,1.25],[27,-42,.84],[33,-44,1.15],[39,-43,1.36],
    [43,-45,.9],[46,-40,1.05],[49,-33,.95],[44,-34,.88],[36,-26,1.1],[49,-26,1.32],
    [51,-13,1],[51,-3,1.21],[33,-14,1],[27,-19,1.16],[25,-12,.75],
    [49,32,1.08],[50,49,.91],[46,51,1.15],[34,55,1.15],[20,55,.96],[5,55,1.12]]){
    pines.push([dir*x,z,k]);
  }
}
export const ringHeight=(x,z)=>Math.abs(x)<=4.36&&Math.abs(z-46)<=4.36?.32:0;
export const bridgeY=z=>Math.abs(z-20.5)<5.5?.52*Math.cos((z-20.5)*Math.PI/11):0;

// Keep the camera and walking rules aligned with the architectural footprints.
export const blocks = [
  ...trailSolids,...forest,
  ...landmarks.slice(0,3).map(place=>place.site),
  ...[-1,1].flatMap(s=>[
    {x:s*4,z:46,a:0,w:.12,d:4.1,h:2},
    ...[42,50].map(z=>({x:2.83*s,z,a:0,w:1.21,d:.13,h:2}))
  ]),
  ...pines.map(([x,z,s])=>({x,z,r:.31*s,h:7,tree:true})),
  ...houses.map(([x,z,,a])=>({x,z,a,w:3.96,d:3.34,h:8})),
  ...stalls.map(([x,z,a])=>({x,z,a,w:1.95,d:1.15,h:3})),
  {...church,a:0,w:7.25,d:4.55,h:11},
  {...fountain,r:2.15,h:2.8},
  ...trees.map(([x,z,s])=>({x,z,r:.43*s,h:6,tree:true})),
  ...[-1,1].flatMap(s=>[13.7,27.3].map(z=>({x:s*2.8,z,r:.28,h:3})))
];
export function overlaps(x,z,b,r=.36){
  const dx=x-b.x,dz=z-b.z;
  if(b.r) return dx*dx+dz*dz < (b.r+r)**2;
  const c=Math.cos(b.a),s=Math.sin(b.a);
  return Math.abs(c*dx-s*dz)<b.w+r && Math.abs(s*dx+c*dz)<b.d+r;
}
// Index nearby solids once. A long guided walk only tests the current cell.
const cells=new Map();
const bucket=(x,z)=>Math.floor(x/8)+Math.floor(z/8)*32;
for(const block of blocks){
  const r=(block.r||Math.hypot(block.w,block.d))+.4;
  for(let u=Math.floor((block.x-r)/8);u<=Math.floor((block.x+r)/8);u++){
    for(let v=Math.floor((block.z-r)/8);v<=Math.floor((block.z+r)/8);v++){
      const key=u+32*v;
      if(!cells.has(key))cells.set(key,[]);
      cells.get(key).push(block);
    }
  }
}
export function walkable(x,z){
  if(x<limits.left||x>limits.right||z<limits.top||z>limits.bottom)return false;
  if(z>14.8&&z<26.2&&!bridges.some(b=>Math.abs(x-b)<=1.49))return false;
  return !cells.get(bucket(x,z))?.some(b=>overlaps(x,z,b));
}

export const churchDoor={x:church.x-1.926,z:church.z+5};
export const pewRows=[-6.7,-5.05,-3.4,-1.75,1.75,3.4,5.05,6.7];
export function nearDoor(p){
  return Math.abs(p.x-churchDoor.x)<3.55&&p.z>=churchDoor.z-.25&&p.z<churchDoor.z+6.6;
}
export function insideNave(x,z){
  const a=Math.abs(x);
  if(a>5.7||z< -9.36||z>12.3)return false;
  if(a>1.06&&a<5.08&&pewRows.some(row=>Math.abs(z-row)<.73))return false;
  return ![-8.54,9.6].some(v=>Math.hypot(a-4.45,z-v)<.88);
}
