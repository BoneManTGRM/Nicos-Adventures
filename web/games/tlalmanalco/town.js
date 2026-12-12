import * as T from 'three';
import {trees,houses,stalls,blocks,overlaps,bridgeY,church,fountain,pines,roads,bridges,landmarks} from './layout.js';
import {box,place,drum,stone,beam,bake,canvasMap} from './static.js';
import {jacaranda,shadeTree,pine,nopal,agave,flowerBed} from './gardens.js';
import {casa,chapel,puesto} from './buildings.js';
import {kiosco} from './kiosco.js';
import {arena} from './arena.js';
import {falls} from './falls.js';
import {mill} from './mill.js';
import {valley} from './sky.js';

const pi=Math.PI;
let seed=782;
const random=()=>(seed=seed*16807%2147483647)/2147483647;
const sample=a=>a[Math.floor(random()*a.length)];
const inks=[0xff457a,0xffc129,0x1ac5be,0xac5dd9,0xfa633c];
const iron=0x343949, tile=0xb6583e, sandstone=0xffcb82;
function ground(scene) {
  const map=canvasMap(2560,2560,(c,w)=>{
    c.scale(w/124,w/124); c.translate(62,58);
    c.fillStyle='#9bc34c'; c.fillRect(-62,-58,124,124);
    for(let i=0;i<39000;i++){
      c.fillStyle=sample(['#c3dc59','#aed658','#86b653','#9fcb49']);
      c.beginPath(); c.ellipse(random()*124-62,random()*124-58,random()*.53,random()*.26,random(),0,7);c.fill();
    }
    const street=new Path2D();
    street.roundRect(-3.2,-25,6.4,62,.9);
    street.roundRect(-19,4.2,35,3.8,1);
    street.roundRect(-10,-13,17,18,2);
    street.roundRect(5.6,-7.4,11,2.9,1);
    street.roundRect(12,-8,4,15,1.5);
    street.roundRect(-16.6,-10,3.6,16,1);
    street.roundRect(-15.4,-11.4,23.4,3.1,1);
    street.roundRect(.8,-20.6,6.5,3.8,1);
    street.roundRect(-10,27,19,3,1);
    for(const route of roads){
      for(let j=1;j<route.length;j++){
        const [x,z]=route[j-1],[u,v]=route[j];
        street.roundRect(Math.min(x,u)-1.74,Math.min(z,v)-1.74,Math.abs(x-u)+3.48,Math.abs(z-v)+3.48,1.3);
      }
    }
    for(const {x,z} of landmarks)street.roundRect(x-6.9,z-5,13.8,10,4);
    street.roundRect(-9,-45,18,16,5);
    street.roundRect(-8,37,16,17,5);
    c.strokeStyle='#ccce69'; c.lineWidth=.59; c.stroke(street);
    c.strokeStyle='#edcb8c'; c.lineWidth=.35; c.stroke(street);
    c.save(); c.clip(street);
    c.fillStyle='#dda472'; c.fillRect(-62,-58,124,124);
    function streetBounds(x,z){
      return Math.abs(x)<21&&z> -25&&z<36 || c.isPointInPath(street,(x+62.34)*w/124,(z+58.22)*w/124);
    }
    for(let j=-104;j<125;j++) for(let i=-75;i<75;i++){
      const x=(i+(j%2)*.5)*.72,z=j*.46;
      if(!streetBounds(x,z))continue;
      c.fillStyle=sample(['#f8cf94','#ffd99e','#efc38b','#f2c995','#f4c28c','#ffdcaa']);
      c.beginPath(); c.roundRect((i+(j%2)*.5)*.72,j*.46,.691,.43,.08);c.fill();
    }
    c.lineWidth=.2;
    for(let i=0;i<4;i++){
      c.strokeStyle=i%2?'#cc7750':'#ffe9b9';c.beginPath();
      c.arc(fountain.x,fountain.z,2.39+i*.24,0,2*pi);c.stroke();
    }
    c.restore();
    const shade=(x,z,r,col)=>{
      const g=c.createRadialGradient(x,z,0,x,z,r);
      g.addColorStop(0,col);g.addColorStop(1,'#65334400');
      c.fillStyle=g;c.fillRect(x-r,z-r,2*r,2*r);
    };
    for(const [x,z,s] of trees){
      shade(x,z,s*2,'#4b3c51af');
      for(let i=0;i<115;i++){
        c.fillStyle=sample(['#c884e1','#f7b6ed','#ffff9b','#e5afe5']);
        c.fillRect(x+random()*5-2.5,z+random()*5-2.5,.09,.055);
      }
    }
    for(const [x,z] of pines)shade(x,z,2.3,'#31533395');
    for(const {site} of landmarks)shade(site.x,site.z,8,'#634430d0');
    for(const [x,z] of houses)shade(x,z,6,'#5c3036db');
    shade(fountain.x,fountain.z,3,'#603738cc');
  });
  map.anisotropy=4;
  for(const [a,b] of [[-48,15.38],[25.62,66]]){
    const g=new T.PlaneGeometry(124,b-a),uv=g.attributes.uv;
    for(let i=0;i<4;i++)uv.setY(i,1-(58+(uv.getY(i)===1?a:b))/124);
    const mesh=new T.Mesh(g,new T.MeshLambertMaterial({map}));
    mesh.receiveShadow=true; mesh.rotation.x=-pi/2;mesh.position.z=(a+b)/2;scene.add(mesh);
  }
}
function flagLine(scene,p,x1,z1,x2,z2,height,dip) {
  const length=Math.hypot(x2-x1,z2-z1);
  const count=Math.round(length/.82);
  const root=place(p,new T.Group(),x1,0,z1,1,-Math.atan2(z2-z1,x2-x1));
  const y=t=>height-dip*4*t*(1-t);
  for(const x of [0,length]) {
    drum(root,0x745142,x,height/2,0,.061,.092,height+.38,8);
    stone(root,0xffb134,x,height+.25,0,.115,.16,.115);
  }
  const map=canvasMap(128,128,c=>{
    c.fillStyle='white';c.fillRect(0,0,128,110);
    for(let x=0;x<6;x++){c.beginPath();c.arc(11+x*21,109,11,0,7);c.fill()}
    c.globalCompositeOperation='destination-out';
    const dot=(x,y,r)=>{c.beginPath();c.arc(x,y,r,0,7);c.fill()};
    dot(64,58,9);
    for(let j=0;j<8;j++){
      c.save();c.translate(64,58);c.rotate(j*pi/4);c.beginPath();c.ellipse(0,25,7,12,0,0,7);c.fill();c.restore();
    }
    for(let j=0;j<7;j++){
      dot(9+j*18,12,4);dot(9+j*18,104,4);
      dot(11,23+j*12,3);dot(117,23+j*12,3);
    }
    for(const x of [26,102])for(const v of [28,86])dot(x,v,6);
  });
  const pos=[],uv=[],col=[],idx=[];
  for(let j=0;j<count;j++){
    const a=j/count,b=(j+1)/count;
    beam(root,iron,[length*a,y(a),0],[length*b,y(b),0],.016);
    const color=new T.Color(inks[(j+2)%5]);
    for(const [t,bt] of [[a+.04/count,0],[b-.04/count,0],[a+.04/count,1],[b-.04/count,1]]){
      pos.push(length*t,y(t)-bt*.75,bt*(.09*Math.sin(7*j)+.04));uv.push(t===a+.04/count?0:1,1-bt);col.push(...color.toArray());
    }
    const k=j*4; idx.push(k,k+2,k+1,k+2,k+3,k+1);
  }
  const geo=new T.BufferGeometry();
  for(const [name,v,n] of [['position',pos,3],['color',col,3],['uv',uv,2]])geo.setAttribute(name,new T.Float32BufferAttribute(v,n));
  geo.setIndex(idx);geo.computeVertexNormals();
  const flags=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,map,alphaTest:.47,side:T.DoubleSide}));
  flags.position.copy(root.position);flags.rotation.copy(root.rotation);flags.castShadow=true;scene.add(flags);
}
function lantern(p,x,y,z){
  const g=place(p,new T.Group(),x,y,z);
  drum(g,iron,0,.64,0,.042,.064,1.28,8);
  for(const a of [0,.18,1.08,1.18,1.6])drum(g,iron,0,a,0,.1,.109,.065,8);
  drum(g,iron,0,1.22,0,.215,.102,.12,4);
  drum(g,0xffe09a,0,1.46,0,.209,.166,.4,4);
  for(let j=0;j<4;j++)beam(g,iron,[Math.cos(j*pi/2)*.166,1.24,Math.sin(j*pi/2)*.166],[Math.cos(j*pi/2)*.22,1.67,Math.sin(j*pi/2)*.22],.019);
  drum(g,iron,0,1.7,0,.08,.29,.16,4);
  stone(g,0xffb843,0,1.84,0,.069,.1,.069);
}
function bridge(p) {
  for(let i=0;i<26;i++){
    const z=15+(i+.5)*11/26,y=bridgeY(z);
    const tilt=Math.atan(.52*pi/11*Math.sin((z-20.5)*pi/11));
    const deck=place(p,new T.Group(),0,y,z);deck.rotation.x=tilt;
    box(deck,0xa15748,0,-.21,0,4.85,.4,.45);
    for(let j=-3;j<=3;j++){
      const color=sample([0xe18a59,0xf2a265,0xf7b070,0xe8955e]);
      box(deck,color,j*.68,-.056,0,.667,.108,.412);
    }
    for(const s of [-1,1]){
      box(deck,0xffe5a3,1.94*s,.003,0,.07,.012,.43);
      box(deck,tile,2.32*s,.11,0,.37,.24,.44);
      box(deck,sandstone,2.32*s,.87,0,.37,.14,.437);
      box(deck,tile,2.32*s,.96,0,.4,.07,.437);
      drum(deck,0xffbd68,2.32*s,.52,0,.09,.09,.68,8);
      stone(deck,0xffd689,2.32*s,.53,0,.145,.236,.145);
    }
  }
  for(const s of [-1,1])for(let j=0;j<=4;j++){
    const z=15+2.75*j, x=s*2.32,y=bridgeY(z);
    box(p,0xd7643b,x,y+.49,z,.51,1.14,.54);
    box(p,0xfbb463,x,y+.53,z,.52,.81,.56);
    for(const v of [-1,1]){
      box(p,0x087f92,x,y+.6,z+v*.288,.24,.24,.015).rotation.z=pi/4;
      box(p,0xfff3af,x,y+.6,z+v*.3,.11,.11,.016).rotation.z=pi/4;
    }
    box(p,tile,x,y+1.09,z,.61,.12,.63);
    box(p,0xffc778,x,y+1.18,z,.54,.08,.55);
    if(j%2===0)lantern(p,x,y+1.22,z);
    else stone(p,0x1a9497,x,y+1.36,z,.17,.21,.17);
    if(j%2===0)box(p,0xaf6851,x,y-.91,z,.76,2,.85);
  }
}
function river(scene,p){
  const map=canvasMap(512,512,c=>{
    c.fillStyle='#3dcfd3'; c.fillRect(0,0,512,512);
    for(let i=0;i<620;i++){
      c.fillStyle=sample(['#9cf2df','#43bdbf','#40d9d4','#62e5cf','#fffad4']);
      c.beginPath();c.ellipse(random()*512,random()*512,random()*17,random()*2,0,0,7);c.fill();
    }
  });
  map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(13,1);
  const water=new T.Mesh(new T.PlaneGeometry(128,11),new T.MeshLambertMaterial({map}));
  water.position.set(0,-.55,20.5);water.rotation.x=-pi/2;water.receiveShadow=true;scene.add(water);
  for(const z of [15.32,25.68]){
    box(p,0x9f7554,0,-.59,z,124,1.11,.22);
    for(let j=0;j<172;j++){
      const x=random()*116-58;
      if(bridges.every(b=>Math.abs(b-x)>2.5))stone(p,sample([0x867879,0xa78163,0x7c8372]),x,-.38,z+random()-.5,.4+random()*.9,random()*.75,.81);
    }
  }
  return map;
}

function makeFountain(p){
  const g=place(p,new T.Group(),fountain.x,0,fountain.z);
  for(const [y,r1,r2,h,col] of [[.09,2.04,2.1,.18,tile],[.34,1.94,1.91,.45,0xf4ba66],[.6,2.04,2.04,.12,0xffe7ad],
    [.68,1.87,1.87,.065,0x56dfda],[1.04,.21,.41,.78,0xe4904a],[1.48,.8,.23,.34,tile],[1.7,.85,.86,.13,0xffd397],[1.81,.77,.77,.12,0x51ddd6],
    [2.03,.09,.19,.44,0xf3af68]]) drum(g,col,0,y,0,r1,r2,h,20);
  for(let i=0;i<20;i++){
    const a=i*2*pi/20;
    const motif=place(g,new T.Group(),Math.sin(a)*1.918,.37,Math.cos(a)*1.918,1,a);
    box(motif,0x1295ab,0,0,0,.24,.24,.043).rotation.z=pi/4;
    if(i%2===0)for(let j=0;j<7;j++){
      stone(motif,0x82f1e9,0,1.44-j*j*.024,-1.18+j*.1,.048,.06+j*.018,.06);
    }
  }
}
export function buildTown(scene) {
  const p=new T.Group();ground(scene);
  const sky=valley();scene.add(sky);
  const water=river(scene,p);
  for(const x of bridges){
    const crossing=new T.Group();bridge(crossing);
    crossing.scale.x=.84;crossing.position.x=x;p.add(crossing);
  }
  makeFountain(p);
  const screens=[];
  function solid(model,x,z,scale=1,yaw=0){
    const temp=new T.Group(),batch=new T.Group();
    place(temp,model,x,0,z,scale,yaw); bake(temp,batch,true); scene.add(batch);
    screens.push({batch,block:blocks.find(b=>b.x===x&&b.z===z)});
  }
  const wheel=mill(),cascade=falls();
  for(const [i,object] of [[1,wheel],[2,cascade]]){
    const block=landmarks[i].site;
    place(scene,object.root,block.x,0,block.z);
    screens.push({batch:object.root,block});
  }
  const park=landmarks[0].site,festival=landmarks[3].site;
  solid(kiosco(),park.x,park.z);
  place(p,arena(),festival.x,0,festival.z);
  solid(chapel(),church.x,church.z);
  houses.forEach(([x,z,c,a],i)=>solid(casa(c,i),x,z,1,a));
  stalls.forEach(([x,z,a],i)=>solid(puesto(inks[i],i),x,z,1,a));
  trees.forEach(([x,z,s],i)=>solid((i%3===1?shadeTree:jacaranda)(i+1),x,z,s,i));
  pines.forEach(([x,z,s],i)=>solid(pine(i+2),x,z,s,i));
  function reveal(player,camera,airborne=false) {
    for (const {batch,block} of screens) {
      const d2=(player.x-block.x)**2+(player.z-block.z)**2;
      batch.visible=d2<(airborne?87:58)**2;
      if(airborne)continue;
      if(d2>17**2)continue;
      for(let i=1;i<=14;i++) {
        const t=i/14;
        const x=player.x+(camera.x-player.x)*t, z=player.z+(camera.z-player.z)*t;
        const margin=block.tree ? (camera.y*t>2.6?1.8:.18) : .3;
        if (overlaps(x,z,block,margin)) {batch.visible=false; break}
      }
    }
  }
  flagLine(scene,p,-5.1,11.7,5.8,10.4,6.85,1.46);
  flagLine(scene,p,4.8,1.3,15,2.9,5.9,1.53);
  flagLine(scene,p,-17.7,8,-16,-8,5,.97);
  flagLine(scene,p,10.3,9.7,15,-10.7,5.9,1.3);
  flagLine(scene,p,3,-9.4,15,-11.8,5.3,1);
  for(const s of [-1,1]){
    for(const z of [13.7,27.3]){
      drum(p,0xce6137,2.8*s,.34,z,.46,.29,.68);
      drum(p,0xffa954,2.8*s,.65,z,.51,.5,.14);
      place(p,flowerBed(65+z+s),2.8*s,.6,z,.64);
    }
    for(let i=0;i<9;i++){
      place(p,flowerBed(i+4),s*(4.3+i*2.2),0,14.4,.94);
      place(p,flowerBed(i+3),s*(3.8+random()*.35),0,12.8-i*1.95,.85,pi/2);
      place(p,flowerBed(i+74),s*(4+i*2.2),0,26.9,.88);
    }
    for(let j=0;j<22;j++){
      let x=s*(20+random()*7),z=random()*50-21;
      if(z>14&&z<27||Math.abs(x)<22&&z<12)continue;
      place(p,(j%2?agave:nopal)(j+3),x,0,z,1.25,j);
    }
    for(const [x,z] of [[5,12.3],[5,4.4],[8,-6],[11,13.7],[17,-7.7],[13,14],[5.8,27],[9,-9.2]]){
      place(p,(x>7?nopal:agave)(x+z+5),s*x,0,z,.78,x);
    }
  }
  flagLine(scene,p,-7.8,41,7.8,41,6.6,1.02);
  flagLine(scene,p,-7.8,55.5,7.8,55.5,6.6,1.02);
  flagLine(scene,p,-9,-34,9,-34,7.9,1.23);
  flagLine(scene,p,-49,-13,-33,-13,6.2,.95);
  for(const side of [-1,1]){
    for(const z of [13.7,27.4]){
      for(const off of [-2.9,2.9])lantern(p,side*30+off,0,z);
    }
    for(const [x,z] of [[7,41],[7,50],[9,-31],[9,-39],[30,7],[36,10],[27,37],[38,46],[35,-10]]){
      lantern(p,side*x,0,z);
    }
    for(let j=0;j<6;j++){
      place(p,flowerBed(43+j),side*6.3,0,40+j*2,1,pi/2);
      place(p,flowerBed(63+j),side*6.1,0,-34-j*1.7,.94,pi/2);
      place(p,flowerBed(81+j),side*(33.8+j*2.5),0,14,.89);
      place(p,flowerBed(87+j),side*(33.8+j*2.5),0,26.8,.89);
    }
    for(let k=0;k<18;k++){
      const a=k*2.4,x=side*(40+Math.sin(a)*7),z=-41+Math.cos(a)*4;
      place(p,agave(k),x,0,z,.66,a);
    }
  }
  // Keep the wooded rim beyond the playable rectangle on all four sides.
  for(let i=0;i<220;i++){
    const a=i*2*pi/220,r=(60+random()*6)/Math.max(Math.abs(Math.sin(a)),Math.abs(Math.cos(a)));
    const x=Math.sin(a)*r,z=Math.cos(a)*r+4;
    if(z< -48)continue;
    stone(p,sample([0x64aa6a,0x83b958,0x59a370]),x,-1.6,z,7,2+random()*4,7);
    place(p,pine(i+1),x,0,z,.55+random()*.95,a);
  }
  for(let i=0;i<700;i++){
    const x=random()*41-20.5,z=random()*35-20;
    if(Math.abs(x)<3.25||z>3.9&&z<8||Math.abs(x)<10&&z<5&&z> -14||Math.abs(x)>12&&Math.abs(x)<16.8)continue;
    for(let k=-1;k<=1;k++)drum(p,0x75af41,x+k*.06,.076,z,.003,.044,.17+random()*.22,3).rotation.z=-k*.44;
  }
  bake(p,scene);
  const animateValley=t=>{
    if(wheel.root.visible)wheel.animate(t);
    if(cascade.root.visible)cascade.animate(t);
  };
  return {sky,water,reveal,animateValley};
}
