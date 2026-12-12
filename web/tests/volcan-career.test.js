import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, it, expect } from 'vitest';

const sources = ['bout', 'team-bout', 'career'].map((name) =>
  readFileSync(new URL('../public/games/mascaras-del-volcan/' + name + '.js', import.meta.url), 'utf8'),
);
const [Solo, Team, career] = runInNewContext(
  [...sources, '[LuchaBout,LuchaTeamBout,VolcanCareer]'].join('\n'),
);
function skip(b, n) {
  for (let i = 0; i < n; i++) b.update(1 / 60);
}
function match(hero = 0, boost = '') {
  const b = new Solo(
    0,
    () => {},
    () => 0.5,
    { hero, level: 'family', boost },
  );
  skip(b, 100);
  return b;
}
describe('Volcán playable roster', () => {
  it('honors previous solo and tag wins, tour stops and championship belts', () => {
    const cp = { round: 1, mask: 0, partner: 4, format: 'team', level: 'family' };
    expect(career.validTour(cp)).toBe(true);
    expect(career.validTour({ ...cp, mask: 20 })).toBe(false);
    expect([
      ...career.collection({ 'family:1': { stars: 1 }, 'team:legend:3': { stars: 3 } }, 0, cp),
    ]).toEqual([0, 4, 5, 1, 6, 7]);
    expect(career.collection({}, 1).size).toBe(8);
  });
  it('supports every pair in every arena without mirror opponents or invalid finishers', () => {
    for (let hero = 0; hero < 8; hero++)
      for (let partner = 0; partner < 8; partner++)
        for (let i = 0; i < 5; i++) {
          if (hero === partner) continue;
          const b = new Team(
            i,
            () => {},
            () => 0.7,
            { hero, partner },
          );
          expect(new Set([b.hero.id, b.partner.id, b.rival.id, b.opponentPartner.id]).size).toBe(4);
          skip(b, 101);
          b.energy = 100;
          b.action('tag');
          skip(b, 88);
          expect(b.hero.id).toBe(partner);
          expect(b.rival.hp).toBe(100 - b.pair.damage);
        }
  });
  it('makes the same daily and opponent rolls on the same local day', () => {
    const a = career.daily(new Date(2026, 5, 1, 1)),
      b = career.daily(new Date(2026, 5, 1, 23)),
      c = career.daily(new Date(2026, 5, 2));
    expect(a).toEqual(b);
    expect(c).not.toEqual(a);
    expect(career.sequence(a.seed)()).toBe(career.sequence(b.seed)());
    expect(career.goalDone(3, { throws: 2 })).toBe(true);
    expect(career.goalDone(1, { bestChain: 2 })).toBe(false);
  });
});
describe('Volcán timing and crowd', () => {
  it('approaches with a single press in Family mode and cancels on steering', () => {
    const b = match(1);
    b.action('strike');
    skip(b, 50);
    expect(b.stats.hits).toBe(1);
    const c = match();
    c.action('throw');
    c.update(1 / 60, { left: true });
    expect(c.auto).toBeNull();
  });
  it.each([
    [39, true],
    [40, false],
  ])('a precise pin respects the %s health cutoff', (hp, win) => {
    const b = match();
    b.rival.hp = hp;
    b.startPin(b.hero, b.rival);
    skip(b, 35);
    b.action('throw');
    b.action('throw');
    expect(b.stats.perfects).toBe(1);
    expect(b.stats.points).toBe(175);
    skip(b, 135);
    expect(b.mode).toBe(win ? 'end' : 'fight');
  });
  it('limits timing attempts to once per beat and lets a tag partner intervene', () => {
    const b = new Team(
      0,
      () => {},
      () => 0.7,
    );
    skip(b, 100);
    b.rival.hp = 29;
    b.startPin(b.hero, b.rival);
    b.action('throw');
    skip(b, 35);
    b.action('throw');
    expect(b.pin.perfect).toBeFalsy();
    skip(b, 43);
    b.action('throw');
    expect(b.pin.perfect).toBe(true);
    skip(b, 60);
    expect(b.rescue.rival).toBe(false);
  });
  it('uses one defensive escape for a perfect tap and never grants a third', () => {
    const b = match();
    b.hero.hp = 0;
    b.startPin(b.rival, b.hero);
    skip(b, 35);
    b.action('strike');
    expect(b.escapes).toBe(1);
    b.escapes = 2;
    b.hero.hp = 0;
    b.startPin(b.rival, b.hero);
    skip(b, 35);
    b.action('strike');
    skip(b, 140);
    expect(b.mode).toBe('end');
  });
  it('supports each corner boost and ends double points after eight seconds', () => {
    const b = match(0, 'fans');
    b.cheer('strike', 19);
    expect(b.heat).toBe(25);
    b.cheer('counter', 42);
    b.cheer('throw', 32);
    expect(b.fever).toBe(true);
    b.reward(100);
    b.time += 8;
    b.reward(100);
    expect(b.stats.points).toBe(300);
    expect(match(0, 'spark').energy).toBe(87);
    const c = match(0, 'iron'),
      d = match();
    for (const game of [c, d]) game.damage(game.rival, game.hero, 'dive');
    expect(c.hero.hp).toBeGreaterThan(d.hero.hp);
  });
});
