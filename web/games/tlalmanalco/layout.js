export const start = {x:0, z:21};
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
export const bridgeY=z=>Math.abs(z-20.5)<5.5?.52*Math.cos((z-20.5)*Math.PI/11):0;

// Keep the camera and walking rules aligned with the architectural footprints.
export const blocks = [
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
export function walkable(x,z) {
  if (Math.abs(x)>22 || z< -22 || z>32.8 || (z>14.8 && z<26.2 && Math.abs(x)>1.49)) return false;
  return !blocks.some(b=>overlaps(x,z,b));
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
