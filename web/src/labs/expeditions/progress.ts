import { restoreCity, type Campaign } from "./city";
import type { DailyMissions } from "../dailyMissions";

export type Trial = {
  a: number;
  b: number;
  result: number;
  goal: boolean;
  prediction: number;
  day: number;
};
export type Entry = {
  medals?: number;
  attempts: number;
  level: number;
  due: number;
  last: number;
  reviews: number;
  remembered: number;
  gap: boolean;
  trials: Trial[];
  note: string;
  history: number[];
};
export type Journal = {
  records: Record<string, Entry>;
  assignment: string;
  missions: string[];
  city?: Campaign;
};
export const blank = (): Journal => ({
  records: {},
  assignment: "",
  missions: [],
});
export const start = (): Entry => ({
  medals: 0,
  attempts: 0,
  level: 0,
  due: 0,
  last: -1,
  reviews: 0,
  remembered: 0,
  gap: false,
  trials: [],
  note: "",
  history: [],
});
export function normalizeJournal(raw: unknown): Journal | undefined {
  const v = raw as Journal;
  if (
    !v ||
    typeof v.records !== "object" ||
    !v.records ||
    !Array.isArray(v.missions)
  )
    return;
  const out = blank();
  const key = (k: unknown) =>
    typeof k === "string" && /^[a-z]{1,20}$/.test(k) && k !== "constructor";
  for (const [k, x] of Object.entries(v.records).slice(0, 48)) {
    if (
      !key(k) ||
      !x ||
      !Array.isArray(x.history) ||
      !Array.isArray(x.trials) ||
      ![x.level, x.due, x.last, x.attempts, x.reviews, x.remembered].every(
        (n) => Number.isInteger(n) && n >= -1 && n <= 1000000,
      ) ||
      x.level < 0 ||
      x.level > 4
    )
      continue;
    const trials: Trial[] = [];
    for (const t of x.trials.slice(-12)) {
      if (
        !t ||
        ![t.a, t.b, t.day, t.result, t.prediction].every(Number.isFinite)
      )
        continue;
      trials.push({
        a: t.a,
        b: t.b,
        day: t.day,
        result: t.result,
        prediction: t.prediction,
        goal: t.goal === true,
      });
    }
    out.records[k] = {
      medals: Number.isInteger(x.medals) ? (x.medals ?? 0) & 3 : 0,
      level: x.level,
      due: x.due,
      last: x.last,
      attempts: x.attempts,
      reviews: x.reviews,
      remembered: x.remembered,
      gap: x.gap === true,
      note: typeof x.note === "string" ? x.note.slice(0, 400) : "",
      history: x.history
        .filter((n) => Number.isInteger(n) && n >= 0 && n <= 4)
        .slice(-12),
      trials,
    };
  }
  return {
    ...out,
    city: restoreCity(v.city),
    assignment: key(v.assignment) ? v.assignment : "",
    missions: [...new Set(v.missions.filter(key))].slice(0, 40),
  };
}
// Only the first answer when due measures retention. Corrections never erase it.
export function answer(e: Entry, day: number, correct: boolean): Entry {
  const review = e.level > 0 && day >= e.due && day > e.last;
  const advance = e.level === 0 || review;
  const level = correct ? (advance ? Math.min(4, e.level + 1) : e.level) : 0;
  return {
    ...e,
    attempts: e.attempts + 1,
    level,
    last: day,
    gap: !correct,
    due: !correct ? day : advance ? day + [0, 1, 3, 7, 14][level] : e.due,
    reviews: e.reviews + Number(review),
    remembered: e.remembered + Number(review && correct),
    history: [...e.history, correct ? level : 0].slice(-12),
  };
}
export type Skill = { id: string; lab: string };
export function priority<T extends Skill>(
  skills: T[],
  book: Journal,
  day: number,
  data?: DailyMissions,
) {
  const score = ({ id, lab }: Skill) => {
    const e = book.records[id];
    if (e?.gap) return -6;
    if (e?.level && e.due <= day) return -5;
    if (id === book.assignment && !achieved(e)) return -4;
    if (e?.level && !achieved(e)) return -3;
    if (e?.level) return 1;
    if (e?.trials.length) return -3;
    if (
      Object.entries(data?.checks || {}).some(
        ([k, v]) => k.startsWith(lab + ":") && v?.rounds && !v.streak,
      )
    )
      return -2;
    return 0;
  };
  return [...skills].sort(
    (a, b) =>
      score(a) - score(b) ||
      (book.records[a.id]?.due || 0) - (book.records[b.id]?.due || 0),
  );
}
export const achieved = (e?: Entry) =>
  !!e?.level && e.trials.some((t) => t.goal);
export const mastered = (e?: Entry) => achieved(e) && (e?.level ?? 0) >= 3;
