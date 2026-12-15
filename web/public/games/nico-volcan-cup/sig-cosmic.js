import { poly, glow, oval, spark, progress, smooth, out, PI, TAU, ink, gold, snow } from './sig-art.js';

const cyan = '#61f8ff', orchid = '#fa75ff', fire = '#ff4821', amber = '#ffab15';

function arc(c,x,y,rx,ry,start,end,color,width) {
  c.beginPath();
  c.ellipse(x,y,rx,ry,0,start,end);
  c.strokeStyle=color;
  c.lineWidth=width;
  c.stroke();
}

// The rings pass behind the globe on the far side and over its bands on the near side.
function planet(c,x,y,size,tilt,ice) {
  c.save();
  c.translate(x,y);
  c.rotate(tilt);
  c.scale(size,size);
  const rim=ice?cyan:'#ffcd55', body=ice?'#358cef':'#ff577e', shade=ice?'#332195':'#8a176f';
  glow(c,0,0,148,body);
  for (const a of [PI,0]) {
    arc(c,0,0,122,27,a,a+PI,ink,22);
    arc(c,0,0,122,27,a,a+PI,rim,14);
    arc(c,0,0,144,34,a,a+PI,snow,3);
    if(!a)break;
    oval(c,0,0,77,77,ink);
    oval(c,0,0,70,70,shade);
    oval(c,-7,-8,60,59,body);
    c.save();
    c.beginPath(); c.arc(0,0,69,0,TAU); c.clip();
    for(const h of [-58,-28,-17,12]) arc(c,0,h,89,24,0,PI,rim,h===-58?17:5);
    c.restore();
    arc(c,0,0,65,65,3.27,5.22,snow,7);
  }
  spark(c,-36,-43,15);
  c.restore();
}

function nebula(c,u){
  c.save();
  c.scale(1,.61);
  glow(c,0,0,384,'#a443f7');
  c.rotate(u*4.6);
  for(let i=0;i<4;i++){
    c.rotate(PI*.5);
    c.beginPath();
    c.moveTo(-65,-4);
    c.bezierCurveTo(45,-294,339,-289,476,8);
    c.bezierCurveTo(324,-170,196,-18,46,99);
    c.fillStyle=i%2?'#9440dd':'#502bb7';
    c.fill();
    arc(c,0,0,280,280,.03,.89,i%2?orchid:cyan,5);
  }
  // Tapered spiral arms and thin tracking lines share the same spinning plane.
  for(let i=0;i<4;i++){
    c.rotate(PI*.5);
    const color=i%2?orchid:cyan;
    c.beginPath();
    c.moveTo(0,0);
    c.bezierCurveTo(-33,-205,263,-360,461,-87);
    c.bezierCurveTo(261,-245,184,35,0,0);
    c.fillStyle=i%2?'#9b31fa':'#2569fc';
    c.fill();
    c.beginPath();
    c.moveTo(14,-15);
    c.bezierCurveTo(25,-204,266,-316,461,-87);
    c.bezierCurveTo(274,-248,176,-91,14,-15);
    c.fillStyle=color;
    c.fill();
    c.beginPath();
    c.moveTo(41,-112);
    c.bezierCurveTo(146,-270,304,-282,420,-179);
    c.lineWidth=4;
    c.strokeStyle=snow;
    c.stroke();
    arc(c,0,0,350,350,0,.65,color,3);
    arc(c,0,0,371,371,.2,1.1,snow,2);
  }
  c.restore();
}

export function nova(c,u) {
  if(u<=0)return;
  const rise=out(progress(u,0,.42)), collapse=smooth(progress(u,.89,.11));
  const size=rise*(1-.54*collapse);
  c.save();
  c.translate(620-302*(1-rise),269+93*(1-rise));
  c.rotate(-.24);
  c.scale(size,size);
  glow(c,0,0,442,'#5224cb');
  oval(c,0,0,320,196,'#220950');
  nebula(c,u);
  for(let i=0;i<135;i++){
    const v=(i*.618+u*.68)%1, r=120+v*409, a=i*7.53+u*4.4-2*v;
    const x=r*Math.cos(a), y=.6*r*Math.sin(a), k=(i%7+1)*Math.sin(PI*v);
    if(i%6===0)spark(c,x,y,1.9*k);
    else oval(c,x,y,k,k*.68,[cyan,orchid,snow][i%3]);
  }
  const orbit=smooth(progress(u,.12,.63));
  for(let i=0;i<2;i++){
    const a=i*PI+orbit*2.91+u*.78-3.35;
    const d=537-190*orbit;
    const track=out(progress(u,.08,.22));
    if(!track)continue;
    arc(c,0,0,d,.48*d,a-.72*track,a,i?cyan:gold,4);
    planet(c,d*Math.cos(a),d*.48*Math.sin(a),(.8+.13*Math.sin(a))*track,i?.64:-.28,!!i);
  }
  c.rotate(.24);
  const core=out(progress(u,.19,.49))+.12*Math.sin(PI*progress(u,.48,.35))+.43*collapse;
  if(!core){c.restore();return;}
  c.scale(core,core);
  glow(c,0,0,205,orchid);
  c.rotate(.43*(u-.75));
  for(let i=0;i<8;i++){
    const r=i%2?110:167;
    poly(c,ink,0,-r-11,39,0,-39,0);
    poly(c,i%2?orchid:cyan,0,-r,32,0,-32,0);
    poly(c,snow,0,-r,32,0,0,0);
    c.rotate(PI/4);
  }
  oval(c,0,0,63,63,ink);
  oval(c,0,0,55,55,cyan);
  oval(c,0,0,43,43,'#6a22db');
  glow(c,0,0,48,orchid);
  spark(c,0,0,29);
  c.restore();
}

// Faceted cut crystals, with a warm edge light and two white glints.
function jewel(c,x,y,k){
  if(!k)return;
  c.save();
  c.translate(x,y); c.scale(k,k);
  poly(c,ink,0,-87,66,0,0,87,-66,0);
  poly(c,gold,0,-76,56,0,0,76,-56,0);
  poly(c,'#920c45',0,-63,46,0,0,63,-46,0);
  poly(c,fire,0,-63,46,0,-46,0);
  poly(c,'#ff7b2a',-46,0,0,-63,-18,8,0,63);
  poly(c,'#ffdf48',0,-45,25,-2,0,37,-19,5);
  poly(c,snow,0,-45,0,37,-19,5);
  spark(c,26,-37,11);
  c.restore();
}

function moltenRock(c,u) {
  // The uneven basalt columns lift the crown before sinking into the floor.
  for(let i=-4;i<=4;i++){
    const lift=out(progress(u,.026*Math.abs(i),.27));
    const sink=smooth(progress(u,.33+.015*Math.abs(i),.29));
    const x=620+i*72, y=562-(338-46*Math.abs(i)+32*Math.sin(7*i))*(lift-sink);
    if(y>=562)continue;
    poly(c,ink,x-35,562,x-35,y+21,x+4,y,x+35,y+20,x+35,562);
    poly(c,'#691c4e',x+4,y,x+35,y+20,x+33,562,x+4,562);
    poly(c,fire,x-35,y+21,x+4,y,x+35,y+20,x+21,y+84,x+9,y+39,x-13,y+117,x-14,y+49);
    poly(c,gold,x-35,y+21,x+4,y,x+35,y+20,x+21,y+37,x+5,y+22,x-14,y+55);
    poly(c,fire,x-33,y+24,x-25,562,x-35,562);
  }
}

function plume(c,u) {
  const lift=out(progress(u,.12,.48));
  for(let i=0;i<12;i++){
    const a=TAU*i/12+u*.67;
    const h=lift*(275+56*Math.sin(17*u+i*51));
    c.save(); c.rotate(a);
    c.beginPath(); c.moveTo(-56,-71);
    c.bezierCurveTo(-125,-196,42,-h*.74,0,-h);
    c.bezierCurveTo(104,-h*.84,-41,-h*.51,60,-80);
    c.fillStyle=fire; c.fill();
    poly(c,amber,-32,-74,19,-h*.88,4,-h*.6,48,-76);
    c.restore();
  }
}

// Each side is a separate piece of black glass sliding into the gold setting.
function wing(c) {
  poly(c,ink,-5,110,-5,-55,76,-23,132,-164,168,-68,288,-125,204,110);
  poly(c,gold,-5,102,-5,-43,79,-8,132,-136,162,-54,269,-106,197,102);
  poly(c,'#e35517',0,90,103,5,132,-136,153,-20,269,-106,197,102);
  poly(c,ink,0,95,0,14,86,10,129,-98,149,-3,244,-72,186,95);
  poly(c,'#563060',0,95,129,-98,112,76,244,-72,186,95);
  poly(c,'#251342',96,95,180,8,168,52,230,-40,181,95);
  poly(c,fire,87,90,109,37,99,28,128,-84,117,21,133,33,99,90);
  poly(c,gold,98,84,110,38,104,27,128,-84,113,31,123,34);
  poly(c,amber,152,84,184,46,180,32,230,-41,192,31,196,48);
  poly(c,snow,160,-54,269,-106,253,-90);
}

function setting(c,u){
  const fit=out(progress(u,.2,.36)), set=out(progress(u,.36,.32));
  for(const side of [-1,1]){
    c.save(); c.scale(side,1);
    c.translate(245*(1-fit),354*(1-fit));
    wing(c);
    jewel(c,154,16-186*(1-set),.58*set);
    c.restore();
  }
  c.save(); c.translate(0,385*(1-set));
  poly(c,ink,-112,42,0,-214,112,42,76,122,-76,122);
  poly(c,gold,-97,43,0,-191,97,43,60,113,-60,113);
  poly(c,'#ff851b',0,-191,97,43,0,110);
  poly(c,ink,0,-146,80,41,0,110,-80,41);
  poly(c,'#662456',0,-141,0,46,-68,32);
  poly(c,amber,-221,70,-94,66,0,95,94,66,221,70,199,129,0,159,-199,129);
  poly(c,ink,-212,79,0,97,212,79,191,119,0,146,-191,119);
  poly(c,gold,-191,94,0,114,191,94,189,110,0,136,-189,110);
  poly(c,snow,-221,70,-98,66,-200,83);
  c.restore();
  const land=out(progress(u,.43,.31));
  glow(c,0,27,123*land,fire);
  jewel(c,0,27-312*(1-land),1.29*land);
  for(const side of [-1,1]){
    jewel(c,side*(276+14*Math.sin(9*u)),-107+16*Math.sin(9*u),.47*set);
    spark(c,side*184,82,(12+5*Math.sin(u*14))*land);
  }
  spark(c,0,-192,land*22);
}

export function volcan(c,u) {
  if(u<=0)return;
  c.save();
  moltenRock(c,u);
  const rise=out(progress(u,.17,.44)), settle=smooth(progress(u,.91,.09));
  c.translate(620,284+138*(1-rise)+12*Math.sin(9*u)+31*settle);
  glow(c,0,0,410*rise,fire);
  if(rise){
    c.save();
    c.scale(rise,rise);
    plume(c,u);
    for(let i=0;i<4;i++){
      const a=i*PI/2+u*5.2;
      arc(c,0,0,354,183,a,a+1.17,fire,23);
      arc(c,0,0,354,183,a,a+1.09,gold,10);
      arc(c,0,0,387,212,a+.5,a+1.49,snow,3);
    }
    c.rotate(-.08*(1-rise)+.03*Math.sin(7*u));
    setting(c,u);
    c.restore();
  }
  for(let i=0;i<60;i++){
    const p=(i*.618+u*1.22)%1, k=(4+i%9)*Math.sin(PI*p);
    const x=Math.sin(i*63)*465+28*Math.sin(u*11+i), y=271-619*p;
    if(Math.abs(x)<203&&Math.abs(y)<169)continue;
    poly(c,fire,x-k,y,x+k*.33,y-2*k,x+k,y,x-k*.31,y+2*k);
    spark(c,x,y,k*.75,i%3?gold:snow);
  }
  c.restore();
}
