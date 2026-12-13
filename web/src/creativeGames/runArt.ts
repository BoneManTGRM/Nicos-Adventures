import type {Drive} from './save';
import {PICKUPS,CHECKPOINT_X} from './survival';
import {COURSE_SMASH,obstacleActive} from './smashObjects';
import {terrainAt} from './carPhysics';

type C=CanvasRenderingContext2D;
const ink='#112439';

function circle(c:C, radius:number, fill:string|CanvasGradient) {
  c.beginPath(); c.arc(0,0,radius,0,Math.PI*2); c.fillStyle=fill; c.fill();
}

function powerup(c:C, shield:boolean) {
  const color=shield?'#7df8ff':'#beff7d';
  const metal=c.createLinearGradient(0,-21,0,21);
  metal.addColorStop(0,'#ffffff'); metal.addColorStop(.47,'#a6bcce');
  metal.addColorStop(.5,'#43506b'); metal.addColorStop(1,'#9bb8ca');
  const lens=c.createRadialGradient(0,-13,0,0,0,21);
  lens.addColorStop(0,shield?'#248dce':'#298f6e');
  lens.addColorStop(.8,shield?'#113964':'#124740'); lens.addColorStop(1,ink);
  circle(c,23,ink); circle(c,21,metal); circle(c,18.7,color); circle(c,16.5,lens);
  c.lineCap='round'; c.lineJoin='round';
  if(shield){
    c.beginPath(); c.moveTo(0,-11); c.lineTo(10,-7);
    c.bezierCurveTo(10,3,9,6,0,12); c.bezierCurveTo(-9,6,-10,3,-10,-7);
    c.closePath(); c.fillStyle=color; c.fill();
    c.strokeStyle='#f1ffff'; c.lineWidth=2; c.stroke();
    c.beginPath(); c.moveTo(0,-8); c.lineTo(7,-5);
    c.quadraticCurveTo(7,5,0,8); c.fillStyle='#2aa7ce'; c.fill();
  }else{
    c.rotate(.72);
    c.strokeStyle=color; c.lineWidth=6;
    c.beginPath(); c.moveTo(0,9); c.lineTo(0,-2); c.stroke();
    c.fillStyle='#f4ffda'; c.beginPath(); c.arc(0,-6,7,-1,Math.PI+1);
    c.lineTo(-3,-5); c.lineTo(3,-5); c.closePath(); c.fill();
    c.translate(0,9); circle(c,4.5,color); circle(c,1.7,ink);
  }
}

function checkpoint(c:C, reached:boolean, time:number, index:number) {
  c.fillStyle=ink; c.fillRect(-4,-113,8,114);
  c.fillStyle='#c7d7dc'; c.fillRect(-2,-111,3,110);
  c.fillStyle=ink; c.fillRect(-11,-10,22,12);
  c.fillStyle=reached?'#61ffc2':'#ffd966'; c.fillRect(-9,-8,18,4);
  const flutter=Math.sin(time*4+index)*4;
  c.beginPath(); c.moveTo(2,-108);
  c.bezierCurveTo(28,-116,30,-99+flutter,59,-105+flutter);
  c.lineTo(49,-90+flutter); c.lineTo(59,-75+flutter);
  c.bezierCurveTo(33,-68+flutter,30,-82,2,-74); c.closePath();
  const cloth=c.createLinearGradient(0,0,58,0);
  cloth.addColorStop(0,reached?'#28c296':'#ec902e');
  cloth.addColorStop(.3,reached?'#9affca':'#ffed8b');
  cloth.addColorStop(.74,reached?'#3cb492':'#d89132');
  cloth.addColorStop(1,reached?'#78fecb':'#ffdc57');
  c.fillStyle=cloth; c.fill(); c.strokeStyle=ink; c.lineWidth=2.5; c.stroke();
  c.translate(19,-92); circle(c,11,ink);
  if(reached){
    c.beginPath(); c.moveTo(-5,0); c.lineTo(-1,4); c.lineTo(6,-4);
    c.strokeStyle='#a1ffda'; c.lineWidth=3; c.stroke();
  }else{
    c.font='bold 15px sans-serif'; c.textAlign='center';
    c.fillStyle='#fff7cc'; c.fillText(String(index),0,5);
  }
}

export function drawRunMarkers(c:C,r:Drive,reduced=false,left=r.x-1400,right=r.x+1400){
  const s=r.survival, time=reduced?0:r.t;
  for(const p of PICKUPS){
    if(p.x<left-80||p.x>right+80||s?.pickups.includes(p.id))continue;
    // Some pickups share a position with a breakable. Mount their icon over
    // its resistance symbol, within the existing +/-85 collection window.
    const shared=COURSE_SMASH.find(o=>o.x===p.x&&obstacleActive(r,o.id));
    const height=shared?Math.min(140,shared.height+48):60;
    const bob=reduced?0:Math.sin(time*3+p.id)*3;
    c.save(); c.translate(p.x,terrainAt(p.x,r.track,r.bridges)-height+bob);
    if(shared){
      c.fillStyle=p.kind==='shield'?'#aaffff':'#d1ff93';
      for(let y=25;y<height-60;y+=7)c.fillRect(-shared.width-4,y,2,3);
      c.beginPath(); c.moveTo(-14,14); c.lineTo(-shared.width-3,25);
      c.strokeStyle=c.fillStyle; c.lineWidth=2; c.stroke();
    }
    powerup(c,p.kind==='shield'); c.restore();
  }
  for(let i=1;i<CHECKPOINT_X.length;i++){
    const x=CHECKPOINT_X[i]; if(x<left-80||x>right+80)continue;
    c.save(); c.translate(x,terrainAt(x,r.track,r.bridges));
    checkpoint(c,(s?.checkpoint??0)>=i,time,i); c.restore();
  }
  const protectedNow=s&&r.t<s.protectedUntil;
  if(s?.shield||protectedNow){
    c.save(); c.translate(r.x,r.y-12);
    const rim=c.createLinearGradient(0,-87,0,87);
    rim.addColorStop(0,protectedNow?'#e9ff90':'#b1feff');
    rim.addColorStop(.65,protectedNow?'#ceff8a55':'#7effff66'); rim.addColorStop(1,'#ffffff00');
    c.strokeStyle=rim; c.lineWidth=3;
    c.beginPath(); c.ellipse(0,0,98,87,0,0,Math.PI*2); c.stroke();
    c.setLineDash([10,9]); c.lineDashOffset=-time*22; c.lineWidth=2;
    c.beginPath(); c.ellipse(0,0,92,81,0,0,Math.PI*2); c.stroke(); c.restore();
  }
}
