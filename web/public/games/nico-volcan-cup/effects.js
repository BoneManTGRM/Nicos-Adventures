// Draw in arena coordinates, so that hits and projectiles stay attached to the simulation.
// Each palette runs from ink, through midtone, to highlight.
const palettes = [
  ['#ba3600','#ff9600','#fff263'], ['#0c2ab0','#208afa','#69faff'],
  ['#b20d58','#ff3c94','#ffbc65'], ['#ab0830','#ff3a30','#ffc940'],
  ['#1926b6','#0092f8','#54ffff'], ['#004484','#00cbca','#65ffdc'],
  ['#07543b','#00dd76','#fbff65'], ['#4c19ac','#9a4dff','#ff9dfc'],
  ['#991939','#fc5000','#ffde31']
];
const TAU = Math.PI * 2, white = '#fffde8';
const unit = x => Math.max(0, Math.min(1,x));

function fill(c, color) {
  c.closePath();
  c.fillStyle = color;
  c.fill();
}

function polygon(c, color, ...points) {
  c.beginPath();
  for (let i=0; i<points.length; i+=2) c.lineTo(points[i], points[i+1]);
  fill(c,color);
}

function star(c, color, x, y, radius, points, ratio, angle=0) {
  c.beginPath();
  for (let i=0;i<points*2;i++) {
    const r = i%2 ? radius*ratio : radius;
    const a = angle + i*Math.PI/points;
    c.lineTo(x+r*Math.cos(a),y+r*Math.sin(a));
  }
  fill(c,color);
}

// Two curved edges meet at a tapered end. Local direction is always to the right.
function crescent(c, color, r, width, start, end) {
  c.beginPath();
  c.arc(0,0,r,start,end,end<start);
  for (let i=8;i>=0;i--) {
    const u=i/8, a=start+(end-start)*u, d=r-width*u;
    c.lineTo(d*Math.cos(a), d*Math.sin(a));
  }
  fill(c,color);
}

function dust(c,t) {
  c.globalAlpha *= .7*(1-t*t);
  for (const sign of [-1,1]) {
    c.save();
    c.scale(sign,1);
    c.translate(30+81*t,0);
    c.scale(.6+.5*t,.6+Math.sin(t*Math.PI)*.5);
    polygon(c,'#a25953',-81,1, -47,-5, -63,-18, -20,-9, -33,-30, 7,-19, 10,-27, 45,-15, 47,-7, 74,0);
    polygon(c,'#ffe3af',-78,0, -23,-4, -38,-14, -3,-8, -17,-19, 7,-12, 6,-21, 38,-11, 33,-6, 58,-2);
    polygon(c,white,9,-21,30,-16,42,-10,24,-14);
    star(c,'#ffdfaf',18+t*33,-29-20*t,5,4,.66);
    c.restore();
  }
}

function impact(c,e,t,reduced) {
  const shield=e.type==='block', special=e.move==='special';
  const [ink,mid,light] = shield ? palettes[1] : palettes[special ? e.id : 0];
  const size = reduced ? .58 : special ? 1.23 : e.move==='kick' ? .97 : .84;
  c.scale(size,size);
  c.globalAlpha *= unit((1-t)*2);
  if (shield) {
    c.scale(.56,1);
    const r = (e.perfect ? 106 : 83)*(reduced ? 1 : .67+.5*t);
    for (const side of [-1,1]) {
      crescent(c,ink,r,23,Math.PI+1.64*side,Math.PI);
      crescent(c,mid,r-2,18,Math.PI+1.59*side,Math.PI);
      crescent(c,e.perfect ? white : light,r-4,10,Math.PI+1.49*side,Math.PI);
    }
    c.scale(1/.56,1);
    c.translate(-r*.56,0);
  }
  if (!reduced) {
    const n = special?12:8;
    for (let i=0;i<n;i++) {
      const a=i*TAU/n+.18, d=12+(77+i%3*29)*t;
      const w=(1-t)*(i%2?6:10);
      c.save();
      c.rotate(a);
      polygon(c,i%2 ? light : mid,d,0, d+13,-w, d+33+w*4,0, d+12,w*.5);
      polygon(c,white,d+8,0, d+13,-w*.55, d+26+w*2,0);
      c.restore();
    }
  }
  const r = (shield?54:98)*(reduced ? 1 : (1-t)**1.6);
  star(c,ink,0,0,r,9,.34,.35);
  star(c,mid,0,0,r*.94,9,.3,.35);
  star(c,light,0,0,r*.85,7,.37,.2);
  star(c,white,0,0,r*.67,7,.31,.2);
}

function shot(c,s,clock) {
  const [ink,mid,light]=palettes[s.id];
  const r=s.r, t=clock*6;
  c.translate(s.x,s.y);
  c.scale(s.dir*r/50,r/50);
  // Flame, orbital and wave tails are visual only; the orb itself follows the hit radius.
  for (let i=0;i<5;i++) {
    const y = (i-2)*17;
    const end = -(i%2 ? 103 : 139) + Math.sin(t*3+i)*19;
    polygon(c,ink,7,y-14,end,y+8,2,y+14);
    polygon(c,mid,3,y-10,end+11,y+7,-2,y+12);
    polygon(c,light,-6,y-6,end+35,y+5,-9,y+5);
  }
  if (s.id===4) {
    // A foaming crest curled around a rolling blue wave.
    for (const [k,color] of [ink,mid,light,white].entries()) {
      crescent(c,color,54-k*4,42-k*8,2.65,-2.28);
    }
    c.rotate(t);
    crescent(c,light,30,16,-3,2.9);
    crescent(c,white,24,12,0,4.8);
  } else if (s.id===8) {
    polygon(c,ink,-53,30,-80,-12,-40,-7,-62,-75,-22,-54,-26,-91,20,-54,49,-13,52,21,33,47,-60,49);
    polygon(c,mid,-48,41,-66,-6,-31,9,-56,-62,-15,-36,-21,-73,15,-51,44,-6,44,19,28,44);
    polygon(c,light,-43,40,-15,15,-28,-29,9,-2,3,-40,32,-7,37,21,23,40);
    polygon(c,white,-15,37,5,23,14,1,25,25,20,35);
    for (let i=0;i<4;i++) {
      const u=(i*.25+t*.23)%1;
      star(c,light,-31-102*u,-30-Math.sin(Math.PI*u)*60,7*(1-u),4,.6,t);
    }
  } else if (s.id===7) {
    c.rotate(t);
    star(c,ink,0,0,63,5,.58);
    star(c,mid,0,0,56,5,.55);
    star(c,light,0,0,44,5,.57);
    star(c,white,0,0,32,5,.55);
    c.scale(1,.38);
    crescent(c,white,76,10,-2.5,2.85);
  } else {
    c.rotate(t);
    for (const [k,color] of [ink,mid,light,white].entries()) {
      star(c,color,0,0,56-k*10,9,.74+k*.05,k*.12);
    }
  }
}

function streaks(c,f,t) {
  const [ink,mid,light]=palettes[f.id];
  const h=f.height;
  c.translate(f.x,f.y);
  c.scale(f.dir,1);
  if (f.action==='kick' || f.action==='punch') {
    const u=(f.progress-.16)/.56;
    if (u<0 || u>1) return;
    c.globalAlpha *= .8*Math.sin(u*Math.PI);
    if (f.action==='kick') {
      c.translate(0,-h*.46);
      crescent(c,mid,h*.73,18,1.02-u,-.15-u*.78);
      crescent(c,white,h*.72,8,.74-u,-.15-u*.78);
    } else {
      c.translate(0,-h*.73);
      for (const y of [-26,17,25]) {
        polygon(c,y===17?mid:white,3,y+5,h*.54,y-4,h*.5,y+1);
      }
    }
    return;
  }
  if (f.action!=='special') return;
  const p=f.progress;
  c.translate(0,-h*.5);
  const envelope=unit((.83-p)*4);
  c.globalAlpha*=envelope;
  if (p < .25) {
    // Compress a ring of light into the fighter before launch.
    const radius=h*(.66-1.68*p);
    star(c,mid,0,0,radius*1.27,10,.37,t);
    star(c,light,0,0,radius,10,.35,t);
    crescent(c,white,radius,13,t,t+5.9);
  }
  if (p<.1 || p>.83) return;
  if (f.id===2) {
    // Sunburst behind the rising kick.
    star(c,ink,0,0,184,16,.43,t*2);
    star(c,mid,0,0,174,16,.42,t*2);
    star(c,light,0,0,156,16,.42,t*2);
  } else if (f.id===0 || f.id===5 || f.id===6) {
    for (let i=0;i<8;i++) {
      const y=(i-4)*30+7, d=115+(i%3)*30+90*((i*.38+2*t)%1);
      polygon(c,ink,40,y-14,-d,y-2,45,y+18);
      polygon(c,i%2 ? mid : light,30,y-10,-d+15,y-2,31,y+12);
      polygon(c,white,30,y-4,-d+37,y-2,25,y+6);
      if (f.id===0 && i%2) star(c,light,-d+31,y,22,5,.45,t*5);
    }
  }
}

function superMove(c,f,t) {
  const [ink,mid,light]=palettes[f.id];
  const p=f.progress;
  if (p<.13 || p>.78) return;
  c.translate(f.x,f.y-f.height*.53);
  c.scale(f.dir,1);
  c.globalAlpha*=unit((.78-p)*6)*unit((p-.13)*10);
  if (f.id===0) {
    for (let i=0;i<3;i++) {
      const a=t*15+i*TAU/3;
      const x=116+Math.cos(a)*49, y=-30+Math.sin(a)*75;
      star(c,ink,x,y,33,5,.49,a);
      star(c,light,x,y,29,5,.49,a);
      star(c,white,x,y,21,5,.49,a);
    }
  } else if (f.id===1) {
    c.translate(0,-34);
    for (const sign of [-1,1]) {
      const y=sign*(70+14*Math.cos(t*24));
      polygon(c,ink,-118,y, 44,y*.25, 29,y*.73, 209,-31, 61,y*.28, 74,y*.04);
      polygon(c,mid,-114,y, 48,y*.22, 37,y*.65, 205,-31, 57,y*.35, 69,y*.08);
      polygon(c,white,-95,y*.89, 52,y*.19, 44,y*.56, 194,-30, 52,y*.41, 61,y*.13);
    }
    star(c,light,166,-24,37,7,.31,t*4);
    star(c,white,166,-24,29,7,.31,t*4);
  } else if (f.id===2) {
    const a=.64-p*3.5;
    crescent(c,mid,220,53,a+2.28,a);
    crescent(c,light,217,31,a+2.04,a);
    crescent(c,white,215,14,a+2,a);
  } else if (f.id===6) {
    for (let i=0;i<3;i++) {
      const a=1.9*p-.48;
      crescent(c,mid,212-i*34,25,a-1.5,a);
      crescent(c,light,209-i*34,16,a-1.3,a);
      crescent(c,white,207-i*34,7,a-1.2,a);
    }
  } else if (f.id===5) {
    for (let i=0;i<3;i++) {
      const x=204-i*39;
      polygon(c,mid,x-82,-115,x,-29,x-99,65,x-28,-29);
      polygon(c,white,x-76,-106,x-5,-29,x-88,55,x-18,-29);
    }
  } else {
    // Flash at the actual launch point when a shot leaves the fighter.
    const launches=f.moves.special.shots;
    if (!launches) return;
    const [release,,height]=launches.reduce((a,b)=>Math.abs(a[0]-p)<Math.abs(b[0]-p)?a:b);
    c.globalAlpha*=unit(1-Math.abs(release-p)*7);
    const x=99, y=f.height*.53-height;
    star(c,light,x,y,41+11*Math.sin(44*t),6,.4,t*5);
    star(c,white,x,y,29,6,.37,t*5);
  }
}

export class Effects {
  constructor() {
    this.motion = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
    this.time = 0;
    this.power = 0;
    this.bursts = [];
  }

  get shake() { return this.motion?.matches ? 0 : this.power; }

  step(dt,events,match) {
    if (this.round!==match.round || this.match!==match) {
      this.round=match.round;
      this.match=match;
      this.bursts.length=0;
      this.power=0;
    }
    this.time+=dt;
    this.power=Math.max(0,this.power-46*dt);
    for (let i=this.bursts.length-1;i>=0;i--) {
      const b=this.bursts[i];
      if ((b.age+=dt)>=b.life) this.bursts.splice(i,1);
    }
    for (const e of events) {
      if (e.type==='hit' || e.type==='block') {
        const force=e.type==='block' ? 1 : e.move==='special' ? 7 : e.move==='kick' ? 4 : 3;
        this.power=Math.max(this.power,force);
        this.bursts.push({e,age:0,life:e.move==='special' ? .31 : .23});
      } else if (!this.motion?.matches && (e.type==='land' || e.type==='jump' ||
                 (e.type==='special' && match.fighters[e.side].moves.special.dash))) {
        this.bursts.push({e,age:0,life:.26});
      }
    }
    // Fixed limit on concurrent particle clusters, including simultaneous hit trades.
    if (this.bursts.length>12) this.bursts.splice(0,this.bursts.length-12);
  }

  behind(c,match) {
    if (this.motion?.matches) return;
    for (const f of match.fighters) {
      c.save();
      streaks(c,f,this.time);
      c.restore();
    }
    for (const {e,age,life} of this.bursts) {
      if (e.type==='hit' || e.type==='block') continue;
      c.save();
      c.translate(e.x,557);
      dust(c,age/life);
      c.restore();
    }
  }

  front(c,match) {
    const reduced=!!this.motion?.matches;
    if (!reduced) for (const f of match.fighters) {
      if (f.action!=='special') continue;
      c.save();
      superMove(c,f,this.time);
      c.restore();
    }
    for (const s of match.shots) {
      c.save();
      shot(c,s,reduced ? 0 : this.time);
      c.restore();
    }
    for (const {e,age,life} of this.bursts) {
      if (e.type!=='hit' && e.type!=='block') continue;
      c.save();
      c.translate(e.x,e.y);
      c.scale(e.dir,1);
      impact(c,e,age/life,reduced);
      c.restore();
    }
  }
}
