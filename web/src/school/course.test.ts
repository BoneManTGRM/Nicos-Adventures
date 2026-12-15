import { describe, expect, it, vi } from "vitest";
import { collectionSize, pictures, readCollection, saveCollection, symbolRound, totalStickers } from "../labs/elementQuest";
import { lessons } from "../labs/lessons";
import { elements } from "../labs/periodicData";
import { workshops } from "../labs/workshops";
import { bank } from "./bank";
import { lessonCount, lessonParam, lessonTitle, modules, questionsFor, stepsFor, titlesFor } from "./course";
import { paperItems, question, score, validPlan, type Picked, type Plan } from "./model";
import { blackholeWhy } from "./modules/blackhole";

const labs = workshops.map(({ id }) => id);
const plans = labs.flatMap(lab => Array.from({ length: lessonCount(lab) }, (_, i) => ({ lab, lesson: i + 1 })));
const base: Plan = { lab: "periodic", es: false, count: 5, level: 1, seed: 4101 };

describe("School course", () => {
  it("publishes seven numbered lessons per lab in both languages", () => {
    expect(Object.keys(modules).sort()).toEqual([...labs].sort());
    expect(plans).toHaveLength(217);
    for (const lab of labs) {
      expect(lessonCount(lab), lab).toBe(7);
      for (const es of [false, true]) {
        const titles = titlesFor(lab, es);
        expect(new Set(titles).size, lab).toBe(7);
        titles.forEach((title, i) => {
          const ref = { lab, lesson: i + 1 };
          expect(title, lab).toMatch(/^[^~|]+$/);
          expect(lessonTitle(ref, es)).toBe(title);
          expect(validPlan({ ...base, ...ref, es })).toBe(true);
          expect(lessonParam(ref)).toBe(i === 0 ? "" : "&lesson=" + (i + 1));
        });
      }
    }
  });

  it("preserves original questions, worksheets and links for plans without a lesson", () => {
    for (const lab of labs) for (const es of [false, true]) {
      const legacy = { ...base, lab, es };
      const first = { ...legacy, lesson: 1 };
      expect(validPlan(legacy)).toBe(true);
      expect(lessonParam(legacy)).toBe("");
      expect(lessonTitle(legacy, es)).toBe(lessonTitle(first, es));
      expect(stepsFor(legacy, es)).toEqual(lessons[lab][+es]);
      expect(questionsFor(legacy)).toEqual(bank[lab]);
      expect(paperItems(legacy)).toEqual(paperItems(first));
    }
  });

  it("rejects out-of-range or malformed lesson numbers before they can fall back to lesson one", () => {
    for (const lab of labs) {
      for (const lesson of [-1, 0, lessonCount(lab) + 1, 1.5, NaN, Infinity, "2", null, false, [2]]) {
        expect(validPlan({ ...base, lab, lesson } as Plan), lab + " " + String(lesson)).toBe(false);
      }
    }
    for (const lab of ["constructor", "__proto__", "missing"]) {
      expect(validPlan({ ...base, lesson: 2, lab } as Plan)).toBe(false);
    }
  });

  it("resolves the selected title, five worksheet steps and five distinct bilingual questions", () => {
    for (const ref of plans) {
      const { lab, lesson } = ref;
      const unit = modules[lab][lesson - 2];
      const label = lab + " #" + lesson;
      const rows = unit?.questions ?? bank[lab];
      expect(questionsFor(ref), label).toEqual(rows);
      expect(rows, label).toHaveLength(5);
      if (unit) {
        for (const field of [unit.title, ...unit.steps]) {
          expect(field, label).toMatch(/^[^~|]+~[^~|]+$/);
        }
      }
      for (const es of [false, true]) {
        const steps = stepsFor(ref, es);
        expect(steps, label).toHaveLength(5);
        expect(steps, label).toEqual(unit ? unit.steps.map(s => s.split("~")[+es]) : lessons[lab][+es]);
        if (unit) expect(lessonTitle(ref, es), label).toBe(unit.title.split("~")[+es]);
        const prompts = rows.map(row => {
          const parts = row.split("|");
          expect(parts, label).toHaveLength(4);
          expect(parts[0].split("~"), row).toHaveLength(2);
          const [prompt, ...options] = parts.map(field => {
            const pair = field.split("~");
            expect(pair.length <= 2 && pair.every(s => s.trim().length > 0), row).toBe(true);
            return pair[+es] ?? pair[0]; // Shared numbers, symbols and words need no translation.
          });
          expect(new Set(options).size, row).toBe(3);
          return prompt;
        });
        expect(new Set(prompts).size, label).toBe(5);
      }
    }
  });

  it("gives each black hole answer a bilingual explanation keyed by its original question ID", () => {
    const seen = new Set<string>();
    for (const es of [false, true]) for (const lesson of [undefined, 2, 3, 4, 5]) {
      const plan: Plan = { ...base, lab: "blackhole", lesson, es, level: 2 };
      const answers: Picked[] = [];
      for (let turn = 0; turn < plan.count; turn++) {
        const q = score(plan, answers).next!;
        answers.push({ choice: turn % 2 ? q.correct : (q.correct + 1) % 3, hint: false });
        const item = score(plan, answers).items[turn];
        const why = blackholeWhy(lesson, item.id, es);
        expect(why, item.prompt).toMatch(/^[^~|]+[.!?]$/);
        if (lesson === undefined) expect(why).toBe(blackholeWhy(1, item.id, es));
        if (lesson === 5 && item.id === 2) expect(why).toContain(es ? "3 segundos" : "3 seconds");
        seen.add(why);
      }
    }
    expect(seen.size).toBe(50);
  });

  it("keeps the printed and adaptive answer keys aligned for every lesson", () => {
    for (const ref of plans) for (const es of [false, true]) {
      const plan = { ...base, ...ref, es, seed: ref.lesson * 983 };
      const label = lessonTitle(ref, es);
      const sheet = paperItems(plan);
      const rows = questionsFor(ref);
      expect(sheet.map(q => q.id), label).toEqual([0, 1, 2, 3, 4]);
      for (const q of sheet) {
        const [prompt, correct, ...wrong] = rows[q.id].split("|").map(field => {
          const [english, spanish = english] = field.split("~");
          return es ? spanish : english;
        });
        expect(q.prompt, label).toBe(prompt);
        expect(q.options[q.correct], label).toBe(correct);
        expect([...q.options].sort(), label).toEqual([correct, ...wrong].sort());
        expect(question({ ...plan, es: !es }, q.id).correct, label).toBe(q.correct);
      }
      const printed = sheet.map(q => ({ choice: q.correct, hint: false }));
      expect(score(plan, printed, true).right, label).toBe(5);
      // An initial miss sends the interactive quiz down a different path.
      // Read each subsequent answer from the printed key by ID, never by turn.
      const answers: Picked[] = [];
      for (let turn = 0; turn < plan.count; turn++) {
        const next = score(plan, answers).next!;
        const key = sheet[next.id];
        expect(next, label).toEqual(key);
        answers.push({ choice: turn === 0 ? (key.correct + 1) % 3 : key.correct, hint: false });
      }
      const graded = score(plan, answers);
      expect(graded.items.map(q => q.id).sort(), label).toEqual([0, 1, 2, 3, 4]);
      expect(graded, label).toMatchObject({ done: true, right: 4 });
      for (const level of [0, 1, 2]) {
        const short = { ...plan, count: 3, level };
        expect(paperItems(short), label).toEqual(sheet.slice(level, level + 3));
        expect(score(short, printed.slice(level, level + 3), true).right, label).toBe(3);
      }
    }
  });
});

describe("Periodic table sticker rounds", () => {
  function checkChoices({ n, options }: { n: number; options: readonly number[] }) {
    expect(options).toHaveLength(3);
    expect(options).toContain(n);
    expect(options.map(i => elements[i - 1]?.number)).toEqual(options);
    for (const language of [0, 1]) {
      expect(new Set(options.map(i => elements[i - 1].name[language])).size).toBe(3);
    }
  }

  it("visits each of the 118 symbols exactly once per cycle with three valid choices", () => {
    const rounds = elements.map((_, i) => symbolRound(i));
    expect(rounds).toHaveLength(118);
    rounds.forEach(checkChoices);
    expect(rounds.map(r => r.n).sort((a, b) => a - b)).toEqual(elements.map(e => e.number));
    expect(new Set(rounds.map(r => r.options.indexOf(r.n))).size).toBe(3);
    expect(symbolRound(rounds.length).n).toBe(rounds[0].n);
  });

  it("matches the nine picture tiles in artwork order to distinct bilingual clues and answers", () => {
    expect(pictures.map(p => elements[p.n - 1].symbol)).toEqual(["He", "C", "Fe", "Si", "Ne", "Cu", "O", "Au", "H"]);
    pictures.forEach(checkChoices);
    for (const language of [0, 1]) {
      expect(new Set(pictures.map(p => p.clue[language])).size).toBe(pictures.length);
      for (const { clue, hint } of pictures) {
        expect(clue[language].trim()).not.toBe("");
        expect(hint[language].trim()).not.toBe("");
      }
    }
  });

  it("counts a full album once even with duplicate or out-of-range saved stickers", () => {
    const ids = (count: number) => Array.from({ length: count }, (_, i) => i + 1);
    const full = { pictures: ids(pictures.length), atoms: ids(20), symbols: ids(elements.length) };
    expect(totalStickers).toBe(147);
    expect(collectionSize(full)).toBe(totalStickers);
    const store = new Map<string, string>();
    vi.stubGlobal("localStorage", { setItem: store.set.bind(store), getItem: store.get.bind(store) });
    try {
      expect(collectionSize(readCollection())).toBe(0);
      expect(saveCollection({
        pictures: [...full.pictures, 1, 0, 10],
        atoms: [...full.atoms, 20, 21, 1.5],
        symbols: [...full.symbols, 118, 119, -1],
      })).toBe(true);
      expect(readCollection()).toEqual(full);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
