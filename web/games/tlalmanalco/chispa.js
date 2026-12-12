import * as T from 'three';
import {bake,paint,place} from './static.js';

const cinnamon=0xe37b30, biscuit=0xffbb62, chestnut=0x8e3821, cream=0xfff4d9;
const ink=0x21172b, cherry=0xf21944, gold=0xffbc1c, sides=[-1,1];
const bead=new T.SphereGeometry(1,8,5), round=new T.SphereGeometry(1,12,9);

function oval(parent,color,x,y,z,w,h,d,geo=bead) {
  const obj=place(parent,new T.Mesh(geo,paint(color)),x,y,z);
  obj.scale.set(w,h,d);
  return obj;
}

// Bake the markings, toes and embroidery into their moving parts.
function part(parent,x,y,z,build) {
  const model=new T.Group();
  build(model);
  const pivot=place(parent,new T.Group(),x,y,z);
  bake(model,pivot,true);
  const mesh=pivot.children[0];
  mesh.material.flatShading=false;
  mesh.castShadow=false;
  return pivot;
}

function patch(parent,color,z,points) {
  const outline=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));
  place(parent,new T.Mesh(new T.ShapeGeometry(outline),paint(color)),0,0,z);
}

function coat(g) {
  oval(g,cinnamon,0,0,0,.226,.218,.415,round);
  oval(g,cream,0,.024,.222,.22,.232,.23,round);
  oval(g,cream,0,-.087,.002,.18,.145,.308);
  oval(g,0xbe501f,-.034,.132,-.15,.164,.075,.19);
  // Bandana with a folded kerchief, brass trim and El Rayo's bolt.
  oval(g,0xa41639,0,.108,.212,.262,.089,.281,round);
  oval(g,cherry,0,.137,.214,.267,.083,.281,round);
  patch(g,0xb61236,.461,[[-.196,.141],[.196,.141],[0,-.113]]);
  patch(g,cherry,.465,[[-.178,.123],[.178,.123],[0,-.09]]);
  oval(g,gold,0,.03,.475,.074,.074,.019,round);
  oval(g,0xb32c1e,0,.03,.482,.061,.061,.018,round);
  patch(g,0xffe543,.504,[[.032,.083],[-.034,.02],[-.006,.02],[-.03,-.028],[.037,.043],[.008,.043]]);
  oval(g,cherry,.161,.177,.007,.078,.068,.08);
  for(const s of sides){
    const tie=oval(g,cherry,.176+s*.05,.18+s*.038,-.091,.058,.034,.145);
    tie.rotation.set(s*.54,-s*.52,0);
  }
}

function face(g){
  oval(g,cinnamon,0,0,0,.323,.275,.29,round);
  oval(g,cream,0,.085,.19,.058,.18,.1,round).rotation.x=-.47;
  oval(g,cream,0,-.091,.139,.261,.151,.161,round);
  oval(g,ink,0,-.122,.292,.099,.081,.056);
  for(const s of sides){
    oval(g,biscuit,s*.14,.122,.218,.054,.023,.021).rotation.z=-s*.33;
    oval(g,0xff9669,s*.214,-.046,.223,.048,.024,.016).rotation.y=s*.63;
    oval(g,cream,s*.061,-.075,.293,.094,.071,.087,round);
    for(const [x,y] of [[.081,-.068],[.111,-.082],[.082,-.104]]){
      oval(g,0xbd6c3b,s*x,y,.377-(x>.1?.012:0),.007,.007,.006);
    }
  }
  oval(g,ink,0,-.039,.361,.071,.046,.048,round);
  oval(g,0x8c7688,-.016,-.022,.401,.024,.008,.005);
}

function eyes(g){
  for (const s of sides) {
    const x=s*.136;
    oval(g,cream,x,.001,.248,.079,.091,.044,round).rotation.y=s*.39;
    oval(g,ink,x,0,.262,.072,.085,.05,round).rotation.y=s*.39;
    oval(g,0x914022,x,-.019,.286,.056,.06,.022,round).rotation.y=s*.39;
    oval(g,ink,x,.004,.291,.052,.062,.025,round).rotation.y=s*.39;
    oval(g,0xffffff,x-.016,.033,.315,.021,.022,.01);
    oval(g,0xfff4bf,x+.02,-.026,.314,.01,.01,.007);
  }
}

export function puppy() {
  const root=new T.Group(), lift=new T.Group();
  root.add(lift);
  const body=part(lift,0,.365,0,coat);
  const head=part(body,0,.37,.3,face);
  const gaze=part(head,0,.022,0,eyes);
  const tongue=part(head,0,-.145,.334,g=>{
    oval(g,0xff5374,0,-.022,.01,.049,.057,.019,round);
    oval(g,0xc72858,0,-.014,.029,.003,.028,.003);
  });
  const ears=sides.map(s=>part(head,s*.226,.157,.018,g=>{
    oval(g,chestnut,s*.068,-.092,0,.12,.19,.142,round).rotation.z=s*.48;
    oval(g,chestnut,s*.119,-.198,.014,.101,.147,.126,round);
    oval(g,0xb55029,s*.086,-.043,.103,.064,.094,.039).rotation.z=s*.56;
  }));
  const tail=part(body,0,.054,-.34,g=>{
    oval(g,cinnamon,0,.049,-.116,.068,.07,.18).rotation.x=.34;
    oval(g,cinnamon,0,.146,-.237,.073,.145,.081).rotation.x=-.36;
    oval(g,cream,0,.281,-.241,.075,.119,.078).rotation.x=.45;
  });
  const legs=[];
  for(const front of sides) for(const s of sides) {
    const leg=part(lift,s*.136,.344,front*.206,g=>{
      oval(g,cinnamon,0,-.077,0,.091,.156,.099);
      oval(g,cream,0,-.209,.002,.074,.096,.074);
      oval(g,cream,0,-.282,.024,.086,.062,.105);
      for(const i of [-1,0,1])oval(g,cream,i*.047,-.301,.092,.038,.043,.048);
    });
    legs.push({leg,front,s});
  }

  let rest=0,sit=0,run=0,joy=0,phase=0,greeting=0;
  function animate(t,dt,speed,excited=false){
    const sin=Math.sin, cos=Math.cos, speedUp=1-Math.exp(-dt*12);
    run+=(speed-run)*speedUp;
    joy+=(Number(excited)-joy)*speedUp;
    rest=speed<.05 ? rest+dt : 0;
    greeting=excited ? greeting+dt : 0;
    // Spring up to say hello, then offer a paw once seated.
    const bounce=excited && greeting<1.1 ? Math.max(0,sin(greeting*Math.PI/.55)) : 0;
    const waiting=rest>2.1 && (!excited || greeting>1.15);
    sit+=((waiting?1:0)-sit)*(1-Math.exp(-dt*(waiting?5:13)));
    phase+=dt*(9+run*9);
    const stride=sin(phase)*run, bound=stride*stride;
    const pant=sin(t*(7+joy*7));
    lift.position.y=.23*bounce;
    body.position.y=.365-.107*sit+.04*bound+.006*sin(t*3.8);
    body.rotation.x=-.31*sit-.16*bounce+.064*stride;
    body.rotation.y=.06*stride;
    head.rotation.x=-.11+.25*sit-.22*joy+.037*pant+.05*bound;
    head.rotation.y=.27*sin(t*1.34)*(1-run)*(1-joy*.7);
    head.rotation.z=(.08+.19*joy+.07*sit)*sin(2.12*t)*(1-run);
    gaze.scale.y=1-.94*Math.pow(Math.max(0,cos(2.34*t+.73)),120);
    tongue.scale.y=.84+.19*pant+.26*run;
    tongue.rotation.x=-.25-.13*pant;
    tail.rotation.y=(.68+.32*joy)*sin(t*(8+joy*7));
    tail.rotation.x=.09*sin(8*t)+.33*sit;
    for(let i=0;i<ears.length;i++){
      ears[i].rotation.z=sides[i]*(.05+.06*pant+.41*bound+.65*bounce);
      ears[i].rotation.x=.12*run-.14*stride;
    }
    for(const {leg,front,s} of legs){
      const back=front<0 ? sit : 0;
      const paw=front>0 && s<0 ? sit*joy*(.95+.3*sin(t*6)) : 0;
      // Project the heel and the toes onto the ground as each leg rotates.
      // Only lift the pair swinging forwards. The planted diagonal bears the weight.
      const angle=.67*s*front*stride-1.12*back;
      const c=cos(angle),d=sin(angle);
      const heel=.282*c+.024*d+Math.hypot(.062*c,.105*d);
      const toes=.301*c+.092*d+Math.hypot(.043*c,.048*d);
      leg.position.y=Math.max(heel,toes)+.075*Math.max(0,-s*front*run*cos(phase));
      leg.position.x=s*(.136+.049*back);
      leg.position.z=front*.206-.068*back;
      leg.rotation.x=angle-paw-.62*front*bounce;
    }
  }
  animate(0,0,0,false);
  return {root,animate};
}
