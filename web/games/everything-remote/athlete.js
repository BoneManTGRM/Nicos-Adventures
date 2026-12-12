import * as T from 'three';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {sneakers} from './sneakers.js';
import {clamp,relative,smooth} from './play.js';

const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const Q=()=>new T.Quaternion();
const pitch=(bone,x)=>bone.rotateX(x);
const up=V(0,1,0);
function jersey(mesh,i){
  const mat=mesh.material=mesh.material.clone();
  mat.side=T.FrontSide;mat.roughness=1;mat.metalness=0;
  const ctx=document.createElement('canvas').getContext('2d');
  ctx.canvas.width=256;ctx.canvas.height=320;
  ctx.fillStyle='#fff6dc';ctx.textAlign='center';
  ctx.font='900 40px Arial';ctx.fillText(i?'MATEO':'NICO',128,50);
  ctx.font='900 200px Arial';ctx.fillText(i?'11':'07',128,235,236);
  const name=new T.CanvasTexture(ctx.canvas);
  mat.onBeforeCompile=shader=>{
    shader.uniforms.printMap={value:name};
    shader.uniforms.team={value:new T.Color(i?0x16b1b4:0xff4a26)};
    shader.vertexShader='varying vec3 inBind;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n inBind=position;');
    shader.fragmentShader='varying vec3 inBind; uniform sampler2D printMap; uniform vec3 team;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      float x=abs(inBind.x), y=inBind.y;
      if(y>0.95 && y<1.545 && x<.362 && (x<.235||y>1.29)){
        float cloth=x<.19 && y>1.0 && y<1.45 ? 1. : 1.-smoothstep(.105,.285,diffuseColor.r-diffuseColor.b);
        vec3 dye=team*1.48;
        vec2 st=vec2(.5-inBind.x/.29,(y-1.077)/.367);
        if(inBind.z<0. && min(st.x,st.y)>0. && max(st.x,st.y)<1.)
          dye=mix(dye,vec3(1.63,1.53,1.23),texture2D(printMap,st).a);
        diffuseColor.rgb*=mix(vec3(1.),dye,cloth);
      }
    `);
  };
  mesh.frustumCulled=false;mesh.castShadow=true;
}

// Orient a bone along a world-space vector without erasing the twist of
// the current walk cycle. The bone's local Y points down its length.
function point(bone,dir){
  const parent=bone.parent.getWorldQuaternion(Q());
  const current=bone.quaternion.clone().premultiply(parent);
  const delta=Q().setFromUnitVectors(up.clone().applyQuaternion(current),dir.normalize());
  bone.quaternion.copy(parent.invert().multiply(delta).multiply(current));
}
function reach(arm,target,pole,fingers){
  const [upper,lower,hand]=arm;
  const start=upper.getWorldPosition(V());
  const a=lower.getWorldPosition(V()).distanceTo(start);
  const b=hand.getWorldPosition(V()).distanceTo(lower.getWorldPosition(V()));
  const dir=target.clone().sub(start),d=clamp(dir.length(),.08,a+b-.001);
  dir.normalize();
  const along=(a*a-b*b+d*d)/(2*d);
  const elbow=dir.clone().multiplyScalar(along)
    .addScaledVector(pole.addScaledVector(dir,-pole.dot(dir)).normalize(),Math.sqrt(Math.max(0,a*a-along*along)));
  point(upper,elbow.clone());
  point(lower,dir.multiplyScalar(d).sub(elbow));
  point(hand,fingers);
}
export function athlete(gltf,i){
  const root=clone(gltf.scene);
  sneakers(root,i?0x23cfd2:0xff683a);
  jersey(root.getObjectByName('char1'),i);
  const actor=new T.Group();actor.add(root);
  root.scale.setScalar(i?1.006:1.044);
  const bones={};
  root.traverse(o=>{if(o.isBone)bones[o.name]=o});
  const mixer=new T.AnimationMixer(root);
  const [walk,run]=['walk','run'].map(k=>mixer.clipAction(gltf.animations.find(a=>a.name===k)).play());
  const arms=[-1,1].map(sign=>{
    const side=sign<0?'Right':'Left';
    return ['Arm','ForeArm','Hand'].map(k=>bones[side+k]);
  });
  const rest=Object.values(bones).map(b=>[b,b.position.clone(),b.quaternion.clone()]);
  const hip=bones.Hips,hipRest=hip.position.clone();
  function pose(s){
    const p=s.players[i],active=s.active===i,t=s.clock,a=s.age;
    const mode=active?s.phase:'mate';
    const speed=smooth(p.run*3);
    for(const [bone,pos,q] of rest){bone.position.copy(pos);bone.quaternion.copy(q)}
    const sprint=smooth((p.run-.34)/.46);
    walk.weight=speed*(1-sprint);run.weight=speed*sprint;
    walk.time=p.stride%1;
    run.time=(p.stride%1)*run.getClip().duration;
    // Sample the actual gait at the distance traveled, including rewind.
    mixer.update(0);
    const crouch=p.bend+(mode==='cross'?.06*Math.sin(a/.43*Math.PI):0);
    const bend=.14+Math.sqrt(Math.max(0,crouch)*2.5);
    const standing=1-speed;
    hip.position.x=hipRest.x;hip.position.z=hipRest.z;
    hip.position.y-=100*crouch+.65*standing;
    hip.position.y+=Math.sin(t*3.1+i)*.28*standing;
    for(const [j,side] of ['Right','Left'].entries()){
      const sign=j*2-1;
      const leg=bones[side+'UpLeg'];
      leg.rotateZ(-.094*sign*standing);
      pitch(leg,-bend*standing);pitch(bones[side+'Leg'],2*bend*standing);pitch(bones[side+'Foot'],-bend*standing);
    }
    pitch(bones.Spine02,active?.09+.36*crouch:.045);
    pitch(bones.Spine,.023*Math.sin(t*3.1+i));
    bones.Head.rotateX(-.08+.06*Math.sin(t*1.33));
    bones.Head.rotateY(.13*Math.sin(t*1.85+i));
    const b=relative(p,s.ball);
    let guide=mode==='dribble'?smooth(p.catch/.22):0;
    if(mode==='return')guide=smooth(a/.34);
    if(['gather','release','fake','dish','dunk'].includes(mode))guide=smooth(a/.12);
    if(mode==='release')guide=1;
    if(mode==='delivery'||mode==='flight')guide=1-smooth((a-.15)/.34);
    if(!active&&s.phase==='delivery')guide=smooth(a/s.passTime);
    if(mode==='loose'&&s.landing)guide=1-smooth(a/.4);
    for(const [j,arm] of arms.entries()){
      const h=j*2-1,side=h===p.hand;
      const swing=Math.sin(p.stride*2*Math.PI)*p.run;
      const wrist=V(h*.326,.99+.13*p.run+.07*h*swing,.16+h*swing*.23);
      const fingers=V(h*.04,-1,.28);
      if(active&&(side||mode==='cross')){
        const follow=['dribble','spin','cross','wave'].includes(mode);
        if(follow){
          const near=mode==='cross'?smooth(.5+h*b.x*1.95):1;
          wrist.lerp(V(b.x,b.y*.29+.927,b.z-.058),near);
          fingers.lerp(V(h*.14,-.38,.98),near);
        }
      }
      if(guide>0){
        let hand=V(h*.15,1.28,.42);
        if(mode==='flight'||mode==='loose')hand=V(h*.19,side?1.91:1.64,side?.30:.33);
        else if(mode==='delivery'&&active)hand=V(h*.18,1.33,.49);
        else if(active)hand=V(b.x+h*.116,b.y-.055,b.z-.082);
        wrist.lerp(hand,guide);
        fingers.lerp(V(-h*.29,mode==='flight'?-.5:.18,1),guide);
      }
      if(p.wave>0&&!side){
        const f=smooth(Math.min(1.35-p.wave,p.wave)/.2);
        wrist.lerp(V(h*(.42+.09*Math.sin(a*15)),1.82,.24),f);
        fingers.lerp(V(h*Math.sin(a*15)*.57,1,.1),f);
      }
      // Evaluate in the player's local space by keeping the parent at identity.
      reach(arm,wrist,V(.54*h,-.64,-.57),fingers);
    }
  }
  return {actor,draw(s){
    const p=s.players[i];
    actor.position.set(0,0,0);actor.rotation.y=0;actor.updateMatrixWorld(true);
    pose(s);
    actor.rotation.y=p.yaw;actor.position.set(p.x,p.air+.013,p.z);
  }};
}
