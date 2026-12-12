import * as T from 'three';
import {box,drum,paint,place} from './static.js';

const pi = Math.PI;
const cedar=0x874328, grain=0x552b29, mahogany=0x692e25, oak=0xcc7941;
const brass=0xeaa442, bronze=0x975227, glint=0xffdd76, iron=0x1d3645;
const turquoise=0x119c93, snow=0xfffaff, ice=0xc4e6ed;
const cubeGem=new T.OctahedronGeometry();

// Flat inlays for the compass and the enamel landscape on the viewpoint sign.
function enamel(g,c,z,points){
  const geo=new T.ShapeGeometry(new T.Shape(points.map(([x,y])=>new T.Vector2(x,y))));
  place(g,new T.Mesh(geo,paint(c)),0,0,z);
}

function deck(g){
  drum(g,grain,0,.081,0,5,4.97,.162,48);
  // The boards follow the circular rim rather than stepping out past the ledge.
  const wood=[0xc37443,0xe49b5c,0xcf8450,0xd88b4b,0xe29a63];
  const surface=place(g,new T.Group(),0,.18,0);
  surface.rotation.x=-pi/2;
  for(let i=-16;i<=16;i++){
    const y=i*.297,a=y-.143,b=y+.143;
    const radius=v=>Math.sqrt(4.94**2-v*v);
    const w=radius(a),u=radius(b);
    enamel(surface,wood[(i+16)%wood.length],0,[[-w,a],[w,a],[u,b],[-u,b]]);
    for(const side of [-1,1]){
      box(surface,grain,side*(Math.min(w,u)-.147),y,.001,.044,.044,.006).rotation.z=pi/4;
    }
  }
  const compass=place(surface,new T.Group(),0,-2.636,.005);
  for(const [r,c,z] of [[.791,grain,0],[.745,brass,.003],[.705,iron,.006]]){
    drum(compass,c,0,0,z,r,r,.009,24).rotation.x=pi/2;
  }
  for(let i=0;i<8;i++){
    const ray=place(compass,new T.Group(),0,0,.014);
    ray.rotation.z=i*pi/4;
    const tip=i%2?.439:.639;
    enamel(ray,i===0?0xff573b:i%2?turquoise:snow,0,[[0,tip],[-.107,.173],[0,.046]]);
    enamel(ray,i===0?0xaf3321:i%2?ice:brass,0,[[0,.046],[.107,.173],[0,tip]]);
  }
  drum(compass,brass,0,0,.023,.131,.131,.016,12).rotation.x=pi/2;
}

function pier(g,i){
  const a=i*pi/8;
  const p=place(g,new T.Group(),4.72*Math.sin(a),0,-4.72*Math.cos(a),1,-a);
  box(p,grain,0,.649,0,.344,.939,.344);
  for(let j=0;j<4;j++){
    box(p,[0x847671,0x9f8a7d,0x806865,0xaa8e7e][(j+6+i)%4],
      0,.304+.214*j,0,.354,.201,.355).rotation.y=.028*(j%2?1:-1);
  }
  box(p,mahogany,0,1.077,0,.399,.093,.399);
  box(p,brass,0,1.138,0,.369,.038,.369);
  box(p,oak,0,1.206,0,.405,.101,.405);
  box(p,snow,0,1.273,0,.421,.047,.421);
  const tile=place(p,new T.Mesh(cubeGem,paint(turquoise)),0,.825,.182);
  tile.scale.set(.111,.128,.029);
}

function railing(g,i){
  const a=(i+.5)*pi/8, r=4.72*Math.cos(pi/16);
  const p=place(g,new T.Group(),r*Math.sin(a),0,-r*Math.cos(a),1,-a);
  box(p,cedar,0,.448,0,1.585,.103,.087);
  box(p,mahogany,0,1.011,0,1.586,.124,.144);
  box(p,oak,0,1.082,0,1.587,.05,.169);
  box(p,snow,.139,1.121,0,1.244,.034,.157);
  for(const s of [-1,1]){
    box(p,cedar,s*.577,.729,0,.067,.536,.087);
    box(p,brass,s*.577,.727,.002,.083,.093,.105);
    for(const t of [-1,1]){
      box(p,cedar,s*.252,.726+t*.123,0,.594,.073,.079).rotation.z=-.472*s*t;
    }
  }
  const carving=place(p,new T.Mesh(cubeGem,paint(turquoise)),0,.727,.005);
  carving.scale.set(.244,.174,.087);
  box(p,glint,0,.727,.078,.094,.094,.035).rotation.z=pi/4;
}

function telescope(g){
  const base=place(g,new T.Group(),2.53,.18,-2.05,1,.176);
  for(const [y,top,bottom,height,c] of [
    [.052,.281,.347,.104,iron],[.13,.154,.273,.086,bronze],
    [.589,.109,.138,.85,turquoise],[.237,.148,.148,.072,brass],
    [1.011,.133,.139,.089,brass],[1.093,.221,.131,.078,iron]
  ])drum(base,c,0,y,0,top,bottom,height,10);
  box(base,iron,0,.77,.112,.267,.329,.149);
  box(base,brass,0,.77,.199,.236,.281,.038);
  box(base,grain,0,.812,.223,.127,.026,.021);
  drum(base,bronze,0,.701,.229,.049,.049,.028,10).rotation.x=pi/2;
  for(const s of [-1,1]){
    box(base,bronze,s*.211,1.237,0,.081,.347,.161);
    drum(base,glint,s*.255,1.367,0,.095,.095,.081,8).rotation.z=pi/2;
  }
  // Narrow eyepiece toward the approaching player. The objective points uphill.
  const tube=place(base,new T.Group(),0,1.369,0);
  tube.rotation.x=.197;
  for(const [z,r1,r2,d,c] of [
    [.49,.096,.093,.103,iron],[.399,.084,.109,.103,brass],
    [.283,.119,.119,.154,turquoise],[.173,.151,.149,.072,glint],
    [-.094,.151,.193,.47,brass],[-.343,.219,.223,.073,bronze],
    [-.452,.235,.241,.159,turquoise],[-.565,.253,.253,.077,glint],
    [-.607,.206,.206,.018,iron],[-.623,.18,.18,.026,0x387794],
    [.544,.065,.065,.014,0x3e7490]
  ])drum(tube,c,0,0,z,r1,r2,d,10).rotation.x=pi/2;
  box(tube,0x95e6ec,.042,.073,-.635,.083,.051,.016).rotation.z=-.49;
}

function plaque(g){
  const p=place(g,new T.Group(),3.48,.18,-1.18,1,-.911);
  for(const s of [-1,1]){
    box(p,grain,s*.391,.375,0,.109,.75,.13);
    box(p,bronze,s*.391,.062,0,.167,.124,.179);
  }
  const sign=place(p,new T.Group(),0,.887,0);
  sign.rotation.x=-.431;
  box(sign,mahogany,0,0,0,1.367,.758,.115);
  box(sign,brass,0,0,.064,1.323,.709,.054);
  box(sign,iron,0,0,.095,1.248,.629,.031);
  drum(sign,glint,.091,.166,.119,.071,.071,.009,14).rotation.x=pi/2;
  // The sleeping silhouette of Iztaccíhuatl and Popocatépetl's summit rim.
  enamel(sign,0x7499c9,.128,[[-.579,-.184],[-.429,.079],[-.33,.029],[-.241,.167],
    [-.103,.076],[-.052,.093],[.161,-.184]]);
  enamel(sign,ice,.135,[[-.486,-.021],[-.429,.079],[-.33,.029],[-.241,.167],
    [-.103,.076],[-.052,.093],[.014,.009],[-.129,.039],[-.211,.013],[-.209,.065],
    [-.266,.031],[-.32,-.053],[-.423,.023]]);
  enamel(sign,turquoise,.142,[[-.073,-.184],[.146,.036],[.268,.189],[.334,.189],[.579,-.184]]);
  enamel(sign,snow,.148,[[.101,-.01],[.268,.189],[.334,.189],[.491,-.052],[.35,.04],
    [.37,-.019],[.307,.027],[.24,-.046],[.257,.041]]);
  enamel(sign,0xfd743c,.154,[[.247,.194],[.353,.194],[.309,.169],[.256,.101],[.277,.163]]);
  box(sign,brass,0,-.235,.123,1.11,.028,.016);
  for(const x of [-.576,.576])for(const y of [-.271,.271]){
    box(sign,glint,x,y,.119,.047,.047,.016).rotation.z=pi/4;
  }
}

export function mirador(){
  const g=new T.Group();
  deck(g);
  for(let i=-6;i<=6;i++){
    pier(g,i);
    if(i<6)railing(g,i);
  }
  telescope(g);
  plaque(g);
  return g;
}
