import { dragonDuration, dragonFire, dragonHits } from './hunt.mjs';

const tau = Math.PI * 2;
const clamp = (x, min, max) => Math.max(min, Math.min(x, max));
function ease(x) {
  const k = clamp(x, 0, 1);
  return k * k * (3 - 2 * k);
}

let sprite, parts;
export function dragonArt(retry = false) {
  if (!sprite || (retry && sprite.complete && !sprite.naturalWidth)) {
    sprite = new Image();
    sprite.decoding = 'async';
    sprite.src = new URL('./fire-dragon.webp', import.meta.url).href;
  }
  return sprite;
}

// Separate the overlapping scales of the Moonpaw painting just once. Store
// each hinge in the original 640 x 374 space to keep its two sides aligned.
function prepare(image) {
  function tile(x, y, w, h, outline, shade) {
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    const g = cv.getContext('2d');
    g.translate(-x, -y);
    if (outline) g.clip(new Path2D(outline));
    g.drawImage(image, x, y, w, h, x, y, w, h);
    if (shade) {
      g.globalCompositeOperation = 'source-atop';
      g.fillStyle = '#2a092888';
      g.fillRect(x, y, w, h);
    }
    return { cv, x, y };
  }
  const wing = 'M0 0H155Q265 13 331 88Q371 99 371 132L353 119Q323 187 419 229L408 251Q318 213 294 238L267 216H0Z';
  return {
    wing: tile(0, 0, 425, 254, wing),
    second: tile(0, 0, 425, 254, wing, true),
    tail: [
      tile(160, 218, 105, 110, 'M160 222H266V286L208 324H160Z'),
      tile(77, 220, 97, 110),
      tile(0, 224, 88, 150),
    ],
    belly: tile(194, 173, 329, 158, 'M194 245L257 219L296 233Q322 215 372 233L412 200L490 185L523 229L502 286Q458 329 401 328L337 324L231 309L194 288Z'),
    backFoot: tile(199, 227, 145, 128, 'M199 353V321L232 312L247 281L267 285Q269 235 313 243Q357 247 335 287Q316 317 261 315Q258 351 234 355Z'),
    foreFoot: tile(337, 232, 110, 132, 'M347 362V330L375 329L341 297L359 282L387 264L376 251Q402 225 420 236Q462 258 419 295L401 301L389 296L408 331L393 362Z'),
    farFore: tile(399, 317, 55, 51, 'M399 367L410 331L453 319V367Z'),
    farBack: tile(246, 303, 84, 54, 'M246 357Q274 316 277 314L330 306L303 357Z'),
    skull: tile(427, 122, 213, 156, 'M427 122H640V256L591 250L559 234L529 265L491 271Q428 248 438 190Z'),
    jaw: tile(519, 224, 102, 74, 'M519 259L545 231Q565 223 586 248L621 257V298H549Z'),
  };
}

function paint(c, tile, x, y, angle = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.drawImage(tile.cv, tile.x - x, tile.y - y);
  c.restore();
}
function halo(c, x, y, radius, rgb, alpha = 1) {
  if (alpha <= 0 || radius <= 0) return;
  const g = c.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, rgb);
  g.addColorStop(1, rgb + '00');
  c.save();
  c.globalAlpha *= alpha;
  c.fillStyle = g;
  c.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  c.restore();
}

function wing(c, panel, phase, far) {
  const beat = Math.sin(phase);
  c.save();
  c.translate(far ? 424 : 392, 230);
  c.rotate((far ? .03 : -.2) + .35 * beat);
  // Delay the outer membrane's fold slightly behind the shoulder stroke.
  c.transform(far ? .76 : 1, .08 * Math.cos(phase), 0, .8 + .16 * Math.sin(phase - .8), 0, 0);
  c.drawImage(panel.cv, -392, -230);
  c.restore();
}

function creature(c, art, pose) {
  const { beat, pitch, look, jaw, fire, scale, x, y, face } = pose;
  c.save();
  c.translate(x, y);
  c.scale(face * scale, scale);
  c.rotate(pitch);
  c.translate(-476, -233);
  wing(c, art.second, beat - .62, true);
  c.save();
  for (let i = 0; i < 3; i++) {
    const px = [232, 168, 82][i], py = [279, 281, 267][i];
    c.translate(px, py);
    c.rotate((.12 + .035 * i) * Math.sin(beat * .63 - i * .83));
    c.translate(-px, -py);
    const t = art.tail[i];
    c.drawImage(t.cv, t.x, t.y);
  }
  c.restore();
  paint(c, art.farBack, 293, 318, .11 * Math.sin(beat + .45));
  paint(c, art.farFore, 426, 326, .18 * Math.sin(beat));
  wing(c, art.wing, beat, false);
  paint(c, art.belly, 396, 245);
  paint(c, art.backFoot, 309, 269, .17 * Math.cos(beat * .77));
  paint(c, art.foreFoot, 407, 267, -.3 * jaw + .16 * Math.sin(beat - .87));

  c.translate(476, 233);
  c.rotate(look - pitch);
  c.translate(-476, -233);
  const gape = -.3 + jaw * .55;
  c.fillStyle = '#591121';
  c.beginPath();
  c.moveTo(546, 216);
  c.lineTo(601, 230);
  c.lineTo(586, 247 + jaw * 24);
  c.lineTo(530, 258);
  c.fill();
  paint(c, art.jaw, 551, 238, gape);
  paint(c, art.skull, 476, 233);
  c.globalCompositeOperation = 'lighter';
  halo(c, 577, 215, 11 + 11 * jaw, '#ffaf20', .62);
  halo(c, 592, 246, 21 + 19 * jaw, '#ff6816', fire);
  c.restore();
}

// Sample a curved jet from the open jaws to the same point as the hit test.
// The flow ripples outwards, curling into wisps along the two edges.
function breath(c, origin, target, angle, face, t, reach, power, reduced) {
  if (power <= 0 || reach <= 0) return;
  const dx = target.x - origin.x, dy = target.y - origin.y;
  const length = Math.hypot(dx, dy);
  const bow = length * .56;
  const bx = face * Math.cos(angle) * bow - dx * .5;
  const by = Math.sin(angle) * bow - dy * .5;
  const width = clamp(length * .22, 28, 65) * power;
  const n = 38;
  const curve = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n * reach, arc = 2 * u * (1 - u);
    const x = origin.x + u * dx + arc * bx, y = origin.y + u * dy + arc * by;
    const vx = dx + (2 - 4 * u) * bx, vy = dy + (2 - 4 * u) * by;
    const radius = (5 + width * u) * (1 - ease((i / n - .8) * 5) * .98);
    const normal = radius / Math.max(1, Math.hypot(vx, vy));
    curve.push({ x, y, nx: -vy * normal, ny: vx * normal, u });
  }
  c.save();
  c.globalAlpha *= power;
  for (const [size, start, middle, end] of [
    [1.28, '#ff7718', '#ff3811b0', '#f7411700'],
    [.93, '#ffb51e', '#ff6608', '#ff3a07'],
    [.64, '#fff6ae', '#ffce30', '#ff9822'],
    [.29, '#ffffff', '#fffbd7', '#ffea76'],
  ]) {
    const g = c.createLinearGradient(origin.x, origin.y, target.x, target.y);
    g.addColorStop(0, start);
    g.addColorStop(.58, middle);
    g.addColorStop(1, end);
    c.fillStyle = g;
    c.beginPath();
    for (const side of [-1, 1]) {
      for (let i = 0; i <= n; i++) {
        const p = curve[side === -1 ? i : n - i];
        const wave = p.u * 18 - t * 22 + size * 8 + side * 1.9;
        const spread = side * size * (1 + .16 * Math.cos(wave) + .13 * Math.sin(wave * 1.73));
        c.lineTo(p.x + p.nx * spread, p.y + p.ny * spread);
      }
    }
    c.fill();
    // Pointed tongues peel away from the core and curl against the flow.
    if (size >= 1) continue;
    for (let i = 0; i < 12; i++) {
      const k = (i * .619 + t * .98) % 1;
      const q = k * n, j = Math.floor(q), f = q - j;
      const a = curve[j], b = curve[j + 1];
      const side = i % 2 ? size : -size;
      const x = (a.nx + (b.nx - a.nx) * f) * side, y = (a.ny + (b.ny - a.ny) * f) * side;
      const ox = a.x + (b.x - a.x) * f, oy = a.y + (b.y - a.y) * f;
      const drift = face * Math.sign(side);
      c.beginPath();
      c.moveTo(ox + x * .32, oy + y * .32);
      c.bezierCurveTo(ox + x * 1.26, oy + y * 1.26, ox + x * 1.5, oy + y * 1.5,
        ox + x * 1.36 - drift * y * 1.1, oy + y * 1.36 + drift * x * 1.1);
      c.quadraticCurveTo(ox + x * 1.6, oy + y * 1.6,
        ox + x * .32 + drift * y * .56, oy + y * .32 - drift * x * .56);
      c.fill();
    }
  }
  c.globalCompositeOperation = 'lighter';
  halo(c, origin.x, origin.y, 29, '#ff820e');
  const tip = curve[n];
  halo(c, tip.x, tip.y, 14 + 1.3 * width * reach, '#ff660f', .74);
  halo(c, tip.x, tip.y, 10 + .5 * width * reach, '#ffdd46', .94);
  for (let i = 0; i < n; i += 6) {
    const p = curve[i];
    halo(c, p.x, p.y, 24 + p.u * 1.4 * width, '#ff4113', .34);
  }
  if (!reduced) for (let i = 0; i < 43; i++) {
    const u = (i * .617 + t * 1.68) % 1;
    const k = u * n, j = Math.floor(k);
    const a = curve[j], b = curve[j + 1], f = k - j;
    const side = (i % 2 ? 1 : -1) * (1.4 + Math.sin(i * 13) * .58);
    const x = a.x + (b.x - a.x) * f + side * a.nx;
    const y = a.y + (b.y - a.y) * f + side * a.ny;
    c.strokeStyle = i % 3 ? '#ffac30' : '#fffca6';
    c.lineWidth = 1 + i % 3;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + (b.x - a.x), y + (b.y - a.y));
    c.stroke();
  }
  c.restore();
}

function impact(c, point, age, reduced, airborne) {
  if (age < 0 || age > .56) return;
  const p = reduced ? .34 : age / .56;
  c.save();
  c.translate(point.x, -point.y);
  if (airborne) c.scale(.74, .74);
  c.globalAlpha *= 1 - ease((age - .22) / .34);
  halo(c, 0, 0, 110, '#ff4514', .68);
  c.strokeStyle = '#ffad3490';
  c.lineWidth = 4 * (1 - p);
  c.beginPath();
  c.ellipse(0, 7, 20 + 82 * p, airborne ? 20 + 82 * p : 7 + 22 * p, 0, 0, tau);
  c.stroke();

  c.scale(.5 + ease(p * 3) * .6, 1);
  const plume = Math.sin(p * Math.PI);
  const g = c.createLinearGradient(0, 16, 0, -8 - plume * 63);
  g.addColorStop(0, '#fff2a9');
  g.addColorStop(.34, '#ffb513');
  g.addColorStop(.76, '#ff4912de');
  g.addColorStop(1, '#d6250c00');
  // A second, shorter row reveals the hot inner edge of the flames.
  for (let i = 0; i < 20; i++) {
    const x = (i % 10 - 4.5) * 10;
    const h = (42 + 28 * Math.sin(i * 7 + p * 11)) * plume * (i < 10 ? 1 : .54);
    const flow = Math.cos(i * 3 + p * 7) * 15;
    c.fillStyle = i < 10 ? g : '#ffef7a99';
    c.beginPath();
    c.moveTo(x - 10, 5);
    c.bezierCurveTo(x + flow - 22, -h * .35, x + 14, -h * .63, x + flow + 6, -h);
    c.bezierCurveTo(x + 18, -h * .74, x + flow + 20, -h * .42, x + 11, 5);
    c.quadraticCurveTo(x, 14 + plume * 12, x - 10, 5);
    c.fill();
  }
  c.globalCompositeOperation = 'lighter';
  halo(c, 0, 1, 49, '#ffad38', .87);
  if (!reduced) for (let i = 0; i < 26; i++) {
    const x = (28 + p * 87) * Math.sin(i * 14);
    const y = 11 - (56 + 53 * Math.sin(i * 9)) * 4 * p * (1 - p);
    c.strokeStyle = i % 2 ? '#ff9215' : '#ffe85f';
    c.lineWidth = i % 3 === 0 ? 2.2 : 1.25;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + x * .065, y + (p - .5) * 21);
    c.stroke();
  }
  c.restore();
}

export function drawDragon(c, s, reduced, v) {
  if (!s.ultimate || s.cast?.monster !== 'nico' || !dragonArt().naturalWidth) return;
  parts ??= prepare(sprite);
  const t = (1 - s.ultimate) * dragonDuration;
  const start = dragonHits[0], end = dragonHits.at(-1);
  const { width, height, camera, ground } = v;
  const face = s.hunt ? Math.sign(s.cast.center - s.cast.x) || s.cast.face : s.cast.face;
  const target = dragonFire(s);
  const fly = ease(t / .49), exit = ease((t - end) / (dragonDuration - end));
  // Keep the dragon hovering in reduced motion. The fire still tracks all
  // five hits so the telegraph and actual damage always agree.
  const sweep = reduced ? .5 : ease((t - start) / (end - start));
  const beat = reduced ? 0 : t * 10.5;
  const scale = Math.min(width * 1.08, height * 1.55) / 640;
  const entry = reduced ? 0 : (fly - 1) * .6 + exit * 1.4;
  const aim = reduced ? width / 2 : face === 1 ? target.x - camera : camera + width - target.x;
  const travel = s.hunt ? width * (.25 + .077 * sweep) :
    clamp(width * (.28 + .25 * sweep) + (aim - .5 * width) * .16, width * .19, width * .59);
  const x = camera + (face === 1 ? 0 : width) + face * (travel + entry * width);
  const y = -ground + height * .19 + scale * (reduced ? 0 : 11 * Math.sin(beat - .62) - 115 * (1 - fly) - exit * 157);
  const jaw = ease((t - .23) / .31) * (1 - ease((t - end) / .23));
  const fire = ease((t - .39) / .21) * (1 - ease((t - end) / .15));
  const pitch = reduced ? -.07 : -.2 + .055 * Math.sin(beat) + .38 * (1 - fly) - .28 * exit;
  const look = pitch + jaw * (clamp(Math.atan2(-target.y - y, (target.x - x) * face), .08, .82) - pitch);
  const mouth = { x: x + face * scale * (123 * Math.cos(look) - 15 * Math.sin(look)),
    y: y + scale * (123 * Math.sin(look) + 15 * Math.cos(look)) };
  c.save();
  c.globalAlpha *= ease(t / .24) * ease((dragonDuration - t) / .22);
  const shade = c.createLinearGradient(0, -ground, 0, height - ground);
  shade.addColorStop(0, '#130d2c9e');
  shade.addColorStop(.65, '#4c102847');
  shade.addColorStop(1, '#ff61242b');
  c.fillStyle = shade;
  c.fillRect(camera, -ground, width, height);
  halo(c, x, y, scale * 238, '#ff5218', .7);
  if (!reduced) {
    // Cinders stream behind the dragon, then linger as it climbs away.
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.translate(x, y);
    c.scale(face * scale, scale);
    for (let i = 0; i < 50; i++) {
      const age = (i * .61 + t * 1.3) % 1;
      const sx = 62 - 521 * age, sy = 21 + 172 * Math.sin(i * 77) - 38 * age;
      c.strokeStyle = i % 3 ? '#ff661cbb' : '#ffcf60aa';
      c.lineWidth = (1 - age) * 2 + .6;
      c.beginPath();
      c.moveTo(sx, sy);
      c.lineTo(sx - 7 - 5 * Math.cos(i * 3), sy + Math.sin(i) * 4);
      c.stroke();
    }
    c.restore();
  }
  creature(c, parts, { beat, pitch, look, jaw, fire, scale, x, y, face });
  breath(c, mouth, { x: target.x, y: -target.y }, look, face, reduced ? 0 : t, ease((t - .44) / (start - .44)), fire, reduced);
  for (const at of dragonHits) impact(c, dragonFire(s, at / dragonDuration), t - at, reduced, !!s.hunt);
  c.restore();
}
