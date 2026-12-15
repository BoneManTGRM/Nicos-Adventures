// The dragon coils over the plaza. The titan draws power from the storm.
// Neither effect depends on a frame counter, network timing or random state.
import {poly,glow,oval,star,spark,progress,smooth,out,TAU,PI,ink,gold,snow} from './sig-art.js';

const aqua='#55ffff', sea='#037bbe', dusk='#303394', flame='#ff7f19';
function shape(c,fill,path,width=0,outline=ink) {
  const p=new Path2D(path);
  if(width) { c.lineWidth=width; c.strokeStyle=outline; c.stroke(p); }
  c.fillStyle=fill; c.fill(p);
}

function shootingStar(c,x,y,r,rotation) {
  star(c,x,y,r,snow,rotation);
  star(c,x,y,r*.86,flame,rotation);
  star(c,x,y-r*.035,r*.72,gold,rotation);
  spark(c,x-r*.12,y-r*.23,r*.23);
}

// Separate windblown crest, horns, muzzle, eye and smile around the jaw pivot.
function dragon(c,u) {
  const wind=Math.sin(17*u);
  c.save();
  c.translate(-66,-25);
  c.rotate(.09*wind);
  shape(c,sea,'M42 42 Q-51 106 -175 99 L-136 70 Q-214 70 -274 17 Q-172 26 -154 -6 Q-225 -21 -264 -89 Q-145 -46 -108 -96 L-13 -58Z',13);
  shape(c,aqua,'M-28 -13 Q-110 77 -236 31 Q-152 36 -108 -23 Q-164 -13 -227 -67 Q-128 -34 -98 -72Z');
  shape(c,snow,'M-40 -11 Q-129 69 -183 42 Q-104 32 -98 -15 L-152 -29Z');
  c.restore();
  shape(c,flame,'M-56 -54 L-79 -157 L-6 -88 L-8 -122 L57 -51Z',12);
  shape(c,gold,'M-52 -68 L-65 -130 L4 -69 L2 -100 L43 -54Z');
  // Split antlers and ear.
  shape(c,gold,'M-36 -34 Q-154 -38 -232 -137 L-151 -106 L-154 -146 Q-112 -87 -44 -99 L-12 -71Z',14);
  shape(c,snow,'M-55 -69 Q-125 -61 -201 -119 L-141 -91 L-146 -120 Q-119 -82 -52 -90Z');
  shape(c,'#15cce6','M-72 -18 Q-110 -56 -200 -44 Q-146 -6 -131 21 Q-94 54 -72 29Z',12);
  shape(c,dusk,'M-95 -8 L-163 -32 Q-135 -17 -117 11 L-92 18Z');
  c.save();
  c.translate(-38,29);
  c.rotate(.09+.14*progress(u,.51,.22)+.03*wind);
  shape(c,flame,'M0 0 Q99 -8 183 3 Q187 78 105 71 L0 51Z',12);
  shape(c,'#fff4a2','M48 37 Q112 55 174 26 Q157 83 52 58Z');
  shape(c,'#831f64','M-13 -8 L197 -12 Q163 65 32 39Z',7);
  shape(c,'#ff7691','M66 38 Q102 7 145 32 Q108 50 66 38Z');
  c.restore();
  shape(c,gold,'M-121 24 Q-123 -74 -44 -83 Q12 -102 58 -52 L76 -35 Q161 -70 180 -14 Q197 41 89 40 Q21 43 -21 30 Q-51 90 -105 80 L-72 41 L-141 61Z',14);
  shape(c,flame,'M-117 23 L-98 -18 Q-76 21 -23 20 Q-53 67 -93 71 L-60 31 L-126 50Z');
  shape(c,'#fff6a2','M-30 6 Q32 20 86 -13 Q112 0 152 -4 L178 -12 Q187 42 79 35 Q24 36 -30 6Z');
  oval(c,141,-25,14,9,ink);
  oval(c,114,-22,7,5,flame);
  shape(c,ink,'M26 19 Q119 34 172 10 Q122 46 26 19Z');
  shape(c,snow,'M54 25 L61 45 L74 27Z',5);
  c.save();
  // A quick blink just before the dragon releases its star.
  const blink=Math.sin(PI*progress(u,.32,.084));
  c.translate(0,-13); c.scale(1,1-blink**2*.94); c.translate(0,13);
  shape(c,snow,'M-69 -46 Q-38 -53 22 -32 Q50 20 -22 11 Q-54 5 -69 -46Z',10);
  oval(c,1,-13,19,24,dusk); oval(c,5,-14,14,21,ink); oval(c,10,-21,6,7,snow);
  c.restore();
  if(blink>.84) {
    c.save();
    c.globalAlpha*=progress(blink,.84,.12);
    shape(c,ink,'M-63 -15 Q-21 -4 23 -12 Q-17 3 -63 -15Z');
    c.restore();
  }
  shape(c,aqua,'M-5 -44 Q-64 -80 -123 -70 Q-90 -31 -15 -32Z',8);
  shootingStar(c,-76,13,23,-.17);
  spark(c,87,-35,12);
}

export function nico(c,u) {
  if(u<=0)return;
  c.save();
  c.globalAlpha*=out(progress(u,0,.15));
  c.lineJoin='round';
  const swoop=out(progress(u,.05,.58)), fly=progress(u,.69,.31);
  const a=TAU*u, lift=Math.sin(a);
  glow(c,557,284,374,'#0096d6');
  // The star path traces the dragon's route before it enters the arena.
  for(let i=0;i<23;i++) {
    const v=progress(u,.017*i,.5), theta=4.7*v-.07*i;
    if(v>0&&v<1) shootingStar(c,590-304*Math.cos(theta),338-211*Math.sin(theta), (12+i%4*6)*Math.sin(PI*v),a+i);
  }
  // Stars spiral outward as the breath condenses into one luminous star.
  for(let i=0;i<18;i++) {
    const v=progress(u,.54+(i%5)*.04,.41);
    if(v<=0||v>=1)continue;
    const angle=i*TAU/18+v*.37;
    const dx=Math.cos(angle)*(200+210*v),dy=Math.sin(angle)*(123+146*v);
    spark(c,629+dx,266+dy,(7+i%4*3)*Math.sin(PI*v),i%2?aqua:snow);
  }
  c.translate(646-615*(1-swoop)+62*fly,239+181*(1-swoop)+19*lift+47*fly);
  const scale=.32+.68*swoop;
  c.scale(scale,scale);
  c.rotate((swoop-1)*.38);
  // A tapered spiral with a segmented underside and swept dorsal fins.
  for(let i=0;i<45;i++) {
    const v=i/44,k=v*3.16-.13;
    const x=-72-200*Math.sin(k)+24*(1-v)*Math.sin(2*a+1.7*k);
    const y=44+132*Math.cos(k)+17*Math.cos(2*a+1.7*k)*(1-v);
    const r=12+59*v;
    c.save(); c.translate(x,y); c.rotate(k); c.scale(-1,1);
    if(i%4===1) {
      poly(c,ink,-r*.8,0,-r*1.3,r*1.85,r*.7,r*.72);
      poly(c,gold,-r*.6,0,-r*1.13,r*1.62,r*.5,r*.71);
    }
    oval(c,0,0,r+5,r+5,ink);
    oval(c,0,0,r,r,sea);
    oval(c,0,-r*.17,r*.94,r*.79,aqua);
    oval(c,0,-r*.38,r*.94,r*.57,i%4===1 ? flame:gold);
    if(i%5===1) oval(c,-r*.44,r*.43,r*.37,r*.23,snow);
    if(i===0) shootingStar(c,0,0,41,a);
    c.restore();
  }
  c.translate(4,-29);
  c.rotate(.08+.08*Math.sin(a)+fly*.16);
  dragon(c,u);
  // A constellation gathers at the muzzle and arcs down to the central crest.
  for(let i=0;i<8;i++) {
    const f=progress(u,.42+i*.048,.42);
    if(f<=0)continue;
    const x=165+109*Math.sin(PI*f)-118*f+20*Math.sin(i);
    const y=63+190*f+20*Math.sin(i*5)*Math.sin(PI*f);
    const r=i===0?54+39*smooth(progress(f,.61,.39)):25*(1-progress(f,.83,.17));
    if(i===0) glow(c,x,y,r*1.65,'#ff9d25');
    shootingStar(c,x,y,r*out(progress(f,0,.28)),a+i);
  }
  c.restore();
}

// The lightning paths keep their endpoints as their smaller branches flex.
function arc(c,x0,y0,x1,y1,width,phase) {
  const dx=x1-x0,dy=y1-y0;
  c.beginPath(); c.moveTo(x0,y0);
  for(let i=1;i<11;i++) {
    const t=i/11;
    const s=Math.sin(t*PI)*(.065*Math.sin(i*9+phase)+.06*Math.cos(i*2.2-phase*.4));
    c.lineTo(x0+dx*t-dy*s,y0+dy*t+dx*s);
  }
  c.lineTo(x1,y1);
  c.lineWidth=width*3; c.strokeStyle='#1168fd85'; c.stroke();
  c.lineWidth=width*1.6; c.strokeStyle='#00dfff'; c.stroke();
  c.lineWidth=width*.63; c.strokeStyle=snow; c.stroke();
}

function gauntlet(c,t) {
  // Cuff with flared blue fins and gold inlay.
  shape(c,dusk,'M-122 -125 L-163 -259 L-49 -219 L-31 -251 L117 -217 L96 -114Z',18);
  poly(c,'#1584ff',-112,-141,-149,-239,-60,-194,73,-173,93,-202,82,-124);
  poly(c,aqua,-97,-146,-126,-214,-75,-187,-32,-144,29,-141,-10,-190,56,-177,60,-127);
  shape(c,gold,'M-137 -127 L-114 -165 L110 -143 L120 -101 L-124 -78Z',14);
  poly(c,snow,-126,-130,-111,-155,108,-135,112,-121);
  // Broad, rim-lit palm plate.
  shape(c,'#1362df','M-135 51 L-167 -67 L-121 -126 L113 -103 L158 -26 L125 91 L-33 133Z',20);
  poly(c,dusk,-132,43,-160,-65,-123,-112,-92,-56,44,38,134,-54,148,-25,115,76);
  poly(c,aqua,-157,-65,-117,-119,-82,-116,-130,-67,-105,-3,-119,21);
  poly(c,aqua,42,-103,108,-98,145,-28,98,34,122,-38,94,-81);
  poly(c,'#189bff',-96,-78,-80,-103,89,-85,104,-62,75,23,-51,36);
  // Thunder insignia.
  shape(c,gold,'M-17 -116 L58 -111 L10 -55 L64 -52 L-35 69 L-13 -15 L-73 -18Z',15);
  poly(c,snow,-14,-108,28,-105,-25,-40,20,-40,-19,21,-5,-23,-60,-26);
  // Four interlocking, individually animated knuckle plates.
  for(let i=3;i>=0;i--) {
    const bend=Math.sin(PI*i/3), j=out(progress(t,.05*i,.66));
    c.save(); c.translate(-103+69*i,110+24*bend-43*(1-j)); c.rotate((i-1.5)*.07);
    const scale=.83+.17*bend;
    c.scale(scale,scale);
    shape(c,'#145efa','M-43 -58 L-28 -80 L21 -74 L44 -53 L38 29 L15 50 L-29 40 L-44 14Z',15);
    poly(c,dusk,-39,-43,23,-26,26,11,38,-22,32,26,12,44,-26,36,-39,12);
    poly(c,aqua,-38,-57,-25,-73,19,-67,37,-50,36,-26,18,-39,-26,-44,-37,-36);
    poly(c,snow,-29,-58,-21,-68,13,-62,26,-51);
    poly(c,'#3acbff',-26,-20,11,-17,8,26,-21,21);
    poly(c,'#0075ff',-20,-10,5,-7,3,20,-17,16);
    poly(c,aqua,-40,2,-23,28,20,31,34,18,27,31,14,41,-26,35);
    c.restore();
  }
  // Thumb locked across the top of the fist.
  shape(c,'#145efa','M-177 -49 L-137 -72 L-101 -49 L-93 2 L-26 12 L-7 51 L-41 91 L-127 86 L-189 31Z',17);
  poly(c,dusk,-180,26,-139,8,-129,37,-48,51,-21,38,-14,50,-45,83,-123,76);
  poly(c,aqua,-176,10,-171,-42,-137,-63,-108,-46,-131,-42,-144,-9,-127,17,-85,10,-32,19,-22,39,-46,33,-124,36);
  poly(c,snow,-165,-28,-163,-40,-137,-56,-121,-48,-142,-44);
  spark(c,89,-99,28);
  spark(c,-143,-37,17);
}

export function cody(c,u) {
  if(u<=0)return;
  c.save();
  c.globalAlpha*=out(progress(u,0,.15));
  c.lineJoin='round'; c.lineCap='round';
  const charge=out(progress(u,0,.43)),fall=smooth(progress(u,.46,.31)), recoil=progress(u,.77,.23);
  const phase=u*12;
  const x=479+134*fall-29*recoil, y=81+67*charge+137*fall-23*recoil;
  const impact=out(recoil);
  glow(c,612,272,516,'#175ffe');
  // Concentric arcs wind up in opposing directions.
  for(let i=0;i<3;i++) {
    c.save(); c.translate(613,289); c.rotate((i===1?-1:1)*phase*.36);
    const r=(152+i*58)*charge+78*impact;
    for(let j=0;j<5;j++) {
      c.rotate(TAU/5);
      c.beginPath(); c.arc(0,0,r,0,.79); c.lineWidth=10-i*3;
      c.strokeStyle=i===0?snow:i===1?aqua:'#4893ff'; c.stroke();
      if(i===1)poly(c,gold,r-18,-12,r-18,9,r+12,29,r+12,6);
    }
    c.restore();
  }
  // Conducting column with branching arcs that climb up into the sky.
  for(let i=0;i<7;i++){
    const v=progress(u,.026*i,.24);
    if(!v)continue;
    const delta=(i-3)*173;
    const top= -75+280*Math.abs(i-3)/3;
    arc(c,590,338,590+delta*v,338+(top-338)*v,6+i%3*3,i*7+phase);
  }
  c.save();
  c.translate(640,455);
  c.scale(charge,charge);
  glow(c,0,0,330,'#00daff');
  // Central gold bolt marks the target on the arena.
  shape(c,gold,'M-18 -323 L111 -303 L28 -121 L134 -126 L-87 171 L-38 -18 L-160 -13Z',18,ink);
  poly(c,snow,-2,-303,61,-290,-37,-77,67,-91,-64,125,2,-38,-125,-34);
  c.restore();
  c.save();
  c.translate(x,y);
  c.rotate(-.65+.39*fall);
  const s=.2+charge*.75+.14*fall;
  c.scale(s,s);
  glow(c,0,0,302,'#4cfaff');
  for(let i=0;i<8;i++) {
    const p=-188+i*51;
    poly(c,i%2?aqua:'#018dff',p,-29,p+40,-64,p*1.2-34,-480*(1+fall));
  }
  gauntlet(c,charge);
  c.restore();
  if(recoil>0) {
    for(let i=0;i<10;i++) {
      const a=i*2.41,reach=impact*(267+i*20);
      const dx=reach*Math.cos(a),dy=reach*Math.sin(a)*.59;
      arc(c,661,445,661+dx,445+dy,6+4*(1-recoil),phase+i*9);
      spark(c,661+dx,445+dy,9+i*2,i%2?snow:gold);
    }
    glow(c,658,450,179*impact,'#f3ffff');
    spark(c,658,445,71*impact);
  }
  c.restore();
}
