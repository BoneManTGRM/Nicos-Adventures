import {obstacle,render,length,type Motion} from "./rallyRoad";
import skies from "./rallyWorlds.webp";
import cars from "./rallyCars.webp";
import dragons from "./rallyDragons.webp";
import {trails} from "./duel";
import loot from "./rallyLoot.webp";

let art:HTMLImageElement[]=[];
export function preload(){
 if(!art.length)art=[skies,cars,loot,dragons].map(url=>{const im=new Image();im.src=url;return im});
 return Promise.allSettled(art.map(im=>im.decode()));
}
const tones=[
 ["#ff9d35","#ff3825","#ffe59b","#a32625","#ff7922","#301432"],
 ["#a3ff62","#09e6ce","#dcff9c","#10613b","#249a58","#083839"],
 ["#26eaff","#ff25cf","#d7beff","#14134d","#382281","#0c0730"]
];
const tau=2*Math.PI;
export function drawRace(ctx:CanvasRenderingContext2D,m:Motion,seed:number,zone:number,car:number,time:number,preview:boolean){
 if(!art.length||art.some(im=>!im.complete||!im.naturalWidth)){
  render(ctx,m,seed,zone,car,time,preview);return
 }
 const [sky,garage,items,dragon]=art,[accent,edge,sun,far,mid,near]=tones[zone];
 const d=preview?time*6:m.distance,curve=Math.sin(seed*1.74+d*.047);
 const horizon=151;
 const depth=(z:number)=>8/(8+z);
 const x=(p:number,f=0)=>240+curve*73*(1-p)**2-m.x*41*p+f*(10+250*p);
 const y=(p:number)=>horizon+172*p;
 function glow(cx:number,cy:number,r:number,c:string){
  const g=ctx.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+"00");
  ctx.fillStyle=g;ctx.fillRect(cx-r,cy-r,r*2,r*2)
 }
 // The panorama pans much less than the roadside objects.
 ctx.drawImage(sky,0,zone*418+4,1254,409,-20+curve*17,0,520,164);
 const ground=ctx.createLinearGradient(0,149,0,346);
 ground.addColorStop(0,far);ground.addColorStop(.32,mid);ground.addColorStop(1,near);
 ctx.fillStyle=ground;ctx.fillRect(0,horizon,480,210);
 if(!zone){
  glow(123+curve*17,53,49,"#ff8a224d");
  ctx.fillStyle="#fff8ac";
  for(let i=0;i<25;i++){
   const phase=(time*.64+i*.618)%1;
   ctx.fillRect(124+curve*17+Math.sin(i*9)*phase*64,52-Math.sin(phase*2.1)*54,2-phase,3-2*phase)
  }
 }
 // One curved strip per road layer, with perspective-correct lane markings.
 function strip(left:number,right:number,colour:string|CanvasGradient,a=0,b=1.24,steps=18){
  ctx.fillStyle=colour;ctx.beginPath();
  for(let j=0;j<=steps;j++){const p=a+(b-a)*j/steps;ctx.lineTo(x(p,left),y(p))}
  for(let j=steps;j>=0;j--){const p=a+(b-a)*j/steps;ctx.lineTo(x(p,right),y(p))}
  ctx.closePath();ctx.fill()
 }
 const surface=ctx.createLinearGradient(0,horizon,0,360);
 surface.addColorStop(0,["#ffb979","#9bdbbc","#9666fd"][zone]);
 surface.addColorStop(.12,["#78505b","#465c70","#362879"][zone]);
 surface.addColorStop(.55,"#252139");surface.addColorStop(1,"#141328");
 strip(-1.19,1.19,"#160f28");strip(-1.13,1.13,edge);strip(-1,1,surface);
 for(const side of [-1,1]){
  strip(side*.97,side,accent);strip(side*.92,side*.97,accent+"38");
  strip(side*.855,side*.885,"#00021d55");
  strip(side*.46,side*.51,"#00021d44");
  strip(side*.158,side*.207,"#00021d3d");
  strip(side*1.135,side*1.15,sun);
  for(let j=0;j<10;j++){
   const z=6*j-d%6;if(z+3< -1.6)continue;
   const a=depth(z+3),b=depth(Math.max(-1.6,z));
   strip(side*.32,side*.35,"#fff8daed",a,b,3);
   strip(side*1.005,side*1.13,"#fff6e6",a,b,3)
  }
 }
 // Light reflected from the scenery into the vanishing point.
 glow(x(0),151,54,sun+"80");
 for(let j=9;j>=0;j--){
  const z=j*7-d%7;if(z<0)continue;
  const p=depth(z),w=p*[155,191,105][zone];
  for(const side of [-1,1]){
   ctx.save();ctx.translate(x(p,1.32*side),y(p));ctx.scale(side,1);
   ctx.drawImage(items,zone*512,496,512,528,-w*.43,-w*.96,w,w);
   ctx.restore()
  }
 }
 if(!preview&&length-d<43){
  const p=depth(length-d);ctx.save();ctx.translate(x(p),y(p));ctx.scale(p,p);
  ctx.fillStyle=accent;ctx.fillRect(-288,-222,18,222);ctx.fillRect(270,-222,18,222);
  for(let i=0;i<48;i++){ctx.fillStyle=(i+Math.floor(i/24))%2?"#18152f":"#fff";ctx.fillRect(-288+i%24*24,-227+Math.floor(i/24)*24,24,24)}
  ctx.restore()
 }
 // The dragon flies beside the road, leaving every lane available to the driver.
 const lead=preview?6+Math.sin(time*1.8)*2:m.rival-m.distance;
 if(lead> -5){
  const side=zone===1?-1:1;
  const scale=preview?1:Math.max(.52,Math.min(1.33,1-lead*.028));
  const rx=240+side*(preview?143:128*scale+Math.max(0,-lead)*25);
  const ry=(preview?125:125+Math.max(0,-lead)*18)+Math.sin(time*4)*6;
  const w=(preview?158:115)*scale;
  ctx.save();ctx.translate(rx,ry);ctx.scale(side,1);
  glow(0,0,w*.49,accent+"55");
  ctx.drawImage(dragon,zone%2*724,Math.floor(zone/2)*543,724,543,-w/2,-w*.375,w,w*.75);
  ctx.restore()
 }
 for(let j=8;j>=0;j--){
  const item=obstacle(seed,j,m.mode),z=preview?j*11+8:item.pos-d;
  if(z<0||z>46)continue;
  const p=depth(z),cx=x(p,item.lane*2/3),cy=y(p),size=p*(item.rock?116:106);
  ctx.fillStyle="#08062394";ctx.beginPath();ctx.ellipse(cx,cy,size*.4,size*.072,0,0,tau);ctx.fill();
  if(item.ring){
   const w=216*p;
   glow(cx,cy-10*p,60*p,"#ffe945af");
   ctx.drawImage(dragon,724,543,724,543,cx-w/2,cy-199*p,w,w*.75);
   ctx.fillStyle="#ffda3c";ctx.beginPath();ctx.moveTo(cx,cy-41*p);ctx.lineTo(cx+22*p,cy-13*p);ctx.lineTo(cx-22*p,cy-13*p);ctx.fill();
   continue
  }
  const base=cy-(item.rock?0:p*(10+5*Math.sin(time*4+j)));
  if(!item.rock)glow(cx,base-size*.46,size*.7,item.boost?"#15ecffad":"#ffca12bb");
  ctx.drawImage(items,(item.rock?1:item.boost?2:0)*512,0,512,492,cx-size/2,base-size*.95,size,size*.96)
 }
 const cx=240+m.x*132,jump=m.jump?Math.sin(m.jump/.85*Math.PI):0,cy=327-jump*102;
 ctx.fillStyle="#050421bb";ctx.beginPath();ctx.ellipse(cx,323,75-23*jump,14,0,0,tau);ctx.fill();
 glow(cx,322,68,["#ff332559","#03cbff66","#ffaa224d","#be3aff66"][car]);
 const colours=trails[m.trail]||trails[0];
 if(preview||m.boost||m.trail>0)for(const side of [-1,1]){
  for(let n=0;n<colours.length;n++){
   const dx=side*(37+(n-(colours.length-1)/2)*5);
   const bottom=cy+(m.boost?102:55);
   const beam=ctx.createLinearGradient(0,cy-16,0,bottom);
   beam.addColorStop(0,colours[n]);beam.addColorStop(1,colours[n]+"00");
   ctx.fillStyle=beam;ctx.beginPath();ctx.moveTo(cx+dx-3,cy-16);ctx.lineTo(cx+dx+3,cy-16);
   ctx.lineTo(cx+dx*1.8+6,bottom);ctx.lineTo(cx+dx*1.8-6,bottom);ctx.fill()
  }
 }
 ctx.save();ctx.translate(cx,cy+Math.sin(time*10)*.8);ctx.rotate((m.lane-m.x)*.11+(m.hit ? .06*Math.sin(time*38):0));
 if(m.boost){
  for(const side of [-1,1]){
   const a=side*34;
   glow(a,-8,35,"#05ddffff");
   for(const [size,colour] of [[15,"#21dfff"],[7,"#fcffff"]] as const){
    ctx.fillStyle=colour;ctx.beginPath();ctx.moveTo(a-size,-13);ctx.lineTo(a+size,-13);
    ctx.lineTo(a*1.36,14+size*2+Math.sin(time*35)*9);ctx.fill()
   }
  }
 }
 ctx.drawImage(garage,car%2*768,Math.floor(car/2)*512,768,512,-84,-94,168,100);
 if(m.flash)for(let j=0;j<7;j++){
  const a=j*tau/7+time*2,r=72+(.46-m.flash)*84;
  ctx.drawImage(items,0,0,512,492,Math.cos(a)*r-11,Math.sin(a)*r*.7-60,22,22)
 }
 ctx.restore();
 if(m.boost)for(let i=0;i<20;i++){
  const p=(i*.317+time*1.4)%1,side=i%2?1:-1;
  ctx.strokeStyle="#94fcff90";ctx.lineWidth=1.7*p;ctx.beginPath();
  ctx.moveTo(240+side*(108+145*p),153+(i*31%204)*p);
  ctx.lineTo(240+side*(117+149*p),153+(i*31%204)*(p+.075));ctx.stroke()
 }
 if(m.burst>0&&time>0){
  ctx.strokeStyle=colours[0];ctx.lineWidth=2*m.burst;
  ctx.beginPath();ctx.ellipse(cx,cy-45,85+(1-m.burst)*104,54+(1-m.burst)*66,0,0,tau);ctx.stroke()
 }
 if(m.hit){ctx.fillStyle="#ff402f30";ctx.fillRect(0,0,480,360)}
}
