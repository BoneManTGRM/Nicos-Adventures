import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {buildCourt} from './court.js';
import {athlete} from './athlete.js';
import {basketball} from './basketball.js';
import {owner,clamp,mix,smooth} from './play.js';

const url='/games/everything-remote/';
function shadow(scene){
  const c=document.createElement('canvas');c.width=c.height=64;
  const g=c.getContext('2d'),grad=g.createRadialGradient(32,32,1,32,32,32);
  grad.addColorStop(0,'#130e16b3');grad.addColorStop(.45,'#1a131955');grad.addColorStop(1,'#27141800');
  g.fillStyle=grad;g.fillRect(0,0,64,64);
  const blob=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}));
  blob.rotation.x=-Math.PI/2;scene.add(blob);
  return (x,z,w,h,alpha)=>{blob.position.set(x,.011,z);blob.scale.set(w,h,1);blob.material.opacity=alpha};
}
export async function park(canvas){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(47,1,.06,80);
  const [gltf,sky]=await Promise.all([
    new GLTFLoader().loadAsync(url+'player.glb'),new T.TextureLoader().loadAsync(url+'horizon.webp')
  ]);
  sky.colorSpace=T.SRGBColorSpace;
  scene.background=sky;
  const sun=new T.DirectionalLight(0xffe2b8,2.56);
  sun.position.set(-6,9,-5);
  const fill=new T.DirectionalLight(0xffedd9,1.07);fill.position.set(3,6,4);
  scene.add(sun,fill,new T.HemisphereLight(0xfff6ec,0xc6ad9d,1.91));
  const world=buildCourt(scene),ball=basketball();
  scene.add(ball);
  const people=[0,1].map(i=>athlete(gltf,i));
  const shade=[shadow(scene),shadow(scene),shadow(scene)];
  const halo=new T.Mesh(new T.RingGeometry(.486,.51,64),new T.MeshBasicMaterial({color:0x8bffdd,depthWrite:false}));
  halo.rotation.x=-Math.PI/2;scene.add(halo);
  const marker=new T.Mesh(new T.RingGeometry(.305,.35,36),new T.MeshBasicMaterial({color:0xffd64f,depthWrite:false}));
  marker.rotation.x=-Math.PI/2;scene.add(marker);
  const ray=new T.Raycaster(),floor=new T.Plane(new T.Vector3(0,1,0),0);
  function spot(x,y){
    const rect=canvas.getBoundingClientRect();
    ray.setFromCamera(new T.Vector2(2*(x-rect.left)/rect.width-1,1-2*(y-rect.top)/rect.height),cam);
    const point=ray.ray.intersectPlane(floor,new T.Vector3());
    if(point&&Math.abs(point.x)<8.3&&Math.abs(point.z)<8.3)return point;
  }
  for(const {actor} of people)scene.add(actor);
  // Only the two people and ball cast moving shadows. Architecture and
  // foliage shading are baked into the court.
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFShadowMap;
  sun.castShadow=ball.castShadow=true;
  sun.shadow.mapSize.set(1024,1024);
  Object.assign(sun.shadow.camera,{left:-8.8,right:8.8,top:9,bottom:-9,near:.1,far:28});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias=-.00045;sun.shadow.normalBias=.012;
  scene.traverse(m=>{if(m.isMesh&&m.geometry.type==='PlaneGeometry'&&m.geometry.parameters.width>14)m.receiveShadow=true});
  let distance=0,azimuth=0,centerX,centerZ,orbit=0,wide=false;
  function resize(){
    const w=canvas.clientWidth||1,h=canvas.clientHeight||1;
    const scale=Math.min(devicePixelRatio,2,Math.sqrt(1250000/(w*h)));
    cam.aspect=w/h;
    renderer.setSize(Math.floor(w*scale),Math.floor(h*scale),false);
    cam.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(canvas);resize();
  function draw(s,dt){
    const p=owner(s),a=cam.aspect;
    let x=p.x,z=p.z;
    if(s.phase==='delivery'){
      const to=s.players[1-s.active],u=smooth(s.age/s.passTime);
      x=mix(p.x,to.x,u);z=mix(p.z,to.z,u);
    }
    const d=Math.hypot(x,z+5.5);
    const aim=Math.atan2(x,z+5.5);
    const close=1-smooth((d-.8)/3.3);
    const desired=aim*(.67+close*.32)+orbit;
    const first=centerX===undefined;
    const k=first?1:1-Math.exp(-dt*12);
    centerX=mix(centerX??x,x,k);centerZ=mix(centerZ??z,z,k);
    azimuth+=Math.atan2(Math.sin(desired-azimuth),Math.cos(desired-azimuth))*(first?1:1-Math.exp(-dt*8));
    const forward=Math.cos(azimuth),right=Math.sin(azimuth);
    const follow=s.phase==='flight'?smooth(s.age/.30):s.phase==='loose'?1-smooth(s.age/.72):0;
    const offset=clamp(.6*a,.28,.87)*(1-close*.8)*(1-follow);
    const extra=wide?2.35:0;
    const target=4.15+extra+close*.83+follow*1.74+Math.max(0,1-a)*1.2;
    distance=mix(distance,target,first?1:k);
    const altitude=2.02+extra*1.13+close*.82+follow*1.44;
    const focus=1.33+close*.56+follow*1.09;
    cam.position.set(centerX+right*distance+forward*offset,altitude,centerZ+forward*distance-right*offset);
    cam.lookAt(centerX+forward*offset,focus,centerZ-right*offset);
    // The scenic plate covers the distant mountains above the physical court.
    const width=Math.min(1,.55*a),height=1.32;
    sky.repeat.set(width,height);
    sky.offset.set(clamp(.614-.19*Math.sin(azimuth)-width*.5,0,1-width),-.543);
    people.forEach(({draw},i)=>{
      draw(s);
      const body=s.players[i];
      shade[i](body.x,body.z,1.25,.68,.68-body.air*.34);
    });
    halo.position.set(p.x,.015,p.z);
    marker.visible=!!s.target;
    if(s.target){
      marker.position.set(s.target.x,.021,s.target.z);
      marker.scale.setScalar(1+.14*Math.sin(s.clock*9));
    }
    const b=s.ball;
    ball.position.set(b.x,b.y,b.z);
    ball.rotation.set(s.clock*2.6,s.clock*1.2,p.yaw);
    shade[2](b.x,b.z,.4+b.y*.16,.34+b.y*.12,clamp(.82-b.y*.29,.1,.8));
    world.sightline(cam.position,centerX,centerZ);
    world.swish(s.net);
    renderer.render(scene,cam);
  }
  return {draw,spot,rotate(angle){orbit+=angle},reset(){orbit=0;centerX=undefined;wide=false},
    camera(){wide=!wide;orbit=0;return wide},
    project(move){
      return {x:move.x*Math.cos(azimuth)+move.z*Math.sin(azimuth),z:move.z*Math.cos(azimuth)-move.x*Math.sin(azimuth)};
    }};
}
