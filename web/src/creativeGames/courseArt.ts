import type {Drive} from './save';
import {terrainAt, carStats, wheelPoints} from './carPhysics';
import {coursePosition, courseRamps} from './courseLayout';

type C = CanvasRenderingContext2D;
const jumps = courseRamps();
// The practice limit continues beyond the finite list of ramp hints.
const period = jumps[6]-jumps[4];
if(period>0)while(jumps[jumps.length-1]<120090)jumps.push(jumps[jumps.length-2]+period);
const steel = '#142334';

function beam(c:C, x:number, y:number, x2:number, y2:number, color:string, width:number) {
  c.beginPath(); c.moveTo(x,y); c.lineTo(x2,y2);
  c.lineWidth=width; c.strokeStyle=color; c.stroke();
}

function bolt(c:C, x:number, y:number) {
  c.fillStyle='#0d1c2c'; c.beginPath(); c.arc(x,y,2.6,0,Math.PI*2); c.fill();
  c.fillStyle='#d1dee2'; c.beginPath(); c.arc(x-.4,y-.6,1.5,0,Math.PI*2); c.fill();
}

// Place the steel facing below the tire surface. Follow each route's bends,
// including the short flat lip at the top of the two different ramp profiles.
function ramp(c:C, r:Drive, lip:number, steep:boolean) {
  const foot=lip-(steep?210:235), floor=terrainAt(foot,r.track)+28;
  const surface=(x:number)=>terrainAt(x,r.track);
  const top=surface(lip), accent=['#ffd159','#ffaf48','#96f6ff'][r.track];
  const tread=(depth:number,color:string,size:number)=>{
    c.beginPath(); c.moveTo(foot,surface(foot)+depth);
    for(let x=foot+6;x<lip;x+=6)c.lineTo(x,surface(x)+depth);
    c.lineTo(lip,top+depth); c.lineWidth=size; c.strokeStyle=color; c.stroke();
  };
  const interior=c.createLinearGradient(0,top,0,floor);
  interior.addColorStop(0,'#0a182a'); interior.addColorStop(1,'#1424397d');
  c.beginPath(); c.moveTo(foot,floor);
  for(let x=foot;x<lip;x+=6)c.lineTo(x,surface(x));
  c.lineTo(lip,top); c.lineTo(lip,floor); c.closePath();
  c.fillStyle=interior; c.fill();

  // Braced bays sit on a continuous sill with individual mounting plates.
  beam(c,foot,floor,lip+3,floor,steel,10);
  beam(c,foot,floor-3,lip+3,floor-3,'#9aacb5',2);
  const bay=(lip-foot-8)/4;
  for(let i=1;i<=4;i++){
    const x=foot+bay*i, y=surface(x)+16, prev=x-bay, py=surface(prev)+16;
    beam(c,prev,py,x,floor-4,'#435569',7);
    beam(c,prev,py-2,x,floor-6,'#86939f',1.5);
    beam(c,prev,floor-5,x,y,steel,10);
    beam(c,prev,floor-5,x,y,'#677c88',6);
    beam(c,prev,floor-7,x,y-2,'#bdd2d2',1.5);
    c.fillStyle=steel; c.fillRect(x-7,y,14,floor-y);
    c.fillStyle='#566e80'; c.fillRect(x-5,y,8,floor-y);
    c.fillStyle='#a5bfca'; c.fillRect(x-5,y,2,floor-y);
    c.fillStyle=steel; c.fillRect(x-11,floor-11,22,13);
    bolt(c,x-6,floor-5); bolt(c,x+6,floor-5);
  }

  c.lineJoin='round';
  tread(12,steel,23); tread(10,'#44576b',17);
  tread(16,'#213447',5); tread(20,'#95a9ae',1.5);
  for(let x=foot+13;x<lip-9;x+=17){
    const y=surface(x), slope=(surface(x+5)-surface(x-5))/10;
    c.save(); c.translate(x,y); c.transform(1,slope,0,1,0,0);
    c.fillStyle=accent;
    c.beginPath(); c.moveTo(-8,4); c.lineTo(-1,4); c.lineTo(6,11);
    c.lineTo(-1,18); c.lineTo(-8,18); c.lineTo(-1,11); c.closePath(); c.fill();
    c.restore();
  }
  tread(1,'#39404b',6); tread(-1,'#fff1bd',2.8);
  bolt(c,foot+5,surface(foot+5)+10); bolt(c,lip-6,surface(lip-6)+10);
}

function water(c:C, r:Drive, start:number, reduced:boolean) {
  const time=reduced?0:r.t, level=343;
  c.save(); c.translate(start,level);
  const bed=(x:number)=>terrainAt(start+x,r.track)-level;
  const wave=(x:number)=>Math.sin(.09*x+time*2.8)*1.2+Math.sin(.19*x-time*3)*.7;
  // Fade the shallows into the banks instead of ending water in a vertical
  // wall. The actual drive-resistance interval lies between the foam lines.
  c.beginPath(); c.moveTo(-21,wave(-21));
  for(let x=-20;x<245;x+=4)c.lineTo(x,wave(x));
  c.lineTo(245,wave(245));
  c.strokeStyle='#e5ffff'; c.lineWidth=3; c.stroke();
  for(let x=245;x>=-21;x-=5)c.lineTo(x,bed(x)+3);
  c.closePath();
  const pool=c.createLinearGradient(0,0,0,36);
  pool.addColorStop(0,r.track===2?'#acdfff':'#83f1f6');
  pool.addColorStop(.25,'#249ecfc9');
  pool.addColorStop(1,r.track===2?'#3b47a8ef':'#115277ee');
  c.fillStyle=pool; c.fill(); c.save(); c.clip();
  for(let i=0;i<19;i++){
    const x=i*16-25;
    beam(c,x,0,x-7,30,i%3?'#0024601c':'#d3feff33',4+i%7);
  }
  for(let i=0;i<43;i++){
    const x=(i*83)%256-13+Math.sin(time*2+i)*4, y=3+(i*7)%23+wave(x);
    beam(c,x,y,x+5+i%14,y,i%3?'#def8ff99':'#153e6955',i%2?1:2);
  }
  c.restore();
  for(const dir of [-1,1]){
    const end=dir<0?0:230, bank=dir<0?-22:268;
    c.beginPath(); c.moveTo(end,bed(end)+2);
    c.lineTo(end+dir*6,-3); c.lineTo(end+dir*16,0); c.lineTo(bank,bed(bank)+2);
    c.closePath(); c.fillStyle=['#506558','#905940','#524976'][r.track]; c.fill();
    for(let i=0;i<7;i++){
      const x=end+dir*(i*3.5-5),y=i<3?wave(x):(i-3)*1.5;
      c.fillStyle=i<3?'#c3ffffb0':i%2?'#645355':'#40323d';
      c.beginPath(); c.ellipse(x,y,4+i*.6,i<3?1.8:5,i*.4,0,Math.PI*2); c.fill();
      beam(c,x-3,y-2,x+2,y-3,i<3?'#fff':'#ffe3ab88',1.2);
    }
  }
  c.restore();
  if(reduced||Math.abs(r.vx)<16||r.x<start-200||r.x>start+430)return;
  const radius=carStats(r.build).radius;
  for(const w of wheelPoints(r)){
    if(w.x<start||w.x>start+230||w.y+radius<level-4||r.broken.includes(w.i))continue;
    const strength=Math.min(1,Math.abs(r.vx)/250);
    for(let i=0;i<10;i++){
      const age=(time*2.5+i*.13)%1;
      const x=w.x-Math.sign(r.vx)*(radius*.55+age*(40+i*4)*strength);
      const y=level-4*age*(1-age)*(13+i*4)*strength;
      c.fillStyle=i%2?'#d9ffffcc':'#5dddf1ae';
      c.beginPath(); c.ellipse(x,y,4-age*2,2+i%3,-.6,0,Math.PI*2); c.fill();
    }
  }
}

function bridge(c:C,start:number,y:number) {
  c.fillStyle=steel; c.fillRect(start,y-2,300,25);
  for(let i=0;i<20;i++){
    const x=start+15*i;
    c.fillStyle=i%2?'#bd7746':'#db9552'; c.fillRect(x,y,14,16);
    c.fillStyle='#ffe1a3'; c.fillRect(x,y,14,2);
    bolt(c,x+7,y+8);
  }
  beam(c,start,y+18,start+300,y+18,'#8296a3',3);
}

function gantry(c:C, r:Drive, x:number) {
  const ground=(p:number)=>terrainAt(p,r.track,r.bridges);
  const top=Math.min(ground(x),ground(x-88),ground(x+88))-160;
  for(const p of [x-88,x+88]){
    const floor=ground(p);
    c.fillStyle=steel; c.fillRect(p-10,top,20,floor-top);
    c.fillStyle='#608094'; c.fillRect(p-7,top,12,floor-top);
    c.fillStyle='#bbd0d6'; c.fillRect(p-7,top,3,floor-top);
    for(let y=floor-45;y>top+42;y-=25){
      beam(c,p-7,y,p+7,y-19,steel,5);
      beam(c,p-7,y-2,p+7,y-21,'#d4e2de',1);
    }
    c.fillStyle=steel; c.fillRect(p-15,floor-30,30,30);
    c.fillStyle='#ffb529'; c.fillRect(p-15,floor-26,30,6);
    bolt(c,p-8,floor-9); bolt(c,p+8,floor-9);
  }
  c.fillStyle=steel; c.fillRect(x-104,top-6,208,44);
  c.fillStyle='#ffc74d'; c.fillRect(x-104,top-6,208,4); c.fillRect(x-104,top+34,208,4);
  c.fillStyle='#fcf6ed';
  for(let j=0;j<3;j++)for(let i=j%2;i<20;i+=2)c.fillRect(x-100+i*10,top+j*10,10,10);
  beam(c,x,top+38,x,ground(x),'#ffed9666',5);
  beam(c,x,ground(x)-2,x,ground(x)+19,'#ffda64',9);
}

export function drawCourseArt(c:C, r:Drive, left:number, right:number, reduced=false) {
  c.save(); c.lineCap='butt';
  for(const [index,x] of jumps.entries()){
    if(x+320<left||x-235>right)continue;
    const steep=index%2===1;
    if(x>=left)ramp(c,r,x,steep);
    if(!steep||x+10>right)continue;
    // Query the same mapped cell as the builder tool. Restored bridges
    // replace the entire gap and never display a wake on the dry deck.
    const start=x+10, mapped=coursePosition(start);
    if(mapped!==null&&r.bridges.includes(Math.floor((mapped-280)/2000))){
      bridge(c,start,terrainAt(start,r.track,r.bridges));
    }else water(c,r,x+50,reduced);
  }
  const finish=90+12*(r.practice?10000:1000);
  if(finish+108>=left&&finish-108<=right)gantry(c,r,finish);
  c.restore();
}
