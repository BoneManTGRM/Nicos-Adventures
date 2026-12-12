import type { Language } from '../types';
import words from './rescueWords';

export const vocabulary = words;
export const worldCount = 8;
export const locks = 10;
export type Trail = {
  step: number;
  round: number;
  clean: number;
  chain: number;
  best: number;
  hint: boolean;
  score: number;
  record: number;
  // Freeze the priority words for a remix so a mid-round save cannot change the deck.
  priority?: number[];
  helped?: number[];
};
export type Journal = {
  world: number;
  trails: Trail[];
  found: number[];
  sprint: number;
  review: number[];
  flights: [number, number];
  pilot: number;
};
export type QuestSave = Record<Language, Journal>;
const integer = (value: unknown, max: number) =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0 ? Math.min(max, value) : 0;
function wordList(raw: unknown) {
  return Array.isArray(raw)
    ? [...new Set<number>(raw.filter((n) => Number.isInteger(n) && n >= 0 && n < words.length))]
    : [];
}
function trail(world: number, input?: Partial<Trail>): Trail {
  const step = integer(input?.step, locks),
    clean = integer(input?.clean, step);
  return {
    step,
    round: integer(input?.round, 99999),
    clean,
    chain: integer(input?.chain, clean),
    hint: !!(input?.hint === true && step < locks),
    best: integer(input?.best, 3),
    score: integer(input?.score, 5000),
    record: integer(input?.record, 5000),
    priority: wordList(input?.priority)
      .filter((n) => Math.floor(n / 6) === world)
      .slice(0, 2),
    helped: wordList(input?.helped).filter((n) => Math.floor(n / 6) === world),
  };
}
function journal(raw?: Partial<Journal>): Journal {
  const trails = Array.from({ length: worldCount }, (_, i) => trail(i, raw?.trails?.[i]));
  const pilot = integer(raw?.pilot, worldCount);
  return {
    pilot: pilot && trails[pilot - 1].best ? pilot : 0,
    flights: [integer(raw?.flights?.[0], 10000), integer(raw?.flights?.[1], 10000)],
    review: wordList(raw?.review),
    world: integer(raw?.world, worldCount - 1),
    sprint: integer(raw?.sprint, 100000),
    found: wordList(raw?.found),
    trails,
  };
}
export function restoreQuest(raw?: unknown): QuestSave {
  const saves = raw as Partial<QuestSave> | null;
  return { en: journal(saves?.en), 'es-MX': journal(saves?.['es-MX']) };
}

// Reopening a lock restores the same puzzle. A replay deals a different route.
function shuffle<T>(items: T[], seed: number) {
  const result = [...items];
  let state = (seed + 1) % 2147483647;
  for (let i = result.length - 1; i > 0; i--) {
    state = (state * 48271) % 2147483647;
    const j = state % (i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
export function worldWords(world: number) {
  return Array.from({ length: 6 }, (_, i) => world * 6 + i);
}
type Kind = 'pairs' | 'picture' | 'name' | 'spell' | 'order';
export type Puzzle = {
  kind: Kind;
  answers: number[];
  options: number[];
  letters: string[];
  solution: string;
};
export function deal(
  world: number,
  t: Trail,
  target: Language,
  sprint?: { seed: number; index: number },
): Puzzle {
  const seed = sprint ? sprint.seed + Math.floor(sprint.index / words.length) : world * 311 + t.round * 817;
  const step = sprint ? sprint.index % words.length : t.step;
  const mix = seed * 73 + step * 569;
  const all = sprint ? words.map((_, i) => i) : worldWords(world);
  const deck = seed === 0 && !sprint ? all : shuffle(all, seed);
  // The two spelling locks revisit the words at deck positions 1 and 2.
  if (!sprint)
    t.priority?.forEach((id, i) => {
      const from = deck.indexOf(id);
      if (from >= 0) [deck[from], deck[i + 1]] = [deck[i + 1], id];
    });
  const sequence: Kind[] = [
    'picture',
    'picture',
    'name',
    'picture',
    'name',
    'picture',
    'pairs',
    'spell',
    'spell',
    'order',
  ];
  const kind = sprint ? (step % 3 === 2 ? 'name' : 'picture') : sequence[step];
  const answer = deck[step % deck.length];
  const others = shuffle(
    all.filter((n) => n !== answer),
    mix + 43,
  );
  const answers = kind === 'order' || kind === 'pairs' ? [answer, ...others.slice(0, 2)] : [answer];
  const solution = words[answer][target];
  const letters = shuffle([...solution], mix + 781);
  if (letters.join('') === solution) letters.push(letters.shift()!);
  const options = shuffle([answer, ...others.slice(0, 3)], mix + 91);
  if (answers.length > 1 && options.filter((n) => answers.includes(n)).join() === answers.join())
    options.reverse();
  return { kind, answers, options, solution, letters };
}
export const points = (assisted: boolean, chain: number) => (assisted ? 50 : 100 * Math.min(3, chain + 1));
export const medals = (clean: number) => (clean === locks ? 3 : clean >= 7 ? 2 : 1);
export type QuestAction =
  | { type: 'travel'; world: number }
  | { type: 'restart' }
  | { type: 'hint'; words?: number[] }
  | { type: 'pilot'; pilot: number }
  | { type: 'gate'; word: number; correct: boolean }
  | { type: 'land'; fast: boolean; score: number }
  | { type: 'clear'; answers: number[] }
  | { type: 'sprint'; score: number };
function reviewAfter(ids: number[], word: number, needsHelp: boolean) {
  const others = ids.filter((id) => id !== word);
  return needsHelp ? [word, ...others] : others;
}
export function advance(book: Journal, action: QuestAction): Journal {
  if (action.type === 'pilot')
    return action.pilot === 0 || book.trails[action.pilot - 1]?.best
      ? { ...book, pilot: action.pilot }
      : book;
  if (action.type === 'gate') {
    if (!Number.isInteger(action.word) || !words[action.word]) return book;
    return { ...book, review: reviewAfter(book.review, action.word, !action.correct) };
  }
  if (action.type === 'land') {
    const flights: [number, number] = [...book.flights],
      i = Number(action.fast);
    flights[i] = Math.max(flights[i], integer(action.score, 10000));
    return { ...book, flights };
  }
  if (action.type === 'travel') return { ...book, world: integer(action.world, worldCount - 1) };
  if (action.type === 'sprint')
    return { ...book, sprint: Math.max(book.sprint, integer(action.score, 100000)) };
  const world = book.world,
    t = book.trails[world];
  const trails = book.trails.slice();
  if (action.type === 'restart') {
    if (t.step !== locks) return book;
    trails[world] = {
      ...trail(world),
      priority: book.review.filter((n) => Math.floor(n / 6) === world).slice(0, 2),
      round: (t.round + 1) % 100000,
      best: t.best,
      record: t.record,
    };
    return { ...book, trails };
  }
  if (t.step >= locks) return book;
  if (action.type === 'hint') {
    const ids = deal(world, t, 'en').answers;
    const guided = action.words?.filter((id) => ids.includes(id)) ?? ids;
    trails[world] = { ...t, hint: true, chain: 0, helped: [...new Set([...(t.helped ?? []), ...guided])] };
    return { ...book, trails, review: guided.reduce((list, id) => reviewAfter(list, id, true), book.review) };
  }
  const expected = deal(world, t, 'en').answers;
  if (expected.join() !== action.answers.join()) return book;
  const clean = t.clean + Number(!t.hint),
    chain = t.hint ? 0 : t.chain + 1;
  const score = t.score + points(t.hint, t.chain);
  const finished = t.step + 1 === locks;
  const stars = medals(clean);
  trails[world] = {
    ...t,
    step: t.step + 1,
    clean,
    chain,
    score,
    hint: false,
    helped: [],
    best: finished ? Math.max(stars, t.best) : t.best,
    record: finished ? Math.max(score, t.record) : t.record,
  };
  const review = expected.reduce(
    (list, word) => reviewAfter(list, word, t.hint && (!t.helped?.length || t.helped.includes(word))),
    book.review,
  );
  return { ...book, trails, review, found: [...new Set([...book.found, ...action.answers])] };
}
