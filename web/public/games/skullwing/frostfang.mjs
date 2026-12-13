import { carryAnchor } from './nacho-moves.mjs';
import { BITE, RELEASE } from './pedestrians.mjs';

const tau = 2 * Math.PI;
const mix = (a, b, t) => a + (b - a) * t;
const ease = v => {
  const t = Math.max(0, Math.min(1, v));
  return t * t * (3 - 2 * t);
};

// The first snow leopard in titans.webp faces left. Trace its fur, joints and
// claws in that cell's coordinates, then put each pivot in right-facing space.
// Cache both lighting passes. Runtime animation needs no masks or filters.
let coat;
function cutCoat(atlas) {
  function patch(path, [left, top, width, height], x, y, endX = x, endY = y) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.translate(-left, -top);
    ctx.clip(new Path2D(path));
    ctx.drawImage(atlas, 0, 411, 414, 363, 0, 0, 414, 363);
    return { canvas, x: x - left, y: y - top, angle: Math.atan2(endY - y, x - endX), length: Math.hypot(endX - x, endY - y) };
  }
  function shadow(tile) {
    const canvas = document.createElement('canvas');
    canvas.width = tile.canvas.width;
    canvas.height = tile.canvas.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(tile.canvas, 0, 0);
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = '#07285870';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    return { ...tile, canvas };
  }
  const fore = [
    patch('M165 167 Q177 122 222 142 Q245 149 241 194 Q237 208 253 226 Q246 255 216 250 Q187 241 170 221 Q157 202 165 167Z', [155, 127, 100, 128], 205, 171, 219, 230),
    patch('M178 231 Q198 190 235 213 Q262 226 264 246 L260 272 L252 263 Q251 281 227 300 L222 326 Q191 345 159 315 L147 305 Q174 289 172 269Z', [144, 198, 126, 138], 216, 237, 191, 309),
    patch('M128 316 Q154 304 174 282 Q200 260 223 298 L228 318 L229 363 H114Z', [114, 270, 116, 93], 190, 315),
  ];
  const hind = [
    patch('M274 177 Q298 139 331 167 Q347 193 350 228 Q357 259 337 270 Q312 269 286 245 Q264 222 274 177Z', [264, 148, 94, 125], 308, 193, 327, 247),
    patch('M309 250 Q307 230 329 227 C349 226 345 249 370 243 L386 304 Q363 326 335 307 Q339 281 319 273 Q309 268 309 250Z', [306, 224, 84, 96], 332, 248, 355, 301),
    patch('M308 306 Q332 307 337 282 Q363 277 382 296 L399 320 L398 352 H306Z', [306, 277, 94, 76], 354, 308),
  ];
  return {
    torso: patch('M75 198 L92 109 Q156 63 201 97 Q258 120 289 137 Q327 145 341 190 Q320 204 284 213 Q249 238 210 229 L184 244 L177 242 L161 260 Q98 236 96 208 L87 212Z', [72, 80, 270, 182], 221, 186),
    tail: patch('M278 48 L332 21 L412 45 L414 225 L353 211 Q343 177 315 158 L319 120 L293 113 L281 93Z', [277, 20, 137, 205], 332, 177),
    head: patch('M4 106 L99 9 L250 12 L290 117 L302 161 L269 149 L242 135 L249 139 L191 136 Q187 175 151 186 L157 162 Q110 171 98 189 L72 215 L48 191 L18 180Z', [4, 9, 299, 207], 142, 140),
    fore, hind, farFore: fore.map(shadow), farHind: hind.map(shadow),
  };
}

function stamp(c, tile, x, y, angle, scale, length = scale) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  if (tile.length) {
    c.scale(length / tile.length, scale);
    c.rotate(-tile.angle);
  } else c.scale(scale, scale);
  c.scale(-1, 1);
  c.drawImage(tile.canvas, -tile.x, -tile.y);
  c.restore();
}

// Solve the elbow or hock, keeping the toe planted while the body travels.
// Allow slight extension at full reach instead of disconnecting from a prop.
function leg(front, joint, paw) {
  const dx = paw.x - joint.x, dy = paw.y - joint.y;
  const length = Math.max(1, Math.hypot(dx, dy));
  const upper = front ? 32 : 34, lower = front ? 39 : 33;
  const along = Math.max(.34 * length, (upper * upper - lower * lower + length * length) / (2 * length));
  // Ease through full extension, where a rigid IK solution snaps straight.
  const offset = Math.min(.46 * length, Math.sqrt(Math.max(0, upper * upper - along * along)))
    * ease((upper + lower - length) / 5);
  const angle = Math.atan2(dy, dx);
  const kneeX = joint.x + (along * dx - offset * dy) / length;
  const kneeY = joint.y + (along * dy + offset * dx) / length;
  return {
    joint, paw, kneeX, kneeY,
    upperAngle: angle + Math.atan2(offset, along),
    lowerAngle: angle - Math.atan2(offset, length - along),
    upperLength: Math.hypot(offset, along),
    lowerLength: Math.hypot(offset, length - along),
  };
}

// Diagonal pairs alternate in a trot. The swing returns to ground at the
// same horizontal velocity as the supporting limb, with zero vertical speed.
function step(phase, stride) {
  const u = phase - Math.floor(phase);
  const t = Math.max(0, 2 * u - 1);
  return { travel: stride * (.25 - u + ease(t)), lift: Math.sin(t * Math.PI) ** 2 };
}

// While the physics root locks to or releases a facade, carry the previous
// sockets across the change, then solve the moving contact points as usual.
const wallPoses = new WeakMap();
function wallTransition(a, time) {
  let state = wallPoses.get(a);
  const onWall = !!a.cling;
  if (!state) {
    state = { onWall, frame: {} };
    wallPoses.set(a, state);
  }
  if (state.onWall !== onWall) {
    state.onWall = onWall;
    state.start = time;
    state.from = time - state.time < .1 ? state.frame : null;
    state.frame = {};
    state.dx = (state.x - a.x) * a.face;
    state.dy = a.y - state.y;
  }
  state.time = time;
  state.x = a.x;
  state.y = a.y;
  const k = state.from ? ease((time - state.start) / .1) : 1;
  if (k === 1) state.from = null;
  return (index, x, y, angle) => {
    const last = state.from?.[index];
    if (last) {
      x = mix(last.x + state.dx, x, k);
      y = mix(last.y + state.dy, y, k);
      angle = mix(last.angle, angle, k);
    }
    state.frame[index] = { x, y, angle };
    return state.frame[index];
  };
}

function icyGleam(c, head, nod, time, roar) {
  c.save();
  c.translate(head.x, head.y);
  c.rotate(nod);
  const eye = c.createRadialGradient(26, -17, 0, 26, -17, 7 + 11 * roar);
  eye.addColorStop(0, '#ffffff');
  eye.addColorStop(.24, '#6dffffcc');
  eye.addColorStop(1, '#28dfff00');
  c.fillStyle = eye;
  c.fillRect(7, -36, 38, 38);
  c.fillStyle = '#ddffff';
  for (let i = 0; i < 3; i++) {
    const sparkle = Math.max(0, Math.sin(time * 3.5 - i * .9)) ** 8;
    if (sparkle < .04) continue;
    const x = -17 - i * 11, y = -44 + i * i * 3, r = sparkle * 6;
    c.beginPath();
    for (let n = 0; n < 8; n++) {
      const extent = n % 2 ? r * .2 : r;
      c.lineTo(x + extent * Math.cos(n * tau / 8), y + extent * Math.sin(n * tau / 8));
    }
    c.fill();
  }
  c.restore();
}

function clawMarks(c, x, strike) {
  c.save();
  c.translate(x, -95 + strike * 61);
  c.globalAlpha *= Math.sin(Math.PI * strike);
  for (let i = 0; i < 3; i++) {
    c.fillStyle = i === 1 ? '#f1feff' : '#7efcff';
    c.beginPath();
    c.moveTo(-11, -40);
    c.quadraticCurveTo(23, -9, -12, 32);
    c.quadraticCurveTo(12, -12, -11, -40);
    c.fill();
    c.translate(7, 4);
  }
  c.restore();
}

// Both feline fighters share the same paw contacts and carry sockets.
export function catPose(a, time, reduced) {
  const air = a.flight, dive = a.slamDrive, roar = Math.sin(Math.PI * a.roar);
  const walk = ease(a.walk / .82) * (1 - air);
  const stride = Math.sin(a.stride), bounce = Math.cos(2 * a.stride);
  const breath = reduced ? 0 : Math.sin(time * 3);
  const land = a.land * (1 - air);
  const h = a.haul, anchor = h && carryAnchor(a);
  const lift = h?.phase === 'lift' || h?.phase === 'tear';
  const feed = h?.phase === 'eat' ? ease(h.age / BITE) * (1 - ease((h.age - BITE) / (RELEASE - BITE))) : 0;
  const grip = lift ? ease(h.age / .105) : h?.phase === 'eat' ? 1 - ease((h.age - BITE) / (RELEASE - BITE)) : 1;
  const raise = h && !a.cling ? ease((anchor.y - a.y - 62) / 74) * grip
    : ease((-(a.releaseHand?.y ?? 0) - 62) / 74) * a.throwPose;
  const crouch = lift ? ease(1 - (anchor.y - a.y) / 80) * grip : 0;
  const strike = h ? 0 : 1 - a.swipe;
  const attack = ease((strike - .08) / .34) * (1 - ease((strike - .51) / .49));
  const wind = Math.sin(Math.PI * Math.min(1, strike / .24));
  const release = Math.sin(Math.PI * (1 - a.throwPose));
  const wall = a.cling;
  const edge = wall ? (wall.building.x + wall.side * wall.building.w / 2 - a.x) * a.face : 0;
  const left = wall ? wall.building.h - a.y : 0;
  const mount = wall ? ease((88 - left) / 88) : 0;
  const cling = wall ? 1 - mount : 0;
  const leap = air * (1 - dive);
  const spring = leap * Math.sin((a.flap ?? 0) * Math.PI);
  const sway = walk * stride;
  const transition = wallTransition(a, time);
  const { x: bodyX, y: bodyY, angle: tilt } = transition(0,
    (edge + 9) * mount - 7 * cling + 11 * attack - 5 * wind + release * 9,
    -71 + breath * 1.1 + walk * (bounce * 2.6 - 1)
      + 23 * cling + 15 * land + 19 * crouch + 9 * dive - 3 * raise - 4 * roar,
    -.99 * cling + .045 * sway - .14 * roar - .19 * raise + .21 * crouch
      + .45 * dive - .16 * leap - .13 * spring + .09 * attack);
  function socket(x, y) {
    return { x: bodyX + x * Math.cos(tilt) - y * Math.sin(tilt),
      y: bodyY + y * Math.cos(tilt) + x * Math.sin(tilt) };
  }

  function limb(front, near) {
    const side = near ? 1 : -1;
    const joint = front ? socket(near ? 8 : 35, near ? -5 : 1) : socket(near ? -34 : -21, 2);
    const offset = (front === near ? 0 : .5) + (front ? 0 : .045);
    const foot = step(a.stride / tau + offset, 110);
    const rest = front ? (near ? 17 : 53) : (near ? -53 : -15);
    const sole = (front ? 16 : 14) * (near ? 1 : .87);
    const paw = { x: rest + foot.travel * walk, y: -sole - foot.lift * walk * (front ? 23 : 19) };
    let roll = foot.lift * walk * .35;
    if (wall) {
      const climb = step(a.climbStride / tau + offset, 76);
      const goal = front ? (near ? -67 : -126) : (near ? -19 : -39);
      const plant = ease(((front ? 86 : 46) - left) / (front ? 67 : 46));
      paw.x = mix(edge - sole - climb.lift * 12, edge + 9 + rest, plant);
      paw.y = mix(Math.min(a.y - sole, Math.max(-left, goal - climb.travel)), -left - sole, plant);
      roll = -1.45 * (1 - plant);
    } else {
      paw.x = mix(paw.x, front ? 69 + side * 17 : -62 + side * 14, leap);
      paw.y = mix(paw.y, front ? -37 - side * 6 - spring * 13 : -29 + side * 6 + spring * 15, leap);
      paw.x = mix(paw.x, front ? 36 + side * 14 : -50 + side * 13, dive);
      paw.y = mix(paw.y, front ? -sole : -sole - 47 * air, dive);
      roll += leap * (front ? -.9 : .65);
    }
    if (front && anchor && (near || h.kind !== 'person')) {
      const facing = Math.sign(a.yaw) || a.face;
      paw.x = mix(paw.x, (anchor.x - a.x) * facing - side * 9, grip);
      paw.y = mix(paw.y, a.y - anchor.y + 4, grip);
      roll = mix(roll, -1.2, grip);
    } else if (front && !h) {
      const punching = near === Boolean(a.hand);
      const drive = punching ? attack : 0;
      if (punching) { paw.x -= wind * 13; paw.y -= wind * 25; }
      const aim = wall ? edge + 11 : 89 + side;
      paw.x = mix(paw.x, aim, drive);
      paw.y = mix(paw.y, wall ? -54 : -53, drive);
      roll -= drive;
      if (a.throwPose > 0 && (near || a.throwKind !== 'person')) {
        paw.x = mix(paw.x, (a.releaseHand?.x ?? 40) - side * 8, a.throwPose);
        paw.y = mix(paw.y, a.releaseHand?.y ?? -85, a.throwPose);
        paw.x = mix(paw.x, 81, release);
        paw.y = mix(paw.y, -65, release);
        roll -= a.throwPose;
      }
    }
    const target = transition((front ? 1 : 3) + Number(near), paw.x, paw.y, roll);
    return leg(front, joint, target);
  }
  return { bodyX, bodyY, tilt, socket, limb, wall, edge, breath, walk, bounce, sway, leap, dive, roar, feed, strike, attack };
}

export function drawFrostfang(c, a, time, reduced, atlas) {
  coat ??= cutCoat(atlas);
  const pose = catPose(a, time, reduced);
  const { bodyX, bodyY, tilt, socket, wall, edge, breath, walk, bounce, sway, leap, roar, feed, strike } = pose;
  function limb(front, near) {
    const tiles = front ? (near ? coat.fore : coat.farFore) : (near ? coat.hind : coat.farHind);
    const { joint, paw, kneeX, kneeY, upperAngle, lowerAngle, upperLength, lowerLength } = pose.limb(front, near);
    const scale = (near ? 1 : .87) * (front ? .41 : .45);
    stamp(c, tiles[1], kneeX, kneeY, lowerAngle, scale, lowerLength);
    stamp(c, tiles[0], joint.x, joint.y, upperAngle, scale, upperLength);
    stamp(c, tiles[2], paw.x, paw.y, paw.angle, scale);
  }
  const tail = socket(-46, -4);
  stamp(c, coat.tail, tail.x, tail.y, tilt + .18 * breath + .2 * sway - .48 * leap, .42);
  limb(false, false);
  limb(true, false);
  stamp(c, coat.torso, bodyX, bodyY, tilt, .42);
  limb(false, true);
  const head = socket(33, -19);
  const nod = tilt * .83 - .2 * roar + .11 * feed + .035 * breath + .055 * walk * bounce;
  stamp(c, coat.head, head.x, head.y, nod, .42);
  if (!reduced) icyGleam(c, head, nod, time, roar);
  limb(true, true);
  if (!reduced && strike > .12 && strike < .82)
    clawMarks(c, wall ? edge + 8 : 84, (strike - .12) / .7);
}
