import * as T from 'three';

const centerZ=46, limit=3.45, pickup=.85, warning=1.1, reach=4.25;
const spots=[[0,-3],[2.63,-2.63],[3,0],[2.63,2.63],[0,3],[-2.63,2.63],[-3,0],[-2.63,-2.63]];

export function newCup(random=Math.random){
  // Skipping three places sends players across the mat without repeating a spot.
  const start=Math.floor(8*random()), stride=random()<.5?3:5;
  const route=Array.from({length:6},(_,i)=>{
    const [x,z]=spots[(start+stride*i)%8];
    return {x,z:z+centerZ};
  });
  return {stars:0,remaining:45,hits:0,combo:0,bestCombo:0,won:false,done:false,perfect:false,
    elapsed:0,route,target:route[0],nextWave:2.4,wave:null,burst:null};
}

export function tickCup(s,p,dt){
  if(s.done)return null;
  p.x=T.MathUtils.clamp(p.x,-limit,limit);
  p.z=T.MathUtils.clamp(p.z,centerZ-limit,centerZ+limit);
  s.elapsed+=dt;
  s.remaining=Math.max(0,s.remaining-dt);
  if(!s.remaining){
    s.done=true;
    return 'lose';
  }
  if(s.elapsed>=s.nextWave){
    const speed=3.15+.38*s.stars;
    s.wave={start:s.nextWave,speed,radius:0,passed:false};
    // Leave a quiet beat between the end of one wave and the next warning.
    s.nextWave+=5.85/speed+.1+warning;
  }
  let event=null;
  if(s.wave){
    const wave=s.wave;
    wave.radius=(s.elapsed-wave.start)*wave.speed;
    // Resolve a crossing only once, even if the player lands on the trailing glow.
    // The wave runs out just short of the four corner stars on the canvas.
    if(!wave.passed&&Math.hypot(p.x,p.z-centerZ)<=Math.min(reach,wave.radius)){
      wave.passed=true;
      if((p.jump??0)<.1){
        s.hits++;
        s.combo=0;
        s.remaining=Math.max(0,s.remaining-1.25);
        if(!s.remaining){
          s.done=true;
          return 'lose';
        }
        event='hit';
      }
    }
    if(wave.radius>=reach)s.wave=null;
  }
  if(Math.hypot(p.x-s.target.x,p.z-s.target.z)<=pickup){
    s.burst={...s.target,at:s.elapsed};
    s.stars++;
    s.combo++;
    s.bestCombo=Math.max(s.bestCombo,s.combo);
    if(s.stars===s.route.length){
      s.perfect=s.hits===0;
      s.done=s.won=true;
      return 'win';
    }
    s.target=s.route[s.stars];
    event='star';
  }
  return event;
}

// A single transparent plane clips both the warning and the wave to the mat.
function shockwave(){
  const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{radius:{value:0},intensity:{value:1},target:{value:new T.Vector2()}},
    vertexShader:`
      varying vec2 point;
      void main(){
        point=vec2(position.x,-position.y);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 point;
      uniform float radius, intensity;
      uniform vec2 target;
      void main(){
        float d=abs(length(point)-radius);
        float m=length(point-target);
        float a=intensity*(1.-smoothstep(.13,.32,d));
        vec3 fire=mix(vec3(1.,.85,.16),vec3(1.,.008,.016),smoothstep(.04,.09,d));
        float rim=1.-smoothstep(.034,.055,abs(m-.72));
        float marker=max(rim,.55*(1.-smoothstep(.1,.74,m)));
        vec3 gold=mix(vec3(.82,.24,.005),vec3(1.,.72,.06),rim);
        gl_FragColor=vec4(mix(gold,fire,a),max(marker,a));
        #include <colorspace_fragment>
      }`
  });
  const floor=new T.Mesh(new T.PlaneGeometry(8,8),mat);
  floor.rotation.x=-Math.PI/2;
  floor.position.y=.345;
  return floor;
}

// Bevelled gold edges and alternating sunlit facets stay legible at night.
function medal(){
  const vertices=[],colors=[];
  function triangle(a,b,c,hex){
    vertices.push(...a,...b,...c);
    const color=new T.Color(hex);
    for(let i=0;i<3;i++)colors.push(color.r,color.g,color.b);
  }
  function point(i,scale,z){
    const a=i*Math.PI/5,r=(i%2?.32:.67)*scale;
    return [r*Math.sin(a),r*Math.cos(a),z];
  }
  for(let i=0;i<10;i++){
    triangle(point(i,1,-.07),point(i+1,1,-.07),point(i,1,.07),0xb1440b);
    triangle(point(i+1,1,.07),point(i+1,1,-.07),point(i,1,.07),0xe86a12);
    for(const sign of [-1,1]){
      const a=point(i,1,sign*.07),b=point(i+1,1,sign*.07);
      const c=point(i,.81,sign*.14),d=point(i+1,.81,sign*.14);
      triangle(a,b,c,0xff9700);triangle(b,c,d,0xffbe10);
      triangle(c,d,[0,0,sign*.245],i%2?0xffec3d:0xfffaac);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  return new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
}

export function cupArt(scene,reduce){
  const root=new T.Group();
  root.position.z=centerZ;
  root.visible=false;
  scene.add(root);
  const floor=shockwave(),star=medal(),uniforms=floor.material.uniforms;
  const glow=new T.Mesh(new T.PlaneGeometry(2.28,2.28),new T.ShaderMaterial({
    depthWrite:false,transparent:true,
    vertexShader:`
      varying vec2 coord;
      void main(){
        coord=uv*2.-1.;
        gl_Position=projectionMatrix*(modelViewMatrix[3]+vec4(position.xy,0.,0.));
      }`,
    fragmentShader:`
      varying vec2 coord;
      void main(){
        gl_FragColor=vec4(1.,.62,.05,.72*(1.-smoothstep(.16,1.,length(coord))));
        #include <colorspace_fragment>
      }`
  }));
  const sparks=new T.InstancedMesh(new T.OctahedronGeometry(),new T.MeshBasicMaterial(),24);
  sparks.frustumCulled=false;
  const dummy=new T.Object3D();
  for(let i=0;i<24;i++)sparks.setColorAt(i,new T.Color([0xfff5ab,0xffaa08,0xff6827,0xffe72c][i%4]));
  root.add(floor,glow,star,sparks);
  let lastBurst=null,age=1;
  return function drawCup(s,t,dt=0){
    root.visible=!!s;
    if(!s)return;
    const {x,z}=s.target;
    const warn=Math.max(0,1-(s.nextWave-s.elapsed)/warning);
    uniforms.radius.value=s.wave?s.wave.radius:1.5*(1-warn);
    const fade=s.wave?1-T.MathUtils.smoothstep(s.wave.radius,reach-.3,reach):0;
    uniforms.intensity.value=s.wave?fade*(s.wave.passed?.4:1):warn;
    uniforms.target.value.set(x,z-centerZ);
    star.position.set(x,1.38+(reduce?0:.11*Math.cos(t*3.4)),z-centerZ);
    star.rotation.set(-.68,reduce?.28:t*2,0);
    glow.position.copy(star.position);
    star.visible=glow.visible=!s.done;
    floor.visible=!s.done;
    if(lastBurst!==s.burst){
      lastBurst=s.burst;
      age=s.burst?0:1;
    }
    age+=dt/.63;
    sparks.visible=!reduce&&(age<1||!s.done);
    if(!sparks.visible)return;
    sparks.count=0;
    if(!s.done)for(let i=0;i<4;i++){
      const a=t*1.4+i*Math.PI/2;
      dummy.position.set(x+.76*Math.sin(a),star.position.y+.63*Math.cos(a),z-centerZ-.4*Math.cos(a));
      dummy.rotation.set(-.68,0,0);
      dummy.scale.set(.06,.14,.06).multiplyScalar(.65+.35*Math.sin(t*5+i*4));
      dummy.updateMatrix();
      sparks.setMatrixAt(sparks.count++,dummy.matrix);
    }
    if(age<1)for(let i=0;i<20;i++){
      const a=i*2.4,r=(.88+i%3*.4)*age;
      dummy.position.set(s.burst.x+r*Math.cos(a),1.28+age*(2.7+i%4*.55-4.3*age),s.burst.z-centerZ+r*Math.sin(a));
      dummy.rotation.set(age*6,a,a+age*4);
      dummy.scale.set(.082,.18,.082).multiplyScalar(1-age);
      dummy.updateMatrix();
      sparks.setMatrixAt(sparks.count++,dummy.matrix);
    }
    sparks.instanceMatrix.needsUpdate=true;
  };
}
