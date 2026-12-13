import {jointPose, transitionPose, bend, stepPath} from './jointed-motion.mjs';
import {climbSocket} from './climb-body.mjs';

const tau = 2 * Math.PI;
const point = (x,y) => ({x,y});
const mix = (a,b,t) => a+(b-a)*t;
function ease(n) {
  const t=Math.min(1,Math.max(0,n));
  return t*t*(3-2*t);
}
function reach(p,x,y,k) {
  p.x=mix(p.x,x,k);
  p.y=mix(p.y,y,k);
}

// nico.webp is the original src/assets/nico/nico-explorer-atlas.webp.
// Isolate each joint once at the painting's resolution. Keep the green piping,
// explorer badge, cargo pockets, red glasses and laces in the source artwork.
function tile(image,x,y,w,h,mask) {
  const canvas=document.createElement('canvas');
  canvas.width=w; canvas.height=h;
  const c=canvas.getContext('2d');
  c.translate(-x,-y);
  if(mask)c.clip(new Path2D(mask));
  c.drawImage(image,x,y,w,h,x,y,w,h);
  return canvas;
}
let parts;
function explorer(image) {
  if(parts)return parts;
  parts={
    face:tile(image,1246,35,157,162,'M1246 35 H1403 V197 H1313 L1283 171 H1246Z'),
    smile:tile(image,150,514,141,152,'M150 514 H291 V628 Q221 708 150 628Z'),
    shirt:tile(image,163,165,108,140,'M200 165H237L255 183L265 205L261 250L269 301Q211 309 164 300L177 240L170 195Z'),
    sleeve:tile(image,144,180,45,73,'M182 180L188 199L177 250L145 240L146 187Z'),
    fist:tile(image,1383,210,37,46,'M1383 210 H1420 V256 H1395 L1383 231Z'),
    pocket:tile(image,878,292,99,87,'M882 293L962 301L977 354L917 378L895 337Z'),
    belt:tile(image,174,301,86,33,'M174 301 Q210 307 260 301 L255 329 L178 334Z'),
    shoe:tile(image,964,413,84,61,'M964 442 L992 413 H1048 V474 H964Z')
  };
  return parts;
}

// All targets are in local street coordinates. Keep the planted foot on the
// ground, chamber the knee before the snap and pull it in during recovery.
function ninjaPose(a,time,reduced,cast) {
  if(a.cling || a.haul || a.throwPose>0) {
    const pose=jointPose(a,'cinderjaw',time,reduced);
    return transitionPose(a,time,pose,a.cling?'wall':a.haul?.phase||'throw');
  }
  const stride=ease(a.walk/.84),air=a.flight,phase=a.stride/tau;
  const beat=Math.sin(a.stride),gait=stride*(1-air);
  const breath=reduced?0:Math.sin(time*3.4);
  const tuck=Math.sin(Math.PI*(a.ninjaFlip||0)),dive=a.slamDrive||0;
  const swing=a.spinKick||0,spin=1-swing;
  const whirl=ease(spin*8)*ease(swing*5);
  const twist=whirl*Math.sin(2*tau*spin);
  const age=1-a.swipe,hit=ease(age*5)*ease(a.swipe*2.2)*(1-air)*(1-whirl);
  const punch=a.hand?hit:0,kick=a.hand?0:hit;
  const chamber=a.hand?0:Math.sin(Math.PI*age)*(1-air);
  const summon=ease((1-cast)*7)*ease(cast*3)*(1-dive)*(1-hit);
  const body={
    x:13*punch+6*kick+2*gait*beat+4*dive,
    y:1.3*breath+gait*(1.5*Math.cos(a.stride*2)-1)+6*punch-4*kick+9*a.land-5*whirl+6*summon,
    tilt:.085+.25*gait+.34*punch-.5*kick-.22*whirl-.08*summon+.22*air-.85*dive+.42*tuck
  };
  const rotation=a.ninjaFlip?tau*(1-a.ninjaFlip):0;
  const root={x:0,y:-66,angle:reduced?.17*tuck:rotation};
  const limbs=[0,1].map(i=>{
    const side=i?-1:1;
    const hip=climbSocket(body,side*9,-60);
    const shoulder=climbSocket(body,side*13+side*4*beat*gait+(i?19:-14)*punch+side*11*twist,-99);
    const step=stepPath(phase+(i?0:.5),96,23);
    const foot=point(mix(side*25,step.x+side*7,gait),-8+gait*step.y);
    let roll=gait*Math.sin(a.stride+(i?0:Math.PI))*Math.min(1,-step.y/5)*.55;
    const hand=point(shoulder.x+(i?17:30),shoulder.y+(i?11:-1)+breath*1.5);
    reach(hand,shoulder.x+16+side*Math.cos(a.stride)*35,shoulder.y+18+side*beat*10,gait);
    reach(hand,i?-38:45,i?-72:-111,air);
    reach(foot,i?-37:37,i?-33:-42,air);
    roll+=air*(i?.93:-.43);
    reach(foot,i?-23:4,i?-54:-69,tuck);
    reach(hand,i?19:46,i?-75:-82,tuck);
    reach(foot,i?-35:49,i?-45:-18,dive);
    reach(hand,i?-71:17,i?-72:-81,dive);
    roll-=dive*(i?.45:.29);
    if(i){
      reach(hand,69,-64,punch);
      reach(hand,-47,-73,kick);
      reach(foot,-8,-8,kick);
    }else{
      reach(hand,6,-89,punch);
      reach(hand,19,-94,kick);
      reach(foot,27,-49,chamber);
      reach(foot,80,-85,kick);
      roll-=kick*1.08;
    }
    const sweep=Math.cos(2*tau*spin);
    reach(foot,i?-5:70*sweep,i?-8:-81-11*sweep,whirl);
    roll-=i?0:whirl*(1.32-sweep*.4);
    reach(hand,(i?-45:46)*sweep,i?-75:-80,whirl);
    reach(hand,i?27:51,i?-102:-118,summon);
    return {arm:bend(shoulder,hand,24,31,1),leg:bend(hip,foot,29,30,-1),roll};
  });
  // Bridge out of interrupted flips and wall grips along the shortest arc.
  const mode=a.dive?'dive':a.spinKick?'spin':'free';
  return transitionPose(a,time,{body,limbs,root,tuck,dive,punch,kick,whirl,summon},mode);
}

// Work down each bone in its own coordinate frame, with x across the
// muscle and y along it. Circular caps overlap inside the elbows and knees.
function bone(c,p,q,r,skin=true) {
  const dx=q.x-p.x,dy=q.y-p.y,len=Math.hypot(dx,dy);
  c.save();
  c.translate(p.x,p.y);
  c.rotate(Math.atan2(-dx,dy));
  const g=c.createLinearGradient(-r,0,r,0);
  g.addColorStop(0,skin?'#aa4a2b':'#b59773');
  g.addColorStop(.38,skin?'#f48c42':'#fff4da');
  g.addColorStop(.78,skin?'#ffbe74':'#fffff6');
  g.addColorStop(1,skin?'#ce6931':'#deb883');
  c.fillStyle=g;
  c.beginPath();c.roundRect(-r,-r,r*2,len+r*2,r);c.fill();
  return len;
}

function leg(c,art,{leg:{start,mid,end},roll},far) {
  bone(c,mid,end,5.64);
  c.restore();
  bone(c,point(mix(mid.x,end.x,.68),mix(mid.y,end.y,.68)),end,5.88,false);
  c.fillStyle='#17703a';c.fillRect(-5.88,-1,11.76,1.8);
  c.restore();
  const thigh=bone(c,start,mid,7);
  c.fillStyle=far?'#8e5937':'#b67939';
  c.beginPath();c.roundRect(-10,-10,20,thigh+6,8);c.fill();
  c.beginPath();c.roundRect(-10.6,-10.7,21.2,thigh+8,5);c.clip();
  c.rotate(.46);
  c.drawImage(art.pocket,-15,-13,43,thigh+8);
  c.restore();
  c.save();c.translate(end.x,end.y);c.rotate(roll+.36);
  c.drawImage(art.shoe,-7,-9,29,19);
  c.restore();
}

function arm(c,art,{start,mid,end},far) {
  const upper=bone(c,start,mid,5.6);
  c.save();
  c.rotate(-.26);
  c.drawImage(art.sleeve,-12,-7,18,upper+2);
  c.restore();c.restore();
  const fore=bone(c,mid,end,5.3);
  // Red and gold wraps tie the gloves to the two tails of the scarf.
  const g=c.createLinearGradient(-7,0,7,0);
  g.addColorStop(0,'#640e1f');g.addColorStop(.57,'#ec2623');g.addColorStop(1,'#ff8134');
  c.fillStyle=g;
  c.beginPath();c.roundRect(-6.4,fore-18,12.8,14,3);c.fill();
  c.fillStyle='#ffce56';c.fillRect(-6.4,fore-17,12.8,1.7);c.fillRect(-6.4,fore-8,12.8,1.7);
  c.translate(0,fore);
  c.rotate(-2.36);
  if(far)c.scale(1,-1);
  c.drawImage(art.fist,-7.6,-9,16,18);
  c.restore();
}

function scarf(c,t,flow,fall) {
  c.save();c.translate(-10,-43);
  c.rotate(-.62+.62*flow+fall*.006);
  for(let i=1;i>=0;i--) {
    const len=56+flow*22-i*14;
    const wave=Math.sin(t*7.4+i*1.2)*5;
    const tip=wave+fall-16+i*20;
    const silk=c.createLinearGradient(-len,0,0,0);
    silk.addColorStop(0,'#ffbf34');
    silk.addColorStop(.25,'#ff3225');
    silk.addColorStop(.55,'#a80722');
    silk.addColorStop(.79,'#ff4423');
    silk.addColorStop(1,'#980f25');
    c.fillStyle=silk;
    c.beginPath();c.moveTo(2,-5);
    c.bezierCurveTo(-23,-26-wave,-35,11+wave,-len,tip-8);
    c.lineTo(-len+7,tip+1);c.lineTo(-len-1,tip+6);
    c.bezierCurveTo(-36,24+wave,-19,-10-wave,0,6);c.fill();
    c.lineWidth=1.2;c.strokeStyle='#ffb238';
    c.beginPath();c.moveTo(0,-4);c.bezierCurveTo(-23,-24-wave,-35,13+wave,-len+1,tip-6);c.stroke();
    c.rotate(.14);
  }
  c.restore();
}

function bodyAt(c,body) {
  c.save();c.translate(body.x,body.y-66);c.rotate(body.tilt);
}
function torso(c,art,pose,t,smiling) {
  bodyAt(c,pose.body);
  c.drawImage(art.belt,-17,-3,34,14);
  c.drawImage(art.shirt,-19,-51,41,54);
  const silk=c.createLinearGradient(0,-51,0,-34);
  silk.addColorStop(0,'#6c061c');silk.addColorStop(.55,'#f22623');silk.addColorStop(1,'#870b1c');
  c.fillStyle=silk;
  c.fill(new Path2D('M-15 -47 Q-10 -58 12 -49 L15 -41 Q9 -27 -15 -40Z'));
  c.strokeStyle='#ffb537';c.lineWidth=1.4;
  c.stroke(new Path2D('M-15 -43Q7 -32 14 -43'));
  c.translate(4,-46);
  c.rotate(-pose.body.tilt*.65+.026*Math.sin(t*3.4)-.19*(pose.summon||0));
  if(smiling)c.drawImage(art.smile,-24,-54,53,58);
  else c.drawImage(art.face,-26,-57,58,60);
  c.restore();
}

function flare(c,p,r,k) {
  if(k<=.01)return;
  c.save();c.translate(p.x,p.y);
  c.globalCompositeOperation='lighter';c.globalAlpha*=k;
  const light=c.createRadialGradient(0,0,0,0,0,r);
  light.addColorStop(0,'#fffac7');light.addColorStop(.3,'#ff8421b0');light.addColorStop(1,'#f0290000');
  c.fillStyle=light;c.fillRect(-r,-r,2*r,2*r);
  c.restore();
}

function fireArc(c,x,y,rx,ry,tilt,phase,power) {
  if(power<=.001)return;
  c.save();
  c.translate(x,y);c.rotate(tilt);c.scale(1,ry/rx);
  c.globalAlpha*=power;c.lineCap='round';
  for(let i=0;i<3;i++) {
    c.lineWidth=[13,6,2][i];
    c.strokeStyle=['#ff4b1377','#ff941b','#fff6b0'][i];
    c.beginPath();c.arc(0,0,rx,phase-2.3+i*.35,phase);c.stroke();
  }
  c.restore();
}

export function drawNico(c,a,time,reduced,image,s) {
  const art=explorer(image);
  const cast=s?.cast?.monster==='nico'?s.ultimate:0;
  const pose=ninjaPose(a,time,reduced,cast);
  const {body,root,limbs,punch=0,kick=0,whirl=0,summon=0,dive=0,tuck=0}=pose;
  const [far,near]=limbs;
  const t=reduced?0:time;
  c.save();
  c.translate(root.x,root.y);
  const flip=a.ninjaFlip||0;
  if(flip&&!reduced)fireArc(c,0,-3,71,70,0,root.angle-1.25,tuck*.7);
  c.rotate(root.angle);c.translate(0,66);
  bodyAt(c,body);
  scarf(c,t,a.walk+(1-a.walk)*a.flight,-42*dive-18*summon);
  c.restore();
  if(!reduced) {
    fireArc(c,9,-60,65,72,0,1.25-1.63*kick,kick);
    fireArc(c,0,-65,96,32,-.2,(1-a.spinKick)*tau*2+.8,whirl);
  }
  c.save();c.globalAlpha*=.94;
  leg(c,art,far,true);
  arm(c,art,far.arm,true);
  c.restore();
  leg(c,art,near,false);
  torso(c,art,pose,t,summon>.48);
  arm(c,art,near.arm,false);
  flare(c,near.arm.end,20,punch*.86+summon*.61);
  flare(c,far.arm.end,27,summon*.84);
  flare(c,far.leg.end,24,Math.max(kick,whirl,dive)*.82);
  c.restore();
}
