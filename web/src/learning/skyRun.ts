import { vocabulary, worldWords, type Journal } from './rescueQuest';

export const flightLength = 12;
export type Gate = { word: number; lanes: number[] };
export type Flight = {
  gates: Gate[];
  at: number;
  score: number;
  chain: number;
  hits: number;
  fast: boolean;
  missed: number[];
};
function shuffled(list: number[], random: () => number) {
  const copy = list.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const n = Math.floor(random() * (i + 1));
    [copy[i], copy[n]] = [copy[n], copy[i]];
  }
  return copy;
}
function gate(word: number, random: () => number): Gate {
  const options = shuffled(
    worldWords(Math.floor(word / 6)).filter((id) => id !== word),
    random,
  );
  return { word, lanes: shuffled([word, ...options.slice(0, 2)], random) };
}
export function takeOff(book: Journal, fast: boolean, random = Math.random): Flight {
  // Start with recent misses and discoveries, then bring in a few new words.
  const priority = shuffled(book.review.slice(0, 8), random);
  const known = shuffled([...new Set([...book.found, ...worldWords(book.world)])], random);
  const all = shuffled(
    vocabulary.map((_, id) => id),
    random,
  );
  const deck = [...new Set([...priority, ...known, ...all])].slice(0, flightLength);
  return { gates: deck.map((id) => gate(id, random)), at: 0, score: 0, chain: 0, hits: 0, fast, missed: [] };
}
export function crossGate(f: Flight, lane: number, random = Math.random): Flight {
  const current = f.gates[f.at];
  if (!current) return f;
  const correct = current.lanes[lane] === current.word;
  const chain = correct ? f.chain + 1 : 0;
  const score = f.score + 100 * Math.min(3, chain);
  const gates = f.gates.slice();
  let missed = f.missed.filter((id) => id !== current.word);
  if (!correct) {
    missed = [...missed, current.word];
    // A second try after two other words, with the pictures reshuffled.
    if (f.at + 3 < flightLength) gates[f.at + 3] = gate(current.word, random);
  }
  return { ...f, gates, at: f.at + 1, score, chain, hits: f.hits + Number(correct), missed };
}
