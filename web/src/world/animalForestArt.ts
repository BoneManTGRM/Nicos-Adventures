import type { CSSProperties } from "react";
import habitatAtlas from "../assets/habitats/animal-forest-premium-habitats-atlas.webp";
import type { AnimalHabitat } from "./animalForestTrail";

const HABITAT_CELLS: Record<AnimalHabitat, { column: number; row: number }> = {
  Jungle: { column: 0, row: 0 },
  Rainforest: { column: 1, row: 0 },
  Ocean: { column: 2, row: 0 },
  Savanna: { column: 0, row: 1 },
  Arctic: { column: 1, row: 1 },
  Desert: { column: 2, row: 1 },
  Forest: { column: 0, row: 2 },
  Wetlands: { column: 1, row: 2 },
  Mountains: { column: 2, row: 2 },
};

export const PREMIUM_ANIMAL_HABITATS = Object.freeze(Object.keys(HABITAT_CELLS) as AnimalHabitat[]);

export function animalForestArtStyle(habitat: string, frame?: number): CSSProperties {
  const cell = HABITAT_CELLS[habitat as AnimalHabitat] ?? HABITAT_CELLS.Jungle;
  // Keep the pale seams between paintings outside the visible area, including
  // when a card selects one of the four closer crops of a habitat.
  const scale = frame === undefined ? 1.035 : 1.66;
  const offset = (index: number, side: number) =>
    ((index * scale + 0.0175 + side * (scale - 1.035)) * 100) / (3 * scale - 1);
  const x = offset(cell.column, frame === undefined ? 0 : frame % 2);
  const y = offset(cell.row, frame === undefined ? 0 : Math.floor(frame / 2));
  return {
    backgroundImage: `url("${habitatAtlas}")`,
    backgroundSize: `${300 * scale}% ${300 * scale}%`,
    backgroundPosition: `${x}% ${y}%`,
  };
}
