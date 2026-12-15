import {solution, validFact, type Evidence, type Fact, type Operation} from "./dailyMissions";

const examples: Record<Operation, Fact> = {
  add: {a: 6, b: 3, blank: 2}, sub: {a: 13, b: 5, blank: 2},
  mul: {a: 3, b: 4, blank: 2}, div: {a: 12, b: 3, blank: 2},
};
export function exampleFor(op: Operation, evidence?: Evidence): Fact {
  return validFact(op, evidence) ? {a: evidence.a, b: evidence.b, blank: evidence.blank} : examples[op];
}
export function missing(op: Operation, f: Fact) {
  return [f.a, f.b, solution(op, f.a, f.b)][f.blank];
}

// Addition also appears in the Cup's mixed +/− deck. Match its wider
// range only when the example actually exceeds the addition-only limit.
const limits = {add: [10, 20, 20, 35, 50], sub: [20, 35, 50], mul: [5, 10, 12], div: [5, 10, 12]};
const decks = new Map<string, Fact[]>();
function deck(op: Operation, limit: number, blank: Fact["blank"]) {
  const key = [op, limit, blank].join("-");
  const cached = decks.get(key);
  if (cached) return cached;
  const facts: Fact[] = [];
  for (let i = 1; i <= limit; i++) {
    for (let b = 1; b <= limit; b++) {
      if ((op === "add" || op === "sub") && i + b > limit) break;
      const a = op === "sub" ? i + b : op === "div" ? i * b : i;
      facts.push({a, b, blank});
    }
  }
  decks.set(key, facts);
  return facts;
}

// Avoid both repeated answers and reversals like ? × 4 = 12 followed by 4 × ? = 12.
function repeated(op: Operation, f: Fact, other: Fact) {
  if (missing(op, f) === missing(op, other)) return true;
  return (op === "mul" || op === "add") && f.a === other.b && f.b === other.a;
}

// The entire pair depends only on the saved seed. A new Cup match, a
// language change or a reload cannot change the meaning of a saved answer.
// 5 ranges × 3 missing positions × 600 variants fit the 0–9999 backup field.
const variants = 600;
export function transferFacts(op: Operation, seed: number): [Fact, Fact] {
  const category = Math.floor(seed / variants);
  const blank = (category % 3) as Fact["blank"];
  const levels = limits[op];
  const cards = deck(op, levels[Math.floor(category / 3) % levels.length], blank);
  const first = cards[(seed * 37) % cards.length];
  // Offset each pass so even the 5 × 5 table explores different pairings.
  let index = (seed * 101 + 17 + Math.floor(seed / cards.length)) % cards.length;
  while (repeated(op, first, cards[index])) index = (index + 1) % cards.length;
  return [first, cards[index]];
}

export function transferSeed(op: Operation, model: Fact, rank: number, random: number, previous?: number) {
  let level = rank;
  if (op === "add" && model.a + model.b > limits.add[rank]) {
    level = model.a + model.b <= 20 ? 1 : model.a + model.b <= 35 ? 3 : 4;
  }
  const start = (level * 3 + model.blank) * variants;
  const avoid = previous === undefined ? [model] : [model, ...transferFacts(op, previous)];
  // Prefer an entirely new set of answers on retries, even on the smallest table.
  for (const excluded of [avoid, [model]]) {
    for (let i = 0; i < variants; i++) {
      const seed = start + (Math.floor(random * variants) + i) % variants;
      const pair = transferFacts(op, seed);
      if (pair.every(f => excluded.every(old => !repeated(op, f, old)))) return seed;
    }
  }
  throw new Error("No fresh math pair for this model");
}
