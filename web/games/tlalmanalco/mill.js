import * as T from 'three';
import {bake, box, drum, paint, place} from './static.js';

const brick=0xb34832, fired=0x893825, stucco=0xffd59d, cream=0xffedc5;
const slate=0x34465a, teal=0x257679, wood=0x78402a, pine=0xcf8242;
const pi=Math.PI;
const group=(g,x,y,z,a=0)=>place(g,new T.Group(),x,y,z,1,a);

function panel(g,color,points,z) {
  const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));
  place(g,new T.Mesh(new T.ShapeGeometry(shape),paint(color)),0,0,z);
}

function arch(parent,x,z,yaw,door=false) {
  const g=group(parent,x,0,z,yaw);
  const r=door ? 1.1 : .77, y=door ? 2.49 : 3.18, base=door ? .093 : 1.12;
  const n=9, curve=[];
  for(let i=0;i<=n;i++) curve.push([r*Math.cos(i*pi/n),y+r*Math.sin(i*pi/n)]);
  panel(g,door ? wood : 0x28546a,[[-r,base],[r,base],...curve],.044);
  for(let i=0;i<n;i++){
    const a=(i+.5)*pi/n;
    box(g,i===4 ? cream : i%2 ? brick : fired,(r+.085)*Math.cos(a),
      y+(r+.085)*Math.sin(a),.086,(r+.083)*pi/n-.008,i===4 ? .371 : .207,.164).rotation.z=a-pi/2;
  }
  for(const s of [-1,1]) {
    box(g,brick,s*(r+.083),(base+y)/2,.066,.19,y-base,.161);
    box(g,cream,s*(r+.096),y,.095,.302,.141,.219);
  }
  box(g,cream,0,base,.077,r*2+.549,.179,.282);
  if(door) {
    for(let j=-3;j<=3;j++) box(g,0xa76137,j*.289,1.289,.082,.263,2.36,.072);
    for(const h of [.46,2.189]) box(g,slate,0,h,.145,2.103,.11,.073);
    box(g,wood,0,1.757,.151,.093,3.456,.067);
    for (const s of [-1,1]) drum(g,0xeead45,s*.22,1.268,.204,.084,.084,.095,8).rotateX(pi/2);
  } else {
    box(g,0x40959d,0,2.572,.069,1.43,1.021,.037);
    for(const h of [2.124,3.154]) box(g,slate,0,h,.105,1.54,.09,.058);
    for(const s of [-1,1]) box(g,slate,s*.273,2.497,.11,.076,2.674,.064);
  }
}

// Stroke letters stay crisp on the original mill nameplate at any resolution.
function nameplate(g) {
  const letters={
    S:'200001212202', A:'02002022 0121', N:'02002220', R:'020020210122',
    F:'020020 0111', E:'20000222 0111', L:'000222'
  };
  box(g,fired,-1.948,4.411,2.665,4.861,.868,.223);
  box(g,teal,-1.948,4.411,2.774,4.708,.724,.089);
  [...'SAN RAFAEL'].forEach((key,j)=>{
    if(key===' ')return;
    for(const stroke of letters[key].split(' ')){
      for(let i=2;i<stroke.length;i+=2){
        const x0=Number(stroke[i-2]),y0=Number(stroke[i-1]),x1=Number(stroke[i]),y1=Number(stroke[i+1]);
        const dx=.141*(x1-x0),dy=.215*(y0-y1);
        box(g,cream,-4.104+j*.449+.141*x0+dx/2,4.622-.215*y0+dy/2,2.835,
          Math.hypot(dx,dy)+.046,.061,.049).rotation.z=Math.atan2(dy,dx);
      }
    }
  });
}

function stack(g) {
  const chimney=group(g,-4.742,0,-2.177);
  drum(chimney,brick,0,9.387,0,.684,1.069,7.904,12);
  for(let i=0;i<6;i++){
    const r=1.052-.057*i;
    drum(chimney,i===5 ? cream : fired,0,6.884+i*1.154,0,r,r,.131,12);
  }
  for(let i=0;i<12;i++){
    const facet=group(chimney,0,0,0,i*pi/6);
    box(facet,cream,0,12.573,.72,.183,.363,.059).rotateZ(pi/4);
    box(facet,fired,0,13.075,.698,.215,.272,.174);
  }
  drum(chimney,fired,0,12.869,0,.822,.822,.158,12);
  drum(chimney,brick,0,13.273,0,.879,.829,.218,12);
  drum(chimney,cream,0,13.445,0,.9,.897,.163,12);
  drum(chimney,0x402f30,0,13.529,0,.637,.637,.021,12);
}

function workshop(g) {
  box(g,stucco,0,2.493,-.661,12.87,4.986,6.442);
  box(g,fired,0,.358,-.661,13.084,.716,6.606);
  box(g,brick,0,.814,-.661,13.175,.208,6.679);
  box(g,brick,0,4.966,-.661,13.264,.318,6.823);
  box(g,cream,0,5.17,-.661,13.377,.106,6.898);
  for(const x of [-6.315,-3.461,-.437,1.705,6.315]){
    box(g,brick,x,2.442,2.569,.31,4.882,.309);
    box(g,fired,x,4.706,2.593,.509,.281,.343);
    box(g,cream,x,4.603,2.619,.552,.129,.393);
  }
  arch(g,-4.894,2.566,0);
  arch(g,-1.946,2.566,0,true);
  arch(g,.631,2.566,0);
  for(const s of [-1,1]){
    for(const z of [-2.207,.878]) arch(g,6.446*s,z,s*pi/2);
    for(const x of [1.657,4.858]) arch(g,x*s,-3.893,pi);
  }
  nameplate(g);
  for(let i=0;i<3;i++){
    const bay=group(g,4.29*(i-1),5.204,-.661);
    const profile=[[-2.145,0],[2.145,0],[2.145,1.432]];
    for(const z of [-3.282,3.282]){
      panel(bay,brick,profile,z);
      box(bay,cream,1.677,.477,z,.42,.417,.056).rotateZ(pi/4);
    }
    box(bay,0x438b96,2.145,.706,0,.115,1.407,6.593);
    for(let k=-4;k<=4;k++) box(bay,slate,2.165,.701,k*.796,.156,1.424,.083);
    box(bay,slate,0,.751,0,4.682,.173,6.863).rotateZ(.322);
    for(let k=-5;k<=5;k++) box(bay,0x657986,0,.834,k*.649,4.637,.082,.063).rotateZ(.322);
  }
  stack(g);
}

function wheelWorks(g,w) {
  const trough=group(g,3.985,0,3.44);
  box(trough,0x806253,0,.181,0,5.496,.362,1.716);
  box(trough,0x37bfc4,0,.475,0,5.324,.279,1.535);
  for(const s of [-1,1]){
    box(trough,0xaa8461,2.693*s,.367,0,.18,.72,1.827);
    box(trough,0xba946e,0,.476,s*.863,5.527,.396,.189);
    box(trough,cream,0,.686,s*.863,5.537,.103,.235);
  }
  for(let i=0;i<11;i++) box(trough,0x97f4e4,-2.357+i*.465,.621,.439*Math.cos(5*i),.279,.02,.067);
  drum(trough,slate,0,2.41,-.187,.193,.193,1.522,10).rotateX(pi/2);
  for(let i=0;i<16;i++){
    const spoke=group(w,0,0,0);
    spoke.rotation.z=i*pi/8;
    box(spoke,pine,0,1.86,0,.129,.385,.917).rotateZ(-.251);
    if(i%2===0)box(spoke,wood,0,.946,0,.189,1.794,.258);
    for(const z of [-.38,.38]){
      box(spoke,wood,0,1.671,z,.695,.217,.166);
      box(spoke,0xe7a45c,0,1.552,z,.644,.08,.159);
    }
    box(spoke,0xe6b75f,0,1.684,.489,.096,.088,.061);
  }
  drum(w,wood,0,0,0,.473,.473,1.003,12).rotateX(pi/2);
  drum(w,pine,0,0,.529,.342,.342,.088,12).rotateX(pi/2);
  drum(w,slate,0,0,.614,.2,.2,.188,8).rotateX(pi/2);
}

export function mill(){
  const root=new T.Group(), fixed=new T.Group(), paddles=new T.Group();
  workshop(fixed);
  wheelWorks(fixed,paddles);
  bake(fixed,root,true);
  const wheel=group(root,3.985,2.41,3.44);
  bake(paddles,wheel,true);
  return {root,animate(t){wheel.rotation.z=t*.454;}};
}
