import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createDefaultStore, createProfile, exportProfile, importProfile, loadLocalStore, saveLocalStore, STORAGE_KEY, switchedProfile } from "../storage";
import { collectionSizes, legacyLabKeys, normalizeLabProgress, type LabProgress } from "./labProgress";
import { assignCollection, unassignedCollections } from "./legacyLabProgress";
import { fresh } from "./creatures/deck";
import { species } from "./creatures/species";
import { pictures } from "./elementQuest";
import { elements } from "./periodicData";
import { begin, type DailyMissions } from "./dailyMissions";

const collections: LabProgress = {
  discoveries: [4, 2, 1],
  stickers: { pictures: [9], atoms: [20], symbols: [118] },
  creatures: { stars: [0], gems: [11], cards: [{ ...fresh(0), name: "Estrella" }] },
};
const missions: DailyMissions = { cup: {}, checks: { "math:add": begin(undefined, 21000, 42) } };

describe("shared-device Labs progress", () => {
  const values = new Map<string, string>();
  beforeEach(() => {
    values.clear();
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
      removeItem: (key: string) => values.delete(key),
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  it("binds collections and unfinished missions to the child across reload, switch, backup, restore and delete", () => {
    const store = createDefaultStore();
    const first = store.profiles[0], second = createProfile("Luna");
    first.labProgress = collections;
    first.dailyMissions = missions;
    store.profiles.push(second);
    store.activeProfileId = second.id;
    expect(saveLocalStore(store)).toBe(true);
    const reloaded = loadLocalStore();
    expect(reloaded.activeProfileId).toBe(second.id);
    expect(reloaded.profiles[1].labProgress).toBeUndefined();
    expect(reloaded.profiles[1].dailyMissions).toBeUndefined();
    reloaded.profiles[1].labProgress = { discoveries: [5] };
    reloaded.activeProfileId = first.id;
    expect(saveLocalStore(reloaded)).toBe(true);
    const active = loadLocalStore().profiles[0];
    expect(active.labProgress).toEqual(collections);
    expect(active.dailyMissions).toEqual(missions);
    const backup = exportProfile(active);
    expect(saveLocalStore({ ...reloaded, activeProfileId: second.id, profiles: [reloaded.profiles[1]] })).toBe(true);
    expect(values.get(STORAGE_KEY)).not.toContain("Estrella");
    expect(loadLocalStore().profiles[0].labProgress).toEqual({ discoveries: [5] });
    const restored = importProfile(backup);
    expect(restored.id).not.toBe(first.id);
    expect(restored.labProgress).toEqual(collections);
    expect(restored.dailyMissions).toEqual(missions);
    expect([...values.keys()]).toEqual([STORAGE_KEY]);
  });

  it("detects a stale tab before writing after another tab switches or deletes the active player", () => {
    const stale = createDefaultStore(), second = createProfile("Luna");
    const owner = stale.activeProfileId;
    stale.profiles.push(second);
    saveLocalStore(stale);
    const switched = { ...stale, profiles: [second], activeProfileId: second.id };
    expect(saveLocalStore(stale, "app")).toBe(true);
    expect(switchedProfile(owner)).toBeUndefined();
    expect(saveLocalStore(switched, "app")).toBe(true);
    stale.profiles[0].labProgress = collections;
    const latest = switchedProfile(owner);
    expect(latest?.activeProfileId).toBe(second.id);
    expect(switchedProfile(second.id)).toBeUndefined();
    expect(loadLocalStore().profiles.map(p => p.id)).toEqual([second.id]);
    expect(loadLocalStore().profiles[0].labProgress).toBeUndefined();
  });

  it("never adopts by default, rejects stale owners and moves only a confirmed collection once", () => {
    const store = createDefaultStore();
    const first = store.profiles[0], second = createProfile("Luna");
    store.profiles.push(second);
    store.activeProfileId = second.id;
    for (const kind of Object.keys(collections) as (keyof LabProgress)[]) {
      values.set(legacyLabKeys[kind], JSON.stringify(collections[kind]));
    }
    saveLocalStore(store);
    expect(loadLocalStore().profiles.every(p => !p.labProgress)).toBe(true);
    expect(unassignedCollections()).toHaveLength(3);
    expect(assignCollection("creatures", first.id)).toBe(false);
    expect(assignCollection("creatures", second.id)).toBe(true);
    expect(assignCollection("creatures", second.id)).toBe(false);
    expect(unassignedCollections().sort()).toEqual(["discoveries", "stickers"]);
    expect(loadLocalStore().profiles[1].labProgress).toEqual({ creatures: collections.creatures });
    expect(loadLocalStore().profiles[0].labProgress).toBeUndefined();
    expect(assignCollection("discoveries", second.id)).toBe(true);
    expect(assignCollection("stickers", second.id)).toBe(true);
    expect(loadLocalStore().profiles[1].labProgress).toEqual(collections);
  });

  it("keeps legacy data on write failure, corrupt input or an occupied destination", () => {
    const store = createDefaultStore();
    store.profiles[0].labProgress = { discoveries: [5] };
    saveLocalStore(store);
    values.set(legacyLabKeys.discoveries, "[1]");
    values.set(legacyLabKeys.creatures, "bad");
    values.set(legacyLabKeys.stickers, JSON.stringify(collections.stickers));
    expect(unassignedCollections().sort()).toEqual(["discoveries", "stickers"]);
    expect(assignCollection("discoveries", store.activeProfileId)).toBe(false);
    expect(assignCollection("creatures", store.activeProfileId)).toBe(false);
    vi.spyOn(localStorage, "setItem").mockImplementationOnce(() => { throw new Error("full"); });
    expect(assignCollection("stickers", store.activeProfileId)).toBe(false);
    expect([...values.keys()]).toHaveLength(4);
    expect(loadLocalStore().profiles[0].labProgress).toEqual({ discoveries: [5] });
  });

  it("bounds imported collections, strips unknown data and rejects malformed entries", () => {
    expect(collectionSizes).toMatchObject({ species: species.length, pictures: pictures.length, symbols: elements.length });
    const recipe = { ears: 1, wings: 3, feet: 2, mood: 2, color: 4 };
    expect(normalizeLabProgress({
      discoveries: [1, 1, "2", null, 4, 6, -1],
      stickers: { pictures: [0, 9, 10], atoms: [2.5, 10, 10, 21], symbols: [118, 119] },
      creatures: { stars: [11, 11, -1, 12], gems: [1, "1"], cards: [
        null, { ...fresh(0), recipe: {} }, { ...fresh(0), name: "A\u0000", recipe: { ...recipe, extra: true } },
      ] },
    })).toEqual({
      discoveries: [1, 4], stickers: { pictures: [9], atoms: [10], symbols: [118] },
      creatures: { stars: [11], gems: [1], cards: [{ ...fresh(0), name: "A", recipe }] },
    });
    expect(normalizeLabProgress({ discoveries: [0], stickers: [], creatures: 3 })).toBeUndefined();
  });
});
