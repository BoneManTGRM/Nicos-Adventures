import { describe, expect, it } from "vitest";
import { arrayTasks, buildTasks, changeAmount, compare, comparisons, digits, matches, pizza, regroup, toggleSlice, units } from "./schoolMath";

describe("Fraction strips and pizza slices", () => {
  it("counts a tapped slice only once and fills holes before adding new slices", () => {
    const a = pizza(3, 4);
    const b = toggleSlice(a, 1);
    expect(b.filled).toEqual([0,2]);
    expect(compare(b, pizza(1, 2))).toBe("=");
    expect(changeAmount(b, 1).filled).toEqual([0, 2, 1]);
    expect(changeAmount(changeAmount(b, 1), -1)).toEqual(b);
    expect(a.filled).toEqual([0, 1, 2]);
  });
  it("presents solvable matches and a mix of comparisons", () => {
    for (const [n, d, pieces] of matches) {
      const possible = Array.from({length: pieces + 1}, (_, i) => i)
        .filter(i => compare(pizza(n, d), pizza(i, pieces)) === "=");
      expect(possible).toEqual([n * pieces / d]);
    }
    expect(new Set(comparisons.map(([a,b,c,d]) => compare(pizza(a,b), pizza(c,d))))).toEqual(new Set(["<",">","="]));
  });
});

describe("Place value and equal rows", () => {
  it("rebuilds every number and names regroupings in both directions", () => {
    for (let n = 0; n < 1000; n++) {
      expect(digits(n).reduce((sum, d, i) => sum + d * units[i], 0)).toBe(n);
    }
    expect(regroup(98,1)).toBe(0);
    expect(regroup(99,1)).toBe(100);
    expect(regroup(100,-10)).toBe(100);
    expect(regroup(10,-1)).toBe(10);
  });
  it("only asks for reachable targets", () => {
    expect(buildTasks.every(n => n > 0 && n <= 999)).toBe(true);
    expect(arrayTasks.flat().every(n => n >= 1 && n <= 12)).toBe(true);
  });
});
