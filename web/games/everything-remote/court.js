import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const tau=2*Math.PI;
const teal=0x164744, midnight=0x24353c, ochre=0xe4ad51, sienna=0x984a32;
const steel=0x6c7776, white=0xf9f3e1, orange=0xff4609;
const side=8.4, lane=2.42, baseline=-6.75;

function canvas(w,h){
  const el=document.createElement('canvas');
  el.width=w;el.height=h;
  return el.getContext('2d');
}

function line(c,color,width,points){
  c.beginPath();
  for(const [x,y] of points)c.lineTo(x,y);
  c.strokeStyle=color;c.lineWidth=width;c.stroke();
}
function polygon(c,color,points){
  c.beginPath();
  for(const [x,y] of points)c.lineTo(x,y);
  c.fillStyle=color;c.fill();
}
function circle(c,color,x,y,r,width,start=0,end=tau){
  c.beginPath();c.arc(x,y,r,start,end);
  if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke()}
  else{c.fillStyle=color;c.fill()}
}
function wash(c,x,y,w,h,color){
  c.save();c.translate(x,y);c.scale(w,h);
  const g=c.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,color);g.addColorStop(1,'transparent');
  c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
}
function grain(c,rnd,amount){
  // Repeat a small piece of aggregate instead of processing the whole court.
  const d=canvas(433,431),img=d.createImageData(433,431);
  for(let i=0;i<img.data.length;i+=4){
    img.data[i]=img.data[i+1]=img.data[i+2]=rnd()<.58?0:255;
    img.data[i+3]=rnd()**2*amount;
  }
  d.putImageData(img,0,0);
  c.save();c.resetTransform();c.fillStyle=c.createPattern(d.canvas,'repeat');
  c.fillRect(0,0,c.canvas.width,c.canvas.height);c.restore();
}

function paintCourt(rnd){
  const c=canvas(2048,2048),m=1024/side;
  c.translate(1024,1024);c.scale(m,m);
  const chalk='#fff4d8',gold='#ecbb64',clay='#b05639';
  const field=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
  field('#913f2e',-side,-side,2*side,2*side);
  field('#205253',-7.14,baseline-.14,14.28,13.64);
  field('#287471',-7,baseline,14,13.5);
  const arc=()=>{
    c.beginPath();c.moveTo(6.06,baseline);c.lineTo(6.06,-3.25);
    const a=Math.atan2(2.25,6.06);
    c.arc(0,-5.5,Math.hypot(6.06,2.25),a,Math.PI-a);c.lineTo(-6.06,baseline);
  };
  arc();c.fillStyle='#1d5857';c.fill();
  // A tonal sunburst under the key, bounded by the three-point arc.
  c.save();c.clip();
  for(let i=0;i<32;i++){
    const ray=t=>[8*Math.cos(t),8*Math.sin(t)-5.5];
    polygon(c,'#a1dfd00b',[[0,-5.5],ray(i*tau/32),ray((i+.38)*tau/32)]);
  }
  c.restore();
  field(clay,-lane,baseline,2*lane,5.8);
  circle(c,'#bc613e',0,-.95,1.8);
  circle(c,'#96412d',0,-5.5,1.27,0,0,Math.PI);
  field('#96412d',-1.27,baseline,2.54,1.25);
  c.strokeStyle=chalk;c.lineWidth=.054;
  c.strokeRect(-7,baseline,14,13.5);
  c.strokeRect(-lane,baseline,2*lane,5.8);
  arc();c.stroke();
  circle(c,chalk,0,-.95,1.8,.054,0,Math.PI);
  c.setLineDash([.34,.225]);circle(c,chalk,0,-.95,1.8,.05,Math.PI,tau);c.setLineDash([]);
  circle(c,chalk,0,-5.5,1.27,.05,0,Math.PI);
  circle(c,chalk,0,6.75,1.8,.055,Math.PI,tau);
  for(const s of [-1,1]){
    for(const z of [-5.03,-4.13,-3.76,-2.86,-1.95])field(chalk,s*lane,z,s*.19,.052);
    field(chalk,s*1.27-.025,-5.9,.05,.4);
    // Mexican stepped fret details along the stripe, outside the playing area.
    for(let i=0;i<18;i++){
      c.save();c.translate(s*7.53,-6.42+i*.75);c.scale(s,1);
      line(c,gold,.04,[[.26,-.38],[.26,-.22],[.1,-.22],[.1,-.06],[-.07,-.06],[-.07,.1],[.1,.1],[.1,.22],[-.22,.22],[-.22,-.38]]);
      c.restore();
    }
  }
  c.save();c.translate(0,-3.58);c.scale(1,2.03);
  c.textAlign='center';
  // Large source type retains its hinting on platforms with minimum font sizes.
  c.scale(.01,.01);
  c.font='italic 900 46px Arial, sans-serif';c.fillStyle='#fff1d2';c.fillText('NICO’S WORLD',0,9,378);
  c.fillStyle=gold;c.font='bold 15px Arial, sans-serif';c.fillText('T L A L M A N A L C O',0,33);
  c.restore();
  // Faded patches, scuffs, hairline cracks and local variation in the paint.
  for(let i=0;i<310;i++){
    const x=rnd()*16-8,y=rnd()*16-8;
    wash(c,x,y,.15+rnd()*1.15,.09+rnd()*.9,rnd()>.5?'#fff3c80d':'#09050e12');
  }
  for(let i=0;i<30;i++){
    let x=rnd()*16-8,z=rnd()*15-8;
    const dx=(rnd()-.5)*.12,dz=(rnd()-.5)*.12,path=[[x,z]];
    for(let j=0;j<24;j++)path.push([x+=dx+(rnd()-.5)*.09,z+=dz+(rnd()-.5)*.09]);
    line(c,'#281e222d',.009,path);
  }
  for(let i=0;i<430;i++){
    const x=rnd()*15-7.5,z=rnd()*14-7;
    circle(c,rnd()<.5?'#0002':'#fffae319',x,z,.11+rnd()*.18,.013,rnd()*5,6);
  }
  for(let i=0;i<3;i++){
    const x=i===0?0:i===1?-4.6:4.6;
    wash(c,x,-7.55,i ? 1.9 : 1.1,.65,'#090f22ad');
  }
  // Projected afternoon shadows from behind the left shoulder of the hoop.
  c.save();
  c.globalAlpha=.29;
  c.fillStyle='#08152d';
  c.beginPath();
  const board=[[0,-7.44],[2.25,-5.59],[2.63,-3.82],[2.83,-3.72],[2.44,-5.54],[.18,-7.56]];
  for(const p of board)c.lineTo(...p);
  c.closePath();c.fill();
  polygon(c,'#0a142a',[[1.04,-4.28],[2.87,-4.28],[3.64,-3.62],[1.81,-3.62]]);
  circle(c,'#091125',2.04,-3.79,.24,.055);
  line(c,'#0a142a',.065,[[1.23,-4.32],[2.27,-5.57],[3.24,-3.93]]);
  for(const x of [-7.8,-5.9,-4,-2,2,4,5.9,7.8])line(c,'#152138',.045,[[x,-8.2],[x+1.38,-7]]);
  c.restore();
  for(const s of [-1,1]){
    for(const z of [-7.46,-4.6,1.35])wash(c,7.6*s,z,1.2,.66,'#0a0b1ab5');
    for(const x of [2.42,6.72])wash(c,x*s,-7.5,.68,.45,'#0a0b1abd');
  }
  // The canopy shadows pool at the edges so the player and ball stay clear.
  for(let i=0;i<90;i++){
    const x=(rnd()-.5)*5+(i%3?-6.9:7.9),y=rnd()*15-7;
    wash(c,x,y,1,.75,'#0e203933');
    for(let j=0;j<26;j++)wash(c,x+rnd()*1.4-.7,y+rnd()-.5,.05+rnd()*.19,.11+rnd()*.11,'#0c162745');
  }
  wash(c,-5,-4,9,10,'#ffd67c33');
  grain(c,rnd,64);
  return c.canvas;
}

function mural(rnd){
  const c=canvas(2048,128);
  c.fillStyle='#163c41';c.fillRect(0,0,2048,128);
  for(let i=0;i<8;i++){
    c.save();c.translate(i*256,0);
    const color=i%2?'#d27942':'#e8ad51';
    circle(c,color,128,49,36);
    polygon(c,'#977059',[[0,23],[70,62],[120,30],[215,69],[256,23],[256,99],[0,99]]);
    polygon(c,'#2f7270',[[0,37],[94,73],[128,46],[180,77],[256,37],[256,99],[0,99]]);
    polygon(c,'#18484b',[[0,68],[48,43],[104,84],[135,68],[171,89],[212,42],[256,68],[256,100],[0,100]]);
    for(let j=0;j<8;j++){
      const x=j*32;
      polygon(c,j%2?'#cb683d':'#ffd985',[[x,101],[x+16,92],[x+32,101],[x+16,111]]);
    }
    c.restore();
  }
  c.fillStyle='#101e28';c.fillRect(0,115,2048,13);
  for(let i=0;i<200;i++)wash(c,rnd()*2048,120,12+rnd()*30,rnd()*65,'#1010212d');
  grain(c,rnd,54);
  return c.canvas;
}

function chainLink(){
  const c=canvas(128,128);
  for(const direction of [-1,1]){
    c.save();if(direction<0){c.translate(128,0);c.scale(-1,1)}
    line(c,'#152326',2.9,[[-2,-2],[130,130]]);
    line(c,'#687679',1.2,[[0,-1],[130,129]]);
    c.restore();
  }
  return c.canvas;
}

function glass(){
  const c=canvas(768,448),g=c.createLinearGradient(0,0,120,480);
  g.addColorStop(0,'#caebff80');g.addColorStop(.6,'#77a8b525');g.addColorStop(1,'#243e5370');
  c.fillStyle=g;c.fillRect(0,0,768,448);
  for(const [a,b] of [[45,66],[70,216],[660,729]])polygon(c,'#fffce027',[[a,0],[b,0],[b-267,448],[a-267,448]]);
  // Muted reflections in the face of the tinted backboard.
  for(let x=0;x<768;x+=19){
    const h=72+Math.sin(x*.17)*11+Math.cos(x*.04)*17;
    c.fillStyle='#08172132';c.fillRect(x,448-h,19,h);
  }
  polygon(c,'#14273835',[[0,250],[87,320],[145,275],[413,349],[629,265],[768,301],[768,448],[0,448]]);
  line(c,'#ffffe92a',1.5,[[422,0],[157,448]]);
  c.font='italic 900 26px Arial, sans-serif';c.fillStyle='#fffde7';c.fillText('NICO’S',576,57);
  c.font='bold 14px Arial, sans-serif';c.fillText('W O R L D',584,74);
  return c.canvas;
}

function batch(group,material){
  const parts=[];
  const up=new T.Vector3(0,1,0);
  function add(g,col,x,y,z){
    g.translate(x,y,z);
    const color=new T.Color(col),count=g.attributes.position.count;
    const a=new Float32Array(count*3);
    for(let i=0;i<count;i++)color.toArray(a,3*i);
    g.setAttribute('color',new T.BufferAttribute(a,3));
    parts.push(g);
  }
  return {
    box(x,y,z,w,h,d,color){add(new T.BoxGeometry(w,h,d),color,x,y,z)},
    ring(x,y,z,r,wire,color,segments=48){
      add(new T.TorusGeometry(r,wire,8,segments).rotateX(Math.PI/2),color,x,y,z);
    },
    pot(x,y,z,r1,r2,h,color){
      add(new T.CylinderGeometry(r1,r2,h,24),color,x,y,z);
    },
    rod(a,b,r,color,n=8){
      const from=new T.Vector3(...a),to=new T.Vector3(...b);
      const length=from.distanceTo(to);
      const g=new T.CylinderGeometry(r,r,length,n,1,true);
      g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,to.sub(from).normalize()));
      add(g,color,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);
    },
    foliage(vertices,colors,faces){
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
      g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
      g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(vertices.length/3*2),2));
      g.setIndex(faces);g.computeVertexNormals();
      parts.push(g);
    },
    finish(){
      const mesh=new T.Mesh(mergeGeometries(parts),material);
      group.add(mesh);
      for(const g of parts)g.dispose();
      parts.length=0;
      return mesh;
    }
  };
}

// The same open wire panels sit behind each bench. Keep the far rail below
// the net so no horizontal line cuts through the shooting target.
function surroundings(structure,plants,plane,rnd,group){
  const walls=[];
  const {box,rod}=structure;
  const tile=mural(rnd),mesh=chainLink();
  for(const s of [0,-1,1]){
    const first=group.children.length;
    const at=(x,y,z)=>s?[s*-z,y,s*x]:[x,y,z];
    const block=(x,y,z,w,h,d,col)=>box(...at(x,y,z),s?d:w,h,s?w:d,col);
    const depth=s?3.22:2.18;
    block(0,.45,-8.28,16.65,.9,.21,midnight);
    plane(tile,16.65,.92,...at(0,.46,-8.16),s*-Math.PI/2);
    block(0,.945,-8.28,16.67,.064,.29,ochre);
    block(0,.998,-8.28,16.67,.065,.31,sienna);
    plane(mesh,16.4,depth-1,...at(0,1+(depth-1)/2,-8.28),s*-Math.PI/2,
      {transparent:true,depthWrite:false,repeat:[98,6*(depth-1)]});
    for(const y of [1.05,depth]){
      rod(at(-8.27,y,-8.28),at(8.27,y,-8.28),.024,midnight);
    }
    for(let i=-4;i<=4;i++){
      const x=i*2.055;
      rod(at(x,.99,-8.28),at(x,depth+.06,-8.28),.036,midnight);
      block(x,depth+.07,-8.28,.081,.026,.081,steel);
      block(x,1.15,-8.28,.081,.034,.081,steel);
    }
    for(const x of [-4.6,4.6]){
      // Individual honey-colored hardwood boards and dark steel supports.
      for(const dx of [-.85,.85]){
        block(x+dx,.265,-7.5,.075,.53,.39,midnight);
        block(x+dx,.69,-7.79,.061,.66,.063,midnight);
        block(x+dx,.04,-7.5,.24,.08,.49,steel);
        for(let j=0;j<3;j++)block(x+dx,.67+j*.15,-7.709,.025,.025,.014,steel);
      }
      for(let j=0;j<4;j++)block(x,.515,-7.31-j*.128,2.47,.06,.113,j%2?0xad6032:0x9d4a29);
      for(let j=0;j<3;j++)block(x,.668+j*.15,-7.74,2.47,.125,.049,j%2?0x9d4a29:0xb96739);
    }
    for(const x of [-6.75,-2.42,2.42,6.75]){
      if(s&&x>0)continue;
      plant(plants,...at(x,0,-7.53),rnd);
    }
    structure.finish();plants.finish();
    walls.push({s,meshes:group.children.slice(first)});
  }
  return walls;
}
function plant(b,x,y,z,rnd){
  const {pot,ring,rod}=b;
  pot(x,y+.255,z,.31,.2,.51,sienna);
  pot(x,y+.502,z,.3,.3,.034,0x402e28);
  ring(x,y+.52,z,.311,.035,0xcf7844,22);
  ring(x,y+.395,z,.286,.015,ochre,22);
  // One folded kite per leaf. The narrow ridge picks up the low sunlight.
  const vertices=[],colors=[],faces=[];
  function leaf(x,y,z,a,w,h,length,col){
    const base=vertices.length/3,sn=Math.sin(a),cs=Math.cos(a);
    const dx=length*cs,dz=length*sn,px=x+dx*.56,pz=z+dz*.56;
    vertices.push(x,y,z,px-w*sn,y+h*.56,pz+w*cs,
      x+dx,y+h,z+dz,px+w*sn,y+h*.56,pz-w*cs,px,y+h*.56+w*.66,pz);
    const tone=new T.Color(col);
    for(const f of [.48,.78,1.3,.83,1])colors.push(f*tone.r,f*tone.g,f*tone.b);
    for(let k=0;k<4;k++)faces.push(base+k,base+(k+1)%4,base+4);
  }
  const leaves=[0x345135,0x375e33,0x739439,0x486b31,0x779147];
  const blossom=Math.abs(x)>4?[0xef6426,0xffc341,0xfba324]:[0xbf2e55,0xff6176,0xed3868];
  for(let i=0;i<22;i++){
    const angle=tau*(i/22+rnd()*.09),r=.04+rnd()*.29;
    const px=x+Math.cos(angle)*r,pz=z+Math.sin(angle)*r,py=y+1.16-r+rnd()*.18;
    rod([x,y+.51,z],[px,py,pz],.008,0x4b6237,5);
    for(let j=0;j<9;j++){
      const d=.3+.7*(j/9),t=angle+j*2.4;
      leaf(x+(px-x)*d,y+.51+(py-y-.51)*d,z+(pz-z)*d,t,
        .045+rnd()*.03,rnd()*.18-.04,.12+rnd()*.13,leaves[j%5]);
    }
    if(i%3===0)continue;
    for(let j=0;j<4;j++){
      const bx=px+rnd()*.18-.09,bz=pz+rnd()*.18-.09,by=py+rnd()*.15;
      for(let k=0;k<5;k++)leaf(bx,by,bz,angle+k*tau/5,.031,.017+rnd()*.045,.05,blossom[(j+k)%3]);
    }
  }
  b.foliage(vertices,colors,faces);
}

function hoop(b,plane){
  const {box,rod,ring}=b;
  const post=-7.48;
  box(0,.08,post,.66,.16,.71,0x70695e);
  box(0,.18,post,.48,.061,.5,midnight);
  box(0,1.9,post,.205,3.4,.21,midnight);
  box(0,1.03,post,.33,1.56,.36,teal);
  for(const y of [.35,.4,1.67])box(0,y,post,.34,.026,.366,ochre);
  box(0,3.63,post,.224,.06,.24,steel);
  for(const s of [-1,1]){
    for(const z of [post-.16,post+.16])b.pot(s*.18,.23,z,.023,.023,.079,steel);
    rod([s*.065,3.51,post],[s*.64,3.51,-5.98],.049,steel,10);
    rod([s*.065,2.29,post],[s*.6,3.45,-5.98],.036,midnight,10);
    box(s*.61,3.49,-5.96,.093,.44,.094,midnight);
    box(s*.883,3.493,-5.913,.041,1.073,.055,white);
    box(s*.303,3.29,-5.875,.039,.468,.014,white);
    for(const z of [-.13,.13]){
      rod([s*.61,3.49+z,-5.94],[s*.61,3.49+z,-5.855],.022,steel);
      box(s*.61,3.49+z,-5.849,.033,.033,.014,white);
    }
  }
  const board=glass();
  plane(board,1.8,1.078,0,3.49,-5.9,0,{transparent:true,depthWrite:false});
  box(0,3.49,-5.947,1.83,1.12,.028,0x184b51);
  for(const y of [2.962,4.018])box(0,y,-5.912,1.808,.039,.052,white);
  for(const y of [3.075,3.514])box(0,y,-5.875,.64,.04,.014,white);
  box(0,2.919,-5.906,1.886,.089,.118,midnight);
  box(0,2.902,-5.845,1.84,.012,.014,ochre);
  box(0,3.033,-5.843,.25,.167,.058,orange);
  box(0,3.039,-5.781,.192,.061,.169,orange);
  for(const s of [-1,1]){
    rod([.076*s,2.979,-5.836],[.147*s,3.035,-5.679],.014,orange);
    rod([.084*s,3.08,-5.857],[.084*s,3.08,-5.806],.011,midnight);
  }
  ring(0,3.05,-5.5,.24,.019,orange,64);
  ring(0,3.036,-5.5,.237,.008,0xc62c0e,48);
}

function makeNet(group){
  const twine=batch(group,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  const point=(i,y,r)=>[Math.cos(i*tau/12)*r,3.041-y,-5.5+Math.sin(i*tau/12)*r];
  const r=[.237,.181,.159,.136,.127,.119,.113],y=[0,.145,.202,.255,.305,.358,.414];
  for(let i=0;i<12;i++){
    twine.rod(point(i,-.008,.231),point(i,.023,.245),.007,white,6);
    for(let j=0;j<6;j++){
      const a=point(i+.5*(j%2),y[j],r[j]);
      for(const n of [-.5,.5]){
        const end=point(i+.5*(j%2)+n,y[j+1],r[j+1]);
        twine.rod(a,end,j===0?.0053:.0044,j===5?0xffeabb:white,5);
      }
    }
  }
  const mesh=twine.finish(),p=mesh.geometry.attributes.position,home=p.array.slice();
  p.setUsage(T.DynamicDrawUsage);
  mesh.frustumCulled=false;
  let previous=0;
  return amount=>{
    const strength=T.MathUtils.clamp(amount,0,1);
    if(previous===strength)return;
    previous=strength;
    for(let i=0;i<p.count;i++){
      const x=home[3*i],y=home[3*i+1],z=home[3*i+2]+5.5;
      const f=Math.max(0,(3.04-y)/.414)*strength;
      p.setXYZ(i,x*(1+.39*f),y-.103*f,z*(1+.39*f)+.045*f*f-5.5);
    }
    p.needsUpdate=true;
  };
}

export function buildCourt(scene){
  let seed=94357;
  function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
  const group=new T.Group();
  group.name='Tlalmanalco • La cancha';
  scene.add(group);
  function plane(source,w,h,x,y,z,yaw=0,{transparent=false,depthWrite=true,repeat}={}){
    const map=new T.CanvasTexture(source);
    map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    if(repeat){map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(...repeat)}
    const material=new T.MeshLambertMaterial({map,transparent,depthWrite});
    const mesh=new T.Mesh(new T.PlaneGeometry(w,h),material);
    mesh.position.set(x,y,z);mesh.rotation.y=yaw;
    group.add(mesh);return mesh;
  }
  const floor=plane(paintCourt(rnd),2*side,2*side,0,0,0);
  floor.rotation.x=-Math.PI/2;
  const frame=batch(group,new T.MeshPhongMaterial({vertexColors:true,shininess:23,specular:0x323035}));
  const plants=batch(group,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  const walls=surroundings(frame,plants,plane,rnd,group);
  const boardStart=group.children.length;
  hoop(frame,plane);
  frame.finish();
  const swish=makeNet(group);
  const board=group.children.slice(boardStart);
  // Cut away only the near boundary when orbiting outside the court.
  function sightline(cam,x,z){
    for(const {s,meshes} of walls){
      const outside=s?cam.x*s>7.96:cam.z< -7.96;
      for(const m of meshes)m.visible=!outside;
    }
    const u=(z+5.9)/(z-cam.z);
    const blocked=cam.z< -5.8&&Math.abs(x+(cam.x-x)*u)<1.42;
    for(const m of board)m.visible=!blocked;
  }
  return {swish,sightline,dispose(){
    scene.remove(group);
    for(const m of group.children){
      m.geometry.dispose();m.material.map?.dispose();m.material.dispose();
    }
  }};
}
