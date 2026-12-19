import { it, expect } from "vitest";
import { gate, readScores, stars, length } from "./skyTrail";
it("all 12 rides have one reachable correct lane on every replay", () => {
  for (let seed = 0; seed < 20; seed++)
    for (let realm = 0; realm < 4; realm++)
      for (let mode = 0; mode < 3; mode++)
        for (let beat = 0; beat < length; beat++) {
          const g = gate(realm, mode, beat, seed);
          expect(g.choices[g.lane]).toBe(g.target);
          expect(g.choices.filter((n) => n === g.target)).toHaveLength(1);
          if (mode === 1)
            expect(+g.prompt[g.prompt.length - Number(g.hint)]).toBe(g.target);
          if (mode === 2) {
            const [a, op, b] = g.prompt.split(" ");
            expect(op === "+" ? +a + +b : op === "−" ? +a - +b : +a * +b).toBe(
              g.target,
            );
          }
        }
});
it("keeps earned stars within a fixed album", () => {
  expect(readScores("bad")).toEqual(Array(12).fill(0));
  expect(readScores("[1,2,3,-1,99,null]").slice(0, 6)).toEqual([
    1, 2, 3, 0, 0, 0,
  ]);
  expect([0, 1, 2, 3, 8].map(stars)).toEqual([3, 2, 2, 1, 1]);
});
