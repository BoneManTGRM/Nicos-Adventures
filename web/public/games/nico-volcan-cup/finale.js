import { styleName } from './combos.js';
import { signatureFor } from './signatures.js';

// One deterministic timeline on either screen. The power strikes the arena
// crest between the players. Neither player's physics or score is changed.
import { PI, TAU, ink, gold, snow, progress, smooth, out, poly, glow, oval, star, spark } from './sig-art.js';
const rainbow=['#ff336c','#ff8840','#ffe548','#51f899','#20eaf9','#6774ff','#dc6afe'];
const palettes=[
  ['#0f0c3d','#1749be','#49edff','#ffe046'],
  ['#15073f','#015fbc','#4affee','#ff70b3'],
  ['#200930','#9e1750','#ff5933','#ffec58']
];
function lettering(c,title,x,y,size,width,color) {
  c.save();
  c.translate(x,y);
  c.transform(1,0,-.16,1,0,0);
  c.font='700 '+size+'px Dash, Impact, sans-serif';
  c.textAlign='center'; c.textBaseline='middle';
  c.lineWidth=size*.14; c.lineJoin='round'; c.strokeStyle=ink;
  if(color!==ink)c.strokeText(title,0,0,width);
  c.fillStyle=color; c.fillText(title,0,0,width);
  c.restore();
}

// A short diagonal splash uses the same fighter portrait as the roster.
function intro(c,t,face,id,side,name,title,p) {
  const slide=smooth(progress(t,.53,.29));
  c.save();
  c.translate((side?-1:1)*slide*1240,0);
  c.translate(600,132);
  c.rotate(side ? .05 : -.05);
  if(side)c.scale(-1,1);
  poly(c,p[2],-640,-105,640,-94,500,-44,632,-60,533,46,650,51,-640,93);
  poly(c,ink,-640,-94,585,-80,514,6,593,-20,520,32,-640,86);
  c.save();
  c.beginPath(); c.moveTo(-640,-85); c.lineTo(-190,-82);
  c.lineTo(-300,67); c.lineTo(-640,77); c.clip();
  const d=face.width/4, zoom=t*25;
  c.drawImage(face,d*(id%4)+.06*d,d*Math.floor(id/4)+.107*d,d*.88,d*.40,
    -623-zoom,-88-zoom*.5,447+zoom*2,193+zoom);
  c.restore();
  poly(c,gold,-190,-84,-167,-84,-282,70,-301,70);
  if(side)c.scale(-1,1);
  const dir=side?-1:1;
  lettering(c,name.toUpperCase(),dir*128,-52,40,386,p[2]);
  lettering(c,title,dir*122,5,79,692,snow);
  c.restore();
}

function rays(c,x,y,t,color) {
  c.save(); c.translate(x,y); c.rotate(t*.16);
  for(let i=0;i<28;i++) {
    c.rotate(TAU/28);
    poly(c,color,14,0,905,-48,905,10);
    poly(c,color,150,-5,890,22,890,33);
  }
  c.restore();
}

// A rising comet and its two satellites converge just above the platform.
function rush(c,t) {
  for(let i=2;i>=0;i--) {
    const u=progress(t,.62+.15*i,1.08-.15*i);
    if(!u)continue;
    const d=1-u, x=650-[554,620,-405][i]*d;
    const y=306+[242,-326,-318][i]*d-4*u*(1-u)*(i?45:160);
    const size=i?61:134,angle=(i===2?-1:1)*(.65-u*.58);
    c.save(); c.translate(x,y);
    c.rotate([-1.02,.32,2.82][i]+[1.52,.4,-.4][i]*u);
    c.scale(size/100,size/100);
    poly(c,'#7131dc',38,-55,-510,-12,-428,7,-605,45,-122,81,-145,102,24,80);
    poly(c,'#17dafa',18,-49,-650,-20,-286,-8,-573,25,25,74);
    poly(c,snow,2,-15,-525,16,-81,25,-367,38,20,45);
    for(let k=1;k<=12;k++) {
      const v=(k*.381+t*.9)%1;
      star(c,-460*v,(k%2?1:-1)*(60+(k%6)*17),22*(1-v),k%2?gold:snow,k+v);
    }
    glow(c,0,0,171,'#ffdd40');
    star(c,0,0,114,snow,angle);
    star(c,0,0,102,'#f97215',angle);
    star(c,0,-6,90,gold,angle);
    star(c,0,-6,62,'#fffeb0',angle);
    spark(c,17,-23,29);
    c.restore();
  }
}

// Sweep a seven-stripe arc past the player and fold it into a curling breaker.
function wave(c,t) {
  const u=out(progress(t,.56,1.14));
  c.save();
  c.translate(-870*(1-u),50*(1-u));
  const sea=c.createLinearGradient(300,250,500,619);
  sea.addColorStop(0,'#00bced'); sea.addColorStop(.5,'#1e5dc1'); sea.addColorStop(1,'#0a0a62');
  c.fillStyle=sea;
  c.beginPath(); c.moveTo(-90,530);
  c.bezierCurveTo(305,462,281,88,615,86);
  c.bezierCurveTo(895,87,860,340,754,386);
  c.bezierCurveTo(777,202,530,270,610,414);
  c.quadraticCurveTo(637,506,984,530); c.lineTo(-90,590); c.fill();
  c.lineCap='round';
  for(let i=0;i<7;i++) {
    c.beginPath();
    c.moveTo(120+i*50,528);
    c.quadraticCurveTo(578,584-i*32,557+5*i,326-4*i);
    c.strokeStyle=i%2?'#0da7dd':'#00e3ef'; c.lineWidth=3+i; c.stroke();
  }
  for(let i=-1;i<=7;i++) {
    const r=i*16;
    c.beginPath(); c.moveTo(-100,459+r);
    c.bezierCurveTo(288,421+r,328,71+r,610,74+r);
    c.bezierCurveTo(900-r,77+r,858-r*.42,345,727-r*.2,363-r*.49);
    c.lineWidth=i<0?41:22;
    c.strokeStyle=rainbow[i]||'#acffff'; c.stroke();
  }
  for(let k=0;k<26;k++) {
    const a=(k/26)*2.29-1.25, r=204+12*Math.sin(k*12+t*7);
    const x=598+r*Math.cos(a), y=234+156*Math.sin(a);
    const d=25+11*Math.cos(k*7+t*7);
    oval(c,x,y,d,d,'#77efff');
    oval(c,x+4,y-8,d*.8,d*.8,snow);
  }
  for(let i=1;i<50;i++) {
    const v=(i*.381+t*1.37)%1, x=80+(i*89)%677+v*118;
    const y=570-x*.48-140*Math.sin(i*.4)-210*4*v*(1-v);
    const r=5+i%8;
    oval(c,x,y,r,r,'#6eeffc');
    oval(c,x+1,y-r*.37,r*.62,r*.59,snow);
  }
  c.restore();
}

function eruption(c,t) {
  const u=out(progress(t,.55,.7)),height=smooth(progress(t,.96,.62));
  c.save();
  c.translate(0,(1-u)*350);
  poly(c,'#412451',112,540,391,420,527,256,684,256,760,358,1045,540);
  poly(c,'#76366c',132,540,415,412,534,258,466,444,549,366,475,540);
  poly(c,'#250f46',492,540,618,319,612,462,732,384,845,540);
  poly(c,'#fb4424',223,506,450,413,526,253,692,253,738,368,883,459,
    767,414,778,446,669,353,657,294,599,390,567,397,488,557,532,362,482,424);
  poly(c,'#ffe043',314,475,474,413,533,257,684,257,739,378,698,352,659,275,
    593,383,560,394,516,475,546,355,578,334,556,285,489,419);
  oval(c,607,252,95,18,snow);
  for(let k=0;k<15;k++) {
    const x=512+k*13, y=248-(133+67*Math.sin(17*k+t*8))*height;
    poly(c,'#ff5f22',x,254,x+21,254,x+(k-7)*20,y);
    poly(c,'#fff048',x+3,254,x+18,254,x+(k-7)*16,y+27);
  }
  glow(c,610,251,200,'#ffb127');
  if(!height){c.restore();return;}
  for(let i=0;i<52;i++) {
    const a=(i*.618+t*.98)%1, v=height*a;
    const x=605+Math.sin(i*53)*530*v, y=248-(780+320*Math.sin(i*11))*v+1060*v*v;
    const r=3+i%8;
    poly(c,'#ff7c18',x-r,y,x+r,y,x-52*v*Math.sin(i*53),y+68*(1-v*2));
    oval(c,x,y,r,r,i%2?gold:snow);
  }
  c.restore();
}

function confetti(c,t) {
  for(let i=0;i<119;i++) {
    const age=t-1.7-(i%5)*.14;
    if(age<0)continue;
    const x=625+470*Math.sin(i*39)*age+43*Math.sin(age*5+i);
    const y=301-(280+453*((i*53)%119)/119)*age+300*age*age;
    if(y>680||y<-28)continue;
    const color=rainbow[i%7];
    if(i%6===0)star(c,x,y,10+i%8,gold,age+i);
    else {
      c.save(); c.translate(x,y); c.rotate(i+age*4);
      c.fillStyle=color;
      c.fillRect(-4,-9,8*Math.sin(i+age*7),18); c.restore();
    }
  }
}

// Vector trophy with tapered handles, polished metal and an enamel star.
function cup(c,t,signature) {
  const scale=out(progress(t,2.03,.48))+.12*Math.sin(PI*progress(t,2.17,.4));
  if(!scale)return;
  c.save(); c.translate(600,376-8*Math.sin((t-2.5)*4)); c.scale(scale,scale);
  glow(c,0,0,267,'#ff9b14');
  const metal=c.createLinearGradient(-133,0,133,0);
  ['#ff7a00','#ffdc2e','#fffcb4','#ffc00f','#fa7f02','#fff673'].forEach((x,i)=>metal.addColorStop(i/5,x));
  for(const dir of [1,-1]) {
    c.save(); c.scale(dir,1); c.beginPath(); c.moveTo(91,-109);
    c.bezierCurveTo(207,-161,210,10,65,6);
    c.lineWidth=45; c.strokeStyle=ink; c.stroke();
    c.lineWidth=27; c.strokeStyle=gold; c.stroke();
    c.lineWidth=11; c.strokeStyle='#ff931b'; c.stroke(); c.restore();
  }
  poly(c,ink,-125,-143,125,-143,113,-37,77,22,31,45,34,84,85,101,99,152,-99,152,-85,101,-34,84,-31,45,-77,22,-113,-37);
  poly(c,metal,-117,-133,117,-133,104,-41,73,13,18,39,25,89,79,108,-79,108,-25,89,-18,39,-73,13,-104,-41);
  poly(c,metal,-72,116,72,116,81,139,-81,139);
  poly(c,'#ff9214',-121,-144,121,-144,121,-119,-121,-119);
  poly(c,'#fff5b5',-121,-144,121,-144,121,-135,-121,-135);
  if(signature) {
    // Inlay the winning power in the trophy.
    oval(c,0,-49,65,65,'#bb4c0d');
    oval(c,0,-49,59,59,signature.palette[2]);
    oval(c,0,-49,55,55,signature.palette[0]);
    c.save(); c.clip();
    c.translate(0,-49); c.scale(.18,.18); c.translate(-615,-266);
    signature.paint(c,.83);
    c.restore();
  } else {
    star(c,0,-45,68,'#ac370c'); star(c,0,-45,57,'#fb5d10'); star(c,0,-48,45,snow);
  }
  spark(c,89,-120,36+7*Math.sin(t*6)); spark(c,-99,-41,22); spark(c,-67,114,18);
  c.restore();
}

function award(c,t,title,name,p,es) {
  c.save();
  c.translate(600,116-177*(1-out(progress(t,2.18,.39))));
  c.rotate(-.044);
  const w=Math.min(390,72+title.length*22);
  poly(c,p[2],-w-120,-14,-w-37,-35,-w-56,-61,w+13,-54,w,-33,w+113,-44,w-24,60,-w-132,36,-w+4,14);
  poly(c,ink,-w-86,-10,-w,-24,-w-40,-54,w+40,-51,w-24,-17,w+73,-20,w-44,51,-w-55,46,-w+4,6);
  lettering(c,title,0,-6,83,w*2,snow);
  c.restore();
  c.save(); c.translate(600,603+180*(1-out(progress(t,2.27,.46))));
  poly(c,ink,-365,28,-279,-46,344,-50,282,18,331,7,270,49,-348,42,-296,18);
  poly(c,gold,-319,5,-277,-34,308,-38,264,10,282,7,254,35,-298,33,-252,2);
  star(c,-241,-1,18,ink); star(c,240,-1,18,ink);
  lettering(c,es?'¡GANA '+name+'!':name+' WINS!',0,-4,53,425,ink);
  c.restore();
}

export function drawFinale(c,{time,style,side,match,images,es,names,reduced,sprite,shadow}) {
  const signature=signatureFor(style), p=signature?.palette ?? palettes[style];
  const title=styleName(style,(en,mx)=>es?mx:en).toUpperCase();
  // Lengthen the action by 1.1 seconds for three distinct beats. The
  // portrait, impact and award still run at their original speed.
  const u=progress(time,.6,2.2);
  const t=reduced ? 3.07 : signature ? time-1.1*u : time;
  const burst=progress(t,1.7,.76), reveal=progress(t,2.05,.66);
  const dash=progress(t,.57,.83), charge=1-smooth(progress(t,.35,.51));
  const leap=progress(t,1.49,.65);
  const dim=1-smooth(reveal)*.57;
  const dx=signature?.dash ?? [173,135,89][style];
  const height=signature?.jump ?? [77,139,42][style];
  const hero={...match.fighters[side],x:231+dx*out(dash)-(dx-14)*smooth(leap),
    y:557-height*4*dash*(1-dash),dir:1,air:false,move:null};
  const partner={...match.fighters[1-side],x:964,y:557,dir:-1,air:false,move:null};
  hero.height*=1.14-.15*charge; partner.height*=1.04;
  hero.action=t<.16?'idle':t<.56?'guard':t<.81?'walk':t<1.40?'special':t<1.49?'guard':t<2.14?'jump':'win';
  hero.vx=517; hero.walk=(t-.56)*4;
  hero.progress=hero.action==='special' ? .16+.55*progress(t,.81,.59) : hero.action==='win' ? 1 : .5;
  if(signature && !reduced && u>0 && u<.81){
    const beat=u<.21?0:u<.43?1:2;
    hero.action=signature.moves[beat];
    hero.progress=progress(u,[0,.21,.43][beat],[.21,.22,.38][beat]);
    hero.x+=Math.sin(PI*hero.progress)*(beat===2?28:15);
  }
  if(hero.action==='jump'){
    hero.y-=120*4*leap*(1-leap);
  }
  partner.action=t<.93?'idle':t<1.96?'guard':'win';
  partner.progress=1;
  c.save(); c.setTransform(c.canvas.width/1200,0,0,c.canvas.height/675,0,0);
  c.save();
  if(side){c.translate(1200,0);c.scale(-1,1);}
  const zoom=.104*charge+.084*Math.sin(PI*burst);
  c.translate(-zoom*501,-zoom*331); c.scale(1+zoom,1+zoom);
  c.drawImage(images.bg,0,0,1200,675);
  c.fillStyle=p[0]; c.globalAlpha=.79*dim; c.fillRect(0,0,1200,675); c.globalAlpha=1;
  glow(c,600,305,545,p[1]);
  rays(c,612,337,t,p[2]+'30');
  if(signature && reduced) {
    // The accessible version is a still of the actual signature, with
    // the localized victory banners and no dash, flash or camera movement.
    c.save(); c.translate(60,88); c.scale(.9,.9);
    signature.paint(c,.84);
    c.restore();
  }
  if(t<2.4){
    c.save(); c.globalAlpha=1-smooth(progress(t,1.76,.55));
    if (signature) {
      if(u>0)signature.paint(c,u);
    } else if(t>.55) [rush,wave,eruption][style](c,t);
    c.restore();
    if(t<1) {
      const size=out(progress(t,0,.62))*(1-progress(t,.59,.41));
      glow(c,hero.x+119,hero.y-151,192*size,p[2]);
      for(let i=0;i<15;i++) {
        const a=i*TAU/15+t*3, r=size*176;
        spark(c,hero.x+60+r*Math.cos(a),hero.y-142+r*Math.sin(a),size*(6+i%5*3),i%2?snow:p[2]);
      }
    }
    // A pair of rings expands from the hero's charge into a ray of light.
    for(let i=0;i<2;i++) {
      const v=progress(t,.69+.2*i,.73);
      if(!v||v===1)continue;
      const x=305+v*292, y=435-132*out(v);
      c.globalAlpha=Math.sin(v*PI);
      c.beginPath();
      c.ellipse(x,y,48*v,57+v*192,.46,0,TAU);
      c.lineWidth=15*(1-v); c.strokeStyle=snow; c.stroke();
      c.globalAlpha=1;
    }
    if(burst) {
      const r=out(burst)*513;
      c.globalAlpha=1-burst;
      glow(c,641,327,r,p[3]);
      for(let i=0;i<17;i++) {
        const a=i*TAU/17,d=r*(i%2 ? .68 : 1);
        poly(c,i%2?snow:p[3],609,286,641+d*Math.cos(a),327+d*Math.sin(a),669,362);
      }
      c.globalAlpha=1;
    }
  }
  if(t>.56 && t<1.33){
    c.save();
    const fade=Math.sin(PI*progress(t,.56,.77));
    for(let i=3;i>=1;i--) {
      c.globalAlpha=.48*fade*(1-i/4);
      sprite(c,{...hero,x:hero.x-i*60,y:hero.y+i*17},images[hero.id],t,reduced);
    }
    c.restore();
  }
  for(const f of [partner,hero]) {
    shadow(c,f,false); sprite(c,f,images[f.id],t,reduced);
  }
  if(!signature && t>1 && t<1.69) {
    const v=progress(t,1,.69), r=out(v);
    const x=hero.x+154+r*128, y=hero.y-.59*hero.height-64*r;
    c.globalAlpha=Math.sin(v*PI);
    glow(c,x,y,110,p[2]); spark(c,x,y,39);
    for(let i=0;i<5;i++) {
      const a=i*1.7;
      spark(c,x+72*Math.cos(a),y+78*Math.sin(a),15);
    }
    c.globalAlpha=1;
  }
  if(t>1.7 && !(signature && reduced)) {
    confetti(c,t);
    cup(c,t,signature);
  }
  c.restore();
  const name=names[hero.id].toUpperCase();
  if(t<.82)intro(c,t,images.faces,hero.id,side,name,title,p);
  if(t>2.18)award(c,t,title,name,p,es);
  c.restore();
}
