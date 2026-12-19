import { describe, it, expect } from "vitest";
import { sweep, studies } from "./investigations";
import { measure, models } from "./models";

describe("Nico field guide", () => {
  for (const model of models) it(model.id+" compares two valid designs with one variable", () => {
    const {points, start, end, fixed, direction, question, explanation} = sweep(model);
    const axis = studies[model.id][0];
    const other = axis === "a" ? "b" : "a";
    expect(start).toBeGreaterThanOrEqual(0);
    expect(end).toBeGreaterThanOrEqual(0);
    expect(start).not.toBe(end);
    for (const p of points) {
      expect(p[other]).toBe(fixed);
      expect(p[axis]).toBe(p.x);
      expect(p.y).toBe(measure(model, p.a, p.b));
      for (const key of ["a","b"] as const) {
        const [,min,max,,step=1] = model[key];
        expect(p[key]).toBeGreaterThanOrEqual(min);
        expect(p[key]).toBeLessThanOrEqual(max);
        expect((p[key]-min)%step).toBe(0);
      }
    }
    expect(direction).toBe(Math.sign(points[end].y - points[start].y));
    for (const value of [question,explanation]) expect(value.split("~").filter(Boolean)).toHaveLength(2);
  });
});
