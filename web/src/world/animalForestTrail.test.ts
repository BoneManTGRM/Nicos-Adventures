import { describe, expect, it } from "vitest";
import { ANIMAL_LIBRARY, mergeAnimalLibrary } from "../FeatureArt";
import { createProfile } from "../storage";
import { PREMIUM_ANIMAL_HABITATS, animalForestArtStyle } from "./animalForestArt";
import { ANIMAL_HABITAT_TRAILS, habitatTrail } from "./animalForestTrail";

describe("Animal Forest habitat trail contract", () => {
  it("covers catalog and preserved starter-profile habitats", () => {
    const habitats = new Set([
      ...ANIMAL_LIBRARY.map((animal) => animal.habitat),
      ...mergeAnimalLibrary(createProfile("Nico").animals).map((animal) => animal.habitat),
    ]);
    for (const habitat of habitats)
      expect(ANIMAL_HABITAT_TRAILS.some((trail) => trail.id === habitat)).toBe(true);
  });

  it("uses a deterministic local trail fallback", () => {
    expect(habitatTrail("Ocean")).toMatchObject({ icon: "🌊", color: "#38bdf8" });
    expect(habitatTrail("Unknown legacy habitat")).toEqual(ANIMAL_HABITAT_TRAILS[0]);
  });

  it("maps every habitat to one cell in the premium local atlas", () => {
    expect(PREMIUM_ANIMAL_HABITATS).toEqual(ANIMAL_HABITAT_TRAILS.map((trail) => trail.id));
    for (const [index, habitat] of PREMIUM_ANIMAL_HABITATS.entries()) {
      for (const frame of [undefined, 0, 1, 2, 3]) {
        const art = animalForestArtStyle(habitat, frame);
        const size = parseFloat(String(art.backgroundSize)) / 100;
        const position = String(art.backgroundPosition).split(" ").map(parseFloat);
        // In both axes, the entire crop must be inside its cell, clear of the atlas seams.
        [index % 3, Math.floor(index / 3)].forEach((cell, axis) => {
          const start = (position[axis] / 100) * (size - 1);
          expect(start).toBeGreaterThan((cell * size) / 3);
          expect(start + 1).toBeLessThan(((cell + 1) * size) / 3);
        });
      }
    }
  });
});
