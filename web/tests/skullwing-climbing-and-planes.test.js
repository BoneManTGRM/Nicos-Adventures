import {describe, expect, it} from 'vitest';
import {cities} from '../public/games/skullwing/cities.mjs';
import {fighters} from '../public/games/skullwing/fighters.mjs';
import {newCity, press, step} from '../public/games/skullwing/simulation.mjs';

const dt = 1/120;
const scenarios = fighters.flatMap(monster => ['easy', 'hard'].map(difficulty => [monster, difficulty]));

function advance(city, seconds, input = {}) {
  const controls = {left: false, right: false, ...input};
  for (let frame = 0; frame < Math.round(seconds / dt); frame++) step(city, controls, dt);
}

function approachTower(city, side) {
  const tower = city.buildings.reduce((tallest, b) => b.h > tallest.h ? b : tallest);
  city.actor.x = tower.x + side * (tower.w / 2 + 8);
  city.actor.face = city.actor.yaw = -side;
  return tower;
}

describe('facade durability', () => {
  it('gives taller towers progressively more health across districts', () => {
    const buildings = cities.flatMap((_, district) => newCity(district).buildings);
    const short = buildings.filter(b => b.h <= 88);
    const medium = buildings.filter(b => b.h > 88 && b.h <= 147);
    const tall = buildings.filter(b => b.h > 147 && b.h < 170);
    const skyscrapers = buildings.filter(b => b.h >= 170);
    for (const [group, hp] of [[short, 3], [medium, 4], [tall, 5], [skyscrapers, 6]]) {
      expect(group.length).toBeGreaterThan(0);
      expect(group.every(b => b.hp === hp && b.maxHp === hp)).toBe(true);
    }
  });
});

describe('plane attacks', () => {
  it('shows harmless pulses on Easy', () => {
    const city = newCity(0, 'easy');
    advance(city, .4);
    expect(city.air.flashes.length).toBeGreaterThan(0);
    advance(city, 2);
    expect(city.events.some(e => e.kind === 'hurt')).toBe(false);
  });

  it.each([false, true])('fires a warned Hard-mode shot unless the plane is caught (%s)', caught => {
    const city = newCity(0, 'hard');
    const plane = city.air.planes[0];
    city.defense.turn = 2;
    city.defense.next = .01;
    advance(city, 1);
    expect(city.defense.attacks[0]).toMatchObject({type: 'plane', phase: 'warning'});
    expect(city.defense.attacks[0].source).toBe(plane);
    if (caught) {
      press(city, 'plane');
      expect(city.actor.haul?.target).toBe(plane);
    }
    advance(city, 1);
    expect(city.events.filter(e => e.kind === 'bolt' && e.type === 'plane')).toHaveLength(caught ? 0 : 1);
    expect(city.defense.hp).toBe(caught ? 5 : 4);
  });
});

describe.each(scenarios)('%s on %s', (monster, difficulty) => {
  it('climbs partway, holds position, and punches the gripped wall until it falls', () => {
    const city = newCity(0, difficulty, monster);
    const tower = approachTower(city, -1);
    press(city, 'climb');
    expect(city.actor.cling?.building).toBe(tower);
    const initialHeight = city.actor.y;
    press(city, 'jump');
    advance(city, .24, {jump: true});
    const heldHeight = city.actor.y;
    expect(heldHeight).toBeGreaterThan(initialHeight);
    expect(heldHeight).toBeLessThan(tower.h);
    advance(city, .25);
    expect(city.actor.y).toBeCloseTo(heldHeight, 5);
    press(city, 'attack');
    expect(tower.hp).toBe(tower.maxHp - 1);
    expect(tower.hitY).toBeGreaterThan(heldHeight);
    expect(city.actor.dive).toBe(false);
    expect(city.actor.cling?.building).toBe(tower);
    advance(city, 3, {attack: true});
    expect(tower.hp).toBe(0);
    expect(city.actor.cling).toBeNull();
    expect(city.events.filter(e => e.kind === 'collapse' && e.b === tower)).toHaveLength(1);
  });

  it('can release the facade or climb the opposite side all the way onto the roof', () => {
    const city = newCity(0, difficulty, monster);
    const tower = approachTower(city, 1);
    press(city, 'climb');
    expect(city.actor.cling?.building).toBe(tower);
    press(city, 'climb');
    expect(city.actor.cling).toBeNull();
    advance(city, .3);
    approachTower(city, 1);
    press(city, 'climb');
    press(city, 'jump');
    advance(city, 2.5, {jump: true});
    expect(city.actor.cling).toBeNull();
    expect(city.actor.support).toBe(tower);
    expect(city.actor.grounded).toBe(true);
    expect(city.actor.y).toBe(tower.h);
  });

  it('catches a passing plane during normal play and eats it only once', () => {
    const city = newCity(0, difficulty, monster);
    if (city.defense) city.defense.hp = 3;
    for (let attempt = 0; attempt < 30 && !city.actor.haul; attempt++) {
      advance(city, .1);
      press(city, 'plane');
    }
    const held = city.actor.haul;
    expect(held?.kind).toBe('plane');
    expect(held.target.state).toBe('held');
    const eat = monster === 'nacho' ? 'extra' : 'grab';
    press(city, eat);
    press(city, eat);
    advance(city, 1.4);
    expect(city.actor.haul).toBeNull();
    expect(city.air.planes).not.toContain(held.target);
    expect(city.events.filter(e => e.kind === 'chomp')).toHaveLength(1);
    expect(city.score).toBe(150);
    if (city.defense) expect(city.defense.hp).toBe(4);
  });

  it('keeps a grip on a missed catch, lets go to catch a close plane, and throws it into a tower', () => {
    const city = newCity(0, difficulty, monster);
    const tower = approachTower(city, -1);
    // Leave enough room for the released plane to cross the facade.
    city.buildings = [tower];
    city.cars = [];
    press(city, 'climb');
    expect(city.actor.cling?.building).toBe(tower);
    const plane = city.air.planes[0];
    plane.x = city.actor.x + 400;
    press(city, 'plane');
    expect(city.actor.haul).toBeNull();
    expect(city.actor.cling?.building).toBe(tower);
    plane.x = city.actor.x + 30;
    plane.y = city.actor.y + 74;
    press(city, 'plane');
    expect(city.actor.cling).toBeNull();
    expect(city.actor.haul?.target).toBe(plane);
    city.actor.x = tower.x - tower.w / 2 - 125;
    advance(city, .6);
    press(city, 'plane');
    advance(city, 1.6);
    expect(city.actor.haul).toBeNull();
    expect(city.air.planes).not.toContain(plane);
    expect(city.events.filter(e => e.kind === 'planeCrash')).toHaveLength(1);
    expect(tower.hp).toBe(tower.maxHp - 2);
  });
});
