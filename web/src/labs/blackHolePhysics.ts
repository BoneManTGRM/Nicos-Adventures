/** A nonrotating, uncharged black hole. All path distances use its horizon radius. */
export const horizonKm = (solarMasses: number) => 2.95325 * solarMasses; // 2GM/c²

/** Elapsed proper time for a stationary clock outside the horizon per second at infinity. */
export const clockRatio = (distance: number) => Math.sqrt(Math.max(0, 1 - 1 / distance));

export const starPresets = { slow: 20, orbit: 50, fast: 90 } as const;
export const lightPresets = { near: 1.8, bend: 3.6, far: 6.5 } as const;
export type PathPoint = { x: number; y: number };
export type BlackHolePath = {
  points: PathPoint[];
  outcome: "captured" | "orbit" | "escaped";
  closest: number;
};

const start = 6;
const halfWidth = 11, halfHeight = 8;
const mix = (a: PathPoint, b: PathPoint, t: number) =>
  ({ x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) });

// Uniform spacing is for tracing the shape on screen. It does not represent
// proper time, a distant observer's time or the apparent speed of a photon.
function tracePoints(path: PathPoint[]) {
  const lengths = [0];
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1], b = path[i];
    lengths.push(lengths[i - 1] + Math.hypot(b.x - a.x, b.y - a.y));
  }
  const total = lengths[lengths.length - 1];
  const points = [path[0]];
  for (let i = 1, j = 1; i < 400; i++) {
    const target = total * i / 400;
    while (lengths[j] < target) j++;
    points.push(mix(path[j - 1], path[j], (target - lengths[j - 1]) / (lengths[j] - lengths[j - 1])));
  }
  points.push(path[path.length - 1]);
  return points;
}

// Equatorial Schwarzschild geodesics with Rs = c = 1.
// See C. N. Pope, Gravitational Physics 647, eq. 6.36, and M. Baring,
// ASTR 565 (2023-11-15), Photon Orbits in the Schwarzschild Metric.
// From (dr/dλ)² = E² − (1 − 1/r)(m² + L²/r²), put u = 1/r and
// dσ = dλ/r². Then dφ/dσ = L and u'' = m²/2 − L²u(1 − 3u/2).
// This also works for straight radial infall (zero angular momentum).
function geodesic(light: boolean, L: number, outcome: BlackHolePath["outcome"]): BlackHolePath {
  const accel = (u: number) => (light ? 0 : 0.5) - L * L * u * (1 - 1.5 * u);
  // The photon starts at infinity with E = 1. The massive test particle
  // starts at rest radially, with a sideways velocity in the local frame.
  let u = light ? 0 : 1 / start, slope = light ? 1 : 0;
  const path: PathPoint[] = light ? [] : [{ x: start, y: 0 }];
  let previous: PathPoint | undefined;
  let closest = light ? Infinity : start;
  const steps = 900;
  const h = 2 * Math.PI / (steps * Math.max(1, L));
  // One turn for bound orbits. Allow for winding near the photon sphere,
  // with a finite upper limit at the unstable capture threshold.
  for (let i = 1; i <= (outcome === "orbit" ? steps : steps * 4); i++) {
    // Classical fourth-order Runge–Kutta on (u, du/dσ).
    const a = accel(u);
    const b = accel(u + h * slope / 2);
    const c = accel(u + h * slope / 2 + h * h * a / 4);
    const d = accel(u + h * slope + h * h * b / 2);
    const du = h * slope + h * h * (a + b + c) / 6;
    slope += h * (a + 2 * b + 2 * c + d) / 6;
    const hit = u + du >= 1;
    const fraction = hit ? (1 - u) / du : 1;
    u = hit ? 1 : u + du;
    const angle = (i - 1 + fraction) * h * L;
    const p = { x: (light ? -1 : 1) * Math.cos(angle) / u, y: Math.sin(angle) / u };
    if (!path.length) {
      if (p.x < -halfWidth) {
        previous = p;
        continue;
      }
      if (previous) path.push(mix(previous, p, (-halfWidth - previous.x) / (p.x - previous.x)));
    }
    if (Math.abs(p.x) > halfWidth || Math.abs(p.y) > halfHeight) {
      const last = path[path.length - 1];
      const cut = Math.min(
        Math.abs(p.x) > halfWidth ? (Math.sign(p.x) * halfWidth - last.x) / (p.x - last.x) : 1,
        Math.abs(p.y) > halfHeight ? (Math.sign(p.y) * halfHeight - last.y) / (p.y - last.y) : 1,
      );
      path.push(mix(last, p, cut));
      break;
    }
    closest = Math.min(closest, 1 / u);
    path.push(p);
    if (hit) break;
  }
  return { points: tracePoints(path), outcome, closest };
}

/** Sideways launch, 0–100. At 50 the stable circular speed is c/√(2(r−1)). */
export function starPath(speed: number): BlackHolePath & { fractionC: number } {
  const fractionC = Math.min(100, Math.max(0, speed)) / (50 * Math.sqrt(2 * (start - 1)));
  const L = start * fractionC / Math.sqrt(1 - fractionC ** 2);
  // With u0 = 1/start factored out of the radial cubic, the remaining
  // quadratic has no real turning point when L² < 4/[(1−u0)(1+3u0)].
  const plungeLimit = 4 / ((1 - 1 / start) * (1 + 3 / start));
  const outcome = L * L < plungeLimit ? "captured" : fractionC ** 2 >= 1 / start ? "escaped" : "orbit";
  return { ...geodesic(false, L, outcome), fractionC };
}

/** Impact parameter at infinity, in horizon radii. Photons arrive from the left. */
export function lightPath(impact: number): BlackHolePath {
  const b = Math.min(7, Math.max(0, impact));
  // At the unstable photon sphere (r = 3/2) the radial cubic has a double root.
  const critical = 1.5 * Math.sqrt(3);
  return geodesic(true, b, b < critical ? "captured" : b > critical ? "escaped" : "orbit");
}
