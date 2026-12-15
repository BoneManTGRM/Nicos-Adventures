// Sara's solar bird and Mimi's crossing comets use the same clock on both screens.
import {poly, glow, oval, spark, progress, smooth, out, TAU, PI, gold, snow} from './sig-art.js';

const rose='#ff167a', ruby='#ed1243', coral='#ff5550', plum='#570d50', aqua='#4cfaff';
const sides=[-1,1];
const shapes=new Map();
function paint(c,d,fill,line,width=6) {
  if(!shapes.has(d)) shapes.set(d,new Path2D(d));
  const shape=shapes.get(d);
  c.fillStyle=fill;
  c.fill(shape);
  if(line) {
    c.strokeStyle=line;
    c.lineWidth=width;
    c.stroke(shape);
  }
}
function stroke(c,color,width) {
  c.strokeStyle=color;
  c.lineWidth=width;
  c.stroke();
}
function arc(c,x,y,r,color,width) {
  c.beginPath(); c.arc(x,y,r,0,TAU);
  stroke(c,color,width);
}

// A tapered flame split into three tongues. The vanes overlap from back to front.
const vane='M0 0 Q27 -54 70 -48 Q44 -35 43 -22 Q68 -39 108 -61 Q89 -32 78 -23 Q108 -30 140 -49 Q98 8 38 13 Q13 15 0 0Z';
const vein='M8 -1 Q25 -29 48 -34 L39 -13 L89 -39 L65 -15 L110 -30 Q64 9 8 -1';
const quill='M8 -1 Q52 -5 76 -18 Q49 3 8 -1';
function plume(c,x,y,length,angle,light) {
  c.save();
  c.translate(x,y); c.rotate(angle);
  c.scale(length/140,Math.min(1.58,length/128));
  paint(c,vane,light?coral:rose,plum,4);
  paint(c,vein,light?gold:'#ff9142');
  paint(c,quill,light?snow:gold);
  c.restore();
}
function wing(c,side,u,open) {
  const sweep=Math.sin((u-.48)*PI*4);
  c.save();
  c.translate(22*side,-3);
  c.scale(side*(.22+.78*open),.74+.26*open);
  c.rotate(-.84*(1-open)+.1*sweep);
  poly(c,plum,0,0,157,-127,308,-117,257,-23,145,63,23,78);
  for(let i=0;i<6;i++){
    const travel=out(progress(u,.28+i*.028,.29));
    const stretch=1+.042*Math.cos(u*16-i*.68);
    plume(c,89-11*i,-69+20*i,(358-32*i)*travel*stretch,
      -.21+i*.157-.25*(1-travel)+.03*Math.sin(u*18-i),false);
  }
  for(let i=0;i<4;i++){
    plume(c,0,9+i*10,(236-29*i)*open,-.47+.3*i+.04*sweep,true);
  }
  c.restore();
}
const neck='M2 111 Q-19 74 -49 42 L-31 46 Q-61 18 -60 -22 L-29 -5 Q-42 -48 -9 -86 Q-30 -78 -73 -113 L-35 -108 Q-70 -138 -79 -176 Q-26 -128 13 -142 Q-9 -157 -11 -181 Q9 -160 36 -154 Q64 -149 71 -128 L62 -106 L45 -91 Q20 -74 45 -30 L64 -53 Q67 4 32 27 L48 25 Q32 64 2 111Z';
const throat='M0 71 Q-23 35 -28 6 L-8 14 Q-26 -48 39 -104 Q-2 -48 15 -13 L37 -17 Q35 15 0 71';
const beak='M47 -117 Q105 -136 93 -87 Q86 -106 48 -94 L33 -99Z';
function bird(c,u) {
  const open=out(progress(u,.28,.33));
  const scale=out(progress(u,.19,.34))+.1*Math.sin(PI*progress(u,.43,.25));
  if(!scale)return;
  c.save();
  c.translate(0,17*(1-open)+12*Math.sin(14*u));
  c.scale(scale,scale);
  for(const side of sides) {
    for(let i=0;i<3;i++){
      const a=1.65-i*.38+.11*Math.cos(14*u-i);
      c.save(); c.scale(side,1);
      plume(c,-7,37,(245-21*i)*open,a,i===1);
      c.restore();
    }
  }
  for(const side of sides)wing(c,side,u,open);
  paint(c,neck,rose,plum,8);
  paint(c,throat,gold);
  poly(c,coral,-50,-145,-1,-121,32,-137,49,-127,-1,-100);
  poly(c,gold,-53,-142,-8,-126,13,-130,-2,-116);
  paint(c,beak,gold,plum,6);
  poly(c,snow,57,-114,80,-116,91,-102,72,-108,54,-103);
  poly(c,plum,5,-116,45,-129,65,-126,45,-105,27,-105);
  poly(c,snow,19,-117,45,-123,37,-110,28,-110);
  oval(c,39,-117,5,7,plum); oval(c,37,-119,1.9,2,snow);
  poly(c,snow,-4,-6,0,22,27,5,0,49,-15,16);
  spark(c,0,10,21);
  c.restore();
}

export function sara(c,u) {
  const rise=out(progress(u,0,.36));
  if(!rise)return;
  c.save(); c.lineJoin='round';
  c.translate(617-227*(1-rise),278+102*(1-rise));
  const r=(125+61*smooth(progress(u,.3,.43)))*rise;
  glow(c,0,0,r*2.33,'#ff285b');
  c.save(); c.rotate(.65*u);
  for(let i=0;i<24;i++){
    const span=r*(i%2?1.2:1.47)+10*Math.cos(u*14+i);
    c.rotate(TAU/24);
    poly(c,i%2?gold:coral,r*.91,-r*.09,span,0,r*.91,r*.09);
  }
  c.restore();
  oval(c,0,0,r,r,'#ff9522');
  oval(c,0,0,r*.93,r*.93,gold);
  oval(c,0,0,r*.76,r*.76,'#fffca3');
  arc(c,0,0,r*1.04,snow,5*rise);
  arc(c,0,0,r*1.17,gold,3*rise);
  spark(c,0,0,106*rise);
  bird(c,u);
  for(let i=0;i<43;i++) {
    const s=(u*1.22+i*.619)%1, x=492*Math.sin(i*4+s*.42);
    const y=286-584*s, size=(5+i%10)*Math.sin(s*PI)*rise;
    if(Math.abs(x)<105&&y<70)continue;
    spark(c,x,y,size,i%2?snow:gold);
  }
  c.restore();
}

// A rose-cut heart. Each facet shares vertices with its neighbours.
const heart='M0 -88 L-48 -132 L-109 -137 L-164 -101 L-185 -43 L-162 22 L0 174 L162 22 L185 -43 L164 -101 L109 -137 L48 -132Z';
const sweet='M0 13 L-13 1 C-22 -10 -8 -20 0 -9 C8 -20 22 -10 13 1Z';
function gem(c,u) {
  const birth=progress(u,.34,.28);
  if(!birth)return;
  const size=out(birth)+.12*Math.sin(PI*progress(u,.47,.2))+.025*Math.sin(20*u);
  c.save();
  c.scale(size,size);
  glow(c,0,0,310,'#ff3171');
  paint(c,heart,ruby,plum,26);
  paint(c,heart,ruby,gold,15);
  paint(c,heart,ruby,snow,7);
  for(const side of sides) {
    c.save(); c.scale(side,1);
    poly(c,'#ff6c84',0,-88,48,-132,109,-137,68,-64);
    poly(c,'#fa3950',109,-137,164,-101,68,-64);
    poly(c,'#ffab95',68,-64,164,-101,101,-7);
    poly(c,'#fb002d',164,-101,185,-43,101,-7);
    poly(c,'#b10954',185,-43,162,22,101,-7);
    poly(c,'#7e0a49',162,22,0,174,101,-7);
    poly(c,side===1?'#e70943':'#ff4560',0,174,0,51,101,-7);
    poly(c,'#ffbfd3',0,-88,48,-132,68,-64);
    poly(c,'#ff4368',0,-88,68,-64,0,-11);
    poly(c,side===1?'#fa143f':'#f50a2f',0,-11,68,-64,101,-7,0,51);
    poly(c,'#ff8aa8',0,174,101,-7,77,21);
    c.restore();
  }
  poly(c,snow,-145,-96,-105,-125,-65,-123,-99,-110,-128,-75);
  spark(c,-113,-96,30+7*Math.cos(19*u)); spark(c,123,31,15);
  spark(c,-151,-47,10);
  c.restore();
}
const ribbon='M0 -4 Q45 -55 142 -47 Q236 -39 297 -90 Q268 -15 197 -8 L226 -28 Q175 23 89 24 Q24 25 0 -4Z';
function flourish(c,side,u) {
  c.save();
  c.scale(side,1);
  c.translate(116,2);
  const f=out(progress(u,.39,.27));
  if(f) {
    c.scale(f,f);
    c.rotate(.8*(1-f)+.075*Math.sin(u*14));
    for(let i=0;i<3;i++) {
      c.save(); c.rotate(-.28+i*.341);
      c.scale(1-i*.19,1-i*.05);
      paint(c,ribbon,side===1?aqua:'#ff799f',plum,8);
      poly(c,snow,28,-6,136,-35,210,-40,265,-58,205,-21,91,7);
      c.restore();
    }
  }
  c.restore();
}

// The two comets spiral together, meet, and then trace each lobe in opposite directions.
function cometPoint(t) {
  if(t<.44) {
    const f=t/.44;
    return [(1-f)*(505*Math.cos(f*2.6*PI)),(1-f)*(51+176*Math.sin(f*2.6*PI))-70*f];
  }
  const a=PI*smooth(progress(t,.44,.53));
  return [235*Math.sin(a)**3, -14*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))];
}
function comet(c,u,side) {
  c.save(); c.scale(side,1);
  const tone=side===1?aqua:'#ff366b';
  const pulse=out(progress(u,0,.07))*(1-.62*smooth(progress(u,.9,.1)));
  const [x,y]=cometPoint(u);
  const n=46, pts=[];
  for(let i=0;i<=n;i++)pts.push(cometPoint(u-Math.min(u,.39)*(1-i/n)));
  for(const [color,w] of [[side===1?'#008dff':'#a50057',25],[tone,16],[snow,6]]) {
    c.beginPath();
    for(let i=0;i<=n;i++)c.lineTo(...pts[i]);
    stroke(c,color,w*pulse);
  }
  for(let i=2;i<n;i+=6) {
    const [a,b]=pts[i];
    spark(c,a+22*Math.cos(i+u*14),b+25*Math.sin(i+u*16),i*.31*pulse,tone);
  }
  glow(c,x,y,116*pulse,tone);
  oval(c,x,y,32*pulse,32*pulse,tone);
  oval(c,x,y,22*pulse,22*pulse,snow);
  spark(c,x,y,40*pulse);
  c.restore();
}

export function mimi(c,u) {
  if(!u)return;
  c.save(); c.translate(614,265); c.lineJoin=c.lineCap='round';
  const meet=progress(u,.29,.3);
  glow(c,0,0,370*out(meet),'#ff1681');
  for(const side of sides)flourish(c,side,u);
  for(const side of sides)comet(c,u,side);
  gem(c,u);
  for(let i=0;i<26;i++) {
    const a=i*2.4, f=(u*.87+i*.293)%1;
    const radius=178+318*f, size=(.74+i%4*.32)*Math.sin(PI*f)*out(meet);
    if(!size)continue;
    c.save();
    c.translate(Math.cos(a)*radius,Math.sin(a)*radius*.68-47*f);
    c.rotate(Math.sin(a+u*6)*.48);
    c.scale(size,size);
    if(i%3===1)spark(c,0,0,13);
    else paint(c,sweet,i%2?rose:aqua,snow,2);
    c.restore();
  }
  c.restore();
}
