import { describe, expect, it } from "vitest";
import { atlas, layers } from "./bodyParts";
import { atlasSurfaces } from "./bodySurfaces";
import { bodyRenderer, projectAt } from "./bodyRenderer";

describe("Teaching atlas meshes", () => {
  for (const layer of layers) {
    it(`decodes indexed, finite geometry for ${layer}`, () => {
      for (const mesh of atlasSurfaces(layer)) {
        expect(mesh.xyz.length).toBeGreaterThan(0);
        expect(mesh.xyz.length % 3).toBe(0);
        expect(mesh.normal.length).toBe(mesh.xyz.length);
        expect(mesh.triangles.length % 3).toBe(0);
        expect(mesh.triangles.every(i => i < mesh.xyz.length / 3)).toBe(true);
        expect(mesh.xyz.every(Number.isFinite)).toBe(true);
        expect(mesh.normal.every(Number.isFinite)).toBe(true);
      }
    });

    it(`places each ${layer} label on the corresponding selectable part`, () => {
      const width = 324, height = 360, scale = height / 11.1;
      const data = new Uint8ClampedArray(width * height * 4);
      const scene = bodyRenderer({
        canvas: { width, height },
        createImageData: () => ({ data }),
        putImageData: () => {},
      } as unknown as CanvasRenderingContext2D, layer);
      for (const reverse of [false, true]) {
        const yaw = reverse ? Math.PI : 0;
        scene.draw({ view: "full", yaw, tilt: 0, selected: atlas[layer][0].key, quiz: true }, 0);
        for (const { key, point: [x, y, z], reverse: back } of atlas[layer]) {
          if (Boolean(back) !== reverse) continue;
          const [dx, dy] = projectAt(x, y - 5.12, z, yaw, 0);
          expect(scene.hit(.5 + dx * scale / width, .5 - dy * scale / height), key).toBe(key);
        }
      }
    });
  }
});
