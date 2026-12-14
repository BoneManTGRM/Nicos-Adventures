import { describe, expect, it } from "vitest";
import {
  clockRatio, horizonKm, lightPath, lightPresets, starPath, starPresets,
  type BlackHolePath, type PathPoint,
} from "./blackHolePhysics";

const radius = (p: PathPoint) => Math.hypot(p.x, p.y);
const edge = (p: PathPoint) => Math.max(Math.abs(p.x) / 11, Math.abs(p.y) / 8);

function checkTrace({ points, outcome, closest }: BlackHolePath) {
  expect(points).toHaveLength(401);
  expect(points.every(p => edge(p) <= 1 + 1e-9 && radius(p) >= 1 - 1e-9)).toBe(true);
  const last = points[points.length - 1];
  if (outcome === "captured") {
    expect(radius(last)).toBeCloseTo(1, 8);
    expect(closest).toBe(1);
  } else {
    expect(closest).toBeGreaterThan(1);
    if (outcome === "escaped") expect(edge(last)).toBeCloseTo(1, 8);
  }
  const steps = points.slice(1).map((p, i) => Math.hypot(p.x - points[i].x, p.y - points[i].y));
  // Just above zero sideways speed the star turns sharply into a radial
  // drop. Its first straight chord is shorter than the arc being traced.
  expect(steps[0]).toBeGreaterThan(0.95 * Math.max(...steps));
  expect(Math.min(...steps.slice(1))).toBeGreaterThan(0.99 * Math.max(...steps));
}

describe("Black hole lab", () => {
  it("scales horizon radius linearly with mass", () => {
    expect(horizonKm(3)).toBeCloseTo(8.86, 2);
    expect(horizonKm(10)).toBe(2 * horizonKm(5));
    expect(horizonKm(30)).toBeCloseTo(88.6, 1);
  });

  it("compares stationary clocks at fixed radii to a distant one", () => {
    expect(clockRatio(1.1) * 10).toBeCloseTo(3.015, 3);
    expect(clockRatio(4 / 3)).toBeCloseTo(0.5, 8);
    expect(clockRatio(10) * 10).toBeCloseTo(9.487, 3);
    expect(clockRatio(Infinity)).toBe(1);
  });

  it("uses the local circular speed at six horizon radii for the middle preset", () => {
    const orbit = starPath(starPresets.orbit);
    expect(orbit.outcome).toBe("orbit");
    expect(orbit.fractionC).toBeCloseTo(1 / Math.sqrt(10), 8);
    expect(orbit.points.every(p => Math.abs(radius(p) - 6) < 0.0001)).toBe(true);
    expect(orbit.points[100].y).toBeCloseTo(6, 4);
    expect(orbit.points[200].x).toBeCloseTo(-6, 4);
    expect(orbit.points[400].x).toBeCloseTo(6, 8);
    expect(starPath(starPresets.slow).outcome).toBe("captured");
    expect(starPath(starPresets.fast).outcome).toBe("escaped");
  });

  it("keeps the launch point fixed and distinguishes wide orbits from true escape", () => {
    for (let speed = 0; speed <= 100; speed++) {
      const path = starPath(speed);
      expect(path.points[0]).toEqual({ x: 6, y: 0 });
      expect(path.outcome).toBe(speed <= 45 ? "captured" : speed <= 64 ? "orbit" : "escaped");
      checkTrace(path);
    }
    expect(starPath(0).points.every(p => p.y === 0)).toBe(true);
    expect(edge(starPath(60).points[400])).toBeCloseTo(1, 8);
  });

  it("conserves the timelike effective potential between the turning points", () => {
    const { fractionC: v, closest } = starPath(47);
    const L = 6 * v / Math.sqrt(1 - v * v);
    const potential = (r: number) => (1 - 1 / r) * (1 + (L / r) ** 2);
    expect(closest).toBeCloseTo(3.91, 2);
    expect(potential(closest)).toBeCloseTo(potential(6), 5);
  });

  it("turns a passing ray more strongly when aimed closer and captures a direct ray", () => {
    const bend = lightPath(lightPresets.bend), far = lightPath(lightPresets.far);
    expect(bend.points[400].y).toBeLessThan(far.points[400].y);
    expect(bend.closest).toBeLessThan(far.closest);
    expect(lightPath(lightPresets.near).outcome).toBe("captured");
    expect(lightPath(0).points.every(p => p.y === 0)).toBe(true);
  });

  it("crosses the critical impact parameter and obeys the null turning-point equation", () => {
    for (let i = 0; i <= 70; i++) {
      const impact = i / 10;
      const path = lightPath(impact);
      expect(path.points[0].x).toBeCloseTo(-11, 8);
      expect(path.outcome).toBe(impact < Math.sqrt(27 / 4) ? "captured" : "escaped");
      checkTrace(path);
      if (path.outcome === "escaped") {
        expect(path.closest).toBeGreaterThan(1.5);
        expect(path.closest / Math.sqrt(1 - 1 / path.closest)).toBeCloseTo(impact, 4);
      }
    }
    // The Loop preset must go all the way around before escaping.
    const loop = lightPath(2.6);
    let angle = 0;
    loop.points.slice(1).forEach(({x,y},i) => {
      const prev = loop.points[i];
      angle += Math.atan2(prev.y*x-prev.x*y, prev.x*x+prev.y*y);
    });
    expect(angle).toBeGreaterThan(2*Math.PI);
    expect(loop.outcome).toBe("escaped");
    expect(lightPath(2.7).points[400].x).toBeCloseTo(-11, 8);
    const critical = lightPath(Math.sqrt(27 / 4));
    expect(critical.outcome).toBe("orbit");
    expect(critical.closest).toBeCloseTo(1.5, 2);
  });
});
