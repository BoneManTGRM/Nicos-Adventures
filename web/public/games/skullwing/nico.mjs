import {jointPose, transitionPose, bend, stepPath} from './jointed-motion.mjs';
import {challengerImage} from './fighters.mjs';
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

// Keep both expressions, hair and red glasses from the site's original
// explorer atlas. The second sheet supplies only the uniform and gloves.
let parts;
function ninjaArt(image) {
  if(parts)return parts;
  const kit=challengerImage('nico-ninja');
  if(!kit?.naturalWidth)return null;
  function tile(source,x,y,w,h,mask,shade=false) {
    const canvas=document.createElement('canvas');
    const scale=source===kit ? .5 : 1;
    canvas.width=Math.ceil(w*scale); canvas.height=Math.ceil(h*scale);
    const c=canvas.getContext('2d');
    c.scale(scale,scale);c.translate(-x,-y);
    c.imageSmoothingQuality='high';
    if(mask)c.clip(new Path2D(mask));
    c.drawImage(source,x,y,w,h,x,y,w,h);
    if(shade){
      c.globalCompositeOperation='source-atop';
      c.fillStyle='#110f3745';c.fillRect(x,y,w,h);
    }
    return canvas;
  }
  parts={
    face:tile(image,1246,35,157,162,'M1246 35 H1403 V197 H1329 L1300 182 L1288 167 H1246Z'),
    smile:tile(image,150,514,141,152,'M150 514 H291 V628 Q221 708 150 628Z'),
    gi:tile(kit,40,0,510,702,'M40 0H550V702H40V394L142 328Q185 215 90 125H40Z'),
    limbs:[true,false].map(shade=>({
      sleeve:tile(kit,598,148,308,432,null,shade),
      forearm:tile(kit,970,122,248,526,null,shade),
      glove:tile(kit,960,776,280,370,null,shade),
      trousers:tile(kit,8,705,336,522,null,shade),
      shin:tile(kit,378,738,196,478,null,shade),
      cuff:tile(kit,592,858,216,238,'M592 876Q705 961 808 872V1031Q723 1021 592 1096Z',shade),
      shoe:tile(kit,592,958,364,238,'M592 1090Q640 963 756 1010Q798 1038 956 1050V1196H592Z',shade)
    }))
  };
  return parts;
}

// All targets are in local street coordinates. Keep the planted foot on the
// ground, chamber the knee before the snap and pull it in during recovery.
function ninjaPose(a,time,reduced,cast) {
  if(a.cling || a.haul || a.throwPose>0) {
    const pose=jointPose(a,'cinderjaw',time,reduced);
    // Nico has narrower shoulders than the shared climbing rig. Keep the
    // elbow and grip in place while bringing the seam in to meet the gi.
    pose.limbs[1].arm.start=climbSocket(pose.body,-14,-99);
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
    const shoulder=climbSocket(body,side*13+side*4*beat*gait+(i?19:-14)*punch+side*5*twist,-99);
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
      reach(hand,25,-89,punch);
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

// Each painted joint overlaps the next one. The wrapped forearm and shin
// stretch with the pose while the fists, feet and cuffs retain their shape.
function bone(c,p,q) {
  const dx=q.x-p.x,dy=q.y-p.y;
  c.save();
  c.translate(p.x,p.y);
  c.rotate(Math.atan2(-dx,dy));
  return Math.hypot(dx,dy);
}

function leg(c,art,{leg:{start,mid,end},roll}) {
  // Keep the tabi sole on the ground as the cuff pivots with the shin.
  c.save();c.translate(end.x,end.y);c.rotate(roll);
  c.drawImage(art.shoe,-8.5,-8,28,17);
  c.restore();
  const lower=bone(c,mid,end);
  c.drawImage(art.shin,-7.5,-4,15,lower+2);
  c.drawImage(art.cuff,-8.5,lower-15,17,17);
  c.restore();
  const thigh=bone(c,start,mid);
  c.drawImage(art.trousers,-12,-9,24,thigh+16);
  c.restore();
}

function arm(c,art,{start,mid,end},far) {
  const upper=bone(c,start,mid);
  c.drawImage(art.sleeve,-10,-10,20,upper+11);
  c.restore();
  const fore=bone(c,mid,end);
  c.drawImage(art.forearm,-7.5,-5,15,Math.max(12,fore-4));
  c.translate(0,fore);
  c.rotate(Math.PI);
  if(far)c.scale(-1,1);
  c.drawImage(art.glove,-9,-9,18,23);
  c.restore();
}

// The fork and both gold hems follow the same moving fold. Offset the
// second tail's wave so they open and overlap as the runner changes speed.
function scarf(c,t,flow,fall) {
  for(let i=1;i>=0;i--) {
    c.save();c.translate(-10,-43);
    c.rotate(-.49-.15*i+.4*flow+fall*.006);
    const len=57+flow*22-i*12;
    const wave=Math.sin(t*7.4+i*1.5)*6;
    const tip=wave+fall*.73-13+i*16;
    const fold=tip*.4+wave+10;
    const silk=c.createLinearGradient(-len,0,0,0);
    silk.addColorStop(0,'#ff6b29');
    silk.addColorStop(.25,'#e91d14');
    silk.addColorStop(.55,'#840320');
    silk.addColorStop(.79,'#fa3724');
    silk.addColorStop(1,'#6b0013');
    const edge=dy=>{
      c.moveTo(1,dy);
      c.bezierCurveTo(-19,-17-wave+dy,-len*.59,fold+dy,-len,tip+dy);
    };
    c.fillStyle=silk;
    c.beginPath();edge(-6);
    c.lineTo(-len+7,tip+7*(fold-tip)/(.41*len));
    c.lineTo(-len,tip+7);
    c.bezierCurveTo(-len*.59,fold+7,-19,-10-wave,1,7);
    c.closePath();c.fill();
    c.lineJoin='round';c.strokeStyle='#690b13';c.lineWidth=.65;c.stroke();
    c.clip();
    c.fillStyle='#68051c44';
    c.beginPath();edge(3);c.lineTo(-len,80);c.lineTo(1,80);c.fill();
    c.lineWidth=1.2;c.strokeStyle='#ffcd58';
    c.beginPath();edge(-4.4);c.stroke();
    c.lineWidth=.84;c.strokeStyle='#eca32c';
    c.beginPath();edge(5.6);c.stroke();
    c.restore();
  }
}

function bodyAt(c,body) {
  c.save();c.translate(body.x,body.y-66);c.rotate(body.tilt);
}
function torso(c,art,pose,t,smiling) {
  bodyAt(c,pose.body);
  c.drawImage(art.gi,-22,-55,44,70);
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
  const art=ninjaArt(image);
  if(!art){
    c.drawImage(image,510,13,175,474,-34,-173,67,176);
    return;
  }
  const cast=s?.cast?.monster==='nico'?s.ultimate:0;
  const pose=ninjaPose(a,time,reduced,cast);
  const {body,root,limbs,punch=0,kick=0,whirl=0,summon=0,dive=0,tuck=0}=pose;
  const [far,near]=limbs;
  const t=reduced?0:time;
  c.save();
  // Filter the narrow gold seams as they rotate on small screens.
  c.imageSmoothingQuality='medium';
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
  leg(c,art.limbs[0],far);
  arm(c,art.limbs[0],far.arm,true);
  leg(c,art.limbs[1],near);
  torso(c,art,pose,t,summon>.48);
  arm(c,art.limbs[1],near.arm,false);
  flare(c,near.arm.end,20,punch*.86+summon*.61);
  flare(c,far.arm.end,27,summon*.84);
  flare(c,far.leg.end,24,Math.max(kick,whirl,dive)*.82);
  c.restore();
}
