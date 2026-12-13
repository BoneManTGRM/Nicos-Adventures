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
  cinderjaw: ['Eruption', 'Erupción', '#ff7136'],
  frostfang: ['Ice Age', 'Era glacial', '#67edff'],
  voidveil: ['Warp', 'Portal', '#ec89ff'],
  axel: ['Runebreak', 'Runa', '#53ffce'],
  crocwing: ['Vortex', 'Vórtice', '#cf96ff'],
  pip: ['Churro Rush', 'Furia de Churro', '#ffce50'],
  nico: ['Fire Dragon', 'Dragón de fuego', '#ff903d'],
};
// Damage per impact, including the delayed hits scheduled below.
const superDamage = {
  skullwing: 44, nacho: 53, gingerbread: 36,
  cinderjaw: 19, frostfang: 28, voidveil: 47,
  axel: 42, crocwing: 9, pip: 12, nico: 12,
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
// Stride is signed: when backing away in an arena, planted feet stay in world space.
export function strideLength(monster) {
  return monster === 'skullwing' || monster === 'frostfang' || monster === 'crocwing' ? 110 : 96;
}

// Hand 1 starts the combination. Hand 0 is the longer roundhouse.
export function startSwing(s) {
  const a = s.actor;
  a.hand = 1 - a.hand;
  a.swipe = 1;
  if (s.monster === 'nico') {
    a.attackWait = s.run ? (a.hand ? 0.2 : 0.265) : (a.hand ? 0.26 : 0.36);
    a.swipeRate = 1 / a.attackWait;
  } else a.attackWait = s.run ? 0.235 : s.hunt && s.monster === 'nacho' ? 0.43 : 0.34;
}

export function stepMoves(a, dt) {
  a.swipe = Math.max(0, a.swipe - dt * (a.swipeRate ?? 2.8));
  a.attackWait = Math.max(0, a.attackWait - dt);
  if (a.ninjaFlip) a.ninjaFlip = Math.max(0, a.ninjaFlip - dt / 0.42);
}

export function diveKick(a) {
  a.ninjaFlip = a.spinKick = a.swipe = 0;
  a.dive = true;
  a.diveStyle = 'kick';
  a.vx = a.face * 310;
  a.vy = -510;
}

// Keep the origin and caster even when co-op switches control to the other player.
export function beginCast(s) {
  const { actor, monster } = s;
  s.fury = 0;
  s.ultimate = actor.roar = 1;
  s.cast = { actor, monster, x: actor.x, y: actor.y, face: actor.face };
  if (monster === 'nico') {
    // Bias the sweep forward but keep all five fire impacts on the street.
    s.cast.center = s.hunt?.x ?? clamp(actor.x + 100 * actor.face, 210, s.length - 210);
  }
  if (monster === 'pip') s.cast.start = churroHome(actor, s);
  if (monster === 'axel') {
    s.runeOwner = actor;
    s.runeShield = true;
    s.runeShatter = 0;
  }
  return s.cast;
}

export const pulseDelay = 0.3;
export const churroHits = [0.16, 0.32, 0.48, 0.64, 0.8];
export const dragonDuration = 1.8;
export const dragonHits = [0.64, 0.84, 1.04, 1.24, 1.44];
const followUps = {
  cinderjaw: [pulseDelay, pulseDelay * 2],
  crocwing: [0.2, 0.4, 0.6],
  pip: churroHits,
  nico: dragonHits.map(t => t / dragonDuration),
};

// The renderer and hit detection aim the breath at the same point, even
// when a titan charges or the caster turns and moves during the flyby.
export function dragonFire(s, progress = 1 - s.ultimate) {
  const first = dragonHits[0], last = dragonHits.at(-1);
  const p = clamp((progress * dragonDuration - first) / (last - first), 0, 1);
  const sweep = s.cast.face * (2 * p - 1);
  if (s.hunt) return {
    x: clamp(s.hunt.x + sweep * 36, 26, s.length - 26),
    y: s.hunt.y + 63,
    radius: 50,
  };
  return { x: s.cast.center + sweep * 160, y: 16, radius: s.cast.radius };
}

export function churroHome(actor, s) {
  // The city camera allows more room behind the player than the fixed arenas.
  const inset = s.hunt ? 40 : s.run ? -28 : -56;
  const x = actor.x - (actor.yaw ?? actor.face) * 66;
  return { x: clamp(x, inset, s.length - inset), y: actor.y };
}

// Both collision and drawing sample this same path at the appropriate time.
// Heights are measured up from the street, at Churro's paws.
export function churroPosition(s, progress = 1 - s.ultimate) {
  const { cast } = s;
  const p = clamp(progress, 0, 1);
  const leg = Math.min(churroHits.length, Math.floor(p / churroHits[0]));
  const start = churroHits[leg - 1] ?? 0, end = churroHits[leg] ?? 1;
  const u = (p - start) / (end - start);
  const ease = u * u * (3 - 2 * u);
  function point(i) {
    if (i < 0) return cast.start;
    if (i === churroHits.length) return churroHome(cast.actor, s);
    if (!s.hunt) return cast.pounces[i];
    // Stick to a moving titan. Leave room for Churro's larger size in flight.
    return {
      x: clamp(s.hunt.x + (i % 2 ? 32 : -32) * cast.face, 68, s.length - 68),
      y: s.hunt.y + (i % 2 ? 66 : 37),
    };
  }
  const a = point(leg - 1), b = point(leg);
  const arc = 4 * u * (1 - u);
  return {
    x: a.x + (b.x - a.x) * ease,
    y: a.y + (b.y - a.y) * ease + arc * (leg % 2 ? 34 : 49),
    face: Math.sign(b.x - a.x) || cast.face,
    arc,
  };
}

export function blockRune(s) {
  if (!s.runeShield) return false;
  s.runeShield = false;
  s.runeShatter = 0.42;
  emit(s, 'runeBlock', { monster: 'axel', x: s.runeOwner.x, y: s.runeOwner.y + 60 });
  return true;
}

// Keep the original caster on the event even if P2 has given control back to P1.
export function advanceCast(s, dt, hit) {
  const previous = s.ultimate;
  const left = previous - dt / (s.cast?.monster === 'nico' ? dragonDuration : 1);
  s.ultimate = left < 1e-9 ? 0 : left;
  if (s.runeShatter) s.runeShatter = Math.max(0, s.runeShatter - dt);
  if (!previous || s.outcome) return;
  const times = followUps[s.cast?.monster];
  if (!times) return;
  for (let index = 0; index < times.length; index++) {
    const at = times[index];
    // Allow for rounding when a tick lands right on an impact.
    const threshold = 1 - at + 1e-9;
    if (previous <= threshold || s.ultimate > threshold || s.outcome) continue;
    if (s.cast.monster === 'pip') {
      const pos = churroPosition(s, at);
      emit(s, 'churroHit', { ...pos, monster: 'pip' });
      hit(s, pos);
    } else if (s.cast.monster === 'nico') {
      const pos = dragonFire(s, at);
      emit(s, 'dragonHit', { ...pos, index, monster: 'nico' });
      hit(s, pos);
    } else hit(s);
  }
}

export function warpStep(s, dt) {
  const cast = s.cast;
  if (!cast?.warping || cast.actor !== s.actor) return false;
  const t = Math.min(1, (cast.elapsed += dt) / 0.32);
  s.actor.x = cast.x + (cast.end - cast.x) * t * t * (3 - 2 * t);
  s.actor.vx = 0;
  if (t === 1) cast.warping = false;
  return true;
}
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
    iceArmor: false,
    shatter: 0,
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
function hurtBoss(s, power, kind, point) {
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
  emit(s, 'titanHit', { x: point?.x ?? h.x, y: point?.y ?? h.y + 88, damage, chain: h.chain, move: kind,
    dragon: kind === 'super' && s.cast?.monster === 'nico' });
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
function superHit(s, point) {
  hurtBoss(s, superDamage[s.cast.monster], 'super', point);
}
export function huntPress(s, key, input = {}) {
  const h = s.hunt,
    a = s.actor;
  if (s.outcome) return;
  if (key === 'power' && s.fury >= 100) {
    const cast = beginCast(s);
    h.superCount++;
    h.invincible = Math.max(0.55, h.invincible);
    emit(s, 'ultimate', { x: h.x, y: h.y + 58 });
    if (s.monster !== 'pip' && s.monster !== 'nico') superHit(s);
    if (s.monster === 'crocwing' && !s.outcome) {
      phase(h, 'rest', 1.75);
      h.y = 0;
    }
    if (s.monster === 'gingerbread') h.life = Math.min(h.maxLife, h.life + 1);
    if (s.monster === 'skullwing' && !s.outcome) phase(h, 'rest', 1.5);
    if (s.monster === 'frostfang') h.iceArmor = true;
    if (s.monster === 'voidveil' && !s.outcome) {
      // Cross to the far side unless the arena wall leaves no landing space.
      const offset = direction(a.x, h.x) * 84;
      cast.end = h.x + offset;
      if (cast.end < 41 || cast.end > 369) cast.end = h.x - offset;
      cast.elapsed = h.evade = h.cooldown = h.stun = 0;
      cast.warping = true;
    }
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
      if (s.monster === 'nico') a.ninjaFlip = 1;
      emit(s, 'flap', { x: a.x, y: a.y + 56 });
    }
    a.flap = 1;
    h.rush = 0;
    h.buffer = 0;
  }
  if (key === 'attack' && !a.dive) {
    if (!a.grounded) {
      if (s.monster === 'nico') diveKick(a);
      else {
        a.dive = true;
        a.diveStyle = s.monster === 'skullwing' ? 'meteor' : 'belly';
        a.vy = -550;
        a.vx += a.face * 62;
      }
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
  if (blockRune(s)) {
    h.invincible = 0.75;
    return;
  }
  if (h.iceArmor) {
    h.iceArmor = false;
    h.shatter = 0.48;
    h.invincible = 0.75;
    hurtBoss(s, 22, 'super');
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
  advanceCast(s, dt, superHit);
  h.shatter = Math.max(0, h.shatter - dt);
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
  stepMoves(a, dt);
  for (const [key, rate] of Object.entries({
    roar: 1.32,
    land: 3.3,
    flap: 2.45,
    splashPose: 3,
  }))
    a[key] = Math.max(0, a[key] - rate * dt);
  const dx = Number(!!input.right) - Number(!!input.left);
  const gap = Math.abs(h.x - a.x);
  const divingKick = a.dive && a.diveStyle === 'kick';
  if (!divingKick) a.face = direction(a.x, h.x);
  a.yaw += clamp(a.face - a.yaw, -dt * 13, dt * 13);
  if (!h.stun && !h.evade && a.grounded && !a.attackWait && (h.buffer || input.attack)) {
    const nico = s.monster === 'nico', kick = nico && a.hand === 1;
    const range = kick ? 146 : nico ? 111 : 118;
    if (gap > range - 7 && dx !== -a.face) {
      h.rush = 0.72;
      h.buffer = 0.12;
    } else {
      h.rush = 0;
      h.buffer = 0;
      startSwing(s);
      const hit = gap <= range && h.y < (kick ? 98 : 75);
      const x = a.x + a.face * (kick ? 81 : nico ? 52 : 55);
      const y = kick ? 85 : nico ? 58 : 65;
      emit(s, 'swing', { monster: s.monster, hand: a.hand, x, y, face: a.face, hit, kick });
      const damage = nico ? (kick ? 15 : 8) : s.monster === 'nacho' ? 14 : 10;
      if (hit) hurtBoss(s, damage + (h.chain % 3 === 2 ? 7 : 0), kick ? 'kick' : 'punch');
    }
  }
  if (s.outcome) return;
  if (dx && dx !== a.face) {
    h.rush = 0;
    h.buffer = 0;
  }
  if (h.evade > 0) a.vx = h.evade > 0.19 ? h.dashDir * 344 : 0;
  else if (!h.stun && !divingKick) {
    const goal = h.rush ? a.face * 367 : dx * 242;
    a.vx += clamp(goal - a.vx, -dt * 1800, dt * 1800);
  }
  const old = a.x;
  const warping = warpStep(s, dt);
  if (!warping) a.x = clamp(a.x + a.vx * dt, 41, 369);
  if (!warping && !h.evade && h.phase !== 'attack' && a.y < 45 && Math.abs(h.x - a.x) < 72) {
    const side = direction(h.x, old);
    a.x = clamp(h.x + side * 72, 41, 369);
    if (Math.abs(a.x - h.x) < 70) h.x = a.x - side * 72;
    a.vx = 0;
  }
  const dxStep = warping ? 0 : a.x - old;
  if (a.grounded) a.stride += dxStep * a.face * 2 * Math.PI / strideLength(s.monster);
  const speed = dt ? Math.min(1, Math.abs(dxStep) / (dt * 242)) : 0;
  a.walk += (speed - a.walk) * (1 - Math.exp(-dt * 10));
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
      a.ninjaFlip = 0;
      if (a.dive) {
        a.splashPose = 1;
        const belly = a.diveStyle === 'belly';
        const x = a.x + (divingKick ? a.face * 36 : 0);
        emit(s, 'stomp', { x, y: 0, belly, kick: divingKick, meteor: !belly && !divingKick, monster: s.monster });
        if (Math.abs(h.x - x) < (divingKick ? 106 : belly ? 148 : 132) && h.y < 62) {
          hurtBoss(s, divingKick ? 31 : belly ? 29 : 25, 'slam');
        }
        a.attackWait = divingKick ? 0.29 : 0.38;
      } else emit(s, 'land', { x: a.x, y: 0 });
      a.dive = false;
    }
  }
  a.flight += ((a.grounded ? 0 : 1) - a.flight) * dt * 16;
  a.slamDrive += ((a.dive ? 1 : a.splashPose) - a.slamDrive) * dt * 19;
  if (!s.outcome) titanStep(s, dt);
}
