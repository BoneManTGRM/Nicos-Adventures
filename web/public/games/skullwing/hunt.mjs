// Titan fights use the same articulated player, input, clock and city skyline as free play.
export const titans = [
  { name: 'Cinderjaw', color: '#ff8c43', moves: ['quake', 'crash', 'quake', 'rush'] },
  { name: 'Frostfang', color: '#7beaff', moves: ['rush', 'shards', 'rush', 'crash'] },
  { name: 'Voidveil', color: '#f697ff', moves: ['rift', 'shock', 'rift', 'shards'] },
];
export const titanIndex = [0, 2, 1, 0, 2, 1, 1, 0, 2];
export const specials = {
  skullwing: ['Skybreak', 'Rayos', '#77e9ff'],
  nacho: ['Quake', 'Temblor', '#ffb04f'],
  gingerbread: ['Starfall', 'Estrellas', '#ff83c8'],
};
export const skins = [
  ['Original', 'Original', '#b9edff', 0],
  ['Solar', 'Solar', '#ffd551', 2],
  ['Phantom', 'Fantasma', '#dc86ff', 6],
  ['Aurora', 'Aurora', '#50ffe1', 12],
  ['Eclipse', 'Eclipse', '#ff527a', 24],
];
const clamp = (x, l, r) => Math.min(r, Math.max(l, x));
const direction = (a, b) => Math.sign(b - a) || 1;
function emit(s, kind, opts = {}) {
  s.events.push({ district: s.district, kind, ...opts });
}
export function newHunt(s) {
  const tier = Math.floor(s.district / 3),
    hard = s.difficulty === 'hard',
    id = titanIndex[s.district];
  const life = hard ? 4 : 6;
  const max = (hard ? 565 : 465) + tier * 82;
  s.hunt = {
    id,
    tier,
    hard,
    x: 316,
    y: 0,
    face: -1,
    hp: max,
    max,
    life,
    maxLife: life,
    phase: 'ready',
    timer: 1.05,
    duration: 1.05,
    move: '',
    turn: 0,
    target: 0,
    hit: 0,
    evade: 0,
    cooldown: 0,
    invincible: 0,
    chain: 0,
    chainTime: 0,
    damaged: false,
    rush: 0,
    buffer: 0,
    enraged: false,
    perfect: 0,
    superCount: 0,
    marks: [],
    stun: 0,
  };
  s.cars = [];
  s.people = [];
  s.air.planes = [];
  s.defense = null;
  s.buildings = [];
  s.length = 410;
  s.actor.x = 88;
  s.fury = 25;
  s.ultimate = 0;
  return s;
}
function phase(h, key, time) {
  h.phase = key;
  h.duration = time;
  h.timer = time;
}
function hurtBoss(s, power, kind) {
  const h = s.hunt;
  if (s.outcome) return;
  const guard = h.phase === 'warn' || h.phase === 'attack';
  const damage = Math.round(power * (kind === 'super' ? 1 : h.phase === 'rest' ? 1.4 : guard ? 0.42 : 1));
  h.hp = Math.max(0, h.hp - damage);
  h.hit = 0.18;
  h.chain = h.chainTime > 0 ? h.chain + 1 : 1;
  h.chainTime = 1.9;
  s.maxCombo = Math.max(s.maxCombo, h.chain);
  s.score += damage * 5 + Math.min(h.chain, 10) * 10;
  if (kind !== 'super') s.fury = Math.min(100, s.fury + (kind === 'slam' ? 23 : 11));
  emit(s, 'titanHit', { x: h.x, y: h.y + 88, damage, chain: h.chain, move: kind });
  if (!h.hp) {
    s.score += Math.max(0, 1200 - Math.floor(s.time * 15)) + h.life * 100;
    s.outcome = 'clear';
    s.finishWait = 1.06;
    emit(s, 'vanquish', { x: h.x, y: h.y + 56 });
  } else if (!h.enraged && h.hp <= h.max / 2) {
    h.enraged = true;
    emit(s, 'enrage');
  }
}
export function huntPress(s, key, input = {}) {
  const h = s.hunt,
    a = s.actor;
  if (s.outcome) return;
  if (key === 'power' && s.fury >= 100) {
    s.fury = 0;
    s.ultimate = 1;
    a.roar = 1;
    h.superCount++;
    h.invincible = Math.max(0.55, h.invincible);
    emit(s, 'ultimate', { x: h.x, y: h.y + 58 });
    hurtBoss(s, s.monster === 'nacho' ? 53 : s.monster === 'skullwing' ? 44 : 36, 'super');
    if (s.monster === 'gingerbread') h.life = Math.min(h.maxLife, h.life + 1);
    if (s.monster === 'skullwing' && !s.outcome) phase(h, 'rest', 1.5);
    return;
  }
  if (h.stun > 0) return;
  if (key === 'dash' && h.cooldown <= 0) {
    h.cooldown = 1.35;
    h.evade = 0.42;
    h.dashStart = a.x;
    h.dashDir = Number(!!input.right) - Number(!!input.left) || (a.x > 205 ? -1 : 1);
    h.rush = 0;
    a.dive = false;
    h.buffer = 0;
    emit(s, 'evade', { x: a.x, y: a.y + 60 });
    return;
  }
  if ((key === 'jump' || key === 'up') && !a.dive) {
    if (a.grounded) {
      a.vy = s.monster === 'nacho' ? 455 : 418;
      a.grounded = false;
      a.airFlaps = s.monster === 'nacho' ? 0 : 1;
      emit(s, 'leap', { x: a.x, y: 0 });
    } else if (a.airFlaps > 0) {
      a.airFlaps--;
      a.vy = 335;
      emit(s, 'flap', { x: a.x, y: a.y + 56 });
    }
    a.flap = 1;
    h.rush = 0;
    h.buffer = 0;
  }
  if (key === 'attack' && !a.dive) {
    if (!a.grounded) {
      a.dive = true;
      a.diveStyle = s.monster === 'skullwing' ? 'meteor' : 'belly';
      a.vy = -550;
      a.vx += a.face * 62;
      emit(s, 'dive', { style: a.diveStyle });
      return;
    }
    h.buffer = 0.26;
  }
}
function hitPlayer(s) {
  const h = s.hunt,
    a = s.actor;
  if (h.damaged || h.invincible > 0 || s.outcome) return;
  h.damaged = true;
  if (h.evade > 0) {
    h.perfect++;
    s.score += 150;
    s.fury = Math.min(100, s.fury + 27);
    h.cooldown = 0.35;
    emit(s, 'perfect');
    return;
  }
  h.life--;
  h.stun = 0.26;
  h.invincible = 1.06;
  h.chain = 0;
  a.vx = -a.face * 230;
  h.rush = 0;
  h.buffer = 0;
  emit(s, 'hurt', { x: a.x, y: a.y + 50 });
  if (!h.life) {
    s.outcome = 'defeat';
    s.finishWait = 1;
    emit(s, 'knockout', { x: a.x, y: a.y });
  }
}
function plan(s) {
  const h = s.hunt,
    a = s.actor;
  const pattern = titans[h.id].moves;
  let move = pattern[(h.turn + h.tier) % pattern.length];
  if (h.enraged && h.turn % 3 === 2) move = ['shards', 'quake', 'crash'][h.id];
  h.move = move;
  h.turn++;
  h.target = a.x;
  h.origin = h.x;
  h.damaged = false;
  h.face = direction(h.x, a.x);
  h.to = move === 'rush' ? (h.face === 1 ? 348 : 62) : clamp(a.x, 58, 352);
  h.marks = move === 'shards' ? [a.x - 124, a.x, a.x + 124] : [a.x];
  phase(h, 'warn', (h.hard ? 0.87 : 1.14) - (h.enraged ? 0.16 : 0) - h.tier * 0.055);
  emit(s, 'warning');
}
export function avoidByJump(h) {
  return ['quake', 'rush', 'shock'].includes(h.move);
}
export function titanStep(s, dt) {
  const h = s.hunt,
    a = s.actor;
  h.timer -= dt;
  if (h.phase === 'ready' || h.phase === 'rest') {
    h.y = 0;
    if (h.timer <= 0) plan(s);
  } else if (h.phase === 'warn') {
    if (h.timer <= 0) {
      phase(
        h,
        'attack',
        h.move === 'rush' ? 0.56 : h.move === 'crash' ? 0.53 : h.move === 'shock' ? 0.73 : 0.44,
      );
      emit(s, 'strike', { x: h.x, y: 42 });
      // A last-second dash out of a marked zone still counts if the hitbox misses.
      if (h.evade > 0 && !avoidByJump(h)) {
        const radius = h.move === 'shards' ? 30 : h.move === 'rift' ? 51 : 60;
        if (h.marks.some((x) => Math.abs(x - h.dashStart) < radius)) hitPlayer(s);
      }
    }
  } else if (h.phase === 'attack') {
    const p = Math.min(1, 1 - h.timer / h.duration);
    const horizontal = Math.abs(h.x - a.x);
    switch (h.move) {
      case 'quake':
        if (p < 0.42 && a.y < 24) hitPlayer(s);
        break;
      case 'rush':
        h.x = h.origin + (h.to - h.origin) * p;
        if (horizontal < 55 && a.y < 49) hitPlayer(s);
        break;
      case 'crash':
        h.x = h.origin + (h.to - h.origin) * p;
        h.y = 105 * Math.sin(Math.PI * p);
        if (p > 0.84 && Math.abs(a.x - h.target) < 60) hitPlayer(s);
        break;
      case 'shock':
        if (Math.abs(horizontal - p * 375) < 26 && a.y < 31) hitPlayer(s);
        break;
      case 'shards':
      case 'rift':
        if (p < 0.5 && h.marks.some((x) => Math.abs(x - a.x) < (h.move === 'shards' ? 30 : 51))) hitPlayer(s);
        break;
    }
    if (h.timer <= 0 && !s.outcome) {
      if (h.move === 'rift') h.x = a.x < 205 ? 325 : 85;
      h.y = 0;
      phase(h, 'rest', (h.hard ? 0.95 : 1.36) - (h.enraged ? 0.22 : 0));
    }
  }
  if (h.phase !== 'attack') h.face = direction(h.x, a.x);
}
export function huntStep(s, input, dt) {
  if (s.done) return;
  const h = s.hunt,
    a = s.actor;
  s.time += dt;
  s.ultimate = Math.max(0, s.ultimate - dt);
  h.hit = Math.max(0, h.hit - dt);
  if (s.outcome) {
    s.finishWait -= dt;
    s.downTime = s.outcome === 'defeat' ? 1 - s.finishWait : 0;
    if (s.finishWait <= 0) {
      s.done = true;
      emit(s, s.outcome);
    }
    return;
  }
  for (const k of ['chainTime', 'stun', 'evade', 'cooldown', 'invincible', 'buffer', 'rush'])
    h[k] = Math.max(0, h[k] - dt);
  if (!h.chainTime) h.chain = 0;
  for (const [key, rate] of Object.entries({
    swipe: 2.8,
    roar: 1.32,
    land: 3.3,
    flap: 2.45,
    splashPose: 3,
    attackWait: 1,
  }))
    a[key] = Math.max(0, a[key] - rate * dt);
  const dx = Number(!!input.right) - Number(!!input.left);
  const gap = Math.abs(h.x - a.x);
  a.face = direction(a.x, h.x);
  a.yaw += clamp(a.face - a.yaw, -dt * 13, dt * 13);
  if (!h.stun && !h.evade && a.grounded && !a.attackWait && (h.buffer || input.attack)) {
    if (gap > 111 && dx !== -a.face) {
      h.rush = 0.72;
      h.buffer = 0.12;
    } else {
      h.rush = 0;
      h.buffer = 0;
      a.hand = 1 - a.hand;
      a.swipe = 1;
      a.attackWait = s.monster === 'nacho' ? 0.43 : 0.34;
      const hit = gap <= 118 && h.y < 75;
      emit(s, 'swing', { x: a.x + a.face * 55, y: 65, face: a.face, hit });
      if (hit) hurtBoss(s, (s.monster === 'nacho' ? 14 : 10) + (h.chain % 3 === 2 ? 7 : 0), 'punch');
    }
  }
  if (s.outcome) return;
  if (dx && dx !== a.face) {
    h.rush = 0;
    h.buffer = 0;
  }
  if (h.evade > 0) a.vx = h.evade > 0.19 ? h.dashDir * 344 : 0;
  else if (!h.stun) {
    const goal = h.rush ? a.face * 367 : dx * 242;
    a.vx += clamp(goal - a.vx, -dt * 1800, dt * 1800);
  }
  const old = a.x;
  a.x = clamp(a.x + a.vx * dt, 41, 369);
  if (!h.evade && h.phase !== 'attack' && a.y < 45 && Math.abs(h.x - a.x) < 72) {
    const side = direction(h.x, old);
    a.x = clamp(h.x + side * 72, 41, 369);
    if (Math.abs(a.x - h.x) < 70) h.x = a.x - side * 72;
    a.vx = 0;
  }
  a.stride += Math.abs(old - a.x) * 0.06;
  a.walk += (Math.min(1, Math.abs(a.vx) / 218) - a.walk) * dt * 10;
  if (!a.grounded) {
    a.vy -= dt * (a.dive ? 1600 : 1010);
    a.y += a.vy * dt;
    if (a.y > 146) {
      a.y = 146;
      a.vy = Math.min(0, a.vy);
    }
    if (a.y <= 0) {
      a.y = 0;
      a.vy = 0;
      a.grounded = true;
      a.land = 1;
      if (a.dive) {
        a.splashPose = 1;
        const belly = a.diveStyle === 'belly';
        emit(s, 'stomp', { x: a.x, y: 0, belly, meteor: !belly, monster: s.monster });
        if (Math.abs(h.x - a.x) < (belly ? 148 : 132) && h.y < 62) hurtBoss(s, belly ? 29 : 25, 'slam');
        a.attackWait = 0.38;
      } else emit(s, 'land', { x: a.x, y: 0 });
      a.dive = false;
    }
  }
  a.flight += ((a.grounded ? 0 : 1) - a.flight) * dt * 16;
  a.slamDrive += ((a.dive ? 1 : a.splashPose) - a.slamDrive) * dt * 19;
  if (!s.outcome) titanStep(s, dt);
}
