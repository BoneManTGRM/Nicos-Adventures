import {BufferGeometry, Quaternion, CatmullRomCurve3, Float32BufferAttribute, SphereGeometry, TubeGeometry, Vector3} from "three";
import type {Layer} from "./bodyParts";

type XYZ=[number,number,number];
type Paint = (part:string, color:number, geometry:BufferGeometry)=>void;
export interface Surface {
 key:string; rgb:[number,number,number]; xyz:Float32Array; normal:Float32Array; triangles:Uint16Array|Uint32Array;
}

// Shared coordinate frame for each system, with +Z at the front. The model
// is a teaching cutaway, deliberately omitting tiny structures for legibility.
export function makeBody(layer:Layer):Surface[] {
 const models:Surface[]=[];
 const paint:Paint=(key,color,g)=>{
   models.push({key,rgb:[color>>16,(color>>8)&255,color&255],
     xyz:g.getAttribute("position").array as Float32Array,
     normal:g.getAttribute("normal").array as Float32Array,
     triangles:g.index!.array as Uint16Array|Uint32Array});
   g.dispose();
 };
 function oval(k:string,c:number,x:number,y:number,z:number,w:number,h:number,d:number,slant=0,n=14){
   const g=new SphereGeometry(1,n,Math.max(6,Math.floor(n*.7)));
   g.scale(w,h,d).rotateZ(slant).translate(x,y,z);
   paint(k,c,g);
 }
 function path(k:string,c:number,r:number,pts:XYZ[],n=pts.length*2,sides=7){
   const curve=new CatmullRomCurve3(pts.map(p=>new Vector3(...p)));
   paint(k,c,new TubeGeometry(curve,n,r,sides,false));
 }
 function capsule(k:string,c:number,a:XYZ,b:XYZ,r:number,taper=1,n=12){
   const start=new Vector3(...a),end=new Vector3(...b),axis=end.clone().sub(start),length=axis.length();
   const g=new SphereGeometry(1,n,Math.max(6,n-2));
   const points=g.getAttribute("position");
   for(let v=0;v<points.count;v++){
     const u=(points.getY(v)+1)*.5;
     const size=(1-u)+taper*u;
     points.setXYZ(v,points.getX(v)*size,points.getY(v),points.getZ(v)*size);
   }
   g.computeVertexNormals();
   g.scale(r,length*.5,r*.91);
   g.applyQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0,1,0),axis.normalize()));
   g.translate((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);
   paint(k,c,g);
 }
 // Cross sections run top to bottom, with independent widths and depths.
 function profile(k:string,c:number,rings:[number,number,number,number?,number?][],sides=26){
   const pos:number[]=[],index:number[]=[];
   for(const [i,[h,w,d,cx=0,cz=0]] of rings.entries()){
    for(let j=0;j<sides;j++){
      const theta=j*2*Math.PI/sides;
      pos.push(cx+w*Math.cos(theta),h,cz+d*Math.sin(theta));
      const a=i*sides+j,b=i*sides+(j+1)%sides;
      if(i)index.push(a,b-sides,b,a,a-sides,b-sides);
    }
   }
   const g=new BufferGeometry();
   g.setAttribute("position",new Float32BufferAttribute(pos,3));
   g.setIndex(index);
   g.computeVertexNormals();
   paint(k,c,g);
 }
 const skin=0x75dcfa, shell="skin",tissue=0x277ab2, ivory=0xffebb8, joint=0xfff9e2,shadow=0x182d48;
 const narrow=layer==="organs";
 const red=0xe84e61,lightRed=0xff8569,deepRed=0xb63652,tendon=0xffd7ae;
 const head:[number,number,number,number?,number?][]=[
   [10.26,.01,.01],[10.23,.23,.27],[10.14,.43,.46],[9.98,.59,.61],[9.73,.68,.72],[9.46,.69,.735],
   [9.22,.645,.7,0,.026],[9,.58,.61,0,.088],[8.79,.485,.51,0,.12],[8.62,.36,.4,0,.185],[8.53,.2,.23,0,.28],[8.51,.025,.02,0,.31],
 ];
 const torso:[number,number,number,number?,number?][]=[
   [8.49,.31,.32],[8.36,.34,.34],[8.21,.47,.38],[8.09,.86,.44],[7.96,1.14,.49],[7.7,1.18,.54],[7.4,1.11,.57],
   [7.06,1.04,.585],[6.65,.96,.55],[6.28,.89,.51],[5.83,.82,.5],[5.41,.87,.525],[5.05,.94,.545],
   [4.72,.96,.56],[4.46,.88,.52],[4.35,.65,.45],[4.27,.24,.28],[4.24,0,0],
 ];
 // Smooth translucent outer form. Small paired finger and foot shapes
 // preserve the orientation of the hands and feet as the model turns.
 if(layer!=="bones"){
   profile(shell,skin,head);
   path(shell,skin,.33,[[0,8.25,0],[0,8.58,-.07],[0,8.96,-.06]]);
   if(narrow)profile(shell,skin,torso);
   else {
     profile("support",tissue,torso.map(([y,w,d])=>[y,w*.86,d*.83]));
     profile("support",0x17436f,[[5.18,.94,.57],[4.7,.996,.59],[4.35,.96,.54],[4.12,.9,.46],[4.055,.72,.32]]);
   }
   for(const s of [-1,1]){
     oval(shell,skin,s*.65,9.12,0,.103,.174,.119);
     oval("support",tissue,s*.24,9.19,.612,.13,.091,.061);
     oval("support",0xc5feff,s*.24,9.19,.657,.056,.054,.034);
   }
   oval(shell,skin,0,9.06,.71,.096,.152,.098);
   path("support",0xa5eaff,.019,[[-.2,8.874,.654],[0,8.827,.675],[.2,8.874,.654]]);
 }
 for(const s of [-1,1]){
   const shoulder:XYZ=[1.18*s,7.76,0],elbow:XYZ=[1.61*s,6.38,-.06],wrist:XYZ=[1.98*s,5,.16];
   const hip:XYZ=[s*.54,4.6,-.02],knee:XYZ=[s*.55,2.55,.045],ankle:XYZ=[s*.63,.47,-.07];
   if(narrow){
    oval(shell,skin,s*1.15,7.72,0,.40,.445,.43);
    capsule(shell,skin,[1.15*s,7.96,0],[1.66*s,6.19,-.078],.38,.655,16);
    oval(shell,skin,...elbow,.22,.25,.24);
    capsule(shell,skin,[1.56*s,6.61,-.09],[2*s,4.86,.2],.314,.48,16);
    profile(shell,skin,[
      [4.79,.345,.37,s*.52],[4.52,.477,.53,s*.51],[4.13,.473,.49,s*.498],[3.8,.425,.44,s*.49],[3.35,.363,.377,s*.51],
      [3.04,.31,.324,s*.536],[2.71,.254,.29,s*.55,.015],[2.51,.266,.267,s*.55,.039],[2.30,.24,.244,s*.557,.018],
      [1.99,.31,.328,s*.582,-.049],[1.73,.316,.338,s*.604,-.096],[1.46,.274,.297,s*.612,-.105],[1.09,.21,.216,s*.619,-.08],
      [.66,.149,.165,s*.625,-.068],[.45,.177,.18,s*.63,-.063],[.227,.16,.195,s*.63,-.084],
    ],18);
   }
   if(layer!=="bones"){
     const p=narrow?shell:"support";
     oval(p,skin,s*1.995,4.85,.18,.143,.255,.136,-s*.18);
     oval(p,skin,s*2.037,4.615,.223,.198,.324,.115,-s*.2);
     oval(p,skin,s*1.855,4.603,.27,.077,.19,.086,-s*.68);
     for(let j=0;j<4;j++){
       const x=1.89+j*.096;
       capsule(p,skin,[s*x,4.533,.236],[s*(x+.063+j*.036),4.04+Math.abs(j-1)*.084,.29],.048,.87,8);
     }
     oval(p,skin,s*.637,.23,.085,.212,.22,.354);
     oval(p,skin,s*.674,.169,.302,.255,.153,.49);
   }
   if(layer==="bones"){
    const rod=(part:string,a:XYZ,b:XYZ,r:number)=>{
      path(part,ivory,r,[a,b],2,9);
      for(const end of [a,b])oval(part,joint,...end,r*1.55,r*1.38,r*1.49,0,10);
    };
    rod("arm",shoulder,elbow,.097);
    for(const offset of [-.085,.085])rod("arm",[elbow[0]+offset,6.335,-.06],[wrist[0]+offset,5,.16],.045);
    for(let j=0;j<5;j++){
      const start=1.85+j*.082;
      const tip=j===0?1.737:start+.02+j*.044;
      rod("arm",[s*start,4.956,.16],[s*((start+tip)/2),4.545,.23],.032);
      rod("arm",[s*((start+tip)/2),4.536,.23],[s*tip,j===0?4.42:4.04+Math.abs(j-2)*.08,.264],.028);
    }
    oval("pelvis",ivory,s*.52,4.969,-.18,.417,.502,.176,s*-.56);
    path("pelvis",joint,.11,[[s*.29,5.2,-.18],[s*.52,4.77,-.135],[s*.47,4.42,.03],[s*.15,4.35,.24],[0,4.5,.23]]);
    path("pelvis",ivory,.111,[[s*.55,4.75,-.084],[s*.3,4.62,.14],[0,4.5,.23]]);
    rod("femur",hip,[s*.672,4.388,-.018],.107);
    rod("femur",[s*.672,4.388,-.018],knee,.122);
    oval("femur",joint,knee[0],knee[1],.186,.147,.175,.09);
    rod("shin",[s*.504,2.365,.03],ankle,.092);
    rod("shin",[s*.71,2.355,.012],[s*.75,.46,-.091],.049);
    oval("shin",ivory,s*.639,.258,0,.187,.159,.28);
    for(let j=0;j<5;j++)rod("shin",[s*(.534+j*.052),.23,.11],[s*(.48+j*.112),.114,.745-j*.044],.034);
    path("ribs",joint,.065,[[0,7.924,.458],[s*.45,8,.38],[s*.85,8,.163],[s*1.188,7.912,0]]);
    oval("ribs",ivory,s*.72,7.588,-.39,.3,.425,.11,-s*.39);
    for(let r=0;r<12;r++){
      const h=7.933-r*.141,w=.56+.45*Math.sin(.226+r*.193);
      const pts:XYZ[]=[[0,h,-.374],[s*w*.72,h+.043,-.385],[s*w,h-.068,0],[s*w*.74,h-.14,.32]];
      if(r<10)pts.push([s*(.06+Math.max(0,r-6)*.124),h-.055+Math.max(0,r-6)*.102,.505]);
      path("ribs",r<10?joint:ivory,.046,pts,12);
    }
   }
   if(layer==="muscles"){
    oval("shoulder",red,s*1.111,7.696,0,.392,.48,.4,s*.4);
    capsule("support",deepRed,[1.166*s,7.66,-.15],[1.605*s,6.32,-.139],.255,.82);
    capsule("biceps",lightRed,[1.17*s,7.67,.175],[1.586*s,6.374,.102],.231,.84);
    capsule("support",tendon,[1.528*s,6.659,.115],[1.66*s,6.198,.092],.085,.71);
    capsule("support",red,[s*1.56,6.54,-.06],[s*1.97,5,.145],.302,.5);
    capsule("support",tendon,[s*1.82,5.68,.19],[s*2,4.897,.181],.111,1.12);
    oval("chest",red,s*.566,7.527,.377,.562,.377,.194,s*.149,20);
    for(let i=0;i<6;i++){
     path("chest",i%2?lightRed:deepRed,.011,[[.086*s,7.277+i*.1,.467],[.47*s,7.27+i*.108,.548],[1.01*s,7.51+i*.052,.451]]);
    }
    capsule("back",red,[s*.116,8.538,-.201],[s*.735,7.568,-.482],.244,1.05);
    capsule("back",lightRed,[s*.145,6.53,-.421],[s*.838,7.98,-.384],.249,1.1);
    capsule("back",deepRed,[s*.318,5.478,-.338],[s*.867,7.409,-.337],.263,1.514);
    capsule("abs",deepRed,[s*.616,7.32,.193],[s*.6,5.058,.173],.31,.895);
    for(let i=0;i<4;i++)oval("abs",i%2?lightRed:0xf56660,s*.249,6.895-i*.441,.442,.223,.23,.13,-s*.11);
    capsule("support",deepRed,[s*.525,4.484,-.092],[s*.531,2.525,-.13],.45,.61);
    capsule("quads",red,[s*.76,4.411,.147],[s*.632,2.6,.143],.275,.803);
    capsule("quads",lightRed,[s*.351,4.436,.147],[s*.424,2.529,.096],.269,.81);
    capsule("quads",0xff7969,[s*.578,4.342,.28],[s*.536,2.64,.251],.209,.499);
    oval("support",tendon,...knee,.215,.253,.243);
    capsule("support",tendon,[s*.536,2.396,.09],[s*.602,.405,.054],.156,.606);
    capsule("support",red,[s*.721,2.456,.013],[s*.683,.583,-.031],.199,.546);
    for(const q of [-1,1])capsule("calf",q===s?red:lightRed,[s*.543+q*.125,2.51,-.118],[s*.642+q*.063,.837,-.248],.22,.61);
    capsule("calf",tendon,[s*.62,1.223,-.21],[s*.639,.221,-.179],.1,.8);
   }
 }
 if(layer==="bones"){
   profile("pelvis",ivory,[[5.23,.274,.137,0,-.261],[4.922,.284,.132,0,-.245],[4.64,.089,.078,0,-.201],[4.556,.014,.024,0,-.172]]);
   oval("skull",joint,0,9.54,-.078,.686,.714,.69,0,24);
   oval("skull",ivory,0,9.144,.157,.567,.39,.467,0,20);
   oval("skull",shadow,0,9.002,.611,.089,.112,.039);
   path("skull",joint,.104,[[-.438,9.033,.244],[-.341,8.693,.39],[0,8.605,.5],[.341,8.693,.39],[.438,9.033,.244]]);
   for(const s of [-1,1])oval("skull",shadow,.255*s,9.204,.516,.173,.17,.092);
   for(let i=-3;i<=3;i++)oval("skull",joint,i*.071,8.803,.548-i*i*.009,.041,.082,.074);
   path("ribs",ivory,.084,[[0,7.963,.46],[0,7.32,.526],[0,6.824,.504]]);
   for(let i=0;i<24;i++){
    const t=i/23,y=8.918-t*4.063,z=-.25-.113*Math.sin(Math.PI*(t-.085));
    oval("spine",i%2?ivory:joint,0,y,z,.126+t*.074,.1,.136+t*.066,0,10);
    oval("spine",ivory,0,y,z-.14,.084,.072,.115);
   }
 }
 if(layer==="organs"){
   // Neural and circulatory pathways give the cutaway context.
   path("support",0xf7d887,.06,[[0,9.3,-.18],[0,8.36,-.144],[0,7.14,-.354],[0,6,-.252],[0,5,-.14]]);
   for(const s of [-1,1]){
    for(let k=0;k<2;k++){
      const delta=k?.085:0,z=k?-.05:0,c=k?0xf2636a:0x3f9bff;
      path("support",c,.029,[[0,7.768,z],[s*.93,7.998-delta,z],[s*1.312,7.524-delta,z],[s*(1.59+delta),6.357,z],[s*(1.82+delta),5.582,.093],[s*(1.97+delta),4.622,.203]],21);
      path("support",c,.037,[[s*delta,6.87,-.15],[s*delta,5.47,-.132],[s*(.462+delta),4.439,0],[s*(.512+delta),2.559,0],[s*(.62+delta),.462,-.02],[s*(.654+delta),.22,.385]],20);
      path("support",c,.031,[[s*(.092+delta),7.652,0],[s*(.165+delta),8.311,.063],[s*(.24+delta),9.541,0]]);
    }
    oval("brain",0xff92bd,s*.278,9.658,-.025,.362,.466,.602,-s*.066,24);
    oval("brain",0xe87694,s*.217,9.317,-.289,.241,.194,.311);
    for(let i=0;i<7;i++){
      const z=(i-3)*.155;
      const r=Math.sqrt(1-(z/.605)**2);
      path("brain",i%2?0xff9bb2:0xffb2c4,.064,[[s*.09,9.674+r*.39,z],[s*.253,9.668+r*.466,z-.019],[s*(.265+r*.273),9.656+r*.335,z+.012],[s*(.261+r*.362),9.651+r*.074,z-.069],[s*(.257+r*.329),9.559-r*.085,z-.016]],12);
    }
    const k="lungs", lung=0xff8c70;
    profile(k,lung,[
     [7.958,.015,.025,s*.441],[7.909,.149,.13,s*.448],[7.738,.281,.225,s*.478],
     [7.46,.356,.323,s*.519],[7.091,.388,.368,s*.538],[6.81,.367,.326,s*.536],
     [6.701,.312,.279,s*.548],[6.622,.157,.194,s*.66],[6.604,.005,.001,s*.732]
    ],20);
    path(k,0xffb2a4,.039,[[s*.132,7.472,.129],[s*.431,7.279,.336],[s*.576,7.116,.347],[s*.662,6.852,.276]]);
    path(k,0xffc3bc,.026,[[s*.387,7.306,.333],[s*.53,7.464,.321],[s*.644,7.54,.274]]);
    path(k,0xe15c68,.023,[[s*.44,7.256,.359],[s*.651,7.285,.35],[s*.774,7.356,.257]]);
    oval("kidneys",0xbe4caa,s*.51,5.934+s*.065,-.208,.186,.297,.169,-s*.292);
    oval("kidneys",0xff8595,s*.478,6.114+s*.065,-.202,.153,.14,.158);
    path("kidneys",0xffc67f,.029,[[s*.41,5.921,-.19],[s*.302,5.831,-.138],[s*.224,5.384,-.203],[s*.09,4.92,-.146]]);
   }
   path("lungs",0x8ae7ee,.081,[[0,8.819,.082],[0,7.936,.089],[0,7.499,.108]]);
   for(let j=0;j<8;j++)oval("lungs",0xcaf4f9,0,8.398-.111*j,.097,.098,.03,.092,0,10);
   oval("heart",0xf22657,.073,7.032,.365,.259,.348,.206,.481,24);
   oval("heart",0xd70f49,.219,7.083,.394,.157,.228,.165,.221,18);
   oval("heart",0xff5873,-.101,7.192,.378,.134,.163,.146);
   path("heart",0xff3151,.067,[[.018,7.21,.343],[.027,7.444,.301],[.177,7.442,.234],[.198,7.297,.023],[.124,6.819,-.102]],16);
   path("heart",0x508bff,.053,[[-.177,7.48,.211],[-.157,7.239,.343],[-.074,7.043,.519],[.042,6.931,.542]]);
   path("heart",0xffc486,.019,[[.197,7.235,.519],[.164,7.055,.561],[.22,6.827,.508]]);
   profile("liver",0xbc4858,[[6.701,.013,.024,-.324,.052],[6.63,.44,.224,-.33,.04],[6.492,.565,.315,-.296,.054],[6.295,.535,.317,-.292,.092],[6.201,.38,.304,-.414,.09],[6.051,.215,.193,-.531,.076],[6.024,0,0,-.504,.082]]);
   path("stomach",0xf2a36d,.062,[[.087,8.603,-.15],[.103,7.281,-.158],[.18,6.544,-.044],[.368,6.309,.094]]);
   oval("stomach",0xffb649,.489,6.213,.15,.255,.347,.236,-.301,20);
   path("stomach",0xffb649,.141,[[.513,6.213,.17],[.417,5.99,.212],[.24,5.951,.227],[.093,6.033,.16],[-.068,5.874,.079]]);
   path("gut",0xf88168,.097,[[-.58,5.044,.197],[-.61,5.626,.167],[-.51,5.775,.161],[-.081,5.76,.176],[.509,5.749,.21],[.59,5.548,.202],[.529,4.946,.204],[.193,4.863,.185],[0,4.604,.126]],29,10);
   path("gut",0xffc49a,.102,[[0,5.859,.183],[-.303,5.636,.21],[-.351,5.484,.208],[.322,5.557,.172],[.367,5.38,.177],[-.294,5.294,.212],[-.329,5.104,.21],[.321,5.162,.208],[.266,4.989,.216],[-.257,4.889,.149],[-.524,5.069,.162]],35,10);
 }
 return models;
}
