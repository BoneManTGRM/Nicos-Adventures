import * as T from 'three';
import { paint, place, box, beam, drum } from './static.js';

const navy=0x201840, royal=0x263fa6, teal=0x07bfb9, jade=0x04888b;
const red=0xe51849, wine=0x9a153b, gold=0xffb81b, lemon=0xffeb66, white=0xfff6db;
const bolt=[[.08,1],[-.61,-.1],[-.05,-.04],[-.4,-1],[.64,.29],[.12,.19],[.67,1]];
const star=Array.from({length:10},(_,i)=>{
  const a=i*Math.PI/5, r=i%2 ? .5 : 1;
  return [Math.sin(a)*r,Math.cos(a)*r];
});

// Cut flat shapes directly into coloured triangles, including the canvas artwork.
function patch(parent,color,x,y,z,outline,scale=1,angle=0){
  const shape=new T.Shape(outline.map(([u,v])=>new T.Vector2(u,v)));
  const mesh=place(parent,new T.Mesh(new T.ShapeGeometry(shape),paint(color)),x,y,z,scale);
  mesh.rotation.z=angle;
  return mesh;
}
function canvas(parent){
  box(parent,navy,0,.145,0,8.4,.29,8.4);
  box(parent,gold,0,.246,0,8.44,.058,8.44);
  box(parent,teal,0,.288,0,8.42,.042,8.42);
  const mat=place(parent,new T.Group(),0,.31,0);
  mat.rotation.x=-Math.PI/2;
  const square=[[-1,-1],[1,-1],[1,1],[-1,1]];
  patch(mat,navy,0,0,0,square,4.07);
  patch(mat,white,0,0,.001,square,3.87);
  for(let i=0;i<4;i++){
    const corner=place(mat,new T.Group(),0,0,0);
    corner.rotation.z=i*Math.PI/2;
    const color=i%2?red:teal;
    patch(corner,color,0,0,.002,[[3.87,1.05],[3.87,3.87],[1.05,3.87]]);
    patch(corner,navy,0,0,.003,[[3.87,1.63],[3.87,3.87],[1.63,3.87]]);
    patch(corner,gold,3.16,3.16,.004,star,.49,-Math.PI/4);
    patch(corner,navy,0,0,.003,[[2.96,0],[1.49,.57],[1.84,0],[1.49,-.57]]);
    patch(corner,color,0,0,.004,[[2.68,0],[1.7,.39],[1.92,0],[1.7,-.39]]);
    for(const sign of [-1,1])
      patch(corner,gold,3.39,.69*sign,.002,star,.22);
  }
  // El Rayo's sunburst in the centre of the mat.
  for(let i=0;i<16;i++){
    const len=i%2?2.37:2.09;
    if(i%4===0) continue;
    patch(mat,i%2?gold:red,0,0,.002,[[-.35,1.41],[0,len],[.35,1.41]],1,i*Math.PI/8);
  }
  const circle=Array.from({length:40},(_,i)=>[Math.cos(i*Math.PI/20),Math.sin(i*Math.PI/20)]);
  const rings=[[navy,1.78],[gold,1.68],[red,1.55],[navy,1.32],[jade,1.23],[teal,1.05]];
  rings.forEach(([color,r],i)=>patch(mat,color,0,0,.003+i*.0009,circle,r));
  patch(mat,navy,0,0,.008,bolt,1.44);
  patch(mat,gold,0,0,.009,bolt,1.28);
  patch(mat,lemon,0,0,.01,[[.17,.99],[-.39,.02],[-.07,.06],[.52,.99]]);
  for(const sign of [-1,1]){
    patch(mat,white,sign*.91,0,.008,star,.19);
    box(parent,wine,0,.08,4.37*sign,3.16,.16,.36);
    box(parent,red,0,.161,4.37*sign,3.16,.025,.36);
    box(parent,gold,0,.126,4.551*sign,3.16,.023,.013);
  }
  for(let i=0;i<4;i++){
    const side=place(parent,new T.Group(),0,0,0,1,i*Math.PI/2);
    for(let j=-7;j<=7;j++){
      patch(side,j%2?gold:teal,j*.54,.127,4.205,[[-.16,0],[0,.09],[.16,0],[0,-.09]]);
    }
  }
}

function corner(parent,s,t){
  const post=place(parent,new T.Group(),4*s,0,4*t);
  const color=s*t>0?red:teal;
  const shade=s*t>0?wine:jade;
  drum(post,navy,0,1.51,0,.094,.13,2.58,8);
  drum(post,gold,0,.402,0,.2,.25,.165,8);
  drum(post,shade,0,1.04,0,.156,.155,1.13,8);
  for(const y of [.56,1.52,1.8,2.72]) drum(post,gold,0,y,0,.167,.167,.068,8);
  drum(post,color,0,1.665,0,.19,.19,.21,8);
  drum(post,lemon,0,2.907,0,.03,.165,.265,6);
  // Padded turnbuckles face the two sets of ropes meeting at each post.
  for(const angle of [s>0?-Math.PI/2:Math.PI/2,t>0?Math.PI:0]){
    const pad=place(post,new T.Group(),0,0,0,1,angle);
    for(const y of [.72,1.04,1.36]){
      box(pad,shade,0,y,.305,.242,.24,.34);
      box(pad,color,0,y,.374,.251,.19,.34);
      box(pad,white,0,y,.507,.255,.193,.033);
    }
  }
  // The four short standards point inward, parallel to the sides of the ring.
  const flag=place(post,new T.Group(),0,2.65,0,1,t*Math.PI/2);
  patch(flag,navy,0,0,0,[[0,.01],[.58,.09],[1.15,-.1],[.87,-.32],[1.09,-.63],[.51,-.5],[0,-.58]]);
  for(const depth of [-.006,.006]) patch(flag,color,0,0,depth,[[.04,-.04],[.57,.034],[1.06,-.12],[.8,-.32],[.98,-.56],[.51,-.44],[.04,-.53]]);
  patch(flag,gold,.471,-.23,.012,bolt,.27);
  patch(flag,gold,.471,-.23,-.012,bolt,.27);
}

function sideBunting(parent,x){
  const side=place(parent,new T.Group(),x,0,0,1,Math.PI/2);
  const colors=[teal,red,gold,royal,0xf05f98];
  for(const sign of [-1,1]) beam(side,navy,[sign*4,2.308,0],[sign*4,2.308,-Math.sign(x)*.16],.018);
  for(let j=0;j<14;j++){
    const a=-4+j*8/14, b=a+8/14;
    const ya=2.02+.018*a*a, yb=2.02+.018*b*b;
    beam(side,navy,[a,ya,0],[b,yb,0],.013);
    const mid=(a+b)/2, y=(ya+yb)/2;
    patch(side,colors[j%5],0,0,0,[[a+.04,ya],[b-.04,yb],[mid,y-.33]]);
    for(const depth of [-.004,.004]) patch(side,white,mid,y-.104,depth,star,.061);
  }
}

export function arena(){
  const ring=new T.Group();
  canvas(ring);
  for(const s of [-1,1]){
    sideBunting(ring,s*4.16);
    for(const t of [-1,1]){
      corner(ring,s,t);
      // Separate end stanchions leave both entrances clear for the player.
      drum(ring,navy,1.86*s,.918,4*t,.068,.083,1.206,8);
      drum(ring,gold,1.86*s,1.513,4*t,.107,.107,.064,8);
      drum(ring,gold,1.86*s,.368,4*t,.109,.135,.094,8);
    }
    for(const [i,color] of [teal,white,red].entries()){
      const y=.72+i*.32;
      beam(ring,color,[s*4,y,-4],[s*4,y,4],.035);
      for(const t of [-1,1]) beam(ring,color,[s*1.86,y,t*4],[s*4,y,t*4],.035);
    }
  }
  return ring;
}
