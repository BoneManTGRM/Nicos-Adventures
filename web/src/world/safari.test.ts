import { describe, expect, it } from "vitest";
import { ANIMAL_LIBRARY, mergeAnimalLibrary } from "../FeatureArt";
import { scenes, shuffledTrail, safariText, searchKey, inHabitat } from "./safari";

describe("Animal Forest safari", () => {
  it("offers every animal with unique clues and captions in both languages", () => {
    const ids = new Set(ANIMAL_LIBRARY.map((a) => a.id));
    expect(new Set(Object.values(scenes).flat())).toEqual(ids);
    for (const scene of Object.values(scenes)) expect(new Set(scene).size).toBe(4);
    for (const lang of ["en", "es-MX"] as const) {
      for (const short of [true, false]) {
        const text = Array.from(ids, (id) => safariText(id, lang, short));
        expect(new Set(text).size).toBe(32);
        expect(text.every(Boolean)).toBe(true);
      }
    }
  });
  it("places new discoveries first and avoids an immediate repeat on replay", () => {
    const known = new Set(scenes.Ocean.slice(1));
    const order = shuffledTrail(scenes.Ocean, known);
    expect(order[0]).toBe(scenes.Ocean[0]);
    expect(new Set(order)).toEqual(new Set(scenes.Ocean));
    expect(shuffledTrail(["fox", "lion"], new Set(["lion", "fox"]), "lion")[0]).toBe("fox");
  });
  it("keeps discoveries and hearts from the early library without losing adaptations", () => {
    const [animal] = mergeAnimalLibrary([
      { ...ANIMAL_LIBRARY[0], discovered: true, favorite: true, habitat: "Jungle", adaptation: undefined },
    ]);
    expect(animal).toEqual({ ...ANIMAL_LIBRARY[0], discovered: true, favorite: true });
    expect(inHabitat(animal, "Jungle")).toBe(true);
    expect(inHabitat(animal, "Rainforest")).toBe(true);
    expect(searchKey("  OcÉano ")).toBe("oceano");
  });
});
