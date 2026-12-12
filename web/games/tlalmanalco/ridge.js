import * as T from 'three';
import {altitude,forest,stops,trails,groundLevel} from './highlands.js';
import {bake,box,canvasMap,drum,place,stone} from './static.js';
import {pine,flowerBed} from './gardens.js';
import {lake} from './lake.js';
import {cabin} from './cabin.js';
import {mirador} from './mirador.js';
import {wildlife} from './wildlife.js';

const pi=Math.PI;
const soft=(u,v,d)=>T.MathUtils.smoothstep(d,u,v);
function mountainFloor(rnd){
  const tex=canvasMap(2048,1792,(c,w,h)=>{
    c.scale(w/128,h/112);c.translate(64,160);
    const grass=c.createLinearGradient(0,-48,0,-145);
    for(const [v,col] of [[0,'#9bc34c'],[.13,'#90bf58'],[.42,'#7ebb65'],[.64,'#77a98b'],
      [.71,'#a2c1b4'],[.79,'#ccdfe8'],[1,'#e4f1ff']])grass.addColorStop(v,col);
    c.fillStyle=grass;c.fillRect(-64,-160,128,112);
    for(let i=0;i<13700;i++){
      const x=rnd()*128-64,z=-48-rnd()*112;
      c.fillStyle=rnd()<.6?'#fff59d2f':'#3664771e';
      c.beginPath();c.ellipse(x,z,.3+rnd()*.81,.13+rnd()*.27,.21-rnd()*.42,0,7);c.fill();
    }
    const all=new Path2D();
    for(const route of trails){
      all.moveTo(...route[0]);for(const pt of route.slice(1))all.lineTo(...pt);
    }
    c.lineJoin=c.lineCap='round';
    for(const [width,col] of [[4.2,'#42604638'],[3.8,'#e9c482'],[3.46,'#f3d9a0']]){
      c.strokeStyle=col;c.lineWidth=width;c.stroke(all);
    }
    for(const path of trails){
      for(let i=1;i<path.length;i++){
        const [x,z]=path[i-1],[u,v]=path[i];
        const n=Math.hypot(x-u,z-v)*9;
        for(let k=0;k<n;k++){
          c.fillStyle=k%3?'#b96e481f':'#ffffbf9c';
          c.beginPath();c.ellipse(x+(u-x)*k/n+rnd()*2.7-1.35,z+(v-z)*k/n+rnd()*2.7-1.35,
            rnd()*.24+.04,rnd()*.09+.04,rnd(),0,7);c.fill();
        }
      }
    }
    function shade(x,z,r){
      const g=c.createRadialGradient(x,z,0,x,z,r);
      g.addColorStop(0,'#16344395');g.addColorStop(1,'#24465900');
      c.fillStyle=g;c.fillRect(x-r,z-r,2*r,2*r);
    }
    for(const {x,z,scale} of forest)shade(x,z,2.75*scale);
    shade(31,-91,8);shade(-29,-91,14);shade(0,-132,6.4);
  });
  tex.anisotropy=4;
  const surface=new T.PlaneGeometry(128,112,4,112);
  surface.rotateX(-pi/2);surface.translate(0,0,-104);
  const pt=surface.attributes.position;
  for(let i=0;i<pt.count;i++)pt.setY(i,altitude(pt.getZ(i)));
  surface.computeVertexNormals();
  return new T.Mesh(surface,new T.MeshLambertMaterial({map:tex}));
}

function marker(group,x,z,angle){
  const g=place(group,new T.Group(),x,altitude(z),z,1,angle);
  box(g,0x804638,0,.83,0,.14,1.92,.14);
  for(let s=-1;s<=1;s+=2){
    box(g,s>0?0x075b64:0xc86743,.05*s,1.41+.2*s,0,1.25,.34,.14);
    for(const f of [-1,1]){
      box(g,0xffedb8,.14*s,1.41+.2*s,.075*f,.48,.07,.03);
      for(const d of [-1,1])box(g,0xffedb8,.36*s,1.41+.2*s+.05*d,.075*f,.16,.062,.03).rotation.z=-d*s*.77;
    }
  }
  drum(g,0xfac150,0,1.84,0,.075,.14,.19,8);
}
function borders(group,rnd){
  for(const d of [-1,1]){
    for(let i=0;i<36;i++){
      const x=d*(59+rnd()*3),z=-48-i*3;
      const base=altitude(z);
      stone(group,z< -116?0xbcd2df:0x60925d,x,base-.85,z,4.9,2.8+rnd()*4.6,5);
      place(group,pine(i+15),x-d*1.8,base,z,.9+rnd(),i);
    }
    for(let i=0;i<17;i++){
      const x=(3.4*i+1)*d;
      stone(group,0xabbfda,x,12,-151,6,2.1+Math.abs(x)*.1+rnd(),7);
      if(i>=4)place(group,pine(i+4),x,13,-150,.8+rnd()*.5,i);
    }
  }
  for(const [x,z,a] of [[-2.75,-53,0],[2.35,-78,0],[-14.7,-109,.5],[22,-79,0],[8.8,-120,-.5]]){
    marker(group,x,z,a);
    place(group,flowerBed(127+x),x,altitude(z),z+.4,.71);
  }
  for(const stop of stops.slice(0,2)){
    for(const d of [-1,1])for(let j=0;j<4;j++){
      const x=stop.x+d*(2.35+j*1.44),z=stop.z-2.1-.55*Math.cos(j*1.9);
      place(group,flowerBed(51+j*5),x,altitude(z),z,.68+j*.047,.11*j);
    }
  }
  for(let i=0;i<110;i++){
    const {x,z,scale}=forest[i%forest.length];
    const h=altitude(z);
    if(z< -116){
      stone(group,0xe8f7ff,x,h-.09,z,1.1*scale,.33,.96*scale);
    } else {
      stone(group,0x526a67,x+.5,h+.05,z,.31,.27,.29);
      for(const d of [-1,0,1]){
        drum(group,0x39764e,x-.5+.11*d,h+.16,z+.33,.014,.102,.39,3).rotation.z=-d*.34;
      }
    }
  }
}
export function buildRidge(scene){
  let seed=71;
  const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
  const group=new T.Group(),edging=new T.Group();
  scene.add(group);group.add(mountainFloor(rnd));
  const pond=lake(),lodge=cabin();
  place(group,pond.root,-29,5,-91);place(group,lodge.root,31,5,-91);
  place(edging,mirador(),0,13,-132);borders(edging,rnd);bake(edging,group);
  const conifers=Array.from({length:6},(_,j)=>{
    const g=new T.Group(),pineTree=pine(12+j);
    if(j>=3)pineTree.traverse(o=>{
      if(o.isMesh&&o.material.color.g>o.material.color.r){
        o.material=o.material.clone();o.material.color.lerp(new T.Color(0xdaf2ff),.53);
      }
    });
    bake(pineTree,g,true);return g.children[0];
  });
  const grove=forest.map(({x,z,scale},i)=>{
    const tree=conifers[i%3+(z< -116?3:0)].clone();
    return place(group,tree,x,altitude(z)-.1,z,scale,i);
  });
  const animals=stops.map(({target,animal})=>{
    const actor=wildlife(animal),{x,z}=target;
    place(group,actor.root,x,groundLevel(x,z),z);
    return actor;
  });
  const buddy=wildlife('monarch');scene.add(buddy.root);buddy.root.scale.setScalar(.7);
  const snow=new T.InstancedMesh(new T.OctahedronGeometry(.035),new T.MeshBasicMaterial({color:0xffffff}),180);
  const flakes=Array.from({length:180},()=>[rnd()*22-11,rnd()*11,rnd()*22-11]);
  const temp=new T.Object3D();
  group.add(snow);snow.frustumCulled=false;
  function update(p,camera,y,t,reduced){
    const clock=reduced?0:t;
    buddy.root.visible=p.sightings===7&&p.companion&&Math.hypot(p.x+29,p.z+76)>5;
    if(buddy.root.visible){
      const s=Math.sin(p.yaw),c=Math.cos(p.yaw),u=1.03+.16*Math.cos(clock*2);
      buddy.root.position.set(p.x+u*c+s*.22,y+.96+.14*Math.sin(clock*2.7),p.z-u*s+c*.22);
      buddy.root.rotation.y=p.yaw-.23;buddy.animate(clock);
    }
    group.visible=p.z<7;
    if(!group.visible)return;
    const dx=camera.x-p.x,dz=camera.z-p.z,len=dx*dx+dz*dz;
    for(const tree of grove){
      const x=tree.position.x-p.x,z=tree.position.z-p.z;
      const u=Math.min(1,Math.max(0,(x*dx+z*dz)/len));
      tree.visible=x*x+z*z<52**2&&((x-dx*u)**2+(z-dz*u)**2>(.46+tree.scale.x*u*1.37)**2);
    }
    let crossesLodge=false;
    for(let i=1;i<=10;i++){
      if(Math.abs(p.x+i*dx/10-31)<6.01&&Math.abs(p.z+i*dz/10+91)<4.55){
        crossesLodge=true;break;
      }
    }
    lodge.root.visible=!crossesLodge&&Math.hypot(p.x-31,p.z+91)<60;
    if(lodge.root.visible)lodge.animate(clock);
    pond.root.visible=Math.hypot(p.x+29,p.z+91)<65;
    if(pond.root.visible)pond.animate(clock);
    animals.forEach((animal,i)=>{
      const {x,z}=stops[i].target;
      animal.root.visible=Math.hypot(p.x-x,p.z-z)<23;
      if(!animal.root.visible)return;
      animal.root.rotation.y=Math.atan2(p.x-x,p.z-z);
      animal.animate(clock);
    });
    snow.visible=!reduced&&p.z< -113;
    if(snow.visible){
      snow.count=Math.round(snow.instanceMatrix.count*soft(113,128,-p.z));
      flakes.forEach(([x,h,z],i)=>{
        temp.position.set(p.x+x+.55*Math.cos(clock+i),y+(h+11-t*.86%11)%11,p.z+z);
        temp.updateMatrix();snow.setMatrixAt(i,temp.matrix);
      });
      snow.instanceMatrix.needsUpdate=true;
    }
  }
  return {update,hide(){group.visible=buddy.root.visible=false}};
}
