import {propImage} from './obstacleAtlas';
import {RING_GATES,RING_HEIGHT} from './truckChallenges';
import type {Drive} from './save';
import {COURSE_SMASH,type SmashObject} from './smashObjects';
import {terrainAt} from './carPhysics';
type C=CanvasRenderingContext2D;
const ink='#223548';
function rect(c:C,x:number,y:number,w:number,h:number,fill:string){c.fillStyle=fill;c.strokeStyle=ink;c.lineWidth=3;c.beginPath();c.roundRect(x,y,w,h,4);c.fill();c.stroke();}
function fallback(c:C,o:SmashObject){
 const w=o.width,h=o.height;c.save();c.lineJoin='round';c.lineWidth=3;c.strokeStyle=ink;
 switch(o.kind){
  case 'crate':
   for(const [x,y,size] of [[-w,-h/2,w],[0,-h/2,w],[-w/2,-h,w]]){
    rect(c,x,y,size,h/2,'#d59b62');c.strokeStyle='#885339';c.lineWidth=3;c.beginPath();c.moveTo(x+4,y+4);c.lineTo(x+size-4,y+h/2-4);c.moveTo(x+size-4,y+4);c.lineTo(x+4,y+h/2-4);c.stroke();
   }break;
  case 'fence':for(const x of [-w,w])rect(c,x-5,-h,10,h,'#f4d29f');for(const y of [-h+13,-22])rect(c,-w-8,y,w*2+16,9,'#e6b87b');break;
  case 'barrel':rect(c,-w,-h,w*2,h,'#edaa66');rect(c,-w-2,-h+9,w*2+4,6,'#5e8a9c');rect(c,-w-2,-13,w*2+4,6,'#5e8a9c');c.fillStyle='#fff4bf';c.font='bold 20px sans-serif';c.textAlign='center';c.fillText('○',0,-h/2+8);break;
  case 'tires':for(let j=0;j<3;j++){rect(c,-w,-24*(j+1),w*2,22,'#34485e');c.strokeStyle='#9bb5c3';c.lineWidth=2;for(let x=-w+9;x<w;x+=13){c.beginPath();c.moveTo(x,-24*(j+1)+4);c.lineTo(x-5,-24*j-5);c.stroke();}}break;
  case 'scrap':rect(c,-w,-h+18,w*2,h-18,'#93acb5');rect(c,-w+7,-h,w*2-14,28,'#b7d4d8');for(const x of [-12,12]){rect(c,x-5,-h+8,10,7,'#e9faf0');}c.strokeStyle='#465b71';c.beginPath();c.moveTo(-12,-26);c.lineTo(12,-26);c.moveTo(-w,-h+35);c.lineTo(w,-5);c.stroke();break;
  case 'ice':c.fillStyle='#8ed9e8aa';c.beginPath();c.moveTo(-w,0);c.lineTo(-w,-h+12);c.lineTo(-4,-h);c.lineTo(w,-h+7);c.lineTo(w,0);c.closePath();c.fill();c.strokeStyle='#deffff';c.stroke();c.lineWidth=2;c.beginPath();c.moveTo(0,-h+8);c.lineTo(-8,-h*.6);c.lineTo(8,-h*.45);c.lineTo(-5,-12);c.stroke();break;
 }
 c.restore();
}
const heavyMetal=(o:SmashObject)=>o.kind==='scrap'||o.kind==='barrel';

function shadow(c:C,w:number){
 const g=c.createRadialGradient(0,0,0,0,0,1);
 g.addColorStop(0,'#050c18da');g.addColorStop(.66,'#070f2077');g.addColorStop(1,'#05122400');
 c.save();c.translate(4,0);c.scale(w*1.5,8);c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
}

export function obstacleArt(c:C,o:SmashObject){
 const w=o.width,h=o.height;
 shadow(c,w);
 if(!propImage(c,o.kind,-w,-h+1,w*2,h+2))fallback(c,o);
 // Resistance is readable against a bright sky and also without color.
 const rank=o.weight==='heavy'?3:o.weight==='medium'?2:1;
 c.save();c.translate(0,-h-12);
 c.fillStyle='#0c172bda';c.strokeStyle='#f1f2e499';c.lineWidth=1;
 c.beginPath();c.roundRect(-5*rank-4,-7,10*rank+8,14,6);c.fill();c.stroke();
 c.fillStyle=['','#fffbd8','#ffce63','#ff9753'][rank];
 for(let i=0;i<rank;i++){
  const x=(i-(rank-1)/2)*10;
  c.beginPath();c.moveTo(x,-4);c.lineTo(x+4,0);c.lineTo(x,4);c.lineTo(x-4,0);c.fill();
 }
 c.restore();
}

// Stateless trajectories keep replays and checkpoint restores deterministic.
// The sheet itself supplies the fracture textures. No per-frame particle pool.
function fragment(c:C,o:SmashObject,i:number,t:number,dir:number,ground:(x:number)=>number){
 const rubber=o.kind==='tires',metal=heavyMetal(o),ice=o.kind==='ice';
 const a=(i*2.4+o.id*.39),heavy=rubber||metal;
 const speed=heavy?208:285,dx=dir*t*(90+Math.cos(a)*speed+70);
 const up=150+(i*59%170),start=o.height*(.23+.65*(i%3)/2);
 const floor=ground(o.x+dx)-ground(o.x)-(rubber?10:4);
 const bounce=(up+Math.sqrt(up*up+2*940*Math.max(0,start+floor)))/940;
 const after=t-bounce;
 const dy=after<0?-start-up*t+470*t*t:floor+Math.min(0,470*after*after-after*(rubber?178:92));
 c.save();c.translate(dx,Math.min(dy,floor));c.rotate(dir*(a+t*(4+i%6)));
 if(rubber&&i<3){
  // Release the tread bands one at a time, tumbling independently.
  propImage(c,'tires',-26,-10,52,20,0,i*.33,1,.33);
 }else if(metal&&i>=5){
  const length=18+7*(i%3);
  c.fillStyle='#ffc048';c.beginPath();c.moveTo(-length,0);c.lineTo(3,-2.5);c.lineTo(3,2.5);c.fill();
  c.fillStyle='#fffadb';c.fillRect(-7,-1,10,2);
 }else{
  const w=ice?15:metal?25:rubber?8:29,h=ice?25:metal?17:rubber?10:7;
  c.beginPath();c.moveTo(-w/2,-h*.4);c.lineTo(w*.16,-h*.5);c.lineTo(w/2,h*.2);
  c.lineTo(ice?0:w*.38,h*.5);c.lineTo(-w*.45,h*.42);c.closePath();
  c.fillStyle=ice?'#baf8ff':rubber?'#172639':metal?'#597d97':'#f5c576';c.fill();
  c.clip();
  propImage(c,o.kind,-w/2,-h/2,w,h,.12+(i*17%41)/100,.1+(i*13%42)/100,.42,ice?.45:.23);
  c.strokeStyle=ice?'#e6ffff':'#fff1cba6';c.lineWidth=2;c.stroke();
 }
 c.restore();
}
export function debris(c:C,o:SmashObject,dir:number,t:number,ground:(x:number)=>number){
 const dust=c.createRadialGradient(0,0,1,0,0,1.01);
 dust.addColorStop(0,o.kind==='ice'?'#ddffffbb':'#dbaf73cc');dust.addColorStop(1,'#dfdfcf00');
 c.save();c.globalAlpha*=Math.max(0,1-t*1.9);c.fillStyle=dust;
 for(let i=0;i<4;i++){
  c.save();c.translate(dir*t*(i*80-90),-6-t*(i%2?58:88));c.scale(20+95*t,18+48*t);c.fillRect(-1,-1,2,2);c.restore();
 }
 c.restore();
 for(let i=0;i<8;i++)fragment(c,o,i,t,dir,ground);
}
function ring(c:C,age:number,glint:number){
 c.save();c.scale(.78,1);
 if(age>=0){
  c.globalAlpha*=Math.max(0,1-age*2.5);
  c.scale(1+age,1+age);
 }
 const alloy=c.createLinearGradient(0,-40,0,40);
 for(const [p,color] of [[0,'#ffec83'],[.2,'#fffccc'],[.44,'#ffbd29'],[.52,'#c4690c'],[.82,'#ffb323'],[1,'#fff4ac']] as const)alloy.addColorStop(p,color);
 c.beginPath();c.arc(0,0,39,0,Math.PI*2);
 c.fillStyle='#60330054';c.fill();c.strokeStyle='#322130';c.lineWidth=13;c.stroke();
 c.strokeStyle=alloy;c.lineWidth=9;c.stroke();
 c.strokeStyle='#fffbd2';c.lineWidth=1.4;c.stroke();
 c.save();c.rotate(glint);c.setLineDash([4,26.64]);c.strokeStyle='#fff';c.lineWidth=4;c.stroke();c.restore();
 c.beginPath();c.moveTo(0,-19);c.lineTo(16,0);c.lineTo(6,0);c.lineTo(6,15);
 c.lineTo(-6,15);c.lineTo(-6,0);c.lineTo(-16,0);c.closePath();
 c.strokeStyle='#593117';c.lineWidth=5;c.stroke();c.fillStyle='#ffdd61';c.fill();
 c.restore();
}
export function drawIntroSmash(c:C,r:Drive,reduced=false,left=r.x-1400,right=r.x+1400){
 const state=r.smash, s=r.survival;
 const ground=(x:number)=>terrainAt(x,r.track,r.bridges);
 for(const o of COURSE_SMASH){
  if(o.x<left-285||o.x>right+285||(!r.practice&&o.x>12090))continue;
  const y=ground(o.x);
  c.save();c.translate(o.x,y);
  if(!state?.cleared.includes(o.id)){
   const collected=s?.rings.includes(o.id);
   const age=collected?r.t-(s?.ringAt??-100):-1;
   const fading=!reduced&&s?.rings.at(-1)===o.id&&age>=0&&age<.4;
   if(!collected||fading){
    const slope=Math.atan2(ground(o.x+o.width)-ground(o.x-o.width),2*o.width);
    c.save();c.rotate(slope);
    if(fading){c.globalAlpha=1-age/.4;c.scale(1,1-age/.4);}
    if(!reduced&&state?.contact===o.id)c.rotate(Math.sin(r.t*25)*.035);
    obstacleArt(c,o);c.restore();
    if(RING_GATES.includes(o)){
     c.save();c.translate(0,-RING_HEIGHT);ring(c,age,reduced?0:r.t*.48);c.restore();
    }
   }
  }else if(state.last===o.id&&r.t-state.impactAt<.75){
   const age=Math.max(0,r.t-state.impactAt);
   c.globalAlpha=Math.min(1,(.75-age)*3);
   if(!reduced)debris(c,o,r.vx<0?-1:1,age,ground);
   const text=r.practice?'✓':'+'+o.reward+' ⬡',top=-o.height-40-(reduced?0:age*65);
   c.lineJoin='round';c.lineWidth=5;c.font='900 23px system-ui';c.textAlign='center';
   c.strokeStyle='#142135';c.strokeText(text,0,top);c.fillStyle='#fff0a0';c.fillText(text,0,top);
  }
  c.restore();
 }
}
