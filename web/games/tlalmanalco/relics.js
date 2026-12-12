import * as T from 'three';
import {bake,box,drum,paint,place} from './static.js';

export const gems=[{x:-8,z:-5},{x:8,z:2},{x:0,z:-11}];
export const chest={x:0,z:-12};

const tau=Math.PI*2,gold=0xffca35,brass=0xcc6517,shine=0xfff6a0,ink=0x211337;
const jade=0x00aa70,aqua=0x55ffe1,ruby=0xd51a36;
const cuts=[
  [0x87063d,0xef0063,0xff3395,0xff88c3,0xffdbec],
  [0xad3300,0xf86200,0xffaf11,0xffdc32,0xfff59d],
  [0x14268e,0x036df7,0x00ddea,0x55ffed,0xeefffe]
];
const bead=new T.OctahedronGeometry(1);

function stud(parent,color,x,y,z,r){
  return place(parent,new T.Mesh(bead,paint(color)),x,y,z,r);
}
function panel(parent,color,vertices,z){
  const shape=new T.Shape(vertices.map(([x,y])=>new T.Vector2(x,y)));
  place(parent,new T.Mesh(new T.ShapeGeometry(shape),paint(color)),0,0,z);
}
// Each rigid assembly is a single mesh, including the moving lid.
function assembled(parent,build){
  const parts=new T.Group(),pivot=new T.Group();
  build(parts);
  bake(parts,pivot,true);
  pivot.children[0].castShadow=false;
  parent.add(pivot);
  return pivot;
}

function pedestal(g,colors){
  drum(g,ink,0,.08,0,.83,.92,.16);
  drum(g,brass,0,.17,0,.84,.86,.08);
  drum(g,gold,0,.21,0,.82,.85,.05);
  drum(g,0x473566,0,.34,0,.64,.71,.26);
  drum(g,brass,0,.49,0,.79,.65,.11);
  drum(g,gold,0,.56,0,.79,.8,.05);
  drum(g,ink,0,.589,0,.72,.72,.02);
  drum(g,colors[1],0,.6,0,.6,.62,.02);
  drum(g,colors[3],0,.61,0,.46,.49,.02);
  for(let i=0;i<12;i++){
    const side=place(g,new T.Group(),0,0,0,1,(i+.5)*tau/12);
    stud(side,gold,0,.34,.662,.116);
    stud(side,colors[2],0,.34,.725,.078);
    const ornament=stud(side,i%2?shine:gold,0,.61,.69,1);
    ornament.scale.set(.091,i%2?.086:.19,.108);
  }
}

// Alternate the table, crown, girdle and tip facets so a gem never goes
// dark when it spins away from the cave lights.
function jewel(parent,i){
  const palette=cuts[i],n=[6,8,5][i],pos=[],rgb=[];
  function facet(a,b,c,k){
    pos.push(...a,...b,...c);
    const color=new T.Color(palette[k]);
    for(let p=0;p<3;p++)rgb.push(color.r,color.g,color.b);
  }
  function point(k,y,r){return [Math.sin(k*tau/n)*r,y,Math.cos(k*tau/n)*r]}
  for(let j=0;j<n;j++){
    const tip=[0,-.76,0],a=point(j,.06,.61),b=point(j+1,.06,.61);
    const c=point(j+.5,.19,.6),d=point(j+1.5,.19,.6);
    const e=point(j+1,.55,.32),f=point(j,.55,.32);
    const m=point(j+.29,-.18,.48);
    facet(tip,a,m,j%2?2:0);facet(tip,m,b,j%2?1:3);facet(m,a,b,2);
    facet(a,b,c,j%2?4:3);facet(b,c,d,1);
    facet(c,d,e,j%3?2:4);facet(c,e,f,j%2?3:4);
    facet(f,e,[0,.65,0],j%2?4:3);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  return place(parent,new T.Mesh(geo,mat),0,1.84,0);
}

function coffer(g){
  box(g,ink,0,.44,0,2.17,.84,1.3);
  for(const sign of [-1,1]){
    for(let i=0;i<3;i++){
      const tint=i%2?0x008779:0x00a38a;
      box(g,tint,0,.246+i*.21,sign*.656,2.1,.195,.031);
      box(g,tint,sign*1.09,.246+i*.21,0,.03,.195,1.28);
    }
    for(const x of [.76,1.046]){
      box(g,brass,sign*x,.45,0,.159,.79,1.408);
      box(g,gold,sign*x,.45,0,.1,.81,1.422);
      for(let i=0;i<3;i++)stud(g,shine,sign*x,.25+i*.2,.721,.046);
    }
    const lock=place(g,new T.Group(),sign*.4,.46,.69);
    panel(lock,ink,[[-.25,0],[0,.188],[.25,0],[0,-.188]],0);
    panel(lock,gold,[[-.21,0],[0,.15],[.21,0],[0,-.15]],.009);
    stud(lock,ruby,0,0,.019,.101);
  }
  for(const y of [.1,.82]){
    box(g,brass,0,y,0,2.324,.15,1.443);
    box(g,gold,0,y+.021,0,2.35,.075,1.462);
  }
  box(g,0x801334,0,.902,0,2.02,.04,1.18);
  box(g,ink,0,.61,.74,.43,.535,.096);
  box(g,gold,0,.61,.792,.36,.45,.035);
  stud(g,ruby,0,.618,.824,.167);
  stud(g,0xffbb87,-.033,.665,.936,.041);
  for(let i=0;i<26;i++){
    const x=.89*Math.sin(i*4),z=.45*Math.cos(i*1.4);
    drum(g,i%2?gold:shine,x,.939+.034*(i%3),z,.108,.116,.06,8);
  }
  cuts.forEach((c,i)=>stud(g,c[2],(i-1)*.46,1,.1*Math.sin(i*2),.16));
}

function lid(g){
  // Pivot is the hinge at the back edge of the coffer.
  const cap=place(g,new T.Group(),0,0,.646);
  const arch=(tint,width,r,x)=>{
    const geo=new T.CylinderGeometry(r,r,width,12,1,false,0,Math.PI);
    const part=place(cap,new T.Mesh(geo,paint(tint)),x,0,0);
    part.rotation.z=Math.PI/2;
  };
  arch(0xa61a37,2.21,.65,0);
  arch(ruby,1.95,.668,0);
  for(const sign of [-1,1]){
    for(const x of [.76,1.046]){
      arch(brass,.163,.688,sign*x);
      arch(gold,.106,.706,sign*x);
      for(let i=1;i<6;i++)stud(cap,shine,sign*x,.712*Math.sin(i*.5),.712*Math.cos(i*.5),.047);
    }
    stud(cap,gold,sign*1.1,.26,0,.187);
    stud(cap,jade,sign*1.2,.26,0,.111);
  }
  arch(gold,.15,.704,0);
  box(cap,gold,0,.041,0,2.316,.11,1.46);
  box(cap,ink,0,-.021,0,2.041,.036,1.154);
  box(cap,0xa1293a,0,-.048,0,1.91,.028,1.048);
  stud(cap,gold,0,-.052,0,.36).scale.y=.09;
  stud(cap,aqua,0,-.107,0,.225).scale.y=.075;
}

// Curved jade mask, raised brows and paired fans of gold-edged feathers.
function sunMask(g){
  const oval=new T.SphereGeometry(1,20,14);
  place(g,new T.Mesh(oval,paint(jade)),0,0,0).scale.set(.64,.723,.435);
  const band=drum(g,gold,0,.314,0,.548,.624,.136,20);
  band.scale.z=.69;
  for(const side of [-1,1]){
    const h=place(g,new T.Group(),0,0,0);
    h.scale.x=side;
    const wing=place(h,new T.Group(),.46,-.064,.01,1,.27);
    for(let i=2;i>=0;i--){
      const blade=place(wing,new T.Group(),0,-.115*i,0,1-i*.11);
      blade.rotation.z=-i*.2;
      panel(blade,ink,[[-.12,.021],[.12,.39],[.88,.695],[.689,.232],[.26,-.062]],.04*i);
      panel(blade,gold,[[-.063,.028],[.14,.356],[.835,.657],[.665,.253],[.25,-.038]],.04*i+.01);
      panel(blade,i===1?jade:aqua,[[.087,.11],[.22,.303],[.732,.561],[.572,.269],[.247,.046]],.04*i+.02);
      panel(blade,0x007c7e,[[.115,.093],[.699,.54],[.464,.214],[.243,.066]],.04*i+.03);
    }
    const face=place(h,new T.Group(),0,0,.537,1,.37);
    panel(face,ink,[[0,.149],[.734,.361],[.59,.019],[.693,.04],[.403,-.287],[.126,-.194]],0);
    panel(face,gold,[[.035,.126],[.68,.306],[.536,-.01],[.614,0],[.38,-.25],[.145,-.167]],.012);
    panel(face,ink,[[.1,.062],[.526,.168],[.463,-.065],[.316,-.135],[.158,-.081]],.022);
    panel(face,0xfffeca,[[.148,.029],[.441,.086],[.382,-.034],[.295,-.066],[.177,-.036]],.032);
    panel(face,ink,[[.075,-.188],[.36,-.295],[.515,-.213],[.26,-.565],[.159,-.493],[.22,-.371]],-.055);
    panel(face,gold,[[.127,-.235],[.357,-.327],[.444,-.284],[.254,-.516],[.196,-.487],[.259,-.368]],-.039);
    panel(face,shine,[[.08,.105],[.49,.258],[.386,.203]],.015);
  }
  panel(g,gold,[[-.114,.472],[0,.68],[.114,.472],[0,.324]],.397);
  panel(g,ink,[[-.213,-.336],[0,-.358],[.213,-.336],[.111,-.491],[0,-.525],[-.111,-.491]],.415);
  panel(g,0xfffeed,[[-.153,-.376],[0,-.395],[.153,-.376],[.096,-.441],[0,-.456],[-.096,-.441]],.428);
  stud(g,gold,0,.29,.45,.221).scale.y=.299;
  stud(g,ruby,0,.31,.55,.146).scale.y=.181;
  stud(g,shine,-.026,.36,.655,.031);
  stud(g,gold,0,-.078,.538,.086).scale.y=.152;
}

function glowMap(){
  const size=64,rgba=new Uint8Array(size*size*4);
  for(let i=0;i<size*size;i++){
    const d=Math.hypot(i%size-31.5,Math.floor(i/size)-31.5)/32;
    rgba.set([255,255,255,255*Math.max(0,1-d)**2],4*i);
  }
  const texture=new T.DataTexture(rgba,size,size);
  texture.magFilter=T.LinearFilter;
  texture.needsUpdate=true;
  return texture;
}

export function addRelics(scene,reduce){
  const map=glowMap();
  function halo(parent,color,width){
    const mat=new T.SpriteMaterial({color,transparent:true,depthWrite:false,map,blending:T.AdditiveBlending});
    return place(parent,new T.Sprite(mat),0,0,0,width);
  }
  const crystals=gems.map(({x,z},i)=>{
    const group=place(scene,new T.Group(),x,0,z);
    assembled(group,g=>pedestal(g,cuts[i]));
    const glow=halo(group,cuts[i][2],3.7);
    return {group,gem:jewel(group,i),glow,age:9};
  });
  const treasure=place(scene,new T.Group(),chest.x,0,chest.z);
  assembled(treasure,coffer);
  const top=assembled(treasure,lid);
  top.position.set(0,.922,-.646);
  const prize=assembled(treasure,sunMask);
  // The gold catches the light pouring out of the chest, even against
  // the backlit sun disc. Brighten the mask alone without a point light.
  const pigment=prize.children[0].geometry.attributes.color.array;
  for(let i=0;i<pigment.length;i++)pigment[i]*=1.6;
  const aura=halo(treasure,0xffc645,5.6);
  const colors=[0xffdcf2,0xfff0b3,0xc6ffff,0xffec91].map(c=>new T.Color(c));
  const sparks=new T.InstancedMesh(bead,new T.MeshBasicMaterial(),112);
  sparks.frustumCulled=false;
  scene.add(sparks);
  const temp=new T.Object3D();
  function glint(x,y,z,r,i){
    temp.position.set(x,y,z);
    temp.scale.set(r,2*r,r);
    temp.updateMatrix();
    sparks.setMatrixAt(sparks.count,temp.matrix);
    sparks.setColorAt(sparks.count++,colors[i]);
  }
  let lastLit,age=0;
  return function draw(t,dt,{lit,open,player,trail}){
    if(reduce)t=0;
    sparks.count=0;
    treasure.visible=lit===7;
    let next,target=Infinity;
    crystals.forEach(({group,gem,glow},i)=>{
      const bit=1<<i,litUp=!!(lit&bit),crystal=crystals[i];
      if(lastLit!==undefined&&litUp&&!(lastLit&bit)&&!reduce)crystal.age=0;
      else crystal.age+=dt;
      group.visible=!(i===2&&treasure.visible);
      if(!group.visible&&crystal.age>.88)return;
      const f=litUp?Math.min(1,crystal.age*1.7):0;
      const pulse=Math.sin(t*2.5+i);
      gem.scale.setScalar(1-.69*f);
      gem.position.y=(1.84+pulse*.14)*(1-f)+.83*f+.6*Math.sin(f*Math.PI);
      gem.rotation.y=t*(1.1-f*.8)+i+f*tau;
      glow.position.y=gem.position.y;
      glow.material.opacity=.83-.5*f+.14*pulse;
      const {x,z}=gems[i];
      if(!litUp){
        const d=Math.hypot(player.x-x,player.z-z);
        if(d<target){target=d;next=gems[i]}
      }
      if(litUp&&crystal.age>.88)return;
      const a=litUp?crystal.age:0;
      for(let k=0;k<17;k++){
        const angle=k*2.4+t*.83,r=.7+1.9*a+.23*Math.cos(k);
        const y=litUp?1.5+a*(2.6+2*Math.cos(k))-2.8*a*a:.73+((t*.53+k*.61)%2.15);
        glint(x+Math.sin(angle)*r,y,z+Math.cos(angle)*r,(.038+.021*Math.cos(k+5*t))*(1-a),i);
      }
    });
    lastLit=lit;
    age=treasure.visible&&open?Math.min(1,age+dt*1.16):0;
    if(treasure.visible){
      const f=reduce&&open?1:age;
      top.rotation.x=-1.82*T.MathUtils.smootherstep(f,0,.68);
      const rise=T.MathUtils.smootherstep(f,.22,1);
      prize.visible=rise>0;
      prize.scale.setScalar(rise);
      prize.position.y=1.02+rise*(1.54+.096*Math.sin(3*t));
      prize.rotation.y=tau*(1-rise)+.18*Math.sin(t*1.5);
      aura.position.y=open?prize.position.y:1.15;
      aura.material.opacity=.69+.19*Math.sin(3*t);
      for(let j=0;j<28;j++){
        const angle=j*2.4+t,r=(1.33+.32*Math.sin(j))*(.85+.25*rise);
        glint(chest.x+r*Math.sin(angle),.6+(j*.37+t*.8)%(1.65+rise*1.6),chest.z+r*Math.cos(angle),.036+.025*Math.sin(5*t+j),3);
      }
      if(!open)next=chest;
    }
    if(trail&&next){
      const dx=next.x-player.x,dz=next.z-player.z;
      const count=Math.min(25,Math.floor(Math.hypot(dx,dz)*1.7));
      for(let k=0;k<count;k++){
        const f=(k+(t*2.45)%1)/count;
        if(f>.06&&f<.96)glint(player.x+dx*f,.2+.058*Math.sin(k+4*t),player.z+dz*f,.058,3);
      }
    }
    if(sparks.count){
      sparks.instanceMatrix.needsUpdate=true;
      sparks.instanceColor.needsUpdate=true;
    }
  };
}
