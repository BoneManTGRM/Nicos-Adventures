import * as T from 'three';
import {bake,beam,box,canvasMap,drum,place,stone} from './static.js';
import {gems} from './relics.js';

const pi=Math.PI,tau=pi*2;
const basalt=[0x383452,0x293456,0x453958,0x49416c,0x323b65];
const blue=0x162844,iron=0x28365a,gold=0xffbd44,jade=0x22cebd;
const sites=gems.map(({x,z},i)=>[x,z,['#fe65ad','#ffc145','#64fbff'][i]]);

// Paint individual chipped basalt slabs and pools of reflected light once.
// Coordinates on the canvas are metres on the island, including the inlays.
function floor(scene,rand){
  const glows=canvasMap(1152,1344,c=>{
    c.scale(48,48);c.translate(12,15);
    c.fillStyle='#1f2444';c.fillRect(-12,-15,24,28);
    function tile(points,ink){
      c.fillStyle=ink;c.beginPath();
      for(const [x,z] of points)c.lineTo(x,z);
      c.closePath();c.fill();
    }
    for(let j=-11;j<=10;j++)for(let i=-7;i<=7;i++){
      c.save();c.translate(i*1.87+(j%2)*.935,j*1.43);
      const w=.92,h=.7,a=.07+rand()*.19,b=.07+rand()*.11;
      const p=[[-w,-h+a],[-w+a,-h],[w-b,-h],[w,-h+b],[w,h-a],[w-a,h],[-w+b,h],[-w,h-b]];
      const inks=['#424f73','#484e78','#444972','#454969','#3f4f74','#3e456a','#484b70'];
      tile(p,'#7589a0');c.translate(0,.035);tile(p,inks[Math.floor(rand()*inks.length)]);
      tile([p[0],p[1],p[2],[rand()-.25,-.47]],'#93acea15');
      if(rand()>.6)tile([p[5],p[6],p[7],[.35,-.13]],'#1a214021');
      for(let n=0;n<6;n++){
        c.fillStyle=rand()>.3?'#aeb7ff24':'#12122f2c';
        c.fillRect(1.46*rand()-.73,1.12*rand()-.56,.023+.1*rand(),.026);
      }
      c.restore();
    }
    function line(pts,width,ink,close=false){
      c.beginPath();
      for(const pt of pts)c.lineTo(...pt);
      if(close)c.closePath();c.lineWidth=width;c.strokeStyle=ink;c.stroke();
    }
    function setting(x,z,r,ink){
      c.save();c.translate(x,z);c.scale(r,r);
      for(const [a,color,w] of [[.99,'#24213f',.135],[.98,'#c79251',.047],[.82,ink,.025],[.53,'#8785aa',.023]]){
        c.beginPath();c.arc(0,0,a,0,tau);c.strokeStyle=color;c.lineWidth=w;c.stroke();
      }
      for(let k=0;k<12;k++){
        c.rotate(pi/6);
        tile([[0,-.965],[.067,-.892],[0,-.819],[-.067,-.892]],k%3?'#e19764':ink);
        line([[0,-.24],[.115,-.51],[0,-.79],[-.115,-.51]],.021,ink,true);
      }
      c.restore();
    }
    function wash(x,z,r,ink){
      const g=c.createRadialGradient(x,z,.01,x,z,r);
      g.addColorStop(0,ink);g.addColorStop(1,ink.slice(0,7)+'00');
      c.fillStyle=g;c.fillRect(x-r,z-r,r*2,r*2);
    }
    for(let i=-14;i<14;i+=.53){
      for(const s of [-1,1]){
        const x=s*11.42;
        line([[x-s*.36,i],[x,i+.27],[x-s*.36,i+.53]],.053,'#d8b86e');
      }
    }
    for(const s of [-1,1]){
      line([[s*10.98,-14.4],[s*10.98,12.8]],.047,'#69efd8');
      for(const z of [-13,-6,1,7,13])wash(12*s,z,6,z===7||z===-6?'#bd4aea97':'#05e9f7aa');
      c.save();c.scale(s,1);
      line([[.8,-14],[.8,-10],[1.6,-8.7],[1.6,-4],[2.55,-3.05],[2.55,3.05],[1.6,4],[1.6,13]],.045,'#d6ad6b');
      line([[1.45,4.1],[1.45,13]],.045,'#8ec6d1');
      c.restore();
    }
    setting(0,0,2.35,'#7fc3cb');
    for(const [x,z,ink] of sites){
      wash(x,z,4.3,ink+'5e');setting(x,z,1.64,ink);
    }
    wash(-1.5,3,5,'#89e5ff6b');wash(4,-4,4.5,'#af9bff60');
    wash(0,-15,5,'#ffb63166');
    for(let z=5;z<13;z+=1.45){
      line([[-.35,z],[0,z-.37],[.35,z],[0,z+.37]],.053,'#cda675',true);
    }
  });
  glows.anisotropy=4;
  const paving=place(scene,new T.Mesh(new T.PlaneGeometry(24,28),new T.MeshBasicMaterial({map:glows})),0,0,-1);
  paving.rotation.x=-pi/2;
}

// A single stream of triangles holds the jewel faces, gold filigree, leaves
// and embedded glints. The crystal tips pick up a band of almost white light.
function facets(){
  const points=[],colors=[];
  const color=new T.Color();
  function face(a,b,c,ink){
    points.push(...a,...b,...c);
    color.set(ink);
    for(let i=0;i<3;i++)colors.push(color.r,color.g,color.b);
  }
  function mesh(glow=false){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    return new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,
      ...(glow?{transparent:true,blending:T.AdditiveBlending,depthWrite:false}:{})}));
  }
  return {face,mesh};
}
function jewel(f,x,y,z,h,w,dx,dz,ink){
  const p=(a,r,t)=>[x+Math.cos(a)*r+dx*t,y+h*t,z+Math.sin(a)*r+dz*t];
  const peak=p(0,0,1);
  for(let i=0;i<5;i++){
    const a=tau*i/5,b=tau*(i+1)/5;
    const A=p(a,w,0),B=p(b,w,0),C=p(a,w,.69),D=p(b,w,.69);
    f.face(A,B,C,ink[i%3]);f.face(B,D,C,ink[(i+1)%3]);f.face(C,D,peak,i%2?ink[3]:ink[1]);
    f.face(C,peak,p(a+.08,w,.69),0xffffff);
  }
}
const jewels=[
  [0x1d6ac8,0x4de5ff,0x07b5dc,0xe6ffff],
  [0x6042c5,0xca8eff,0x8a54ee,0xffd3ff],
  [0x137086,0x42ffc5,0x17bea9,0xe3ffde],
  [0x8f387d,0xff91bc,0xdf599f,0xfff3e3]
];
function cluster(f,x,y,z,h,ink,rand){
  for(let i=0;i<6;i++){
    const a=tau*i/6;
    jewel(f,x+.15*h*Math.cos(a),y,z+.15*h*Math.sin(a),h*(.25+rand()*.48),.11*h,
      .23*h*Math.cos(a),.23*h*Math.sin(a),ink);
  }
  jewel(f,x,y,z,h,.147*h,h*.09,0,ink);
}
function vine(g,f,x,y,z,h,rand){
  let prev=[x,y,z];
  const angle=rand()*tau;
  for(let j=1;j<=h*3;j++){
    const next=[x+.22*Math.sin(j*.56+angle),y-j/3,z+.17*Math.cos(j*.63+angle)];
    beam(g,0x175254,prev,next,.037);
    const u=j%2?1:-1;
    const end=[next[0]+u*(.19+rand()*.23),next[1]-.22,next[2]+.19];
    const edge=[next[0]+u*.16,next[1]+.025,next[2]+.09];
    const under=[next[0]+u*.06,next[1]-.2,next[2]+.05];
    f.face(next,edge,end,j%3?0x2d947f:0x86c870);
    f.face(next,end,under,0x1f685d);
    prev=next;
  }
  const [a,b,c]=prev;
  jewel(f,a,b-.29,c,.33,.08,0,0,jewels[2]);
}
function rocks(g,f,rand){
  const pick=()=>basalt[Math.floor(rand()*basalt.length)];
  // Each gallery is ringed by split volcanic columns and a rough vaulted roof.
  for(const s of [-1,1]){
    for(let i=-11;i<12;i++){
      const x=s*(17.2+rand()*1.5),z=i*2;
      const w=1.42+rand()*.8;
      drum(g,pick(),x,6,z,w*1.16,w,19+rand()*8,6).rotation.y=rand();
      const h=2+rand()*5;
      drum(g,pick(),s*15.3,h/2-1,z,1.21,1.58,h+1,6).rotation.y=rand();
      stone(g,pick(),s*14.8,-.5,z,2.1,rand()*3+.7,1.8);
      stone(g,pick(),s*13.9,12.1,z,5.25,2.8+rand()*2.7,3.8).rotation.z=s*.52;
      if(i%3===0)vine(g,f,s*12.7,10,z,3.3+rand()*3,rand);
    }
    for(let i=-9;i<10;i++){
      const z=s*21.2,x=i*2.3;
      stone(g,pick(),x,5,z,2.8,12,2.9).rotation.y=.4*rand();
      stone(g,pick(),x,12,z,3.6,4,5);
      if(i%2===0)cluster(f,x,.12,s*18,2.3+rand()*2,jewels[Math.abs(i)%3],rand);
    }
    for(let i=0;i<11;i++){
      const z=i*2.54-13.5;
      const x=s*12.72;
      stone(g,pick(),x,-.27,z,.89,.5+rand()*.45,1.4);
      if(i%2===0)cluster(f,x,.14,z,1.7+rand()*1.55,jewels[(i/2+(s===1?1:0))%3],rand);
      for(let k=0;k<3;k++){
        const X=s*(11.52+.3*rand()),Z=z+rand(),h=.32+.42*rand();
        drum(g,0x30a799,X,h/2,Z,.044,.076,h,5);
        stone(g,0x5bf9d0,X,h,Z,.2,.09,.2);
      }
    }
  }
  // A low landing keeps the entrance legible when the camera looks back.
  box(g,blue,0,-.34,-1,24,.64,28);
  for(let j=0;j<9;j++){
    const z=13.37+j*.75;
    box(g,basalt[(j+2)%5],0,-.26,z,3.8,.5,.744);
    box(g,gold,0,-.004,z,.26,.014,.26).rotation.y=pi/4;
    box(g,iron,0,.005,z,.17,.01,.17).rotation.y=pi/4;
    for(const s of [-1,1]){
      box(g,gold,1.61*s,-.004,z,.056,.014,.75);
      box(g,jade,1.77*s,-.004,z,.13,.014,.13).rotation.y=pi/4;
    }
  }
  for(const s of [-1,1]){
    stone(g,iron,s*8.35,10.8,-17,3.6,1.6,2.4);
    for(const z of falls)stone(g,iron,s*13.8,9.3,z,1.75,1.26,3.24);
  }
  // Broken stone arch high above the entrance to the sun chamber.
  for(const z of [-16.8,-5.6,8.3,18.9]){
    for(let i=0;i<=18;i++){
      const a=pi*i/18;
      const x=14.2*Math.cos(a),y=2+11.6*Math.sin(a);
      const r=i===0||i===18?2.1:2.5;
      stone(g,pick(),x,y,z,r,2+rand()*.8,2.1).rotation.z=.2+a;
      if(i%2===1){
        const h=rand()*3+2;
        drum(g,pick(),x,y-h*.42,z+.1,.95,.06,h,6);
        if(i<6||i>12)vine(g,f,x,y-1,z+1,h+1,rand);
      }
    }
  }
  for(let i=0;i<58;i++){
    const x=rand()*25-12.5,z=rand()*38-18;
    stone(g,pick(),x,15+rand()*1.3,z,5.5,3.1,5);
    if(i%2)drum(g,pick(),x,12.3,z,.6,.025,1+3.2*rand(),6);
  }
  for(const s of [-1,1]){
    for(let k=0;k<13;k++){
      const x=s*(2+rand()*9);
      const h=1.3+1.4*rand();
      vine(g,f,x,10.8-.018*x*x,-14.7+rand()*.52,h,rand);
    }
    for(let k=0;k<55;k++){
      const z=rand()*26-13,x=s*(11.53+.43*rand()),h=.4+rand()*.66;
      for(let j=0;j<6;j++){
        const a=j*tau/6,r=h*(rand()*.5+.17);
        const tip=[x+r*Math.cos(a),h*(.37+rand()*.71),z+r*Math.sin(a)];
        const mid=[x+.28*r*Math.cos(a),h*.43,z+.28*r*Math.sin(a)];
        const p=[x,0,z],q=[mid[0]-.09*Math.sin(a),mid[1],mid[2]+.09*Math.cos(a)];
        f.face(p,q,mid,0x125d75);
        f.face(mid,q,tip,j%3?0x17b79c:0x5eedba);
      }
    }
  }
}

// The altar is a set of concentric carved rings with a sun of cut amber.
// Inlay fragments are separate from the rock so each seal can light up.
function altar(scene,g,f,rand){
  const y=5.37,z=-16.23;
  const on=facets();
  box(g,blue,0,1,-17.9,13.7,3.2,.7);
  for(let i=0;i<5;i++){
    const z0=-14.86-.16*i;
    for(const s of [-1,1]){
      box(g,jade,s*(4.47-.53*i),.205+i*.39,z0,.77,.12,.06);
      box(g,blue,s*(3.72-.53*i),.205+i*.39,z0,.26,.24,.065).rotation.z=pi/4;
      box(g,gold,s*(3.72-.53*i),.205+i*.39,z0+.044,.14,.14,.05).rotation.z=pi/4;
    }
  }
  for(let i=0;i<5;i++){
    const w=10.8-i*1.15;
    box(g,basalt[i],0,.19+i*.39,z-.7,w,.44,3.6-i*.32);
    box(g,i===3?jade:gold,0,.32+i*.39,z+1.11-i*.16,w,.05,.04);
  }
  for(const s of [-1,1]){
    for(const dx of [0,1,2]){
      const x=s*(4.1+.93*dx),h=7.5-1.22*dx;
      drum(g,iron,x,h/2,-16.7,.62,.68,h,6);
      for(const Y of [1.23,h-.29,h-.04])drum(g,Y===1.23?jade:gold,x,Y,-16.7,.72,.72,.11,6);
      cluster(f,x,h,-16.7,1.5-.22*dx,jewels[2],rand);
    }
    cluster(f,s*4.3,.5,-15.3,1.63,jewels[1],rand);
    for(let n=0;n<10;n++){
      const x=s*(.54+n*.51);
      box(g,gold,x,.68,-15.26,.21,.21,.065).rotation.z=pi/4;
    }
  }
  const disc=(r,ink,off,thick)=>drum(g,ink,0,y,z+off,r,r,thick,48).rotation.x=pi/2;
  disc(3.97,blue,-.63,1.25);disc(3.86,gold,-.03,.15);disc(3.78,iron,.08,.15);
  disc(3.2,jade,.18,.12);disc(3.07,blue,.23,.1);
  disc(1.95,gold,.32,.18);disc(1.81,iron,.43,.18);disc(1.48,0xc16a24,.52,.18);
  const point=(a,r,o)=>[r*Math.sin(a),y+r*Math.cos(a),z+o];
  function kite(ink,group,angle,width,r,r1,r2,d){
    const tip=point(angle,r2,d),base=point(angle,r,d);
    group.face(base,point(angle-width,r1,d),tip,ink);
    group.face(base,point(angle+width,r1,d),tip,ink);
  }
  for(let i=0;i<32;i++){
    const a=tau*i/32;
    const cell=place(g,new T.Group(),...point(a,3.49,.23));
    cell.rotation.z=-a;
    box(cell,gold,0,0,0,.54,.42,.19);
    box(cell,blue,0,0,.1,.4,.29,.07);
    box(cell,i%2?jade:gold,0,0,.16,.18,.18,.07).rotation.z=pi/4;
    if(i%2===0){
      kite(0xffc15b,f,a,.17,1.69,2.3,3.13,.36);
      kite(0xd8633e,f,a,.115,1.84,2.3,2.98,.37);
      kite(0xffed75,on,a,.112,1.84,2.3,2.98,.385);
    }else kite(0x64ffed,f,a,.08,1.88,2.17,2.57,.38);
    kite(0x51fcea,f,a,.066,1.52,1.65,1.76,.58);
    const ink=i%2?0xffbc47:0xff983b;
    f.face(point(a,1.39,.62),point(a+tau/32,1.39,.62),[0,y,z+.89],ink);
    on.face(point(a,1.39,.626),point(a+tau/32,1.39,.626),[0,y,z+.9],0xffe778);
  }
  // A carved four-point star at the heart of the wheel.
  for(let i=0;i<8;i++){
    const a=tau*i/8;
    kite(0x90313e,f,a,.38,0,.53,i%2?.88:1.32,.925);
    kite(0xfff57e,f,a,.25,0,.51,i%2?.71:1.13,.93);
  }
  const blaze=on.mesh(true);scene.add(blaze);
  const seals=sites.map(([x,z,ink])=>{
    const path=facets();
    const dx=x*.068,dz=z*.068;
    for(let i=2;i<13;i++){
      const X=i*dx,Z=i*dz,hw=.115;
      path.face([X-.14*dz,.012,Z+.14*dx],[X+.18*dx,.012,Z+.18*dz],[X+.14*dz,.012,Z-.14*dx],ink);
      path.face([X-hw*dz,.012,Z+hw*dx],[X-.15*dx,.012,Z-.15*dz],[X+hw*dz,.012,Z-hw*dx],ink);
    }
    for(let i=0;i<32;i++){
      const a=tau*i/32,b=tau*(i+1)/32;
      const p=(r,A)=>[x+r*Math.sin(A),.012,z+r*Math.cos(A)];
      path.face(p(1.55,a),p(1.55,b),p(1.65,b),ink);
      path.face(p(1.55,a),p(1.65,a),p(1.65,b),ink);
    }
    const m=path.mesh(true);
    scene.add(m);return m;
  });
  return (mask,t)=>{
    blaze.visible=mask===7;
    blaze.material.opacity=.6+.21*Math.cos(2.4*t);
    seals.forEach((seal,i)=>{seal.visible=!!(mask&(1<<i))});
  };
}

const falls=[1,-10.6];
function water(scene,clock){
  // Split the spray into scrolling ribbons and white foam at the waterline.
  const sheet=new T.ShaderMaterial({
    uniforms:{clock},side:T.DoubleSide,
    vertexShader:`
      varying vec2 p;
      void main(){
        p=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }
    `,
    fragmentShader:`
      varying vec2 p;uniform float clock;
      void main(){
        float x=p.x+.015*sin(10.*p.y+clock);
        float band=sin(63.*x)+.7*cos(x*116.)+.5*sin(x*165.);
        float streaks=smoothstep(.76,1.95,band+sin(p.y*22.+6.*clock+9.*sin(60.*x)));
        float foam=1.-smoothstep(.023,.1,p.y+.012*sin(35.*x+clock*5.));
        vec3 c=mix(vec3(.002,.22,.49),vec3(.026,.75,.84),.6+.15*band);
        c=mix(c,vec3(.62,1.,1.),.67*streaks+.76*foam);
        gl_FragColor=vec4(c*(1.-.55*smoothstep(.58,1.,p.y)),1.);
        #include <colorspace_fragment>
      }
    `
  });
  for(const s of [-1,1]){
    place(scene,new T.Mesh(new T.PlaneGeometry(3.6,10.9),sheet),s*8.38,4.92,-17,1,-s*.29);
    for(const z of falls){
      place(scene,new T.Mesh(new T.PlaneGeometry(3.7,9.2),sheet),s*13.63,4.11,z,1,-s*1.56);
    }
  }
  const water=new T.ShaderMaterial({
    uniforms:{clock},
    vertexShader:`
      varying vec2 p;
      void main(){
        p=position.xy;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 p;uniform float clock;
      void main(){
        float caustic=cos(p.x*2.+sin(p.y*6.+clock))+sin(p.y*7.+.7*clock+1.3*cos(p.x*2.-clock));
        float ripple=sin(p.y*22.+2.*clock+sin(p.x*5.5));
        float d=max(abs(p.x)-11.83,abs(p.y)-13.83);
        vec3 water=mix(vec3(.008,.22,.47),vec3(.005,.73,.81),.45+.17*caustic);
        water+=vec3(.27,.34,.46)*smoothstep(1.45,1.97,caustic)*smoothstep(.0,.65,ripple);
        water+=vec3(.36,.44,.4)*(1.-smoothstep(.06,.23,d+.08*ripple));
        gl_FragColor=vec4(water,1.);
        #include <colorspace_fragment>
      }
    `
  });
  const pond=place(scene,new T.Mesh(new T.PlaneGeometry(42,46),water),0,-.18,-1);
  pond.rotation.x=-pi/2;
}

// Billboard all the crystal glows and the spray from the six cascades at
// once. Keeping an opaque depth buffer lets the player occlude the glows.
function radiance(scene,clock){
  const xyz=[],rgb=[],uv=[],ink=new T.Color();
  function glow(x,y,z,r,w,color){
    ink.set(color);
    for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){
      xyz.push(x,y,z);rgb.push(ink.r,ink.g,ink.b);uv.push(a,b,r,w);
    }
  }
  for(const s of [-1,1]){
    for(let i=0;i<11;i+=2){
      glow(s*11.93,1.12,i*2.54-13.5,2.6,2.95,
        [0x1fc7ff,0xbf69ff,0x2cdcb4][(i/2+(s===1?1:0))%3]);
    }
    for(const z of falls)glow(s*13,.14,z,3.2,2,0x6eeaff);
    glow(s*8.3,.22,-16.38,3.4,1.73,0x73f8ff);
    glow(s*4.32,1.13,-14.83,1.78,1.78,0xd787ff);
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geometry.setAttribute('billboard',new T.Float32BufferAttribute(uv,4));
  scene.add(new T.Mesh(geometry,new T.ShaderMaterial({
    uniforms:{clock},vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      uniform float clock; attribute vec4 billboard;
      varying vec3 tint;varying vec2 coord;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        p.xy+=billboard.xy*billboard.zw;
        gl_Position=projectionMatrix*p;
        coord=billboard.xy;
        tint=color*(.33+.05*cos(1.9*clock+position.z));
      }`,
    fragmentShader:`
      varying vec3 tint; varying vec2 coord;
      void main(){
        float a=1.-smoothstep(0.,1.,length(coord));
        gl_FragColor=vec4(tint,a*a);
      }`
  })));
}

function air(scene,clock,rand){
  const glow=canvasMap(96,96,c=>{
    const g=c.createRadialGradient(48,48,0,48,48,48);
    g.addColorStop(0,'#ffffffff');g.addColorStop(.35,'#ffffff73');g.addColorStop(1,'#ffffff00');
    c.fillStyle=g;c.fillRect(0,0,96,96);
  });
  const halo=place(scene,new T.Sprite(new T.SpriteMaterial({
    map:glow,transparent:true,blending:T.AdditiveBlending,color:0xffb627,depthWrite:false
  })),0,5.37,-15.1,10);
  const shafts=canvasMap(128,128,c=>{
    const g=c.createLinearGradient(0,0,128,0);
    g.addColorStop(0,'#85efff00');g.addColorStop(.25,'#8cf4ff70');
    g.addColorStop(.32,'#afffff90');g.addColorStop(.5,'#d8ffff88');
    g.addColorStop(.7,'#94faff3a');g.addColorStop(1,'#85efff00');
    c.fillStyle=g;c.fillRect(0,0,128,128);
  });
  const beams=new T.MeshBasicMaterial({map:shafts,side:T.DoubleSide,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.23});
  for(const [x,z,w] of [[-4.32,3,2.5],[-6.5,3,.86],[1.14,-4,3.82],[3.3,-4,.7],[5,-10,2.2],[-8.3,-12,4.1]]){
    const beam=place(scene,new T.Mesh(new T.PlaneGeometry(w,16),beams),x,6.6,z);
    beam.rotation.z=.47;
  }
  const geom=new T.BufferGeometry(),points=[];
  for(let i=0;i<280;i++)points.push(rand()*25-12.5,rand()*10,rand()*29-15);
  geom.setAttribute('position',new T.Float32BufferAttribute(points,3));
  scene.add(new T.Points(geom,new T.ShaderMaterial({
    uniforms:{clock},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      uniform float clock;varying float flash;
      void main(){
        vec3 p=position;
        p.x+=sin(p.z+clock*.48)*.43;
        p.y+=.46*sin(p.x+clock*.79);
        flash=.58+.38*sin(30.*p.x+p.z+clock);
        vec4 v=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*v;
        gl_PointSize=clamp(65.*flash/-v.z,1.,14.);
      }`,
    fragmentShader:`
      varying float flash;
      void main(){
        vec2 p=abs(gl_PointCoord-.5);
        float shape=1.-smoothstep(.08,.46,p.x+p.y);
        gl_FragColor=vec4(.9,1.,.75,flash*shape);
      }`
  })));
  return lit=>{halo.material.opacity=lit ? .73 : .18};
}

export function buildGrotto(reduce){
  const scene=new T.Scene(),g=new T.Group(),f=facets();
  let seed=5317;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  scene.background=new T.Color(0x1d2243);
  scene.fog=new T.FogExp2(0x362d6c,.016);
  scene.add(new T.HemisphereLight(0xffefff,0x80d0ff,1.6));
  place(scene,new T.DirectionalLight(0xffe9c2,1.8),-8,11,7);
  place(scene,new T.DirectionalLight(0x67ecff,1.5),6,6,-10);
  const clock={value:0};
  floor(scene,rand);rocks(g,f,rand);
  const shine=altar(scene,g,f,rand),ambient=air(scene,clock,rand);
  water(scene,clock);radiance(scene,clock);
  bake(g,scene,true);scene.add(f.mesh());
  return {scene,update(t,_dt,litMask){
    clock.value=reduce?0:t;
    shine(litMask,clock.value);ambient(litMask===7);
  }};
}
