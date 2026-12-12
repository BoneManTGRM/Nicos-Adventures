import * as T from 'three';
import {box,stone,drum,beam,bake,place,canvasMap} from './static.js';
import {lancetGlass,roseGlass} from './glass.js';
import {retablo} from './retablo.js';
import {pewRows} from './layout.js';

const pi=Math.PI, gold=0xf6b941, gilt=0xffdc82, bronze=0x8c5429, pearl=0xffedc7, sienna=0xad6744;
const buff=0xf2cd98, cedar=0x713423, walnut=0x421d20, oak=0xa15531, blue=0x1f5269;
function hoop(g,x,y,z,r,thick,ink,arc=pi){
  return place(g,new T.Mesh(new T.TorusGeometry(r,thick,6,36,arc),new T.MeshLambertMaterial({color:ink})),x,y,z);
}
function tileFloor() {
  const map=canvasMap(1024,1024,(c,w)=>{
    c.fillStyle='#5b3123';c.fillRect(0,0,w,w);
    for(let i=0;i<8;i++)for(let j=0;j<8;j++){
      c.save();c.translate(i*128+64,j*128+64);
      const a=(i+j)%2===0;
      c.fillStyle=a?'#d69970':'#f6d5a2';c.fillRect(-63,-63,126,126);
      c.strokeStyle=a?'#b97756':'#e8ba83';c.lineWidth=2;c.strokeRect(-57,-57,114,114);
      c.rotate(pi/4);c.fillStyle=a?'#ae6244':'#c78154';c.fillRect(-11,-11,22,22);
      if(a) for(let k=0;k<4;k++){
        c.rotate(pi/2);c.fillStyle='#ffe2a4';c.beginPath();c.ellipse(0,24,6,12,0,0,2*pi);c.fill();
      }
      c.restore();
    }
  });
  map.wrapT=map.wrapS=T.RepeatWrapping;map.repeat.set(2.5,5.5);map.anisotropy=4;return map;
}
function rug(){
  const map=canvasMap(384,1024,(c,w,h)=>{
    c.fillStyle='#921832';c.fillRect(0,0,w,h);
    c.fillStyle='#b52c3a';c.fillRect(42,0,300,h);
    for(const x of [6,36,344,374]){c.fillStyle='#f5b952';c.fillRect(x,0,4,h)}
    for(const x of [23,361])for(let y=16;y<1024;y+=32){
      c.save();c.translate(x,y);c.rotate(pi/4);c.fillStyle='#ffc76a';c.fillRect(-6,-6,12,12);c.restore();
    }
    for(let y=128;y<h;y+=256){
      c.save();c.translate(w/2,y);c.rotate(pi/4);
      c.lineWidth=4;c.strokeStyle='#d9683e';c.strokeRect(-80,-80,160,160);
      for(let i=0;i<8;i++){
        c.rotate(pi/4);c.beginPath();c.ellipse(0,44,10,27,0,0,2*pi);c.stroke();
      }
      c.fillStyle='#ef9952';c.fillRect(-10,-10,20,20);c.restore();
    }
  });
  map.wrapT=T.RepeatWrapping;map.repeat.y=4;map.anisotropy=4;return map;
}
function flat(scene,map,w,h,x,y,z){
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshLambertMaterial({map}));
  mesh.position.set(x,y,z);mesh.rotation.x=-pi/2;scene.add(mesh);
}
function pane(scene,map,w,h,x,y,z,a){
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,alphaTest:.35}));
  place(scene,mesh,x,y,z,1,a);
}
function vault(g){
  // Build the painted barrel as convex strips; the decorative ribs follow
  // their exact curvature without requiring double-sided transparent layers.
  const strips=48;
  for(let j=0;j<strips;j++){
    const a=pi*(j+.5)/strips;
    const central=Math.abs(j+.5-strips/2);
    const color=central<3?0x215272:central<3.9?gold:j%2?0xecd1a5:0xffdfad;
    box(g,color,7*Math.cos(a),6+7*Math.sin(a),.5,7*pi/strips+.01,.13,31.1).rotation.z=a-pi/2;
    if(central<3&&j%2===0){
      for(let z=-14;z<16;z+=1.3)stone(g,gilt,6.9*Math.cos(a),6+6.9*Math.sin(a),z,.087,.054,.105);
    }
  }
  for(let i=0;i<6;i++){
    const z=-14.8+6.12*i;
    for(const dz of [-.25,.25])hoop(g,0,6,z+dz,6.8,.085,gold);
    hoop(g,0,6,z,6.8,.25,sienna);hoop(g,0,6,z,6.61,.094,pearl);
    for(let j=0;j<=18;j++){
      const a=j*pi/18;
      box(g,gold,6.52*Math.cos(a),6+6.52*Math.sin(a),z,.18,.12,.36).rotation.z=a-pi/2;
    }
    for(const s of [-1,1]){
      const x=s*6.52;
      box(g,0xb4805b,x,3,z,.66,6,.82);
      for(const dz of [-.33,.33]){
        drum(g,pearl,x-s*.27,3.24,z+dz,.186,.23,4.58,12);
        for(const y of [1,1.15,5.45,5.67])drum(g,gold,x-s*.27,y,z+dz,.256,.26,.094,12);
      }
      for(const [y,w,h,ink] of [[.45,1,.9,sienna],[.95,1.15,.15,buff],[5.68,1.04,.18,bronze],[5.83,1.24,.18,gilt],[6.03,1.46,.22,sienna],[6.19,1.56,.13,pearl]]){
        box(g,ink,x,y,z,w,h,w);
      }
    }
  }
}
function windows(scene,g){
  const glass=[0,1,2].map(n=>lancetGlass(n));
  for(const side of [-1,1]){
    const x=side*7, angle=-side*pi/2;
    box(g,buff,x+side*.2,3.9,.5,.4,7.8,31);
    for(const [y,w,h,color] of [[.6,.24,1.2,blue],[.17,.39,.3,bronze],[1.24,.38,.13,gold],[1.38,.23,.13,pearl]]){
      box(g,color,x,y,.5,w,h,31);
    }
    for(let i=0;i<5;i++){
      const z=-11.74+i*6.12;
      const frame=place(g,new T.Group(),x-side*.06,0,z,1,angle);
      const map=glass[(i+(side===1?1:0))%3];
      pane(scene,map,2.16,4.32,x-side*.092,4.19,z,angle);
      for(const [r,t,col] of [[1.26,.14,sienna],[1.13,.072,gilt],[1.05,.04,bronze]]){
        hoop(frame,0,5.27,.06,r,t,col);
        for(const k of [-1,1])box(frame,col,k*r,3.65,.06,t*2,3.24,t*1.9);
      }
      for(let j=0;j<7;j++){
        const a=(j+1)*pi/8;
        box(frame,gilt,1.27*Math.cos(a),5.27+1.27*Math.sin(a),.21,.159,.25,.07).rotation.z=a-pi/2;
      }
      box(frame,sienna,0,1.96,.14,2.91,.17,.46);box(frame,pearl,0,2.06,.14,3.12,.09,.5);
      for(let j=-4;j<=4;j++)box(frame,gilt,j*.58,.8,.099,.19,.19,.06).rotation.z=pi/4;
      // Reuse the actual glass painting for the reflected colours on the tiles.
      const reflection=new T.Mesh(new T.PlaneGeometry(2.15,4.9),new T.MeshBasicMaterial({map,transparent:true,opacity:.27,depthWrite:false,blending:T.AdditiveBlending}));
      place(scene,reflection,side*4.36,.016,z+.61,1,angle);
      reflection.rotateX(-pi/2);scene.add(reflection);
    }
  }
}
function benches(g){
  for(const z of pewRows)for(const s of [-1,1]){
    const bench=place(g,new T.Group(),s*3.08,0,z);
    box(bench,cedar,0,.5,0,3.16,.13,.69);
    box(bench,oak,0,.81,.31,3.16,.63,.11).rotation.x=.12;
    box(bench,walnut,0,1.12,.35,3.26,.11,.14);
    for(let j=-2;j<=2;j++){
      box(bench,cedar,.59*j,.82,.386,.535,.386,.052);
      box(bench,oak,.59*j,.82,.419,.447,.29,.029);
    }
    for(const k of [-1,1]){
      const x=k*1.57;
      box(bench,cedar,x,.45,0,.145,.88,.76);
      box(bench,walnut,x,.09,0,.24,.16,.89);
      box(bench,oak,x,.87,.048,.18,.126,.78);
      box(bench,gold,x+k*.079,.58,0,.019,.28,.059);
      box(bench,gold,x+k*.08,.64,0,.02,.06,.185);
      stone(bench,oak,x,1.22,.35,.114,.13,.114);
    }
  }
}
function choir(g,scene){
  box(g,sienna,0,6.55,16.13,14,13.1,.26);
  box(g,pearl,0,6.6,15.96,13.85,12.95,.14);
  pane(scene,roseGlass(),4.66,4.66,0,9.61,15.85,pi);
  for(const [r,c] of [[2.35,bronze],[2.46,gilt],[2.6,sienna]])hoop(g,0,9.61,15.8,r,.078,c,pi*2);
  box(g,walnut,0,4.12,14.57,13.93,.28,2.88);
  for(let i=-19;i<=19;i++){
    drum(g,cedar,.34*i,4.82,13.24,.067,.085,1.28);
    stone(g,oak,.34*i,4.83,13.24,.118,.135,.118);
  }
  box(g,gold,0,5.49,13.24,13.81,.12,.17);
  for(const s of [-1,1]){
    box(g,cedar,s*4.4,6.38,14.48,3.29,4.46,1.04);
    for(let i=-5;i<=5;i++){
      const h=5.34-.11*i*i;
      drum(g,i%3===0?gold:0xd4ae75,s*4.4+i*.26,4.8+h*.5,13.85,.117,.117,h,10);
      box(g,walnut,s*4.4+i*.26,5.97,13.73,.154,.18,.013);
    }
    for(const k of [-1,1])box(g,bronze,s*4.4+k*1.57,6.78,13.79,.28,5,.39);
    box(g,cedar,s*.92,1.94,15.72,1.81,3.88,.19);
    for(let i=0;i<3;i++) {
      box(g,bronze,s*.92,.7+i*1.18,15.61,1.38,.99,.05);
      box(g,oak,s*.92,.7+i*1.18,15.56,1.22,.81,.05);
    }
    stone(g,gold,s*.27,1.36,15.42,.106,.106,.106);
  }
}
function bouquet(g,x,y,z){
  drum(g,gold,x,y+.23,z,.24,.137,.46);
  drum(g,pearl,x,y+.46,z,.26,.24,.075);
  for(let i=0;i<15;i++){
    const a=i*2.4,r=.38*Math.sqrt(i/15);
    const h=.57+(.43-r)*.93+.094*Math.sin(i);
    const head=[x+r*Math.cos(a),y+h,z+r*Math.sin(a)];
    beam(g,0x4b894d,[x,y+.41,z],head,.018);
    stone(g,[0xfff9c7,0xff7247,0xf72561,0xffb818][i%4],...head,.117,.125,.117);
  }
}
function sanctuary(scene,g,candle){
  box(g,0xe4bb88,0,6.6,-15.22,14,13.2,.44);
  pane(scene,roseGlass(),2.45,2.45,0,10.79,-14.93,0);
  hoop(g,0,10.79,-14.91,1.27,.106,gold,2*pi);
  for(let j=0;j<3;j++){
    box(g,sienna,0,.064+j*.15,-12.43-j*.16,12.3-j*.22,.145,5.26-.32*j);
    box(g,pearl,0,.131+j*.15,-12.43-j*.16,12.4-j*.22,.059,5.28-.32*j);
  }
  place(g,retablo(),0,.45,-14.78);
  box(g,cedar,0,1.025,-11.87,3.56,1.12,1.09);
  box(g,gold,0,1.04,-11.315,3.32,.85,.048);
  box(g,0xb52437,0,1.04,-11.283,3.18,.72,.027);
  box(g,gilt,0,1.05,-11.25,.095,.54,.044);box(g,gilt,0,1.16,-11.245,.352,.085,.046);
  box(g,pearl,0,1.62,-11.88,3.93,.134,1.34);
  for(const s of [-1,1]){
    bouquet(g,s*2.73,.48,-11.46);bouquet(g,s*3.38,.48,-12.28);bouquet(g,s*1.51,1.69,-11.8);
    for(let i=0;i<3;i++) {
      const x=s*(2.37+i*.53),y=1.94+.33*i;
      drum(g,gold,x,.46+y/2,-12.36,.052,.095,y);
      drum(g,bronze,x,.48,-12.36,.12,.27,.19);
      candle(x,y+.46,-12.36);
    }
    candle(s*.87,1.69,-11.88);
    for(const z of [-8.54,9.6]){
      const x=4.45*s;
      drum(g,sienna,x,.49,z,.17,.3,.91);
      drum(g,buff,x,1.03,z,.54,.26,.26);
      drum(g,gold,x,1.18,z,.54,.56,.077);
      bouquet(g,x,1.19,z);
    }
  }
}
export function buildNave(){
  const scene=new T.Scene(),g=new T.Group(),flames=[];
  scene.background=new T.Color(0xe2bb8f);
  scene.add(new T.HemisphereLight(0xfff4d6,0xffc39c,1.93));
  const key=new T.DirectionalLight(0xffe1bc,1.6);key.position.set(-4,8,5);scene.add(key);
  flat(scene,tileFloor(),14,31,0,0,.5);
  flat(scene,rug(),2.38,25.8,0,.018,3.06);
  vault(g);windows(scene,g);benches(g);choir(g,scene);
  const aura=canvasMap(64,64,c=>{
    const grad=c.createRadialGradient(32,32,0,32,32,32);
    grad.addColorStop(0,'#fffbd6');grad.addColorStop(.23,'#ffcc57ae');grad.addColorStop(1,'#ff852000');
    c.fillStyle=grad;c.fillRect(0,0,64,64);
  });
  const glow=new T.SpriteMaterial({map:aura,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
  function candle(x,y,z){
    drum(g,gold,x,y+.05,z,.133,.09,.12,8);
    drum(g,pearl,x,y+.25,z,.052,.061,.35,8);
    stone(g,0xffb321,x,y+.49,z,.048,.113,.048);
    flames.push(place(scene,new T.Sprite(glow),x,y+.52,z,.73));
  }
  sanctuary(scene,g,candle);
  for(const z of [-6,6]){
    drum(g,bronze,0,9.39,z,.047,.047,7);
    const halo=hoop(g,0,5.89,z,1.25,.072,gold,2*pi);halo.rotation.x=pi/2;
    drum(g,bronze,0,5.91,z,.37,.13,.59);
    stone(g,gilt,0,5.46,z,.16,.32,.16);
    for(let i=0;i<12;i++){
      const a=i*pi/6,x=1.24*Math.sin(a),v=z+1.24*Math.cos(a);
      candle(x,5.93,v);stone(g,gold,x,5.72,v,.067,.16,.067);
      if(i%3===0)beam(g,bronze,[0,7.82,z],[x,5.9,v],.027);
    }
  }
  for(const z of [-10,4]){
    const light=new T.PointLight(0xffc866,23,11,1.6);
    light.position.set(0,4.7,z);scene.add(light);
  }
  bake(g,scene);
  return {scene,animate(time){
    flames.forEach((f,i)=>f.scale.setScalar(.69+.086*Math.sin(8*time+3*i)+.056*Math.sin(13*time+i)));
  }};
}
