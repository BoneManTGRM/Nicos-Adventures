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

function glaze(c, x,y,w,h, ...colors) {
  if (!c.createLinearGradient) return colors[0];
  const gradient = c.createLinearGradient(x,y,w,h);
  colors.forEach((color,i) => gradient.addColorStop(i/(colors.length-1),color));
  return gradient;
}

function star(c,x,y,r,turn=0) {
  c.save();c.translate(x,y);c.rotate(turn);c.scale(r,r);
  icing(c,'M0 -1 L.31 -.4 L1 -.3 L.48 .17 L.6 .88 L0 .55 L-.6 .88 L-.48 .17 L-1 -.3 L-.31 -.4Z','#752211');
  icing(c,'M0 -.95 L.26 -.4 L.87 -.28 L.4 .14 L.5 .74 L0 .45 L-.5 .74 L-.4 .14 L-.87 -.28 L-.26 -.4Z','#ffca34');
  icing(c,'M0 -.95 L0 0 L-.87 -.28 L-.26 -.4Z M.87 -.28 L0 0 L.5 .74 L.4 .14Z','#fffbc8');
  icing(c,'M0 -.95 L.26 -.4 L0 0 L-.5 .74 L-.4 .14Z','#ff8b0e');
  c.restore();
}

function sparkle(c,x,y,r) {
  c.save();c.translate(x,y);c.scale(r,r);
  icing(c,'M0 -1 Q.07 -.08 .8 0 Q.08 .09 0 1 Q-.1 .13 -.82 0 Q-.08 -.12 0 -1','#fff9bb');
  c.restore();
}

// Two separate ribbons follow the neck. Motion travels from the knot out to
// the tips so the trailing folds keep their momentum through takeoff.
function scarf(c,a,t,roar,reduced) {
  const drive = Math.min(1,a.walk+a.flight+roar);
  const lift = Math.max(-1,Math.min(1,-a.vy/400));
  const swing = reduced ? 0 : a.walk*Math.sin(a.stride)*3;
  const side = Math.abs(a.yaw ?? a.face);
  c.save();
  c.translate(-4,-104);
  for (const back of [true,false]) {
    const length=((back?64:78)+drive*21)*(.14+.86*side);
    const height=(back?43:17)-drive*34-23*lift*a.flight;
    const folds=[];
    for(let i=0;i<=22;i++){
      const k=i/22;
      const wave=8*Math.sin(4.7*t-k*6+(back?2:0))+swing;
      const taper=(back?6:8)*(1-.14*k);
      const mid=k*(height+wave)-10*Math.sin(k*pi*2.35);
      folds.push([-length*k,mid-taper,mid+taper]);
    }
    function ribbon(top,bottom,color,start=0,end=22){
      c.beginPath();
      for(let i=start;i<=end;i++){
        const [x,y,b]=folds[i];
        const h=y+(b-y)*top;
        if(i===start)c.moveTo(x,h);else c.lineTo(x,h);
      }
      for(let i=end;i>=start;i--){
        const [x,y,b]=folds[i];
        c.lineTo(x,y+(b-y)*bottom);
      }
      c.closePath();c.fillStyle=color;c.fill();
    }
    ribbon(-.08,1.14,'#540e27');
    ribbon(0,1,back?'#a20e3c':glaze(c,0,0,-length,0,'#540612','#ae031c','#ff5939','#a4032d','#ff263e'));
    ribbon(.7,.98,back?'#730e37':'#93092e');
    ribbon(0,.12,back?'#f68d47':'#ffd574');
    ribbon(.08,.91,back?'#ffce97':'#fff7d2',17,18);
    ribbon(.08,.91,'#ffbb3e',19,20);
    if (!reduced) sparkle(c,folds[19][0],folds[19][1],2+2*Math.sin(t*6+(back?0:2)));
  }
  c.restore();
}

function glove(c,near,open,energy,t) {
  const gold=glaze(c,0,-12,0,12,'#fff6a6','#ea7b10','#ffdf69','#9b3515');
  if(!open){
    const peppermint=glaze(c,0,-13,0,13,'#ffdadd','#fffefa','#ffedce','#bc676b');
    // Boxing pads wrap over the biscuit knuckles. The thumb sits in front
    // of the diagonal peppermint inlay and the cuff overlaps the sleeve.
    if(energy>.02){
      c.save();c.translate(9,0);c.scale(energy,energy*(1+.08*Math.sin(t*24)));
      icing(c,'M7 -9 Q-8 -20 -35 -12 L-22 -7 L-54 -6 Q-19 4 -40 13 Q-14 9 2 15 Q24 9 7 -9Z','#ff4d95b0');
      icing(c,'M12 -7 Q-1 -12 -22 -10 L-12 -5 L-37 -4 Q-16 0 -22 6 Q-8 4 9 9Z','#ffbd28');
      sparkle(c,-29,-14,5);sparkle(c,-42,3,3);
      c.restore();
    }
    icing(c,'M-3 -9 C-2 -16 14 -17 19 -11 C26 -4 23 9 16 12 C11 16 2 14 -3 10Z','#591837');
    icing(c,'M-2 -9 C0 -15 14 -15 18 -10 C24 -5 22 8 15 11 C10 15 2 13 -2 9Z',
      glaze(c,5,-14,11,13,'#ff9981','#ff2140','#d60734','#880d32','#470b24'));
    icing(c,'M1 -12 Q4 -14 8 -13 Q12 -1 21 -3 L21 1 Q7 3 1 -12 M-1 -4 Q4 4 17 7 Q16 9 13 10 Q4 10 -2 3Z',peppermint);
    icing(c,'M5 -12 Q10 -15 16 -10 Q11 -11 5 -9Z','#fff3cf');
    icing(c,'M-3 6 Q0 3 7 5 C14 7 12 14 3 13 L-4 11Z','#660f20');
    icing(c,'M-3 7 Q2 4 7 6 C13 9 9 13 0 11 L-4 10Z','#f72437');
    icing(c,'M1 -8 Q7 -14 15 -10 Q18 -9 20 -5 Q10 -11 1 -4Z','#fff2cf88');
    icing(c,'M21 -1 Q18 11 6 9 Q15 15 20 7 Q23 1 21 -1Z','#400b274d');
    star(c,6,-1,7,.18);
    if(energy>.02)sparkle(c,17,-9,5+energy*4);
  }
  icing(c,'M-9 -11 Q-3 -14 1 -11 L1 11 Q-3 14 -9 11Z','#64182b');
  icing(c,'M-8 -11 Q-4 -13 0 -11 L0 11 Q-3 13 -8 11Z',gold);
  icing(c,'M-6 -11 L-2 -11 L-2 11 L-6 11Z','#ae1234');
  if(!near) icing(c,'M-9 -11 L0 -12 L0 11 L-9 11Z','#500c393d');
}

function leg(c, sheet, limb, near) {
  const {start,mid,end} = limb.leg;
  bone(c,sheet,biscuit,mid,end,22,legPivots,near);
  bone(c,sheet,biscuit,start,mid,26,legPivots,near);
  c.save(); c.translate(end.x,end.y); c.rotate(limb.roll);
  paint(c,sheet,boot,-11,-12,30,21,near);
  icing(c,'M-10 4 Q-4 7 5 6 Q15 6 19 3 Q20 9 11 9 L-5 9 Q-11 9 -10 4Z',near?'#602037':'#391635');
  icing(c,'M-10 4 Q6 8 18 3 Q16 7 7 7 Q-9 8 -10 4Z', near?'#ffce61':'#cf6034');
  icing(c,'M-8 -10 Q0 -8 9 -10 L10 -6 Q2 -4 -9 -6Z',near?'#cc1436':'#871332');
  star(c,3,-8,4.7);
  c.restore();
}

function arm(c, sheet, chain, near, open, wallGrip, energy, t) {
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
  glove(c,near,open,energy,t);
  c.restore();
}

function icingTrail(c, foot, power, time, reduced) {
  const flicker = reduced ? 0 : Math.sin(time*17+foot.x*.1);
  c.save(); c.translate(foot.x,foot.y+7); c.scale(.7+power*.3,power*(1+.1*flicker));
  icing(c,'M-8 -4 Q-20 15 -12 29 Q-9 26 -8 19 Q-4 33 -10 44 Q5 42 8 19 L11 25 Q16 10 9 -3Z','#ff30809c');
  icing(c,'M-7 -1 Q-9 11 -12 18 Q-7 17 -5 13 Q-5 23 -10 30 Q1 26 4 12 Q5 16 5 20 Q12 10 8 0Z','#ff9733');
  icing(c,'M-5 -1 Q-4 7 -7 12 Q-4 12 -1 7 Q0 14 -4 20 Q4 16 6 1Z','#fff9dc');
  if(!reduced){
    sparkle(c,13+flicker*2,16+flicker*3,5);
    sparkle(c,-11,36+flicker*3,3);
    star(c,-3,29+3*flicker,4,2*flicker);
  }
  c.restore();
}

// Keep the painted lower face fixed to the bite socket. Let the tassel and
// its red fold swing from the same hinge on the open and closed head tiles.
let cap, tassel;
function portrait(c,sheet,tile,a,t,roar,reduced) {
  c.save();c.translate(-35,-177);c.scale(77/248,77/tile[3]);
  cap??=new Path2D('M0 0H159L175 27L191 74L181 106L199 135H248V244H0Z');
  tassel??=new Path2D('M151 0H248V143H204L190 77L178 61L156 37Z');
  const sway=reduced?0:.08*Math.sin(t*4)+a.walk*.17*Math.sin(a.stride-.6)+a.flight*.19-roar*.23;
  c.save();c.translate(158,13);c.rotate(sway*.8);c.translate(-158,-13);
  c.clip(tassel);
  c.drawImage(sheet,tile[0]+143,tile[1],105,143,143,0,105,143);
  c.restore();
  c.save();c.clip(cap);paint(c,sheet,tile,0,0,248,tile[3]);c.restore();
  star(c,51,89,20,-.28);
  const blink=reduced?0:Math.max(0,1-Math.abs((t+1.8)%3.9-.084)/.084);
  for(const right of [false,true]){
    const x=right?173:109, y=right?141:148;
    c.save();c.translate(x,y);c.scale(right?-.84:1,1);
    icing(c,'M-16 -11 Q-8 -18 15 -5 Q16 12 2 14 Q-15 15 -16 -11Z','#692326');
    c.scale(1,1-blink);
    icing(c,'M-14 -10 Q-9 -14 13 -4 Q12 10 2 11 Q-12 12 -14 -10Z','#fffad2');
    c.translate(right?-3:4,0);
    icing(c,'M0 -7 C10 -7 9 10 0 10 C-9 10 -9 -7 0 -7Z','#9f1137');
    icing(c,'M0 -6 C6 -6 6 8 0 8 C-6 8 -6 -6 0 -6Z','#310924');
    sparkle(c,-2,-3,4);
    if(!reduced && (roar>0 || a.swipe>0)){
      c.globalAlpha=Math.max(roar,Math.sin(a.swipe*pi));
      sparkle(c,0,0,11);
    }
    c.restore();
  }
  c.restore();
}

export function drawGingerbread(c, a, time, facing = a.face, reduced = false) {
  const sheet = preloadJoints('gingerbread');
  if (!sheet?.naturalWidth) return;
  const t = reduced ? 0 : time;
  const direction = Math.sign(a.yaw ?? facing) || facing;
  const pose = animatedPose(a,'gingerbread',time,reduced);
  const {root,body,limbs} = pose;
  const roar = Math.sin(pi*(a.roar || 0));
  const bite = a.haul?.phase === 'eat';
  const openMouth = Math.max(pose.jaw,roar);
  const jets = a.flight*(1-a.slamDrive)*Math.max(a.flap,a.glide,a.airFlaps===0?.55:0);

  function drawArm(index) {
    const near = index===1;
    const striking = a.swipe>0 && near===Boolean(a.hand);
    const wallGrip = pose.wall && !striking && !(near && a.haul);
    const holding = a.haul && (near || ['plane','car','wall'].includes(a.haul.kind));
    const energy = reduced ? 0 : striking ? Math.sin(a.swipe*pi) : a.slamDrive;
    const chain = limbs[index].arm;
    // The guard moves around the shoulder, preserving both bone lengths.
    const guard = reduced || a.haul || a.cling ? 0 :
      (1-a.walk)*(1-a.flight)*(1-a.slamDrive)*(1-a.throwPose)*(1-roar)*(1-energy);
    c.save();
    c.translate(chain.start.x,chain.start.y);
    c.rotate(.09*guard*Math.sin(t*6+index*pi));
    c.translate(-chain.start.x,-chain.start.y);
    arm(c,sheet,chain,near,wallGrip || holding || roar>.3,wallGrip,energy,t);
    c.restore();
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
  c.save();bodyFrame();scarf(c,a,t,roar,reduced);c.restore();
  if (jets>.02) for (const limb of limbs) icingTrail(c,limb.leg.end,jets,t,reduced);
  drawArm(0);
  leg(c,sheet,limbs[0],false);
  leg(c,sheet,limbs[1],true);
  c.save(); bodyFrame();
  paint(c,sheet,jacket,-32,-111,68,69);
  icing(c,'M-23 -73 Q0 -66 28 -73 L31 -63 Q0 -54 -26 -63Z',glaze(c,-24,-67,30,-65,'#271328','#682337','#2b121e','#4e2031'));
  icing(c,'M-23 -73 Q0 -66 28 -73 L28 -72 Q0 -64 -23 -72Z M-26 -63 Q0 -55 31 -63 L30 -62 Q0 -53 -26 -62Z','#ffbd57');
  star(c,12,-65,10.5);
  sparkle(c,16,-69,3+Math.sin(t*4)*1.8);
  c.restore();
  if (bite) drawArm(1);
  c.save(); faceFrame();
  portrait(c,sheet,openMouth>.24 ? openHead : head,a,t,roar,reduced);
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
