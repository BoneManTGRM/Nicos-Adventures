import { describe, expect, it } from 'vitest';
import { newCity, press, step } from '../public/games/skullwing/simulation.mjs';
import { fighters } from '../public/games/skullwing/fighters.mjs';
import { newHunt, huntStep, huntPress, avoidByJump, titanIndex } from '../public/games/skullwing/hunt.mjs';
import { career, award, grade } from '../public/games/skullwing/progress.mjs';
const dt = 1 / 120;
function play(s, controls) {
  let lastTurn = 0;
  for (let n = 0; n < 120 * 45 && !s.done; n++) {
    const h = s.hunt;
    if (controls && h.phase === 'warn' && h.timer < 0.185 && lastTurn !== h.turn) {
      lastTurn = h.turn;
      huntPress(s, avoidByJump(h) ? 'jump' : 'dash');
    }
    if (controls && s.fury >= 100) huntPress(s, 'power');
    huntStep(s, { attack: controls }, dt);
  }
  return s;
}
describe('Titan Hunt', () => {
  for (const monster of fighters) {
    for (const difficulty of ['easy', 'hard']) {
      it(monster + ' can beat all 9 cities on ' + difficulty + ' by reacting to warnings', () => {
        for (const i of titanIndex.keys()) {
          const s = play(newHunt(newCity(i, difficulty, monster)), true);
          expect(s.done).toBe(true);
          expect(s.outcome).toBe('clear');
          expect(s.hunt.enraged).toBe(true);
          expect(s.hunt.superCount).toBeGreaterThan(0);
          expect(s.events.some((e) => e.kind === 'warning')).toBe(true);
          expect(s.events.filter((e) => e.kind === 'clear')).toHaveLength(1);
          expect(grade(s)).toBeGreaterThanOrEqual(2);
        }
      });
    }
    it(monster + ' can charge and spend a special on buildings', () => {
      const s = newCity(0, 'hard', monster);
      s.defense.hp = 3;
      const health = () => s.buildings.reduce((n, b) => n + b.hp, 0),
        max = health();
      press(s, 'power');
      expect(health()).toBe(max);
      s.fury = 100;
      press(s, 'power');
      expect(s.fury).toBe(0);
      if (monster === 'pip' || monster === 'nico') {
        expect(health()).toBe(max);
        const firstHit = monster === 'pip' ? 0.16 : 0.64;
        for (let i = 0; i < firstHit / dt; i++) step(s, {}, dt);
      }
      expect(health()).toBeLessThan(max);
      expect(s.defense.hp).toBe(monster === 'gingerbread' ? 4 : 3);
      const after = health();
      press(s, 'power');
      expect(health()).toBe(after);
    });
  }
  it('Cinderjaw strikes three times without recharging or hitting after a knockout', () => {
    for (const expected of [2, 3]) {
      const s = newHunt(newCity(0, 'easy', 'cinderjaw'));
      s.fury = 100;
      if (expected === 2) s.hunt.hp = 25;
      huntPress(s, 'power');
      expect(s.hunt.chain).toBe(1);
      for (let i = 0; i < 125; i++) huntStep(s, {}, dt);
      expect(s.events.filter((e) => e.kind === 'titanHit')).toHaveLength(expected);
      expect(s.fury).toBe(0);
      expect(s.outcome).toBe(expected === 2 ? 'clear' : null);
    }
  });
  it('Frostfang blocks one strike and counters when the shield shatters', () => {
    const s = newHunt(newCity(0, 'hard', 'frostfang'));
    s.fury = 100;
    huntPress(s, 'power');
    const hp = s.hunt.hp;
    for (let i = 0; i < 300; i++) huntStep(s, {}, dt);
    expect(s.hunt.life).toBe(s.hunt.maxLife);
    expect(s.hunt.hp).toBeLessThan(hp);
    for (let i = 0; i < 300; i++) huntStep(s, {}, dt);
    expect(s.hunt.life).toBe(s.hunt.maxLife - 1);
  });
  it('Ice Age clears incoming shots and makes frozen towers brittle', () => {
    const s = newCity(0, 'hard', 'frostfang');
    s.fury = 100;
    s.defense.attacks.push({ phase: 'flight' });
    press(s, 'power');
    expect(s.defense.attacks).toHaveLength(0);
    expect(s.defense.next).toBeGreaterThanOrEqual(4);
    const hp = s.buildings[0].hp;
    press(s, 'attack');
    expect(s.buildings[0].hp).toBe(hp - 2);
  });
  it('Warp crosses the target smoothly, restores dash and respects the arena edge', () => {
    for (const x of [220, 330]) {
      const s = newHunt(newCity(0, 'easy', 'voidveil'));
      s.hunt.x = x;
      s.hunt.cooldown = 1;
      s.fury = 100;
      huntPress(s, 'power');
      expect(s.hunt.cooldown).toBe(0);
      for (let i = 0; i < 45; i++) {
        const old = s.actor.x;
        huntStep(s, {}, dt);
        expect(Math.abs(s.actor.x - old)).toBeLessThan(10);
      }
      expect(s.actor.x > x).toBe(x === 220);
      expect(Math.abs(s.actor.x - x)).toBeLessThan(111);
    }
    const city = newCity(0, 'easy', 'voidveil');
    press(city, 'climb');
    const start = city.actor.x;
    city.fury = 100;
    press(city, 'power');
    for (let i = 0; i < 60; i++) step(city, {}, dt);
    expect(city.actor.cling).toBeNull();
    expect(city.actor.x - start).toBeGreaterThan(200);
  });
  it('awards a perfect dodge once when escaping a targeted rift', () => {
    const s = newHunt(newCity(1));
    while (s.hunt.phase !== 'warn' || s.hunt.timer > 0.14) huntStep(s, {}, dt);
    expect(s.hunt.move).toBe('rift');
    huntPress(s, 'dash');
    for (let i = 0; i < 112; i++) huntStep(s, {}, dt);
    expect(s.hunt.perfect).toBe(1);
    expect(s.hunt.life).toBe(6);
    expect(s.fury).toBe(52);
    expect(s.score).toBe(150);
  });
  it('idle players lose and cannot claim stars', () => {
    const s = play(newHunt(newCity(0, 'hard')), false);
    expect(s.outcome).toBe('defeat');
    expect(s.done).toBe(true);
    expect(grade(s)).toBe(0);
  });
  it('keeps the best grade for each mode and guards locked auras', () => {
    const data = career({ skin: 4, medals: [-1, null] });
    expect(data.skin).toBe(0);
    const s = play(newHunt(newCity(0)), true);
    expect(award(data, s)).toBe(1);
    expect(data.total).toBe(3);
    s.time = 40;
    s.hunt.life = 1;
    expect(award(data, s)).toBe(-1);
    expect(data.total).toBe(3);
    const c = newCity(0);
    c.outcome = 'clear';
    c.maxCombo = 3;
    c.wrecks.car = 4;
    expect(award(data, c)).toBe(2);
    expect(data.total).toBe(6);
    expect(career({ ...data, skin: 2 }).skin).toBe(2);
  });
});
