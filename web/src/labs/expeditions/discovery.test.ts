import { describe, it, expect } from "vitest";
import { targets, destination, decode } from "./discovery";
import { measure, models } from "./models";
import { routes } from "./missions";
import { blank, normalizeJournal, start } from "./progress";
import { combine, snapshot } from "./exchange";
describe("Discovery", () => {
  for (const m of models)
    it(m.id + " has two reachable, nontrivial inverse problems", () => {
      for (const task of targets(m)) {
        const d = m[task.free];
        const solve = (x: number) =>
          task.fixed === "a"
            ? measure(m, task.value, x)
            : measure(m, x, task.value);
        expect(solve(d[3])).not.toBe(task.target);
        let wins = 0;
        for (let v = d[1]; v <= d[2]; v += d[4] || 1)
          wins += Number(solve(v) === task.target);
        expect(wins).toBeGreaterThan(0);
      }
    });
  it("supports direct links with a return destination", () => {
    for (let tab = 0; tab < 10; tab++)
      for (const m of models)
        expect(decode(destination(tab, -1, m.id))).toEqual({
          tab,
          route: -1,
          selected: m.id,
        });
    routes.forEach((r, i) =>
      expect(decode(destination(1, i, r[2]))).toEqual({
        tab: 1,
        route: i,
        selected: r[2],
      }),
    );
    expect(decode("mission-999.unknown")).toEqual({
      tab: 0,
      route: -1,
      selected: "",
    });
  });
  it("combines earned medals across devices", () => {
    const data = (medals: number) => ({
      expeditions: { ...blank(), records: { bridge: { ...start(), medals } } },
    });
    const result = combine(data(1), snapshot(data(2)));
    expect(normalizeJournal(result.expeditions)?.records.bridge.medals).toBe(3);
  });
});
