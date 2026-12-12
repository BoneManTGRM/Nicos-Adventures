import { describe, it, expect } from 'vitest';
import { advance, deal, restoreQuest, worldWords } from './rescueQuest';
import { takeOff, crossGate, flightLength, type Flight } from './skyRun';

const correctLane = (f: Flight) => f.gates[f.at].lanes.indexOf(f.gates[f.at].word);
describe('Sky Run', () => {
  it('deals three distinct pictures per word and scores a clean flight once', () => {
    let f = takeOff(restoreQuest().en, true);
    expect(new Set(f.gates.map((g) => g.word)).size).toBe(flightLength);
    for (const { word, lanes } of f.gates) {
      expect(new Set(lanes).size).toBe(3);
      expect(lanes).toContain(word);
      expect(lanes.every((n) => worldWords(Math.floor(word / 6)).includes(n))).toBe(true);
      f = crossGate(f, correctLane(f));
    }
    expect(f).toMatchObject({ at: 12, hits: 12, chain: 12, score: 3300, missed: [] });
    expect(crossGate(f, 0)).toBe(f);
  });
  it('starts with tricky words, breaks a streak on timeout and gives a delayed retry', () => {
    const book = advance(restoreQuest().en, { type: 'gate', word: 33, correct: false });
    let f = takeOff(book, false);
    expect(f.gates[0].word).toBe(33);
    f = crossGate(f, correctLane(f));
    const word = f.gates[1].word;
    f = crossGate(f, -1);
    expect(f).toMatchObject({ score: 100, chain: 0, missed: [word] });
    expect(f.gates[4].word).toBe(word);
    for (let n = 0; n < 3; n++) f = crossGate(f, correctLane(f));
    expect(f).toMatchObject({ score: 700, chain: 3, missed: [] });
  });
  it('saves unlocked pilots and separate records by speed and language', () => {
    const blank = restoreQuest().en;
    expect(advance(blank, { type: 'pilot', pilot: 1 })).toBe(blank);
    let b = restoreQuest({ en: { trails: [{ best: 1 }], review: [1, 1, -1, 48] } }).en;
    b = advance(b, { type: 'pilot', pilot: 1 });
    for (const score of [1200, 800]) b = advance(b, { type: 'land', score, fast: false });
    b = advance(b, { type: 'land', score: 900, fast: true });
    const save = restoreQuest({ en: b });
    expect(save.en).toMatchObject({ pilot: 1, review: [1], flights: [1200, 900] });
    expect(save['es-MX']).toEqual(blank);
    expect(restoreQuest({ en: { pilot: 1 } }).en.pilot).toBe(0);
  });
  it('prioritizes assisted words in the next remix and keeps spelling stable after clean answers', () => {
    let b = restoreQuest({ en: { trails: [{ step: 9 }] } }).en;
    const answers = deal(0, b.trails[0], 'en').answers;
    const guided = answers.slice(1);
    b = advance(b, { type: 'hint', words: guided });
    b = advance(restoreQuest({ en: b }).en, { type: 'clear', answers });
    expect(b.review).toEqual([...guided].reverse());
    b = advance(b, { type: 'restart' });
    const priority = b.review.slice();
    for (let step = 0; step < 9; step++) {
      const puzzle = deal(0, b.trails[0], 'es-MX');
      if (step === 7 || step === 8)
        expect(puzzle).toMatchObject({ kind: 'spell', answers: [priority[step - 7]] });
      b = restoreQuest({ en: advance(b, { type: 'clear', answers: puzzle.answers }) }).en;
      if (step === 2) expect(b.review).toEqual([]);
    }
  });
});
