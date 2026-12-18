import {atlasSurfaces} from "./bodySurfaces";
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
 const models=atlasSurfaces(layer);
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
 // Blue shells complete the silhouette of the atlas, so the student can
 // orient a limb or head without obscuring the system under examination.
 const cutaway=layer==="organs", skin=0x85def8, blue=0x832c3f, tendon=0xffe0b2;
 const shell=cutaway?"skin":"support";
 if(layer==="bones"){
   // Shaded recesses behind the orbital rims add depth in the front view.
   // Without these, the single-sided rasterizer shows bright rear surfaces.
   for(const s of [-1,1]) {
     const g=new SphereGeometry(1,20,12);
     // Depress the center of the socket instead of adding an eyeball.
     const pos=g.getAttribute("position");
     for(let j=0;j<pos.count;j++){
       const z=pos.getZ(j);
       pos.setZ(j,z<0?z:z-.93*z**3);
     }
     g.computeVertexNormals();
     paint("skull",0x573e36,g.scale(.167,.15,.09).translate(s*.24,9.235,.447));
   }
   return models;
 }
 // Head and neck. Shape the facial plane, jaw and bridge of the nose
 // directly in the silhouette so that they turn with the head.
 profile(shell,cutaway?skin:0x3a86ac,[
   [10.34,.02,.02,0,-.076],[10.3,.245,.286,0,-.08],[10.21,.411,.46,0,-.08],
   [10.07,.544,.61,0,-.07],[9.89,.646,.705,0,-.06],[9.69,.678,.733,0,-.045],
   [9.46,.661,.73,0,-.022],[9.354,.619,.714,0,-.019],[9.292,.592,.675],
   [9.221,.59,.642],[9.169,.59,.652,0,.015],[9.09,.611,.629,0,.035],[9.008,.577,.568,0,.109],
   [8.889,.537,.508,0,.169],[8.77,.489,.434,0,.207],[8.686,.436,.367,0,.262],
   [8.581,.336,.305,0,.325],[8.517,.222,.258,0,.358],[8.49,.105,.17,0,.38],
   [8.48,.001,.001,0,.42],
 ],32);
 profile(shell,cutaway?skin:0x337aac,[
   [9.42,.012,.01,0,.65],[9.26,.076,.068,0,.64],[9.14,.091,.105,0,.658],
   [9.047,.121,.121,0,.69],[8.997,.123,.078,0,.708],[8.94,.034,.025,0,.67]
 ],14);
 for(const s of [-1,1]){
   oval(shell,cutaway?skin:0x3d88b5,s*.61,9.119,-.014,.102,.181,.119,-s*.2);
   oval(shell,cutaway?skin:0x397ea7,.092*s,9,.694,.067,.05,.069);
 }
 if(!cutaway) {
   // Rounded eyelids and lip line on the opaque model. They follow the
   // face contour without adding a second set of points in the X-ray.
   for(const s of [-1,1]){
     path("support",0x205279,.017,[[s*.11,9.225,.637],[s*.22,9.188,.621],[s*.293,9.194,.579],[s*.402,9.237,.472]],10);
     path("support",0x346991,.014,[[s*.133,9.357,.679],[s*.239,9.387,.655],[s*.349,9.352,.583],[s*.419,9.308,.501]],10);
   }
   path("support",0x245980,.014,[[-.175,8.775,.634],[-.083,8.746,.652],[0,8.745,.661],[.083,8.746,.652],[.175,8.775,.634]],10);
 }
 profile(shell,cutaway?skin:0x963545,[
   [9.06,.365,.318,0,-.116],[8.8,.354,.36,0,-.119],[8.445,.334,.336,0,-.092],
   [8.294,.387,.373,0,-.074],[8.19,.46,.369,0,-.046],[8.12,.579,.416],[8.049,.713,.39],[7.995,.612,.378]
 ]);
 // Shared landmarks for the neck, pelvis, shoulders, palms, and toes.
 // The cutaway uses glass, the muscle view uses a smaller solid core.
 const torso:[number,number,number,number?,number?][]=[
   [8.284,.381,.372,0,-.07],[8.209,.511,.414,0,-.041],[8.129,.789,.464,0,-.033],
   [8.044,1.118,.499,0,-.039],[7.957,1.329,.562,0,-.037],[7.783,1.346,.589,0,-.013],
   [7.496,1.125,.665,0,.008],[7.083,1.125,.717,0,.017],[6.714,1.1,.72,0,.017],
   [6.353,1.039,.67,0,.036],[5.883,.98,.611,0,.032],[5.54,1.012,.571,0,.024],
   [5.215,1.083,.581,0,.006],[4.888,1.123,.574,0,-.011],[4.546,1.104,.572,0,-.004],
   [4.33,.864,.463],[4.262,.508,.307],[4.221,.037,.069],
 ];
 profile(shell,blue,cutaway?torso:torso.map(([y,w,d,x,z])=>[y,.831*w,.756*d,x,z]),28);
 for(const s of [-1,1]){
   if(cutaway) {
     profile("skin",skin,[
       [8.044,.106,.13,1.14*s,-.04],[7.978,.328,.351,1.224*s,-.082],
       [7.89,.384,.39,1.27*s,-.137],[7.718,.42,.439,1.323*s,-.152],
       [7.494,.384,.392,1.374*s,-.13],[7.222,.344,.353,1.431*s,-.116],
       [6.9,.303,.315,1.491*s,-.098],[6.544,.264,.249,1.559*s,-.095],
       [6.213,.237,.24,1.608*s,-.077],[6.065,.277,.275,1.649*s,-.06],
       [5.82,.273,.27,1.716*s,-.014],[5.556,.238,.209,1.776*s,.014],
       [5.21,.186,.136,1.847*s,.073],[4.968,.161,.115,1.873*s,.107],
       [4.699,.19,.108,1.888*s,.156],[4.596,.182,.114,1.895*s,.189]
     ],18);
   } else {
     // Shins, patella, wrist and elbow sit between separate muscle bellies.
     capsule("support",0xe3c59b,[s*1.523,6.665,-.109],[s*1.667,5.94,-.128],.156);
     capsule("support",0xefbb92,[s*1.645,6.128,-.047],[s*1.889,4.6,.148],.166,.68);
     capsule("support",0xecbd96,[s*.533,2.63,.056],[s*.517,.275,-.04],.121,.67);
     oval("support",tendon,s*.589,2.581,.15,.153,.164,.097);
     capsule("support",tendon,[s*.651,2.91,.176],[s*.564,2.314,.108],.098,.672);
     capsule("support",0xb8424b,[s*.754,2.627,-.041],[s*.74,.428,-.051],.117,.7);
   }
   // Palm, thumb, and four individually tapered fingers.
   const hand=cutaway?skin:0xf1c394;
   profile(shell,hand,[
     [4.904,.139,.111,1.857*s,.099],[4.702,.2,.12,1.87*s,.168],
     [4.583,.254,.121,1.906*s,.206],[4.408,.296,.123,1.916*s,.267],
     [4.267,.3,.095,1.912*s,.324],[4.219,.258,.085,1.911*s,.33],[4.162,.171,.046,1.911*s,.346],
   ],16);
   capsule(shell,hand,[2.027*s,4.713,.18],[2.357*s,4.175,.527],.111,.53);
   for(let j=0;j<4;j++){
     const base=1.688+j*.141, low=[1.58,1.776,1.991,2.232][j];
     const y=[3.93,3.863,3.776,3.83][j], z=[.463,.535,.544,.5][j];
     capsule(shell,hand,[s*base,4.39,.304],[s*low,y,z],.067+j*.003,.867,10);
   }
   // Lower extremities and the arch of each foot.
   if(cutaway){
     profile("skin",skin,[
       [4.918,.392,.39,s*.647,-.04],[4.659,.554,.531,s*.63,-.05],
       [4.307,.561,.526,s*.619,-.017],[3.841,.525,.481,s*.632,-.005],
       [3.504,.457,.403,s*.643,.017],[3.023,.358,.325,s*.613,.046],
       [2.754,.306,.29,s*.582,.058],[2.553,.316,.3,s*.568,.042],
       [2.377,.298,.272,s*.556,.015],[2.172,.351,.317,s*.538,-.063],
       [1.856,.396,.396,s*.531,-.123],[1.507,.338,.354,s*.521,-.127],
       [1.152,.24,.269,s*.542,-.109],[.731,.177,.21,s*.558,-.101],
       [.493,.193,.212,s*.558,-.087],[.232,.151,.161,s*.559,-.067],
     ],18);
   }
   profile(shell,hand,[
     [.699,.116,.115,s*.546,-.092],[.507,.179,.176,s*.557,-.082],
     [.372,.214,.285,s*.563,-.025],[.245,.235,.424,s*.626,.068],
     [.121,.226,.451,s*.694,.077],[.048,.123,.382,s*.699,.077],
   ],16);
   profile(shell,hand,[
     [.289,.046,.11,s*.692,.217],[.233,.231,.372,s*.816,.397],
     [.164,.337,.405,s*.868,.463],[.087,.331,.388,s*.877,.457],
     [.054,.227,.244,s*.899,.486],[.051,.024,.064,s*.907,.486]
   ],16);
   for(let j=0;j<5;j++){
     capsule(shell,hand,[s*(.59+.096*j),.162,.432-j*.049],
       [s*(.849+.082*j),.122,1.011-.074*j],.094-.009*j,.8,8);
   }
 }
 if(layer==="muscles"){
   // The atlas has the obliques but no rectus abdominis. Model a flat,
   // segmented ribbon on each side of the central connective seam.
   for(const s of [-1,1]){
     // Fill the deep layers between the atlas muscles on the arm.
     capsule("support",0xa33346,[1.27*s,7.876,-.148],[1.656*s,6.064,-.125],.235,.743);
     capsule("support",0x9a3b43,[1.63*s,6.285,-.067],[1.88*s,4.731,.096],.201,.632);
     // Muscle bellies meet a lighter midline band.
     const bands=[
       [6.826,6.434,.67,.666,.172,.233],
       [6.449,6.031,.658,.635,.234,.234],
       [6.038,5.614,.632,.6,.234,.208],
       [5.62,5.077,.598,.516,.209,.142]
     ];
     for(const [top,base,z,zb,w,wb] of bands){
       const mid=(top+base)/2,x0=s*(w+.007),x1=s*(wb+.007);
       profile("abs",0xee5e4c,[
         [top,.059,.014,x0,z-.027],
         [top-.041,w*.83,.101,x0,z],[top-.138,w,.131,x0,z],
         [mid,(w+wb)*.5,.13,(x0+x1)/2,(z+zb)/2],
         [base+.094,wb,.119,x1,zb],[base+.036,wb*.796,.076,x1,zb],
         [base,.084,.019,x1,zb-.037],
       ],16);
     }
     // The broad latissimus wraps around the lower ribs.
     profile("support",0xc63c46,[
       [7.57,.042,.044,1.149*s,-.127],[7.355,.238,.172,.857*s,-.354],
       [7.082,.452,.178,.596*s,-.473],[6.818,.468,.175,.555*s,-.487],
       [6.379,.422,.153,.483*s,-.465],[5.916,.363,.118,.426*s,-.445],
       [5.541,.308,.101,.355*s,-.438],[5.22,.19,.061,.306*s,-.445],
       [5.044,.019,.014,.275*s,-.411]
     ],18);
   }
   path("abs",0xf69469,.014,[[0,6.846,.681],[0,6.405,.686],[0,5.96,.672],[0,5.619,.624],[0,5.335,.575]]);
   // Navy athletic shorts. The two legs meet at the inseam and stay
   // clear of the quadriceps where the muscles become visible.
   profile("support",0x1d436a,[
     [5.264,.97,.583],[5.165,1.094,.637],[4.936,1.148,.652],
     [4.637,1.206,.689],[4.483,1.225,.665],[4.34,1.206,.571],
     [4.265,1.126,.483],[4.211,.835,.402],[4.189,.45,.339],[4.181,.001,.001],
   ]);
   profile("support",0x498faf,[[5.285,1.026,.619],[5.188,1.116,.657],[5.147,1.114,.661]]);
   for(const s of [-1,1]){
     profile("support",0x1d436a,[
       [4.78,.422,.421,s*.585],[4.542,.575,.55,s*.609],
       [4.349,.615,.595,s*.621],[4.237,.619,.613,s*.627],
       [4.113,.604,.611,s*.629],[4.026,.597,.603,s*.63],[4.021,.41,.413,s*.63],
     ]);
     profile("support",0x489db8,[
       [4.108,.599,.603,s*.629],[4.103,.616,.62,s*.629],
       [4.022,.612,.614,s*.631],[4.013,.566,.568,s*.631],
     ]);
   }
   return models;
 }

 // Schematic lungs complement the trachea and bronchi in the atlas.
 // The cardiac notch is on the anatomical left (the viewer's right).
 for(const s of [-1,1]){
   const notch=s>0?.166:0;
   const rows:[number,number,number,number,number][]=[
     [8.061,.006,.009,.413,-.042],[8.035,.116,.125,.408,-.064],
     [7.94,.215,.211,.416,-.069],[7.802,.288,.289,.442,-.062],
     [7.607,.327,.383,.47,-.052],[7.346,.369,.441,.49,-.067],
     [7.193,.402-notch*.4,.473,.507+notch*.4,-.057],
     [6.936,.429-notch*.61,.476,.52+notch*.61,-.072],
     [6.733,.405-notch*.349,.416,.554+notch*.349,-.068],
     [6.618,.348,.343,.601,-.078],[6.501,.243,.244,.671,-.115],
     [6.405,.128,.146,.735,-.147],[6.372,.012,.013,.762,-.154],
   ];
   // A tighter profile and small branches keep the lobes readable at close range.
   profile("lungs",0xe58889,rows.map(([h,w,d,x,z])=>[h,w,d,x*s,z]),38);
   // Follow the curved anterior surface with a visible schematic airway tree.
   const branch=(r:number,pts:XYZ[])=>path("lungs",r>.02?0xc2f5e3:0xffdac0,r,pts.map(([x,y,z])=>[s*x,y,z]));
   branch(.037,[[.04,7.583,.013],[.291,7.48,.27],[.519,7.363,.37],[.655,7.223,.394],[.727,6.89,.357],[.732,6.666,.293],[.741,6.556,.187]]);
   branch(.022,[[.327,7.443,.304],[.442,7.706,.294],[.457,7.904,.164]]);
   branch(.017,[[.436,7.616,.323],[.551,7.73,.252],[.606,7.805,.172]]);
   branch(.025,[[.495,7.37,.37],[.673,7.431,.32],[.781,7.526,.181]]);
   branch(.015,[[.631,7.418,.338],[.656,7.56,.264],[.641,7.637,.232]]);
   branch(.016,[[.668,7.134,.398],[.811,7.17,.299],[.858,7.251,.174]]);
   branch(.018,[[.732,6.925,.35],[.832,6.962,.282],[.89,6.992,.145]]);
   branch(.012,[[.678,7.135,.387],[.549,7.054,.406],[.493,6.912,.411],[.496,6.754,.305]]);
   path("lungs",0xf7af8f,.014,[[.186*s,7.048,.147],[.504*s,6.876,.399],[.805*s,6.79,.28],[.957*s,6.77,.047],[.911*s,6.972,-.301],[.781*s,7.326,-.417],[.561*s,7.582,-.412]],17);
   // Schematic smaller airway branches, placed along the anterior curve.
   const twigs:[number,XYZ[]][]=[
     [.011,[[.439,7.637,.322],[.371,7.729,.266],[.351,7.805,.205]]],
     [.010,[[.44,7.701,.295],[.484,7.798,.211],[.491,7.875,.174]]],
     [.010,[[.546,7.726,.254],[.526,7.808,.192],[.558,7.854,.147]]],
     [.011,[[.686,7.426,.313],[.722,7.512,.276],[.721,7.594,.215]]],
     [.009,[[.698,7.43,.303],[.807,7.447,.245],[.838,7.479,.189]]],
     [.011,[[.795,7.167,.32],[.796,7.076,.321],[.839,7.017,.261]]],
     [.011,[[.798,6.953,.326],[.843,6.857,.26],[.858,6.775,.189]]],
     [.010,[[.552,7.054,.403],[.515,7.128,.416],[.468,7.17,.406]]],
     [.009,[[.499,6.907,.411],[.568,6.852,.415],[.602,6.78,.383]]],
     [.010,[[.739,6.667,.292],[.813,6.675,.269],[.846,6.711,.22]]],
   ];
   for(const [r,curve] of twigs)branch(r,curve);
   // Renal vessels and ureter, kept distinct from the gut.
   path("kidneys",0xffc984,.024,[[s*.316,5.798,-.132],[s*.259,5.563,-.114],[s*.299,5.107,-.186],[s*.201,4.85,-.111]]);
   path("kidneys",0xff5e63,.04,[[s*.346,5.87,-.19],[s*.25,5.925,-.163],[0,5.903,-.096]]);
   path("kidneys",0x4a99ed,.042,[[s*.341,5.839,-.175],[s*.209,5.828,-.167],[0,5.825,-.088]]);
   // Draw red and blue vessels separately into the extremities.
   for(let i=0;i<2;i++){
     const delta=.086*i,z=i?.037:-.019,color=i?0xff576b:0x448aff;
     path("support",color,.028,[[.084*s,7.654,z],[.48*s,7.943-delta,z],[s*.965,7.943-delta,z-.043],
       [s*1.333,7.621-delta,z-.129],[s*(1.534+delta),6.265,z-.08],[s*(1.768+delta),5.381,z+.014],[s*(1.824+delta),4.573,z+.222]],26);
     path("support",color,.033,[[s*delta,7.648,-.139],[s*delta,6.79,-.138],[s*delta,5.292,-.104],
       [s*(.488+delta),4.429,-.024],[s*(.531+delta),2.613,-.034],[s*(.518+delta),1.52,-.133],[s*(.493+delta),.417,-.079],[s*(.747+delta),.192,.534]],27);
     path("support",color,.029,[[s*(.092+delta),7.62,.094],[s*(.162+delta),8.317,.053],[s*(.239+delta),9.445,.02]]);
     path("support",color,.014,[[s*(1.625+delta),6.01,-.053],[s*(1.683+delta),5.557,.089],[s*(1.829+delta),4.963,.137]]);
     path("support",color,.013,[[s*(.51+delta),2.551,.012],[s*(.377+delta),1.67,-.094],[s*(.495+delta),.562,-.064]]);
   }
   for(let j=0;j<4;j++)path("support",0xff6b70,.011,
     [[1.912*s,4.605,.242],[(1.713+j*.141)*s,4.337,.33],[(1.627+j*.179)*s,4.086,.391]]);
 }
 path("support",0xffda86,.048,[[0,9.018,-.157],[0,8.463,-.178],[0,7.412,-.338],[0,6.307,-.242],[0,5.25,-.113]]);
 path("support",0xf8b578,.056,[[.001,8.328,-.151],[.043,7.534,-.135],[.12,6.967,-.092],[.164,6.55,.122],[.233,6.377,.211]]);
 return models;
}
