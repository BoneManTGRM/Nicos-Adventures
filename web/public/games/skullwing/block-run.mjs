import { drain } from './block-items.mjs';
// One block per round. Only the run totals survive a change of district.
import { makeDefense } from './defense.mjs';
import { makeTraffic } from './traffic.mjs';
import { makePedestrians } from './pedestrians.mjs';
import { makeRooms } from './residents.mjs';
import { newCity, step, stepActor, stepSlam, press } from './simulation.mjs';
import { releaseWall } from './climb.mjs';
import { specials } from './hunt.mjs';

export const mate = {
  skullwing: 'nacho',
  nacho: 'gingerbread',
  gingerbread: 'skullwing',
  cinderjaw: 'frostfang',
  frostfang: 'voidveil',
  voidveil: 'cinderjaw',
  axel: 'crocwing',
  crocwing: 'pip',
  pip: 'nico',
  nico: 'axel',
};
export const pads = ['left', 'right', 'up', 'down', 'jump', 'attack'];
export function newBlock(s, players, previous) {
  const day = (previous?.day || 0) + 1,
    hard = s.difficulty === 'hard';
  const count = day % 3 === 0 ? 5 : 4;
  const run = (s.run = {
    day,
    players,
    first: s.actor,
    start: previous?.start ?? s.district,
    base: previous?.score || 0,
    food: 0,
    loot: 0,
    drain: hard ? 8 : 12,
    bonus: 0,
  });
  s.score = run.base;
  // Like Titan Hunt, start partly charged so a short round has time for a special.
  s.fury = 25;
  s.defense = makeDefense();
  const max = hard ? 9 : 12;
  s.defense.hp = previous ? Math.min(max, previous.energy + 1) : max;
  s.defense.maxHp = max;
  s.defense.next = 1.8;
  s.defense.interval = Math.max(1.52, (hard ? 2.45 : 3.3) - 0.115 * (day - 1));
  s.buildings.length = count;
  let edge = 91;
  const heights = [205, 306, 245, 275, 186, 323, 209, 263, 292];
  for (const [i, b] of s.buildings.entries()) {
    b.landmark = false;
    b.w = 100 + ((i * 7 + s.district * 5) % 20);
    b.x = edge + b.w / 2;
    b.h = heights[(i + (day - 1) * 2 + s.district) % heights.length];
    b.hp = b.maxHp =
      10 + Math.floor((b.h - 180) / 35) + Math.min(6, Math.floor((day - 1) / 2)) + (players === 2 ? 3 : 0);
    b.rooms = makeRooms(b, s.district, i).filter((r) => r.y < 76);
    b.pickups = [];
    const top = b.h - 38;
    const order = (i + day - 1) % 4;
    b.pickups.push({ y: top, type: order % 2 === 0 ? 'burger' : 'gem' });
    if (b.h > 235) b.pickups.push({ y: top - 68, type: order === 1 ? 'zap' : 'gem' });
    if (i === 0) b.pickups.push({ y: 54, type: day === 1 ? 'burger' : 'gem' });
    edge += b.w + 34;
  }
  s.length = edge + 57;
  s.cars = makeTraffic(s.buildings, s.district, s.length);
  s.people = makePedestrians(s.buildings, s.district);
  s.actor.x = 45;
  if (players === 2) {
    const monster = mate[s.monster],
      actor = newCity(s.district, s.difficulty, monster).actor;
    actor.x = s.length - 45;
    actor.face = actor.yaw = -1;
    run.partner = { monster, actor };
  }
  return s;
}
export function nextBlock(s) {
  return { day: s.run.day, start: s.run.start, score: s.score, energy: s.defense.hp };
}
function partnerTurn(s, fn) {
  const other = s.run.partner;
  if (!other) return;
  const { actor, monster } = s;
  s.actor = other.actor;
  s.monster = other.monster;
  try {
    fn();
  } finally {
    s.actor = actor;
    s.monster = monster;
  }
}
export function pad2(input) {
  const held = {};
  for (const key of pads) held[key] = !!input['p2' + key];
  return held;
}
export function blockPress(s, key, input) {
  if (s.finishWait || s.outcome) return;
  const secondary = key.startsWith('p2'),
    move = secondary ? key.slice(2) : key;
  if (!pads.includes(move) && move !== 'power') return;
  function act() {
    const a = s.actor;
    const held = secondary ? pad2(input) : input;
    if (move === 'jump' && a.escape > 0) {
      a.escape = 0;
      a.coyote = 0.12;
      a.cling = null;
      a.dive = false;
      a.support = null;
      a.vx = 220 * (Number(!!held.right) - Number(!!held.left) || a.face);
      s.score += 250;
      s.events.push({ kind: 'escape', x: a.x, y: a.y + 56 });
    }
    if (move === 'jump' && a.cling) {
      const side = a.cling.side;
      releaseWall(s, true);
      const dir = Number(!!held.right) - Number(!!held.left) || -side;
      a.vx = dir * 245;
      a.face = dir;
    }
    press(s, move, held);
  }
  if (secondary) partnerTurn(s, act);
  else act();
}
function move(s, held, dt, second) {
  const a = s.actor;
  if (a.cling && !a.cling.building.hp) releaseWall(s, true);
  if (a.escape > 0) {
    a.escape = Math.max(0, a.escape - dt);
    if (!a.escape && !s.finishWait && s.defense.hurt <= 0) {
      drain(s);
      s.defense.hurt = 0.85;
      s.events.push({ kind: 'hurt', x: a.x, y: a.y + 30 });
    }
  }
  if (a.cling && !held.up && !held.down && (held.left || held.right)) {
    releaseWall(s, true);
  }
  if (second) {
    stepActor(s, held, dt);
    a.splashPose = Math.max(0, a.splashPose - 2.4 * dt);
    stepSlam(a, dt);
  } else step(s, held, dt);
}
export function blockStep(s, input, dt) {
  if (s.done) return;
  const run = s.run;
  if (s.outcome) {
    step(s, {}, dt);
    return;
  }
  if (run.partner) partnerTurn(s, () => move(s, s.finishWait ? {} : pad2(input), dt, true));
  move(s, s.finishWait ? {} : input, dt, false);
  if (s.finishWait && !run.settled) {
    run.settled = true;
    run.bonus = Math.max(0, Math.ceil(30 - s.time)) * 25;
    s.score += run.bonus;
  } else if (!s.outcome && !s.finishWait) {
    run.drain -= dt;
    if (run.drain <= 0) {
      run.drain = Math.max(5, (s.difficulty === 'hard' ? 8 : 12) - run.day * 0.34);
      drain(s);
    }
  }
}

// Both players fill one meter and can spend it on either fighter's special.
export function setupRunPowers() {
  const second = document.createElement('button');
  second.id = 'p2power';
  second.dataset.action = 'p2power';
  second.setAttribute('aria-keyshortcuts', '/');
  second.append(document.createElement('span'));
  document.getElementById('pause').before(second);
}
export function runPowers(s, es) {
  const partner = s.run.partner;
  const amount = Math.floor(s.fury);
  function show(id, monster, player, key) {
    const button = document.getElementById(id);
    const special = specials[monster];
    const name = special[es ? 1 : 0];
    const text = button.lastElementChild;
    const label = (partner ? player + ' · ' : '') + key + '  ' + (amount >= 100 ? '⚡' : amount + '%');
    if (text.textContent === name && button.dataset.meter === label) return;
    text.textContent = name;
    button.dataset.meter = label;
    button.style.setProperty('--element', special[2]);
    button.style.setProperty('--amount', amount + '%');
    button.classList.toggle('charged', amount >= 100);
    button.setAttribute('aria-disabled', String(amount < 100));
    button.title = name + ' (' + key + ')';
  }
  show('power', s.monster, 'P1', 'Q');
  if (partner) show('p2power', partner.monster, 'P2', '/');
}
