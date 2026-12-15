import { glow, oval, poly, spark, PI, TAU, out, progress, smooth, snow, gold } from './sig-art.js';

const cyan = '#6effff', jade = '#48ffc3', night = '#07182d';
const paths = new Map();
function paint(c, d, fill, edge, width=5) {
  if (!paths.has(d)) paths.set(d, new Path2D(d));
  const p = paths.get(d);
  c.fillStyle = fill;
  c.fill(p);
  if (edge) {
    c.lineWidth = width;
    c.strokeStyle = edge;
    c.stroke(p);
  }
}

function wash(c, y, height, ...colors) {
  const g=c.createLinearGradient(0,y,0,y+height);
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
  return g;
}

// Two broad ribbons orbit in the same current. Their trailing bubbles
// drift outwards while the crowns of foam race around the inside edge.
function current(c,u,phase) {
  c.save();
  c.rotate(phase+u*6.4);
  paint(c,'M-241 -163 C-62 -349 220 -248 243 -39 Q251 21 219 90 Q232 -4 190 -38 Q216 16 177 60 C198 -142 48 -268 -132 -198 Q-64 -232 22 -218 Q-112 -252 -241 -163Z',
    wash(c,-265,338,'#ceffff','#04d7eb','#095ac4','#051770'),cyan,3);
  paint(c,'M-204 -184 Q-76 -271 79 -224 L63 -238 Q198 -187 227 -78 Q115 -282 -204 -184Z',snow);
  paint(c,'M95 -191 Q195 -134 203 -27 L192 -50 Q194 -8 184 16 Q194 -105 95 -191Z','#6dfbfa');
  paint(c,'M180 -133 Q234 -79 224 -18 L209 -72 L219 -64Z',snow);
  for(let i=0;i<16;i++){
    const v=(i*.618+u*1.5)%1;
    const radius=231+v*(34+12*(i%5));
    const a=-1.9+.157*i-.42*v;
    c.save();
    c.rotate(a);
    const size=(i%3+2)*Math.sin(v*PI);
    oval(c,radius,0,size,size*(1+i%3),i%2?snow:cyan);
    c.restore();
  }
  c.restore();
}

const rim='#b3fffe', coral='#ff6696', deep='#062757';
function gill(c) {
  // A flexible pink stalk bordered by two rows of feathery filaments.
  paint(c,'M0 -6 Q46 -5 78 -33 C72 -3 29 13 0 11Z',coral,deep,5);
  for(let i=0;i<5;i++){
    c.save();
    c.translate(16+i*11,2-i*i*1.15);
    c.rotate(-i*.15);
    c.scale(1,1-i*.08);
    paint(c,'M-4 0 Q-9 -15 5 -29 Q1 -16 12 -3 L10 5 Q15 11 29 11 Q19 22 -3 10Z',
      wash(c,-27,41,'#ffdde1','#ff639a','#fa307f','#ffa6a2'));
    c.restore();
  }
  paint(c,'M0 -3 Q36 1 77 -32 Q43 5 0 6Z','#fff5ce');
}

function paddle(c,x,y,angle,scale,side) {
  c.save();
  c.translate(x,y);
  c.scale(side*scale,scale);
  c.rotate(angle);
  paint(c,'M-11 -5 Q-9 27 19 27 C32 22 40 31 29 35 L24 37 C42 46 31 53 21 44 C27 60 17 62 12 48 C9 61 -1 57 2 43 Q-26 32 -27 5 Q-25 -4 -11 -5Z',
    wash(c,0,49,'#0579ab','#49efdf','#edfff4'),deep,4);
  paint(c,'M-14 5 Q-11 31 17 32 Q-20 35 -14 5Z',snow);
  c.restore();
}

// The broad, translucent dorsal fin undulates independently of the torso.
function tail(c,u) {
  const tip=22*Math.sin(11*u), curl=20*Math.sin(11*u-1.3);
  c.save();
  c.translate(-79,100);
  c.beginPath();
  c.moveTo(-9,22);
  c.bezierCurveTo(61,123+curl,187,104,220+tip,-52);
  c.bezierCurveTo(157,22+curl,118,-5,85,-1);
  c.quadraticCurveTo(46,0,10,-19);
  c.closePath();
  c.fillStyle=wash(c,-45,134,'#f5fff7','#45d5ff','#286ece','#00d2e1');
  c.fill();
  c.lineWidth=5;c.strokeStyle=rim;c.stroke();
  c.beginPath();
  c.moveTo(-22,6);
  c.bezierCurveTo(-8,84+curl,140,91,220+tip,-52);
  c.bezierCurveTo(119,67,45,20+curl,16,-26);
  c.fillStyle=wash(c,-18,87,'#21e2de','#02c4c4','#025e9c');
  c.fill();
  c.beginPath();
  c.moveTo(37,15+curl*.5);
  c.quadraticCurveTo(92,56+curl,165,2);
  c.quadraticCurveTo(88,66+curl,37,15+curl*.5);
  c.fillStyle=rim;c.fill();
  c.restore();
}

function axolotl(c,u) {
  const kick=Math.sin(14*u);
  tail(c,u);
  paddle(c,-95,92,-.71+.14*kick,1.03,-1);
  paddle(c,-90,30,-.55-.11*kick,1.21,-1);
  paint(c,'M12 -43 C-68 -44 -138 49 -94 120 Q-74 146 -34 143 Q-57 118 0 93 Q94 68 94 -29Z',
    wash(c,-17,169,'#0e789f','#00cac6','#63fbdd','#007d9d'),deep,5);
  paint(c,'M53 7 Q63 52 -19 79 Q-83 103 -34 143 Q-52 118 0 93 Q86 71 94 6Z',
    wash(c,27,117,'#5fb5cb','#fffede','#9bdedc'));
  paint(c,'M-62 -3 Q-113 34 -96 106 Q-97 40 -62 -3Z',rim);
  for(const [x,y,r] of [[-76,49,6],[-69,70,4],[-80,87,4],[-61,35,3]]) oval(c,x,y,r,r,gold);
  paddle(c,-34,85,.14-.27*kick,.98,1);
  paddle(c,69,12,-.48+.25*kick,1.14,1);
  c.save();
  c.translate(24,-48+4*Math.sin(11*u));
  c.rotate(-.10+.10*Math.sin(10*u));
  for(const side of [-1,1]){
    c.save();c.scale(side,1);
    for(let i=0;i<3;i++){
      c.save();
      c.translate(84+(i===1?13:0),i*27-36);
      c.rotate((i-1)*.67+.06+.09*Math.sin(18*u-i+side));
      gill(c);
      c.restore();
    }
    c.restore();
  }
  paint(c,'M-112 6 C-110 -47 -57 -82 0 -82 C57 -82 110 -47 112 6 C115 55 53 78 0 78 C-53 78 -115 55 -112 6Z',
    wash(c,-82,164,'#cafff3','#1be8dc','#04b7c4','#007db3'),deep,6);
  paint(c,'M-106 9 C-80 35 -47 -4 0 -4 C47 -4 80 35 106 9 Q100 65 0 72 Q-100 65 -106 9Z',
    wash(c,0,73,'#bafff7','#ffffe8','#78d4ed'));
  paint(c,'M-83 -40 Q-11 -97 69 -49 Q-10 -109 -83 -40Z',snow);
  const blink=1-.94*Math.sin(PI*progress(u,.574,.076));
  for(const side of [-1,1]){
    c.save();c.scale(side,1);
    oval(c,77,28,17,7,'#ffa2a2');
    for(const [x,y,r] of [[88,-24,4],[81,-37,2],[71,-36,3],[95,-13,2]]) oval(c,x,y,r,r,snow);
    oval(c,10,15,2,2,'#25889a');
    c.translate(62,-4);
    c.scale(1,blink);
    oval(c,0,0,24,26,deep);
    oval(c,0,0,20,22,wash(c,-17,40,night,'#2e2263','#ffbe4c'));
    oval(c,0,-3,15,18,night);
    oval(c,-side*7,-10,7,7,snow);
    spark(c,side*8,8,5,cyan);
    c.restore();
  }
  paint(c,'M-34 26 Q0 47 34 26 Q32 32 23 37 Q0 51 -23 37 Q-32 32 -34 26Z',deep);
  poly(c,deep,0,-69,17,-46,0,-23,-17,-46);
  poly(c,gold,0,-65,13,-46,0,-27,-13,-46);
  spark(c,0,-46,8+Math.sin(17*u)*2);
  c.restore();
}

export function paco(c,u) {
  const spin=out(progress(u,0,.52));
  if(!spin)return;
  c.save();
  c.lineJoin='round';
  c.translate(620-185*(1-spin),265+156*(1-spin));
  c.scale(spin,spin);
  glow(c,0,0,404,'#00cff3');
  oval(c,0,0,214,214,wash(c,-228,460,'#092069','#031743','#0076a5'));
  current(c,u,0);
  current(c,u,PI);
  const growth=out(progress(u,.23,.47));
  if(growth){
    c.save();
    const size=growth*(1+.1*Math.sin(PI*progress(u,.38,.35)));
    c.translate(0,9*Math.sin(10*u)+44*(1-growth));
    c.rotate(-.72*(1-growth)+.07*Math.sin(9*u));
    c.scale(size,size);
    axolotl(c,u);
    c.restore();
  }
  for(let i=0;i<12;i++){
    const v=(u*1.16+i*.618)%1;
    const a=i*TAU/12+u*2.2;
    const radius=221+97*v;
    const x=radius*Math.cos(a),y=radius*Math.sin(a);
    const r=(9+i%3*6)*Math.sin(v*PI);
    spark(c,x,y,r,gold);
    spark(c,x,y,.48*r);
  }
  c.restore();
}

// An emerald lattice assembles one spoke at a time around the jaguar.
function halo(c,u) {
  glow(c,0,0,462,'#00bb87');
  c.save();
  c.rotate(.57*u);
  for(let i=0;i<24;i++) {
    c.rotate(TAU/24);
    const v=out(progress(u,(i%6)*.04,.38));
    if (!v) continue;
    const r=v*(266+24*Math.sin(9*u+i)+62*(i%2));
    poly(c,'#088467',-44,0,0,-r-18,44,0);
    poly(c,i%2?jade:gold,-19,-r*.78,0,-r-10,19,-r*.78,0,-r*.9);
    if(i%2) spark(c,0,-r-31,10,jade);
  }
  c.restore();
}

function rosette(c,x,y,r,angle) {
  c.save();
  c.translate(x,y);
  c.rotate(angle);
  for(let i=0;i<5;i++){
    c.rotate(TAU/5);
    oval(c,0,-r*.7,r*.45,r*.34,night);
  }
  oval(c,0,0,r*.24,r*.24,'#84420e');
  c.restore();
}

function mask(c,u) {
  const open=smooth(progress(u,.41,.20))-.39*smooth(progress(u,.86,.14));
  const base=wash(c,-155,296,'#ffef68','#ffbf23','#ef6612');
  for(const dir of [1,-1]){
    c.save();
    c.scale(dir,1);
    paint(c,'M99 -123 C140 -215 236 -162 190 -69 L147 -26Z',base,jade,10);
    paint(c,'M132 -110 C161 -168 203 -142 174 -87 L167 -111 L156 -70Z',night);
    c.restore();
  }
  paint(c,'M0 -166 Q104 -169 159 -88 L181 10 L168 0 L186 68 L156 58 Q137 132 0 151 Q-137 132 -156 58 L-186 68 L-168 0 L-181 10 L-159 -88 Q-104 -169 0 -166Z',base,jade,8);
  c.save();
  c.translate(0,open*59);
  paint(c,'M-87 82 Q-68 154 0 151 Q68 154 87 82Z',snow,night,9);
  c.restore();
  oval(c,0,85+open*21,66,39+open*40,night);
  oval(c,0,109+open*55,39,16+open*6,'#ff6584');
  for(const dir of [1,-1]) {
    c.save();
    c.scale(dir,1);
    paint(c,'M10 -160 Q111 -166 152 -93 Q99 -138 57 -104 L75 -125 L18 -65 L46 -124Z','#fff0a0');
    paint(c,'M153 -86 L169 -16 L151 -26 L174 45 L147 35 L120 87 L127 59 L83 85 L82 23 L125 -11Z','#c44d14');
    poly(c,'#ec8b00',60,7,86,21,87,-2,111,-17,121,-50,102,3,120,24,83,44);
    poly(c,'#fff6a0',16,-23,41,-69,140,-85,100,-61,45,-44);
    paint(c,'M24 -17 L25 21 L45 34 L20 54 L0 31Z','#ff9116');
    for(const [x,y,r] of [[46,-126,15],[94,-95,12],[139,-37,20],[146,12,12],[125,47,14],[108,77,10]]) rosette(c,x,y,r,r*u*.04);
    poly(c,night,66,-143,8,-66,7,-25,22,-61,109,-115,69,-101);
    paint(c,'M15 -3 Q37 -58 138 -64 L115 -46 Q109 12 64 13 L79 36 L44 16 L18 41Z',night);
    paint(c,'M27 -13 Q50 -40 106 -41 Q75 12 27 -13',jade,snow,4);
    oval(c,64,-23,6,15,night);
    spark(c,78,-28,10);
    paint(c,'M42 74 Q61 83 49 109 Q43 115 32 81Z',snow);
    paint(c,'M0 57 Q42 7 99 33 Q129 57 89 99 Q38 129 0 78Z',snow,night,5);
    paint(c,'M4 80 Q69 112 104 56 Q111 93 66 100 Q33 105 4 80','#ffce80');
    for(let i=0;i<3;i++) {
      oval(c,52+14*i,63+i%2*15,4,4,night);
      poly(c,'#fffcce',88,64+i*9,209,32+i*42,98,70+i*9);
    }
    c.restore();
  }
  poly(c,night,-42,44,-28,31,28,31,42,44,0,83);
  poly(c,'#a96840',-24,39,24,39,0,52);
  poly(c,night,0,-148,29,-105,0,-57,-29,-105);
  poly(c,jade,0,-132,19,-105,0,-73,-19,-105);
  spark(c,0,-108,13);
}

export function jaguar(c,u) {
  c.save();
  c.translate(610,231+38*(1-u));
  c.lineJoin='round';
  halo(c,u);
  const grow=out(progress(u,.11,.47));
  if(grow) {
    c.save();
    const scale=grow*(1.08+.08*Math.sin(PI*progress(u,.41,.38)));
    c.scale(scale,scale);
    mask(c,u);
    c.restore();
  }
  for(let i=0;i<3;i++){
    const v=progress(u,.48+i*.15,.37);
    if(!v||v===1) continue;
    c.globalAlpha=1-v;
    c.beginPath();
    c.ellipse(0,147*(1-v),21+484*v,10+270*v,0,0,TAU);
    c.lineWidth=16*(1-v);
    c.strokeStyle=i===1?gold:jade;
    c.stroke();
    c.lineWidth=4*(1-v);
    c.strokeStyle=snow;
    c.stroke();
  }
  c.restore();
}
