import { describe, it, expect } from "vitest";
import { models, measure } from "./models";
import { routes } from "./missions";
import {
  start,
  answer,
  blank,
  normalizeJournal,
  priority,
  mastered,
} from "./progress";
import { trace } from "./Scene";
import { challenge } from "./Bench";

describe("Expedition Studio", () => {
  for (const s of models)
    it(s.id + " has reachable goals and bilingual teaching material", () => {
      let wins = 0,
        misses = 0;
      for (let a = s.a[1]; a <= s.a[2]; a += s.a[4] || 1)
        for (let b = s.b[1]; b <= s.b[2]; b += s.b[4] || 1) {
          const v = measure(s, a, b);
          expect(Number.isFinite(v)).toBe(true);
          if (s.pass(a, b, v)) wins++;
          else misses++;
        }
      expect(wins).toBeGreaterThan(0);
      expect(misses).toBeGreaterThan(0);
      for (const line of [
        s.title,
        s.a[0],
        s.b[0],
        s.brief,
        s.why,
        s.project,
        s.myth,
        s.truth,
      ])
        expect(line.split("~").filter(Boolean)).toHaveLength(2);
      expect(routes.some((r) => r[2] === s.id || r[3] === s.id)).toBe(true);
      for (let i = 0; i < 24; i++) {
        const { a, b, x, y } = challenge(s, i);
        expect((a !== x) !== (b !== y)).toBe(true);
        expect(x >= s.a[1] && x <= s.a[2] && y >= s.b[1] && y <= s.b[2]).toBe(
          true,
        );
      }
    });
  it("requires spaced successes and a working design", () => {
    let e = answer(start(), 1, true);
    e = answer(e, 1, true);
    expect([e.level, e.reviews, e.due]).toEqual([1, 0, 2]);
    e = answer(answer(e, 2, true), 5, true);
    expect(mastered(e)).toBe(false);
    e.trials.push({
      a: 8,
      b: 40,
      goal: true,
      day: 5,
      prediction: -1,
      result: 1,
    });
    expect(mastered(e)).toBe(true);
    e = answer(answer(e, 12, false), 12, true);
    expect([e.remembered, e.reviews, e.level]).toEqual([2, 3, 1]);
    expect(mastered(e)).toBe(false);
    expect(
      normalizeJournal({ ...blank(), records: { bridge: e } })?.records.bridge,
    ).toEqual(e);
  });
  it("prioritizes repair and due review, then assignments", () => {
    const book = {
      ...blank(),
      assignment: "tower",
      records: {
        farm: answer(start(), 2, false),
        grid: answer(start(), 1, true),
      },
    };
    expect(
      priority(models, book, 2)
        .slice(0, 3)
        .map((s) => s.id),
    ).toEqual(["farm", "grid", "tower"]);
    expect(
      normalizeJournal({ ...book, records: { farm: { trials: [null] } } })
        ?.records,
    ).toEqual({});
  });
  it("handles walls, turns and arrival", () => {
    expect(trace("FF").state).toEqual(0);
    expect(trace("LFFFF").state).toEqual(0);
    expect(trace("LFFFRFFFF").state).toEqual(2);
  });
});
import { season, initial } from "./World";
it("supports a viable island and a contrasting outcome", () => {
  const win = [1, 0, 2, 1, 2, 0, 3, 4].reduce(season, initial);
  expect(win.homes).toBe(6);
  expect(win.energy).toBeGreaterThanOrEqual(win.homes);
  expect(win.animals).toBeGreaterThanOrEqual(10);
  expect(win.water).toBeGreaterThan(0);
  expect(Array(8).fill(4).reduce(season, initial).homes).toBe(4);
});
import { step, launch } from "./Space";
it("maintains circular orbits, combines collisions and removes falling bodies", () => {
  let orbit = [launch(60, 100, 2, 0)],
    fall = [launch(60, 0, 2, 0)];
  for (let i = 0; i < 2000; i++) {
    orbit = step(orbit, 2);
    fall = step(fall, 2);
  }
  expect(Math.abs(Math.hypot(orbit[0].x, orbit[0].y) - 60)).toBeLessThan(0.5);
  expect(fall).toHaveLength(0);
  expect(step([...orbit, ...orbit], 2)[0].mass).toBe(2);
});
