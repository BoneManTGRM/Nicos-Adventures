import { describe, it, expect } from 'vitest';
import { newBlock, nextBlock, blockPress, blockStep } from '../public/games/skullwing/block-run.mjs';
import { newCity } from '../public/games/skullwing/simulation.mjs';
import { fighters } from '../public/games/skullwing/fighters.mjs';
const dt = 1 / 120;
const advance = (s, n, held = {}) => {
  for (let i = 0; i < n; i++) blockStep(s, held, dt);
};
describe('Arcade Run', () => {
  for (const id of fighters) {
    it(id + ' can travel through all nine cities, carrying points and remaining energy', () => {
      let previous;
      for (let day = 1; day <= 9; day++) {
        const s = newBlock(newCity(day - 1, 'easy', id), 1, previous);
        expect(s.run.day).toBe(day);
        expect(s.buildings.length).toBe(day % 3 ? 4 : 5);
        expect(s.score).toBe(previous?.score || 0);
        if (previous) expect(s.defense.hp).toBe(Math.min(12, previous.energy + 1));
        for (let i = 0; i < 120 * 35 && !s.done; i++) {
          const a = s.actor,
            target = s.buildings.find((b) => b.hp > 0);
          const dx = target ? target.x - a.x : 0;
          if (a.escape) blockPress(s, 'jump', { right: true });
          blockStep(
            s,
            {
              right: dx > 95,
              left: dx < -90,
              attack: true,
              up: !!target && Math.abs(dx) <= 95 && a.y < target.h - 78,
            },
            dt,
          );
        }
        expect(s.outcome).toBe('clear');
        expect(s.score).toBeGreaterThan(s.run.base);
        expect(s.events.filter((e) => e.kind === 'clear')).toHaveLength(1);
        previous = nextBlock(s);
      }
    });
  }
  it('shares a single world simulation and a single chain clock across two players', () => {
    const s = newBlock(newCity(0), 2);
    const a = s.actor,
      b = s.run.partner.actor;
    s.chainClock = 4;
    advance(s, 120, { up: true, p2up: true });
    expect(a.cling.building).toBe(s.buildings[0]);
    expect(b.cling.building).toBe(s.buildings.at(-1));
    expect(a.y).toBeCloseTo(b.y);
    expect(s.chainClock).toBeCloseTo(3);
    expect(s.time).toBeCloseTo(1);
    const tower = s.buildings.at(-1),
      hp = tower.hp;
    blockPress(s, 'p2attack', {});
    expect(tower.hp).toBe(hp - 2);
    expect(s.actor).toBe(a);
    expect(s.monster).toBe('skullwing');
    expect(a.swipe).toBe(0);
    expect(b.swipe).toBe(1);
  });
  it('food and electric windows do not retrigger when held', () => {
    const s = newBlock(newCity(0), 1);
    s.defense.hp = 7;
    blockPress(s, 'attack', {});
    advance(s, 60, { attack: true });
    expect(s.defense.hp).toBe(9);
    expect(s.run.food).toBe(1);
    const tower = s.buildings[1];
    s.actor.x = tower.x - tower.w / 2 - 9;
    blockPress(s, 'up', {});
    s.actor.y = tower.pickups[1].y - 54;
    advance(s, 100, { attack: true });
    expect(s.defense.hp).toBe(8);
    expect(s.events.filter((e) => e.kind === 'pickup')).toHaveLength(2);
  });
  it('rewards a quick jump from a crumbling wall only once', () => {
    const s = newBlock(newCity(0), 1);
    blockPress(s, 'up', {});
    s.actor.y = 96;
    for (let i = 0; i < 300 && !s.actor.escape; i++) blockStep(s, { attack: true }, dt);
    expect(s.actor.escape).toBeGreaterThan(0);
    const before = s.score;
    blockPress(s, 'jump', {});
    blockPress(s, 'jump', {});
    expect(s.score).toBe(before + 250);
    expect(s.actor.vy).toBeGreaterThan(0);
  });
  it('idle runs end once, with no further score after game over', () => {
    const s = newBlock(newCity(0, 'hard'), 2);
    advance(s, 120 * 90);
    expect(s.done).toBe(true);
    expect(s.outcome).toBe('defeat');
    expect(s.events.filter((e) => e.kind === 'defeat')).toHaveLength(1);
    const score = s.score;
    blockPress(s, 'p2attack', {});
    advance(s, 120, { attack: true });
    expect(s.score).toBe(score);
  });
});
