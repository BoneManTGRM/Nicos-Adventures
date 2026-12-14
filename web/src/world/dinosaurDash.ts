import type { LocalProfile } from "../types";
import { completeOnce } from "./progression";

// Row-major order of the hatchling sprite sheet. Adults use the existing field guide atlas.
export const hatchlings = [
  { id: "trex", name: "T. rex", clue: ["Find my family! We have a huge head and tiny arms.", "¡Busca a mi familia! Tenemos una cabeza enorme y brazos chiquitos."] },
  { id: "triceratops", name: "Triceratops", clue: ["Find the grown-up with three horns and a big frill.", "Busca al adulto con tres cuernos y un gran collar de hueso."] },
  { id: "stegosaurus", name: "Stegosaurus", clue: ["Look for tall plates along my back and spikes on my tail.", "Busca placas altas en mi lomo y púas en mi cola."] },
  { id: "brachiosaurus", name: "Brachiosaurus", clue: ["My family could reach high leaves with a very long neck.", "Mi familia alcanzaba hojas muy altas con su largo cuello."] },
  { id: "ankylosaurus", name: "Ankylosaurus", clue: ["Look for armor and a big bony knob at the end of the tail.", "Busca una armadura y una gran bola de hueso al final de la cola."] },
  { id: "velociraptor", name: "Velociraptor", clue: ["Find the small, feathered runner with a long, thin tail.", "Busca al pequeño corredor con plumas y una cola larga y delgada."] },
] as const;

export type Hatchling = typeof hatchlings[number];
export type DashMode = "step" | "run";
export type DashMove = "jump" | "duck";
export type Obstacle = "log" | "vine";
export const hatchMission = (baby: Hatchling) => "dino-dash:hatch:" + baby.id;

export function hatchEgg(profile: LocalProfile, target: Hatchling, choice: Hatchling) {
  if (target.id !== choice.id) return { profile, awarded: false };
  return completeOnce(profile, hatchMission(target), 1);
}

function mix<T>(items: T[], random: () => number) {
  for (let end = items.length - 1; end > 0; end--) {
    const position = Math.floor(random() * (end + 1));
    [items[end], items[position]] = [items[position], items[end]];
  }
  return items;
}

export function makeTrail(profile: LocalProfile, mode: DashMode, random = Math.random) {
  const missing = hatchlings.filter(dino => !profile.completedMissions.includes(hatchMission(dino)));
  const target = missing[0] ?? hatchlings[Math.floor(random() * hatchlings.length)];
  const decoys = mix(hatchlings.filter(dino => dino !== target), random);
  const race: Obstacle[] = ["log", "vine", "log", "vine", "log", "vine"];
  // Teach each move first. Vary the rest and keep the trail going after the nursery is full.
  const intro = missing.length === hatchlings.length ? race.splice(0, 2) : [];
  if (missing.length === 0 && mode === "run") race.push(...race);
  return { target, options: mix([target, ...decoys.slice(0, 2)], random), path: [...intro, ...mix(race, random)], mode };
}

export type DashTrail = ReturnType<typeof makeTrail>;
export const moveFor = (block: Obstacle): DashMove => block === "log" ? "jump" : "duck";

export type Race = {
  index: number;
  phase: "approach" | "hint" | "clear" | "nest";
  time: number;
  x: number;
  streak: number;
  best: number;
};

export const startRace = (mode: DashMode): Race =>
  ({ index: 0, phase: "approach", time: 0, x: mode === "step" ? 72 : 87, streak: 0, best: 0 });

export function chooseMove(race: Race, trail: DashTrail, move: DashMove): Race {
  if (race.phase !== "approach" && race.phase !== "hint") return race;
  if (move !== moveFor(trail.path[race.index])) return { ...race, phase: "hint", streak: 0 };
  const streak = race.phase === "hint" ? 0 : race.streak + 1;
  return { ...race, phase: "clear", time: 0, streak, best: Math.max(streak, race.best) };
}

// A late or missed move stops the trail for a clue. Nobody gets hurt or loses a turn.
export function tickRace(race: Race, trail: DashTrail, elapsed: number, reducedMotion = false): Race {
  const time = race.time + elapsed;
  if (race.phase === "approach" && trail.mode === "run") {
    const progress = Math.min(1, time / Math.max(1150, 2700 - race.index * 180));
    return { ...race, time, x: 87 - 35 * progress,
      ...(progress === 1 ? { phase: "hint", streak: 0 } : {}) };
  }
  if (race.phase === "clear") {
    if (time < (reducedMotion ? 220 : 820)) return { ...race, time };
    const index = race.index + 1;
    return { ...startRace(trail.mode), index, phase: index === trail.path.length ? "nest" : "approach",
      streak: race.streak, best: race.best };
  }
  return race;
}
