import { describe, it, expect } from "vitest";
import { goals, replay, restoreCity } from "./city";
import { models } from "./models";
import { nudge, library } from "./Tutor";
import { blank, start, answer } from "./progress";
import { combine, decode, snapshot, channel, makeKey } from "./exchange";
import { progressRequest, progressStore } from "../../../../worker/progress";
const moves = [12, 11, 15, 17, 14, 13, 11, 17, 12, 16, 17, 21];
describe("Mayor's council", () => {
  for (const region of [0, 1, 2])
    it("can thrive in region " + region, () => {
      const end = replay({ region, turns: moves }).at(-1)!;
      expect(end.year).toBe(12);
      expect(goals(end).every(Boolean)).toBe(true);
    });
  it("rejects invalid choices and truncation", () => {
    for (const turns of [[33], [-1], [7, 7], [0.9], [...moves, 1]])
      expect(restoreCity({ region: 0, turns })).toBeUndefined();
  });
});
describe("Device tutor", () => {
  for (const es of [false, true])
    it("answers and links to evidence in " + es, () => {
      const ask = library(es);
      expect(
        ask(es ? "¿Por qué se doblan los puentes?" : "Why do bridges bend?")[0]
          .id,
      ).toBe("bridge");
      expect(ask(es ? "agujero negro" : "black hole")[0].lab).toBe("blackhole");
      expect(ask("xyzqqzz")).toHaveLength(0);
      for (const s of models)
        expect(nudge(s, s.a[3], s.b[3], es)).not.toContain("undefined");
    });
});
describe("Opt-in learning progress", () => {
  const city = { region: 1, turns: moves };
  const local = {
    expeditions: {
      ...blank(),
      city,
      records: {
        bridge: { ...answer(start(), 4, true), note: "local notebook" },
      },
    },
    playerName: "private name",
  };
  it("excludes names and notes, keeps local work and avoids double counting", () => {
    const str = JSON.stringify(snapshot(local));
    expect(str).not.toContain("private name");
    expect(str).not.toContain("local notebook");
    const data = decode(str);
    const merged = combine(local, data);
    expect(merged.expeditions?.records.bridge.note).toBe("local notebook");
    expect(merged.expeditions?.records.bridge.attempts).toBe(1);
    expect(combine(merged, data)).toEqual(merged);
    expect(() => decode("{}")).toThrow();
  });
  it("round trips a private progress code", async () => {
    const key = makeKey(),
      first = await channel(key),
      second = await channel(key),
      packet = snapshot(local);
    const text = await first.seal(packet);
    expect(text).not.toContain("bridge");
    expect(await second.open(text)).toEqual(packet);
  });
  it("allows a newer snapshot only after preview and expires in 14 days", async () => {
    const map = new Map<string, unknown>();
    const store = {
      get: async <T>(k: string) => map.get(k) as T | undefined,
      put: async (k: string, v: unknown) => map.set(k, v),
      deleteAll: async () => map.clear(),
      setAlarm: async () => {},
      deleteAlarm: async () => {},
    };
    const p = progressRequest({
      id: "a".repeat(64),
      version: 0,
      action: "save",
      payload: "a".repeat(40),
    })!;
    expect((await progressStore(store, p, 1)).status).toBe(200);
    expect((await progressStore(store, p, 2)).status).toBe(409);
    expect(
      (await progressStore(store, { ...p, action: "load" }, 1 + 14 * 86400000))
        .status,
    ).toBe(404);
    expect(progressRequest({ ...p, payload: "" })).toBeUndefined();
  });
});
import { arithmetic } from "./arithmetic";
it("explains operations with remainders, zero and new transfer questions", () => {
  expect(arithmetic("¿Cuánto es 17 entre 3?", true)?.body).toContain(
    "5 con residuo 2",
  );
  expect(arithmetic("6/0", false)?.body).toContain("undefined");
  expect(arithmetic("18 ÷ 6", false)?.answers[0]).toBe("4");
  expect(arithmetic("5 x 12", false)?.body).toContain("60");
  expect(arithmetic("1+2+3", false)).toBeUndefined();
});
