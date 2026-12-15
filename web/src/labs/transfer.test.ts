import {describe, expect, it} from "vitest";
import {begin, normalizeDailyMissions, operations, skillKey, validFact, type Fact} from "./dailyMissions";
import {exampleFor, missing, transferFacts, transferSeed} from "./transfer";

describe("Volcán Cup independent practice", () => {
  it("makes two distinct, exact facts from every supported backup seed", () => {
    for (const op of operations) {
      for (let seed = 0; seed < 10000; seed++) {
        const [x,y] = transferFacts(op, seed);
        if (!validFact(op,x) || !validFact(op,y) || x.blank !== y.blank || missing(op,x) === missing(op,y)
          || ((op === "add" || op === "mul") && x.a === y.b && x.b === y.a)) {
          throw new Error(op + " bad pair at seed " + seed);
        }
      }
    }
  });

  it("keeps the missing position and avoids every model answer including mixed-deck addition", () => {
    let checked = 0;
    for (const op of operations) {
      for (let a = 1; a <= 144; a++) for (let b = 1; b <= 50; b++) for (const blank of [0,1,2] as const) {
        const model = {a,b,blank};
        if (!validFact(op, model)) continue;
        const rank = checked % 3;
        const seed = transferSeed(op, model, rank, (checked%600)/600);
        const pair = transferFacts(op, seed);
        if (seed > 9999 || pair.some(f => f.blank !== blank || missing(op,f) === missing(op,model))) {
          throw new Error("Unexpected transfer from " + JSON.stringify({op,model,seed}));
        }
        checked++;
      }
    }
    expect(checked).toBe(8214);
  });

  it("resumes after a profile round trip and gives new answers on retry", () => {
    for (const op of operations) for (const blank of [0,1,2] as const) {
      const key = skillKey(op);
      const model: Fact = {...exampleFor(op),blank};
      const seed = transferSeed(op, model, 0, .39);
      const pair = transferFacts(op,seed);
      const p = begin(undefined, 21000, seed);
      p.run!.choices.push(missing(op,pair[0]));
      const resumed = normalizeDailyMissions({checks:{[key]:p}})?.checks?.[key]?.run;
      expect(resumed).toEqual(p.run);
      expect(transferFacts(op,resumed!.seed)).toEqual(pair);
      const retry = transferFacts(op, transferSeed(op, model, 0, .39, seed));
      expect(new Set([model,...pair,...retry].map(f=>missing(op,f))).size).toBe(5);
    }
  });

  it("uses small numbers for beginners and allows the higher tables for experienced players", () => {
    const beginner = Array.from({length:100}, (_,i) => i/100);
    for (const op of operations) {
      const model = exampleFor(op);
      const facts = (rank: number) => beginner.flatMap(random =>
        transferFacts(op, transferSeed(op,model,rank,random)));
      const size = ({a,b}:Fact) => op === "add" ? a+b : op === "sub" ? a : Math.max(op === "div" ? a/b : a, b);
      const limit = {add:10,sub:20,mul:5,div:5}[op];
      expect(Math.max(...facts(0).map(size))).toBeLessThanOrEqual(limit);
      expect(Math.max(...facts(2).map(size))).toBeGreaterThan(limit);
    }
  });
});
