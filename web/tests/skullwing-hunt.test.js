import { describe, expect, it } from 'vitest';
import { newCity, press } from '../public/games/skullwing/simulation.mjs';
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
  for (const monster of ['skullwing', 'nacho', 'gingerbread']) {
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
      expect(health()).toBeLessThan(max);
      expect(s.defense.hp).toBe(monster === 'gingerbread' ? 4 : 3);
      const after = health();
      press(s, 'power');
      expect(health()).toBe(after);
    });
  }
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
