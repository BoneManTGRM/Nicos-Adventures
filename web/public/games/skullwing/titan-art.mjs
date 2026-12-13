import { titans, specials, skins, pulseDelay } from './hunt.mjs';
import { titanFighters } from './fighters.mjs';
export const atlas = new Image();
atlas.src = new URL('./titans.webp', import.meta.url).href;
export function loadTitan() {
  if (atlas.complete && !atlas.naturalWidth) atlas.src = new URL('./titans.webp', import.meta.url).href;
  return atlas.decode();
}
// Foot anchors and silhouettes differ across the nine painted poses.
export const frames = [
  [
    [6, 0, 389, 384],
    [416, 35, 406, 346],
    [828, 0, 426, 384],
  ],
  [
    [0, 411, 414, 363],
    [415, 430, 407, 342],
    [824, 410, 430, 354],
  ],
  [
    [0, 830, 405, 411],
    [419, 866, 382, 345],
    [810, 830, 444, 395],
  ],
];
export function portrait(canvas, id) {
  const paint = () => {
    const c = canvas.getContext('2d');
    if (!atlas.naturalWidth || canvas.dataset.titan !== String(id)) return;
    c.clearRect(0, 0, canvas.width, canvas.height);
    c.drawImage(atlas, ...frames[id][0], 0, 0, canvas.width, canvas.height);
  };
  canvas.dataset.titan = id;
  if (atlas.complete) paint();
  else atlas.addEventListener('load', paint, { once: true });
}
function oval(c, x, y, w, h, fill) {
  c.fillStyle = fill;
  c.beginPath();
  c.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
  c.fill();
}
function glow(c, x, y, r, color) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color + 'aa');
  g.addColorStop(1, color + '00');
  oval(c, x, y, r, r, g);
}
function ring(c, x, y, w, h, color, size = 2) {
  c.strokeStyle = color;
  c.lineWidth = size;
  c.beginPath();
  c.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
  c.stroke();
}
function bolt(c, x, y, time, color) {
  c.beginPath();
  c.moveTo(x, y);
  for (let n = 1; n < 30; n++) c.lineTo(x + Math.sin(time + n * 547.1) * 11, y - 19 * n);
  c.strokeStyle = color;
  c.lineWidth = 8;
  c.stroke();
  c.strokeStyle = '#fff';
  c.lineWidth = 2.5;
  c.stroke();
}
function warning(c, h, t) {
  const active = h.phase === 'attack',
    p = Math.max(0, Math.min(1, 1 - h.timer / h.duration));
  const color = titans[h.id].color;
  c.save();
  if (h.move === 'quake' || h.move === 'rush') {
    c.fillStyle = '#ff583e40';
    c.fillRect(0, -9, 410, 14);
    c.fillStyle = '#ffb56d';
    for (let x = 0; x < 420; x += 20) {
      c.beginPath();
      c.moveTo(x, -8);
      c.lineTo(x + 6, -15);
      c.lineTo(x + 12, -8);
      c.fill();
    }
    if (active && h.move === 'quake') {
      for (let n = 0; n < 21; n++) {
        const x = 20 * n,
          r = 1 - p;
        glow(c, x, 0, 48 * r, color);
        c.fillStyle = '#ffe7aa';
        c.beginPath();
        c.moveTo(x - 10, 0);
        c.lineTo(x + 6, -(32 + 13 * Math.sin(n * 14)) * r);
        c.lineTo(x + 10, 0);
        c.fill();
      }
    }
  } else if (h.move === 'shock') {
    const radius = active ? p * 375 : 24 + 14 * p;
    for (const dir of [-1, 1]) {
      glow(c, h.x + dir * radius, -17, 32, color);
      ring(c, h.x + dir * radius, -17, 10, 20, '#fff6db', 3);
    }
  } else
    for (const x of h.marks) {
      const range = h.move === 'shards' ? 30 : h.move === 'rift' ? 51 : 60;
      const g = c.createLinearGradient(0, 4, 0, -230);
      g.addColorStop(0, '#ff5c5aa0');
      g.addColorStop(1, '#e0249600');
      c.fillStyle = g;
      c.fillRect(x - range, -230, range * 2, 235);
      ring(c, x, 1, range, 9, '#ffd793');
      ring(c, x, 1, range * (1 - p), 7, '#ff745f', 4);
      if (active && h.move !== 'crash') {
        c.globalAlpha = 1 - p;
        bolt(c, x, 1, t * 18, color);
        glow(c, x, -24, 64, color);
      }
    }
  c.restore();
}
export function drawTitan(c, s, reduced) {
  const h = s.hunt,
    a = s.actor,
    t = reduced ? 0 : s.time;
  const color = titans[h.id].color;
  c.save();
  const warn = h.phase === 'warn',
    attack = h.phase === 'attack';
  const dead = s.outcome === 'clear';
  if ((warn || attack) && !s.outcome) warning(c, h, t);
  for (const x of [4, 406]) {
    glow(c, x, 1, 30, color);
    for (let i = 0; i < 6; i++)
      oval(c, x + Math.sin(i * 9 + t) * 4, -((t * 42 + i * 17) % 106), 1.25, 2, color);
  }
  const cel = warn ? 1 : attack ? 2 : 0;
  const bob = h.id === 2 ? 17 + 6 * Math.sin(t * 3) : attack || warn ? 0 : 2 * Math.sin(t * 4);
  const [x, y, w, height] = frames[h.id][cel],
    width = ([154, 163, 153][h.id] * w) / 400;
  const floor = -h.y - bob;
  const flip = -h.face;
  oval(c, h.x, 1, 53, 7, '#15132995');
  glow(c, h.x, floor - 63, h.enraged ? 111 : 87, color);
  if (warn && !reduced) {
    for (let n = 0; n < 9; n++) {
      const angle = n * 2.399 + t * 2,
        d = 25 + ((n * 23 + h.timer * 110) % 71);
      oval(c, h.x + d * Math.sin(angle), floor - 68 + Math.cos(angle) * d, 2.4, 2.4, color);
    }
  }
  c.save();
  c.translate(h.x, floor);
  if (dead) {
    c.globalAlpha = Math.min(1, s.finishWait * 1.5);
    c.rotate(h.face * (1 - s.finishWait) * 1.26);
  }
  c.scale(flip, 1);
  if (h.hit && !reduced) c.translate(5 * Math.sin(h.hit * 17), 0);
  const dx = cel === 2 ? -0.61 : -0.5;
  if (atlas.naturalWidth)
    c.drawImage(atlas, x, y, w, height, dx * width, (-width * height) / w, width, (width * height) / w);
  if (h.hit) glow(c, -30, -71, h.hit * 260, '#fff8bd');
  c.restore();
  if (h.enraged && !dead) {
    ring(c, h.x, 1, 62, 9, color);
    for (let i = 0; i < 9; i++)
      oval(c, h.x + Math.sin(37 * i + t) * 58, -(i * 51 + t * 78) % 98, 1.6, 2.4, color);
  }
  if (h.evade > 0 || h.invincible > 0.25) {
    ring(c, a.x, -a.y - 60, 56, 71, h.evade ? '#79faff' : '#ff9974', 3);
  }
  c.restore();
}
// The large effects sit between the skyline and fighters. Keep only the
// ground impacts in front, so the caster and co-op partner stay readable.
function stroke(c, color, width, path) {
  c.strokeStyle = color;
  c.lineWidth = width;
  if (path) c.stroke(path);
  else c.stroke();
}
function glint(c, x, y, r, color) {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(x - r, y);
  c.quadraticCurveTo(x, y - r * .1, x, y - r * 1.4);
  c.quadraticCurveTo(x, y - r * .1, x + r, y);
  c.quadraticCurveTo(x, y + r * .1, x, y + r * 1.4);
  c.quadraticCurveTo(x, y + r * .1, x - r, y);
  c.fill();
}

function skybreak(c, x, p, reduced) {
  const time = reduced ? 0 : p * 17;
  c.lineJoin = c.lineCap = 'round';
  for (let i = -2; i <= 2; i++) {
    const age = reduced ? .38 : p - Math.abs(i) * .085;
    if (age <= 0) continue;
    c.save();
    c.globalAlpha *= Math.min(1, age * 17);
    c.translate(x + i * 104, -12);
    const field = c.createLinearGradient(-53, 0, 53, 0);
    field.addColorStop(0, '#673bff00');
    field.addColorStop(.4, '#7438ff77');
    field.addColorStop(.5, '#3bedffb0');
    field.addColorStop(.6, '#3826fa88');
    field.addColorStop(1, '#653bff00');
    c.fillStyle = field;
    c.fillRect(-53, -670, 106, 670);
    glow(c, 0, -15, 85, '#81ebff');
    // Deterministic bends keep branches attached as the channel moves.
    const forks = new Path2D();
    c.beginPath();
    c.moveTo(0, 0);
    for (let j = 1; j <= 44; j++) {
      const k = j * 39.37 + i * 2.7;
      const dx = Math.sin(k * k) * 11 + Math.cos(k + time * .24) * 15 + Math.sin(k * 23 + time) * 7;
      const dy = -j * 15 + Math.sin(k * 6) * 5;
      c.lineTo(dx, dy);
      if (j % 5 === 3) {
        const side = j % 2 ? -1 : 1;
        const bend = 22 + 9 * Math.sin(k);
        forks.moveTo(dx, dy);
        forks.lineTo(dx + side * bend, dy + 6);
        forks.lineTo(dx + side * (bend - 6), dy + 18);
        forks.lineTo(dx + side * (bend + 9), dy + 25);
        forks.lineTo(dx + side * (bend + 18), dy + 42);
      }
    }
    stroke(c, '#6429ffae', 6, forks);
    stroke(c, '#a1fbff', 1.8, forks);
    stroke(c, '#7d30ff88', 16);
    stroke(c, '#429eff', 7);
    stroke(c, '#97f8ff', 4);
    stroke(c, '#ffffff', 2);
    c.restore();
  }
}
function lightningHits(c, x, p, reduced) {
  for (let i = -2; i <= 2; i++) {
    const age = reduced ? .38 : p - Math.abs(i) * .085;
    if (age <= 0) continue;
    const bx = x + i * 104, r = reduced ? 32 : 60 * Math.sqrt(age);
    ring(c, bx, 1, r, r * .23, '#3f31ff', 5);
    ring(c, bx, 1, r, r * .23, '#8dffff', 2);
    glint(c, bx, -11, reduced ? 12 : 17, '#efffff');
    if (reduced) continue;
    for (let j = 1; j <= 9; j++) {
      const t = (age * 1.6 + j * .334) % 1;
      const dx = t * 51 * Math.sin(j * 17), dy = t * (37 + 18 * Math.sin(j));
      glint(c, bx + dx, -10 - dy, (1 - t) * 5, j % 2 ? '#d8b9ff' : '#98ffff');
    }
  }
}

function sunburst(c, actor, p, reduced) {
  c.translate(actor.x, -actor.y - 75);
  const size = reduced ? 1 : .65 + .35 * Math.min(1, p * 6);
  c.scale(size, size);
  glow(c, 0, 0, 153, '#ff7610');
  const disc = c.createRadialGradient(0, 0, 25, 0, 0, 74);
  disc.addColorStop(0, '#fff5a1');
  disc.addColorStop(.75, '#ff991e');
  disc.addColorStop(1, '#da3016');
  oval(c, 0, 0, 74, 74, disc);
  ring(c, 0, 0, 72, 72, '#fff89e', 4);
  ring(c, 0, 0, 59, 59, '#ffdd61', 2);
  c.rotate(reduced ? 0 : p * .85);
  for (let n = 0; n < 24; n++) {
    c.rotate(Math.PI / 12);
    const tip = n % 2 ? -93 : -116;
    c.beginPath();
    c.moveTo(-9, -76);
    c.lineTo(0, tip);
    c.lineTo(9, -76);
    c.lineTo(0, -81);
    c.closePath();
    c.fillStyle = '#ffaf16';
    c.fill();
    stroke(c, '#fff8ab', 1.6);
    c.beginPath();
    c.moveTo(-6, -63);
    c.lineTo(0, -68);
    c.lineTo(6, -63);
    stroke(c, '#fff5ac', 2);
  }
}
function fault(c, x, p, reduced) {
  const reach = reduced ? 240 : 335 * (1 - (1 - p) ** 3);
  c.translate(x, 0);
  c.lineJoin = 'round';
  ring(c, 0, 0, reach, reach * .16, '#fb7d12', 5);
  ring(c, 0, 0, reach, reach * .16, '#fff5ac', 2.5);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    const fractures = new Path2D();
    c.beginPath();
    c.moveTo(0, 4);
    for (let i = 1; i < 24; i++) {
      const noise = Math.sin(i * i * 3.82 + side * 2.4);
      const dx = Math.min(reach, i * 15 + 6 * noise), dy = 4 + 8 * Math.cos(i * 17 + side * 3) + noise * 5;
      c.lineTo(dx, dy);
      if (dx === reach) break;
      if (i % 3 === 2) {
        fractures.moveTo(dx, dy);
        fractures.lineTo(dx + 15 * noise, dy + 17);
        fractures.lineTo(dx + 15 * noise - 9, dy + 20);
        fractures.lineTo(dx + 23 * noise, dy + 34 + 9 * noise);
      }
    }
    stroke(c, '#32142b', 7, fractures);
    stroke(c, '#ff7117', 4, fractures);
    stroke(c, '#ffe988', 1.8, fractures);
    stroke(c, '#32142b', 11);
    stroke(c, '#ff5914', 7);
    stroke(c, '#fff588', 3);
    // Golden fault edges turn into chunks that arc away from the epicenter.
    for (let i = 1; i <= 14; i++) {
      const dx = 33 + i * 20 + 6 * Math.sin(i * 5);
      if (reach < dx) break;
      const t = reduced ? .32 : Math.min(1, (reach - dx) / 190 + p * p);
      const rise = Math.sin(Math.PI * t) * (40 + 24 * Math.sin(i * 9 + side));
      c.save();
      c.translate(dx + 10 * t, -rise);
      c.rotate(t * (i % 2 ? -4 : 3));
      const size = .76 + .33 * Math.cos(i * 28 + side);
      c.scale(size, size);
      c.beginPath();
      c.moveTo(-10, 1);
      c.lineTo(-3, -13);
      c.lineTo(8, -6);
      c.lineTo(5, 6);
      c.closePath();
      c.fillStyle = '#5d2740';
      c.fill();
      stroke(c, '#ff9418', 2.5);
      c.beginPath();
      c.moveTo(-9, 0);
      c.lineTo(-3, -13);
      c.lineTo(8, -6);
      c.fillStyle = '#ffde65';
      c.fill();
      c.restore();
    }
    c.restore();
  }
}

function candyStar(c, spin) {
  c.save();
  c.rotate(spin);
  c.lineJoin = 'round';
  c.beginPath();
  for (let j = 0; j < 10; j++) {
    const r = j % 2 ? 10 : 21;
    c.lineTo(Math.sin(Math.PI * j / 5) * r, -Math.cos(Math.PI * j / 5) * r);
  }
  c.closePath();
  const sugar = c.createLinearGradient(0, -16, 0, 16);
  sugar.addColorStop(0, '#fffb9e');
  sugar.addColorStop(.48, '#ffdf5b');
  sugar.addColorStop(1, '#fa820b');
  stroke(c, '#d51468', 7);
  stroke(c, '#fffce0', 4);
  c.fillStyle = sugar;
  c.fill();
  oval(c, 0, 0, 6, 6, '#ce0646');
  oval(c, -1, -1, 4.4, 4.4, '#ff3671');
  oval(c, -2, -2, 1.8, 1.8, '#fff3ce');
  c.restore();
}
function starfall(c, x, p, reduced) {
  const delay = [0, .37, .105, .225];
  for (let i = -3; i <= 3; i++) {
    const age = reduced ? .6 + .17 * Math.sin(i * 9) : (p - delay[Math.abs(i)] + .09) / .47;
    if (age <= 0 || age >= 1.5) continue;
    const k = Math.min(1, age);
    const bx = x + i * 79 + (1 - k) * 139;
    const by = -20 - (1 - k) * (295 + 40 * Math.sin(i * 23));
    const scale = Math.min(1, 3 - 2 * age) * (i % 2 ? .84 : 1.06);
    c.save();
    c.translate(bx, by);
    if (age > 1) {
      const fragment = (age - 1) * 2;
      for (let n = 0; n < 10; n++) {
        const dx = 60 * Math.sin(n * 37) * fragment;
        const dy = -Math.sin(fragment * Math.PI) * (30 + 22 * Math.sin(i + n)) + fragment * 20;
        glint(c, dx, dy, (1 - fragment) * 10, n % 2 ? '#fff88c' : '#ff7dd5');
      }
    }
    c.scale(scale, scale);
    glow(c, 0, 0, 62, '#ff3794');
    // Three ribbons taper into one tail, with sugar glitter along the edges.
    for (let j = -1; j <= 1; j++) {
      const trail = c.createLinearGradient(0, 0, 84, -164);
      trail.addColorStop(0, j ? '#ff1984' : '#ffffad');
      trail.addColorStop(.5, j ? '#ff4bb5cc' : '#ffb2e7');
      trail.addColorStop(1, '#ff32bd00');
      c.beginPath();
      c.moveTo(j * 10 - 8, 0);
      c.quadraticCurveTo(22 + j * 20, -52, 95 + j * 7, -168);
      c.lineTo(j * 10 + 8, 0);
      c.fillStyle = trail;
      c.fill();
    }
    for (let j = 1; j <= 13; j++) {
      const t = (k * 1.6 + j * .37) % 1;
      const drift = (j % 2 ? 1 : -1) * (19 + 14 * Math.sin(j * 54));
      glint(c, t * 81 + drift, -t * 157, 7 * Math.sin(Math.PI * t), j % 2 ? '#fff3ac' : '#fff7f9');
    }
    candyStar(c, reduced ? i * .39 : k * 3 + i);
    c.restore();
  }
}

export function drawAura(c, s, reduced) {
  if (!s.skin && !s.ultimate) return;
  const a = s.ultimate ? s.cast.actor : s.actor;
  const color = s.ultimate ? specials[s.cast.monster][2] : skins[s.skin][2];
  c.save();
  if (s.ultimate && !titanFighters.includes(s.cast.monster)) {
    const { monster } = s.cast, progress = 1 - s.ultimate;
    const x = s.hunt ? s.hunt.x : s.cast.x;
    c.save();
    c.globalAlpha = Math.min(1, s.ultimate * 3, progress * 12);
    if (monster === 'skullwing') skybreak(c, x, progress, reduced);
    if (monster === 'nacho') {
      c.save();
      sunburst(c, a, progress, reduced);
      c.restore();
      fault(c, s.cast.x, progress, reduced);
    }
    if (monster === 'gingerbread') {
      // A rooftop or aerial cast should remain in view above the street.
      if (!s.hunt) c.translate(0, -s.cast.y * .75);
      starfall(c, x, progress, reduced);
    }
    c.restore();
  }
  const t = reduced ? 0 : s.time;
  ring(c, a.x, -a.y + 1, 49, 8, color, 1.4);
  glow(c, a.x, -a.y - 54, 80, color);
  for (let i = 0; i < 9; i++) {
    const p = (t + i * 0.357) % 1;
    const x = a.x + Math.sin(i * 19 + t) * 50 - p * a.vx * 0.25;
    oval(c, x, -a.y - 8 - p * 87, 2, 2, color);
  }
  c.restore();
}
function eruption(c, x, p, hunt, reduced) {
  for (let n = 0; n < 3; n++) {
    const age = (p - n * pulseDelay) / 0.42;
    if (age <= 0 || age >= 1) continue;
    const burst = Math.sin(Math.PI * Math.sqrt(age));
    const radius = (hunt ? 38 : 106) + n * (hunt ? 9 : 29);
    c.save();
    c.globalAlpha *= Math.min(1, 2.5 * burst);
    ring(c, x, 1, radius * (0.6 + 0.7 * age), 10, '#ffc051', 3);
    for (const side of [-1, 1]) {
      c.save();
      c.translate(x + side * radius, 0);
      c.scale(side, 1);
      glow(c, 0, -31, 72, '#ff4821');
      // Staggered jets, white-hot at the fissure and red at the tips.
      for (let i = -1; i <= 1; i++) {
        const h = (1 - Math.abs(i) * 0.43) * (reduced ? 86 : 165 * burst);
        const lean = (i * 25 + 9 * Math.sin(age * 8 + i + n)) * burst;
        const gradient = c.createLinearGradient(0, 0, 0, -h);
        gradient.addColorStop(0, '#fffcd1');
        gradient.addColorStop(0.37, '#ffbe19');
        gradient.addColorStop(0.84, '#ff4412');
        gradient.addColorStop(1, '#ff231200');
        c.fillStyle = gradient;
        c.beginPath();
        const base = i * 12;
        c.moveTo(base - 14, 0);
        c.bezierCurveTo(base - 26, -h * 0.38, base + 9, -h * 0.55, base + lean, -h);
        c.quadraticCurveTo(base + 17, -h * 0.55, base + 14, 0);
        c.fill();
      }
      if (!reduced) for (let j = 0; j < 13; j++) {
        const dx = 85 * age * Math.sin(j * 19 + n);
        const dy = -4 * age * (1 - age) * (116 + 60 * Math.sin(j * 43));
        oval(c, dx, dy, 2, j % 3 + 2, j % 2 ? '#fff7ab' : '#ff6a21');
      }
      c.restore();
    }
    c.restore();
  }
}
function crystal(c, x, y, angle, size) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(size, size);
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(-0.21, -0.32);
  c.lineTo(0, -1);
  c.lineTo(0.18, -0.31);
  c.closePath();
  c.fillStyle = '#167cd7';
  c.fill();
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(-0.21, -0.32);
  c.lineTo(0, -1);
  c.fillStyle = '#d3ffff';
  c.fill();
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(-0.09, -0.38);
  c.lineTo(0, -1);
  c.lineTo(0.09, -0.32);
  c.fillStyle = '#64d9ff';
  c.fill();
  c.beginPath();
  c.moveTo(-0.21, -0.32);
  c.lineTo(0, -0.22);
  c.lineTo(0.18, -0.31);
  c.lineTo(0, 0);
  c.fillStyle = '#038de6';
  c.fill();
  c.restore();
}
function iceArmor(c, a, shatter, reduced) {
  const t = shatter ? 1 - shatter / 0.48 : 0;
  c.save();
  c.translate(a.x, -a.y - 71);
  c.globalAlpha *= 1 - t;
  if (!shatter) {
    oval(c, 0, 0, 78, 78, '#30eaff1f');
    ring(c, 0, 0, 78, 78, '#aaffff', 2.5);
    ring(c, 0, 0, 75, 75, '#32b4ff', 1.5);
  }
  for (let i = 0; i < 12; i++) {
    const angle = i * Math.PI / 6;
    const radius = 74 + (reduced ? 0 : 115 * t);
    crystal(c, Math.sin(angle) * radius, -Math.cos(angle) * radius, angle + t * 4, i % 2 ? 13 : 19);
  }
  c.restore();
}
function frozenBuildings(c, s) {
  for (const b of s.buildings) {
    if (!b.hp || !(b.frozenUntil > s.time)) continue;
    c.save();
    c.globalAlpha *= Math.min(0.91, (b.frozenUntil - s.time) * 2);
    c.translate(b.x - b.w / 2, -b.h);
    c.fillStyle = '#5ddfff44';
    c.fillRect(0, 0, b.w, b.h);
    c.fillStyle = '#ddffff';
    c.fillRect(0, 0, b.w, 4);
    for (let i = 0; i < 9; i++) {
      crystal(c, (i + 0.5) * b.w / 9, 0, Math.PI, 15 + 9 * Math.sin(i * 21));
    }
    c.restore();
  }
}
function warp(c, cast, p, reduced) {
  const spin = reduced ? 0 : p * 7;
  const distance = (cast.end ?? cast.x) - cast.x;
  c.save();
  c.translate(cast.x, -cast.y - 59);
  for (let i = -2; i <= 2; i++) {
    c.beginPath();
    c.moveTo(0, i * 17);
    c.quadraticCurveTo(distance / 2, 8 * Math.sin(spin + i), distance, i * 17);
    c.strokeStyle = i ? '#dd61ff9c' : '#fff2ff';
    c.lineWidth = i ? 4 : 2;
    c.stroke();
  }
  for (const x of [0, distance]) {
    c.save();
    c.translate(x, 0);
    c.scale(Math.min(1, (1 - p) * 2) * 0.56, 1);
    c.save();
    c.globalAlpha *= Math.min(1, Math.abs(cast.actor.x - x - cast.x) / 72);
    glow(c, 0, 0, 102, '#ce58ff');
    oval(c, 0, 0, 61, 61, '#1a013d9f');
    c.restore();
    ring(c, 0, 0, 61, 61, '#ffbdff', 4);
    for (let i = 0; i < 7; i++) {
      const angle = spin + i * Math.PI * 2 / 7;
      c.beginPath();
      c.arc(0, 0, 71, angle, angle + 0.66);
      c.strokeStyle = '#eb74ff';
      c.lineWidth = 3;
      c.stroke();
      oval(c, 71 * Math.cos(angle), 71 * Math.sin(angle), 3, 3, 'white');
    }
    c.restore();
  }
  c.restore();
}
export function drawSpecial(c, s, reduced) {
  // A badge below the feet stays visible when the camera follows a high jump.
  if (s.hunt && titanFighters[s.hunt.id] === s.monster) {
    c.save();
    c.translate(s.actor.x, -s.actor.y + 11);
    c.beginPath();
    if (c.roundRect) c.roundRect(-14, 1, 28, 16, 4);
    else c.rect(-14, 1, 28, 16);
    c.moveTo(-6, 2);
    c.lineTo(0, -5);
    c.lineTo(6, 2);
    c.strokeStyle = '#18132b';
    c.lineWidth = 3;
    c.stroke();
    c.fillStyle = '#6ef6ff';
    c.fill();
    c.fillStyle = '#18132b';
    c.font = 'bold 13px sans-serif';
    c.textAlign = 'center';
    c.fillText('P1', 0, 14);
    c.restore();
  }
  if (s.hunt?.iceArmor || s.hunt?.shatter) iceArmor(c, s.actor, s.hunt.shatter, reduced);
  if (s.monster === 'frostfang' || s.run?.partner?.monster === 'frostfang') frozenBuildings(c, s);
  if (!s.ultimate) return;
  const {monster} = s.cast;
  const color = specials[monster][2], progress = 1 - s.ultimate;
  const x = s.hunt ? s.hunt.x : s.cast.x;
  c.save();
  c.globalAlpha = Math.min(0.9, s.ultimate * 1.8);
  if (monster === 'cinderjaw') eruption(c, x, progress, !!s.hunt, reduced);
  else if (monster === 'voidveil') warp(c, s.cast, progress, reduced);
  else if (monster === 'frostfang') {
    const height = reduced ? 50 : 82 * Math.sin(Math.PI * Math.sqrt(progress));
    for (let i = -8; i <= 8; i++) {
      const at = x + i * (s.hunt ? 10 : 29);
      const size = height * (1 + 0.3 * Math.sin(i * 9));
      if (Math.abs(i) % 2 === 0) glow(c, at, -13, 52, color);
      crystal(c, at, 1, i * 0.075, size);
    }
  } else if (monster === 'skullwing') lightningHits(c, x, progress, reduced);
  c.restore();
}
