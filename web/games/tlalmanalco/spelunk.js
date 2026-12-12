import {distance} from './journey.js';
import {newPlayer} from './play.js';
import {gems,chest} from './relics.js';

export function newCave(mask=0){
  return {lit:mask,open:false,trail:false,following:false,time:0,
    player:{...newPlayer(),x:0,z:11.5,angle:Math.PI},reveal:0};
}
export function nextGem(c){
  let nearest=chest,best=Infinity;
  gems.forEach((gem,i)=>{
    const d=distance(gem,c.player);
    if(!(c.lit&(1<<i))&&d<best){best=d;nearest=gem}
  });
  return nearest;
}
export function readyToOpen(c){
  return !c.open&&c.lit===7&&distance(c.player,chest)<2.35;
}
export function openVault(c){
  if(!readyToOpen(c))return false;
  c.open=true;c.trail=c.following=false;
  c.player.speed=c.player.jump=c.player.vy=0;
  return true;
}
const turn=(a,b,dt)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*(1-Math.exp(-dt*11));
export function explore(c,dt,input){
  c.time+=dt;
  if(c.open){c.reveal+=dt;return -1}
  const p=c.player;
  let {right,forward,pan}=input;
  if(forward||right||pan)c.following=false;
  p.yaw+=pan*dt*2.25;
  const ox=p.x,oz=p.z,k=Math.max(1,Math.hypot(right,forward));
  const a=Math.cos(p.yaw),b=Math.sin(p.yaw);
  let dx=(right*a-forward*b)/k,dz=(-forward*a-right*b)/k;
  if(c.following){
    const g=nextGem(c),d=distance(p,g);
    if(d<1.2){c.following=false;dx=dz=0}
    else{
      dx=(g.x-p.x)/d;dz=(g.z-p.z)/d;
      if(!input.reduced){
        p.yaw=turn(p.yaw,Math.atan2(-dx,-dz),dt*.34);
        p.pitch*=Math.exp(-4*dt);
      }
    }
  }
  p.x=Math.max(-11,Math.min(11,p.x+dx*dt*5.5));
  p.z=Math.max(-13.8,Math.min(12,p.z+dz*dt*5.5));
  p.speed=Math.hypot(p.x-ox,p.z-oz)/(dt*5.5);
  if(p.jump||p.vy){
    p.vy-=dt*18;p.jump=Math.max(0,p.jump+dt*p.vy);
    if(!p.jump)p.vy=0;
  }
  if(p.speed>.01){
    p.pose=0;p.angle=turn(p.angle,Math.atan2(p.x-ox,p.z-oz),dt);
  }
  if(p.pose>0){p.pose=Math.max(0,p.pose-dt);p.angle=turn(p.angle,p.yaw,dt)}
  const found=gems.findIndex((g,i)=>!(c.lit&(1<<i))&&distance(p,g)<1.72);
  if(found!==-1){
    c.lit|=1<<found;c.following=false;p.pose=.9;
    if(c.lit===7)c.trail=true;
  }
  if(readyToOpen(c))c.following=false;
  return found;
}
