import * as T from 'three';
import {bake,beam,box,canvasMap,drum,place,stone} from './static.js';
import {groundLevel} from './highlands.js';
import {current} from './flight.js';

const tau=2*Math.PI;
const navy=0x201538,red=0xe5184a,gold=0xffb421,cream=0xffef95,blue=0x008795;
// The entire rig fits through even the 5.4 m diameter Ace rings. The
// pilot's world position remains at the floor, including on the sky deck.
const rigScale=.42;
export const balloonCenter=5.5*rigScale;

export function chaseFrame(f,aspect,orbit,dt,reduce,side=0,close=0){
  const {clamp,lerp}=T.MathUtils;
  const portrait=aspect<.88,chase=1-side-close;
  const fov=chase*(portrait?65:64)+side*63+close*(portrait?58:54);
  const d=chase*Math.max(11.6,4.9/aspect)+side*Math.max(portrait?11:9.5,4.8/aspect)+close*Math.max(6.9,3.46/aspect);
  const pitch=.207*chase+.129*side+.054*close;
  const h=7.94*chase+4.3*side+2.7*close;
  // Work in projected coordinates. Reserve the widest banked canopy
  // at each edge, then divide the remaining travel evenly across lanes.
  const span=clamp(.58*aspect-.15,.075,.25);
  const scenic=clamp(.525*aspect-.165,.055,.36);
  const lane=f.x/10;
  const u=chase*span*lane+side*scenic*(.61*lane-.39);
  const sin=Math.sin(pitch),cos=Math.cos(pitch);
  const level=(d*sin-(h-balloonCenter)*cos)/(d*cos+(h-balloonCenter)*sin);
  // Preserve the thumb's exact relative height even when the launch
  // floor temporarily limits descent. Each half of the pad travels as
  // far on screen despite the asymmetric flight limits.
  const lift=f.padHeight==null?(f.y-current(f.z))/4:f.padHeight/(f.padHeight<0?3:5);
  const v=level+(.084*chase+.104*side)*lift;
  // Undo camera pitch on the desired screen ray (u,v,-1). Solving both
  // axes together keeps a climb from changing the horizontal position.
  const forward=cos+v*sin;
  const yaw=Math.atan2(u,forward);
  const height=balloonCenter+d*(sin-v*cos)/Math.hypot(u,forward);
  // Ease only the background orbit around the pilot on tight switchbacks.
  const g=f.gates[f.index];
  const bearing=g?Math.atan2(g.x-f.x,f.z-g.z+d):0;
  const edge=.39*aspect;
  const angle=bearing+yaw;
  const target=clamp(1.6*(clamp(angle,-edge,edge)-angle),-.22,.22);
  return {yaw,height,d,pitch,fov,orbit:reduce?0:lerp(orbit,target,1-Math.exp(-5*dt))};
}

// Paint one quarter of the canopy, then repeat it around the four sides.
function fabric(){
  const map=canvasMap(512,1024,(c,w,h)=>{
    const ink='#251536',teal='#00d0c3',aqua='#007f9e',ruby='#e51549',sun='#ffbe26',light='#fff49b';
    function path(d,fill,line,width){
      const p=new Path2D(d);
      if(fill){c.fillStyle=fill;c.fill(p)}
      if(line){c.lineWidth=width;c.strokeStyle=line;c.stroke(p)}
    }
    function band(y,height,color){
      c.fillStyle=color;c.fillRect(0,y,w,height);
    }
    function diamond(x,y,r,color){
      c.fillStyle=color;
      c.beginPath();c.moveTo(x-r,y);c.lineTo(x,y-r);c.lineTo(x+r,y);c.lineTo(x,y+r);c.closePath();c.fill();
    }
    const step=w/6;
    for(let i=0;i<=6;i++){
      c.fillStyle=[ruby,sun,aqua,teal,aqua,sun,ruby][i];
      c.fillRect(i*step-step/2,0,step+1,h);
    }
    for(const [y,scale] of [[162,1],[712,-1]]){
      c.save();c.translate(0,y);c.scale(1,scale);
      for(let i=0;i<=4;i++){
        c.save();c.translate(i*128,0);
        path('M-64 -35H-46V-65H-21V-92H0V-117H21V-65H46V-35H64V6H-64Z',ruby,ink,6);
        path('M-56 -31H-39V-59H-14V-85H14V-59H39V-31H56V0H-56Z',sun);
        path('M-28 -22H-10V-44H10V-22H28V0H-28Z',ruby);
        c.restore();
      }
      band(-4,101,ink);band(3,86,sun);band(11,70,ruby);
      for(let i=0;i<=8;i++){
        diamond(i*64,46,32,ink);
        diamond(i*64,46,24,i%2?teal:sun);
        diamond(i*64,46,11,i%2?light:ruby);
      }
      c.restore();
    }
    // El Rayo's winged mask sits on a sunburst at the widest latitude.
    c.translate(256,434);c.scale(.94,1.05);
    c.fillStyle=ink;c.beginPath();c.arc(0,0,156,0,tau);c.fill();
    c.fillStyle=sun;c.beginPath();c.arc(0,0,148,0,tau);c.fill();
    c.fillStyle=light;c.beginPath();c.arc(0,0,138,0,tau);c.fill();
    for(let i=0;i<16;i++){
      path('M-14 -107L0 -140L14 -107Z',sun);
      c.rotate(tau/16);
    }
    c.lineJoin='round';
    path('M0 -113Q-118 -113 -100 35Q-97 98 0 120Q97 98 100 35Q118 -113 0 -113Z',aqua,ink,10);
    for(const sign of [-1,1]){
      c.save();c.scale(sign,1);
      path('M0 -107Q98 -107 91 33Q63 68 0 95Z',teal);
      path('M8 0L202 -79L153 -13L177 -17L106 50L68 63L15 47Z',ruby,ink,10);
      path('M24 2L174 -61L119 -1L144 -4L101 35L19 42Z',sun);
      path('M17 12Q58 -5 101 -8Q90 51 18 38Z','#fffbea',ink,11);
      path('M-4 79L26 64L46 72L0 94Z',ink);
      c.restore();
    }
    path('M-9 -121H36L7 -76H32L-20 -15L-10 -62H-36Z',sun,ink,7);
    path('M-5 -117H24L-6 -68H12L-13 -36L-4 -63H-23Z',light);
    c.resetTransform();
    band(874,150,ink);band(880,73,ruby);band(891,8,sun);
    band(939,8,sun);band(955,11,teal);band(989,8,sun);
    for(let i=0;i<4;i++)diamond(i*128+64,919,18,light);
    // Subtle stitched seams follow the physical ridges.
    for(let i=0;i<=6;i++){
      const x=i*step;
      const g=c.createLinearGradient(x-step/2,0,x+step/2,0);
      g.addColorStop(0,'#240d3c59');g.addColorStop(.28,'#290b2800');
      g.addColorStop(.58,'#fffce61b');g.addColorStop(.9,'#190e2508');g.addColorStop(1,'#18082752');
      c.fillStyle=g;c.fillRect(x-step/2,0,step,h);
      c.setLineDash([5,5]);c.strokeStyle='#ffffdf6b';c.lineWidth=1.6;
      c.beginPath();c.moveTo(x+step/2-3,0);c.lineTo(x+step/2-3,h);c.stroke();
    }
  });
  map.wrapS=T.RepeatWrapping;map.repeat.x=4;
  return map;
}

function canopy(){
  const profile=[[.31,10.98],[1.11,10.84],[1.68,10.6],[2.16,10.29],[2.54,9.92],
    [2.86,9.49],[3.08,9.03],[3.2,8.54],[3.23,8.04],[3.18,7.56],[3.04,7.11],
    [2.82,6.68],[2.54,6.25],[2.23,5.85],[1.91,5.49],[1.61,5.16],[1.33,4.85],
    [1.08,4.53],[.88,4.19],[.73,3.86],[.66,3.55]];
  const positions=[],uv=[],idx=[],n=96;
  for(let j=0;j<profile.length;j++){
    const [radius,y]=profile[j];
    for(let i=0;i<=n;i++){
      const theta=tau*i/n, r=radius*(1-.022*Math.cos(24*theta+Math.PI));
      positions.push(Math.sin(theta)*r,y,Math.cos(theta)*r);
      uv.push(i/n,1-j/(profile.length-1));
      if(j&&i){
        const a=j*(n+1)+i;
        idx.push(a-n-2,a-1,a,a-n-2,a,a-n-1);
      }
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geometry.setIndex(idx);geometry.computeVertexNormals();
  const map=fabric();map.offset.x=.5;
  return new T.Mesh(geometry,new T.MeshLambertMaterial({map,emissiveMap:map,emissive:0xffffff,
    emissiveIntensity:.11,side:T.DoubleSide}));
}

// Woven cane and a winged gold N stitched onto the back wall.
function wicker(){
  const map=canvasMap(768,256,(c,w,h)=>{
    c.fillStyle='#772a1b';c.fillRect(0,0,w,h);
    for(let y=0;y<16;y++){
      const g=c.createLinearGradient(0,y*16,0,y*16+17);
      g.addColorStop(0,'#923f26');g.addColorStop(.26,'#ffcc77');g.addColorStop(.78,'#e98a3d');g.addColorStop(1,'#aa4b21');
      c.fillStyle=g;c.fillRect(0,y*16,w,15);
      for(let x=y%2?-1:0;x<24;x+=2){
        const u=x*32,v=y*16;
        c.fillStyle='#7a311825';c.fillRect(u,v,32,15);
        c.fillStyle='#7e341cba';c.fillRect(u-6,v-2,12,18);
        c.fillStyle='#ffd588';c.fillRect(u-3,v-2,4,17);
      }
    }
    c.translate(w/2,h/2);
    for(const s of [-1,1]){
      c.save();c.scale(s,1);
      for(let i=0;i<3;i++){
        c.fillStyle=i===1?'#f72c46':'#00d6bc';
        c.strokeStyle='#451836';c.lineWidth=8;
        const y=i*34-40,x=230-32*i;
        c.beginPath();c.moveTo(54,y+8);c.lineTo(x,y-30);c.lineTo(x-25,y+6);c.lineTo(54,y+36);c.closePath();c.stroke();c.fill();
      }
      c.restore();
    }
    for(const [r,color] of [[111,'#431731'],[103,'#ffac20'],[96,'#ffee81'],[89,'#961334'],[80,'#451536']]){
      c.beginPath();c.arc(0,0,r,0,tau);c.fillStyle=color;c.fill();
    }
    c.fillStyle='#ffb000';
    const n=new Path2D('M-52 -53H-19L21 4V-53H52V53H21L-20 -4V53H-52Z');
    c.fill(n);c.translate(-1,-5);c.fillStyle='#fff58b';c.fill(n);
  });
  const walls=new T.BoxGeometry(2.52,.77,1.43);
  // Leave the top open while retaining a single draw call for the four sides.
  const faces=walls.getIndex().array;
  walls.setIndex([...faces.slice(0,12),...faces.slice(24)]);
  return new T.Mesh(walls,new T.MeshLambertMaterial({map}));
}

function frame(){
  const g=new T.Group(),rig=new T.Group();
  drum(rig,red,0,10.993,0,.34,.36,.075,24);
  drum(rig,gold,0,11.04,0,.16,.21,.04,16);
  drum(rig,navy,0,3.56,0,.69,.66,.1,24);
  drum(rig,gold,0,3.57,0,.694,.687,.05,24);
  // Separate padded rails leave an open interior with a seat for Chispa.
  box(g,0x5a2530,0,-.06,0,2.58,.13,1.49);
  box(g,0xbd5324,0,-.046,0,2.61,.064,1.52);
  box(g,gold,0,-.018,0,2.62,.028,1.53);
  box(g,0x7c3533,.71,.17,0,.81,.34,.79);
  box(g,gold,.71,.32,0,.82,.046,.8);
  box(g,blue,.71,.365,0,.82,.05,.8);
  for(const [color,y,h,inset] of [[0x5a2530,.759,.135,0],[0xbd5324,.779,.065,.024],[gold,.807,.023,.026]]){
    for(const s of [-1,1]){
      box(g,color,0,y,s*.713,2.64+inset,h,.13+inset);
      box(g,color,s*1.255,y,0,.13+inset,h,1.34);
    }
  }
  for(const s of [-1,1]){
    beam(rig,navy,[1.09*s,2.67,-.52],[1.09*s,2.67,.52],.045);
    beam(rig,navy,[-1.09,2.67,s*.52],[1.09,2.67,s*.52],.044);
    beam(rig,0xd68845,[-1.09,2.68,s*.52],[1.09,2.68,s*.52],.023);
    beam(rig,0x773423,[0,2.66,.52*s],[0,2.66,0],.051);
    box(g,0x873d24,0,.38,.694*s,2.5,.76,.013);
    box(g,0xa85b31,1.238*s,.38,0,.013,.76,1.42);
    for(const end of [-1,1]){
      const u=s*1.09,v=end*.52;
      beam(g,0x592439,[s*1.16,.74,end*.64],[u,2.67,v],.054);
      beam(g,0xefa956,[s*1.16,.74,end*.651],[u,2.67,v+.014*end],.04);
      beam(rig,0x41213b,[u,2.67,v],[s*.55,3.6,end*.33],.024);
      beam(rig,0xc7854b,[u,2.67,v],[s*1.34,5.07,end*.82],.022);
      stone(g,gold,u,2.67,v,.094,.094,.094);
      for(const [y,r,h,color] of [[.85,.086,.2,navy],[.91,.089,.045,red],[.97,.082,.052,gold]]){
        drum(g,color,s*1.155,y,end*.632,r,r,h,8);
      }
      box(g,navy,s*.97,.36,end*.721,.17,.79,.046);
      box(g,red,s*.97,.36,end*.75,.125,.79,.023);
      for(const y of [.12,.58]){
        box(g,gold,s*.97,y,end*.763,.192,.124,.022);
        box(g,0x7a2731,s*.97,y,end*.778,.122,.058,.016);
      }
      stone(g,blue,s*1.28,.72,end*.732,.13,.11,.13);
      stone(g,gold,s*1.28,.794,end*.732,.092,.085,.092);
    }
    // Small ornamental woven ballast sacks.
    stone(g,0x933544,s*1.31,.33,.1,.226,.274,.25);
    stone(g,0xe82a4c,s*1.33,.356,.1,.218,.246,.26);
    drum(g,gold,s*1.33,.36,.1,.219,.211,.088,10).scale.z=1.27;
    drum(g,cream,s*1.33,.58,.1,.078,.12,.09,9);
    beam(g,navy,[s*1.33,.58,.1],[s*1.28,.8,.1],.027);
  }
  drum(rig,navy,0,2.686,0,.345,.24,.164,12);
  drum(rig,0x98552c,0,2.795,0,.305,.272,.151,12);
  drum(rig,gold,0,2.87,0,.334,.305,.058,12);
  drum(rig,navy,0,2.918,0,.25,.272,.045,12);
  const target=new T.Group();
  bake(g,target,true);bake(rig,target,true);
  target.children.forEach(o=>o.castShadow=o.receiveShadow=false);
  return target.children.slice();
}

// Die-cut paper hanging from the outer tethers. One shared canvas for both sides.
function papel(){
  const map=canvasMap(384,192,c=>{
    for(const [i,color] of ['#e61544','#ffc220','#00c5bc'].entries()){
      c.save();c.translate(64+128*i,0);
      c.fillStyle=color;c.fillRect(-59,8,118,150);
      for(let x=-44;x<=44;x+=22){
        c.beginPath();c.arc(x,158,15,0,tau);c.fill();
      }
      c.fillStyle='#fff597';
      c.fillRect(-59,10,118,6);
      c.fillRect(-59,139,118,4);
      c.globalCompositeOperation='destination-out';
      for(let x=-45;x<=45;x+=18){
        for(const y of [29,128,155]){
          c.beginPath();c.arc(x,y,5,0,tau);c.fill();
        }
      }
      c.translate(0,80);
      c.beginPath();c.arc(0,0,11,0,tau);c.fill();
      for(let k=0;k<8;k++){
        c.rotate(Math.PI/4);
        c.beginPath();c.ellipse(0,28,6,12,0,0,tau);c.fill();
      }
      c.restore();
    }
    c.fillStyle='#651b2f';c.fillRect(0,0,384,9);
  });
  const material=new T.MeshLambertMaterial({map,alphaTest:.4,side:T.DoubleSide,emissiveMap:map,emissive:0x646464});
  const paper=new T.PlaneGeometry(1.12,.56,12,2);
  paper.translate(.56,-.28,0);
  return new T.Mesh(paper,material);
}

function burner(){
  const flame=new T.Group();
  for(const [r,h,color] of [[.165,.77,0xff6823],[.19,.51,0xffb620],[.214,.3,0xfffe8d]]){
    place(flame,new T.Mesh(new T.ConeGeometry(r,h,9),new T.MeshBasicMaterial({color})),0,h*.5,0);
  }
  return flame;
}

// A warm pool of light at the mouth of the envelope, strongest under boost.
function glow(){
  const map=canvasMap(64,64,c=>{
    const light=c.createRadialGradient(32,32,0,32,32,32);
    light.addColorStop(0,'#fff1a6');light.addColorStop(.34,'#ff9125b3');
    light.addColorStop(1,'#ff631200');
    c.fillStyle=light;c.fillRect(0,0,64,64);
  });
  return new T.Sprite(new T.SpriteMaterial({map,blending:T.AdditiveBlending,depthWrite:false}));
}

export function makeBalloon(){
  const root=new T.Group(),basket=new T.Group();
  const [base,rig]=frame(),fire=burner(),envelope=canopy(),light=glow();
  root.scale.setScalar(rigScale);
  root.add(basket);
  basket.add(base,rig,envelope);
  place(basket,wicker(),0,.361,0);
  place(basket,fire,0,2.935,0);
  place(basket,light,0,3.4,.42);
  const flag=papel(),pair=[flag,flag.clone()];
  for(const [i,f] of pair.entries()){
    const side=2*i-1;
    basket.add(f);f.scale.x=side;
    f.position.set(side*1.09,2.637,.52);
    f.rotation.order='YZX';
  }
  let roll=0,surge=0,thrust=0;
  function animate(t,dt,drive=0,lift=0,reduce=false,boost=false){
    const ease=1-Math.exp(-5*dt);
    roll=reduce?0:roll+(drive-roll)*ease;
    surge+=(lift-surge)*ease;
    thrust+=(Number(boost)-thrust)*(1-Math.exp(-10*dt));
    const time=reduce?0:t;
    basket.rotation.z=-.107*roll+.018*Math.sin(1.8*time);
    basket.rotation.x=reduce?0:.024*surge+.009*Math.sin(1.35*time);
    for(const [i,f] of pair.entries()){
      const side=2*i-1;
      f.rotation.y=side*(-.64-.37*thrust+.09*Math.sin(time*4.1+i))+.17*roll;
      f.rotation.z=side*(-.34+.08*Math.sin(time*3.2+i)+.1*roll);
      f.rotation.x=-.28+.16*Math.sin(time*6.14+i);
    }
    const heat=.45+.36*surge+.62*thrust;
    fire.scale.setScalar(.68+.65*heat+.075*Math.sin(time*19.3));
    fire.rotation.z=.09*Math.sin(time*13.9);
    light.scale.setScalar(1.22+1.9*heat);
    light.material.opacity=.36+.43*heat;
    envelope.material.emissiveIntensity=.092+.155*heat;
  }
  let flight,orbit=0,scenic=0;
  function frameCamera(f,lens,aspect,dt,reduce,postcard){
    const {smoothstep,lerp}=T.MathUtils;
    const portrait=aspect<.88;
    if(flight!==f){
      flight=f;orbit=0;scenic=0;
      roll=surge=thrust=0;
    }
    if(!postcard){
      scenic=lerp(scenic,Number(f.wide),reduce?1:1-Math.exp(-6*dt));
    }
    const launch=smoothstep(f.intro||0,0,2.25);
    const finish=1-smoothstep(f.z,-132,-119);
    const close=postcard?1:Math.max(launch,finish);
    const side=postcard?0:scenic*(1-close);
    const chase=1-side-close;
    const view=chaseFrame(f,aspect,orbit,dt,reduce,side,close);
    if(!postcard)orbit=view.orbit;
    const {d,pitch,height,yaw,fov}=view;
    if(lens.fov!==fov||lens.aspect!==aspect){
      lens.aspect=aspect;lens.fov=fov;lens.updateProjectionMatrix();
    }
    const theta=orbit*chase+side*(portrait?.344:.48)+close*(postcard?.32:.33+.23*launch);
    // The final approach starts clear of the last ring and finishes with
    // a soft touchdown on the wooden lookout, even after a boosted run.
    const descent=reduce?Number(f.done):smoothstep(Math.max(0,-119-f.z)+10*(f.landing||0),0,24);
    const floor=groundLevel(0,-132)+.061;
    const y=lerp(f.y-4*launch,floor,descent);
    root.position.set(f.x,y,f.z);
    lens.position.set(f.x+d*Math.sin(theta),y+height,f.z+d*Math.cos(theta));
    lens.rotation.set(-pitch,theta+yaw,0,'YXZ');
    return {skyDrop:chase*10+side*4,turn:close+side};
  }
  return {root,basket,animate,frameCamera};
}
