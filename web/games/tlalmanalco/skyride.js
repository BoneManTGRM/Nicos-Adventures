import * as T from 'three';
import {balloonCenter} from './balloon.js';

const tau=Math.PI*2;
const {sin,cos}=Math;
const white=0xfffada,gold=0xffca1d,amber=0xff8814,red=0xd7411d;
const circle=(a,r,z)=>[r*sin(a),r*cos(a),z];

// Triangle colours keep the polished facets readable against snow and at night.
function facets(build){
  const vertices=[],rgb=[],c=new T.Color();
  function tri(color,a,b,d){
    vertices.push(...a,...b,...d);
    c.setHex(color);
    for(let i=0;i<3;i++)rgb.push(c.r,c.g,c.b);
  }
  const quad=(color,a,b,c,d)=>{tri(color,a,b,c);tri(color,c,d,a)};
  build(tri,quad);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  return geo;
}

function sunGate(){
  // The distance from the centre to the inner edge is the collision radius.
  return facets((tri,quad)=>{
    const profile=[[1,-.04,0xe95c12],[1,.032,white],[1.019,.065,gold],[1.077,.065,amber],
      [1.098,.033,0xffef72],[1.11,.02,red],[1.122,-.01]];
    for(let i=0;i<64;i++){
      const a=i*tau/64,b=(i+1)*tau/64;
      for(let k=0;k<profile.length-1;k++){
        const [r,z,color]=profile[k],[s,w]=profile[k+1];
        quad(k===2&&i%4<2?0xffdf38:color,circle(a,r,z),circle(b,r,z),circle(b,s,w),circle(a,s,w));
      }
      if(i%4)continue;
      const large=i%16===0;
      const r=large?1.335:1.211;
      const base=circle(a,.966,.082),tip=circle(a,r,.075),mid=circle(a,1.073,.139);
      const left=circle(a-.102,1.077,.077),right=circle(a+.102,1.077,.077);
      tri(0xf38713,base,left,mid);tri(0xe9620a,base,mid,right);
      tri(0xfff9aa,tip,left,mid);tri(gold,tip,mid,right);
      const jewel=large?0xf13755:0x10aaa6;
      quad(jewel,circle(a,1.015,.142),circle(a-.054,1.075,.143),
        circle(a,large?1.207:1.149,.142),circle(a+.054,1.075,.143));
    }
  });
}

function star(points){
  return facets((tri,quad)=>{
    const n=points*2;
    for(let i=0;i<n;i++){
      const at=(j,r,z)=>circle(j*tau/n,(j%2?(points===4?.28:.52):1)*r,z);
      const a=at(i,1,0),b=at(i+1,1,0);
      const c=at(i+1,.84,.12),d=at(i,.84,.12);
      quad(i%2?amber:red,a,b,c,d);
      tri(i%2?0xffdd2c:white,d,c,[0,0,.4]);
    }
  });
}

function halo(){
  return new T.Mesh(new T.PlaneGeometry(2.9,2.9),new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{power:{value:1}},
    vertexShader:`
      varying vec2 p;
      void main(){
        p=position.xy;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 p;
      uniform float power;
      void main(){
        float d=length(p);
        float rim=1.-smoothstep(.02,.28,abs(d-1.05));
        float core=1.-smoothstep(.06,.47,d);
        gl_FragColor=vec4(1.,.56,.017,power*(.58*rim*rim+.77*core));
        #include <colorspace_fragment>
      }`
  }));
}

// Tiny companion balloons travel along the far sides of the valley.
function fleet(){
  const envelope=facets((tri,quad)=>{
    const bands=[[0,.34],[.7,.52],[2.5,1.94],[3.8,2.43],[5.12,2.07],[5.96,1.18],[6.2,.12]];
    for(let i=0;i<16;i++){
      const pt=(j,k)=>[sin(j*tau/16)*bands[k][1],bands[k][0],cos(j*tau/16)*bands[k][1]];
      for(let k=0;k<bands.length-1;k++){
        const color=k===0?red:k===5?gold:[0xf63758,white,0x09b4be,0xffc322][i%4];
        quad(color,pt(i,k),pt(i+1,k),pt(i+1,k+1),pt(i,k+1));
      }
      const low=(j,y)=>[pt(j,0)[0]*1.19,y,pt(j,0)[2]*1.19];
      quad(0x86402c,low(i,-1.2),low(i+1,-1.2),low(i+1,-.69),low(i,-.69));
      if(i%4===0)tri(0x64373c,pt(i,0),pt(i+1,0),low(i,-.69));
    }
  });
  envelope.computeVertexNormals();
  return envelope;
}

// From the air the view extends beyond the walkable snowfield. Two ridges
// move in parallax under the illustrated peaks, with low mist in the valley.
function mountainHaze(){
  const geo=facets((tri,quad)=>{
    for(let layer=0;layer<2;layer++){
      const z=layer?-176:-210;
      const crest=x=> (layer?19:26)+2.3*cos(x*.123+3*layer)+
        1.9*sin(.23*x+layer)+1.3*cos(x*.46)+.59*cos(x*.93+layer);
      for(let x=-116;x<116;x+=2){
        const y=crest(x),v=crest(x+2);
        const base=u=>[u+(layer?-8:12)+3*sin(u*.22),7,z+8+2*sin(u*.49)];
        const a=[x,y,z],b=[x+2,v,z],p=base(x),q=base(x+2);
        tri(layer?(y>v?0x4f818b:0x6ea6a5):(y>v?0x7f9bc2:0xa9c8dd),a,b,q);
        tri(layer?0x578d98:0x91adc6,p,q,a);
        if(!layer){
          const cap=u=>[u+1.8,crest(u)-1.85-sin(u*1.12),z+1.95];
          quad(y>v?0xcadaef:0xe5f9ff,a,b,cap(x+2),cap(x));
          continue;
        }
        // Nearer drifts give the plateau's snow a soft, uneven skyline.
        const drift=u=>[u,14+.53*cos(u*.33)+.21*cos(u),-159];
        quad(0xbaccde,drift(x),drift(x+2),[x+2,12,-160],[x,12,-160]);
        for(let i=0;i<4;i++){
          const l=x+i*.5,h=y+(v-y)*i/4;
          tri(0x458485,[l-.44,h-.3,z+.4],[l,h+1+cos(l*7)*.82,z+.4],[l+.44,h-.3,z+.4]);
        }
      }
    }
    for(const sign of [-1,1]){
      for(let k=0;k<3;k++){
        const x=sign*(13+12*k),y=20.8+1.7*cos(k*8+sign),z=-171+2*k;
        for(let i=-10;i<10;i++){
          const puff=j=>[x+j*.76,y+(1.24+.47*cos(j*1.28))*(1-j*j*.01),z-.76];
          const edge=j=>[x+j*.76,y-.48*(1-j*j*.01),z];
          quad(0xfff9ef,puff(i),puff(i+1),edge(i+1),edge(i));
        }
      }
    }
  });
  geo.computeVertexNormals();
  return new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
}

// Swallows share one small dynamic mesh. The wingtips fold around the
// shoulders as they flap, while the body and forked tail stay level.
function swallow(){
  const geo=facets(tri=>{
    for(const s of [-1,1]){
      tri(0x242048,[0,.11,-.41],[s*.16,0,0],[0,.032,.43]);
      tri(0xffeac1,[0,-.11,-.41],[s*.16,0,0],[0,.032,.43]);
      tri(0x28213b,[0,.021,.26],[s*.1,0,.17],[s*.22,.1,.75]);
      tri(0x202345,[s*.03,0,.18],[s*.034,.052,-.2],[s*.55,.19,-.31]);
      tri(0x363055,[s*.03,0,.18],[s*.55,.19,-.31],[s*.64,.15,-.07]);
      tri(0x21223b,[s*.64,.15,-.07],[s*.55,.19,-.31],[s*1.02,.15,-.08]);
    }
  });
  const pos=geo.attributes.position,rest=pos.array.slice();
  const flap=t=>{
    const a=.54*sin(t*10);
    for(let i=0;i<pos.count;i++){
      const x=rest[3*i],y=rest[3*i+1],r=Math.abs(x)-.19;
      if(r<=0)continue;
      pos.setXY(i,Math.sign(x)*(.19+r*cos(a)-y*sin(a)),r*sin(a)+y*cos(a));
    }
    pos.needsUpdate=true;
  };
  return {geo,flap};
}

export function skyRide(scene,reduce){
  const root=new T.Group(),temp=new T.Object3D(),ink=new T.Color();
  root.visible=false;
  scene.add(root);
  const painted=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  function batch(geo,count,mat=painted){
    const mesh=new T.InstancedMesh(geo,mat,count);
    mesh.frustumCulled=false;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    root.add(mesh);
    return mesh;
  }
  const hills=mountainHaze();
  const hoops=batch(sunGate(),1),shine=halo(),prize=new T.Mesh(star(5),painted);
  // A faint silk loop previews the next turn near a crossing. There is
  // only ever one solid gold ring to aim for.
  const preview=new T.Mesh(new T.RingGeometry(1,1.053,64),new T.MeshBasicMaterial({
    color:0xfff6cb,transparent:true,depthWrite:false,side:T.DoubleSide
  }));
  root.add(shine,prize,preview,hills);
  const dust=batch(star(4),92),bird=swallow(),birds=batch(bird.geo,18);
  const balloons=batch(fleet(),12,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  const burstColors=[white,0xffbb16,0xff3b72,0x20ffeb,0xffef53];
  function stamp(batch,x,y,z,s,spin=0,heading=0,tint=null){
    temp.position.set(x,y,z);temp.scale.setScalar(s);
    temp.rotation.set(0,heading,spin,'YXZ');temp.updateMatrix();
    if(tint!==null)batch.setColorAt(batch.count,ink.setHex(tint));
    batch.setMatrixAt(batch.count++,temp.matrix);
  }
  const groups=[hoops,dust,birds,balloons];
  return function draw(f,t,postcard=false){
    root.visible=!!f;
    if(!f)return;
    const clock=reduce?0:t;
    for(const group of groups)group.count=0;
    const {x,y,z,radius:r,index,gates}=f;
    hills.visible=z< -82;
    hills.position.y=-21*(1-T.MathUtils.smoothstep(-z,82,118));
    const target=postcard?null:gates[index];
    preview.visible=false;
    prize.visible=shine.visible=!!target;
    if(target){
      const {x:u,z:w}=target,d=z-w,v=target.y+balloonCenter;
      stamp(hoops,u,v,w,r);
      const next=gates[index+1];
      if(next&&d<9){
        preview.visible=true;
        preview.position.set(next.x,next.y+balloonCenter,next.z);
        preview.scale.setScalar(r);
        preview.material.opacity=.65*(1-T.MathUtils.smoothstep(d,0,9));
      }
      const size=T.MathUtils.smoothstep(d,.35,3.3);
      prize.position.set(u,v,w+.04);
      prize.rotation.set(0,.42*sin(2*clock),.08*sin(clock*3));
      prize.scale.setScalar(r*(.271+.017*cos(clock*5))*size);
      shine.position.set(u,v,w-.04);
      shine.scale.setScalar(r);shine.material.uniforms.power.value=size;
      for(let i=0;i<12;i++){
        const a=i*tau/12+clock*.58,b=(1.23+.056*cos(i+clock*3))*r;
        stamp(dust,u+b*sin(a),v+b*cos(a),w,.097+.062*cos(i*4+clock*4),a,0,white);
      }
      // The fine glints mark the extra-points zone, half the gate radius.
      for(let i=0;i<12;i++){
        const a=i*tau/12-.26*clock;
        stamp(dust,u+r*.5*sin(a),v+r*.5*cos(a),w,.089*size,a,0,f.onLine?0x23ffca:white);
      }
      // Glints lead from the middle of the rig to the center of the hoop.
      for(let i=0;i<10;i++){
        const q=(i+clock*2%1)/10;
        if(d*q<1.55||d*(1-q)<1)continue;
        stamp(dust,x+(u-x)*q,y+balloonCenter+(target.y-y)*q,z-d*q,.084+.06*q,0,0,i%2?white:gold);
      }
    }
    const prev=gates[index-1];
    if(prev?.hit&&!reduce&&!postcard){
      const a=(f.time-prev.at)/.69;
      if(a>=0&&a<1)for(let i=0;i<42;i++){
        const dir=i*2.4,h=r*(.72+1.54*a*(.7+i%5*.2));
        stamp(dust,prev.x+sin(dir)*h,prev.y+balloonCenter+cos(dir)*h+2*a-3*a*a,
          z+a*1.6*cos(i),(.12+.055*(i%3))*(1-a),dir+4*a,0,burstColors[i%5]);
      }
    }
    if(f.boosting&&!reduce&&!postcard)for(let i=0;i<10;i++){
      const s=i%2?1:-1,progress=(clock*1.2+i*.37)%1;
      temp.position.set(x+s*(2.4+.5*cos(i*4)),y+1.9+2.3*sin(i*3.7),z+4-16*(1-progress));
      temp.scale.set(.031,.034,.98).multiplyScalar(sin(progress*Math.PI));
      temp.rotation.set(0,0,.24*i);
      temp.updateMatrix();
      dust.setColorAt(dust.count,ink.setHex(white));
      dust.setMatrixAt(dust.count++,temp.matrix);
    }
    bird.flap(clock);
    for(let i=0;i<12;i++){
      const s=i%2?1:-1,w=17-i*18;
      if(w>z+15||w<z-108)continue;
      const v=15+Math.max(0,-w-35)*.107;
      stamp(balloons,s*(19+i%3*4+1.3*cos(i+clock*.32)),v+3*sin(i*4+clock*.42),w,
        .84+.23*(i%3),0,i+.08*clock);
      if(i%2===0)continue;
      for(let j=0;j<3;j++){
        stamp(birds,sin(i*3+clock*.44)*10+j*1.44,v+2.7+.17*j+.4*cos(clock*2+i),w+j*1.65,
          .71,.19*sin(clock+i),1.49*cos(i*3+clock*.44));
      }
    }
    for(const group of groups){
      group.instanceMatrix.needsUpdate=true;
      if(group.instanceColor)group.instanceColor.needsUpdate=true;
    }
  };
}
