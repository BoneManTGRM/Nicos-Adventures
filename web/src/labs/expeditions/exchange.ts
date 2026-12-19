import {
  normalizeDailyMissions,
  type DailyMissions,
  type MissionKey,
  operations,
} from "../dailyMissions";
import { normalizeJournal, blank, type Journal, type Entry } from "./progress";
import { models, measure, type Dial } from "./models";
import { routes } from "./missions";
export type Learning = { expeditions?: Journal; dailyMissions?: DailyMissions };
export type Packet = {
  format: "nico-progress-1";
  journal: Journal;
  daily?: DailyMissions;
};
function dial(n: number, d: Dial) {
  return (
    Number.isInteger(n) &&
    n >= d[1] &&
    n <= d[2] &&
    (n - d[1]) % (d[4] || 1) === 0
  );
}
export function snapshot(p: Learning): Packet {
  const book = normalizeJournal(p.expeditions) ?? blank();
  const records: Record<string, Entry> = {};
  for (const model of models) {
    const e = book.records[model.id];
    if (
      !e ||
      e.reviews < 0 ||
      e.remembered < 0 ||
      e.attempts < 0 ||
      e.remembered > e.reviews ||
      e.reviews > e.attempts
    )
      continue;
    const trials = e.trials
      .filter(
        (t) =>
          dial(t.a, model.a) &&
          dial(t.b, model.b) &&
          [-1, 0, 1].includes(t.prediction),
      )
      .map((t) => {
        const result = measure(model, t.a, t.b);
        return { ...t, result, goal: model.pass(t.a, t.b, result) };
      });
    records[model.id] = { ...e, note: "", trials };
  }
  return {
    format: "nico-progress-1",
    journal: {
      records,
      assignment: "",
      missions: book.missions.filter((k) =>
        routes.some((_, i) => k === "route" + String.fromCharCode(97 + i)),
      ),
      city: book.city,
    },
    daily: normalizeDailyMissions(p.dailyMissions),
  };
}
export function decode(s: string) {
  if (s.length > 200000) throw Error("size");
  const data = JSON.parse(s) as Packet;
  if (data?.format !== "nico-progress-1" || !normalizeJournal(data.journal))
    throw Error("format");
  return snapshot({ expeditions: data.journal, dailyMissions: data.daily });
}
export function combine(p: Learning, incoming: Packet): Learning {
  const local = p.expeditions ?? blank(),
    other = incoming.journal,
    records = { ...local.records };
  for (const [id, e] of Object.entries(other.records)) {
    const old = records[id];
    if (!old) {
      records[id] = e;
      continue;
    }
    // Never count the same check twice. Prefer the newest complete evidence.
    const best =
      e.last > old.last || (e.last === old.last && e.attempts > old.attempts)
        ? e
        : old;
    const trials = [...old.trials, ...e.trials]
      .filter(
        (t, i, all) =>
          i ===
          all.findIndex(
            (r) =>
              r.a === t.a &&
              r.b === t.b &&
              r.day === t.day &&
              r.prediction === t.prediction,
          ),
      )
      .sort((a, b) => a.day - b.day);
    const recent = trials.slice(-12),
      win = trials.find((t) => t.goal);
    if (win && !recent.some((t) => t.goal)) recent[0] = win;
    records[id] = {
      ...best,
      medals: (old.medals ?? 0) | (e.medals ?? 0),
      note: old.note,
      trials: recent,
    };
  }
  const a = local.city,
    b = other.city;
  const city =
    !a?.turns.length ||
    (b && a.region === b.region && a.turns.every((m, i) => b.turns[i] === m))
      ? (b ?? a)
      : a;
  const checks = { ...p.dailyMissions?.checks },
    cup = { ...p.dailyMissions?.cup };
  for (const k of Object.keys(incoming.daily?.checks ?? {}) as MissionKey[]) {
    const item = incoming.daily!.checks![k]!,
      prev = checks[k];
    if (
      !prev ||
      item.day > prev.day ||
      (item.day === prev.day && item.rounds > prev.rounds)
    )
      checks[k] = item;
  }
  for (const op of operations) {
    const x = incoming.daily?.cup?.[op];
    if (x && x.at > (cup[op]?.at ?? -1)) cup[op] = x;
  }
  return {
    dailyMissions: normalizeDailyMissions({ checks, cup }),
    expeditions: {
      ...local,
      records,
      city,
      missions: [...new Set([...local.missions, ...other.missions])],
    },
  };
}
const base = (bytes: Uint8Array) => {
  let s = "";
  for (const n of bytes) s += String.fromCharCode(n);
  return btoa(s);
};
const unbase = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
export const makeKey = () =>
  base(crypto.getRandomValues(new Uint8Array(32)))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .slice(0, -1);
export async function channel(code: string) {
  if (!/^[A-Za-z0-9_-]{43}$/.test(code)) throw Error("key");
  const bytes = unbase(code.replaceAll("-", "+").replaceAll("_", "/") + "=");
  const id = Array.from(
    new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)),
    (n) => n.toString(16).padStart(2, "0"),
  ).join("");
  const key = await crypto.subtle.importKey("raw", bytes, "AES-GCM", false, [
    "encrypt",
    "decrypt",
  ]);
  return {
    id,
    async seal(data: Packet) {
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const encrypted = await crypto.subtle.encrypt(
        { name: "AES-GCM", iv },
        key,
        new TextEncoder().encode(JSON.stringify(data)),
      );
      const result = base(
        new Uint8Array([...iv, ...new Uint8Array(encrypted)]),
      );
      if (result.length > 98000) throw Error("size");
      return result;
    },
    async open(payload: string) {
      const raw = unbase(payload);
      const plain = await crypto.subtle.decrypt(
        { name: "AES-GCM", iv: raw.slice(0, 12) },
        key,
        raw.slice(12),
      );
      return decode(new TextDecoder().decode(plain));
    },
  };
}
export async function exchange(
  id: string,
  action: "load" | "save" | "remove",
  version: number,
  payload?: string,
) {
  const response = await fetch("/api/progress", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id, action, version, payload }),
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw Error(String(response.status));
  const body = await response.json();
  if (action === "remove" ? !body.removed : !Number.isInteger(body.version))
    throw Error("unexpected");
  return body;
}
