import { describe, expect, it } from 'vitest';
import { blockPress, blockStep, newBlock } from '../public/games/skullwing/block-run.mjs';
import { churroHits, churroHome, churroPosition, huntPress, huntStep, newHunt } from '../public/games/skullwing/hunt.mjs';
import { newCity, press, step } from '../public/games/skullwing/simulation.mjs';

const dt = 1 / 120;
const events = (s, kind) => s.events.filter((e) => e.kind === kind);
function advance(s, ticks, input = {}) {
  const move = s.run ? blockStep : s.hunt ? huntStep : step;
  for (let n = 0; n < ticks; n++) move(s, input, dt);
}

describe('Runebreak', () => {
  it('protects Axel beyond the blast but only against one titan strike', () => {
    const s = newHunt(newCity(0, 'hard', 'axel'));
    s.fury = 100;
    huntPress(s, 'power');
    expect(s.hunt.hp).toBe(s.hunt.max - 42);
    advance(s, 120);
    expect(s.ultimate).toBe(0);
    expect(s.runeShield).toBe(true);
    advance(s, 180);
    expect(s.hunt.life).toBe(s.hunt.maxLife);
    expect(s.runeShield).toBe(false);
    expect(events(s, 'runeBlock')).toHaveLength(1);
    advance(s, 300);
    expect(s.hunt.life).toBe(s.hunt.maxLife - 1);
  });

  it('keeps P2’s rune active after a partner power and saves the last shared heart', () => {
    const s = newBlock(newCity(0, 'hard', 'nico'), 2);
    s.cars = [];
    s.defense.hp = 1;
    s.fury = 100;
    blockPress(s, 'p2power', {});
    expect(s.runeOwner).toBe(s.run.partner.actor);
    advance(s, 120);
    s.fury = 100;
    blockPress(s, 'power', {});
    function shoot() {
      const x = s.actor.x;
      s.defense.attacks.push({ type: 'drone', phase: 'flight', age: 0, travel: 0.4, ox: x, tx: x, oy: 44, ty: 44 });
      advance(s, 1);
    }
    shoot();
    expect(s.defense.hp).toBe(1);
    expect(s.outcome).toBeNull();
    expect(s.runeShatter).toBeGreaterThan(0);
    advance(s, 132);
    shoot();
    expect(s.defense.hp).toBe(0);
    expect(s.outcome).toBe('defeat');
  });
});

describe('Vortex', () => {
  it('interrupts a titan’s windup, hits four times and gives the player a full opening', () => {
    const s = newHunt(newCity(0, 'hard', 'crocwing'));
    advance(s, 145);
    expect(s.hunt.phase).toBe('warn');
    s.fury = 100;
    huntPress(s, 'power');
    for (let i = 1; i <= 4; i++) {
      expect(s.hunt.hp).toBe(s.hunt.max - 9 * i);
      advance(s, 24);
    }
    advance(s, 90);
    expect(events(s, 'titanHit')).toHaveLength(4);
    expect(s.hunt.phase).toBe('rest');
    expect(s.hunt.life).toBe(s.hunt.maxLife);
    advance(s, 30);
    expect(s.hunt.phase).toBe('warn');
  });

  it('draws two towers toward the same center while the caster moves away', () => {
    const s = newCity(0, 'hard', 'crocwing');
    const [first, second] = s.buildings;
    s.cars = [];
    const center = (first.x + second.x) / 2;
    s.actor.x = center - 72;
    s.fury = 100;
    press(s, 'power');
    advance(s, 72, { left: true });
    expect(s.cast.center).toBeCloseTo(center);
    expect(first.tilt).toBe(1);
    expect(second.tilt).toBe(-1);
    for (const b of [first, second]) expect(b.hp).toBe(Math.max(0, b.maxHp - 12));
    expect(s.defense.drone.disabled).toBeGreaterThan(0);
  });
});

describe('Churro Rush', () => {
  it.each(['city', 'arcade', 'hunt'])('lands five pounces on the drawn path and returns to moving Pip in %s', (mode) => {
    const s = mode === 'arcade'
      ? newBlock(newCity(0, 'easy', 'crocwing'), 2)
      : mode === 'hunt' ? newHunt(newCity(0, 'easy', 'pip')) : newCity(0, 'easy', 'pip');
    const pip = s.run?.partner.actor ?? s.actor;
    s.cars = [];
    s.fury = 100;
    if (s.run) blockPress(s, 'p2power', {});
    else if (s.hunt) huntPress(s, 'power');
    else press(s, 'power');
    let pos = churroPosition(s);
    expect(pos).toMatchObject(churroHome(pip, s));
    for (let n = 1; n <= 120; n++) {
      advance(s, 1, { right: true, p2left: true });
      const next = churroPosition(s);
      expect(Math.hypot(next.x - pos.x, next.y - pos.y)).toBeLessThan(36);
      pos = next;
      expect(events(s, 'churroHit').length).toBe(churroHits.filter((t) => t <= n / 120).length);
    }
    expect(s.ultimate).toBe(0);
    expect(pos).toMatchObject(churroHome(pip, s));
    expect(s.cast.start.x).not.toBeCloseTo(pos.x);
    const hits = events(s, s.hunt ? 'titanHit' : 'hit');
    events(s, 'churroHit').forEach((point, i) => {
      const { x, y } = churroPosition(s, churroHits[i]);
      expect(point).toMatchObject({ x, y });
      expect(hits.some((e) => Math.hypot(e.x - point.x, e.y - point.y) < 1)).toBe(true);
    });
    if (s.hunt) expect(s.hunt.hp).toBe(s.hunt.max - 60);
    else expect(hits.every((e) => e.monster === 'pip')).toBe(true);
  });

  it('stops scoring after the knockout', () => {
    const s = newHunt(newCity(0, 'easy', 'pip'));
    s.hunt.hp = 22;
    s.fury = 100;
    huntPress(s, 'power');
    advance(s, 120);
    expect(events(s, 'titanHit')).toHaveLength(2);
    expect(events(s, 'vanquish')).toHaveLength(1);
    expect(s.outcome).toBe('clear');
  });

  it('tracks Frostfang across the arena and leaves room for Churro at both edges', () => {
    const s = newHunt(newCity(2, 'hard', 'pip'));
    expect(churroHome(s.actor, s).x).toBeGreaterThanOrEqual(40);
    advance(s, 232);
    expect(s.hunt).toMatchObject({ phase: 'attack', move: 'rush' });
    s.fury = 100;
    huntPress(s, 'power');
    for (let n = 0; n < 120; n++) {
      const before = s.hunt.x;
      s.events.length = 0;
      huntStep(s, {}, dt);
      for (const point of events(s, 'churroHit')) {
        expect(Math.abs(point.x - before)).toBeLessThanOrEqual(32);
        expect(point.x).toBeGreaterThanOrEqual(68);
        expect(point.x).toBeLessThanOrEqual(s.length - 68);
        expect(events(s, 'titanHit')[0]).toMatchObject({ x: point.x, y: point.y });
      }
    }
    expect(s.hunt.hp).toBe(s.hunt.max - 60);
  });
});
