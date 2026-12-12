import { describe, expect, it } from 'vitest';
import {
  channels, copy, duration, jogWheel, jump, mute, nudge, place, pose, rate, record,
  reset, scene, selected, size, subjects, tick, tune,
} from '../games/everything-remote/director.js';

function playFor(s, seconds, hz) {
  let event;
  for (let i = 0; i < Math.round(seconds * hz); i++) event = tick(s, 1 / hz);
  return event;
}

function expectPosition(actor, point) {
  const actual = pose(actor);
  expect(actual.x).toBeCloseTo(point.x, 8);
  expect(actual.y).toBeCloseTo(point.y, 8);
}

describe('The Everything Remote · time and targeting', () => {
  it('freezes just the selected subject, then the entire scene, and allows one exception', () => {
    const s = scene();
    s.target = 'ball';
    const initial = pose(s.cast.ball);
    rate(s, 'pause');
    tick(s, .75);
    expectPosition(s.cast.ball, initial);
    expect(s.world.time).toBe(.75);
    expect(s.cast.skater.time).toBe(.75);

    s.target = 'world';
    rate(s, 'pause');
    const still = structuredClone(s);
    tick(s, 2);
    expect(s).toEqual(still);
    s.target = 'dog';
    rate(s, 'play');
    tick(s, .5);
    expect(s.cast.dog.time).toBe(1.25);
    expect(s.world.time).toBe(.75);
    expect(s.cast.skater.time).toBe(.75);
    expectPosition(s.cast.ball, initial);
  });

  it('runs the whole cast backward along the same paths across different refresh rates', () => {
    const s = scene();
    s.target = 'world';
    playFor(s, 2, 30);
    jump(s);
    playFor(s, .5, 60);
    const before = subjects.map(id => pose(s.cast[id]));
    rate(s, 'fast');
    playFor(s, 2, 120);
    rate(s, 'back');
    rate(s, 'back');
    rate(s, 'back');
    expect(selected(s).rate).toBe(-4);
    playFor(s, 1, 24);
    expect(s.world.time).toBeCloseTo(2.5, 8);
    subjects.forEach((id, i) => expectPosition(s.cast[id], before[i]));
  });

  it('applies slow motion and fast forward to the subject alone', () => {
    const s = scene();
    rate(s, 'slow');
    tick(s, 2);
    expect(selected(s).time).toBe(.5);
    rate(s, 'fast');
    tick(s, .25);
    expect(selected(s).time).toBe(1);
    rate(s, 'fast');
    tick(s, .25);
    expect(selected(s).time).toBe(2);
    expect(s.world.time).toBe(2.5);
  });

  it('wraps channel changes in both directions and preserves the current edits and recording', () => {
    const s = scene();
    rate(s, 'back');
    size(s, 1);
    mute(s);
    record(s);
    tick(s, .5);
    const before = structuredClone(s);
    tune(s, -1);
    expect(s.channel).toBe(channels.length - 1);
    tune(s, s.channel + 1);
    expect(s).toEqual(before);
    tune(s, channels.length * 3 + 1);
    expect(s.channel).toBe(1);
  });
});

describe('The Everything Remote · positioning and effects', () => {
  it.each(subjects)('places and nudges the %s precisely, even after rewinding', id => {
    const s = scene();
    s.target = id;
    const a = selected(s);
    rate(s, 'back');
    tick(s, 1.33);
    place(a, .67, .46);
    tick(s, 1);
    expectPosition(a, { x: .67, y: .46 });
    nudge(s, -.15, .21);
    tick(s, 2);
    expectPosition(a, { x: .52, y: .67 });
    nudge(s, 1, -1);
    expectPosition(a, { x: .925, y: .15 });
    nudge(s, -2, 2);
    expectPosition(a, { x: .075, y: .952 });
  });

  it('moves the whole cast by the same offset and freezes their positions', () => {
    const s = scene();
    s.target = 'world';
    const initial = subjects.map(id => pose(s.cast[id]));
    nudge(s, .01, -.025);
    tick(s, 2);
    subjects.forEach((id, i) => expectPosition(s.cast[id], {
      x: initial[i].x + .01,
      y: initial[i].y - .025,
    }));
  });

  it('starts a jump from a placed position and lands at its original height', () => {
    const s = scene();
    const a = selected(s);
    place(a, .35, .62);
    jump(s);
    expectPosition(a, { x: .35, y: .62 });
    tick(s, .79);
    expect(pose(a).y).toBeLessThan(.42);
    tick(s, .79);
    expect(pose(a).y).toBeCloseTo(.62, 8);
  });

  it('can jump in reverse and retrace the arc by resuming forward playback', () => {
    const s = scene();
    const a = selected(s);
    rate(s, 'back');
    jump(s);
    const start = pose(a);
    tick(s, .79);
    expect(pose(a).y).toBeLessThan(start.y - .2);
    rate(s, 'play');
    tick(s, .79);
    expectPosition(a, start);
  });

  it('limits size on both ends and respects the scope of mute, size and reset', () => {
    const s = scene();
    s.target = 'world';
    mute(s);
    for (let i = 0; i < 20; i++) size(s, 1);
    for (const a of [s.world, ...Object.values(s.cast)]) {
      expect(a.size).toBe(3);
      expect(a.muted).toBe(true);
    }
    s.target = 'roller';
    mute(s);
    for (let i = 0; i < 20; i++) size(s, -1);
    expect(s.cast.roller.size).toBe(.25);
    expect(s.cast.roller.muted).toBe(false);
    expect(s.cast.dog.size).toBe(3);
    expect(s.cast.dog.muted).toBe(true);
    reset(s);
    expect(s.cast.roller).toEqual(scene().cast.roller);
    expect(s.cast.dog.size).toBe(3);
  });
});

describe('The Everything Remote · tapes', () => {
  it('rejects too-short takes without erasing the last usable one', () => {
    const s = scene();
    expect(copy(s)).toBe(false);
    expect(record(s)).toBe('record');
    expect(record(s)).toBe('short');
    expect(copy(s)).toBe(false);
    record(s);
    tick(s, .3);
    expect(record(s)).toBe('saved');
    const first = structuredClone(s.tape);
    record(s);
    tick(s, .05);
    expect(record(s)).toBe('short');
    expect(s.rec).toBeNull();
    expect(s.tape).toEqual(first);
  });

  it('accepts a tenth of a second recorded as six frames at 60 Hz', () => {
    const s = scene();
    record(s);
    playFor(s, .1, 60);
    expect(record(s)).toBe('saved');
    expect(s.tape.elapsed).toBeCloseTo(.1, 8);
  });

  it('copies a solo take to a different subject and preserves pauses, speed changes and reversal', () => {
    const s = scene();
    const source = selected(s);
    const start = pose(source);
    record(s);
    tick(s, .5);
    const held = pose(source);
    rate(s, 'pause');
    tick(s, .5);
    rate(s, 'play');
    tick(s, .5);
    s.target = 'ball';
    expect(copy(s)).toBe(true);
    expect(s.rec).toBeNull();
    const ball = selected(s);
    expectPosition(ball, start);
    rate(s, 'fast');
    tick(s, .25);
    expectPosition(ball, held);
    rate(s, 'slow');
    tick(s, 1);
    expectPosition(ball, held);
    rate(s, 'back');
    tick(s, .75);
    expectPosition(ball, start);
    rate(s, 'play');
    tick(s, 1.5);
    expectPosition(ball, start);
    nudge(s, .03, .025);
    tick(s, .5);
    expectPosition(ball, { x: start.x + .03, y: start.y + .025 });
    expect(ball.loop).toBeNull();
  });

  it('replays each actor’s own recorded path after changing channels and resetting the world', () => {
    const s = scene();
    s.target = 'world';
    record(s);
    tick(s, .25);
    s.target = 'dog';
    place(selected(s), .21, .53);
    tick(s, .25);
    const cast = subjects.map(id => pose(s.cast[id]));
    tick(s, .5);
    expect(record(s)).toBe('saved');
    expect(s.tape.source).toBe('world');
    const take = structuredClone(s.tape);
    tune(s, 2);
    s.target = 'world';
    reset(s);
    expect(s.world).toEqual(scene().world);
    expect(s.cast).toEqual(scene().cast);
    expect(s.channel).toBe(2);
    expect(s.tape).toEqual(take);
    expect(copy(s)).toBe(true);
    tick(s, .5);
    subjects.forEach((id, i) => expectPosition(s.cast[id], cast[i]));
  });

  it('can paste one path onto the entire cast, then release just one subject from the loop', () => {
    const s = scene();
    s.target = 'ball';
    record(s);
    tick(s, .25);
    const recorded = pose(selected(s));
    tick(s, .25);
    record(s);
    s.target = 'world';
    expect(copy(s)).toBe(true);
    tick(s, .25);
    for (const actor of Object.values(s.cast)) expectPosition(actor, recorded);
    s.target = 'skater';
    jump(s);
    expectPosition(selected(s), recorded);
    expect(selected(s).loop).toBeNull();
    expect(s.cast.dog.loop).not.toBeNull();
    tick(s, .5);
    expectPosition(s.cast.dog, recorded);
    expect(pose(selected(s)).y).toBeLessThan(recorded.y);
  });

  it.each([30, 60, 120])('auto-stops and loops on the exact six-second boundary at %i Hz', hz => {
    const s = scene();
    const initial = pose(selected(s));
    record(s);
    expect(playFor(s, duration, hz)).toBe('saved');
    expect(s.rec).toBeNull();
    expect(s.tape.elapsed).toBe(duration);
    copy(s);
    playFor(s, duration, hz);
    expectPosition(selected(s), initial);
  });

  it('cuts a take at the duration limit without dropping the remainder of the live frame', () => {
    const s = scene();
    record(s);
    tick(s, duration - .014);
    expect(tick(s, .052)).toBe('saved');
    expect(selected(s).time).toBeCloseTo(duration + .038, 8);
    const reference = scene();
    tick(reference, duration);
    expectPosition(selected(reference), s.tape.paths.skater.at(-1));
  });
});

describe('The Everything Remote · display scrubbing', () => {
  it('steps by 1/30 s, preserves the starting point through reversals and holds on release', () => {
    const s = scene();
    jump(s);
    tick(s, .7);
    const start = pose(s.cast.skater);
    const slide = jogWheel(s);
    expect(slide(.029)).toBeCloseTo(1/30);
    tick(s, .2);
    expect(s.cast.skater.time).toBeCloseTo(.7 + 1/30);
    expect(s.cast.dog.time).toBeCloseTo(.9);
    slide(-2.4);
    slide(0);
    tick(s, .5);
    expectPosition(s.cast.skater, start);
    expect(s.cast.skater.rate).toBe(0);
  });
  it('moves all the clocks together without discarding their offsets', () => {
    const s = scene();
    rate(s, 'back');
    tick(s, .5);
    s.target = 'world';
    const slide = jogWheel(s);
    slide(-.25);
    slide(1);
    tick(s, .5);
    expect(s.cast.skater.time).toBeCloseTo(.5);
    expect(s.world.time).toBeCloseTo(1.5);
    for (const id of subjects) expect(s.cast[id].rate).toBe(0);
  });
});
