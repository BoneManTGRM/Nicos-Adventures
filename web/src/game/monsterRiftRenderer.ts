import { clearSight, PILLARS, RIFT_EXIT, RIFT_HEIGHT, RIFT_WIDTH } from './monsterRift';
import type { RiftState } from './monsterRift';
const THEMES = [
  ['#122b46', '#28415a', '#77dccc'],
  ['#2e244a', '#4b375c', '#dcc480'],
  ['#172e4f', '#314567', '#bdacf1'],
];
let cached: { level: number; art: HTMLCanvasElement } | null = null;
export function releaseRiftArt() {
  if (cached) {
    cached.art.width = cached.art.height = 1;
    cached = null;
  }
}
function circle(c: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fillStyle = fill;
  c.fill();
}
function background(level: number): HTMLCanvasElement {
  if (cached?.level === level) return cached.art;
  releaseRiftArt();
  const art = document.createElement('canvas');
  art.width = RIFT_WIDTH;
  art.height = RIFT_HEIGHT;
  const c = art.getContext('2d')!,
    [base, tile, accent] = THEMES[level - 1];
  c.fillStyle = base;
  c.fillRect(0, 0, art.width, art.height);
  c.strokeStyle = tile;
  c.lineWidth = 1;
  for (let x = 0; x < art.width; x += 64)
    for (let y = 0; y < art.height; y += 64) {
      c.strokeRect(x, y, 64, 64);
      if ((x + y) % 128 === 0) {
        c.fillStyle = tile + '44';
        c.fillRect(x + 2, y + 2, 60, 60);
      }
    }
  const glow = c.createRadialGradient(480, 306, 15, 480, 306, 580);
  glow.addColorStop(0, accent + '27');
  glow.addColorStop(1, '#02082388');
  c.fillStyle = glow;
  c.fillRect(0, 0, 960, 640);
  for (let i = 0; i < 110; i++)
    circle(c, 39 + ((i * 713) % 885), 40 + ((i * i * 41) % 560), (i % 3) + 0.6, accent + '38');
  for (const radius of [121, 128, 168, 284]) ring(c, 480, 320, radius, accent + '35', 2);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    c.save();
    c.translate(480 + 147 * Math.cos(a), 320 + 147 * Math.sin(a));
    c.rotate(a);
    diamond(c, 0, 0, 9, accent + '77');
    c.restore();
  }
  c.strokeStyle = accent;
  c.lineWidth = 4;
  c.strokeRect(20, 20, 920, 600);
  c.strokeStyle = accent + '55';
  c.lineWidth = 2;
  c.strokeRect(28, 28, 904, 584);
  for (const p of PILLARS) {
    c.fillStyle = '#06142266';
    c.beginPath();
    c.ellipse(p.x, p.y + 30, 48, 20, 0, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      c.lineTo(p.x + Math.cos(a) * p.r, p.y + Math.sin(a) * p.r);
    }
    c.closePath();
    c.fillStyle = tile;
    c.fill();
    c.strokeStyle = accent;
    c.lineWidth = 3;
    c.stroke();
    for (let i = -1; i <= 1; i++) {
      c.save();
      c.translate(p.x + i * 17, p.y - 16 + Math.abs(i) * 18);
      c.rotate(i * 0.52);
      const r = i ? 21 : 39;
      if (level === 2) {
        for (let n = 0; n < 5; n++) {
          c.rotate((2 * Math.PI) / 5);
          circle(c, 0, r * 0.44, r * 0.34, '#f1aeea');
        }
        circle(c, 0, 0, r * 0.26, accent);
      } else {
        diamond(c, 0, 0, r, accent);
        c.fillStyle = '#ffffff99';
        c.beginPath();
        c.moveTo(0, -r);
        c.lineTo(-r * 0.55, 0);
        c.lineTo(0, r * 0.38);
        c.fill();
        c.fillStyle = '#26367888';
        c.beginPath();
        c.moveTo(0, r);
        c.lineTo(r * 0.55, 0);
        c.lineTo(0, -r * 0.4);
        c.fill();
      }
      c.restore();
    }
  }
  for (let i = 0; i < 8; i++) {
    const x = 70 + i * 116;
    c.strokeStyle = accent + '77';
    c.beginPath();
    c.moveTo(x, 32);
    c.lineTo(x + 12, 44);
    c.lineTo(x, 56);
    c.lineTo(x - 12, 44);
    c.closePath();
    c.stroke();
  }
  cached = { level, art };
  return art;
}
type C = CanvasRenderingContext2D;
function ring(c: C, x: number, y: number, r: number, color: string, width = 3) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.stroke();
}
function diamond(c: C, x: number, y: number, r: number, color: string) {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(x, y - r);
  c.lineTo(x + r * 0.55, y);
  c.lineTo(x, y + r);
  c.lineTo(x - r * 0.55, y);
  c.fill();
}
function hatchling(c: C, x: number, y: number, t: number) {
  c.save();
  c.translate(x, y);
  circle(c, 0, 0, 35, '#ffd66626');
  ring(c, 0, 0, 31 + Math.sin(t * 4) * 2, '#ffdc76', 2);
  c.translate(0, Math.sin(t * 4) * 3);
  for (const side of [-1, 1]) {
    circle(c, side * 14, -14, 8, '#ffb555');
    circle(c, side * 20, 7, 7, '#fffbea');
  }
  circle(c, 0, 0, 21, '#ffbc4e');
  circle(c, 0, -3, 19, '#fff092');
  for (const side of [-1, 1]) {
    circle(c, side * 8, -4, 3.5, '#142340');
    circle(c, side * 12, 3, 3, '#ff997a');
  }
  diamond(c, 0, 3, 6, '#e36f2f');
  diamond(c, 0, -42, 8, '#fff7ae');
  c.restore();
}
export function drawRift(c: C, s: RiftState, w: number, h: number, reduced = false) {
  const t = reduced ? 0 : s.time;
  const scale = Math.min(1.2, Math.max(0.68, Math.min(Math.max(w / 960, 0.88), h / 660))),
    vw = w / scale,
    vh = h / scale;
  const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
  const x = vw >= RIFT_WIDTH ? (RIFT_WIDTH - vw) / 2 : clamp(s.player.x - vw / 2, 0, RIFT_WIDTH - vw),
    y = vh >= RIFT_HEIGHT ? (RIFT_HEIGHT - vh) / 2 : clamp(s.player.y - vh / 2, 0, RIFT_HEIGHT - vh);
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.fillStyle = '#081624';
  c.fillRect(0, 0, w, h);
  c.setTransform(scale, 0, 0, scale, -x * scale, -y * scale);
  c.drawImage(background(s.level), 0, 0);
  if (s.eclipse) {
    c.fillStyle = '#6b114c3d';
    c.fillRect(0, 0, 960, 640);
    c.strokeStyle = '#f997bd';
    c.lineWidth = 3;
    c.strokeRect(20, 20, 920, 600);
  }
  const exit = RIFT_EXIT;
  c.save();
  c.translate(exit.x, exit.y);
  c.scale(1, 0.64);
  circle(c, 0, 0, 45, s.portal ? '#31d7c0' : '#091836');
  ring(c, 0, 0, 44, s.portal ? '#affff9' : '#6181a8', 5);
  if (s.portal) for (let i = 0; i < 3; i++) ring(c, 0, 0, ((t * 32 + i * 17) % 50) + 2, '#caffef', 2);
  c.restore();
  for (let i = 0; i < 3; i++)
    diamond(c, exit.x + (i - 1) * 19, exit.y, 11, s.rescued > (s.level - 1) * 3 + i ? '#fff081' : '#526692');
  for (const p of s.pickups) {
    if (p.kind === 'baby') hatchling(c, p.x, p.y, t + p.id);
    else if (p.kind === 'heart') {
      circle(c, p.x, p.y, 23, '#69ffc620');
      ring(c, p.x, p.y, 20, '#69ffc680', 2);
      c.fillStyle = '#83ffbe';
      c.fillRect(p.x - 5, p.y - 14, 10, 28);
      c.fillRect(p.x - 14, p.y - 5, 28, 10);
    } else {
      diamond(c, p.x, p.y, 14, '#ffb447');
      diamond(c, p.x, p.y - 3, 9, '#fff5af');
    }
  }
  for (const e of s.enemies) {
    const r = e.boss ? 42 : 22,
      bob = Math.sin(t * 3 + e.id) * 3,
      angry = e.boss && e.hp <= e.maxHp / 2;
    c.save();
    c.translate(e.x, e.y);
    if (e.clock < 0.64 && clearSight(e, s.player)) {
      ring(c, 0, 0, r + 6 + Math.max(0, e.clock) * 20, '#ff9e82', 3);
      c.rotate(Math.atan2(s.player.y - e.y, s.player.x - e.x));
      diamond(c, r + 13, 0, 9, '#fff0ad');
      c.restore();
      c.save();
      c.translate(e.x, e.y);
    }
    circle(c, 0, 12, r, '#030b2044');
    c.translate(0, bob);
    const color = e.flash
      ? '#fff0ab'
      : angry
        ? '#ff677d'
        : e.boss
          ? '#a577ff'
          : e.style === 'fan'
            ? '#fa7595'
            : '#ad8cff';
    for (const d of [-1, 1]) {
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(d * r * 0.3, -r * 0.5);
      c.lineTo(d * r * (e.style === 'fan' ? 1.6 : 1), -r * 1.18);
      c.lineTo(d * r, -r * 0.02);
      c.fill();
    }
    circle(c, 0, 0, r, color);
    circle(c, -r * 0.13, -r * 0.18, r * 0.79, '#ffffff26');
    for (const d of [-1, 1]) {
      circle(c, d * r * 0.36, -4, r * 0.25, '#fff');
      circle(c, d * r * 0.32, -3, r * 0.135, '#17203b');
    }
    c.strokeStyle = '#3b2354';
    c.lineWidth = 3;
    c.beginPath();
    c.arc(0, 5, r * 0.25, 0, Math.PI);
    c.stroke();
    c.fillStyle = '#15273b';
    c.fillRect(-r, -r - 16, r * 2, 6);
    c.fillStyle = '#ffe09b';
    c.fillRect(-r, -r - 16, r * 2 * Math.max(0, e.hp / e.maxHp), 6);
    if (e.boss) {
      c.fillStyle = '#ffce58';
      c.beginPath();
      c.moveTo(-23, -34);
      c.lineTo(-33, -53);
      c.lineTo(-8, -42);
      c.lineTo(0, -55);
      c.lineTo(8, -42);
      c.lineTo(33, -53);
      c.lineTo(23, -34);
      c.fill();
    }
    c.restore();
  }
  for (const b of s.bolts) {
    const color = b.friendly ? (s.surge ? '#7bffeb' : '#ffdf76') : '#ff6798';
    if (!reduced)
      for (let i = 3; i > 0; i--)
        circle(c, b.x - b.vx * 0.016 * i, b.y - b.vy * 0.016 * i, 7 - i, color + '88');
    circle(c, b.x, b.y, b.friendly ? 8 : 11, color);
    circle(c, b.x - 2, b.y - 2, b.friendly ? 5 : 4, '#fff7e9');
  }
  if (s.invulnerable > 0) ring(c, s.player.x, s.player.y - 18, 49, '#8bf2dd');
  if (s.powerFlash > 0 && !reduced)
    ring(c, s.player.x, s.player.y, 185 * (1 - s.powerFlash / 0.5), '#fae8ad');
  for (const fx of s.effects) {
    c.globalAlpha = Math.min(1, (0.68 - fx.age) * 4);
    if (!reduced)
      for (let i = 0; i < 9; i++) {
        const a = (i * 2 * Math.PI) / 9,
          d = 16 + fx.age * 94;
        diamond(c, fx.x + Math.cos(a) * d, fx.y + Math.sin(a) * d, 9 - fx.age * 10, fx.color);
      }
    if (fx.points) {
      c.font = 'bold 24px system-ui';
      c.textAlign = 'center';
      c.lineWidth = 5;
      c.strokeStyle = '#0e1a37';
      c.fillStyle = fx.color;
      const label = '+' + fx.points,
        top = Math.max(30, fx.y - 55 - (reduced ? 0 : fx.age * 60));
      c.strokeText(label, fx.x, top);
      c.fillText(label, fx.x, top);
    }
    c.globalAlpha = 1;
  }
  // Keep objectives visible on narrow or landscape displays.
  const babies = s.pickups.filter((p) => p.kind === 'baby');
  for (const p of s.portal ? [exit] : babies.length ? babies : s.enemies) {
    const px = clamp(p.x, x + 22, x + vw - 22),
      py = clamp(p.y, y + 24, y + vh - 24);
    if (px === p.x && py === p.y) continue;
    c.save();
    c.translate(px, py);
    c.rotate(Math.atan2(p.y - py, p.x - px));
    circle(c, 0, 0, 18, '#071731da');
    c.fillStyle = s.portal ? '#80ffec' : babies.length ? '#ffe580' : '#ef9cff';
    c.beginPath();
    c.moveTo(12, 0);
    c.lineTo(-8, -10);
    c.lineTo(-4, 0);
    c.lineTo(-8, 10);
    c.fill();
    c.restore();
  }
  c.setTransform(1, 0, 0, 1, 0, 0);
  return { scale, x, y };
}
