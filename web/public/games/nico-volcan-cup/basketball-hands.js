// Basketball gloves in court units. The origin is the centre of the wrist.
// The back of the shooting hand faces the sideline throughout the shot.
// Each row is the cuff size, glove shadows, leather, lit edge and finger colour.
const skin=['#78301e','#d16d36','#ffa962','#ffdfa4'];
const dark=['#100e1b','#282439','#49475a','#908aa0'];
const gold=['#662507','#b76013','#f6b52d','#fff495'];
const fire=['#8d1708','#f24a0a','#ff9e0c','#fff382'];
const gloves=[
  [1,   ['#691902','#c33b08','#fc740c','#ffd265'],skin],
  [.91, ['#0b124d','#1027a2','#2161ec','#91dcff'],skin],
  [.78, ['#5a072a','#b50950','#f82b7c','#ffb5da'],skin],
  [.94, ['#54051a','#a00b1c','#f73230','#ffc293']],
  [1,dark,skin],
  [.99,dark,skin],
  [.88, ['#3e064e','#720d94','#c331e5','#fba8ff'],skin],
  [1.07,fire]
];
const bands=[null,null,null,gold,['#0b3769','#067aba','#17d9ff','#b3ffff'],gold,gold,fire];
const ink='#210f1c';
const paths=new Map();
function shape(c,d,paint,edge=ink,width=2.2){
  if(!paths.has(d))paths.set(d,new Path2D(d));
  const path=paths.get(d);
  c.fillStyle=paint;c.fill(path);
  if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke(path)}
}
function shade(c,palette,top,bottom){
  const g=c.createLinearGradient(0,top,0,bottom);
  for(const [at,index] of [[0,3],[.24,2],[.68,1],[1,0]])g.addColorStop(at,palette[index]);
  return g;
}

// Each finger has a rounded tip, a bend over the ball and a short highlight.
// The length changes independently of the width as the fingers foreshorten.
function finger(c,palette,x,y,a,length,thickness){
  c.save();c.translate(x,y);c.rotate(a);c.scale(length/28,thickness);
  shape(c,'M0 -5 Q7 -7 14 -5 L24 -2 Q30 0 27 5 Q25 8 21 7 L12 5 Q6 5 0 4 Q-4 1 0 -5Z',
    shade(c,palette,-6,7),ink,1.75);
  shape(c,'M2 -4 Q8 -6 14 -3 L22 -1 Q14 -1 10 -2 L3 -1Z',palette[3],null);
  shape(c,'M12 4 L14 0 L14 4Z',palette[0],null);
  c.restore();
}

// Side grip and release use the same knuckles. The index leads the flick
// while the ring and little fingers trail behind it.
export function shootingHand(c,id,x,y,angle,flick=0){
  const [size,glove,tips=glove]=gloves[id];
  c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size);
  const along=shade(c,glove,-31,12);
  shape(c,'M-8 -9 Q-4 -26 12 -32 Q23 -35 33 -27 L37 -8 L25 10 Q12 15 -4 11Z',along);
  // Thumb sits above the index, around the side of the ball.
  finger(c,tips,10,-26,-.79+.36*flick,23,1.06);
  finger(c,tips,27,-25,-.21+flick*.51,30,1);
  finger(c,tips,31,-16,-.03+flick*.5,32,1.02);
  finger(c,tips,30,-7,.15+flick*.44,28,.94);
  finger(c,tips,26,2,.29+flick*.41,22,.86);
  shape(c,'M-8 -10 Q-5 -24 11 -30 Q16 -31 21 -27 Q30 -33 34 -25 L33 -21 Q39 -20 37 -13 L35 -10 Q38 -4 32 -1 Q33 7 24 9 Q11 15 -3 10Z',along);
  shape(c,'M-4 -13 Q1 -25 14 -28 L22 -25 L15 -24 Q6 -21 2 -12Z',glove[3],null);
  shape(c,'M0 3 Q16 7 23 2 L34 -6 L27 6 Q18 13 3 9Z',glove[0],null);
  shape(c,'M2 -9 Q12 -24 26 -22 Q17 -18 14 -11 Q11 -6 4 -6Z',glove[2],null);
  shape(c,'M6 -14 Q11 -23 21 -23 L15 -20 L12 -15Z',glove[3],null);
  shape(c,'M15 -13 L32 -20 L25 -15Z M17 -6 L33 -10 L25 -6Z M16 1 L29 -1 L24 2Z',glove[1],null);
  shape(c,'M24 -26 Q28 -30 31 -26 L26 -24Z M29 -16 L34 -18 L33 -15Z',glove[3],null);
  c.restore();
}

// Guide hand in profile, palm turned toward the ball. It stays behind
// the ball. Only the tips curl around onto the visible side.
export function guideHand(c,id,x,y,turn,open,holding){
  const [size,glove,tips=glove]=gloves[id];
  c.save();c.translate(x,y);c.rotate(turn);
  c.scale(size,size);
  if(!holding){
    // The far palm turns inward; its thumb is on the opposite side.
    c.scale(-1,1);
    finger(c,tips,-4,-16,-2.46-open*.26,22,1.18);
    finger(c,tips,2,-27,-1.97+open*.33,29,.96);
    finger(c,tips,10,-29,-1.92+open*.46,32,.96);
    finger(c,tips,17,-26,-1.87+open*.55,29,.92);
    finger(c,tips,23,-21,-1.83+open*.59,23,.85);
  }
  shape(c,'M-11 4 Q-17 -17 -13 -22 Q-9 -27 -3 -25 L-1 -32 Q3 -35 10 -32 Q15 -34 20 -30 Q28 -27 28 -17 Q28 -5 10 6Z',
    shade(c,glove,-34,5));
  shape(c,'M-9 -17 Q-6 -22 3 -21 L14 -23 Q2 -18 -9 -17Z M4 -1 L19 -15 Q16 -6 4 -1Z',glove[0],null);
  shape(c,'M19 -27 Q31 -21 19 -13 L23 -20Z',glove[3],null);
  c.restore();
}

export function guideTips(c,id,x,y,turn){
  const [,glove,tips=glove]=gloves[id];
  c.save();c.translate(x,y);c.rotate(turn);
  for(let i=0;i<4;i++){
    c.rotate(.162);
    finger(c,tips,56,0,Math.PI-.54, [15,18,16,12][i],.8);
  }
  c.restore();
}

// Overhead support, seen edge-on. Spread the fingers along the lower
// hemisphere while the heel of the hand stays centred over the wrist.
export function cradle(c,id,x,y,mirror){
  const [size,glove,tips=glove]=gloves[id];
  c.save();c.translate(x,y);c.scale(size*mirror,size);
  finger(c,tips,-14,-12,-2.09,22,1.15);
  finger(c,tips,20,-15,-.89,30,1.01);
  finger(c,tips,12,-15,-1.04,27,1.02);
  finger(c,tips,4,-13,-1.16,24,.98);
  finger(c,tips,-4,-12,-1.33,18,.9);
  shape(c,'M-14 5 Q-16 -3 -22 -10 L-26 -20 Q-25 -26 -18 -23 L-9 -17 Q-7 -23 0 -19 Q2 -24 8 -22 Q11 -26 17 -24 Q21 -29 27 -23 Q31 -18 25 -12 L14 4 Q0 10 -14 5Z',
    shade(c,glove,-26,7));
  shape(c,'M-20 -16 Q-9 -6 6 -10 L21 -16 Q12 -1 2 1 L-10 1Z',glove[1],null);
  shape(c,'M-8 -18 L-3 -12 L-7 -14Z M1 -19 L6 -14 L2 -15Z M10 -21 L14 -17 L11 -17Z M18 -23 L21 -19 L18 -20Z',glove[0],null);
  shape(c,'M-21 -20 L-10 -16 L-16 -16Z M-13 -6 Q0 -2 13 -7 L5 -3 Q-3 0 -13 -3Z',glove[3],null);
  const band=bands[id]||glove;
  shape(c,'M-15 1 Q0 6 15 1 L14 10 Q0 14 -15 10Z',shade(c,band,1,13),ink,1.9);
  c.restore();
}

const bronze=['#58201c','#ac4926','#e78240','#ffd588'];
const sleeves=[dark,skin,skin,bronze,skin,bronze,['#502768','#875a9d','#ebc9ef','#fff9eb'],['#1b0d1d','#42222b','#7b443a','#ec8435']];

// The farther shoulder is partially hidden by the torso. Its elbow moves
// independently as the guide hand falls away.
export function guideArm(c,id,shoulderX,shoulderY,elbowX,elbowY,wx,wy){
  const [size]=gloves[id],arm=sleeves[id];
  c.save();c.translate(shoulderX,shoulderY);
  c.rotate(Math.atan2(elbowY-shoulderY,elbowX-shoulderX));
  c.scale(Math.hypot(elbowX-shoulderX,elbowY-shoulderY)/80,size);
  shape(c,'M-6 -15 Q17 -31 46 -24 L82 -17 Q94 -2 86 11 Q62 23 29 23 Q3 22 -6 14Z',
    shade(c,arm,-26,22));
  shape(c,'M6 -8 Q17 -27 53 -21 L74 -15 Q41 -18 31 -7Z',arm[2],null);
  c.restore();
  forearm(c,id,elbowX,elbowY,wx,wy);
}

// Place the wristband at the end of the forearm, even when the projected
// arm shortens as the ball comes in toward the chest.
export function forearm(c,id,ex,ey,wx,wy){
  const [size,glove]=gloves[id],arm=sleeves[id],band=bands[id]||glove;
  const length=Math.hypot(wx-ex,wy-ey);
  c.save();c.translate(ex,ey);c.rotate(Math.atan2(wy-ey,wx-ex));
  c.save();c.scale(length/80,size);
  shape(c,'M-7 -17 Q5 -25 25 -23 Q40 -22 75 -12 L76 12 Q53 11 23 20 Q-1 24 -10 14 Q-18 -2 -7 -17Z',
    shade(c,arm,-24,21),ink,2);
  shape(c,'M-3 -12 Q11 -24 35 -17 L54 -11 Q20 -16 7 -5Z M5 6 Q26 5 40 0 Q31 8 9 12Z',arm[3],null);
  shape(c,'M0 14 Q21 14 50 1 L60 5 L29 15 Q10 20 0 14Z M-4 -3 Q6 -5 32 -10 Q12 -1 -4 -3Z',arm[0],null);
  if(id===7)shape(c,'M0 -16 L25 -3 L44 -12 L27 -1 L38 14 L22 0Z',fire[2],null);
  c.restore();
  c.translate(length,0);c.scale(size,size);
  shape(c,'M-19 -16 Q-13 -17 1 -14 Q7 -4 1 15 L-18 17 Q-12 1 -19 -16Z',shade(c,band,-16,16));
  shape(c,'M-16 -11 L-1 -10 L-1 -5 L-14 -6Z',band[3],null);
  c.restore();
}
