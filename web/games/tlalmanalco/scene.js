import {balloonCenter,makeBalloon} from './balloon.js';
import {skyRide} from './skyride.js';
import {buildGrotto} from './grotto.js';
import {addRelics} from './relics.js';
import {nextGem} from './spelunk.js';
import {puppy} from './chispa.js';
import {twilight} from './twilight.js';
import {cupArt} from './cup.js';
import {dogSpot,market,distance} from './journey.js';
import * as T from 'three';
import {peaks,volcano} from './summits.js';
import {buildNave} from './nave.js';
import {buildRidge} from './ridge.js';
import {groundLevel} from './highlands.js';
import {buildTown} from './town.js';
import {makeHero} from './hero.js';
import {makeLocal} from './locals.js';
import {bridgeY,flowers,churchDoor,landmarks,ringHeight} from './layout.js';
import {canvasMap,place} from './static.js';

const tau=2*Math.PI;
const pink='#fa4580';
function petalPath(c) {
  for(let i=0;i<8;i++) {
    c.rotate(tau/8);
    c.beginPath();c.ellipse(0,-60,29,51,0,0,tau);
    c.stroke();c.fill();
  }
}
function bloom(){
  return canvasMap(256,256,c=>{
    c.translate(128,128);
    c.lineWidth=15;c.strokeStyle='#fffbd7';c.fillStyle=pink;petalPath(c);
    c.strokeStyle=pink;c.lineWidth=1;petalPath(c);
    c.fillStyle='#ff98ad';
    for(let i=0;i<8;i++){
      c.rotate(tau/8);c.beginPath();c.ellipse(0,-52,12,26,0,0,tau);c.fill();
    }
    c.fillStyle='#ffbf15';c.strokeStyle='#fffac8';c.lineWidth=7;
    c.beginPath(); c.arc(0,0,38,0,tau);c.stroke();c.fill();
    c.fillStyle='#ffef84';c.beginPath();c.arc(-8,-10,16,0,tau);c.fill();
  });
}
function halo(){
  return canvasMap(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64);
    g.addColorStop(0,'#ffffff');g.addColorStop(.4,'#ffffffaa');g.addColorStop(1,'#ffffff00');
    c.fillStyle=g;c.fillRect(0,0,128,128);
  });
}
export function stage(canvas,reduce) {
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(52,1,.08,170);
  scene.fog=new T.FogExp2(0xfff3df,.0145);scene.background=new T.Color(0x60bded);
  renderer.shadowMap.enabled=true; renderer.shadowMap.type=T.PCFShadowMap;
  renderer.shadowMap.autoUpdate=false; renderer.shadowMap.needsUpdate=true;
  const sun=new T.DirectionalLight(0xffedc0,2.16);
  sun.position.set(-24,38,17);sun.target.position.set(0,0,4);
  sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-37,right:37,top:37,bottom:-37,near:.5,far:100});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias=.036; sun.shadow.bias=-.00025; sun.shadow.radius=2;
  const hemi=new T.HemisphereLight(0xfffafa,0xffdbd3,1.97);
  scene.add(sun,sun.target,hemi);
  const {sky,water,reveal,animateValley}=buildTown(scene);
  const animateVolcano=volcano(sky);
  const lights=twilight(scene,sky,sun,hemi,reduce);
  const drawCup=cupArt(scene,reduce);
  let ridge,night;
  function lighting(p,t,dt,story,celebrate){
    const goal=story.night?1:0;
    night=reduce||night===undefined?goal:T.MathUtils.clamp(goal,night-dt*.86,night+dt*.86);
    lights(t,dt,night,celebrate,p);
  }
  const lookoutCam=new T.PerspectiveCamera(38,1,.1,170);
  lookoutCam.position.set(0,13,9);
  lookoutCam.rotation.x=.143;
  const hero=makeHero();scene.add(hero.root);
  const soft=halo(), blossom=bloom();
  function shadow(size) {
    const shadow=new T.Mesh(new T.PlaneGeometry(size,size),
      new T.MeshBasicMaterial({map:soft,color:0x531637,transparent:true,opacity:.54,depthWrite:false}));
    shadow.rotation.x=-Math.PI/2; scene.add(shadow);
    return shadow;
  }
  const feet=shadow(1.46);
  const dog=puppy(),pawShadow=shadow(1.22);
  scene.add(dog.root);
  const paw=place(scene,new T.Sprite(new T.SpriteMaterial({
    map:canvasMap(128,128,c=>{
      c.fillStyle='#fff7c9';c.beginPath();c.arc(64,60,54,0,tau);c.fill();
      c.strokeStyle='#782a43';c.lineWidth=5;c.stroke();
      c.fillStyle='#d84738';
      for(const [x,y,w,h,r] of [[64,76,25,20,0],[29,55,9,13,-.46],[51,34,10,14,-.2],[77,34,10,14,.2],[99,55,9,13,.46]]){
        c.beginPath();c.ellipse(x,y,w,h,r,0,tau);c.fill();
      }
    }),transparent:true,depthWrite:false
  })),0,2,0,.88);
  let lastDogMode;
  function walkDog(p,s,t,dt,cup){
    const follows=s.quest===2||(s.quest===3&&s.pet);
    const home=s.quest===3&&!s.pet;
    const fixed=home?{x:market.x+1.45,z:market.z+.26}:dogSpot;
    const pos=dog.root.position;
    const showing=!cup&&(follows||distance(fixed,p)<29);
    dog.root.visible=pawShadow.visible=showing;
    paw.visible=!cup&&(s.quest<2&&distance(p,dogSpot)<20||s.quest===2&&distance(p,market)<20);
    if(paw.visible){
      const target=s.quest===2?market:dogSpot;
      paw.position.set(target.x,(s.quest===2?2.6:1.8)+(reduce?0:.1*Math.cos(t*3)),target.z);
    }
    if(!showing){lastDogMode=null;return}
    const run=p.speed>.1&&p.pose<=0;
    const side=.99,back=run?1.05:-.04;
    const a=p.yaw;
    const goal=follows?{x:p.x+side*Math.cos(a)+back*Math.sin(a),z:p.z-side*Math.sin(a)+back*Math.cos(a)}:fixed;
    // Approach a spot beside El Rayo, snapping only across fast travel.
    if(distance(goal,pos)>6||lastDogMode==null||!follows)pos.set(goal.x,0,goal.z);
    lastDogMode=s.quest;
    const d=distance(goal,pos),k=Math.min(1-Math.exp(-6*dt),7*dt/Math.max(.01,d));
    const angle=d>.23?Math.atan2(goal.x-pos.x,goal.z-pos.z):
      (follows&&!run?p.yaw-.22:distance(pos,p)<6?Math.atan2(p.x-pos.x,p.z-pos.z):.65);
    const turn=angle-dog.root.rotation.y;
    dog.root.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-9*dt));
    pos.x+=(goal.x-pos.x)*k;pos.z+=(goal.z-pos.z)*k;
    pos.y=groundLevel(pos.x,pos.z)+bridgeY(pos.z)+ringHeight(pos.x,pos.z);
    pawShadow.position.copy(pos);pawShadow.position.y+=.028;
    dog.animate(t,dt,Math.min(1,d),p.pose>0||(!follows&&distance(pos,p)<3));
  }
  const locals=[
    ['dog',2.35,10.55,-.76],['vendor',-3.6,8.2,.64],['cat',-3.15,11.75,.12],
    ['musician',-3.5,-1.2,1.13],['vendor',-12.8,3.65,.1],['cat',8,-8.76,.4],
    ['musician',12.6,-2,-1.2],['dog',-3,-10,.72],
    ['musician',-2,-33.1,.42],['dog',2.8,-32.4,-.7],['cat',-43,-.9,.7],
    ['vendor',-37,.13,-.75],['cat',44,1.43,-.57],
    ['musician',5.2,43,-1.1],['vendor',-5.1,45,1.4],['dog',-5.3,48,1.45],
  ].map(([kind,x,z,a],i)=>{
    const actor=makeLocal(kind,i+1);
    place(scene,actor.root,x,0,z,1,a);
    const sh=shadow(1.5);sh.position.set(x,.03,z);
    return {...actor,a,sh};
  });
  const icon=new T.SpriteMaterial({map:blossom,transparent:true,depthWrite:false});
  const glow=new T.SpriteMaterial({map:soft,color:0xffde62,opacity:.7,transparent:true,blending:T.AdditiveBlending,depthWrite:false});
  const stars=canvasMap(64,64,c=>{
    c.fillStyle='white';c.beginPath();
    for(const [x,y] of [[32,0],[39,24],[64,32],[39,40],[32,64],[25,40],[0,32],[25,24]])c.lineTo(x,y);
    c.fill();
  });
  const spark=new T.SpriteMaterial({map:stars,color:0xfffbab,transparent:true,depthWrite:false});
  const items=flowers.map(f=>{
    const group=place(scene,new T.Group(),f.x,0,f.z);
    const light=place(group,new T.Sprite(glow),0,0,0,2.3);
    const face=place(group,new T.Sprite(icon.clone()),0,0,0,1.06);
    face.renderOrder=3;
    const ring=place(group,new T.Mesh(new T.RingGeometry(.49,.55,36),new T.MeshBasicMaterial({color:0xfffea5,side:T.DoubleSide})),0,.03,0);
    ring.rotation.x=-Math.PI/2;
    const sparks=Array.from({length:5},()=>place(group,new T.Sprite(spark),0,0,0,.25));
    return {face,light,sparks,group};
  });
  const dust=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial(),220);
  const temp=new T.Object3D();
  const petals=Array.from({length:dust.count},(_,i)=>{
    dust.setColorAt(i,new T.Color([0xff9ddd,0xfff797,0xeeb3fe,0xfff6ac][i%4]));
    return [Math.random()*32-16,Math.random()*10,Math.random()*37-16];
  });
  dust.frustumCulled=false;if(!reduce)scene.add(dust);
  let particles=[];
  const spray=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial(),100);
  spray.frustumCulled=false;spray.count=0;scene.add(spray);
  function burst(x,z,win){
    if(reduce)return;
    particles=Array.from({length:win?100:32},(_,i)=>{
      spray.setColorAt(i,new T.Color([0xffb517,0xff3d89,0x12d2c5,0xffead1,0xc764ff][i%5]));
      const a=Math.random()*tau,v=.9+Math.random()*(win?4:2);
      return {x,y:groundLevel(x,z)+1.15,z,vx:Math.sin(a)*v,vy:Math.random()*4+(win?5:2),vz:Math.cos(a)*v};
    });
    spray.instanceColor.needsUpdate=true;
  }
  let nativeRatio,flightRatio,slowFrames=0;
  function resize(){
    camera.aspect=innerWidth/innerHeight;
    camera.fov=T.MathUtils.clamp(70-10*camera.aspect,55,65);
    camera.updateProjectionMatrix();
    lookoutCam.aspect=camera.aspect;
    lookoutCam.fov=Math.max(30,Math.atan(.303/camera.aspect)*360/Math.PI);
    lookoutCam.updateProjectionMatrix();
    nativeRatio=Math.min(devicePixelRatio,2,Math.sqrt(1900000/(innerWidth*innerHeight)));
    flightRatio=nativeRatio;slowFrames=0;
    renderer.setPixelRatio(nativeRatio);
    renderer.setSize(innerWidth,innerHeight,false);
  }
  resize(); window.addEventListener('resize',resize);
  let nave;
  const indoorCamera=new T.PerspectiveCamera(69,1,.075,60);
  function drawNave(p,t,dt){
    nave??=buildNave();
    if(hero.root.parent!==nave.scene)nave.scene.add(hero.root,feet);
    const {x,z,yaw,pitch,jump}=p;
    const sn=Math.sin(yaw),cs=Math.cos(yaw);
    // Retract the camera before it can pass behind the stone walls.
    const limitX=((sn>=0?5.81:-5.81)-x)/sn;
    const limitZ=((cs>=0?15.1:-11.1)-z)/cs;
    const distance=Math.min(5.2,Math.abs(limitX),Math.abs(limitZ));
    const close=p.firstPerson||distance<3.15;
    const d=close?0:distance;
    indoorCamera.aspect=camera.aspect;
    indoorCamera.fov=camera.aspect<.85?76:67;
    indoorCamera.updateProjectionMatrix();
    indoorCamera.position.set(x+d*sn,close?1.68+jump:1.04+d*.244+jump*.27,z+d*cs);
    indoorCamera.rotation.set(.052-pitch,yaw,0,'YXZ');
    hero.root.visible=feet.visible=!close;
    hero.root.position.set(x,jump,z);hero.root.rotation.y=p.angle;
    hero.animate(t,dt,p.speed,jump,p.pose>0);
    feet.position.set(x,.038,z);feet.rotation.x=-Math.PI/2;
    feet.material.opacity=.57-.21*jump;
    nave.animate(t);
    renderer.render(nave.scene,indoorCamera);
  }
  // Reuse the same renderer, hero and companion across scenes.
  let cave,drawRelics,ride,balloon;
  const lens=new T.PerspectiveCamera(65,1,.08,175);
  function ringAt(f,x,y){
    const g=f.gates[f.index];
    if(!g||f.course!=='tour'||f.intro>0)return null;
    // Pick on the actual plane of the visible hoop, in either camera.
    // Include the gold rays and a little margin for small hands.
    const rect=canvas.getBoundingClientRect();
    const ray=new T.Vector3((x-rect.left)*2/rect.width-1,1-(y-rect.top)*2/rect.height,.5)
      .unproject(lens).sub(lens.position);
    if(ray.z>=0)return null;
    const hit=ray.multiplyScalar((g.z-lens.position.z)/ray.z).add(lens.position);
    return Math.hypot(hit.x-g.x,hit.y-g.y-balloonCenter)<=f.radius*1.34+.32?f.index:null;
  }
  function setLens(fov){
    if(lens.fov===fov&&lens.aspect===camera.aspect)return;
    lens.aspect=camera.aspect;lens.fov=fov;lens.updateProjectionMatrix();
  }
  function endRide(){
    if(!balloon?.root.visible)return;
    if(renderer.getPixelRatio()!==nativeRatio)renderer.setPixelRatio(nativeRatio);
    flightRatio=nativeRatio;slowFrames=0;
    ride(null,0,0);balloon.root.visible=false;
    scene.add(hero.root,dog.root,feet,pawShadow);
    feet.visible=true;
    scene.fog.density=.0145;
    lastDogMode=null;
  }
  function flight(f,t,dt,s,celebrate,postcard=false){
    if(!balloon){
      balloon=makeBalloon();scene.add(balloon.root);
      ride=skyRide(scene,reduce);
    }
    // The elevated view draws most of the valley at once. Only step down
    // on sustained slow frames, once per flight, and keep photos sharp.
    if(!postcard&&flightRatio===nativeRatio&&nativeRatio>1){
      slowFrames=Math.max(0,slowFrames+(dt>1/28?1:-2));
      if(slowFrames>=15)flightRatio=Math.max(1,.75*nativeRatio);
    }
    const ratio=postcard?nativeRatio:flightRatio;
    if(renderer.getPixelRatio()!==ratio)renderer.setPixelRatio(ratio);
    if(hero.root.parent!==balloon.basket)balloon.basket.add(hero.root,dog.root);
    balloon.root.visible=hero.root.visible=true;
    const {skyDrop,turn}=balloon.frameCamera(f,lens,camera.aspect,dt,reduce,postcard);
    balloon.animate(t,dt,f.drive,f.lift,reduce,f.boosting);
    hero.dress(s.style,!!s.best);
    hero.root.position.set(-.34,.01,0);
    hero.root.rotation.y=T.MathUtils.lerp(Math.PI,.28,turn);
    hero.animate(t,dt,0,0,postcard||f.done);
    dog.root.visible=s.quest===2||(s.quest===3&&s.pet);
    dog.root.position.set(.71,.39,0);dog.root.rotation.y=.25;
    if(dog.root.visible)dog.animate(t,dt,0,f.done);
    pawShadow.visible=paw.visible=feet.visible=dust.visible=spray.visible=false;
    drawCup(null,t,dt);
    for(const a of locals)a.root.visible=a.sh.visible=false;
    for(const item of items)item.group.visible=false;
    lighting(f,t,dt,s,celebrate);
    scene.fog.density=.0113;
    sky.position.copy(lens.position);
    sky.position.y-=skyDrop;
    animateVolcano(t,reduce,0);
    reveal(f,lens.position,true);
    ridge??=buildRidge(scene);
    ridge.update(f,lens,balloon.root.position.y,t,reduce,true);
    animateValley(reduce?0:t);water.offset.x=-t*.037;
    ride(f,t,postcard);
    renderer.render(scene,lens);
  }
  function grotto(c,t,dt,s){
    endRide();
    if(!cave){
      cave=buildGrotto(reduce);drawRelics=addRelics(cave.scene,reduce);
    }
    const q=c.player,{x,z,yaw,pitch,jump}=q;
    if(hero.root.parent!==cave.scene){
      cave.scene.add(hero.root,feet,dog.root,pawShadow);
      dog.root.position.set(x+1,0,z);lastDogMode=null;
    }
    hero.dress(s.style,!!s.best);
    cave.update(t,dt,c.lit);drawRelics(t,dt,c);
    const sn=Math.sin(yaw),cs=Math.cos(yaw);
    const side=(sn>=0?11.4:-11.4)-x,depth=(cs>=0?17.8:-14.1)-z;
    const d=Math.min(5.7,side/sn,depth/cs);
    const near=d<3;
    setLens(camera.aspect<.75?69:63);
    if(c.open){
      lens.position.set(0,2.48,-6.95);lens.lookAt(0,1.66,-12);
    }else{
      lens.position.set(x+(near?0:sn*d),near?1.7+jump:1.75+d*.24+jump*.3,z+(near?0:cs*d));
      lens.rotation.set((near?0:-.14)-pitch,yaw,0,'YXZ');
    }
    feet.visible=hero.root.visible=!c.open&&!near;
    feet.position.set(x,.044,z);feet.rotation.x=-Math.PI/2;feet.material.opacity=.54;
    hero.root.position.set(x,jump,z);hero.root.rotation.y=q.angle;
    hero.animate(t,dt,q.speed,jump,q.pose>0);
    dog.root.visible=pawShadow.visible=c.buddy&&!c.open;
    if(dog.root.visible){
      const v=dog.root.position,target=nextGem(c);
      const lead=c.following?Math.min(2.2,distance(target,q))/Math.max(.1,distance(target,q)):0;
      const a=x+(target.x-x)*lead+(lead?.93:.99)*cs;
      const b=z+(target.z-z)*lead-(lead?.93:.99)*sn;
      const dx=a-v.x,dz=b-v.z,k=1-Math.exp(-7*dt);
      v.set(T.MathUtils.clamp(v.x+k*dx,-11.4,11.4),0,Math.max(-14.45,v.z+k*dz));
      pawShadow.position.set(v.x,.048,v.z);
      dog.root.rotation.y=Math.hypot(dx,dz)>.21?Math.atan2(dx,dz):yaw-.26;
      dog.animate(t,dt,Math.min(1,Math.hypot(dx,dz)),q.pose>0);
    }
    renderer.render(cave.scene,lens);
  }
  function draw(p,t,dt,story={},cup=null,celebrate=false) {
    endRide();
    if(dog.root.parent!==scene){scene.add(dog.root,pawShadow);lastDogMode=null}
    spray.visible=true;
    hero.dress(story.style||'rayo',!!story.best);
    if(p.inside){drawNave(p,t,dt);return}
    if(hero.root.parent!==scene)scene.add(hero.root,feet);
    hero.root.visible=feet.visible=true;
    const {x,z,yaw,jump,speed,angle,win,collected,pose}=p;
    const y=bridgeY(z)+ringHeight(x,z)+groundLevel(x,z);
    hero.root.position.set(x,y+jump,z);hero.root.rotation.y=angle;
    hero.animate(t,dt,speed,jump,win||pose>0);
    feet.position.set(x,y+.034,z);
    feet.rotation.x=-Math.PI/2+(bridgeY(z)>0?.148*Math.sin((z-20.5)*Math.PI/11):0);
    feet.material.opacity=.63-.25*jump;
    // Ease the framing up to the bell tower as the player approaches the church.
    const porch=(1-T.MathUtils.smoothstep(Math.hypot(x-churchDoor.x,z-churchDoor.z),6,10))
      * Math.max(0,Math.cos(yaw))**6;
    let scenic=0,millFrame=0;
    for(let i=0;i<3;i++){
      const f=landmarks[i];
      const distance=Math.hypot(x-f.x,z-f.z);
      const facing=(1-T.MathUtils.smoothstep(distance,3,9))*Math.max(0,Math.cos(yaw))**4;
      scenic=Math.max(scenic,facing);
      if(i===1)millFrame=facing*T.MathUtils.clamp((.82-camera.aspect)*3,0,1);
    }
    const deck=(1-T.MathUtils.smoothstep(Math.hypot(x,z+132),4,11));
    const cabin=(1-T.MathUtils.smoothstep(Math.hypot(x-31,z+81),4,9))*Math.max(0,Math.cos(yaw))**4;
    const lake=(1-T.MathUtils.smoothstep(Math.hypot(x+29,z+76),3,10))*Math.max(0,Math.cos(yaw))**4;
    const climb=T.MathUtils.smoothstep(-z,49,68);
    const zoom=1+.19*deck;
    if(zoom!==camera.zoom){camera.zoom=zoom;camera.updateProjectionMatrix()}
    const dist=2.36*deck+3.64*cabin+1.75*lake+6.3*millFrame+2.95*scenic+(camera.fov<60?6.35:5.45)+1.72*porch;
    const cx=x+Math.sin(yaw)*dist,cz=z+Math.cos(yaw)*dist;
    const cy=Math.max(y+2.83+2.4*millFrame+.92*lake+jump*.36,groundLevel(cx,cz)+1.18);
    camera.position.set(cx,cy,cz);
    camera.rotation.set(-.113+.20*porch+.196*scenic-.107*millFrame+.12*cabin+.065*deck-.019*lake-p.pitch,yaw,0,'YXZ');
    if(cup){
      const d=Math.max(11.9,4.94/(Math.tan(camera.fov*Math.PI/360)*camera.aspect)+2.55);
      camera.position.set(0,.35+d*.846,46.48+d*.533);
      camera.lookAt(0,.35,46.48);
    }
    sky.position.copy(camera.position);
    lighting(p,t,dt,story,celebrate);
    walkDog(p,story,t,dt,cup);
    drawCup(cup,t,dt);
    animateVolcano(t,reduce,0);
    reveal(p,camera.position);
    if(!ridge&&(p.z< -10||p.sightings===7))ridge=buildRidge(scene);
    ridge?.update(p,camera,y,t,reduce);
    animateValley(reduce?0:t);
    water.offset.x=-t*.037;
    locals.forEach(({root,animate,a,sh},i)=>{
      const dx=x-root.position.x,dz=z-root.position.z;
      root.visible=sh.visible=dx*dx+dz*dz<26**2;
      if(!root.visible)return;
      const close=Math.hypot(dx,dz)<4.2;
      const turn=(close?Math.atan2(dx,dz):a)-root.rotation.y;
      root.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-7*dt));
      animate(t+.74*i,false,close);
    });
    items.forEach(({face,group,light,sparks},i)=>{
      group.visible=!(collected&(1<<i));
      if(!group.visible)return;
      light.position.y=face.position.y=1.16+Math.sin(t*2.8+i)*.1;
      face.material.rotation=Math.sin(t*2+i)*.14;
      sparks.forEach((s,k)=>{
        const a=t*1.45+k*tau/5;
        s.position.set(.7*Math.cos(a),1.16+Math.sin(a*2)*.68,Math.sin(a)*.5);
        s.scale.setScalar(.155+.105*Math.sin(t*5+k));
      });
    });
    dust.visible=!cup&&climb<.91&&night<.72;
    if(!reduce&&dust.visible){
      petals.forEach(([u,v,w],i)=>{
        temp.position.set(x+u+Math.sin(t+v)*.42,(v+10-t*.52%10)%10,w+z);
        temp.rotation.set(i+t,i*t*.07,w+t); temp.scale.set(.035,.022,.008);
        temp.updateMatrix();dust.setMatrixAt(i,temp.matrix);
      });
      dust.instanceMatrix.needsUpdate=true;
    }
    spray.count=particles.length;
    particles.forEach((b,i)=>{
      b.x+=b.vx*dt;b.z+=b.vz*dt;b.y+=b.vy*dt;b.vy-=dt*9;
      temp.position.set(b.x,b.y,b.z);temp.rotation.set(i+6*t,i*3+t,4*t);
      temp.scale.set(.065,.135,.023);temp.updateMatrix();spray.setMatrixAt(i,temp.matrix);
    });
    if(particles.length){spray.instanceMatrix.needsUpdate=true;particles=particles.filter(b=>b.y>groundLevel(b.x,b.z))}
    renderer.render(scene,camera);
  }
  function outlook(t,eruption,markers,p,dt,story,celebrate){
    lighting(p,t,dt,story,celebrate);
    ridge?.hide();
    sky.position.copy(lookoutCam.position);
    animateVolcano(t,reduce,eruption);
    reveal(lookoutCam.position,lookoutCam.position);
    dust.visible=false;
    renderer.render(scene,lookoutCam);
    dust.visible=true;
    peaks.forEach((peak,i)=>{
      const screen=peak.clone().add(sky.position).project(lookoutCam);
      markers[i].style.left=(screen.x+1)*50+'%';
      markers[i].style.top=(1-screen.y)*50+'%';
    });
  }
  return {draw,burst,outlook,flight,grotto,ringAt};
}
