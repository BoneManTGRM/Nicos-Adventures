import { churroPosition } from './hunt.mjs';
import { challengerImage } from './fighters.mjs';
import { drawChurro } from './pip.mjs';

const tau = Math.PI * 2;
const unit = n => Math.min(1, Math.max(0, n));
const ease = n => unit(n) ** 2 * (3 - 2 * unit(n));

function haze(c, x, y, r, color) {
  const fill = c.createRadialGradient(x, y, 0, x, y, r);
  fill.addColorStop(0, color + 'bd');
  fill.addColorStop(.5, color + '68');
  fill.addColorStop(1, color + '00');
  c.fillStyle = fill;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
}
function ring(c, r, height, color, width = 1.4) {
  c.beginPath();
  c.ellipse(0, 0, r, height, 0, 0, tau);
  c.lineWidth = width;
  c.strokeStyle = color;
  c.stroke();
}
function flare(c, x, y, r, color) {
  c.beginPath();
  c.moveTo(x, y - r);
  c.lineTo(x + r * .22, y - r * .18);
  c.lineTo(x + r * .75, y);
  c.lineTo(x + r * .15, y + r * .16);
  c.lineTo(x, y + r);
  c.lineTo(x - r * .15, y + r * .16);
  c.lineTo(x - r * .75, y);
  c.lineTo(x - r * .22, y - r * .18);
  c.closePath();
  c.fillStyle = color;
  c.fill();
}

// The same runes appear on the blast and on the smaller ward that remains
// after the flash. Cache the paths so the rotating band is cheap to draw.
let symbols;
function runes(c, r, size, count, spin) {
  symbols ??= [
    'M-4 -5L0 -8L4 -5M0 -8V8M-4 3L0 7L4 3',
    'M0 -8L5 0L0 8L-5 0ZM0 -3V3',
    'M-4 -6L3 -1L-3 4M3 -8V8',
    'M-5 4L0 0L5 4M0 -8V8M-5 -6L0 -1L5 -6'
  ].map(d => new Path2D(d));
  c.save();
  c.rotate(spin);
  c.strokeStyle = '#d3ffed';
  c.lineWidth = 1.8;
  for (let i = 0; i < count; i++) {
    c.rotate(tau / count);
    c.save();
    c.translate(0, -r);
    c.scale(size, size);
    c.stroke(symbols[i % symbols.length]);
    c.restore();
  }
  c.restore();
}

function runebreak(c, s, p, reduced) {
  const x = s.hunt ? s.hunt.x : s.cast.x;
  const y = s.hunt ? 0 : -s.cast.y;
  const turn = reduced ? 0 : p;
  c.save();
  c.translate(x, y - 79);
  c.scale(.72 + .28 * ease(p * 6), .72 + .28 * ease(p * 6));
  haze(c, 0, 0, 157, '#00d5a7');
  ring(c, 106, 106, '#062c45', 16);
  ring(c, 114, 114, '#56ffdc', 3);
  ring(c, 98, 98, '#fcf5b7', 2);
  runes(c, 106, .76, 28, -turn * .9);
  for (let i = 0; i < 8; i++) {
    c.rotate(tau / 8);
    flare(c, 0, -123, i % 2 ? 14 : 26, '#9dffee');
  }
  c.restore();
  c.save();
  c.translate(x, y);
  const wave = 42 + 184 * (1 - (1 - p) ** 4);
  ring(c, wave, wave * .11, '#0bfed6', 6 * (1 - p));
  ring(c, wave, wave * .11, '#fffec4');
  // Erupting pillars split into smaller arcs on either side of the seal.
  for (const dir of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const k = unit((p - i * .062) * 1.32);
      const h = (i % 2 ? 116 : 164) * Math.sin(Math.sqrt(k) * Math.PI);
      if (h < 1) continue;
      c.save();
      c.scale(dir, 1);
      c.translate(84 + i * 39, 0);
      c.rotate(.16 + i * .04);
      const g = c.createLinearGradient(0, -h, 0, 0);
      g.addColorStop(0, '#31ffe500');
      g.addColorStop(.69, '#27e9cd99');
      g.addColorStop(1, '#eeffbe');
      c.fillStyle = g;
      c.fillRect(-10, -h, 20, h);
      flare(c, 0, -h * .79, 19, '#d5fff7');
      flare(c, -11, -h * .44, 6, '#ffed90');
      c.restore();
    }
  }
  c.restore();
}

function ward(c, s, reduced) {
  const a = s.runeOwner;
  const broken = s.runeShatter > 0;
  const k = broken ? 1 - s.runeShatter / .42 : 0;
  const t = reduced ? 0 : s.time;
  c.save();
  c.translate(a.x, -a.y - 74);
  c.globalAlpha = (1 - k) * .85;
  if (!broken) {
    ring(c, 78, 82, '#4dfed855', 2.5);
    ring(c, 75, 79, '#89fff733');
  }
  for (let i = 0; i < 6; i++) {
    c.save();
    c.rotate(t * .42 + i * tau / 6);
    c.translate(0, -80 - 58 * k);
    c.rotate(k * 5);
    c.fillStyle = '#073943ce';
    c.strokeStyle = '#42ffde';
    c.beginPath();
    for (let v = 0; v < 6; v++) c.lineTo(Math.cos(v * tau / 6) * 12, Math.sin(v * tau / 6) * 9);
    c.closePath();
    c.fill();
    c.stroke();
    flare(c, 0, 0, 6, '#ccfffa');
    c.restore();
  }
  c.restore();
}

// Changing radius and height along each spiral makes a whole funnel, with
// the bright leading edges rotating at a different speed than the debris.
function vortex(c, s, p, reduced) {
  const t = reduced ? 0 : p * tau * 2;
  const strength = .66 + .34 * Math.sin(Math.PI * Math.sqrt(p));
  c.translate(s.hunt ? s.hunt.x : s.cast.center, s.hunt ? 0 : -s.cast.y * .75);
  c.scale(strength, strength);
  haze(c, 0, -134, 148, '#621cff');
  ring(c, 53, 10, '#83fff5', 3);
  for (let i = 0; i < 2; i++) {
    const pass = i * Math.PI + t;
    const ribbon = c.createLinearGradient(0, 0, 0, -285);
    ribbon.addColorStop(0, '#ff92ef');
    ribbon.addColorStop(.46, '#9e28f4b0');
    ribbon.addColorStop(.85, '#6d34ed90');
    ribbon.addColorStop(1, '#5a24cb00');
    const line = new Path2D();
    const strip = new Path2D();
    for (let j = 0; j <= 100; j++) {
      const k = j / 100, angle = pass - k * tau * 3.3;
      const r = 14 + 131 * k ** 1.65;
      const x = r * Math.cos(angle) + 22 * Math.sin(4 * k - t * .5);
      const y = -286 * k + r * Math.sin(angle) * .17;
      line.lineTo(x, y);
      strip.lineTo(x, y);
    }
    for (let j = 100; j >= 0; j--) {
      const k = j / 100, angle = pass - k * tau * 3.3;
      const r = 14 + 131 * k ** 1.65;
      strip.lineTo(r * Math.cos(angle) + 22 * Math.sin(4 * k - t * .5),
        -286 * k + r * Math.sin(angle) * .17 - 21 - 17 * k);
    }
    c.fillStyle = ribbon;
    c.fill(strip);
    c.strokeStyle = '#a235ff94';
    c.lineWidth = 9;
    c.stroke(line);
    c.strokeStyle = i ? '#d7b7ff' : '#94ffed';
    c.lineWidth = 2.6;
    c.stroke(line);
  }
  if (!reduced) for (let i = 0; i < 26; i++) {
    const k = (p * 1.6 + i * .618) % 1;
    const a = i * 5 + t * (1 + i % 3 * .2);
    const x = Math.cos(a) * (55 + k * 110);
    c.save();
    c.translate(x, -k * 260);
    c.rotate(a * 2);
    if (i % 3) {
      c.fillStyle = i % 2 ? '#452862' : '#83598a';
      c.fillRect(-5, -4, 10, 8);
      c.fillStyle = '#f1d5ff';
      c.fillRect(-5, -4, 10, 2);
    } else flare(c, 0, 0, 9, '#a1ffdf');
    c.restore();
  }
}

function paw(c, x, y, size, tilt) {
  c.save();
  c.translate(x, y);
  c.rotate(tilt);
  c.scale(size, size);
  c.fillStyle = '#ffdf62';
  c.strokeStyle = '#943105';
  c.lineWidth = 1.4;
  c.beginPath();
  c.ellipse(0, 4, 7, 5.7, 0, 0, tau);
  for (let i = 0; i < 4; i++) {
    const angle = (i - 1.5) * .68;
    const dx = Math.sin(angle) * 10, dy = 2 - Math.cos(angle) * 11;
    c.moveTo(dx, dy);
    c.ellipse(dx, dy, 2.65, 3.6, angle, 0, tau);
  }
  c.stroke();
  c.fill();
  c.restore();
}

export function pawImpact(c, k, dir, reduced) {
  c.save();
  c.scale(dir, 1);
  const r = 24 + 51 * Math.sqrt(k);
  ring(c, r, r * .24, '#ffee89', 5 * (1 - k));
  if (!reduced) {
    for (let i = 0; i < 14; i++) {
      const a = (i + .5) * Math.PI / 14;
      c.save();
      c.translate(Math.cos(a) * r * 1.23, -Math.sin(a) * r - 9);
      c.rotate(i + k * 4);
      c.fillStyle = ['#ff4a64', '#ffdb34', '#69ffd1'][i % 3];
      c.fillRect(-2, -4, 4, 9);
      c.restore();
    }
  }
  paw(c, -r * .86, -r - 9, 1 + k * .22, -.42);
  c.restore();
}

function rush(c, s, p, reduced) {
  const image = challengerImage('pip');
  if (!image?.naturalWidth) return;
  const { x, y, face, arc } = churroPosition(s, p);
  const charge = ease(p * 10) * ease((1 - p) * 10);
  if (!reduced) {
    // Sample the actual pounce path to trail a tricolor streak over the arc.
    const trail = [];
    for (let i = 0; i < 10; i++) trail.push(churroPosition(s, p - i * .011));
    c.lineCap = 'round';
    for (let j = -1; j <= 1; j++) {
      c.strokeStyle = ['#23df9c', '#fff9c6', '#ff3346'][j + 1];
      for (let i = 1; i < trail.length; i++) {
        const v = 1 - i / trail.length;
        c.lineWidth = 9 * v;
        c.globalAlpha = .91 * charge * v;
        c.beginPath();
        c.moveTo(trail[i - 1].x, -trail[i - 1].y - 34 + 10 * j);
        c.lineTo(trail[i].x, -trail[i].y - 34 + 10 * j);
        c.stroke();
      }
    }
    c.globalAlpha = 1;
  }
  c.translate(x, -y);
  c.scale(face, 1);
  const size = 1 + charge * .45;
  c.scale(size, size);
  c.translate(0, -31);
  haze(c, 0, 0, 62, '#ff9717');
  if (!reduced) {
    const tangent = y - churroPosition(s, p - .014).y;
    c.rotate(-Math.max(-.35, Math.min(.35, tangent * .026)) * charge);
    for (let i = 0; i < 9; i++) {
      const a = tau * (p * 1.65 + i / 9);
      flare(c, 41 * Math.cos(a), 39 * Math.sin(a), (i % 2 ? 5 : 9) * charge, '#fff899');
    }
  }
  c.translate(0, 31);
  drawChurro(c, s.time, reduced, image, true, arc);
}

export function behindChallengers(c, s, reduced) {
  if (!s.ultimate) return;
  const p = 1 - s.ultimate;
  c.save();
  c.globalAlpha = Math.min(1, p * 16, s.ultimate * 4);
  if (s.cast.monster === 'axel') runebreak(c, s, p, reduced);
  if (s.cast.monster === 'crocwing') vortex(c, s, p, reduced);
  c.restore();
}

export function inFrontOfChallengers(c, s, reduced) {
  if (s.runeShield || s.runeShatter) ward(c, s, reduced);
  if (!s.ultimate || s.cast.monster !== 'pip') return;
  c.save();
  rush(c, s, 1 - s.ultimate, reduced);
  c.restore();
}

// In a narrow city view, frame Pip and all five landing points together.
// The camera returns to its normal position on Churro's final leap.
export function rushView(s, width, height) {
  if (!s.ultimate || s.run || s.hunt) return null;
  if (s.cast.monster === 'nico') {
    // Frame both ends of the breath and follow Nico if he runs past them.
    const left = Math.min(s.cast.center - 195, s.actor.x - 88);
    const right = Math.max(s.cast.center + 195, s.actor.x + 88);
    const k = ease((1 - s.ultimate) / .31) * ease(s.ultimate / .2);
    const scale = Math.min(1, width / Math.max(536, right - left), height / Math.max(374, (s.actor.y + 196) / .75));
    return { midpoint: (left + right) / 2, k, scale: 1 + (scale - 1) * k };
  }
  if (s.cast.monster !== 'pip') return null;
  const { cast, actor } = s;
  let left = Math.min(cast.start.x, actor.x), right = Math.max(cast.start.x, actor.x);
  for (const target of cast.pounces) {
    left = Math.min(left, target.x);
    right = Math.max(right, target.x);
  }
  const k = ease((1 - s.ultimate) / .15) * ease(s.ultimate / .19);
  const scale = Math.min(1, width / (right - left + 113), height * .77 / (actor.y + 195));
  return { midpoint: (left + right) / 2, k, scale: 1 + (scale - 1) * k };
}
