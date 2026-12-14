import { describe, expect, it } from "vitest";
import { createProfile, normalizeStore } from "../storage";
import { PREMIUM_DINOSAUR_SPECIES } from "./dinosaurArt";
import { hatchlings, hatchMission, hatchEgg, makeTrail, moveFor, chooseMove, tickRace, startRace } from "./dinosaurDash";

describe("Dino Dash", () => {
  it("uses each illustrated family once before the double-length challenge", () => {
    let profile = createProfile("Nico", "es-MX");
    const before = profile.stars;
    expect(hatchlings.map(h => h.id)).toEqual(PREMIUM_DINOSAUR_SPECIES);
    for (const h of hatchlings) {
      const { path, target, options } = makeTrail(profile, "run");
      expect(target).toBe(h);
      expect(path).toHaveLength(6);
      expect(path.filter(block => block === "log")).toHaveLength(3);
      expect(new Set(options).size).toBe(3);
      expect(options).toContain(h);
      expect(hatchEgg(profile, h, options.find(other => other !== h)!).profile).toBe(profile);
      profile = hatchEgg(profile, h, h).profile;
      expect(hatchEgg(profile, h, h).awarded).toBe(false);
    }
    const saved = normalizeStore({ schemaVersion: 4, activeProfileId: profile.id, profiles: [profile] }).profiles[0];
    expect(saved.stars).toBe(before + 6);
    expect(saved.completedMissions).toEqual(hatchlings.map(hatchMission));
    expect(saved.fossils).toEqual([]);
    expect(saved.dinosaurs.every(d => !d.discovered)).toBe(true);
    expect(makeTrail(saved, "run").path).toHaveLength(12);
    expect(makeTrail(saved, "step").path).toHaveLength(6);
  });

  it("honors a single action per obstacle, even on fast double taps, and waits in step mode", () => {
    const trail = makeTrail(createProfile("Nico", "en"), "step");
    let race = startRace("step");
    for (const obstacle of trail.path) {
      expect(tickRace(race, trail, 60000)).toBe(race);
      const moving = chooseMove(race, trail, moveFor(obstacle));
      expect(chooseMove(moving, trail, moveFor(obstacle))).toBe(moving);
      race = tickRace(moving, trail, 250, true);
    }
    expect(race).toMatchObject({ phase: "nest", best: 6, index: 6 });
    expect(chooseMove(race, trail, "jump")).toBe(race);
  });

  it("stops at the next clue after late or mismatched inputs and allows unlimited retries", () => {
    const trail = makeTrail(createProfile("Nico", "en"), "run");
    const first = startRace("run");
    expect(trail.path.slice(0, 2)).toEqual(["log", "vine"]);
    expect(chooseMove(first, trail, "duck").phase).toBe("hint");
    const next = tickRace(chooseMove(first, trail, "jump"), trail, 1000);
    const late = tickRace(next, trail, 9000);
    expect(late).toMatchObject({ index: 1, phase: "hint", streak: 0, best: 1 });
    expect(tickRace(late, trail, 9000)).toBe(late);
    expect(tickRace(chooseMove(late, trail, "duck"), trail, 1000).index).toBe(2);
  });
});
