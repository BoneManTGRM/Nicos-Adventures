import * as T from 'three';
import { bake, beam, canvasMap, paint, place, stone } from './static.js';

const dark=0x24152a, cream=0xfff5cc, gold=0xffb927;
const round=new T.SphereGeometry(1,10,7), bead=new T.IcosahedronGeometry(1,0);
const sides=[-1,1];

function oval(parent,color,x,y,z,w,h,d,shape=round) {
  const part=place(parent,new T.Mesh(shape,paint(color)),x,y,z);
  part.scale.set(w,h,d);
  return part;
}

// Assemble each moving part in local coordinates and render its details in one draw.
function joint(parent,x,y,z,draw) {
  const temporary=new T.Group();
  draw(temporary);
  const pivot=place(parent,new T.Group(),x,y,z);
  bake(temporary,pivot,true);
  return pivot;
}

function monarchWing(){
  const map=canvasMap(384,512,c=>{
    const ink='#221827';
    c.lineCap=c.lineJoin='round';
    function cell(d,fill,width=6){
      const p=new Path2D(d);
      if(fill){c.fillStyle=fill; c.fill(p);}
      c.lineWidth=width;
      c.strokeStyle=ink;
      c.stroke(p);
    }
    function spot(x,y,r,color='#fff8d8'){
      c.fillStyle=color;
      c.beginPath();
      c.arc(x,y,r,0,Math.PI*2);
      c.fill();
    }
    const lower=c.createLinearGradient(30,260,242,436);
    lower.addColorStop(0,'#ffcc36');
    lower.addColorStop(.5,'#ff7612');
    lower.addColorStop(1,'#e43912');
    cell('M5 237 C167 164 350 281 294 385 Q281 413 266 415 Q249 446 216 449 Q191 472 158 466 C39 465 8 366 5 237Z',ink);
    cell('M13 254 C84 224 249 215 274 321 C288 370 204 451 127 425 Q34 400 13 254Z',lower);
    cell('M13 254 Q92 315 78 395 M99 411 Q113 316 31 267 M37 269 Q168 307 163 430 M201 422 Q188 311 84 291 L35 271 M92 295 Q192 311 240 391 M113 298 Q204 290 266 352 M137 298 L234 269',null);
    for (let i=0;i<14;i++){
      const a=.14+i*.16;
      spot(172+118*Math.cos(a),327+125*Math.sin(a),i%2?4.4:6.5);
    }
    for (const [x,y] of [[106,436],[145,443],[184,440],[211,431],[239,411],[271,372]]) spot(x,y,3.2);
    const upper=c.createLinearGradient(20,260,345,42);
    upper.addColorStop(0,'#ffb01c');
    upper.addColorStop(.47,'#ff6412');
    upper.addColorStop(1,'#ef2316');
    cell('M3 263 Q56 132 178 70 C233 40 340 8 367 51 Q388 92 352 144 Q347 173 326 185 Q303 228 271 230 C191 286 77 285 3 263Z',ink);
    cell('M15 253 Q106 112 240 74 L198 122 Q139 205 15 253Z',upper);
    cell('M16 256 Q164 203 215 108 Q249 80 287 101 Q231 229 16 256Z',upper);
    cell('M18 259 Q216 237 265 142 Q296 149 314 171 Q238 265 18 259Z',upper);
    cell('M81 231 L113 172 M116 213 Q171 139 211 116 M120 230 Q198 198 237 156 M174 218 L216 238 M228 190 L265 209 M268 162 L282 195',null,5);
    cell('M222 80 Q271 54 306 69 L263 81Z','#ff9632',3);
    cell('M280 125 L302 94 337 93 304 130Z','#ffbd38',4);
    cell('M313 150 L342 113 331 147Z','#ff8b10',3);
    for(const [x,y,r] of [[225,64,5],[259,49,6],[283,44,4],[304,43,6],[326,45,5],[347,53,7],[360,71,5],[359,91,4],[350,112,4],[345,132,4],[331,157,6],[319,180,4],[301,196,7],[281,211,5],[251,228,7],[233,239,5],[207,247,5],[177,257,5],[148,261,4],[111,266,3]]) spot(x,y,r);
    for (const [x,y] of [[320,69],[337,75],[295,149],[243,96],[267,93]]) spot(x,y,6,'#ffdd8a');
  });
  return new T.MeshBasicMaterial({map,side:T.DoubleSide,alphaTest:.45});
}

function monarch(root){
  const insect=place(root,new T.Group(),0,1.42,0);
  const material=monarchWing();
  const plane=new T.PlaneGeometry(.545,.705).translate(.2725,0,0);
  const wings=sides.map(sign=>{
    const mesh=place(insect,new T.Mesh(plane,material),0,0,0);
    mesh.scale.x=sign;
    return mesh;
  });
  joint(insect,0,0,.014,p=>{
    oval(p,dark,0,-.063,0,.035,.176,.032);
    stone(p,dark,0,.045,0,.049,.083,.049);
    stone(p,dark,0,.114,.008,.047,.047,.045);
    for(let i=0;i<4;i++) stone(p,gold,0,-.036-i*.048,.028,.011,.008,.006);
    for(const s of sides){
      stone(p,cream,s*.021,.121,.044,.009,.012,.006);
      beam(p,dark,[s*.015,.139,.011],[s*.055,.207,.032],.0048);
      beam(p,dark,[s*.055,.207,.032],[s*.117,.239,.045],.004);
      stone(p,dark,s*.118,.24,.045,.013,.011,.01);
    }
  });
  return t=>{
    insect.position.set(.105*Math.sin(1.68*t),1.42+.097*Math.sin(2.37*t),.067*Math.cos(1.14*t));
    insect.rotation.set(-.34+.14*Math.sin(2*t),.29*Math.sin(1.53*t),.13*Math.sin(1.25*t));
    const opening=.38+.61*Math.sin(19*t+1.5*Math.sin(2.7*t))*(.73+.27*Math.cos(2.1*t));
    for(let i=0;i<2;i++) wings[i].rotation.y=sides[i]*opening;
  };
}

function rabbit(root){
  const fur=0x995733, tan=0xcd8049, buff=0xfcc785, inner=0xf38d81;
  const bunny=place(root,new T.Group(),0,0,0);
  joint(bunny,0,0,0,p=>{
    oval(p,fur,0,.251,-.045,.223,.243,.237);
    oval(p,buff,0,.247,.055,.173,.194,.17);
    for(const s of sides){
      oval(p,tan,s*.149,.15,-.061,.117,.148,.158);
      stone(p,fur,s*.157,.06,.058,.093,.066,.155);
      stone(p,buff,s*.157,.055,.149,.091,.058,.081);
      stone(p,tan,s*.128,.299,.147,.065,.118,.063).rotation.z=-.39*s;
      stone(p,cream,s*.098,.216,.181,.052,.054,.051);
    }
  });
  const head=joint(bunny,0,.511,.083,p=>{
    oval(p,tan,0,0,0,.254,.221,.22);
    for(const s of sides){
      stone(p,fur,s*.153,.026,.129,.074,.083,.05);
      oval(p,buff,s*.121,.089,.148,.032,.014,.021,bead).rotation.z=-s*.2;
      stone(p,cream,s*.069,-.067,.181,.104,.079,.064);
      stone(p,buff,s*.163,-.046,.151,.052,.032,.021);
      for(const dy of [-.022,.012]){
        beam(p,0x603029,[s*.109,-.063,.235],[s*.26,-.071+dy,.206],.003);
      }
    }
    stone(p,dark,0,-.055,.241,.037,.026,.024);
    oval(p,0xf98375,0,-.048,.249,.027,.017,.019,bead);
    oval(p,cream,0,-.136,.207,.034,.025,.014,bead);
    stone(p,fur,0,.183,.032,.077,.046,.083);
    oval(p,fur,-.029,.211,.007,.04,.068,.052,bead).rotation.z=.51;
  });
  const eyes=joint(head,0,.008,0,p=>{
    for(const s of sides){
      stone(p,dark,s*.127,0,.179,.046,.062,.04);
      oval(p,0xffffff,s*.124-.014,.021,.215,.015,.017,.012,bead);
      oval(p,gold,s*.125+.01,-.021,.213,.006,.007,.006,bead);
    }
  });
  const ears=sides.map(s=>joint(head,s*.111,.153,0,p=>{
    stone(p,fur,0,.078,0,.077,.121,.064);
    stone(p,inner,0,.086,.037,.049,.083,.029);
  }));
  return t=>{
    const phase=t%5.6, hop=phase<.96?Math.abs(Math.sin(phase*Math.PI/.48)):0;
    bunny.position.set(0,.002+.125*hop,.069*Math.sin(1.122*t));
    bunny.rotation.y=-.22+.22*Math.sin(t*1.122);
    bunny.scale.y=1+.011*Math.sin(t*4)+.033*hop;
    head.rotation.set(-.109+.052*Math.sin(3*t),.21*Math.sin(t*1.3),.097*Math.cos(1.91*t));
    eyes.scale.y=1-.94*Math.pow(Math.max(0,Math.cos(2.1*t+1)),150);
    for(let i=0;i<2;i++) ears[i].rotation.z=-sides[i]*(.29+.076*Math.cos(4*t+i)+.24*hop);
  };
}

function hummingbird(root){
  const green=0x00b881, jade=0x026c67, teal=0x12e0c8, blue=0x2352af;
  const bird=place(root,new T.Group(),0,1.4,0);
  joint(bird,0,0,0,p=>{
    oval(p,jade,0,-.024,0,.111,.13,.19).rotation.x=-.56;
    oval(p,cream,0,-.034,.044,.104,.127,.141).rotation.x=-.56;
    oval(p,green,0,.102,.106,.122,.133,.138);
    stone(p,teal,0,.18,.12,.102,.065,.094);
    stone(p,0xa20b63,0,.027,.157,.105,.093,.079);
    stone(p,0xff2473,0,.02,.188,.083,.077,.052);
    for(const s of sides){
      stone(p,cream,s*.092,.113,.16,.031,.048,.052);
      stone(p,dark,s*.097,.121,.18,.031,.035,.037);
      oval(p,0xffffff,s*.115,.136,.204,.009,.01,.01,bead);
      stone(p,0xff9254,s*.038,.032,.226,.016,.024,.012);
      stone(p,blue,s*.047,-.143,-.186,.046,.026,.173).rotation.set(-.51,-s*.22,0);
      stone(p,teal,s*.071,-.195,-.292,.035,.018,.054).rotation.set(-.51,-s*.22,0);
    }
    const bill=place(p,new T.Mesh(new T.ConeGeometry(.022,.245,7),paint(dark)),0,.096,.349);
    bill.rotation.x=Math.PI/2+.12;
    stone(p,0xe55126,0,.103,.248,.019,.011,.043);
  });
  const wings=sides.map(s=>joint(bird,s*.074,.042,.006,p=>{
    for(let i=0;i<6;i++){
      const a=.26+i*.149, length=.38-i*.024;
      const feather=stone(p,[jade,teal,green,0x0a8dbc,blue,0x4836a3][i],
        s*Math.cos(a)*length*.48,0,-Math.sin(a)*length*.48,length*.55,.019,.048);
      feather.rotation.y=s*a;
    }
    stone(p,green,s*.075,.007,-.045,.115,.035,.085);
    stone(p,teal,s*.079,.026,-.025,.083,.019,.046);
  }));
  return t=>{
    bird.position.set(.138*Math.sin(t*1.63),1.4+.073*Math.sin(3.1*t),.087*Math.cos(2*t));
    bird.rotation.set(.072*Math.cos(4*t),-.91+.27*Math.sin(1.74*t),.064*Math.sin(t*2));
    for(let i=0;i<2;i++){
      const s=sides[i];
      wings[i].rotation.set(.31*Math.sin(51*t),s*.23*Math.sin(51*t),s*(.442+.897*Math.cos(51*t)));
    }
  };
}

export function wildlife(kind){
  const root=new T.Group();
  const animate={monarch,rabbit,hummingbird}[kind](root);
  animate(0);
  return {root,animate};
}
