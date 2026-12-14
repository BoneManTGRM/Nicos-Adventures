import { describe, expect, it } from "vitest";
import { isGiant, position, trajectory, worlds } from "./gravityModel";

describe("Gravity Lab", () => {
  it("offers 14 worlds and only uses cloud platforms for the four giants", () => {
    expect(worlds.map(w => w.en).sort()).toEqual([
      "Earth", "Europa", "Ganymede", "Io", "Jupiter", "Mars", "Mercury",
      "Moon", "Neptune", "Pluto", "Saturn", "Titan", "Uranus", "Venus",
    ]);
    expect(worlds.filter((_, i) => isGiant(i)).map(w => w.en).sort()).toEqual([
      "Jupiter", "Neptune", "Saturn", "Uranus",
    ]);
  });

  it("reports the default 7 m drop times at first contact", () => {
    expect(worlds.slice(0, 2).map(w => trajectory(false, 7, w.g).hit.toFixed(2)))
      .toEqual(["1.19", "2.94"]);
  });

  it.each(worlds)("drops from rest and jumps from the floor on $en", ({ g }) => {
    expect(g).toBeGreaterThan(0);
    const drop = trajectory(false, 7, g);
    const jump = trajectory(true, 3, g);
    expect(drop.peak).toBe(7);
    expect(position(drop, 0, true).altitude).toBe(7);
    expect(position(drop, drop.hit / 2, true).altitude).toBeCloseTo(5.25);
    expect(position(jump, 0, true).altitude).toBe(0);
    expect(jump.peak).toBeCloseTo(4.5 / g);
    expect(position(jump, jump.hit / 2, true).altitude).toBeCloseTo(jump.peak);
    for (const path of [drop, jump]) {
      expect(position(path, path.hit - 0.001, true).altitude).toBeGreaterThan(0);
      expect(position(path, path.hit, true)).toEqual({ altitude: 0, sinceHit: 0 });
      expect(position(path, path.hit * 1.6, false).altitude).toBe(0);
    }
    expect(position(jump, jump.hit * 1.6, true).altitude).toBe(0);
  });

  it("limits each rebound and settles by the end of playback", () => {
    for (const { g } of worlds) {
      const drop = trajectory(false, 7, g);
      const at = (factor: number) => position(drop, factor * drop.hit, true).altitude;
      // Rebounding at 60% of impact speed means 36% of the previous height.
      expect(at(1.6)).toBeCloseTo(7 * 0.36);
      expect(at(2.56)).toBeCloseTo(7 * 0.36 ** 2);
      for (let i = 10; i <= 40; i++) {
        expect(at(i / 10)).toBeGreaterThanOrEqual(0);
        expect(at(i / 10)).toBeLessThanOrEqual(7 * 0.36 + 1e-9);
      }
      expect(at(4)).toBe(0);
    }
  });
});
