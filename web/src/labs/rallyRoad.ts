import type {Feats} from "./duel";
export const paint=["#ff375c","#0be6ff","#ffca23","#ae75ff"];
export type Motion={distance:number;x:number;lane:number;jump:number;boost:number;hit:number;stars:number;last:number;flash:number;
 rivalX:number;air:number;spin:number;magnet:number;tricks:number;mode:number;charge:number;rival:number;chain:number;best:number;rings:number;burst:number;elapsed:number;trail:number};
export const startMotion=(mode=0,trail=0):Motion=>({distance:0,x:0,lane:0,jump:0,boost:0,hit:0,stars:0,last:-1,flash:0,
 rivalX:1,air:0,spin:0,magnet:0,tricks:0,mode,charge:3,rival:5,chain:0,best:0,rings:0,burst:0,elapsed:0,trail});
export const length=112;
export function obstacle(seed:number,i:number,mode=0){
 const offset=mode===2?Math.floor(i/2):i;
 // Each replay changes the racing line, with paired stars on combo legs.
 const pattern=[[0,1,2,2,1,0,1,2,1],[2,1,0,1,2,1,1,0,2],[1,0,1,2,2,1,0,0,1],[1,2,1,0,1,2,2,1,0]];
 const lane=(pattern[Math.floor(seed/3)%4][offset]+seed)%3-1;
 const ring=mode===1&&(i===1||i===4||i===7);
 return {lane,ramp:i===2||i===6,wide:i===2,pos:12+11*i,rock:!ring&&(i===3||i===7)&&mode!==2,boost:mode!==2&&i===5,ring};
}
export function jumpOrSpin(m:Motion){
 if(m.distance>=length)return false;
 if(m.air>0&&!m.spin){
  m.spin=m.air;m.tricks++;m.magnet=3.6;m.stars+=3;m.flash=.5;
  m.boost=Math.max(m.boost,1.35);return true
 }
 if(m.jump)return false;
 m.jump=.85;return true
}
export function nitro(m:Motion){
 if(m.charge!==3||m.distance>=length)return false;
 m.charge=0;m.boost=Math.min(m.boost+1.55,3.4);m.hit=0;m.burst=.7;return true
}
export function result(m:Motion):Feats{
 const first=m.distance>m.rival;
 const goal=m.mode===0?first:m.mode===1?m.rings>0:m.best>=3;
 return {tricks:m.tricks,wins:Number(first),rings:m.rings,chain:m.best,crowns:Number(goal)}
}
export function drive(m:Motion,dt:number,seed:number,easy:boolean,ping:(a:number[])=>void){
 if(m.distance>=length)return true;
 m.x+=(m.lane-m.x)*(1-Math.exp(-13*dt));
 const passSide=m.x>.32?-1:m.x<-.32?1:Math.sign(m.rivalX)||1;
 m.rivalX+=(passSide-m.rivalX)*(1-Math.exp(-6*dt));
 m.magnet=Math.max(0,m.magnet-dt);
 m.air=Math.max(0,m.air-dt);
 if(!m.air)m.spin=0;
 m.jump=Math.max(0,m.jump-dt);m.boost=Math.max(0,m.boost-dt);m.hit=Math.max(0,m.hit-dt);m.flash=Math.max(0,m.flash-dt);m.burst=Math.max(0,m.burst-dt);
 const pace=easy?8:11,speed=pace*(m.hit ? .45:m.boost?1.65:1);
 const moving=Math.min(dt,(length-m.distance)/speed);
 m.elapsed+=moving;
 m.rival+=moving*pace*((easy ? .952:.995)+(m.rival>65&&m.rival<80 ? .23:0));
 m.distance=Math.min(length,m.distance+dt*speed);
 for(let i=m.last+1;i<9;i++){
  const item=obstacle(seed,i,m.mode);
  if(item.pos>m.distance)break;
  m.last=i;
  const pulled=m.magnet>0&&!item.rock&&!item.ring&&!item.boost&&!item.ramp;
  if(!item.wide&&!pulled&&Math.abs(m.x-item.lane)>.5){if(!item.rock&&!item.boost)m.chain=0;continue}
  if(item.ring){
   if(m.jump>.03){m.rings++;m.stars+=3;m.flash=.55;m.charge=3;ping([588,784,988,1175])}
   continue
  }
  if(item.rock){
   if(m.jump>.03||m.boost){m.stars+=2;m.flash=.45;ping([740,988])}
   else{m.hit=.5;m.chain=0;ping([146,110])}
  }else if(item.boost){m.boost=Math.max(2,m.boost);ping([440,660,880])}
  else{
   if(item.ramp){m.jump=m.air=1.35;m.spin=0;ping([330,494,660,988])}
   m.chain++;m.best=Math.max(m.best,m.chain);
   m.charge=Math.min(3,m.charge+1);
   m.stars+=m.chain>=3?2:1;m.flash=.32;
   if(item.ramp)continue;
   const tone=[523,659,784,988,1175][Math.min(4,m.chain-1)];ping([tone,tone*1.25])
  }
 }
 return m.distance>=length;
}
const palettes=[
 ["#5c328f","#ff7480","#ffdd8a","#963550","#562244","#ffc648"],
 ["#1377b4","#56d9e8","#fff6ad","#2d928e","#115555","#8cffb2"],
 ["#100f3e","#40248f","#fd70c6","#443595","#191642","#35faff"]
];
export function render(ctx:CanvasRenderingContext2D,m:Motion,seed:number,zone:number,car:number,clock:number,preview=false){
 const [top,mid,light,mountain,ground,neon]=palettes[zone],night=zone===2;
 const d=preview?clock*7:m.distance,road=seed*1.74+d*.047;
 const rect=(c:string,x:number,y:number,w:number,h:number)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
 const poly=(c:string,...xy:number[])=>{ctx.fillStyle=c;ctx.beginPath();for(let i=0;i<xy.length;i+=2)ctx.lineTo(xy[i],xy[i+1]);ctx.closePath();ctx.fill()};
 const dot=(c:string,x:number,y:number,r:number,h=r)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,r,h,0,0,Math.PI*2);ctx.fill()};
 const grad=ctx.createLinearGradient(0,0,0,151);grad.addColorStop(0,top);grad.addColorStop(.64,mid);grad.addColorStop(1,light);ctx.fillStyle=grad;ctx.fillRect(0,0,480,151);
 const sun=337+28*Math.sin(road*.4);
 ctx.save();ctx.shadowColor=light;ctx.shadowBlur=22;dot(night?"#ffeaff":"#fff5b2",sun,79,37);ctx.restore();
 if(night){dot(mid,sun-13,70,31);for(let i=0;i<42;i++)dot("#fffd",i*109%480,i*37%98,1+(i%5)*.15)}
 else for(let i=0;i<5;i++){
  const x=(i*133+clock*4+45)%620-65,y=40+i%3*19;
  dot("#fff7",x,y,42,6);dot("#fff7",x+13,y-6,22,7);
 }
 for(let i=-1;i<9;i++){
  const x=i*71+Math.sin(road)*12;
  if(!night)poly(mountain,x-61,146,x,81+i*i%33,x+68,146);
  else{
   const y=54+(i+2)*41%57;rect(mountain,x,y,54,150-y);
   for(let j=0;j<22;j++)rect(j%3===0?neon:mid,x+6+j%4*12,y+6+Math.floor(j/4)*13,5,5)
  }
 }
 if(!zone){
  const x=155+18*Math.sin(road);
  poly(ground,x-117,150,x-21,61,x+19,61,x+125,150);
  poly("#ff473d",x-21,61,x+19,61,x+68,106,x+16,79,x+20,107,x-8,76,x-53,103);
  dot("#ffdb64",x,61,22,4);
  for(let i=0;i<18;i++){const p=(i*.31+clock*.55)%1;dot(light,x+Math.sin(i*12)*p*39,60-p*48,2.5-p*2)}
 }
 rect(ground,0,140,480,220);
 function point(p:number){
  const w=12+254*p,x=240+Math.sin(road)*79*(1-p)*(1-p)-m.x*41*p;
  return {x,w,y:140+184*p}
 }
 for(let j=0;j<110;j++){
  const p=j/90,a=point(p),b=point((j+1)/90),stripe=Math.floor((d+8/(p+.046))/3)%2===0;
  const band=(f:number,c:string)=>poly(c,a.x-a.w*f,a.y,a.x+a.w*f,a.y,b.x+b.w*f,b.y+.9,b.x-b.w*f,b.y+.9);
  if(stripe)rect("#ffffff0c",0,a.y,480,3);
  band(1.095,stripe?neon:"#ff496f");band(1,night?"#282152":"#34334b");band(.974,"#ffffff19");band(.95,night?"#30275c":"#414059");
  if(stripe)for(const side of [-1,1])rect("#eee8ffbd",a.x+side*a.w/3-a.w*.008,a.y,1+a.w*.016,3);
 }
 const depth=(z:number)=>8/(8+z);
 for(let i=16;i>=0;i--){
  const z=i*6-(d%6);if(z<0)continue;
  const p=depth(z),a=point(p);
  for(const side of [-1,1]){
   ctx.save();ctx.translate(a.x+side*a.w*1.23,a.y);ctx.scale(p*side,p);
   if(zone===1){
    poly("#70365a",-6,0,8,0,24,-106,12,-100);
    for(let j=0;j<7;j++){ctx.save();ctx.translate(18,-98);ctx.rotate(j*.9);poly(j%2?"#0bc47e":"#67e489",0,0,21,-23,50,-17,67,6,36,-6);ctx.restore()}
   }else{
    rect("#19152f",-7,-80,14,80);rect(neon,-4,-77,8,60);
    poly("#151633",-30,-99,30,-99,30,-62,-30,-62);
    poly(neon,13,-94,-7,-94,-23,-81,-7,-68,13,-68,-3,-81);
   }
   ctx.restore()
  }
 }
 const star=(x:number,y:number,r:number)=>{
  const pts:number[]=[];for(let k=0;k<10;k++){const t=k*Math.PI/5-Math.PI/2,s=k%2?r*.51:r;pts.push(x+Math.cos(t)*s,y+Math.sin(t)*s)}
  poly("#ff9c26",...pts.map((v,k)=>k%2?v+r*.13:v));poly("#ffea52",...pts);dot("#fffbd3",x-r*.2,y-r*.22,r*.15)
 };
 if(!preview&&length-d<44){
  const p=depth(length-d),a=point(p);
  ctx.save();ctx.translate(a.x,a.y);ctx.scale(p,p);
  rect(neon,-284,-215,15,215);rect(neon,269,-215,15,215);
  for(let i=0;i<48;i++)rect((i+Math.floor(i/24))%2?"#16182c":"white",-276+i%24*23,-230+Math.floor(i/24)*23,23,23);
  ctx.restore()
 }
 for(let i=8;i>=0;i--){
  const {pos,lane,rock,boost,ring,ramp,wide}=obstacle(seed,i,m.mode),z=pos-(preview?4:d);
  if(z<0||z>46)continue;
  const p=depth(z),a=point(p),x=a.x+(wide?0:a.w*lane*.666);
  ctx.save();ctx.translate(x,a.y);ctx.scale(p,p);
  dot("#17132c77",0,0,40,9);
  if(ramp){const w=wide?240:73;poly("#11bfff",-w,0,w,0,w*.82,-60,-w*.82,-60);poly("#fff",-37,-15,0,-50,37,-15)}else if(ring){ctx.strokeStyle="#ffdf4f";ctx.lineWidth=14;ctx.beginPath();ctx.arc(0,-109,65,0,Math.PI*2);ctx.stroke()}else if(rock){
   poly("#261835",-49,0,-40,-31,-9,-59,25,-50,47,-21,43,0);
   poly("#a57994",-40,-31,-9,-59,25,-50,0,-26);poly("#624667",0,-26,25,-50,47,-21,43,0);
   poly("#ff805a",-23,-12,-17,-20,23,-20,17,-12);
  }else if(boost){
   dot("#23ffef77",0,-48,42);poly("#6dfff6",0,-89,29,-89,7,-56,29,-56,-21,-3,-8,-40,-28,-40);
  }else star(0,-51+Math.sin(clock*4+i)*8,39);
  ctx.restore()
 }
 const cx=240+132*m.x,cy=305-(m.jump>0?Math.sin(m.jump/(m.air?1.35:.85)*Math.PI)*99:0);
 dot("#151328aa",cx,320,68,12);
 ctx.save();ctx.translate(cx,cy);ctx.rotate((m.lane-m.x)*.13+(m.hit?Math.sin(clock*40)*.06:0));
 const c=paint[car];
 for(const x of [-60,36]){rect("#100e25",x,-28,24,47);rect("#66637d",x+3,-25,18,4)}
 if(m.boost)for(const x of [-29,29]){poly("#1adfff",x-13,7,x+13,7,x,62+Math.sin(clock*40)*13);poly("#fff",x-8,8,x+8,8,x,42)}
 poly("#15142c",-65,6,-65,-25,-46,-38,-30,-64,30,-64,46,-38,65,-25,65,6);
 poly(c,-62,2,-62,-23,-43,-35,-28,-60,28,-60,43,-35,62,-23,62,2);
 poly("#151d43",-38,-34,-25,-55,25,-55,38,-34);
 poly("#68cfe9",-34,-37,-24,-53,12,-53,-11,-37);
 rect("#241b3f",-48,-14,96,19);rect("#fff0bc",-15,-11,30,13);
 rect("#fff9",-7,-33,14,16);
 for(const x of [-55,24]){rect("#ff194a",x,-21,31,11);rect("#fff4d7",x+2,-19,27,4)}
 rect("#241737",-69,-42,138,7);rect(c,-70,-46,140,6);
 ctx.fillStyle="#171431";ctx.font="bold 10px sans-serif";ctx.textAlign="center";ctx.fillText("NICO",0,-1);
 if(m.flash)for(let i=0;i<6;i++)star(Math.cos(i)*82,-38+Math.sin(i)*55,10);
 ctx.restore();
 if(m.hit)rect("#ff584c31",0,0,480,360);
}
