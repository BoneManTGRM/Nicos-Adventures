// Nacho's embroidery, metalwork and silk share the sun from his championship belt.
const tau = Math.PI * 2;
const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
const gold = ['#8f350d', '#f89520', '#fff9b1', '#ec9313', '#aa420b', '#ffd469'];
const teal = ['#062137', '#02898c', '#30ecdd', '#078f92', '#03425b'];

function gradient(c, x1, y1, x2, y2, colors) {
  const g = c.createLinearGradient(x1, y1, x2, y2);
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
  return g;
}

// Only fixed embroidery uses SVG strings. Moving folds are live paths.
const patterns = new Map();
function shape(c, d, fill, edge, width = .65) {
  let path = d;
  if (typeof d === 'string') {
    if (!patterns.has(d)) patterns.set(d, new Path2D(d));
    path = patterns.get(d);
  }
  if (fill) {
    c.fillStyle = fill;
    c.fill(path);
  }
  if (edge) {
    c.strokeStyle = edge;
    c.lineWidth = width;
    c.stroke(path);
  }
}

function disc(c, radius, fill, edge, width) {
  const path = new Path2D();
  path.arc(0, 0, radius, 0, tau);
  shape(c, path, fill, edge, width);
}

// Cache the embroidery and reuse it at three scales.
let sun;
function insignia(c, x, y, size) {
  if (!sun) {
    sun = document.createElement('canvas');
    sun.width = sun.height = 160;
    const g = sun.getContext('2d');
    g.translate(80, 80);
    g.scale(4, 4);
    for (let i = 0; i < 16; i++) {
      g.rotate(tau / 16);
      g.save();
      if (i % 2) g.scale(1, .78);
      shape(g, 'M-3 8L0 19L3 8Z', '#ffbf30', '#762708', 1);
      shape(g, 'M0 10L0 18L2.4 9Z', '#fff6a1');
      shape(g, 'M-2.4 10L0 17L0 10Z', '#da680e');
      g.restore();
    }
    disc(g, 10.8, gradient(g, -9, -6, 7, 10, gold), '#722606');
    disc(g, 8.5, '#006066', '#ffeda3');
    disc(g, 7, gradient(g, -3, -6, 3, 7, ['#fffaac', '#ffb417', '#ad3f0a']));
    shape(g, 'M-6 -2Q-1 -2 0 1Q2 -2 6 -2L4 1L1 2L0 0L-1 2L-4 1Z', '#681914');
    shape(g, 'M-3 3Q0 4 3 3L0 5Z', '#7d2112');
  }
  c.drawImage(sun, x - size, y - size, size * 2, size * 2);
}

function glint(c, x, y, r) {
  if (r < .35) return;
  c.save();
  c.translate(x, y);
  c.scale(r, r);
  shape(c, 'M0 -1L.13 -.13L.78 0L.13 .13L0 1L-.13 .13L-.78 0L-.13 -.13Z', '#fffbd7');
  c.restore();
}

// Called at the forearm's layer, so the trailing glove passes behind the chest.
export function drawBracer(c, { mid, end }, near) {
  c.save();
  c.translate(end.x, end.y);
  c.rotate(Math.atan2(end.y - mid.y, end.x - mid.x) - Math.PI / 2);
  c.translate(0, -11);
  const plate = gradient(c, -7, 0, 7, 0, gold);
  const enamel = gradient(c, -6, 0, 6, 0, teal);
  const cuff = 'M-7 -7Q-1 -9 7 -7L6 5Q0 7 -6 5Z';
  shape(c, cuff, plate, '#622709', .95);
  shape(c, 'M-6.5 -4Q0 -6 6.5 -4L6 2Q0 4 -6 2Z', enamel, '#a4450e');
  shape(c, 'M-6 -5Q-2 -7 6 -5M-5 4Q0 5 5 4', null, '#fff5a6', .8);
  shape(c, 'M-7 -3L0 -8L7 -3L0 6Z', plate, '#843208');
  shape(c, 'M-3.7 -2L0 -5L4 -2L0 3Z', '#bb142b', '#ffe26f');
  shape(c, 'M-3 -2L0 -4L0 1Z', '#ffad70');
  shape(c, 'M-1 -8L-3 -5L-6 -4L-1 -8ZM4 0L1 4L0 4L4 0Z', '#fff6b5');
  if (!near) shape(c, cuff, '#39162d53');
  c.restore();
}

// Body space, below the near arm. The clasp and buckle stay attached when
// Nacho bends to scoop up a car or rolls into his belly flop.
export function drawBelt(c) {
  c.save();
  const trim = gradient(c, -23, 0, 30, 0, gold);
  shape(c, 'M-28 -102Q-20 -115 -12 -112Q-2 -108 6 -105L18 -109L23 -106L6 -98L-12 -104L-25 -101Z',
    gradient(c, -16, -112, -18, -101, ['#ff7740', '#e11a23', '#870229', '#331027']), '#731324');
  shape(c, 'M-21 -107L-10 -104L5 -99L22 -106', null, trim, 1.3);
  insignia(c, 5, -102, 8.3);
  shape(c, 'M-18 -75Q5 -73 30 -75M-18 -69Q9 -65 29 -68', null, trim, 1);
  c.translate(18, -70);
  c.scale(1, .87);
  disc(c, 8, gradient(c, -6, -5, 7, 4, gold), '#742807');
  disc(c, 6.3, '#045354', '#ffef9e');
  insignia(c, 0, 0, 6.7);
  c.restore();
}

const breeze = new WeakMap();
function drape(a, time, reduced) {
  const speed = clamp(Math.abs(a.vx ?? 0) / 227, 0, 1);
  const lift = (a.flight ?? 0) * clamp(-(a.vy ?? 0) / 440, -1, 1);
  const previous = breeze.get(a);
  // Let the hem lag behind takeoff, acceleration and braking.
  const dt = previous ? time - previous.time : 1;
  const k = dt >= 0 && dt < .2 && !reduced ? 1 - Math.exp(-10 * dt) : 1;
  const state = {
    speed: speed * k + (previous?.speed ?? 0) * (1 - k),
    lift: lift * k + (previous?.lift ?? 0) * (1 - k),
    time,
  };
  breeze.set(a, state);
  return state;
}

export function drawMantle(c, a, { root, limbs, body }, time, reduced) {
  const { speed, lift } = drape(a, time, reduced);
  const shoulder = limbs[1].arm.start;
  const cs = Math.cos(root.angle), sn = Math.sin(root.angle);
  const x = root.x + cs * shoulder.x - sn * (shoulder.y + 66);
  const y = root.y + sn * shoulder.x + cs * (shoulder.y + 66);
  const wind = reduced ? 0 : time * 5.4;
  const gust = reduced ? 0 : Math.sin(wind - 1) * (1 + 1.4 * speed);
  const flutter = reduced ? 0 : Math.sin(wind - 3) * (3 + 3.5 * speed);
  const lean = -.88 + .66 * speed + .43 * (a.flight ?? 0) + .32 * lift
    + .78 * root.angle + .48 * body.tilt + gust * .038;
  const floor = -Math.asin(clamp((-y - 25) / 94, 0, 1));
  c.save();
  // The silhouette turns edge-on before its parent rig reverses facing.
  const side = Math.abs(Math.sin((a.yaw ?? a.face) * Math.PI / 2));
  c.scale(Math.max(.01, side), 1);
  c.translate(x, y);
  const sweep = clamp(lean, floor, 1.05);
  c.rotate(sweep);
  c.scale(.87 + speed * .14, 1);
  c.lineJoin = 'round';
  c.lineCap = 'round';
  // A loose underside curls forward under the decorated outer panel.
  const under = new Path2D();
  under.moveTo(5, -3);
  under.bezierCurveTo(-20, 24, -60, 4, -91, 27 + flutter);
  under.bezierCurveTo(-63, 21 + flutter, -34, 45 + gust, 7, 7);
  under.closePath();
  shape(c, under, gradient(c, -56, 12, -51, 33, ['#290e30', '#6a0b27', '#b60025', '#4b0d32']), '#48142c', 2);
  shape(c, under, null, '#f6aa32', 1);
  const cloth = new Path2D();
  cloth.moveTo(4, -4);
  cloth.bezierCurveTo(-14, -31, -38, -19 + gust, -60, -23 + gust);
  cloth.quadraticCurveTo(-77, -28 + flutter, -90, -20 + flutter);
  cloth.bezierCurveTo(-73, -12 + flutter, -81, 5 + flutter, -95, 13 + flutter);
  cloth.bezierCurveTo(-78, 8 + flutter, -73, 21, -76, 24 + flutter);
  cloth.bezierCurveTo(-56, 14 + gust, -37, 24 - gust, 6, 5);
  cloth.closePath();
  const silk = gradient(c, -45, -24, -48, 24, ['#5c0c29', '#fd342d', '#d50624', '#8c0323', '#350c2a']);
  shape(c, cloth, silk, '#420823', 2.35);
  c.save();
  c.clip(cloth);
  c.fillStyle = gradient(c, -90, -10, 0, 9, ['#3a0c35b3', '#fb3b238c', '#fa3b3000', '#650921b3', '#ff5a3170', '#510622bf']);
  c.fillRect(-98, -36, 110, 72);
  const ridge = new Path2D();
  ridge.moveTo(-1, -2);
  ridge.bezierCurveTo(-31, -14 + gust, -36, -2, -83, -19 + flutter);
  ridge.bezierCurveTo(-47, 2, -37, -12, -1, -2);
  shape(c, ridge, '#ff9b696e');
  shape(c, 'M0 1Q-36 18 -90 11Q-27 26 0 1Z', '#620326ad');
  shape(c, 'M3 2Q-15 5 -31 16Q-17 9 -6 7Z', '#ff7e5277');
  c.save();
  c.translate(-50, -2 + gust);
  c.rotate(-sweep * .7 + gust * .04);
  c.scale(1, .92);
  const shadow = c.createRadialGradient(0, 2, 1, 0, 2, 20);
  shadow.addColorStop(0, '#3d0026fb');
  shadow.addColorStop(1, '#38002100');
  disc(c, 20, shadow);
  insignia(c, 0, 0, 18);
  c.restore();
  // The top fold catches the light along its crest, while the downward
  // fold darkens the embroidery as the silk rolls over it.
  const tuck = new Path2D();
  tuck.moveTo(0, 2);
  tuck.bezierCurveTo(-24, -6 + gust, -31, 18 - gust, -78, 2 + flutter);
  tuck.quadraticCurveTo(-49, 20 + gust, -33, 8);
  tuck.quadraticCurveTo(-12, -1, 0, 2);
  shape(c, tuck, gradient(c, -40, 4, -40, 17, ['#4e00248e', '#46032047', '#ff7e5230']));
  shape(c, 'M0 -4Q-31 -18 -47 -14L-40 -18Q-16 -18 0 -4Z',
    gradient(c, -34, -23, -25, -10, ['#ffd8ae00', '#ff814997', '#ff754000']));
  shape(c, 'M-78 4Q-56 19 -41 16Q-56 23 -78 4Z', '#ff85612e');
  // Layer embroidery inside the hem so its seam never leaves the fabric.
  shape(c, cloth, null, '#ffca52', 11);
  shape(c, cloth, null, '#075055', 9.3);
  shape(c, cloth, null, gradient(c, -80, -19, -79, 20, teal), 7);
  shape(c, cloth, null, gradient(c, -60, -24, -63, 24, gold), 3);
  if (!reduced) {
    const sheen = gradient(c, -83 + 7 * gust, -17, -40 + 7 * gust, 12,
      ['#ffda9600', '#ffda9600', '#ffebb438', '#ffda9600', '#ffda9600']);
    c.fillStyle = sheen;
    c.fillRect(-97, -34, 109, 68);
  }
  c.restore();
  c.restore();
}

function flare(c, x, y, radius, strength) {
  const g = c.createRadialGradient(x, y, radius * .25, x, y, radius);
  g.addColorStop(0, '#fff369');
  g.addColorStop(.34, '#ffad1c');
  g.addColorStop(1, '#ff4b0000');
  c.save();
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha *= strength;
  c.fillStyle = g;
  c.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  c.restore();
}

export function drawChampion(c, a, { root, limbs, body }, time, reduced) {
  const force = Math.sin(Math.PI * a.roar);
  const impact = Math.sin(Math.PI * a.swipe);
  c.save();
  c.translate(root.x, root.y);
  c.rotate(root.angle);
  c.translate(0, 66);
  if (!reduced) {
    c.save();
    c.translate(body.x, body.y - 66);
    c.rotate(body.tilt);
    glint(c, 22, -9, 6 * Math.max(0, Math.cos(time * 3.4)) ** 22);
    glint(c, 6, -39, 5 * Math.max(0, Math.sin(time * 3.4)) ** 22);
    c.restore();
  }
  for (let i = 0; i < 2; i++) {
    const { mid, end } = limbs[i].arm;
    const power = Math.max(force, a.slamDrive, i === a.hand ? impact : 0);
    if (!i && end.x < body.x + 29) continue;
    const pulse = reduced ? 0 : Math.cos(time * 6 + i * 1.5);
    flare(c, end.x, end.y, 12 + 10 * power, .09 + .03 * pulse + .26 * power);
    c.save();
    c.translate(end.x, end.y);
    c.rotate(Math.atan2(end.y - mid.y, end.x - mid.x));
    if (!reduced) glint(c, -11, -5, 2 + pulse + power * 3);
    if (power > .05) {
      c.globalAlpha *= power;
      for (const side of [-1, 1]) {
        c.save();
        c.scale(1, side);
        shape(c, 'M4 4Q-4 11 -19 7L-12 10L-30 10Q-8 14 4 4Z', '#ff9a15', '#fff68d', .8);
        c.restore();
      }
    }
    c.restore();
  }
  c.restore();
}
