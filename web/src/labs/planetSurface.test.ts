import { describe, it, expect } from "vitest";
import { at, makeSurface, mapHeight, mapWidth } from "./planetSurface";

describe("Planet Maker", () => {
  it("wraps both edges of the flat map around the same globe", () => {
    expect(at(-1, 4)).toBe(at(mapWidth - 1, 4));
    expect(at(mapWidth, 9)).toBe(at(0, 9));
    expect(at(0, -1)).toBe(0);
    expect(at(0, mapHeight)).toBe((mapHeight - 1) * mapWidth);
  });

  it("keeps the chosen water percentage across the sphere, including the poles", () => {
    const surface = makeSurface(713);
    const levels = [0, 25, 61, 85, 100];
    const wet = levels.map(() => 0);
    let area = 0;
    for (let y = 0; y < mapHeight; y++) {
      const weight = Math.sin((y + .5) * Math.PI / mapHeight);
      area += weight * mapWidth;
      for (let x = 0; x < mapWidth; x++) {
        const height = surface.level[at(x, y)];
        for (let k = 0; k < levels.length; k++) {
          if (height <= levels[k]) wet[k] += weight;
        }
      }
    }
    expect(wet.map(a => Math.round(a / area * 100))).toEqual(levels);
    for (const row of Object.values(surface)) expect(row.every(Number.isFinite)).toBe(true);
  });
});
