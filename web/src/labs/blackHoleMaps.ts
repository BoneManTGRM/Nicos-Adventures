import {createBlackHoleRenderer} from "./blackHoleRenderer";
import {clockRatio, horizonKm, type BlackHolePath} from "./blackHolePhysics";

type Pen = CanvasRenderingContext2D;
const turn = Math.PI*2;
const mint = "#78ffec", gold = "#ffdb72";
function circle(ctx:Pen,x:number,y:number,r:number){
  ctx.beginPath();ctx.arc(x,y,r,0,turn);
}
function light(ctx:Pen,x:number,y:number,r:number,color:string){
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+"00");
  ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);
}
function label(ctx:Pen,text:string,x:number,y:number,size:number,color:string,width=360){
  ctx.font="900 "+size+"px Nunito, sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.fillStyle=color;ctx.fillText(text,x,y,width);
}

// Draw the night sky only once per view, so the moving clocks and trails stay light.
export function starChart(trajectory=false){
  const sheet=document.createElement("canvas");
  sheet.width=900;sheet.height=600;
  // This is a map illustration. Match the silhouette to the map marker,
  // not the angular size of the shadow in the telescope.
  const renderer=createBlackHoleRenderer(sheet);
  renderer.draw({time:3.7,radius:trajectory?34:12,tilt:76,disk:trajectory});
  renderer.dispose();
  const ctx=sheet.getContext("2d")!;
  const vignette=ctx.createRadialGradient(450,300,55,450,300,545);
  vignette.addColorStop(0,"#03072115");vignette.addColorStop(1,"#02041779");
  ctx.fillStyle=vignette;ctx.fillRect(0,0,900,600);
  return sheet;
}

// Cache the granulated photosphere and corona, so playback only blits a sprite.
let sun:HTMLCanvasElement|undefined;
function photosphere(){
  if(sun)return sun;
  const tile=document.createElement("canvas");tile.width=tile.height=160;
  const c=tile.getContext("2d")!;
  c.translate(80,80);
  let seed=37;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  light(c,0,0,79,"#ff6a1190");
  light(c,0,0,42,"#ffad28ed");
  for(let i=0;i<220;i++){
    c.rotate(turn/220);
    c.beginPath();c.moveTo(18,0);c.quadraticCurveTo(22+rand()**4*29,rand()*9,19,4);
    c.strokeStyle=i%4?"#ff862457":"#ffed977d";c.lineWidth=rand()*2;c.stroke();
  }
  const g=c.createRadialGradient(-5,-6,2,0,0,22);
  g.addColorStop(0,"#fffef5");g.addColorStop(.64,"#ffef97");g.addColorStop(.9,"#ffb13b");g.addColorStop(1,"#ff6823");
  circle(c,0,0,22);c.fillStyle=g;c.fill();c.clip();
  for(let i=0;i<950;i++){
    c.fillStyle=i%3?"#ffffed59":"#f3662529";
    circle(c,rand()*44-22,rand()*44-22,rand()*1.4);c.fill();
  }
  sun=tile;return tile;
}
function horizon(ctx:Pen,r:number,marked=false){
  const g=ctx.createRadialGradient(450,300,r-1,450,300,r+54);
  g.addColorStop(0,"#fff5ba");g.addColorStop(.08,"#ffab51da");g.addColorStop(.3,"#f45d3c60");g.addColorStop(1,"#b6177400");
  circle(ctx,450,300,r+54);ctx.fillStyle=g;ctx.fill();
  circle(ctx,450,300,r);ctx.fillStyle="#01030c";ctx.fill();
  ctx.strokeStyle=marked?mint:gold;ctx.lineWidth=4;ctx.stroke();
}
export function drawRadius(ctx:Pen,mass:number,es:boolean){
  // The ruler and disk use a single scale, in contrast to the apparent shadow.
  const km=horizonKm(mass),scale=2.47,r=km*scale;
  label(ctx,es?"Horizonte de sucesos":"Event horizon",450,44,36,mint,650);
  for(let i=10;i<=90;i+=10){
    circle(ctx,450,300,i*scale);ctx.strokeStyle="#b9cbff35";ctx.lineWidth=1.8;ctx.stroke();
  }
  horizon(ctx,r,true);
  ctx.beginPath();ctx.moveTo(450,300);ctx.lineTo(450+r,300);
  ctx.strokeStyle=mint;ctx.lineWidth=5;ctx.stroke();
  for(const x of [450,450+r]){circle(ctx,x,300,7);ctx.fillStyle="#fff";ctx.fill()}
  const edge=450+r;
  ctx.beginPath();ctx.moveTo(edge+7,300);ctx.lineTo(edge+34,270);ctx.lineTo(800,270);
  ctx.lineWidth=2;ctx.strokeStyle="#b7fff9bb";ctx.stroke();
  label(ctx,es?"Radio":"Radius",Math.max(740,edge+75),206,30,"#c5fff7",180);
  label(ctx,"≈ "+km.toFixed(1)+" km",Math.max(740,edge+75),246,36,"white",210);
  const strip=10*scale;
  for(let i=0;i<10;i++){
    ctx.fillStyle=i%2?"#328393":mint;ctx.fillRect(450-strip*5+i*strip,543,strip+.4,10);
  }
  label(ctx,es?"Cada barra mide 10 km":"Each bar is 10 km",450,577,28,"white",620);
}
export function drawTrail(ctx:Pen,path:BlackHolePath,ray:boolean,fraction:number,preview=true,ghost?:BlackHolePath,grid=true){
  const scale=34, color=ray?mint:gold;
  if(grid){
  for(let i=2;i<=14;i+=2){
    circle(ctx,450,300,i*scale);ctx.strokeStyle="#acccff3f";ctx.lineWidth=1.5;ctx.stroke();
  }
  ctx.strokeStyle="#b2c9ff2d";ctx.beginPath();ctx.moveTo(0,300);ctx.lineTo(900,300);
  ctx.moveTo(450,0);ctx.lineTo(450,600);ctx.stroke();
  }
  circle(ctx,450,300,scale);ctx.strokeStyle="#ffe5bdbb";ctx.lineWidth=1.5;ctx.stroke();
  if(ghost){
    ctx.beginPath();
    ghost.points.forEach(({x,y},i)=>i?ctx.lineTo(450+x*scale,300-y*scale):ctx.moveTo(450+x*scale,300-y*scale));
    ctx.setLineDash([3,9]);ctx.lineWidth=4;ctx.strokeStyle="#caa7ff";ctx.stroke();ctx.setLineDash([]);
  }
  const p=path.points,index=Math.round(fraction*(p.length-1));
  function trail(from:number,end:number){
    ctx.beginPath();
    for(let i=from;i<=end;i++){
      const x=450+p[i].x*scale,y=300-p[i].y*scale;
      if(i===from)ctx.moveTo(x,y);else ctx.lineTo(x,y);
    }
    ctx.stroke();
  }
  ctx.lineCap="round";ctx.lineJoin="round";
  if(preview&&index<p.length-1){
    ctx.lineWidth=4;ctx.strokeStyle=color+"c0";ctx.setLineDash([8,14]);trail(index,p.length-1);
    ctx.setLineDash([]);
  }
  if(index){
    ctx.shadowColor=color;ctx.shadowBlur=16;ctx.lineWidth=7;ctx.strokeStyle=color;trail(0,index);
    ctx.shadowBlur=0;ctx.strokeStyle="white";ctx.lineWidth=2;trail(Math.max(0,index-48),index);
  }
  // Show which way the traveller heads, even on a paused or still preview.
  if(preview||fraction>.33){
  const j=Math.floor((p.length-1)*.32),b=p[j+1],a=p[j-1];
  ctx.save();ctx.translate(450+p[j].x*scale,300-p[j].y*scale);
  ctx.rotate(Math.atan2(a.y-b.y,b.x-a.x));
  ctx.beginPath();ctx.moveTo(-10,-11);ctx.lineTo(4,0);ctx.lineTo(-10,11);
  ctx.strokeStyle=color;ctx.lineWidth=5;ctx.stroke();ctx.restore();
  }
  const x=450+p[index].x*scale,y=300-p[index].y*scale;
  if(index===p.length-1&&path.outcome==="captured")return;
  light(ctx,x,y,ray?51:73,ray?"#59f9ffaf":"#ffc23bb3");
  if(!ray){
    ctx.save();ctx.translate(x,y);
    ctx.rotate(Math.atan2(300-y,450-x));
    const stretch=1+.55*Math.max(0,1-Math.hypot(x-450,y-300)/122);
    ctx.scale(stretch,1/stretch);
    ctx.drawImage(photosphere(),-80,-80);
    ctx.restore();
  } else {
    circle(ctx,x,y,13);ctx.fillStyle=mint;ctx.fill();
    circle(ctx,x,y,8);ctx.fillStyle="white";ctx.fill();
    ctx.fillStyle="#9ff8ff";ctx.fillRect(x-24,y-1,48,2);ctx.fillRect(x-1,y-24,2,48);
  }
}
export function drawClocks(ctx:Pen,distance:number,seconds:number,es:boolean){
  // The two dials use the same scale.
  const near=seconds*clockRatio(distance);
  horizon(ctx,41);
  for(const [i,value] of [near,seconds].entries()){
    const x=i?686:214,c=i?mint:gold,y=296;
    label(ctx,i?(es?"Muy lejos":"Far away"):(es?"Cerca":"Near"),x,67,41,c);
    circle(ctx,x,y,155);ctx.fillStyle="#090e25ee";ctx.fill();
    circle(ctx,x,y,150);ctx.strokeStyle="#7ba2da5a";ctx.lineWidth=11;ctx.stroke();
    if(value>0){
      ctx.beginPath();ctx.arc(x,y,150,-Math.PI/2,value/10*turn-Math.PI/2);
      ctx.strokeStyle=c;ctx.shadowColor=c;ctx.shadowBlur=14;ctx.stroke();ctx.shadowBlur=0;
    }
    ctx.save();ctx.translate(x,y);
    for(let j=0;j<50;j++){
      ctx.rotate(turn/50);ctx.fillStyle=j%5?"#d3e8ff7f":c;
      ctx.fillRect(j%5?-1.4:-3,-132,j%5?2.8:6,j%5?10:22);
    }
    ctx.rotate(value*turn/10);ctx.beginPath();ctx.moveTo(-7,18);ctx.lineTo(0,-111);ctx.lineTo(7,18);
    ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.restore();
    circle(ctx,x,y,12);ctx.fillStyle="white";ctx.fill();
    label(ctx,value.toFixed(1)+" s",x,516,64,"white");
  }
}

