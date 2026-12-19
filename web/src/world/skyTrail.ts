export const length = 8;
export type Gate = {
  lane: number;
  choices: number[];
  target: number;
  prompt: string;
  hint: string;
};
export function gate(
  realm: number,
  mode: number,
  beat: number,
  seed: number,
): Gate {
  let state = (seed + 1) * 97 + realm * 431 + mode * 191 + beat * 73;
  function next(n: number) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return Math.floor((state / 4294967296) * n);
  }
  const lane = (next(3) + beat) % 3;
  if (mode === 0)
    return {
      lane,
      choices: [0, 1, 2].map((i) => (i === lane ? realm : -1)),
      target: realm,
      prompt: "",
      hint: "",
    };
  if (mode === 1) {
    const patterns = [
      [0, 1],
      [0, 1, 2],
      [0, 0, 1],
      [0, 1, 2, 1],
    ];
    const cycle = patterns[(realm + Math.floor(beat / 2)) % 4];
    const offset = next(4);
    const series = Array.from(
      { length: cycle.length * 2 + 1 },
      (_, i) => (cycle[(i + beat) % cycle.length] + offset) % 4,
    );
    const target = series.pop()!;
    return {
      lane,
      choices: [0, 1, 2].map((i) => (target + ((i - lane + 3) % 3)) % 4),
      target,
      prompt: series.join(""),
      hint: String(cycle.length),
    };
  }
  const a = 2 + next(5 + realm * 3),
    b = 1 + next(5 + realm);
  const multiply = realm === 3 && beat % 2 === 1;
  const subtract = !multiply && realm > 0 && beat % 2 === 0;
  const x = multiply ? 2 + (beat % 4) : subtract ? a + b : a;
  const target = multiply ? x * b : subtract ? a : x + b;
  const prompt = x + " " + (multiply ? "×" : subtract ? "−" : "+") + " " + b;
  const choices = [target - 1, target + 1, target];
  while (choices[lane] !== target) choices.push(choices.shift()!);
  return {
    lane,
    choices,
    target,
    prompt,
    hint: multiply
      ? Array(x).fill(b).join(" + ")
      : subtract
        ? "? + " + b + " = " + x
        : x + " + " + (b - 1) + " + 1",
  };
}
export function readScores(raw: string | null) {
  let data: unknown;
  try {
    data = JSON.parse(raw || "[]");
  } catch {
    data = [];
  }
  return Array.from({ length: 12 }, (_, i) =>
    Array.isArray(data) &&
    Number.isInteger(data[i]) &&
    data[i] >= 0 &&
    data[i] <= 3
      ? Number(data[i])
      : 0,
  );
}
export function stars(misses: number) {
  return misses === 0 ? 3 : misses <= 2 ? 2 : 1;
}
