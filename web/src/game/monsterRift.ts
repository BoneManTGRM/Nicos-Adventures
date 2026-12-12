import type { MonsterRecord } from '../types';
export const RIFT_WIDTH = 960,
  RIFT_HEIGHT = 640;
export type Point = { x: number; y: number };
export type RiftInput = { x: number; y: number; fire: boolean; power: boolean };
export type Charm = 'comet' | 'bloom' | 'prism';
export type Effect = Point & { age: number; color: string; points: number };
export type Enemy = Point & {
  style: 'puff' | 'fan' | 'crown';
  id: number;
  hp: number;
  maxHp: number;
  boss: boolean;
  clock: number;
  flash: number;
};
// Keep each rival's identity stable as other enemies leave the arena.
export function enemyFrame(e: Enemy) {
  if (e.boss) return e.hp <= e.maxHp / 2 ? 7 : 6;
  if (e.style === 'fan') return 4 + (Math.floor(e.id / 2) % 2);
  return (e.id - 1) % 4;
}
const single = [0],
  spread = [0, 0.32, -0.32],
  royal = [0, 0.26, -0.26, 0.52, -0.52],
  nova = Array.from({ length: 10 }, (_, i) => (i * Math.PI) / 5);
export function attackDirections(e: Enemy): readonly number[] {
  if (e.boss) return e.hp <= e.maxHp / 2 ? nova : royal;
  return e.style === 'fan' ? spread : single;
}
export type Bolt = Point & { id: number; vx: number; vy: number; life: number; friendly: boolean };
export type Pickup = Point & { id: number } & ({ kind: 'baby'; frame: number } | { kind: 'heart' | 'gem' });
export type RiftState = {
  eclipse: boolean;
  charm: Charm;
  effects: Effect[];
  surge: number;
  bestCombo: number;
  status: 'ready' | 'playing' | 'paused' | 'rest' | 'won';
  player: Point;
  facing: number;
  level: number;
  health: number;
  score: number;
  rescued: number;
  combo: number;
  comboTime: number;
  time: number;
  shotCooldown: number;
  powerCooldown: number;
  invulnerable: number;
  powerFlash: number;
  traveled: number;
  shotsFired: number;
  powerUses: number;
  nextId: number;
  enemies: Enemy[];
  bolts: Bolt[];
  pickups: Pickup[];
  portal: boolean;
  notice: string;
};
export const PILLARS = [
  { x: 250, y: 215, r: 38 },
  { x: 710, y: 215, r: 38 },
  { x: 250, y: 435, r: 38 },
  { x: 710, y: 435, r: 38 },
];
export const RIFT_EXIT = { x: 480, y: 66 };
export const riftDistance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n));
export function riftFree(p: Point, r = 20): boolean {
  return (
    Number.isFinite(p.x + p.y) &&
    p.x >= r + 20 &&
    p.y >= r + 20 &&
    p.x <= RIFT_WIDTH - r - 20 &&
    p.y <= RIFT_HEIGHT - r - 20 &&
    !PILLARS.some((o) => riftDistance(o, p) < r + o.r)
  );
}
function move(p: Point, dx: number, dy: number, r = 20): void {
  if (riftFree({ x: p.x + dx, y: p.y }, r)) p.x += dx;
  if (riftFree({ x: p.x, y: p.y + dy }, r)) p.y += dy;
}
// Large crowns and wings should stay legible when several enemies converge.
// Ease apart inside the arena and slide past pillars with the same movement
// rules as pursuit. Their attack ranges and hit areas stay unchanged.
function spaceEnemies(enemies: Enemy[], player: Point, dt: number) {
  for (let i = 0; i < enemies.length; i++) {
    const a = enemies[i];
    if (a.hp <= 0) continue;
    for (let j = i + 1; j < enemies.length; j++) {
      const b = enemies[j];
      if (b.hp <= 0) continue;
      const distance = riftDistance(a, b);
      const overlap = (a.boss || b.boss ? 88 : 60) - distance;
      if (overlap <= 0) continue;
      const shift = Math.min(95, overlap * 8) * dt;
      const x = distance ? (a.x - b.x) / distance : 1,
        y = distance ? (a.y - b.y) / distance : 0;
      for (const e of [a, b]) {
        if (e.boss) continue;
        const amount = e === a ? shift : -shift;
        const candidate = { x: e.x + x * amount, y: e.y + y * amount };
        if (riftDistance(candidate, player) > 49) move(e, x * amount, y * amount, 21);
      }
    }
  }
}
export function clearSight(a: Point, b: Point): boolean {
  const d = riftDistance(a, b),
    n = Math.ceil(d / 18);
  for (let i = 1; i < n; i++)
    if (!riftFree({ x: a.x + ((b.x - a.x) * i) / n, y: a.y + ((b.y - a.y) * i) / n }, 2)) return false;
  return true;
}
const routes = [
  [
    [105, 320],
    [855, 320],
    [480, 280],
  ],
  [
    [120, 108],
    [482, 385],
    [820, 150],
  ],
  [
    [122, 470],
    [480, 130],
    [828, 465],
  ],
];
function stage(s: RiftState) {
  s.effects = [];
  s.surge = 0;
  s.combo = s.comboTime = s.shotCooldown = 0;
  s.player = { x: 480, y: 520 };
  s.bolts = [];
  s.portal = false;
  s.notice = '';
  s.invulnerable = 1.5;
  s.enemies = Array.from({ length: 3 + s.level }, (_, i) => ({
    id: s.nextId++,
    style: s.level > 1 && i % 2 ? ('fan' as const) : ('puff' as const),
    x: 110 + i * 145,
    y: i % 2 ? 115 : 150,
    hp: 2 + s.level,
    maxHp: 2 + s.level,
    boss: false,
    clock: 2 + i * 0.7,
    flash: 0,
  }));
  if (s.level === 3)
    s.enemies.push({
      id: s.nextId++,
      style: 'crown',
      x: 480,
      y: 248,
      hp: 24,
      maxHp: 24,
      boss: true,
      clock: 2,
      flash: 0,
    });
  if (s.eclipse) {
    for (const e of s.enemies) {
      e.clock *= 0.7;
      if (!e.boss && e.id % 3 === 1) e.style = 'fan';
    }
    for (const x of [95, 865])
      s.enemies.push({
        id: s.nextId++,
        x,
        y: 385,
        hp: 4,
        maxHp: 4,
        style: 'puff',
        boss: false,
        clock: 2.4,
        flash: 0,
      });
  }
  const route = s.eclipse
    ? [
        [150, 250],
        [810, 250],
        [480, s.level % 2 ? 95 : 425],
      ]
    : routes[s.level - 1];
  s.pickups = [
    ...route.map(([x, y], i) => ({
      id: s.nextId++,
      x,
      y,
      kind: 'baby' as const,
      frame: (s.level - 1) * 3 + i,
    })),
    { id: s.nextId++, x: 125, y: 540, kind: 'heart' },
    { id: s.nextId++, x: 835, y: 540, kind: 'heart' },
  ];
}
export function createRift(charm: Charm = 'prism', eclipse = false): RiftState {
  const s: RiftState = {
    eclipse,
    charm,
    effects: [],
    surge: 0,
    bestCombo: 0,
    status: 'ready',
    player: { x: 480, y: 520 },
    facing: 1,
    level: 1,
    health: 100,
    score: 0,
    rescued: 0,
    combo: 0,
    comboTime: 0,
    time: 0,
    shotCooldown: 0,
    powerCooldown: 0,
    invulnerable: 0,
    powerFlash: 0,
    traveled: 0,
    shotsFired: 0,
    powerUses: 0,
    nextId: 1,
    enemies: [],
    bolts: [],
    pickups: [],
    portal: false,
    notice: '',
  };
  stage(s);
  return s;
}
export function pauseRift(s: RiftState) {
  if (s.status === 'playing') s.status = 'paused';
}
export function powerKind(power: string): 'shield' | 'heal' | 'dash' | 'burst' {
  return /shield|invisibility/i.test(power)
    ? 'shield'
    : /healing|plant|moonlight/i.test(power)
      ? 'heal'
      : /jump|teleport/i.test(power)
        ? 'dash'
        : 'burst';
}
function effect(s: RiftState, p: Point, color: string, points = 0) {
  if (s.effects.length >= 18) s.effects.shift();
  s.effects.push({ x: p.x, y: p.y, age: 0, color, points });
}
function reward(s: RiftState, p: Point, base: number, color: string) {
  s.combo = s.comboTime > 0 ? Math.min(5, s.combo + 1) : 1;
  s.bestCombo = Math.max(s.bestCombo, s.combo);
  s.comboTime = s.charm === 'comet' ? 5 : 3.5;
  s.score += base * s.combo;
  effect(s, p, color, base * s.combo);
}
function volley(
  s: RiftState,
  p: Point,
  angle: number,
  speed: number,
  friendly: boolean,
  offsets: readonly number[],
) {
  for (const offset of offsets) {
    if (s.bolts.length >= 36) break;
    s.bolts.push({
      id: s.nextId++,
      x: p.x,
      y: p.y,
      vx: Math.cos(angle + offset) * speed,
      vy: Math.sin(angle + offset) * speed,
      life: friendly ? 2 : 5,
      friendly,
    });
  }
}
function hitPlayer(s: RiftState, n: number) {
  if (s.invulnerable > 0) return;
  s.health = Math.max(0, s.health - n);
  s.invulnerable = 0.9;
  s.combo = s.comboTime = 0;
  effect(s, s.player, '#ff7096');
  if (s.health === 0) {
    s.status = 'rest';
    s.bolts = [];
  }
}
function hitEnemy(s: RiftState, e: Enemy, n: number) {
  if (e.hp <= 0) return;
  if (e.boss && e.hp > e.maxHp / 2 && e.hp - n <= e.maxHp / 2 && e.hp > n) effect(s, e, '#ff963b');
  e.hp -= n;
  e.flash = 0.15;
  if (e.hp <= 0) {
    reward(s, e, e.boss ? 200 : 30, '#ffd979');
    s.pickups.push({ id: s.nextId++, x: e.x, y: e.y, kind: 'gem' });
  }
}
function tick(s: RiftState, input: RiftInput, dt: number, power: string, evolutionTier: number) {
  s.time += dt;
  s.surge = Math.max(0, s.surge - dt);
  for (const fx of s.effects) fx.age += dt;
  while (s.effects[0]?.age > 0.68) s.effects.shift();
  s.shotCooldown = Math.max(0, s.shotCooldown - dt);
  s.powerCooldown = Math.max(0, s.powerCooldown - dt);
  s.invulnerable = Math.max(0, s.invulnerable - dt);
  s.powerFlash = Math.max(0, s.powerFlash - dt);
  s.comboTime = Math.max(0, s.comboTime - dt);
  if (!s.comboTime) s.combo = 0;
  const x = Number.isFinite(input.x) ? clamp(input.x, -1, 1) : 0,
    y = Number.isFinite(input.y) ? clamp(input.y, -1, 1) : 0,
    norm = Math.max(1, Math.hypot(x, y)),
    before = { ...s.player };
  if (input.power && s.powerCooldown === 0) {
    input.power = false;
    s.powerCooldown = 5 - Math.max(0, Math.min(2, evolutionTier - 1));
    s.powerFlash = 0.5;
    s.powerUses++;
    s.bolts = s.bolts.filter((b) => b.friendly || riftDistance(s.player, b) > 185);
    const kind = powerKind(power);
    if (kind === 'shield') s.invulnerable = 2.5;
    else if (kind === 'heal') s.health = Math.min(100, s.health + 25);
    else if (kind === 'dash') {
      s.invulnerable = 1;
      for (let i = 0; i < 15; i++) move(s.player, ((x || (!y ? s.facing : 0)) / norm) * 7, (y / norm) * 7);
    } else
      for (const e of s.enemies)
        if (riftDistance(e, s.player) < 220 && clearSight(s.player, e)) hitEnemy(s, e, 5);
  }
  const speed = s.charm === 'comet' ? 290 : 232;
  move(s.player, (x / norm) * speed * dt, (y / norm) * speed * dt);
  s.traveled += riftDistance(before, s.player);
  if (x) s.facing = x < 0 ? -1 : 1;
  if (input.fire && s.shotCooldown === 0 && s.bolts.length < 36) {
    const target = s.enemies
      .filter((e) => e.hp > 0 && clearSight(s.player, e))
      .sort((a, b) => riftDistance(a, s.player) - riftDistance(b, s.player))[0];
    const angle = target ? Math.atan2(target.y - s.player.y, target.x - s.player.x) : -Math.PI / 2;
    s.shotsFired++;
    const split = s.charm === 'prism' && s.shotsFired % 3 === 0;
    volley(s, s.player, angle, 520, true, split ? [0, -0.2, 0.2] : [0]);
    s.shotCooldown = s.surge > 0 ? 0.119 : 0.248;
  }
  spaceEnemies(s.enemies, s.player, dt);
  for (const e of s.enemies) {
    if (e.hp <= 0) continue;
    e.flash = Math.max(0, e.flash - dt);
    e.clock -= dt * (s.eclipse ? 1.35 : 1);
    const d = Math.max(1, riftDistance(e, s.player)),
      radius = e.boss ? 40 : 21;
    if (d > radius + 28)
      move(
        e,
        ((s.player.x - e.x) / d) * (e.boss ? 32 : 38 + s.level * 6) * (s.eclipse ? 1.4 : 1) * dt,
        ((s.player.y - e.y) / d) * (e.boss ? 32 : 38 + s.level * 6) * (s.eclipse ? 1.4 : 1) * dt,
        radius,
      );
    else {
      hitPlayer(s, 8);
      if (!s.health) return;
    }
    if (e.clock <= 0 && s.bolts.length < 36 && clearSight(e, s.player)) {
      const angry = e.boss && e.hp <= e.maxHp / 2;
      e.clock = e.boss ? (angry ? 1.65 : 2.25) : e.style === 'fan' ? 3.5 : 4.1;
      volley(
        s,
        e,
        Math.atan2(s.player.y - e.y, s.player.x - e.x),
        e.boss ? 148 : e.style === 'fan' ? 112 : 94,
        false,
        attackDirections(e),
      );
    }
  }

  for (const b of s.bolts) {
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.life -= dt;
    if (!riftFree(b, 4)) {
      b.life = 0;
      continue;
    }
    if (b.friendly) {
      const e = s.enemies.find((e) => e.hp > 0 && riftDistance(e, b) < (e.boss ? 44 : 25));
      if (e) {
        hitEnemy(s, e, 1);
        b.life = 0;
      }
    } else if (riftDistance(b, s.player) < 25) {
      hitPlayer(s, 9);
      if (!s.health) return;
      b.life = 0;
    }
  }
  s.bolts = s.bolts.filter((b) => b.life > 0);
  s.enemies = s.enemies.filter((e) => e.hp > 0);
  s.pickups = s.pickups.filter((p) => {
    const d = riftDistance(p, s.player);
    if (p.kind === 'gem' && d > 30 && d < (s.charm === 'bloom' ? 205 : 86) && clearSight(p, s.player)) {
      p.x += ((s.player.x - p.x) / d) * 420 * dt;
      p.y += ((s.player.y - p.y) / d) * 420 * dt;
    }
    if (d > 34) return true;
    if (p.kind === 'baby') {
      s.rescued++;
      reward(s, p, 75, '#85ffdc');
      s.surge = 3.5;
      s.powerCooldown = 0;
      if (s.charm === 'bloom') s.health = Math.min(100, s.health + 18);
    } else if (p.kind === 'heart') {
      if (s.health >= 100) return true;
      s.health = Math.min(100, s.health + 25);
      effect(s, p, '#70ffc4');
    } else {
      s.score += 10;
      effect(s, p, '#ffe485', 10);
    }
    return false;
  });
  if (!s.portal && s.enemies.length === 0 && !s.pickups.some((p) => p.kind === 'baby')) {
    s.portal = true;
    s.bolts = [];
    effect(s, RIFT_EXIT, '#80ffdd');
  }
  if (s.status === 'playing' && s.portal && riftDistance(s.player, RIFT_EXIT) < 45) {
    if (s.level === 3) {
      s.status = 'won';
      s.score += Math.round(s.health) * 5;
      s.bolts = [];
    } else {
      s.level++;
      s.health = Math.min(100, s.health + 30);
      s.powerCooldown = 0;
      stage(s);
    }
  }
}
export function stepRift(s: RiftState, input: RiftInput, delta: number, power: string, evolutionTier = 1) {
  if (s.status !== 'playing' || !Number.isFinite(delta) || delta <= 0) return;
  let left = Math.min(delta, 0.05);
  while (left > 1e-6 && s.status === 'playing') {
    const dt = Math.min(left, 1 / 120);
    tick(s, input, dt, power, evolutionTier);
    left -= dt;
  }
}
export const RIFT_SAMPLE: MonsterRecord = {
  id: 'rift-guest',
  name: 'Glimmer',
  body: 'Dragon',
  eyes: 'Three eyes',
  horns: 'Crystal horns',
  wings: 'Star wings',
  color: 'Aqua',
  pattern: 'Galaxy',
  power: 'Rainbow shield',
  personality: 'Curious',
  friendship: 1,
  habitat: 'Crystal Cave',
  mouth: 'Fang smile',
  arms: 'Claw arms',
  legs: 'Dinosaur legs',
  tail: 'Dragon tail',
  texture: 'Crystal',
  animation: 'Bounce',
};
