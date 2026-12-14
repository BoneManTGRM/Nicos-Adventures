import { expect, it } from "vitest";
import { workshops } from "../labs/workshops";
import { bank } from "./bank";
import { local, paperItems, question, score, validPlan, type Picked, type Plan } from "./model";

const base: Plan = { lab: "globe", level: 1, count: 3, seed: 73, es: false };

it("has a five-question bank for every published workshop", () => {
  expect(workshops.length).toBeGreaterThanOrEqual(31);
  expect(Object.keys(bank).sort()).toEqual(workshops.map(w => w.id).sort());
  for (const { id: lab } of workshops) {
    const rows = bank[lab];
    expect(rows, lab).toHaveLength(5);
    for (const es of [false, true]) {
      const prompts = new Set<string>();
      rows.forEach((row, id) => {
        const columns = row.split("|");
        expect(columns, lab + " " + id).toHaveLength(4);
        expect(columns[0].split("~")).toHaveLength(2);
        for (const column of columns) {
          const parts = column.split("~");
          expect(parts.length).toBeLessThanOrEqual(2);
          expect(parts.every(part => part.trim().length > 0), row).toBe(true);
        }
        const expected = columns.slice(1).map(value => local(value, es));
        expect(new Set(expected).size, row).toBe(3);
        for (const seed of [0, 7, 91, 9999]) {
          const plan = { ...base, lab, seed, es };
          const q = question(plan, id);
          prompts.add(q.prompt);
          expect(q.prompt).toBe(columns[0].split("~")[+es]);
          expect(q.options[q.correct], row).toBe(expected[0]);
          expect([...q.options].sort()).toEqual([...expected].sort());
          expect(question({ ...plan, es: !es }, id).correct).toBe(q.correct);
        }
      });
      expect(prompts.size, lab).toBe(5);
    }
  }
});

it("keeps shared words and numbers and distributes correct answers across A, B and C", () => {
  expect(local("Tokyo~Tokio", true)).toBe("Tokio");
  expect(local("Tokyo~Tokio", false)).toBe("Tokyo");
  expect(local("42", true)).toBe("42");
  const slots = Array.from({length: 30}, (_, seed) => question({ ...base, seed }, 0).correct);
  expect(new Set(slots)).toEqual(new Set([0, 1, 2]));
});

it("accepts only published lab IDs and supported language, length, level and seed values", () => {
  for (const {id: lab} of workshops) {
    expect(validPlan({ ...base, lab, level: 0, seed: 0 })).toBe(true);
    expect(validPlan({ ...base, lab, level: 2, count: 5, seed: 9999, es: true })).toBe(true);
  }
  for (const change of [
    {lab: "bogus"}, {lab: "constructor"}, {lab: "__proto__"}, {lab: ["globe"]},
    {es: "false"}, {es: 1}, {count: 4}, {count: "3"}, {level: -1}, {level: 1.5},
    {level: 3}, {seed: -1}, {seed: 10000}, {seed: 2.2}, {seed: NaN}, {seed: "7"},
  ]) expect(validPlan({ ...base, ...change } as Plan)).toBe(false);
});

// A student follows the next question the model gives them, without assuming
// a particular shuffle. "+" is independent, "?" is correct with help, "-" is a miss.
function attempt(plan: Plan, outcomes: string) {
  const answers: Picked[] = [];
  for (const outcome of outcomes) {
    const next = score(plan, answers).next!;
    const choice = outcome === "-" ? (next.correct + 1) % 3 : next.correct;
    answers.push({ choice, hint: outcome === "?" });
  }
  return score(plan, answers);
}

it("moves toward harder items on independent success and easier ones after a hint or miss", () => {
  expect(score(base, [])).toMatchObject({ next: {id: 1}, done: false, right: 0, hints: 0 });
  expect(attempt(base, "+")).toMatchObject({ next: {id: 2}, right: 1, hints: 0, level: 1 });
  expect(attempt(base, "?")).toMatchObject({ next: {id: 0}, right: 1, hints: 1, level: 1 });
  expect(attempt(base, "-")).toMatchObject({ next: {id: 0}, right: 0, hints: 0, level: 1 });
  expect(attempt(base, "--").next?.id).toBe(2);
});

it("never repeats a question across all five-answer paths from each starting level", () => {
  for (const level of [0, 1, 2]) {
    for (let path = 0; path < 32; path++) {
      const outcomes = Array.from({length: 5}, (_, i) => path & (1 << i) ? "+" : "-").join("");
      const result = attempt({ ...base, count: 5, level }, outcomes);
      expect(result.items.map(q => q.id).sort()).toEqual([0, 1, 2, 3, 4]);
      expect(result.done).toBe(true);
      expect(result.next).toBeNull();
    }
  }
});

it("only promotes an unassisted perfect score and lowers the level below two thirds", () => {
  for (const [outcomes, level] of [
    ["+++", 2], ["++?", 1], ["++-", 1], ["+--", 0], ["---", 0],
    ["+++++", 2], ["?++++", 1], ["++++-", 1], ["+++--", 0],
  ] as const) {
    const result = attempt({ ...base, count: outcomes.length }, outcomes);
    expect(result.level, outcomes).toBe(level);
    expect(result.right).toBe(outcomes.replaceAll("-", "").length);
    expect(result.hints).toBe(outcomes.includes("?") ? 1 : 0);
  }
  expect(attempt({ ...base, level: 0 }, "---").level).toBe(0);
  expect(attempt({ ...base, level: 2 }, "+++").level).toBe(2);
});

it("grades the printed order even when an early miss would change the online path", () => {
  for (const level of [0, 1, 2]) for (const count of [3, 5]) for (const es of [false, true]) {
    const plan = { ...base, level, count, es };
    const sheet = paperItems(plan);
    const ids = count === 3 ? [level, level + 1, level + 2] : [0, 1, 2, 3, 4];
    expect(sheet.map(q => q.id)).toEqual(ids);
    const answers = sheet.map((q, index) => ({
      choice: index === 0 ? (q.correct + 1) % 3 : q.correct, hint: false,
    }));
    const graded = score(plan, answers, true);
    expect(graded.items.map(q => q.id)).toEqual(ids);
    expect(graded.items[0].passed).toBe(false);
    expect(graded).toMatchObject({ right: count - 1, done: true, hints: 0, next: null });
  }
});
