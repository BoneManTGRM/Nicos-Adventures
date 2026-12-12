import { describe, it, expect } from 'vitest';
import { advance, restoreQuest, deal, vocabulary, locks, worldWords, worldCount } from './rescueQuest';
import { normalizeProgress, initialProgress } from './engine';
describe('Word Rescue adventure', () => {
  it.each(['en', 'es-MX'] as const)('can earn all 48 words and all 24 stars in %s', (language) => {
    let book = restoreQuest()[language];
    for (let world = 0; world < worldCount; world++) {
      book = advance(book, { type: 'travel', world });
      for (let i = 0; i < locks; i++) {
        const t = book.trails[world],
          q = deal(world, t, language);
        expect(t.step).toBe(i);
        expect(q.options).toHaveLength(4);
        expect(new Set(q.options).size).toBe(4);
        expect(q.answers.every((n) => q.options.includes(n) && worldWords(world).includes(n))).toBe(true);
        expect(q.letters.slice().sort()).toEqual([...q.solution].sort());
        expect(advance(book, { type: 'clear', answers: [-1] })).toBe(book);
        book = advance(book, { type: 'clear', answers: q.answers });
        expect(restoreQuest({ [language]: book })[language]).toEqual(book);
      }
      expect(book.trails[world]).toMatchObject({ score: 2700, record: 2700, step: 10, best: 3, clean: 10 });
    }
    expect(book.found.slice().sort((a, b) => a - b)).toEqual(vocabulary.map((_, i) => i));
    book = advance(book, { type: 'restart' });
    expect(book.trails[7]).toMatchObject({ score: 0, record: 2700, step: 0, best: 3, round: 1 });
    expect(book.found).toHaveLength(48);
  });
  it('keeps a hint across reload, breaks the combo, and preserves the other language', () => {
    const saves = restoreQuest();
    let b = saves.en;
    for (let i = 0; i < 3; i++)
      b = advance(b, { type: 'clear', answers: deal(0, b.trails[0], 'en').answers });
    saves.en = advance(b, { type: 'hint' });
    const restored = normalizeProgress({ ...initialProgress(), rescueQuest: saves }).rescueQuest!;
    expect(restored.en.trails[0]).toMatchObject({ chain: 0, score: 600, hint: true });
    b = advance(restored.en, { type: 'clear', answers: deal(0, restored.en.trails[0], 'en').answers });
    expect(b.trails[0]).toMatchObject({ chain: 0, clean: 3, score: 650, hint: false });
    expect(restored['es-MX']).toEqual(restoreQuest()['es-MX']);
  });
  it('deals all sprint words once per deck and only saves a higher score', () => {
    let b = restoreQuest().en;
    const ids = vocabulary.map((_, index) => deal(0, b.trails[0], 'en', { seed: 95, index }).answers[0]);
    expect(new Set(ids).size).toBe(48);
    b = advance(b, { type: 'sprint', score: 300 });
    b = advance(b, { type: 'sprint', score: 50 });
    expect(b.sprint).toBe(300);
    expect(b.found).toEqual([]);
  });
  it('bounds malformed save data and strips unknown fields', () => {
    const b = restoreQuest({
      en: {
        world: 9999,
        found: [42, 42, 90, {}, -1],
        trails: [{ step: -3, best: 99, score: Infinity }],
        invalid: true,
      },
    }).en;
    expect(b.found).toEqual([42]);
    expect(b.world).toBe(7);
    expect(b.trails).toHaveLength(8);
    expect(b.trails[0]).toMatchObject({ step: 0, score: 0, best: 3 });
    expect(b).not.toHaveProperty('invalid');
  });
});
