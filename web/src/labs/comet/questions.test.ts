import { describe, expect, it } from "vitest";
import { makeQuestion, topics } from "./questions";

// Read only what the player sees. Keep the arithmetic independent of the generator.
function solve(prompt: string) {
  const [a, b, c, d] = prompt.match(/\d+/g)!.map(Number);
  if (/after|después del/.test(prompt)) return a + 1;
  if (/before|antes del/.test(prompt)) return a - 1;
  if (prompt.includes(",")) {
    const terms = prompt.split(", ");
    const hole = terms.indexOf("?");
    if (hole === 3) return b-a === c-b ? c+(c-b) : c*(c/b);
    return (Number(terms[hole - 1]) + Number(terms[hole + 1])) / 2;
  }
  if (/tens|decenas/.test(prompt)) return a * 10 + b;
  if (/hundreds|centenas/.test(prompt)) return Math.floor(a / 100);
  if (/ships|naves/.test(prompt)) return a - b;
  if (/Price|Cuesta/.test(prompt)) return b - a;
  if (/stars|estrellas/.test(prompt)) return a + b;
  if (prompt.includes("→")) return 60*(c-a) + d-b;
  if (prompt.includes("/")) return a*c/b;
  if (prompt.startsWith("(")) return prompt.includes("−") ? a*b-c : (a+b)*c;
  if (/× \?|\? ×/.test(prompt)) return b / a;
  if (/groups|grupos|×|seats|asientos|coins|monedas/.test(prompt)) return a * b;
  if (prompt.includes("÷")) return a / b;
  if (prompt.includes("+ ?")) return b - a;
  if (prompt.includes("−")) return a - b;
  if (prompt.includes("+")) return a + b + (c ?? 0);
  throw new Error("Unknown problem " + prompt);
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

  it("gives every level a single correct option and concise bilingual help", () => {
    expect(topics).toHaveLength(24);
    let seed = 42;
    const next = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (let level = 1; level <= topics.length; level++) {
      const positions = new Set<number>();
      for (let index = 0; index < 48; index++) {
        const random = index < 3 ? () => 0 : index < 6 ? () => 0.999999 : next;
        const { prompt, choices, answer, hint, explanation } = makeQuestion(level, index, random);
        for (const lang of ["en","es"] as const) {
          expect(solve(prompt[lang]), prompt[lang]).toBe(answer);
          expect(prompt[lang].length).toBeLessThanOrEqual(50);
          expect(hint[lang].length).toBeGreaterThan(10);
          expect(hint[lang].length).toBeLessThan(75);
          expect(hint[lang]).not.toContain("=");
          expect(explanation[lang].length).toBeLessThan(75);
          expect(explanation[lang].match(/\d+/g)).toContain(String(answer));
        }
        expect(choices).toHaveLength(4);
        expect(new Set(choices).size).toBe(4);
        expect(choices).toContain(answer);
        expect(choices.every(n => Number.isInteger(n) && n >= 0)).toBe(true);
        expect(hint.en).not.toBe(hint.es);
        for (const text of [prompt, hint, explanation]) {
          expect(text.es.match(/\d+/g)).toEqual(text.en.match(/\d+/g));
        }
        positions.add(choices.indexOf(answer));
      }
      expect(positions.size).toBe(4);
    }
  });

  it("covers an hour boundary and exact parts of a collection", () => {
    const clock = makeQuestion(20, 0, () => 0.999999);
    expect(clock).toMatchObject({ prompt:{ en:"10:55 → 11:50. How many minutes?" }, answer:55 });
    expect(clock.choices.every(n => n < 60 && n % 5 === 0)).toBe(true);
    expect(makeQuestion(19, 2, () => 0)).toMatchObject({ prompt:{es:"¿Cuánto es 3/4 de 8?"}, answer:6 });
  });

  it("cycles through three families for the final three crystals", () => {
    const prompts = [0, 1, 2].map(i=>makeQuestion(24, i, () => 0).prompt.en);
    expect(prompts).toEqual(["18 + 11 = ?", "12 ships land. 2 leave. How many stay?", "2 × ? = 4"]);
  });
});
