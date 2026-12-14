import { describe, expect, it } from "vitest";
import { idealPhase, moonAt, moonDay, monthLength, moveMonth } from "./moonModel";

describe("Moon chart", () => {
  // USNO in UT https://aa.usno.navy.mil/calculated/moon/phases?year=2026
  it.each([
    ["2026-01-03T10:03Z", 4], ["2026-02-17T12:01Z", 0], ["2026-04-24T02:32Z", 2],
    ["2026-07-07T19:29Z", 6], ["2026-09-26T16:49Z", 4], ["2026-12-01T06:08Z", 6],
    ["2026-12-09T00:52Z", 0], ["2026-12-17T05:42Z", 2], ["2026-12-24T01:28Z", 4],
    ["2026-12-30T18:59Z", 6],
  ] as const)("agrees with the primary phase at %s", (instant, phase) => {
    const date = new Date(instant);
    const { angle, fraction } = moonAt(+date);
    const error = Math.abs(angle - 45 * phase);
    expect(Math.min(error, 360 - error)).toBeLessThan(.1);
    expect(Math.abs(fraction - idealPhase(phase).fraction)).toBeLessThan(.004);
    // Verify the local-date classification away from the approximation's midnight boundary.
    if (date.getHours() === 0 && date.getMinutes() < 15) return;
    if (date.getHours() === 23 && date.getMinutes() > 45) return;
    expect(moonDay(date.getFullYear(), date.getMonth(), date.getDate()).phase).toBe(phase);
  });
  it("moves across leap days and changes of year without skipping a month", () => {
    expect(monthLength(2024, 1)).toBe(29);
    expect(moveMonth(new Date(2024, 0, 31), 1)).toEqual(new Date(2024, 1, 29, 12));
    expect(moveMonth(new Date(2027, 0, 5), -1)).toEqual(new Date(2026, 11, 5, 12));
  });
  it("uses the eight phases in order and stays in range", () => {
    const phases = Array.from({length: 366}, (_, i) => moonDay(2024, 0, i+1));
    for (const [i, d] of phases.entries()) {
      expect(d.fraction).toBeGreaterThanOrEqual(0);
      expect(d.fraction).toBeLessThanOrEqual(1);
      if (i) expect([0, 1]).toContain((d.phase - phases[i-1].phase + 8) % 8);
    }
  });
});
