// Both the painted interceptor and its instant vector fallback face right.
const paths=new Map();
const ink='#212039';
const cream='#fff0be';
const gold='#ffc35c';
const orange='#f56b38';
const berry='#a4334f';
const steel='#374564';
const cyan='#78e8ef';
const sprite=typeof Image==='function'?new Image():null;
if(sprite)sprite.src=new URL('./arcade-interceptor.webp',import.meta.url).href;

function paint(c,d,fill,stroke,width=1.2){
  let path=paths.get(d);
  if(!path){path=new Path2D(d);paths.set(d,path);}
  if(fill){c.fillStyle=fill;c.fill(path);}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(path);}
}

// Draw at double resolution so the broad paint panels stay clean in close-up.
function interceptor(c){
  c.save();c.scale(.5,.5);
  // Far swept wing and stabilizer. Exposed ice-blue tips break up the silhouette.
  paint(c,'M-15 -4 L-33 -27 Q-34 -30 -30 -30 L-24 -29 L10 -12 L20 -6 Z',steel,ink,2.5);
  paint(c,'M-30 -28 L-24 -27 L6 -12 L-3 -12 L-22 -21Z','#6286a0');
  paint(c,'M-32 -27 L-31 -29 L-24 -28 L-18 -25 L-22 -23Z',cyan);
  paint(c,'M-36 -3 L-47 -17 Q-48 -19 -44 -19 L-38 -18 L-20 -7 Z',berry,ink,2.2);
  paint(c,'M-46 -17 L-39 -17 L-33 -13 L-40 -13 Z',gold);
  // Fuselage, stepped inlet, long pointed nose and a shadow under its belly.
  paint(c,'M-42 -5 Q-38 -9 -28 -10 L-9 -12 L1 -15 Q11 -15 22 -10 L36 -7 L51 -3 Q53 -2 49 0 L25 7 Q11 11 -7 11 L-28 8 L-42 4Z',orange,ink,3);
  paint(c,'M-39 -5 Q-32 -8 -22 -9 L-3 -11 L7 -12 L19 -9 L9 -6 L-23 -2 L-40 0Z',cream);
  paint(c,'M-35 2 L-11 1 L0 -1 L16 2 L29 1 L46 -3 L48 -2 L25 5 Q10 10 -7 9 L-31 6Z',berry);
  paint(c,'M20 -6 L34 -5 L49 -2 L34 2 L22 2 L28 -1Z','#fff0c8');
  paint(c,'M33 -5 L50 -2 L40 -.3 L32 -.3Z',gold);
  // Framed bubble canopy catches the sky in two large facets.
  paint(c,'M-7 -9 Q-5 -18 4 -20 Q12 -21 20 -14 L24 -10 L17 -7 L3 -6Z','#31557e',ink,2);
  paint(c,'M-4 -11 Q-1 -18 7 -18 L10 -17 L5 -9Z',cyan);
  paint(c,'M9 -18 Q14 -18 19 -14 L20 -12 L10 -10 L6 -10Z','#4c98b4');
  paint(c,'M0 -14 Q3 -17 6 -17 L8 -16 L3 -13Z','#f4ffdf');
  paint(c,'M13 -16 L10 -10',null,'#b7ddcd',1.1);
  // Twin nozzles have a dark rim and a bright hot center visible from behind.
  for(const y of [-4.5,3.5]){
    c.save();c.translate(-36,y);
    paint(c,'M-7 -3 L3 -3.6 L9 -1.8 L7 2 L1 3.4 L-7 2.8Z','#4a5269',ink,1.5);
    paint(c,'M-7 -2 Q-9 0 -7 2 L-4.5 1.8 L-4.5 -1.7Z','#ffb65a',ink,.7);
    paint(c,'M-3 -2.2 L2 -2.7 L5 -1.5 L-2 -.9Z','#9cc1c6');
    c.restore();
  }
  // Foreground wing root, raked tip and high-contrast sunset racing chevrons.
  paint(c,'M11 -1 L24 1 Q17 7 5 13 L-23 29 Q-27 31 -36 30 L-36 26 L-13 7 L-18 4 L-15 2Z',orange,ink,2.8);
  paint(c,'M12 2 L18 2 L-26 27 L-32 27 L-10 9Z',gold);
  paint(c,'M-2 12 L-10 17 L-16 17 L-12 12 L-6 9Z','#fff1b7');
  paint(c,'M-9 18 L-14 21 L-20 21 L-17 18 L-13 16Z','#fff1b7');
  paint(c,'M-24 24 L-27 29 L-35 29 L-34 26 L-30 23Z','#4c7790');
  paint(c,'M-29 25 L-31 28 L-34.5 28Z',cyan);
  // Near stabilizer and inlet tie the dark engine housing into the wing root.
  paint(c,'M-38 3 L-28 5 L-35 12 L-48 14 L-47 11Z','#586d8e',ink,1.8);
  paint(c,'M-42 9 L-38 8 L-41 12 L-47 13Z',cyan);
  paint(c,'M-28 -2 L-13 -4 L-9 -2 L-16 1 L-29 2Z',steel,ink,1.2);
  paint(c,'M-26 -1 L-17 -2 M-24 1 L-18 .1',null,'#9dc4d0',.8);
  c.restore();
}

export function drawAttackPlane(c,dir,time,reduced){
  c.save();c.scale(dir,1);c.lineJoin='round';c.lineCap='round';
  if(sprite?.complete&&sprite.naturalWidth){
    c.drawImage(sprite,-27,-13.75,54,27.5);
  }else interceptor(c);
  c.restore();
}

function exhaust(c,time,reduced){
  const t=reduced?0:Math.sin(time*17);
  const painted=sprite?.complete&&sprite.naturalWidth;
  for(const y of painted?[-.75,2.2]:[-2.2,1.8]){
    c.save();c.translate(painted?-25.6:-20.5,y);c.scale(1+.16*t,1);
    paint(c,'M0 -1.5 Q-5 -1.8 -7 -.8 L-19 .4 L-7 .7 Q-3 2 .4 1.35Z','#e6656688');
    paint(c,'M0 -1.35 Q-3 -1.6 -5 -.55 L-12 .1 L-5 .8 Q-2 1.5 .4 1.1Z','#ffb459');
    paint(c,'M0 -.65 L-6 .1 L0 .82Z','#fff6cd');
    c.restore();
  }
}

export function drawPlane(c,p,time,reduced){
  c.save();c.translate(p.x,-p.y);c.rotate(p.angle||0);
  if(p.state==='flying'){
    c.save();c.scale(p.dir,1);exhaust(c,time,reduced);c.restore();
  }
  drawAttackPlane(c,p.dir,time,reduced);
  c.restore();
}

export function drawAirFlash(c,p){
  c.save();c.translate(p.x,-p.y);c.rotate(Math.atan2(-p.vy,p.vx));
  paint(c,'M-15 0 L-6 -2 L2 -2 L6 0 L2 2 L-6 2Z','#ffc967',ink,.85);
  paint(c,'M-7 0 L1 -1 L4 0 L1 1Z','#ffffcf');
  c.restore();
}
