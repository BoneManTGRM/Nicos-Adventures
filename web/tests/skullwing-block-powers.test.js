import { describe, expect, it } from 'vitest';
import { blockPress, blockStep, mate, newBlock } from '../public/games/skullwing/block-run.mjs';
import { fighters } from '../public/games/skullwing/fighters.mjs';
import { newCity } from '../public/games/skullwing/simulation.mjs';

function advance(s, ticks, input = {}) {
  for (let i = 0; i < ticks; i++) blockStep(s, input, 1 / 120);
}

describe('Arcade Run powers', () => {
  it('includes every fighter once as a partner', () => {
    expect(new Set(Object.values(mate))).toEqual(new Set(fighters));
  });

  it.each(fighters)('%s can share charge with a co-op partner and spend it only once', (id) => {
    const s = newBlock(newCity(0, 'easy', id), 2);
    const first = s.actor;
    const other = s.run.partner;
    expect(other.monster).toBe(mate[id]);
    expect(other.monster).not.toBe(id);

    blockPress(s, 'p2power', {});
    expect(s.ultimate).toBe(0);
    advance(s, 120, { up: true, p2up: true });
    for (let n = 0; n < 720 && s.fury < 100; n++) {
      blockStep(s, { attack: true, p2attack: true }, 1 / 120);
    }
    expect(s.fury).toBe(100);
    const before = s.score;
    blockPress(s, 'p2power', {});
    blockPress(s, 'power', {});
    expect(s.fury).toBe(0);
    if (other.monster === 'pip') advance(s, 20);
    if (other.monster === 'nico') advance(s, 77);
    expect(s.score).toBeGreaterThan(before);
    expect(s.actor).toBe(first);
    expect(s.monster).toBe(id);
    expect(s.cast.actor).toBe(other.actor);
    expect(s.cast.monster).toBe(other.monster);
    expect(s.events.filter((e) => e.kind === 'ultimate')).toHaveLength(1);
  });

  it('eases both players through a simultaneous dive and landing at the same rate', () => {
    const s = newBlock(newCity(0, 'easy', 'cinderjaw'), 2);
    const input = { jump: true, p2jump: true };
    for (const key of ['jump', 'p2jump']) blockPress(s, key, input);
    advance(s, 29, input);
    for (const key of ['attack', 'p2attack']) blockPress(s, key, input);
    for (let n = 0; n < 7; n++) {
      advance(s, 15, input);
      expect(s.run.partner.actor.slamDrive).toBeCloseTo(s.actor.slamDrive);
    }
    expect(s.actor.grounded && s.run.partner.actor.grounded).toBe(true);
  });

  it('keeps delayed eruption hits on the side where P2 cast them', () => {
    const s = newBlock(newCity(0, 'easy', 'voidveil'), 2);
    const near = s.buildings.at(-1),
      far = s.buildings[0];
    s.fury = 100;
    blockPress(s, 'p2power', {});
    const afterFirst = near.hp;
    advance(s, 80);
    expect(near.hp).toBeLessThan(afterFirst);
    expect(far.hp).toBe(far.maxHp);
  });

  it('warps only the caster, then lets P1 spend a fresh charge', () => {
    const s = newBlock(newCity(0, 'easy', 'frostfang'), 2);
    const start = s.actor.x;
    s.fury = 100;
    blockPress(s, 'p2power', {});
    advance(s, 48);
    expect(s.actor.x).toBe(start);
    expect(s.run.partner.actor.x).toBe(s.cast.end);
    s.fury = 100;
    blockPress(s, 'power', {});
    expect(s.cast.actor).toBe(s.actor);
    expect(s.buildings[0].frozenUntil).toBeGreaterThan(s.time);
  });
});
