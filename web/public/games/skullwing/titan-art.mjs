import { titans, specials, skins } from './hunt.mjs';
const atlas = new Image();
atlas.src = new URL('./titans.webp', import.meta.url).href;
export function loadTitan() {
  if (atlas.complete && !atlas.naturalWidth) atlas.src = new URL('./titans.webp', import.meta.url).href;
  return atlas.decode();
}
// Foot anchors and silhouettes differ across the nine painted poses.
const frames = [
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
export function drawAura(c, s, reduced) {
  const a = s.actor,
    color = skins[s.skin || 0][2];
  if (!s.skin && !s.ultimate) return;
  c.save();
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
export function drawSpecial(c, s, reduced) {
  if (!s.ultimate) return;
  const a = s.actor,
    color = specials[s.monster][2],
    progress = 1 - s.ultimate,
    t = reduced ? 0 : Math.floor(s.time * 12);
  const x = s.hunt ? s.hunt.x : a.x;
  c.save();
  c.globalAlpha = Math.min(0.9, s.ultimate * 1.8);
  if (s.monster === 'skullwing') {
    for (let i = -2; i <= 2; i++)
      if (progress > Math.abs(i) * 0.12) {
        const bx = x + i * 97;
        bolt(c, bx, -45, t + i, color);
        glow(c, bx, -42, 70, color);
      }
  } else if (s.monster === 'nacho') {
    for (let i = 0; i < 3; i++) {
      const radius = Math.max(1, 350 * progress - 35 * i);
      ring(c, a.x, 0, radius, radius * 0.21, color, 5 - i);
      for (const d of [-1, 1]) glow(c, a.x + radius * d, -10, 45, color);
    }
  } else
    for (let i = -3; i <= 3; i++) {
      const k = Math.min(1, progress * 2.2 - Math.abs(i) * 0.19);
      const bx = x + i * 73 + (1 - k) * 100,
        by = -36 - 455 * (1 - k);
      glow(c, bx, by, 60, color);
      c.save();
      c.translate(bx, by);
      c.rotate(t * 0.24);
      c.fillStyle = '#fff0ac';
      c.beginPath();
      for (let j = 0; j < 10; j++) {
        const r = j % 2 ? 9 : 22;
        c.lineTo(Math.sin(0.628 * j) * r, Math.cos(0.628 * j) * r);
      }
      c.fill();
      c.restore();
    }
  c.restore();
}
