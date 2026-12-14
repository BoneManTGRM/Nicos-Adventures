import { describe, expect, it } from "vitest";
import { angles, blank, limit, partial, samples, trace } from "./drawbotEngine";

describe("Draw Bot", () => {
  it("keeps every design editable and in view", () => {
    for (const { program } of samples) {
      expect(program.blocks.length).toBeLessThanOrEqual(limit);
      expect(angles).toContain(program.angle);
      const route = trace(program);
      expect(route.length).toBe(program.repeat * program.blocks.length);
      expect(route.some(s => s.draws)).toBe(true);
      const fitted = route.every(s => [0, .5, 1].every(f => {
        const { x, y } = partial(s, f);
        return x > 40 && x < 560 && y > 75 && y < 400;
      }));
      expect(fitted).toBe(true);
    }
  });

  it("closes a five-stroke star", () => {
    const lines = trace(samples[1].program).filter(s => s.draws);
    expect(lines).toHaveLength(5);
    expect(lines[4].end.x).toBeCloseTo(lines[0].start.x);
    expect(lines[4].end.y).toBeCloseTo(lines[0].start.y);
  });

  it("does not leave a mark on a jump or when the pen is up", () => {
    const route = trace({...blank, blocks:["step","jump","pen","arc","pen","grow","color","step"]});
    expect(route.filter(s => s.draws)).toEqual([route[0],route[7]]);
    expect(route[7].start.ink).toBe(1);
    expect(route[7].end.y - route[7].start.y).toBeCloseTo((route[0].end.x - route[0].start.x) * 1.25);
  });

  it("moves the pen along an arc during playback", () => {
    const [arc] = trace({...blank, blocks:["arc"]});
    const mid = partial(arc, .5);
    expect(mid.heading).toBe(45);
    expect(mid.x - arc.start.x).toBeCloseTo(arc.radius * Math.SQRT1_2);
    expect(arc.end.y - mid.y).toBeCloseTo(arc.radius * Math.SQRT1_2);
  });
});
