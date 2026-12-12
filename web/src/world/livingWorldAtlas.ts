import type { SectionId } from "../types";

export type WorldAtlasLandmark = {
  id: SectionId;
  accent: string;
  /** Center of the map pin, in percentages of the 16:9 illustration. */
  position: readonly [number, number];
};

export const WORLD_ATLAS_LANDMARKS = [
  { id: "robo-lab", accent: "#75deff", position: [18, 17] },
  { id: "animal-forest", accent: "#95f4b6", position: [46, 16] },
  { id: "monster-lab", accent: "#c5a1ff", position: [70, 17] },
  { id: "story-castle", accent: "#ffa9c6", position: [22, 54] },
  { id: "memory-book", accent: "#ffad76", position: [79, 58] },
  { id: "dinosaur-valley", accent: "#ffda78", position: [91, 26] },
] as const satisfies readonly WorldAtlasLandmark[];

export function isWorldAtlasLandmarkLocked(id: SectionId, dinosaurValleyAvailable: boolean) {
  return id === "dinosaur-valley" && !dinosaurValleyAvailable;
}
