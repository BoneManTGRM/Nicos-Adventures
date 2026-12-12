import * as T from 'three';
import {box, drum, paint, place} from './static.js';

const pi=Math.PI, tau=2*pi;
const wood=0x581f22, bole=0x9f4a19, antique=0xc67b22, gold=0xffbb3a, leaf=0xffdf75, ivory=0xfff2c1;
const ruby=0x9f203e, blue=0x143061, jade=0x137769, wine=0x591430, hair=0x422229, skin=0xe79961;
const gem=new T.OctahedronGeometry(), sphere=new T.IcosahedronGeometry(), head=new T.DodecahedronGeometry();

function ornament(g,c,x,y,z,w,h,d,a=0,geo=sphere){
  const o=place(g,new T.Mesh(geo,paint(c)),x,y,z);
  o.scale.set(w,h,d);o.rotation.z=a;
  return o;
}
function disc(g,c,x,y,z,r,d,n=24){
  return drum(g,c,x,y,z,r,r,d,n).rotateX(pi/2);
}
function rosette(g,x,y,z,r,c){
  for(let i=0;i<8;i++){
    const a=i*pi/4;
    ornament(g,i%2?gold:leaf,x+.58*r*Math.sin(a),y+.58*r*Math.cos(a),z,.25*r,.5*r,.23*r,-a,gem);
  }
  ornament(g,c,x,y,z+.035,r*.36,r*.36,r*.32);
}

// A round-topped carved panel with a raised border and a darker recess.
function niche(g,x,y,z,w,h,c){
  for(const [i,color] of [bole,gold,antique,leaf,c].entries()){
    const r=w/2-i*.04, b=y+i*.034, t=y+h-w/2, front=z+i*.026;
    box(g,color,x,(t+b)/2,front,2*r,t-b,.035);
    disc(g,color,x,t,front,r,.035,24);
  }
}

// The flutes turn with the shaft. Each quarter ridge catches a different highlight.
function twistedShaft(){
  const points=[],indices=[];
  const n=16,rows=20;
  for(let j=0;j<=rows;j++)for(let i=0;i<n;i++){
    const a=tau*(i/n+.85*j/rows);
    const r=(.187+.031*Math.cos(4*tau*i/n))*(1+.12*Math.sin(pi*j/rows));
    points.push(r*Math.cos(a),j/rows,r*Math.sin(a));
    if(j===rows)continue;
    const k=j*n+i,l=j*n+(i+1)%n;
    indices.push(k,k+n,l,l,k+n,l+n);
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}
function column(g,shaft,x,y,h){
  const z=.616;
  const twist=place(g,new T.Mesh(shaft,paint(gold)),x,y+.225,z);
  twist.scale.y=h-.525;
  box(g,antique,x,y+.07,z,.524,.14,.514);
  box(g,leaf,x,y+h-.043,z,.625,.086,.627);
  for(const [offset,r1,r2,d,c] of [
    [.15,.204,.275,.078,gold],[.216,.249,.238,.063,leaf],
    [h-.31,.238,.214,.07,leaf],[h-.206,.309,.191,.174,antique],
    [h-.103,.315,.287,.058,gold]
  ])drum(g,c,x,y+offset,z,r1,r2,d,10);
  for(let i=-2;i<=2;i++){
    const a=.633*i;
    ornament(g,leaf,x+.234*Math.sin(a),y+h-.2,z+.242*Math.cos(a),.088,.131,.072,-.256*i,gem);
  }
  for(let j=0;j<3;j++){
    const bend=j===1?-1:1;
    ornament(g,antique,x+bend*.076,y+.51+j*.53,z+.194,.137,.073,.058,.55*bend);
    ornament(g,jade,x+bend*.012,y+.466+j*.53,z+.208,.045,.061,.049);
  }
}

function face(g,x,y,z,beard){
  ornament(g,hair,x,y+.038,z-.032,.221,.235,.19,0,head);
  ornament(g,skin,x,y,z,.189,.218,.179,0,head);
  for(const side of [-1,1]){
    ornament(g,hair,x+.065*side,y+.005,z+.151,.023,.03,.02);
    ornament(g,hair,x+.072*side,y+.057,z+.144,.046,.012,.013,-side*.16);
    ornament(g,hair,x+.142*side,y+.132,z+.068,.084,.077,.078);
  }
  ornament(g,0xc66644,x,y-.043,z+.17,.024,.035,.022);
  if(beard)ornament(g,hair,x,y-.17,z+.085,.155,.137,.1);
  ornament(g,0x9d3532,x,y-.096,z+.164,.045,.016,.015);
}

function saint(parent,x,y,side,level){
  const g=place(parent,new T.Group(),x,y,.58);
  const bishop=side<0 && level===0, veil=side>0 && level===0;
  const mantle=level?(side>0?jade:0xa43832):(bishop?0x782045:0x246caa);
  const tunic=level?(side>0?0xd78029:0x277875):ivory;
  disc(g,gold,0,1.475,-.105,.354,.058);
  disc(g,leaf,0,1.475,-.059,.315,.052);
  disc(g,antique,0,1.475,-.025,.279,.023);
  for(let i=0;i<11;i++){
    const a=(i-5)*.361;
    ornament(g,ivory,.308*Math.sin(a),1.475+.308*Math.cos(a),-.015,.023,.023,.024,0,gem);
  }
  drum(g,antique,0,.054,0,.43,.385,.108,12);
  drum(g,tunic,0,.665,0,.188,.349,1.124,12);
  drum(g,gold,0,.157,0,.355,.362,.054,12);
  for(let i=-2;i<=2;i++){
    ornament(g,i%2?tunic:leaf,i*.066,.61,.25-.016*i*i,.049,.439,.048,-i*.04,gem);
  }
  drum(g,gold,0,.88,0,.244,.256,.067,12);
  for(const s of [-1,1]){
    ornament(g,mantle,s*.248,.682,.032,.166,.634,.221,.118*s,head);
    ornament(g,gold,s*.197,.67,.221,.031,.569,.038,.118*s);
    ornament(g,mantle,s*.305,1.033,.153,.146,.297,.14,.205*s);
    ornament(g,mantle,s*.206,.998,.323,.126,.223,.115,-.973*s);
    ornament(g,gold,s*.104,1.067,.36,.12,.042,.112,-.78*s);
    ornament(g,skin,s*.067,1.145,.389,.071,.138,.078,.29*s);
  }
  ornament(g,mantle,0,1.196,0,.355,.136,.231);
  rosette(g,0,1.217,.231,.079,ruby);
  if(veil)ornament(g,mantle,0,1.417,.009,.285,.356,.228,0,head);
  face(g,0,1.466,.151,!veil && side<0);
  if(bishop){
    ornament(g,leaf,0,1.744,.233,.244,.251,.148,0,gem);
    box(g,gold,0,1.697,.352,.046,.217,.032);
    box(g,gold,0,1.71,.357,.162,.041,.029);
    drum(g,gold,-.448,.838,.219,.024,.024,1.445,8);
    disc(g,gold,-.36,1.551,.22,.121,.06,14);
    disc(g,blue,-.36,1.551,.262,.066,.035,14);
  }else if(veil){
    for(let i=-2;i<=2;i++)ornament(g,gold,.075*i,1.681-.009*i*i,.236,.055,.088,.054,-i*.315,gem);
  }else{
    box(g,wood,.303,.903,.425,.29,.323,.074).rotation.z=.18;
    box(g,leaf,.303,.903,.469,.224,.254,.037).rotation.z=.18;
    box(g,ruby,.303,.903,.501,.188,.215,.033).rotation.z=.18;
    rosette(g,.303,.903,.53,.061,leaf);
  }
}

function cherub(parent,x,y,z,size){
  const g=place(parent,new T.Group(),x,y,z,size);
  for(const side of [-1,1]){
    ornament(g,gold,.253*side,-.079,-.04,.159,.151,.102,.27*side);
    for(let i=0;i<5;i++){
      const a=side*(1.007+i*.207);
      ornament(g,i%2?ivory:leaf,(.49-i*.044)*side,.114-i*.087,.015,.084,.34-i*.041,.072,-a);
    }
  }
  face(g,0,0,.026,false);
  for(let i=-2;i<=2;i++)ornament(g,antique,i*.092,.181-i*i*.016,.135,.089,.097,.095);
}

function glory(g){
  const y=4.31;
  for(let i=0;i<40;i++){
    const a=tau*i/40;
    ornament(g,i%2?gold:leaf,.895*Math.sin(a),y+.895*Math.cos(a),.495,
      .079,i%2?.308:.534,.079,-a,gem);
  }
  for(const [z,r,c] of [[.532,.893,antique],[.571,.844,leaf],[.611,.788,gold],[.659,.703,ruby]]){
    disc(g,c,0,y,z,r,.057,40);
  }
  for(let i=0;i<28;i++){
    const a=tau*i/28;
    ornament(g,ivory,.768*Math.sin(a),y+.768*Math.cos(a),.665,.039,.04,.04);
  }
  const tips=[[0,5.998],[0,1.743],[-1.111,y],[1.111,y]];
  for(const [i,c] of [wood,gold,leaf,ruby].entries()){
    const z=.718+i*.055, w=.344-i*.085;
    box(g,c,0,3.871,z,w,4.214,.07);
    box(g,c,0,y,z+.007,2.246,w,.07);
  }
  for(const [x,yy] of tips){
    for(let i=0;i<4;i++){
      const a=i*pi/2;
      ornament(g,gold,x+.124*Math.sin(a),yy+.124*Math.cos(a),.925,.11,.128,.065,-a);
    }
    rosette(g,x,yy,.99,.144,jade);
  }
  rosette(g,0,y,.96,.32,blue);
  for(const s of [-1,1]){
    cherub(g,.865*s,2.638,.579,.741);
    for(let i=0;i<5;i++){
      const f=i*pi/9;
      ornament(g,leaf,s*(.57+.747*Math.sin(f)),1.331+.583*(1-Math.cos(f)),.482,.086,.304,.068,s*(.817-f),gem);
    }
    rosette(g,s*.851,1.853,.582,.235,ruby);
  }
}

export function retablo(){
  const g=new T.Group();
  const shaft=twistedShaft();
  box(g,wood,0,3.093,.116,8.91,6.186,.232);
  // Predella and layered cornices.
  for(const [y,h,w,d,c] of [
    [.105,.21,9.166,.868,antique],[.248,.078,9.032,.787,leaf],
    [.631,.687,8.919,.512,wine],[1.015,.13,9.049,.801,gold],
    [1.103,.052,9.153,.922,leaf],[6.126,.16,9.034,.805,antique],
    [6.255,.103,9.16,.913,leaf],[6.343,.079,8.982,.824,gold]
  ])box(g,c,0,y,d/2,w,h,d);

  for(let i=-4;i<=4;i++){
    const x=i*.987;
    box(g,gold,x,.625,.562,.916,.56,.113);
    box(g,antique,x,.625,.626,.829,.474,.069);
    box(g,i%2?wine:blue,x,.625,.671,.774,.39,.051);
    rosette(g,x,.625,.732,.208,i%2?jade:ruby);
    for(const s of [-1,1])ornament(g,leaf,x+s*.263,.625,.743,.086,.057,.054,0,gem);
  }
  niche(g,0,1.115,.279,3.408,5.212,blue);
  for(const side of [-1,1]){
    const x=side*2.964;
    for(let level=0;level<2;level++){
      const y=1.127+2.512*level;
      niche(g,x,y,.272,1.988,2.353,level?wine:blue);
      saint(g,x,y+.141,side,level);
      for(const px of [side*1.769,side*4.157])column(g,shaft,px,y,2.287);
      for(const s of [-1,1]){
        rosette(g,x+.727*s,y+2.132,.477,.176,ruby);
        for(let i=0;i<3;i++)ornament(g,gold,x+s*.722,y+.49+i*.293,.455,.056,.101,.051,0,gem);
      }
    }
    for(const [y,h,w,d,c] of [[3.457,.117,3.016,.884,antique],[3.552,.084,3.064,.954,leaf],[3.621,.062,2.942,.78,gold]]){
      box(g,c,x,y,d/2,w,h,d);
    }
    // Carved side crests and urns taper towards the vault.
    for(const px of [1.758,4.083]){
      drum(g,antique,side*px,6.478,.464,.14,.236,.194,10);
      ornament(g,gold,side*px,6.605,.464,.182,.169,.182);
      ornament(g,leaf,side*px,6.818,.464,.099,.147,.1,0,gem);
    }
    cherub(g,x,6.609,.485,.877);
    for(let i=0;i<8;i++){
      const a=i*pi/14;
      ornament(g,i%2?gold:leaf,side*(2.217-1.571*Math.sin(a)),
        6.491+1.427*(1-Math.cos(a)),.399,.148,.47,.138,side*(1.021-a),gem);
    }
  }
  glory(g);

  // Upper cartouche, framed by a fan of chased gold leaves.
  niche(g,0,6.333,.266,2.449,1.795,wine);
  for(let i=-9;i<=9;i++){
    const a=i*pi/18;
    ornament(g,i%2?leaf:gold,1.167*Math.sin(a),6.924+1.152*Math.cos(a),.442,
      .096,i%2?.205:.288,.075,-a,gem);
  }
  for(let i=0;i<16;i++){
    const a=i*pi/8;
    ornament(g,i%2?leaf:gold,.546*Math.sin(a),7.156+.546*Math.cos(a),.584,.068,i%2?.122:.218,.044,-a,gem);
  }
  disc(g,antique,0,7.156,.589,.502,.089);
  disc(g,leaf,0,7.156,.66,.452,.091);
  disc(g,blue,0,7.156,.709,.398,.072);
  cherub(g,0,7.152,.777,1.095);
  rosette(g,0,8.314,.521,.295,ruby);
  return g;
}
