import { describe, expect, it } from 'vitest';
import { blockPress, blockStep, newBlock } from '../public/games/skullwing/block-run.mjs';
import { dragonFire, huntPress, huntStep, newHunt } from '../public/games/skullwing/hunt.mjs';
import { newCity, press, step } from '../public/games/skullwing/simulation.mjs';

const dt = 1 / 120;
const events = (s, kind) => s.events.filter(e => e.kind === kind);
function advance(s, frames, input = {}) {
  const move = s.hunt ? huntStep : s.run ? blockStep : step;
  for (let i = 0; i < frames; i++) move(s, input, dt);
}
function city() {
  const s = newCity(0, 'easy', 'nico');
  s.cars = [];
  return s;
}

describe('Nico', () => {
  it('alternates a fast punch with a harder kick that reaches a more distant wall', () => {
    const s = city(), tower = s.buildings[0];
    press(s, 'attack');
    expect(tower.hp).toBe(tower.maxHp - 1);
    expect(s.actor.hand).toBe(1);
    advance(s, 32);
    s.actor.x = 26;
    press(s, 'attack');
    expect(tower.hp).toBe(tower.maxHp - 3);
    expect(events(s, 'swing').at(-1)).toMatchObject({ hand: 0, kick: true, x: 107, y: 85 });
    advance(s, 44);
    press(s, 'attack');
    expect(s.actor.hand).toBe(1);
    expect(tower.hp).toBe(tower.maxHp - 3);
  });

  it.each([true, false])('finishes a held combo at a window unless interrupted by Grab (%s)', grab => {
    const s = city(), tower = s.buildings[0];
    tower.hp = 2;
    press(s, 'attack');
    const resident = tower.rooms.find(r => r.open).resident;
    advance(s, 14, { attack: true });
    if (grab) press(s, 'grab');
    advance(s, 160, { attack: true });
    expect(events(s, 'swing').map(e => e.hand)).toEqual(grab ? [1] : [1, 0]);
    expect(tower.hp).toBe(1);
    if (!grab) press(s, 'grab');
    expect(s.actor.haul.target).toBe(resident);
  });

  it('hits with both moves in Titan Hunt and can land a high kick while backing away', () => {
    const s = newHunt(city()), h = s.hunt;
    s.actor.x = h.x - 82;
    advance(s, 1, { attack: true });
    expect(events(s, 'titanHit')[0]).toMatchObject({ damage: 8, move: 'punch' });
    advance(s, 32, { left: true });
    expect(h.x - s.actor.x).toBeGreaterThan(118);
    advance(s, 1, { left: true, attack: true });
    expect(events(s, 'titanHit')[1]).toMatchObject({ damage: 15, move: 'kick' });
  });

  it('can perform the full combination as player two without moving player one', () => {
    const s = newBlock(newCity(0, 'easy', 'pip'), 2);
    const tower = s.buildings.at(-1);
    s.cars = [];
    expect(s.run.partner.monster).toBe('nico');
    advance(s, 36, { p2attack: true });
    expect(events(s, 'swing').map(e => e.hand)).toEqual([1, 0]);
    expect(tower.hp).toBe(tower.maxHp - 3);
    expect(s.actor.swipe).toBe(0);
  });

  it.each(['city', 'hunt', 'arcade'])('flips once on the second jump and can break into a dive kick in %s', mode => {
    const s = mode === 'arcade' ? newBlock(city(), 1) : mode === 'hunt' ? newHunt(city()) : city();
    const act = s.run ? blockPress : s.hunt ? huntPress : press;
    if (s.hunt) s.actor.x = 190;
    const a = s.actor;
    act(s, 'jump', {});
    expect(a.ninjaFlip).toBe(0);
    advance(s, 14);
    act(s, 'jump', {});
    expect(a.ninjaFlip).toBe(1);
    advance(s, 12);
    act(s, 'jump', {});
    expect(events(s, 'flap')).toHaveLength(1);
    expect(a.ninjaFlip).toBeCloseTo(1 - 0.1 / 0.42);
    const start = a.x;
    act(s, 'attack', {});
    expect(a).toMatchObject({ ninjaFlip: 0, dive: true, diveStyle: 'kick' });
    advance(s, 28);
    const landing = events(s, 'stomp')[0];
    expect(landing).toMatchObject({ kick: true, belly: false, meteor: false });
    expect(landing.x).toBeGreaterThan(start + 36);
    if (s.hunt) expect(s.hunt.hp).toBe(s.hunt.max - 31);
    else expect(s.buildings[0].hp).toBe(s.buildings[0].maxHp - 5);
  });

  it('sends two close-range pulses from the moving Spin Kick with one charge', () => {
    const s = city();
    press(s, 'roar');
    press(s, 'roar');
    expect(s.actor.spinKick).toBe(1);
    expect(s.charge).toBe(0);
    advance(s, 26, { right: true });
    expect(s.waves).toHaveLength(2);
    expect(s.waves[1].x).toBeGreaterThan(s.waves[0].x);
    advance(s, 40);
    expect(s.actor.spinKick).toBe(0);
    expect(s.buildings[0].hp).toBe(s.buildings[0].maxHp - 4);
    expect(s.buildings[1].hp).toBe(s.buildings[1].maxHp);
  });
});

describe('Fire Dragon', () => {
  it.each(['city', 'co-op', 'hunt'])('sweeps five times on the rendered path in %s and leaves at 1.8s', mode => {
    const s = mode === 'co-op' ? newBlock(newCity(0, 'easy', 'pip'), 2) : mode === 'hunt' ? newHunt(city()) : city();
    s.cars = [];
    s.fury = 100;
    if (s.run) blockPress(s, 'p2power', {});
    else if (s.hunt) huntPress(s, 'power');
    else press(s, 'power');
    expect(s.ultimate).toBe(1);
    const times = [0.64, 0.84, 1.04, 1.24, 1.44];
    for (let n = 1; n <= 216; n++) {
      advance(s, 1, { right: true, p2right: true });
      expect(s.ultimate).toBeCloseTo(1 - n / 216);
      expect(events(s, 'dragonHit')).toHaveLength(times.filter(t => t <= n / 120).length);
    }
    expect(s.ultimate).toBe(0);
    const flames = events(s, 'dragonHit');
    for (const [index, impact] of flames.entries()) {
      expect(impact).toMatchObject({ index, monster: 'nico', ...dragonFire(s, times[index] / 1.8) });
    }
    if (s.hunt) {
      expect(s.hunt.hp).toBe(s.hunt.max - 60);
      expect(events(s, 'titanHit').map(e => e.x)).toEqual(flames.map(e => e.x));
    } else {
      expect(flames[4].x - flames[0].x).toBe(s.run ? -320 : 320);
      const hits = events(s, 'hit');
      expect(hits.every(e => e.monster === 'nico' && e.style === 'ultimate')).toBe(true);
      expect(new Set(hits.map(e => e.b)).size).toBeGreaterThanOrEqual(2);
    }
  });

  it('stops damaging a titan as soon as the second flame knocks it out', () => {
    const s = newHunt(city());
    s.fury = 100;
    s.hunt.hp = 24;
    huntPress(s, 'power');
    advance(s, 216);
    expect(events(s, 'titanHit')).toHaveLength(2);
    expect(events(s, 'vanquish')).toHaveLength(1);
    expect(s.outcome).toBe('clear');
  });
});
