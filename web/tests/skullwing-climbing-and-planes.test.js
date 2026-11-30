import {describe, expect, it} from 'vitest';
import {cities} from '../public/games/skullwing/cities.mjs';
import {fighters} from '../public/games/skullwing/fighters.mjs';
import {carryAnchor} from '../public/games/skullwing/nacho-moves.mjs';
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

it('preserves each skyline and gives every district at least twice the original structural health', () => {
  // Original total HP and the pre-expansion tallest building in save-slot order.
  const baseline = [[43,164],[59,175],[64,168],[57,153],[57,122],[67,170],[48,106],[68,161],[75,164]];
  expect(baseline).toHaveLength(cities.length);
  for (const [district, [hp, height]] of baseline.entries()) {
    const {buildings} = newCity(district);
    expect(Math.max(...buildings.map(b => b.h))).toBe(height + 76);
    expect(buildings[0].h).toBeGreaterThanOrEqual(135);
    expect(buildings.reduce((sum, b) => sum + b.hp, 0)).toBeGreaterThanOrEqual(hp * 2);
    expect(buildings.every(b => b.hp === b.maxHp && [10,12,14,16].includes(b.maxHp))).toBe(true);
  }
});

it('keeps the last structural point through an opening punch and the car it sends into the same wall', () => {
  const city = newCity(0), tower = city.buildings[0], car = city.cars[0];
  tower.hp = 1;
  press(city, 'attack');
  advance(city, .48, {attack:true});
  expect(car.state).toBe('wreck');
  expect(tower.hp).toBe(1);
  expect(tower.rooms.some(room => room.open && room.resident)).toBe(true);
  advance(city, 2.8, {attack:true});
  expect(tower.fall).toBe(0);
  advance(city, .02);
  press(city, 'attack');
  expect(tower.hp).toBe(0);
  expect(tower.fall).toBeGreaterThan(0);
});

it('pulls the exposed resident on the current floor when another window is open below', () => {
  const city = newCity(0, 'easy', 'gingerbread');
  const tower = approachTower(city, -1);
  const [lower, upper] = tower.rooms.filter(room => room.side === -1);
  const lowerResident = lower.resident;
  const upperResident = upper.resident;
  press(city, 'up');
  press(city, 'attack');
  expect(lower.open).toBe(true);
  expect(upper.open).toBe(false);
  advance(city, (upper.y - 54 - city.actor.y) / 68, {up:true});
  press(city, 'attack');
  expect(upper.open).toBe(true);
  const plane = city.air.planes[0];
  plane.x = city.actor.x;
  plane.y = city.actor.y + 87;
  press(city, 'grab');
  expect(city.actor.haul?.target).toBe(upperResident);
  expect(lower.resident).toBe(lowerResident);
  expect(plane.state).toBe('flying');
  expect(carryAnchor(city.actor)).toEqual({x:tower.x + upper.x, y:upper.y});
});

it.each(fighters)('%s can release the wall, land and throw a held resident with Attack', monster => {
  const city = newCity(0, 'easy', monster);
  press(city, 'climb');
  press(city, 'attack');
  press(city, 'grab');
  const resident = city.actor.haul.target;
  press(city, 'climb');
  advance(city, .65);
  expect(city.actor.cling).toBeNull();
  expect(city.actor.grounded).toBe(true);
  expect(city.actor.haul.target).toBe(resident);
  press(city, 'attack');
  advance(city, .2);
  expect(city.actor.haul).toBeNull();
  expect(resident.toss.vx).toBeGreaterThan(0);
  expect(city.people.filter(person => person === resident)).toHaveLength(1);
  expect(city.events.filter(e => e.kind === 'toss' && e.target === 'resident')).toHaveLength(1);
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
  it('tears the occupied floor, throws the chunk and pulls its resident without losing altitude', () => {
    const city = newCity(0, difficulty, monster);
    const tower = city.buildings[0];
    press(city, 'up');
    const y = city.actor.y;
    press(city, 'tear');
    const room = city.actor.haul.room;
    expect(room.open).toBe(false);
    press(city, 'attack');
    advance(city, .85, {attack:true});
    expect(room.open).toBe(true);
    advance(city,2,{attack:true});
    expect(city.events.some(e=>e.kind==='swing')).toBe(false);
    expect(city.events.filter(e=>e.kind==='toss'&&e.target==='wall')).toHaveLength(1);
    expect(city.actor.cling?.building).toBe(tower);
    expect(city.actor.y).toBe(y);
    const who = room.resident;
    press(city, 'grab');
    expect(city.actor.haul.target).toBe(who);
    press(city, 'grab'); advance(city, 1.4);
    expect(city.events.filter(e=>e.kind==='chomp'&&e.target==='resident')).toHaveLength(1);
  });

  it('jumps outward from either wall only when the player holds away and jumps', () => {
    for (const side of [-1,1]) {
      const city = newCity(0, difficulty, monster);
      const tower = approachTower(city, side);
      press(city, 'up');
      const oldY = city.actor.y;
      press(city, 'jump');
      expect(city.actor.cling?.building).toBe(tower);
      expect(city.actor.y).toBeGreaterThan(oldY);
      const direction = side===1?'right':'left';
      press(city, 'jump', {[direction]:true});
      expect(city.actor.cling).toBeNull();
      expect(city.actor.face).toBe(side);
      expect(city.actor.vx*side).toBeGreaterThan(0);
      expect(city.actor.vy).toBeGreaterThan(0);
    }
  });

  it('executes one follow-up punch from a fast tap and cancels it if Grab intervenes', () => {
    for(const grab of [false,true]){
      const city=newCity(0,difficulty,monster), tower=city.buildings[0];
      press(city,'up'); press(city,'attack');
      const hp=tower.hp;
      advance(city,.13);
      press(city,'attack'); press(city,'attack');
      if(grab)press(city,'grab');
      advance(city,.55);
      expect(tower.hp).toBe(hp-(grab?0:1));
      if(grab)expect(city.actor.haul?.kind).toBe('resident');
    }
  });

  it('can hold Smash, step back from the broken window, grab its resident and eat', () => {
    const city = newCity(0, difficulty, monster), tower = city.buildings[0];
    // Walk just inside the painted facade, past the old narrow targeting band.
    advance(city, .46, {right: true});
    expect(city.actor.x).toBeGreaterThan(tower.x - tower.w / 2 + 8);
    press(city, 'attack');
    advance(city, 2.4, {attack: true});
    const room = tower.rooms.find(r => r.open && r.resident);
    expect(room).toBeDefined();
    expect(tower.hp).toBeGreaterThan(0);
    expect(tower.fall).toBe(0);
    const resident = room.resident;
    advance(city, .19, {left: true});
    expect(city.actor.face).toBe(-1);
    press(city, 'grab');
    expect(city.actor.haul?.target).toBe(resident);
    expect(room.resident).toBeNull();
    press(city, 'grab');
    advance(city, 1.3);
    expect(city.events.filter(e => e.kind === 'chomp' && e.target === 'resident')).toHaveLength(1);
    expect(tower.hp).toBeGreaterThan(0);
  });

  it('retains a pulled resident under the original Smash hold until the player chooses Eat', () => {
    const city = newCity(0, difficulty, monster), tower = city.buildings[0];
    press(city, 'up');
    press(city, 'attack');
    const room = tower.rooms.find(r => r.open && r.resident);
    expect(room).toBeDefined();
    const resident = room.resident, hp = tower.hp;
    advance(city, 1.5, {attack:true});
    // Touch controls can be pressed with different fingers and overlap.
    advance(city, .20, {up:true, attack:true});
    expect(tower.hp).toBe(hp);
    press(city, 'grab');
    expect(city.actor.haul?.target).toBe(resident);
    advance(city, .70, {attack:true});
    expect(city.actor.haul?.target).toBe(resident);
    expect(city.events.filter(e => e.kind === 'toss')).toHaveLength(0);
    press(city, 'grab');
    advance(city, 1);
    expect(city.events.filter(e => e.kind === 'chomp' && e.target === 'resident')).toHaveLength(1);
  });

  it('pulls one specific resident from the punched side and height, then eats them once', () => {
    const city = newCity(0, difficulty, monster);
    const tower = city.buildings[0];
    city.air.planes = [];
    if (city.defense) city.defense.hp = 3;
    press(city, 'up');
    expect(city.actor.cling?.building).toBe(tower);
    press(city, 'grab');
    expect(city.actor.haul).toBeNull();
    expect(tower.rooms.every(room => !room.open)).toBe(true);
    press(city, 'attack');
    const room = tower.rooms.find(room => room.open && room.resident && room.side === -1);
    expect(room).toBeDefined();
    const resident = room.resident;
    advance(city, 1.25, {up: true});
    press(city, 'grab');
    expect(city.actor.haul).toBeNull();
    expect(room.resident).toBe(resident);
    advance(city, 1.25, {down: true});
    press(city, 'climb');
    city.actor.x = tower.x + tower.w / 2 + 4;
    press(city, 'up');
    expect(city.actor.cling?.side).toBe(1);
    press(city, 'grab');
    expect(city.actor.haul).toBeNull();
    press(city, 'climb');
    city.actor.x = tower.x - tower.w / 2 - 4;
    press(city, 'up');
    const scoreBefore = city.score;
    press(city, 'grab');
    expect(city.actor.haul).toMatchObject({kind:'resident', startX:tower.x + room.x, startY:room.y});
    expect(city.actor.haul.target).toBe(resident);
    expect(carryAnchor(city.actor)).toEqual({x:tower.x + room.x, y:room.y});
    expect(city.actor.cling?.building).toBe(tower);
    expect(room.resident).toBeNull();
    press(city, 'grab');
    press(city, 'grab');
    advance(city, 1.4);
    expect(city.actor.haul).toBeNull();
    expect(city.score).toBe(scoreBefore + 75);
    expect(city.events.filter(e => e.kind === 'chomp' && e.target === 'resident')).toHaveLength(1);
    if (city.defense) expect(city.defense.hp).toBe(4);
    press(city, 'grab');
    expect(city.actor.haul).toBeNull();
    const restarted = newCity(0, difficulty, monster);
    const freshRoom = restarted.buildings[0].rooms.find(r => r.x === room.x && r.y === room.y);
    expect(freshRoom.open).toBe(false);
    expect(freshRoom.resident).toBeTruthy();
    expect(restarted.actor.haul).toBeNull();
  });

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
    expect(tower.rooms.some(room => room.open && room.resident)).toBe(true);
    // A fresh press intentionally resumes demolition after the exposed-room opportunity.
    advance(city, .36);
    press(city, 'attack');
    const stages = new Set();
    for (let frame = 0; frame < 120 * 9 && tower.hp > 0; frame++) {
      step(city, {left:false, right:false, attack:true}, dt);
      if (tower.hp > 0) {
        stages.add(Math.floor(4 * (1 - tower.hp / tower.maxHp)));
        expect(tower.fall).toBe(0);
      }
    }
    expect(stages).toEqual(new Set([0, 1, 2, 3]));
    expect(tower.hp).toBe(0);
    expect(city.actor.cling).toBeNull();
    expect(tower.rooms.some(room => room.resident)).toBe(false);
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
    press(city, 'up');
    advance(city, tower.h / 68 + .2, {up: true});
    expect(city.actor.cling).toBeNull();
    expect(city.actor.support).toBe(tower);
    expect(city.actor.grounded).toBe(true);
    expect(city.actor.y).toBe(tower.h);
    press(city, 'down');
    advance(city, .3, {down: true});
    const descending = city.actor.y;
    expect(city.actor.cling?.building).toBe(tower);
    expect(descending).toBeLessThan(tower.h);
    advance(city, .3);
    expect(city.actor.y).toBeCloseTo(descending);
    advance(city, .15, {up: true});
    expect(city.actor.y).toBeGreaterThan(descending);
    advance(city, tower.h / 68 + .2, {down: true});
    expect(city.actor.y).toBe(0);
    expect(city.actor.grounded).toBe(true);
    expect(city.actor.support).toBeNull();
    expect(city.actor.cling).toBeNull();
  });

  it('catches a passing plane during normal play and eats it only once', () => {
    const city = newCity(0, difficulty, monster);
    if (city.defense) city.defense.hp = 3;
    advance(city, 1.2);
    press(city, 'grab');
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

  it('keeps its wall grip through a missed catch, a successful catch, and a plane throw', () => {
    const city = newCity(0, difficulty, monster);
    const tower = approachTower(city, -1);
    city.buildings = [tower];
    city.cars = [];
    press(city, 'climb');
    expect(city.actor.cling?.building).toBe(tower);
    const plane = city.air.planes[0];
    plane.x = city.actor.x + 400;
    press(city, 'grab');
    expect(city.actor.haul).toBeNull();
    expect(city.actor.cling?.building).toBe(tower);
    plane.x = city.actor.x + 30;
    plane.y = city.actor.y + 74;
    press(city, 'grab');
    expect(city.actor.cling?.building).toBe(tower);
    expect(city.actor.haul?.target).toBe(plane);
    advance(city, .6);
    press(city, 'plane');
    advance(city, 1.6);
    expect(city.actor.haul).toBeNull();
    expect(city.actor.cling?.building).toBe(tower);
    expect(city.air.planes).not.toContain(plane);
    expect(city.events.filter(e => e.kind === 'planeCrash')).toHaveLength(1);
    expect(tower.hp).toBe(tower.maxHp - 2);
  });
});
