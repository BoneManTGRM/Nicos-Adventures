import { describe, expect, it } from "vitest";
import { makeQuestion, topics } from "./questions";

function solve(prompt: string) {
  const [a, b] = prompt.match(/\d+/g)!.map(Number);
  if (prompt.includes("after")) return a + 1;
  if (prompt.includes("before")) return a - 1;
  if (prompt.includes(",")) {
    const terms = prompt.split(", ");
    const hole = terms.indexOf("?");
    if (hole === 3) return 2 * Number(terms[2]) - Number(terms[1]);
    return (Number(terms[hole - 1]) + Number(terms[hole + 1])) / 2;
  }
  if (prompt.includes("tens")) return a * 10 + b;
  if (prompt.includes("groups") || prompt.includes("×")) return a * b;
  if (prompt.includes("+ ?")) return b - a;
  if (prompt.includes("−")) return a - b;
  return a + b;
}

describe("Comet math", () => {
  it("lets beginners practice the next number and number patterns", () => {
    expect(makeQuestion(1, 0, () => 0.6)).toMatchObject({
      prompt: { en: "What comes after 30?", es: "¿Qué número va después del 30?" }, answer: 31,
    });
    expect(makeQuestion(1, 1, () => 0.11)).toMatchObject({
      prompt: { en: "5, 6, 7, ?", es: "5, 6, 7, ?" }, answer: 8,
    });
  });

  it("gives every level a single correct option, matching numbers and feedback in both languages", () => {
    expect(topics).toHaveLength(12);
    let seed = 42;
    const next = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const positions = new Set<number>();
    for (let level = 1; level <= topics.length; level++) {
      for (let index = 0; index < 40; index++) {
        const random = index < 2 ? () => 0 : index < 4 ? () => 0.999999 : next;
        const { prompt, choices, answer, explanation } = makeQuestion(level, index, random);
        expect(answer).toBe(solve(prompt.en));
        expect(choices).toHaveLength(4);
        expect(new Set(choices).size).toBe(4);
        expect(choices).toContain(answer);
        expect(choices.every(n => Number.isInteger(n) && n >= 0)).toBe(true);
        expect(prompt.es.match(/\d+/g)).toEqual(prompt.en.match(/\d+/g));
        for (const text of [explanation.en, explanation.es]) {
          expect(text.match(/\d+/g)).toContain(String(answer));
        }
        positions.add(choices.indexOf(answer));
      }
    }
    expect(positions.size).toBe(4);
  });
});
