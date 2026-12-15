import { drawFinale } from './finale.js';
import { STATS } from './engine.js';
import { Effects } from './effects.js';
import { rects } from './frames.js';

const ink='#0a0a20', gold='#ffda25', white='#fffefa';
const colors=['#69eaff','#ff475c'];
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>x*x*(3-2*x);
const anchors=[.50,.50,.39,.32,.50,.49,.57,.50,.49,.46,.49,.46,.50,.42,.44,.39];

function poly(c,color,...points) {
  c.beginPath();
  for (let i=0;i<points.length;i+=2) c.lineTo(points[i],points[i+1]);
  c.closePath();
  c.fillStyle=color;
  c.fill();
}
function plate(c,color,x,y,w,h,slant=9) {
  poly(c,color,x+slant,y,x+w+slant,y,x+w,y+h,x,y+h);
}
function text(c,label,x,y,size,color=white,stroke=0,align='center',width=1000,skew=-.14) {
  c.save();
  c.translate(x,y);
  c.transform(1,0,skew,1,0,0);
  c.font='700 '+size+'px Dash,Impact,sans-serif';
  c.textBaseline='middle';
  c.textAlign=align;
  if(stroke) {
    c.lineJoin='round';
    c.lineWidth=stroke;
    c.strokeStyle=ink;
    c.strokeText(label,0,0,width);
  }
  c.fillStyle=color;
  c.fillText(label,0,0,width);
  c.restore();
}
function diamond(c,color,x,y,r) {
  poly(c,color,x,y-r,x+r,y,x,y+r,x-r,y);
}

// Discrete illustrated keyframes. The attack pose spans the active contact window
// in engine.js, with a separate wind-up and return to the correct air/ground pose.
function frame(f) {
  const p=f.progress;
  switch(f.action) {
    case 'walk': {
      if (Math.abs(f.vx)<150) return 1;
      const step=Math.floor(f.walk*4)%4;
      return 8+(f.vx*f.dir<0 ? 3-step : step);
    }
    case 'jump': return p<.12 || p>.89 ? 14 : 5;
    case 'guard': return 4;
    case 'hurt': return p<.78 ? 6 : f.air ? 5 : 12;
    case 'win': return f.air ? 5 : p<.31 ? 0 : 7;
    case 'lose': return p<.59 ? 6 : 12;
    case 'punch':
    case 'kick':
    case 'special': {
      const special=f.action==='special';
      const kick=special ? STATS[f.id].pose==='kick' : f.action==='kick';
      const windup=kick ? 14 : 13;
      const rest=f.air ? 5 : 0;
      if(p<.12) return f.air ? 5 : 12;
      if(p<.235) return windup;
      if(p>.84) return rest;
      if(p>.67) return windup;
      if (special && f.moves.special.shots && !kick) return 15;
      if (special && f.id===0 && ((p>.34 && p<.39)||(p>.46 && p<.5))) return 13;
      return kick ? 3 : 2;
    }
    default:return 0;
  }
}

function shadow(c,f,mirror) {
  const factor=1-clamp((557-f.y)/300)*.5;
  const r=f.height*.44*factor;
  c.save();
  c.translate(f.x,557);
  c.scale(r,17*factor);
  c.beginPath();
  c.arc(0,0,1,0,2*Math.PI);
  c.fillStyle='rgba(9,5,31,'+(.55*factor)+')';
  c.fill();
  if (mirror) {
    c.fillStyle=colors[f.side];
    c.fillRect(-.75,.9,1.5,.3);
  }
  c.restore();
}

function sprite(c,f,image,clock,reduced) {
  const idx=frame(f), r=rects[f.id][idx];
  const scale=f.height/rects[f.id][0][3];
  const w=r[2]*scale, h=r[3]*scale;
  let dx=0,dy=0;
  if (!reduced) {
    if (f.action==='idle') dx=2.8*Math.sin(clock*5.2+f.side);
    if (f.action==='walk') dy=-5*Math.sin(f.walk*2*Math.PI)**2;
    if (f.action==='hurt') dx=-10*Math.sin(f.progress*Math.PI);
    if (f.action==='win' && !f.air) dy=-23*Math.sin(Math.PI*clamp((f.progress-.3)*1.52));
    if (f.move) dx=8*Math.sin(Math.PI*clamp(f.progress*1.33));
  }
  c.save();
  c.translate(Math.round(f.x+dx*f.dir),Math.round(f.y+dy));
  c.scale(f.dir,1);
  // Angle airborne attacks toward a grounded rival, pivoting on the hips.
  if (f.air && f.move && f.action!=='special') {
    const angle=.48*Math.sin(Math.PI*clamp(f.progress*1.17));
    c.translate(0,-h*.5);
    c.rotate(angle);
    c.translate(0,h*.5);
  }
  c.drawImage(image,...r,Math.round(-w*anchors[idx]),-Math.round(h),Math.round(w),Math.round(h));
  c.restore();
}

// Draw both panels from the outer edge in. The words stay unmirrored.
function panel(c,faces,f,state,match,name,tag,es) {
  const side=f.side, color=colors[side], ready=f.energy>=100;
  const wins=match.wins[side], streak=match.streaks?.[side]??0;
  const cpu=tag==='CPU';
  c.save();
  if(side) { c.translate(1200,0); c.scale(-1,1); }
  poly(c,ink,20,17,526,17,560,55,524,120,20,120);
  poly(c,'#24243f',30,20,523,20,546,49,30,49);
  plate(c,color,112,18,63,32);
  const needed=match.winsNeeded??2;
  for(let i=0;i<needed;i++) {
    const x=501-31*(needed-1-i);
    diamond(c,ink,x,34,15);
    diamond(c,wins>i?gold:'#7e7e9e',x,34,11);
    diamond(c,wins>i?white:'#27253c',x,34,wins>i?4:7);
  }

  // The tinted strip marks recently lost health. A white top edge brightens the current value.
  plate(c,'#e5e5f9',80,53,447,34,21);
  plate(c,'#29273e',80,56,445,28,17);
  const max=f.maxHp||100;
  const hp=415*clamp(f.hp/max), lag=415*clamp(state.trail/max);
  if (lag>0) plate(c,'#ff8348',108,56,lag,28,17);
  if (hp>0) {
    plate(c,f.hp<=max*.2?'#ffb126':color,108,56,hp,28,17);
    plate(c,'#ffffff67',121,56,hp,6,4);
    plate(c,'#33194433',108,78,hp,6,4);
  }
  for(let x=149.5;x<516;x+=41.5) plate(c,'#13153160',x,56,2,28,17);

  // A correct answer fills one of two segments. With both lit the next hit
  // becomes a special. The running streak continues past each special.
  if (!cpu) {
    for (let i=0;i<2;i++) {
      const active=f.energy>=(i+1)*50;
      plate(c,active ? (ready?gold:color) : '#444365',145+i*57,96,51,16,7);
    }
    poly(c,gold,126,92,143,92,132,102,140,102,118,116,125,105,118,105);
    plate(c,ready?gold:'#2c2a4b',375,91,146,26,13);
  } else {
    plate(c,'#421c38',116,91,404,26,13);
  }

  c.fillStyle=ink;
  c.fillRect(15,12,99,108);
  c.fillStyle=color;
  c.fillRect(19,16,91,100);
  const d=faces.width/4;
  c.drawImage(faces,d*(f.id%4)+25,d*Math.floor(f.id/4)+4,d-50,d-8,23,20,83,92);
  c.restore();
  text(c,tag,side?1052:148,33,23,ink,0,'center',55);
  const boss=cpu && (match.quest===3 || match.quest===7);
  text(c,name.toUpperCase(),side?1012:188,32,33,white,3,side?'right':'left',boss?192:254);
  if (boss) text(c,es?'JEFE':'BOSS',780,33,24,gold,3,'center',68);
  if (cpu) {
    text(c,es?'CONTRAATACA SI FALLAS':'COUNTERS WRONG ANSWERS',875,103,23,white,0,'center',374);
    return;
  }
  const check=side?837:274;
  poly(c,'#80ffca',check,104,check+4,100,check+9,105,check+20,93,
    check+24,97,check+9,113);
  text(c,(match.correct?.[side]??0)+'/'+(match.total?.[side]??0),side?903:336,103,24,white,0,'center',68);
  text(c,(es?'RACHA ':'STREAK ')+streak,side?745:455,103,23,ready?ink:streak?gold:white,0,'center',128);
}

function roundLabel(m,es) {
  return m.quest!=null ? (es?'FASE ':'STAGE ')+(m.quest+1) : (es?'RONDA ':'ROUND ')+m.round;
}

function roundBadge(c,m,es) {
  poly(c,ink,551,60,649,60,669,98,657,120,543,120,531,98);
  poly(c,gold,558,66,642,66,662,100,654,114,546,114,538,100);
  text(c,roundLabel(m,es),600,90,27,ink,0,'center',102,-.08);
}

// A brief close-up uses the same portrait as the roster. Mirror the artwork
// for player two while keeping the words readable in both directions.
function signature(c,faces,f,state,es,reduced) {
  const t=1-state.call, side=f.side;
  const accent=state.boost==='shield'?'#61f5ff':state.boost==='power'?gold:colors[side];
  const sub=state.boost==='shield' ? (es?'ESCUDO':'SHIELD') :
    state.boost==='power' ? (es?'PODER':'POWER') : (es?'ESPECIAL':'SPECIAL');
  const move=STATS[f.id][es?'specialEs':'special'];
  const offset=reduced?0:116*(1-smooth(clamp(t*9)))+42*smooth(clamp((t-.83)*6));
  c.save();
  c.globalAlpha*=clamp(state.call*6);
  c.translate(side?1200+offset:-offset,130);
  if(side) c.scale(-1,1);
  poly(c,ink,0,4,578,0,538,24,561,22,509,63,546,59,446,98,0,104);
  poly(c,accent,0,11,556,5,482,17,205,21,167,87,510,66,460,87,0,98);
  poly(c,ink,0,13,512,9,533,24,483,80,0,94);
  for (let i=0;i<6;i++) {
    const x=195+19*i;
    poly(c,accent,x,19,x+14,19,x+2,36,x-12,36);
  }
  c.save();
  c.beginPath();
  c.moveTo(0,13); c.lineTo(191,10); c.lineTo(146,90); c.lineTo(0,95);
  c.closePath();
  c.clip();
  const d=faces.width/4;
  const zoom=reduced?0:12*t;
  c.drawImage(faces,d*(f.id%4)+d*.08,d*Math.floor(f.id/4)+d*.07,d*.84,d*.40,
    -zoom,8-zoom*.5,193+zoom*2,90+zoom);
  c.restore();
  poly(c,accent,191,10,201,10,150,90,140,90);
  if (side) c.scale(-1,1);
  const sign=side?-1:1;
  text(c,sub,sign*397,26,22,accent,3,'center',178);
  text(c,move.toUpperCase(),sign*330,56,39,white,4,'center',306);
  c.restore();
}

// A painted edge behind the call-out keeps it legible on every stage.
function banner(c,title,small,y,accent,t,reduced) {
  c.save();
  c.translate(600,y);
  c.rotate(-.04);
  const scale=reduced ? 1 : .82+.18*smooth(clamp(t*8));
  c.scale(scale,scale);
  const w=Math.min(430,Math.max(215,title.length*21+48));
  poly(c,accent,-w-32,19,-w+50,-44,w+20,-43,w-20,-16,w+42,-26,w-66,47,-w,52,-w+30,20);
  poly(c,ink,-w-60,30,-w+24,-15,-w-2,-22,-w+55,-42,w+44,-48,w-2,-20,w+13,-16,w-62,29,w-5,21,w-44,42,-w-20,46,-w+33,20);
  text(c,title,0,-5,78,white,8,'center',2*w-60,-.19);
  if(small) {
    const sub=Math.max(148,Math.min(348,small.length*16+46));
    plate(c,accent,-sub/2-6,41,sub,40,13);
    text(c,small.toUpperCase(),0,59,29,ink,0,'center',sub-25);
  }
  c.restore();
}

export class Renderer {
  constructor(canvas,{images,es,names,stage,dual}) {
    this.c=canvas.getContext('2d');
    this.images=images;
    this.es=es;
    this.names=names;
    this.stage=stage;
    this.dual=dual;
    this.fx=new Effects();
    this.elapsed=0;
  }

  finale(match, side, style, time) {
    const {c,images,es,names,fx} = this;
    drawFinale(c,{match,side,style,time,images,es,names,sprite,shadow,reduced:!!fx.motion?.matches});
  }

  draw(dt,m,events=[]) {
    const {c,es,images,fx}=this;
    const reduced=!!fx.motion?.matches;
    if(this.match!==m || this.round!==m.round) {
      this.match=m;
      this.round=m.round;
      this.status=m.fighters.map(f=>({hp:f.hp,trail:f.hp,hold:0,call:0,perfect:0}));
      this.nextIdle=0;
    }
    this.elapsed+=dt;
    // A question may stay open indefinitely. Paint a low-cost idle loop only
    // while the camera, fighters, particles and trailing health bars are settled.
    const quiet=m.asking && m.phase==='fight' && !events.length && !m.shots.length &&
      !fx.bursts.length && !fx.shake && m.fighters.every(f=>{
        const s=this.status[f.side];
        return f.action==='idle' && s.trail===f.hp && s.call<=0 && s.perfect<=0;
      });
    if (quiet && dt>0 && this.elapsed<this.nextIdle && this.reduced===reduced &&
        this.shield===m.shield && this.aura===m.aura &&
        c.canvas.width===this.width && c.canvas.height===this.height) return;
    this.nextIdle=quiet ? (reduced?Infinity:this.elapsed+.1) : 0;
    this.reduced=reduced;
    this.width=c.canvas.width;
    this.height=c.canvas.height;
    this.aura=m.aura;
    this.shield=m.shield;
    // Projectiles already carry the exact contact point. For melee impacts move
    // the sparks from the collision center to the illustrated glove or shoe.
    fx.step(dt,events.map(e=>{
      if (e.type!=='hit' && e.type!=='block') return e;
      const striker=m.fighters[e.side], rival=m.fighters[1-e.side];
      if (e.move==='special' && striker.moves.special.shots) return e;
      const height=striker.air ? .48 : striker.id===0 ? .69 : .77;
      const y=Math.max(rival.y-rival.height+24,Math.min(rival.y-18,striker.y-striker.height*height));
      const kick=e.move==='kick' || (e.move==='special' && STATS[striker.id].pose==='kick');
      const pose=kick ? 3 : 2, sheet=rects[striker.id];
      const reach=sheet[pose][2]*(1-anchors[pose])*striker.height/sheet[0][3];
      const projected=striker.x+reach*e.dir;
      const x=Math.max(rival.x-rival.radius*.72,Math.min(rival.x+rival.radius*.72,projected));
      return {...e,x:e.type==='block'?rival.x:x,y};
    }),m);
    for (const e of events) {
      if (e.type==='special') {
        this.status[e.side].call=1;
        this.status[e.side].boost=m.feedback?.boost;
      }
      if (e.type==='block' && e.perfect) this.status[1-e.side].perfect=.74;
    }
    for(const f of m.fighters) {
      const s=this.status[f.side];
      if (s.hp>f.hp) s.hold=.23;
      s.hp=f.hp;
      s.hold-=dt;
      if(s.hold<=0) s.trail=Math.max(s.hp,s.trail-dt*.76*(f.maxHp||100));
      s.call-=dt;
      s.perfect-=dt;
    }
    c.save();
    c.setTransform(c.canvas.width/1200,0,0,c.canvas.height/675,0,0);
    c.save();
    const k=fx.shake, t=this.elapsed;
    if(k>0) c.translate(Math.sin(149*t)*k,Math.cos(114*t)*k*.58);
    // Pull back during high jumps to keep the fighters clear of the health bars.
    const high=smooth(clamp((506-Math.min(m.fighters[0].y,m.fighters[1].y))/213));
    const margin=8+(reduced ? 0 : 30*(1-high));
    c.drawImage(images.bg,-margin,-margin*.56,1200+margin*2,675+margin*1.12);
    if (!reduced) {
      for (let i=0;i<25;i++) {
        const x=(i*313+t*(17+i%4*5))%1200;
        const y=515-((t*27+i*109)%410);
        c.globalAlpha=.34+.23*Math.sin(t*2+i);
        c.fillStyle=i%3 ? '#fffbb8' : gold;
        c.fillRect(x,y,i%3+2,i%3+2);
      }
      c.globalAlpha=1;
    }
    if(!reduced && high>0) {
      c.translate(600,557+23*high);
      c.scale(1-.145*high,1-.145*high);
      c.translate(-600,-557);
    }
    const [a,b]=m.fighters;
    shadow(c,a,a.id===b.id);
    shadow(c,b,a.id===b.id);
    fx.behind(c,m);
    const top=a.move && !b.move || a.air && !b.air || a.action==='win' ? a : b;
    const back=top===a?b:a;
    sprite(c,back,images[back.id],t,reduced);
    sprite(c,top,images[top.id],t,reduced);
    fx.front(c,m);
    c.restore();

    for (const f of m.fighters) {
      const side=f.side, s=this.status[side], p=es?'J':'P';
      panel(c,images.faces,f,s,m,this.names[f.id],side ? (this.dual?p+'2':'CPU') : p+'1',es);
      if (m.phase!=='fight') continue;
      const x=side?1172:28, align=side?'right':'left';
      if (s.call>0) signature(c,images.faces,f,s,es,reduced);
      if (f.combo>1 || s.perfect>0) {
        const label=s.perfect>0 ? (es?'¡BLOQUEADO!':'BLOCKED!') : f.combo+(es?' GOLPES':' HITS');
        text(c,label,x,s.call>0?260:155,42,gold,8,align,320);
      }
    }
    roundBadge(c,m,es);
    if (m.phase==='intro') {
      const start=m.phaseTime>=1.36;
      banner(c,start ? (es?'¡RESUELVE!':'SOLVE!') : roundLabel(m,es),
        start?'':this.stage,197,start?'#ff475c':gold,m.phaseTime-(start?1.36:0),reduced);
    } else if (m.phase==='round' || m.phase==='end') {
      const draw=m.winner<0;
      const winner=draw?'':this.names[m.fighters[m.winner].id].toUpperCase();
      const title=draw ? (es?'EMPATE':'DRAW') : es ? '¡GANA '+winner+'!' : winner+' WINS!';
      const final=m.wins.includes(m.winsNeeded??2);
      const info=final ? (es?'VICTORIA':'VICTORY') : roundLabel(m,es);
      banner(c,title,info+'   '+m.wins[0]+' – '+m.wins[1],191,gold,m.phase==='end'?2:m.phaseTime,reduced);
    }
    c.restore();
  }
}
