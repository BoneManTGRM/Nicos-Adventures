import * as T from 'three';
import {bake, box, drum, place, stone} from './static.js';

const pine=0xd79451, cedar=0x934a2d, dark=0x5b3028, oak=0xaf6135;
const sky=0x3585aa, blue=0x16567a, red=0xd3432b, ember=0xff7038;
const cream=0xffe4ac, light=0xffc454, iron=0x38404d;
const rocks=[0x7c6661,0x947b6c,0x947165,0xb99d82,0xa88876];
const pi=Math.PI;
const group=(p,x,y,z,angle=0)=>place(p,new T.Group(),x,y,z,1,angle);

function windowPane(g,x,z,yaw=0){
  const w=group(g,x,1.933,z,yaw);
  box(w,dark,0,0,.042,1.36,1.36,.142);
  box(w,light,0,0,.119,1.164,1.16,.061);
  box(w,0xffe999,0,.234,.149,1.121,.615,.037);
  box(w,cedar,0,0,.182,.08,1.296,.058);
  box(w,cedar,0,0,.182,1.281,.081,.058);
  for(const s of [-1,1]){
    box(w,cream,0,.667*s,.129,1.58,.137,.253);
    box(w,blue,s*.846,0,.067,.294,1.22,.126);
    for(const h of [-.397,.397]) box(w,sky,s*.846,h,.147,.302,.083,.07);
  }
}

function shell(g) {
  box(g,0x69544e,0,.473,-.754,7.301,.946,5.398);
  box(g,oak,0,2.104,-.754,7.15,2.507,5.179);
  for(const s of [-1,1]){
    const front=group(g,0,0,-.754+s*2.596,s>0?0:pi);
    const side=group(g,s*3.586,0,-.754,s*pi/2);
    for(const [wall,span,n] of [[front,7.219,10],[side,5.312,8]]){
      for(let row=0;row<3;row++) for(let j=0;j<n;j++){
        const x=span*((j+.5)/n-.5);
        box(wall,rocks[(row*7+j*3+row*j)%5],x,.169+row*.298,.094,span/n-.019,.281,.161);
      }
      box(wall,dark,0,.966,.049,span+.12,.151,.298);
      for(let i=0;i<9;i++){
        box(wall,i%2 ? pine : 0xc57b41,0,1.176+i*.254,.038,span,.241,.129);
      }
      box(wall,dark,0,3.241,.092,span+.26,.171,.224);
    }
    for(const k of [-1,1]){
      box(front,cedar,k*3.52,2.072,.048,.236,2.515,.26);
      windowPane(front,k*2.166,.104);
      windowPane(side,k*1.243,.104);
    }
    box(front,cedar,0,5.652,.014,.363,.269,.128);
    // Cedar gables and a lit diamond-shaped attic window.
    for(let i=0;i<10;i++){
      box(front,i%2?oak:cedar,0,3.443+.23*i,.019,7.304-i*.724,.24,.135);
    }
    for(const k of [-1,1]){
      box(front,dark,k*1.392,4.133,.154,.187,1.687,.179);
      box(front,cream,k*1.843,3.759,.199,.109,1.227,.101).rotateZ(-k*.867);
    }
    box(front,dark,0,4.37,.157,1.089,1.089,.159).rotateZ(pi/4);
    box(front,cream,0,4.37,.237,.956,.956,.109).rotateZ(pi/4);
    box(front,light,0,4.37,.299,.761,.761,.065).rotateZ(pi/4);
    for(const a of [0,pi/2]) box(front,dark,0,4.37,.353,.084,1.051,.08).rotateZ(a);
  }
  // Deep blue standing-seam roof with a red ridge and painted bargeboards.
  const tilt=Math.atan2(2.57,4.037);
  for(const s of [-1,1]){
    const wing=group(g,s*2.0185,4.557,-.754);
    wing.rotation.z=-s*tilt;
    box(wing,blue,0,0,0,4.891,.176,6.28);
    for(let j=-7;j<=7;j++) box(wing,sky,0,.097,.412*j,4.884,.077,.057);
    for(const end of [-1,1]){
      box(wing,red,0,.002,end*3.133,4.944,.302,.166);
      box(wing,cream,0,-.115,end*3.219,4.89,.05,.051);
      for(let k=-3;k<=3;k++) box(wing,cream,k*.601,.029,end*3.221,.116,.116,.043).rotateZ(pi/4);
    }
    box(wing,red,s*2.408,.028,0,.169,.24,6.308);
  }
  drum(g,ember,0,5.891,-.754,.156,.156,6.465,8).rotateX(pi/2);
  const chimney=group(g,2.557,0,-1.407);
  box(chimney,rocks[0],0,4.645,0,.739,1.767,.726);
  for(let i=0;i<5;i++){
    box(chimney,rocks[i],0,4.427+i*.226,0,.783,.204,.787);
  }
  box(chimney,cedar,0,5.511,0,.947,.179,.937);
  box(chimney,iron,0,5.636,0,.634,.091,.604);
}

function porch(g) {
  box(g,dark,0,.278,2.648,6.875,.552,1.657);
  for(let j=0;j<6;j++) box(g,j%2?oak:pine,0,.575,2.107+j*.255,6.94,.092,.244);
  for(let j=0;j<3;j++) {
    box(g,rocks[0],0,.097+.17*j,4.075-j*.277,2.177,.194,.366);
    box(g,rocks[3],0,.191+.17*j,4.075-j*.277,2.24,.073,.38);
  }
  for(const s of [-1,1]) {
    const planter=group(g,s*2.166,1.217,2.313);
    box(planter,red,0,0,0,1.403,.264,.341);
    box(planter,ember,0,.131,0,1.482,.068,.395);
    for(let j=-2;j<=2;j++){
      const x=j*.257;
      stone(planter,j%2 ? 0x64933b : 0x3f7534,x,.231,0,.229,.162,.146);
      stone(planter,j%2 ? 0xff5790 : 0xffb412,x,.337+.064*(j%2),.067,.123,.139,.119);
      box(planter,cream,x,0,.174,.098,.098,.037).rotateZ(pi/4);
    }
    for(const x of [1.169,3.249]){
      box(g,dark,x*s,1.691,3.285,.174,2.273,.191);
      box(g,cedar,x*s,2.553,3.283,.321,.23,.282);
      box(g,rocks[3],x*s,.851,3.285,.286,.494,.289);
      box(g,cream,x*s,1.124,3.285,.34,.104,.327);
    }
    for(const y of [.819,1.549]) box(g,cedar,2.212*s,y,3.293,2.188,.111,.166);
    for(const t of [-1,1]) box(g,pine,2.207*s,1.177,3.295,2.073,.102,.089).rotateZ(t*.356);
    box(g,red,2.209*s,1.176,3.37,.212,.212,.057).rotateZ(pi/4);
    // Lanterns and hanging brackets just inside the posts.
    const x=1.487*s;
    box(g,iron,x,2.576,3.297,.039,.416,.039);
    drum(g,iron,x,2.429,3.297,.054,.176,.151,6);
    drum(g,light,x,2.237,3.297,.143,.119,.243,6);
    drum(g,iron,x,2.082,3.297,.153,.091,.095,6);
  }
  box(g,cedar,0,2.749,3.279,6.926,.199,.229);
  const canopy=group(g,0,3.107,2.697);
  canopy.rotation.x=.282;
  box(canopy,red,0,0,0,7.298,.149,1.936);
  for(let i=-9;i<=9;i++) box(canopy,ember,.391*i,.087,0,.077,.071,1.944);
  box(canopy,blue,0,0,.933,7.341,.229,.111);
  for(let i=-9;i<=9;i++){
    box(canopy,i%2?cream:ember,i*.369,0,1.004,.118,.118,.035).rotateZ(pi/4);
  }
  box(g,dark,0,1.688,1.998,1.487,2.178,.189);
  for(let j=-2;j<=2;j++) box(g,blue,j*.248,1.662,2.102,.233,2.033,.097);
  box(g,red,0,2.719,2.106,1.608,.186,.213);
  box(g,cream,0,2.011,2.14,.641,.641,.081).rotateZ(pi/4);
  box(g,light,0,2.011,2.188,.488,.488,.053).rotateZ(pi/4);
  drum(g,light,.442,1.569,2.23,.087,.087,.143,8).rotateX(pi/2);
}

function trail(g) {
  for(const [x,z,h] of [[-4.591,-2.385,5.318],[4.687,1.099,4.253]]) {
    drum(g,cedar,x,.872,z,.133,.179,1.744,7);
    for(let i=0;i<4;i++) {
      drum(g,[0x25574b,0x267259,0x388557,0x589d57][i],x,h*(.332+i*.154),z,
        0,1.064-.143*i,h*(.365+.014*i),8).rotateY(i*.497);
    }
  }
  // Cut timber in a low, cross-braced rack.
  const rack=group(g,-4.421,.081,1.662,-.219);
  box(rack,dark,0,.068,0,1.756,.136,1.255);
  for(const s of [-1,1]) box(rack,cedar,.824*s,.489,0,.093,.979,.986);
  for(let j=0;j<3;j++)for(let k=0;k<5-j;k++) {
    const x=(k-2+j*.5)*.301,y=.289+j*.263, z=.038*Math.sin(j+3*k);
    drum(rack,k%2?oak:dark,x,y,z,.152,.152,1.134,7).rotateX(pi/2);
    drum(rack,k%2?pine:cream,x,y,z+.581,.119,.119,.042,7).rotateX(pi/2);
  }
  const marker=group(g,4.762,0,3.237,-.339);
  box(marker,cedar,0,.863,0,.163,1.726,.149);
  box(marker,dark,0,1.451,.078,1.306,.819,.146);
  box(marker,blue,0,1.451,.162,1.168,.702,.063);
  for(const k of [-1,1]) box(marker,cream,k*.204,1.464,.222,.094,.652,.056).rotateZ(k*.754);
  box(marker,red,0,1.491,.232,.183,.182,.077).rotateZ(pi/4);
  for(let j=0;j<5;j++) stone(marker,rocks[j],.45*Math.cos(j*1.254),.163,.381*Math.sin(j*1.254),.256,.168,.241);
}

export function cabin() {
  const root=new T.Group(), building=new T.Group();
  shell(building);
  porch(building);
  trail(building);
  bake(building,root,true);
  const wisps=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),
    new T.MeshBasicMaterial({color:0xfff4dc,transparent:true,opacity:.46,depthWrite:false}),5);
  wisps.position.set(2.557,5.676,-1.407);
  // The bounding sphere encloses the full plume, including the sideways drift.
  wisps.boundingSphere=new T.Sphere(new T.Vector3(.218,.62,0),1.107);
  root.add(wisps);
  const tmp=new T.Object3D();
  function animate(t) {
    for(let i=0;i<wisps.count;i++){
      const u=(t*.292+i/wisps.count)%1;
      const r=.226*Math.sin(pi*u)**.64;
      tmp.position.set(.527*u*u+.049*Math.sin(t*1.45+u*7),u*1.233,.061*Math.cos(t+u*5));
      tmp.scale.set(r,r*.819,r*.861);
      tmp.rotation.set(u,t*.327+i,2*u);
      tmp.updateMatrix();
      wisps.setMatrixAt(i,tmp.matrix);
    }
    wisps.instanceMatrix.needsUpdate=true;
  }
  animate(0);
  return {root,animate};
}
