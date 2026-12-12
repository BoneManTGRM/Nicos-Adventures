import * as T from 'three';

// All coordinates are angular offsets on the valley panorama, in texels.
// The same coordinates locate the plume and the name markers in the lookout.
const popo=75,izta=-86;
const elevation=173;
const scale=4096/(2*Math.PI);
export function skyPoint(x,y,r=99) {
  return new T.Vector3(r*Math.sin(x/scale),y*r/scale,-r*Math.cos(x/scale));
}
export const peaks=[skyPoint(izta,110),skyPoint(popo,110)];

export function summits(c,poly) {
  // Iztaccíhuatl. The head, chest, knees and feet form the sleeping silhouette.
  c.save();c.translate(izta,-158);
  const line=[[-221,122],[-150,70],[-110,55],[-93,46],[-78,23],[-70,18],[-58,16],[-51,21],[-48,27],[-34,33],[-19,21],[-8,7],[2,3],[14,7],[24,17],[31,19],[37,27],[49,24],[56,19],[63,21],[71,31],[86,38],[92,36],[106,44],[131,68],[179,92],[228,160]];
  poly('#939dcb',...line,[230,160],[-220,160]);
  line.slice(1).forEach(([x,y],i)=>{
    const [u,v]=line[i];
    poly(y>v?'#737fb0':'#b2b3d8',[u,v],[x,y],[x*1.32-12,153],[u*1.32,148]);
  });
  poly('#fffaf6',...line.slice(2,-3),[101,55],[90,42],[75,46],[80,61],[64,37],[55,34],[47,58],[46,36],[33,48],[18,25],[8,43],[7,26],[-13,61],[-11,37],[-24,45],[-18,30],[-32,44],[-53,36],[-70,54],[-64,35],[-78,49],[-92,51]);
  poly('#d0e4fc',[2,3],[14,7],[24,17],[31,19],[37,27],[49,24],[36,35],[29,31],[31,41],[17,24],[17,33],[8,20]);
  poly('#dae9ff',[-58,16],[-48,27],[-34,33],[-51,32],[-55,36]);
  poly('#e0f1ff',[56,19],[63,21],[71,31],[86,38],[70,35],[65,28],[69,40]);
  c.restore();

  // Popocatépetl. Keep the broad summit rim darker than the snow line.
  c.save();c.translate(popo,-elevation);
  const slope=[[-193,149],[-128,95],[-91,74],[-59,46],[-38,32],[-17,3],[-12,0],[13,0],[20,5],[37,29],[57,45],[72,60],[111,83],[155,115],[212,151]];
  poly('#7a78a6',...slope,[211,174],[-197,174]);
  poly('#a3a3ce',...slope.slice(0,7),[-23,53],[-45,93],[-134,151]);
  poly('#544e79',[14,3],[37,29],[39,49],[87,95],[32,78],[1,44]);
  poly('#7578a0',[37,29],[57,45],[72,60],[111,83],[155,115],[100,91],[76,82]);
  poly('#484870',[-6,20],[22,74],[51,142],[-15,111],[-21,52]);
  poly('#8986b6',[-29,30],[-33,70],[-76,136],[-69,88]);
  poly('#fffaf4',[-128,95],[-91,74],[-59,46],[-38,32],[-28,19],[-19,24],[-17,34],[-8,23],[-19,55],[-17,43],[-50,82],[-33,50],[-62,72],[-58,61],[-89,88],[-77,74]);
  poly('#d9e9ff',[31,21],[37,29],[57,45],[72,60],[111,83],[84,71],[69,65],[77,78],[48,52],[47,59],[27,33],[38,40]);
  poly('#eff6ff',[-20,17],[-21,33],[-32,43],[-31,26]);
  poly('#cdcfee',[11,30],[28,53],[45,86],[28,68]);
  poly('#604565',[-27,17],[-17,3],[-12,0],[13,0],[21,6],[29,18],[14,12],[3,17],[-8,11],[-16,13]);
  poly('#ff6036',[-18,3],[-13,2],[14,2],[19,6],[10,6],[4,11],[-5,6],[-11,8]);
  // A short, luminous channel high on the cone.
  poly('#f55732',[4,5],[-3,20],[0,27],[-12,42],[-12,48],[-25,69],[-16,48],[-17,41],[-6,26],[-8,21],[-3,5]);
  poly('#ffbb42',[2,5],[-5,20],[-3,26],[-15,42],[-5,26],[-7,20],[-2,5]);
  poly('#ff8038',[10,6],[14,14],[13,20],[27,40],[17,19],[17,13],[14,4]);
  c.restore();
}

// A small animated, transparent patch follows the curvature of the sky.
// Updating this texture leaves the static panorama and town shadows intact.
export function volcano(parent) {
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=384;
  const ctx=canvas.getContext('2d');
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
  texture.generateMipmaps=false;texture.minFilter=T.LinearFilter;
  const geo=new T.PlaneGeometry(1,1,16,1),{position,uv}=geo.attributes;
  for(let i=0;i<position.count;i++){
    const v=skyPoint(popo-64+uv.getX(i)*192,elevation-20+uv.getY(i)*144);
    position.setXYZ(i,v.x,v.y,v.z);
  }
  const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({map:texture,transparent:true,fog:false,depthWrite:false}));
  mesh.renderOrder=-9;parent.add(mesh);
  let last=-1;
  function puff(x,y,r,tint) {
    ctx.fillStyle=tint;ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill();
  }
  function glow(x,y,r,color){
    const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'rgba(255,106,21,0)');
    ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);
  }
  return (time,reduced,eruption)=>{
    const t=reduced?1.8:time;
    if(t-last<1/24&&!eruption)return;
    last=t;
    const cycle=(t+1.15)%12;
    const flame=Math.max(0,Math.sin(Math.min(cycle,3.6)*Math.PI/3.6))**2;
    const strength=Math.max(flame,eruption);
    ctx.resetTransform();ctx.clearRect(0,0,512,384);
    ctx.scale(8/3,8/3);ctx.translate(64,124);
    // Overlapping clouds expand as they rise, cool and drift east.
    for(let i=0;i<16;i++){
      const u=((i+t*2.2)%16)/16;
      const x=55*u*u+Math.sin(i*2.7+u*3)*(1+11*u);
      const y=-1-79*u;
      const r=(5+17*u+strength*2)*(.94+.15*Math.cos(i*5));
      ctx.globalAlpha=.84*Math.min(1,(1-u)*3);
      puff(x,y,r,u<.25?'#70516b':'#796e89');
      puff(x+r*.43,y-r*.24,r*.83,'#a59ab0');
      puff(x-r*.48,y-r*.35,r*.71,'#cfbaba');
      puff(x-r*.42,y-r*.61,r*.53,'#f6ddcc');
      puff(x+r*.88,y-r*.16,r*.61,'#a89db1');
      puff(x+r*.92,y-r*.41,r*.45,'#d8c8ca');
    }
    ctx.globalAlpha=1;
    glow(0,0,18+strength*13,'#ff5516');
    glow(-1,-3,10+strength*7,'#ffcc3c');
    // Fountains rise in parabolic arcs and fall back into the crater.
    // The lookout control swells the same eruption seen from the bridge.
    for(let i=-4;i<=4;i++){
      const height=(6+strength*(36-Math.abs(i)*4))*(.84+.16*Math.cos(t*6+i*5));
      const spread=i*(2+strength*4.6);
      for(let j=0;j<14;j++){
        const u=((t*1.55+j/14+i*1.1+10)%1)*.88;
        const x=spread*u+Math.sin(i+u*4)*2;
        const y=1-4*height*u*(1-u);
        ctx.globalAlpha=Math.min(1,strength*1.4)*(1-u);
        puff(x,y,2.2-u*1.3,'#ff4c15');puff(x,y,1.35-u,'#ffdc55');
      }
    }
    for(let i=0;i<35;i++){
      const u=(t*(.61+i%5*.075)+i*.618)%1;
      const x=Math.sin(i*34.3)*(4+u*(14+strength*23));
      const h=(12+36*strength)*(.4+.6*Math.sin(i*19)**2);
      const y=-4*h*u*(1-u);
      ctx.globalAlpha=(1-u)*(.62+.38*strength);
      puff(x,y,1.86-u*.7,'#f64b19');puff(x,y,1.21-u*.5,'#ffdf56');
    }
    ctx.globalAlpha=1;ctx.fillStyle='#ff7730';
    ctx.beginPath();ctx.ellipse(0,2,15,3,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#fff48d';ctx.beginPath();ctx.ellipse(-2,1,11,1.7,0,0,Math.PI*2);ctx.fill();
    texture.needsUpdate=true;
  };
}
