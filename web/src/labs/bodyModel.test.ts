import { describe, it, expect } from "vitest";
import { bodyRenderer, projectAt } from "./bodyRenderer";
import { atlas, layers } from "./bodyParts";

describe("3D body workshop", () => {
  it("rotates labelled points around the same axes as the body", () => {
    const [x, y, z] = projectAt(1, 2, 3, Math.PI, 0);
    expect(x).toBeCloseTo(-1);
    expect(y).toBeCloseTo(2);
    expect(z).toBeCloseTo(-3);
    const tilted = projectAt(1, 2, 3, 0, Math.PI / 2);
    expect(tilted[1]).toBeCloseTo(-3);
    expect(tilted[2]).toBeCloseTo(2);
  });

  for (const layer of layers) {
    it(`draws and picks all seven ${layer} parts in isolation and in the whole model`, () => {
      // Exercise the real CPU rendering and depth test without a browser or GPU.
      const width = 162, height = 180;
      const data = new Uint8ClampedArray(width * height * 4);
      const renderer = bodyRenderer({
        canvas: { width, height },
        createImageData: () => ({ data }),
        putImageData: () => {},
      } as unknown as CanvasRenderingContext2D, layer);
      expect(new Set(atlas[layer].map(part => part.key)).size).toBe(7);
      for (const part of atlas[layer]) {
        const yaw = part.reverse ? Math.PI : 0;
        const pose = { yaw, tilt: 0, selected: part.key, quiz: false };
        renderer.draw({ ...pose, view: "solo" }, 0);
        const ink = data.findIndex((value, i) => i % 4 === 3 && value > 0) >> 2;
        expect(ink, part.key).toBeGreaterThan(0);
        const pick = (x: number, y: number) => renderer.hit((x + .5) / width, (y + .5) / height);
        expect(pick(ink % width, Math.floor(ink / width))).toBe(part.key);
        renderer.draw({ ...pose, view: "full", quiz: true }, .9);
        const keys = new Set<string>();
        for (let i = 0; i < width * height; i++) {
          if (data[i * 4 + 3] !== 255) continue;
          const name = pick(i % width, Math.floor(i / width));
          if (name) keys.add(name);
        }
        expect(keys.has(part.key), part.key).toBe(true);
      }
    });
  }
});
