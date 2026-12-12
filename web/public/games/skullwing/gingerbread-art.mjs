import {animatedPose, preloadJoints} from './jointed-motion.mjs';
import {BITE} from './pedestrians.mjs';
import {drawHeld} from './held-art.mjs';

// Each rectangle is tightly trimmed. The distant limbs have their own shaded
// copies two rows below, so lighting stays consistent without per-frame filters.
const head = [4, 4, 248, 243], openHead = [260, 4, 248, 242];
const jacket = [516, 4, 248, 227];
const upperSleeve = [4, 260, 178, 248], lowerSleeve = [260, 260, 147, 248];
const fist = [516, 260, 248, 207], palm = [516, 516, 248, 214];
const biscuit = [4, 516, 138, 248], boot = [260, 516, 248, 199];
const pi = Math.PI;
const icingPaths = new Map();
let lowerLip;

function icing(c, outline, fill) {
  if (!icingPaths.has(outline)) icingPaths.set(outline, new Path2D(outline));
  c.fillStyle = fill;
  c.fill(icingPaths.get(outline));
}

function paint(c, sheet, [sx,sy,sw,sh], x,y,w,h, near = true) {
  c.drawImage(sheet,sx,sy+(near ? 0 : 512),sw,sh,x,y,w,h);
}

// The painted sleeves and legs curve. Register their interior joint centers,
// so the rounded ends overlap through the entire arc of an elbow or knee.
function bone(c, sheet, tile, start, end, width, pivots, near) {
  const [, , sw, sh] = tile;
  const [ax,ay,bx,by] = pivots;
  const dx = end.x-start.x, dy = end.y-start.y;
  const px = (bx-ax)*sw, py = (by-ay)*sh;
  c.save();
  c.translate(start.x,start.y);
  c.rotate(Math.atan2(dy,dx)-pi/2);
  c.scale(width/sw,Math.hypot(dx,dy)/Math.hypot(px,py));
  c.rotate(pi/2-Math.atan2(py,px));
  paint(c,sheet,tile,-ax*sw,-ay*sh,sw,sh,near);
  c.restore();
}

const upperPivots = [.62,.25,.34,.84], lowerPivots = [.62,.18,.46,.86];
const legPivots = [.58,.14,.48,.90];

function leg(c, sheet, limb, near) {
  const {start,mid,end} = limb.leg;
  bone(c,sheet,biscuit,mid,end,22,legPivots,near);
  bone(c,sheet,biscuit,start,mid,26,legPivots,near);
  c.save(); c.translate(end.x,end.y); c.rotate(limb.roll);
  paint(c,sheet,boot,-11,-12,30,21,near);
  c.restore();
}

function arm(c, sheet, chain, near, open, wallGrip) {
  const {start,mid,end} = chain;
  const dx = end.x-mid.x, dy = end.y-mid.y;
  const angle = wallGrip ? -.30 : Math.atan2(dy,dx);
  // The chain's endpoint is the contact on the knuckles. End the sleeve at
  // the wrist and put the pads of the gripping fingers against the wall.
  const reach = open ? 15 : 11;
  const wrist = {x:end.x-Math.cos(angle)*reach, y:end.y-Math.sin(angle)*reach};
  bone(c,sheet,upperSleeve,start,mid,27,upperPivots,near);
  bone(c,sheet,lowerSleeve,mid,wrist,22,lowerPivots,near);
  c.save(); c.translate(wrist.x,wrist.y); c.rotate(angle);
  if (open) paint(c,sheet,palm,-6,-12,27,23,near);
  else paint(c,sheet,fist,-7,-11,24,21,near);
  c.restore();
}

function icingTrail(c, foot, power, time, reduced) {
  const flicker = reduced ? 0 : Math.sin(time*17);
  c.save(); c.translate(foot.x,foot.y+7); c.scale(.7+power*.3,power*(1+.1*flicker));
  icing(c,'M-7 -1 Q-9 11 -12 18 Q-7 17 -5 13 Q-5 23 -10 30 Q1 26 4 12 Q5 16 5 20 Q12 10 8 0Z','#80c4db');
  icing(c,'M-5 -1 Q-4 7 -7 12 Q-4 12 -1 7 Q0 14 -4 20 Q4 16 6 1Z','#fff9dc');
  icing(c,'M-13 24 L-12 27 L-9 28 L-12 29 L-13 32 L-14 29 L-17 28 L-14 27Z','#fff4d9');
  c.restore();
}

export function drawGingerbread(c, a, time, facing = a.face, reduced = false) {
  const sheet = preloadJoints('gingerbread');
  if (!sheet?.naturalWidth) return;
  const direction = Math.sign(a.yaw ?? facing) || facing;
  const pose = animatedPose(a,'gingerbread',time,reduced);
  const {root,body,limbs} = pose;
  const roar = Math.sin(pi*(a.roar || 0));
  const bite = a.haul?.phase === 'eat';
  const openMouth = Math.max(pose.jaw,roar);
  const magicalFlight = !a.cling && !a.grounded && !a.dive && (a.airFlaps===0 || a.glide>.1);

  function drawArm(index) {
    const near = index===1;
    const striking = a.swipe>0 && near===Boolean(a.hand);
    const wallGrip = pose.wall && !striking && !(near && a.haul);
    const holding = a.haul && (near || ['plane','car','wall'].includes(a.haul.kind));
    arm(c,sheet,limbs[index].arm,near,wallGrip || holding || roar>.3,wallGrip);
  }
  function bodyFrame() {
    c.translate(body.x,body.y-66);
    c.rotate(body.tilt);
    c.translate(0,66);
  }

  function rootFrame() {
    c.translate(root.x,root.y); c.rotate(root.angle); c.translate(0,66);
  }
  function faceFrame() {
    bodyFrame();
    c.translate(0,-104); c.rotate(-.075*roar); c.translate(0,104);
  }
  c.save(); c.scale(direction,1);
  c.save(); rootFrame();
  if (magicalFlight) {
    const power = Math.max(.40,a.glide || 0,a.flap || 0);
    for (const limb of limbs) icingTrail(c,limb.leg.end,power,time,reduced);
  }
  drawArm(0);
  leg(c,sheet,limbs[0],false);
  leg(c,sheet,limbs[1],true);
  c.save(); bodyFrame();
  paint(c,sheet,jacket,-32,-111,68,69);
  c.restore();
  if (bite) drawArm(1);
  c.save(); faceFrame();
  paint(c,sheet,openMouth>.24 ? openHead : head,-35,-177,77,77);
  c.restore();
  if (!bite) drawArm(1);
  c.restore();
  drawHeld(c,a,direction,time,reduced,pose.heldAnchor);
  if(bite&&!a.haul.bit&&(a.haul.kind==='person'||a.haul.kind==='resident')&&a.haul.age>BITE*.64){
    // Composite only the lower icing rim in front of the last part of the bite.
    c.save(); rootFrame(); faceFrame(); c.translate(-35,-177); c.scale(77/248,77/242);
    lowerLip??=new Path2D('M109 204 Q113 214 125 208 Q145 201 158 205 Q170 212 174 196 L184 214 L164 231 L110 230Z');
    c.clip(lowerLip);
    paint(c,sheet,openHead,0,0,248,242);
    c.restore();
  }
  c.restore();
}
