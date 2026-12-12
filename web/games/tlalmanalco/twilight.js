import * as T from 'three';
import {bridgeY,bridges,church,churchDoor,fountain} from './layout.js';
import {groundLevel} from './highlands.js';
import {skyPoint} from './summits.js';

// Grade the existing panorama in place. Height and azimuth are in the same
// texel coordinates as the mountains, so the crater stays under its plume.
function duskSky(sky,night) {
  const day=sky.material;
  const dusk=new T.ShaderMaterial({
    uniforms:{night,panorama:{value:day.map}},
    side:T.DoubleSide,depthWrite:false,
    vertexShader:`
      varying vec2 vUv;
      void main(){
        vUv=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 vUv;
      uniform sampler2D panorama;
      uniform float night;
      void main(){
        vec3 source=texture2D(panorama,vUv).rgb;
        vec2 p=(vUv-vec2(.5,322./1024.))*vec2(4096.,1024.);
        vec3 dusk=mix(vec3(.94,.25,.118),vec3(.262,.054,.23),smoothstep(55.,146.,p.y));
        dusk=mix(dusk,vec3(.033,.026,.163),smoothstep(121.,235.,p.y));
        dusk=mix(dusk,vec3(.007,.009,.08),smoothstep(201.,389.,p.y));

        // Preserve the illustrated snow facets, forest ridges and lava.
        vec3 mountain=source*vec3(.133,.138,.35)+vec3(.007,.008,.026);
        mountain+=smoothstep(.51,.98,source.r)*vec3(.47,.143,.058);
        mountain=mix(mountain,source*vec3(1.42,1.35,.79),smoothstep(.25,.57,source.r-source.b));
        float air=smoothstep(.88,.96,source.b)*smoothstep(.098,.175,source.g-source.r);
        float cloud=smoothstep(.953,.985,source.g);
        air=max(air,max(cloud,smoothstep(215.,219.,p.y)));
        vec3 tint=mix(mountain,dusk,air);
        tint+=vec3(.085,.035,.055)*cloud*(1.-smoothstep(130.,340.,p.y));

        // A crescent with a warm rim and a soft halo over the sleeping mountain.
        vec2 m=p-vec2(-82.,213.);
        tint+=vec3(.16,.091,.068)*exp(-dot(m,m)/1390.);
        float moon=(1.-smoothstep(14.,15.,length(m)))*
                   smoothstep(13.,14.,length(m-vec2(7.,5.)));
        tint=mix(tint,vec3(1.,.935,.632),moon);
        float sunfall=4.*night*(1.-night);
        vec3 glow=vec3(.45,.045,.006)*air*(1.-smoothstep(105.,318.,p.y));
        gl_FragColor=vec4(mix(source,tint,night)+sunfall*glow,1.);
        #include <colorspace_fragment>
      }`
  });
  return active=>{sky.material=active?dusk:day};
}

// Buildings are baked by the town into cullable meshes. Tag just the luminous
// glass with a byte attribute so it remains behind shutters, mullions & people.
function lightWindows(scene,night) {
  const palette=new Map([
    [0x39606a,0xffab42],[0x77aaa5,0xffdc78],[0x31516a,0xffc773],
    [0xffcd69,0xffe991],[0xffbd59,0xffed9b],[0xffe09a,0xffe79a],
    [0x158a99,0x43bcd7],[0x235683,0x4655de],[0xed6250,0xff6d44],[0x216f88,0x509db9]
  ]);
  const color=new T.Color();
  const inks=new Map();
  // Baked colors are linear float32. Pack to a high-precision integer key
  // once per color rather than converting every vertex back to sRGB.
  const key=(r,g,b)=>Math.round(r*4095)*16777216+Math.round(g*4095)*4096+Math.round(b*4095);
  for(const [from,to] of palette){
    color.setHex(from);
    inks.set(key(color.r,color.g,color.b),color.setHex(to).toArray().map(v=>Math.round(v*255)));
  }
  const prepared=new Map();
  const clockFace=[164,97,35];
  color.setHex(0xffedc3);
  const ivory=key(color.r,color.g,color.b);
  scene.traverse(mesh=>{
    if(!mesh.isMesh||!mesh.material.isMeshLambertMaterial||!mesh.material.flatShading)return;
    const attr=mesh.geometry.attributes.color;
    if(!attr||attr.itemSize!==3)return;
    const col=attr.array;
    let light;
    for(let j=0;j<col.length;j+=3){
      const code=key(col[j],col[j+1],col[j+2]);
      let ink=inks.get(code);
      if(code===ivory){
        const xyz=mesh.geometry.attributes.position.array;
        if(Math.abs(xyz[j]-churchDoor.x)<.64&&Math.abs(xyz[j+1]-5.043)<.64&&
           Math.abs(xyz[j+2]-church.z-3.58)<.063)ink=clockFace;
      }
      if(!ink)continue;
      light??=new Uint8Array(col.length);
      light.set(ink,j);
    }
    if(!light)return;
    mesh.geometry.setAttribute('evening',new T.BufferAttribute(light,3,true));
    if(!prepared.has(mesh.material)){
      const mat=mesh.material.clone();
      mat.onBeforeCompile=shader=>{
        shader.uniforms.night=night;
        shader.vertexShader='attribute vec3 evening; varying vec3 lamp;\n'+
          shader.vertexShader.replace('#include <color_vertex>','#include <color_vertex>\n lamp=evening;');
        shader.fragmentShader='varying vec3 lamp; uniform float night;\n'+
          shader.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=lamp*night;');
      };
      prepared.set(mesh.material,mat);
    }
    mesh.material=prepared.get(mesh.material);
  });
}

// One instanced quad batch each for the town and the camera-centred sky.
// All motion is on the GPU. The three uniforms below are shared across batches.
function lights(parent,particles,uniforms,vertex,sky=false) {
  const quad=new T.PlaneGeometry(2,2);
  const g=new T.InstancedBufferGeometry();
  g.setIndex(quad.index);g.setAttribute('position',quad.attributes.position);
  for(const [name,values] of Object.entries(particles)){
    g.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(values),3));
  }
  const mat=new T.ShaderMaterial({
    depthWrite:false,transparent:true,blending:T.AdditiveBlending,uniforms,
    vertexShader:`
      attribute vec3 centre,ink,kind;
      uniform float night,clockTime,show,fade;
      varying vec2 coord;
      varying vec3 colorOut;
      varying float core;
      void main(){
        vec3 p=centre;
        coord=position.xy;
        float r=kind.y;
        float brightness=night;
        core=0.;
        ${vertex}
        colorOut=ink*brightness;
        gl_Position=projectionMatrix*view;
      }`,
    fragmentShader:`
      varying vec2 coord;
      varying vec3 colorOut;
      varying float core;
      void main(){
        float d=length(coord);
        float halo=max(0.,1.-d);
        float heart=1.-smoothstep(core,core+.064,d);
        float sparkle=1.-smoothstep(.004,.027,abs(coord.x*coord.y)+d*d*.07);
        if(core>.06)heart+=(core<.08?.129:.41)*sparkle;
        gl_FragColor=vec4(colorOut*(halo*halo*halo*.58+heart)+vec3(.41,.52,.45)*heart*colorOut.r,1.);
      }`
  });
  const mesh=new T.Mesh(g,mat);
  mesh.frustumCulled=false;
  if(sky)mesh.renderOrder=-10;
  parent.add(mesh);
  return mesh;
}

function townLights(scene,u,rand) {
  const data={centre:[],ink:[],kind:[]};
  function dot(x,y,z,type,r,color){
    data.centre.push(x,y,z);data.kind.push(type,r,rand()*6.283);data.ink.push(...color);
  }
  const bulb=[1,.59,.17], amber=[.64,.26,.05];
  function lamp(x,y,z){
    dot(x,y,z,1,1.44,bulb);
    if(y<2)dot(x,.027,z,2,2.75,amber);
  }
  for(const s of [-1,1]){
    for(const mid of bridges)for(const z of [15,20.5,26]){
      lamp(mid+1.9488*s,bridgeY(z)+2.68,z);
      dot(mid+1.34*s,bridgeY(z)+.03,z,2,2.4,amber);
    }
    for(const z of [13.7,27.4])for(const off of [-2.9,2.9])lamp(s*30+off,1.46,z);
    for(const [x,z] of [[7,41],[7,50],[9,-31],[9,-39],[30,7],[36,10],[27,37],[38,46],[35,-10]])lamp(s*x,1.46,z);
    lamp(churchDoor.x+1.273*s,4.681,church.z+3.752);
    for(const [x,z,dx,dz] of [[4,3,1,11],[4,13,16,1],[4,27,16,1],[6,40,1,11],[6,-45,1,11],[33,14,14,1],[33,27,14,1]]){
      for(let i=0;i<23;i++)dot(s*(x+rand()*dx),.49+rand()*1.08,z+rand()*dz,3,.09+.12*rand(),[1,.95,.285]);
    }
  }
  for(let i=0;i<14;i++){
    const a=i*Math.PI/7;
    dot(fountain.x+1.2*Math.sin(a),1.06,fountain.z+1.2*Math.cos(a),3,.17,[.45,1,.96]);
  }
  // Match the sag and panel count of the existing strings of papel picado.
  for(const [x,z,X,Z,h,dip] of [
    [-5.1,11.7,5.8,10.4,6.85,1.46],[4.8,1.3,15,2.9,5.9,1.53],
    [-17.7,8,-16,-8,5,.97],[10.3,9.7,15,-10.7,5.9,1.3],[3,-9.4,15,-11.8,5.3,1],
    [-7.8,41,7.8,41,6.6,1.02],[-7.8,55.5,7.8,55.5,6.6,1.02],[-9,-34,9,-34,7.9,1.23],[-49,-13,-33,-13,6.2,.95]
  ]){
    const count=Math.round(Math.hypot(X-x,Z-z)/.82);
    for(let i=0;i<=count;i++){
      const a=i/count;
      dot(x+(X-x)*a,h-4*dip*a*(1-a),z+(Z-z)*a,0,i%2?.57:.72,bulb);
    }
  }
  return lights(scene,data,u,`
    float k=kind.z;
    if(kind.x>2.5){
      p+=vec3(sin(clockTime*.72+k),.35*sin(clockTime*1.06+2.*k),cos(.72*clockTime+k*2.))*.83;
      brightness*=.71+.29*sin(clockTime*1.96+k);
      core=.119;
    }
    vec4 view=modelViewMatrix*vec4(p,1.);
    brightness*=(1.-smoothstep(27.,50.,-view.z))*smoothstep(.55,1.65,-view.z);
    if(kind.x==2.){
      view+=modelViewMatrix*vec4(position.x*r,0.,-position.y*r,0.);
      core=-.1;
    }else{
      if(kind.x<=1.){
        view.xyz*=1.-(kind.x==1.?.22:.064)/max(1.,-view.z);
        core=kind.x==1.?.071:.143;
      }
      view.xy+=position.xy*r;
    }`);
}

function skyLights(sky,u,rand) {
  const data={centre:[],ink:[],kind:[]};
  function star(x,h,r,color,angle=-1,phase=rand()*6.28){
    data.centre.push(...skyPoint(x,h,93).toArray());
    data.ink.push(...color);
    data.kind.push(angle,r,phase);
  }
  for(let i=0;i<1940;i++){
    const x=(rand()-.5)*4096,h=169+rand()*524;
    if(Math.hypot(x+82,h-213)<24||Math.abs(x+1508)<90&&h<220)continue;
    star(x,h,.21+rand()**4*.58,[.8+.2*rand(),.86,1]);
  }
  // Layered rosettes unfurl in the clear sky above the ridgeline. Reserve
  // the sector around Popocatépetl for its own animated embers and smoke.
  const colors=[[1,.19,.38],[1,.7,.15],[.29,1,.96],[.66,.41,1]];
  for(let i=-12;i<12;i++){
    const x=171*i-12, h=214+rand()*22;
    for(let j=0;j<16;j++)for(let k=0;k<5;k++){
      const a=j*Math.PI/8;
      star(x,h,.82-.085*k,colors[(i+12+(j%2))%4],a,(i+12)*1.73+.048*k);
    }
  }
  return lights(sky,data,u,`
    if(kind.x<0.){
      core=.082;
      brightness*=.69+.22*sin(clockTime*1.47+kind.z);
    }else{
      if(fade<=0.){gl_Position=vec4(0.,0.,2.,1.);return;}
      float age=fract((show-kind.z)/4.5);
      float a=kind.x;
      float radius=(1.-pow(1.-age,4.))*(sin(a*4.)>.5?4.:6.1);
      vec2 offset=radius*vec2(cos(a),sin(a));
      p+=vec3(-centre.z*offset.x/93.,offset.y-3.8*age*age,centre.x*offset.x/93.);
      core=.222;
      brightness*=fade*smoothstep(0.,.15,age)*(1.-smoothstep(.44,.83,age));
    }
    vec4 view=modelViewMatrix*vec4(p,1.);
    view.xy+=position.xy*r;`,true);
}

export function twilight(scene,sky,sun,hemi,reduce) {
  const u={night:{value:0},clockTime:{value:0},show:{value:0},fade:{value:0}};
  let seed=748921;
  const rand=()=>(seed=seed*16807%2147483647)/2147483647;
  const tintSky=duskSky(sky,u.night);
  lightWindows(scene,u.night);
  const town=townLights(scene,u,rand),stars=skyLights(sky,u,rand);
  const main=new T.PointLight(0xffdb9b,0,6,1.6);
  scene.add(main);
  town.visible=stars.visible=main.visible=false;
  const colors=[
    [scene.fog.color,0x665496],[scene.background,0x141850],[hemi.color,0x8b9df8],
    [hemi.groundColor,0xae71b4],[sun.color,0xffabb8],
  ].map(([c,to])=>[c,c.clone(),new T.Color(to)]);
  const sunDay=sun.intensity,hemiDay=hemi.intensity;
  let last=0;
  return function update(t,dt,intensity,celebrating,player) {
    const n=T.MathUtils.clamp(intensity,0,1);
    if(last!==n){
      u.night.value=last=n;
      tintSky(n>0);
      town.visible=stars.visible=main.visible=n>0;
      for(const [c,day,dusk] of colors)c.lerpColors(day,dusk,n);
      sun.intensity=T.MathUtils.lerp(sunDay,.59,n);
      hemi.intensity=T.MathUtils.lerp(hemiDay,1.38,n);
      main.intensity=7.9*n;
    }
    if(n===0){
      u.fade.value=u.show.value=0;
      return;
    }
    u.clockTime.value=reduce?0:t;
    u.show.value=reduce?2:((celebrating||u.fade.value)?u.show.value+dt:0);
    u.fade.value=reduce?+celebrating:T.MathUtils.clamp(u.fade.value+(celebrating?dt:-dt)*1.6,0,1);
    const {x,z,yaw=0}=player;
    main.position.set(x+Math.sin(yaw-.48)*1.8,(player.y??(groundLevel(x,z)+bridgeY(z)))+2.8,z+Math.cos(yaw-.48)*1.8);
  };
}
