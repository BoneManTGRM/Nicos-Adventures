// The cookie uses the ground fighter's joint and grip coordinates. The artwork
// below is painted in local world units, so its icing stays crisp at any zoom.
import {jointPose} from './jointed-motion.mjs';
import {drawHeld} from './held-art.mjs';

const crust = '#57303a', caramel = '#bf783d', biscuit = '#e2a85b';
const darkRed = '#661f39', berry = '#b72b39', scarlet = '#e44041';
const cream = '#fff4d9', frost = '#d5d9ca', iceShadow = '#9a9d9b';
const paths = new Map();

function shape(c, data, fill, outline, weight = 1.5) {
  let path = paths.get(data);
  if (!path) {
    path = new Path2D(data);
    paths.set(data, path);
  }
  if (fill) { c.fillStyle = fill; c.fill(path); }
  if (outline) { c.strokeStyle = outline; c.lineWidth = weight; c.stroke(path); }
}

function oval(c, x, y, rx, ry, color, tilt = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, tilt, 0, Math.PI * 2);
  c.fillStyle = color; c.fill();
}

function line(c, points, color, width) {
  c.beginPath(); c.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i++) c.lineTo(points[i].x, points[i].y);
  c.lineWidth = width; c.strokeStyle = color; c.stroke();
}

const pores = [
  [-21,-139,1.2],[-18,-143,.7],[-20,-125,1],[-17,-119,.7],
  [-13,-112,.9],[-11,-114,.55],[23,-140,.9],[28,-129,.8],
  [24,-122,1.1],[2,-144,.8],[7,-146,.5],[2,-131,.7]
];

function mouth(c, open) {
  c.save(); c.translate(10,-116);
  // Pipe both rims around the animated opening so a bite moves the whole lip.
  c.scale(1 + .10 * open, .57 + .88 * open);
  shape(c,'M-12 3 Q-11 -4 -4 -7 Q3 -11 10 -6 Q14 -3 13 2 Q13 7 8 7 Q1 4 -6 7 Q-13 9 -12 3Z','#401e2a',cream,4.6);
  shape(c,'M-12 3 Q-11 -4 -4 -7 Q3 -11 10 -6 Q14 -3 13 2 Q13 7 8 7 Q1 4 -6 7 Q-13 9 -12 3Z',null,'#ce3743',2.3);
  shape(c,'M-7 4 Q-4 0 0 1 Q4 -1 8 3 Q2 2 -7 4Z','#df6861');
  c.restore();
}

function head(c, opening, action, hatSwing) {
  c.save(); c.translate(0,-105); c.rotate(-.075 * action); c.translate(0,105);
  shape(c,'M-24 -143 C-24 -157 -11 -164 5 -163 C23 -164 32 -153 34 -139 C36 -126 29 -112 20 -105 C11 -100 -4 -102 -14 -108 C-25 -115 -30 -130 -24 -143Z',caramel,crust,2.8);
  shape(c,'M-23 -143 C-20 -152 -10 -158 4 -158 C23 -159 31 -149 31 -138 C32 -124 26 -113 15 -108 C4 -104 -6 -106 -15 -113 C-24 -121 -26 -132 -23 -143Z',biscuit);
  shape(c,'M-22 -138 Q-22 -149 -10 -153 Q-20 -145 -21 -135Z','#f6c979');
  for (const [x,y,r] of pores) oval(c,x,y,r,r*.81,'#a56539',-.25);
  // Raised white icing stands off the golden cookie with a warm underside.
  shape(c,'M-17 -140 Q-17 -143 -13 -143 L-4 -141 Q1 -140 1 -136 Q1 -133 -3 -134 L-14 -136 Q-17 -137 -17 -140Z','#b78250');
  shape(c,'M-17 -142 Q-16 -145 -12 -144 L-3 -142 Q1 -141 1 -138 Q0 -135 -3 -136 L-14 -138 Q-17 -139 -17 -142Z',cream);
  shape(c,'M10 -140 Q15 -144 23 -148 Q27 -149 27 -145 Q27 -142 22 -140 L14 -135 Q10 -133 9 -136 Q8 -138 10 -140Z','#b78250');
  shape(c,'M10 -142 Q16 -146 23 -150 Q27 -151 27 -147 Q27 -144 22 -142 L14 -137 Q10 -135 9 -138 Q8 -140 10 -142Z',cream);
  oval(c,-6,-131,3.0,3.6,'#aa754d',-.15); oval(c,-6,-132,3.0,3.6,cream,-.15);
  oval(c,18,-133,3.1,3.8,'#aa754d',.24); oval(c,18,-134,3.1,3.8,cream,.24);
  mouth(c, opening);
  // The floppy hat and pom swing from the fur brim without sliding on the head.
  c.save(); c.translate(2,-154); c.rotate(hatSwing); c.translate(-2,154);
  shape(c,'M-23 -148 C-23 -163 -10 -176 4 -180 C18 -184 26 -179 32 -169 Q36 -161 41 -157 L36 -151 Q28 -155 21 -163 Q14 -168 10 -163 Q1 -153 -23 -148Z',berry,crust,2.6);
  shape(c,'M-19 -158 Q-10 -175 7 -177 Q19 -180 25 -173 Q14 -174 7 -170 Q-1 -163 -19 -158Z','#ee4b48');
  shape(c,'M-14 -153 Q6 -157 13 -168 Q19 -173 26 -170 Q18 -169 16 -163 L9 -155Z','#97213b');
  shape(c,'M31 -156 Q33 -162 38 -159 Q41 -161 43 -157 Q48 -156 46 -152 Q49 -149 45 -145 Q43 -141 39 -143 Q35 -141 33 -145 Q28 -146 30 -151 Q27 -155 31 -156Z',frost,crust,1.9);
  shape(c,'M31 -154 Q31 -159 36 -157 Q40 -161 42 -156 Q46 -155 44 -152 Q44 -148 40 -148 Q37 -145 34 -149 Q31 -148 31 -154Z',cream);
  c.restore();
  shape(c,'M-26 -145 Q-30 -149 -26 -154 Q-28 -158 -22 -161 Q-21 -165 -15 -164 Q-12 -168 -7 -166 Q-3 -170 2 -167 Q8 -170 12 -168 Q20 -169 24 -165 Q28 -164 28 -160 Q32 -156 28 -153 Q25 -150 21 -152 Q17 -150 13 -152 Q8 -150 5 -152 Q0 -148 -4 -150 Q-7 -146 -12 -147 Q-17 -142 -20 -144 Q-24 -141 -26 -145Z',frost,crust,2.1);
  shape(c,'M-25 -150 Q-26 -156 -21 -157 Q-21 -162 -15 -161 Q-12 -166 -7 -163 Q-3 -167 2 -164 Q8 -168 13 -164 Q18 -166 23 -161 Q27 -161 26 -157 Q23 -155 18 -157 Q15 -153 11 -155 Q7 -152 3 -154 Q-2 -151 -7 -152 Q-10 -148 -15 -149 Q-19 -145 -23 -147Z',cream);
  c.restore();
}

function coat(c) {
  shape(c,'M-25 -97 Q-18 -106 -7 -106 L12 -107 Q25 -106 30 -98 Q25 -86 26 -76 L32 -52 Q29 -46 17 -46 L-21 -44 Q-28 -45 -29 -49 L-24 -75Z',berry,darkRed,2.9);
  shape(c,'M-19 -99 Q-12 -104 -6 -103 L15 -103 Q22 -102 25 -98 Q21 -83 22 -73 L26 -54 L-8 -51 Q-15 -68 -14 -82Z',scarlet);
  shape(c,'M-27 -54 Q-17 -53 -6 -55 Q-14 -60 -17 -78 Q-17 -65 -24 -61Z','#932239');
  shape(c,'M12 -94 Q11 -83 14 -64 L16 -53',null,'#af2736',1.3);
  shape(c,'M-27 -52 Q-24 -54 -20 -52 Q-14 -55 -11 -52 Q-6 -55 -2 -53 Q3 -56 8 -54 Q14 -56 18 -54 Q24 -57 29 -55 Q33 -54 32 -50 Q34 -45 28 -44 Q23 -41 18 -43 Q12 -40 7 -42 Q1 -39 -4 -41 Q-10 -38 -15 -41 Q-22 -38 -25 -41 Q-32 -42 -30 -47 Q-31 -50 -27 -52Z',frost,darkRed,1.8);
  shape(c,'M-27 -50 Q-22 -52 -18 -49 Q-13 -53 -8 -50 Q-2 -53 3 -50 Q10 -54 15 -51 Q22 -54 29 -52 L29 -48 Q24 -45 20 -47 Q14 -44 10 -46 Q4 -43 1 -45 Q-5 -42 -9 -44 Q-16 -41 -20 -44 Q-25 -42 -28 -45Z',cream);
  for (const [x,y] of [[7,-82],[9,-66]]) {
    oval(c,x+.7,y+1.1,4.9,5.3,darkRed); oval(c,x,y,4.3,4.6,'#a46737');
    oval(c,x-.4,y-1,3.0,3.1,'#d69e54'); oval(c,x-1.4,y-2,1.2,.8,'#ffe0a0');
  }
  // White bow with folded sides and a little knot distinct from the coat's fur.
  shape(c,'M2 -99 Q-4 -105 -11 -105 Q-15 -102 -12 -92 Q-11 -88 -8 -89 L2 -96 Q5 -94 8 -97 Q17 -90 20 -92 Q23 -96 20 -106 Q19 -109 15 -107 L6 -101Z',cream,crust,1.7);
  shape(c,'M-10 -100 L0 -98 L-8 -94 M10 -100 L17 -102 M10 -99 L17 -96',null,'#b7ad9a',1.25);
  oval(c,4,-99,3.4,4.2,'#cec7b0'); oval(c,3.4,-100,2.0,2.9,cream);
}

function leg(c, limb, near) {
  const {start, mid, end} = limb.leg;
  const joints = [start,mid,end];
  line(c,joints,crust,24); line(c,joints,near ? biscuit : '#a36742',20);
  c.save(); c.translate(end.x,end.y); c.rotate(limb.roll);
  shape(c,'M-11 -5 Q-14 0 -12 5 Q-10 10 1 10 L11 10 Q18 9 16 3 Q14 -2 7 -4 Q-2 -8 -11 -5Z',near ? biscuit : '#a36742',crust,2.4);
  shape(c,'M-9 5 Q1 8 12 6',null,near ? '#bd7d43' : '#9a623d',1.7);
  c.restore();
  c.save(); c.translate(end.x,end.y); c.rotate(Math.atan2(mid.y-end.y,mid.x-end.x)+Math.PI/2);
  shape(c,'M-8 -13 Q-5 -11 -3 -14 Q0 -17 3 -14 Q6 -11 8 -15',null,near ? cream : '#ded2ac',2.6);
  c.restore();
}

function arm(c, chain, near) {
  const {start,mid,end} = chain, joints = [start,mid,end];
  line(c,joints,darkRed,21.5); line(c,joints,near ? scarlet : '#aa2939',17);
  const angle = Math.atan2(end.y-mid.y,end.x-mid.x);
  c.save(); c.translate(end.x,end.y); c.rotate(angle);
  shape(c,'M-15 -9 Q-14 -12 -10 -10 Q-8 -12 -6 -9 L-5 8 Q-7 12 -10 10 Q-14 12 -15 8Z',near ? cream : frost,crust,1.8);
  shape(c,'M-7 -8 Q-4 -10 -1 -9 Q2 -13 5 -10 Q8 -11 10 -7 Q14 -6 13 -1 Q15 5 9 8 Q3 12 -4 8 Q-9 7 -8 2Z',near ? frost : '#a9aeaa',crust,2.2);
  shape(c,'M-6 -6 Q-2 -10 1 -7 Q4 -11 7 -7 Q10 -7 11 -3 Q11 -1 8 0 Q7 4 3 4 Q0 7 -4 4 Q-7 4 -6 -1Z',near ? cream : '#d3ceb7');
  shape(c,'M2 6 Q6 6 8 3 M-5 -4 Q-1 -5 0 -2',null,iceShadow,1.1);
  c.restore();
}

function icingTrail(c, foot, power, time, reduced) {
  const flicker = reduced ? 0 : Math.sin(time*17);
  c.save(); c.translate(foot.x,foot.y+7); c.scale(.7+power*.3,power*(1+.1*flicker));
  shape(c,'M-7 -1 Q-9 11 -12 18 Q-7 17 -5 13 Q-5 23 -10 30 Q1 26 4 12 Q5 16 5 20 Q12 10 8 0Z','#80c4db');
  shape(c,'M-5 -1 Q-4 7 -7 12 Q-4 12 -1 7 Q0 14 -4 20 Q4 16 6 1Z','#fff9dc');
  shape(c,'M-13 24 L-12 27 L-9 28 L-12 29 L-13 32 L-14 29 L-17 28 L-14 27Z',cream);
  c.restore();
}

export function drawGingerbread(c, a, time, facing = a.face, reduced = false) {
  const direction = Math.sign(a.yaw ?? facing) || facing;
  const meteor = a.diveStyle === 'meteor' ? (a.slamDrive || 0) : 0;
  // Belly slams roll onto the coat. A meteor stays upright with a leading fist.
  const pose = jointPose(meteor ? {...a, slamDrive:0} : a,'gingerbread',time,reduced);
  const {root,body,limbs} = pose;
  const roar = Math.sin(Math.PI*(a.roar || 0));
  const magicalFlight = !a.cling && !a.grounded && !a.dive && (a.airFlaps===0 || a.glide>.1);
  if (meteor>0 && !a.haul) {
    const arm = limbs[1].arm;
    arm.mid.x += 15*meteor; arm.mid.y += 8*meteor;
    arm.end.x += 26*meteor; arm.end.y += 49*meteor;
  }
  if (magicalFlight && !a.haul && a.glide>.1) {
    // Spread the arms into the slipstream while the icing keeps him aloft.
    for (const [i, limb] of limbs.entries()) {
      const spread = i === 1 ? -1 : 1;
      limb.arm.mid.x += spread*20*a.glide;
      limb.arm.end.x += spread*30*a.glide;
      limb.arm.end.y += 15*a.glide;
    }
  }
  const eating = a.haul?.phase === 'eat';
  const opening = Math.max(pose.jaw,roar,meteor*.72);
  const swing = reduced ? 0 : .048*Math.sin(time*4+a.stride)*(a.walk+.17)-.09*a.flight+.10*roar;

  c.save(); c.scale(direction,1);
  c.lineCap = 'round'; c.lineJoin = 'round';
  c.save(); c.translate(root.x,root.y); c.rotate(root.angle); c.translate(0,66);
  if (magicalFlight) {
    const power = Math.max(.40,a.glide || 0,a.flap || 0);
    for (const limb of limbs) icingTrail(c,limb.leg.end,power,time,reduced);
  }
  arm(c,limbs[0].arm,false);
  leg(c,limbs[0],false);
  if(!pose.wall)leg(c,limbs[1],true);
  c.save(); c.translate(body.x,body.y-66); c.rotate(body.tilt); c.translate(0,66);
  coat(c); c.restore();
  if(pose.wall)leg(c,limbs[1],true);
  // The mouth stays readable as the nearer mitten guides the bite to the lips.
  if (eating) arm(c,limbs[1].arm,true);
  c.save(); c.translate(body.x,body.y-66); c.rotate(body.tilt); c.translate(0,66);
  head(c,opening,roar,swing); c.restore();
  if (!eating) arm(c,limbs[1].arm,true);
  c.restore();
  drawHeld(c,a,direction,time,reduced);
  c.restore();
}
