import {describe, expect, it} from "vitest";
import {flotation, limits, metals, modelSites, molecules, phase, substances} from "./elementExperimentModel";

describe("Periodic table experiments", () => {
  it("matches each molecule to its composition and bond order", () => {
    expect(molecules.map(m => [m.formula, m.sites.join(""), m.bonds])).toEqual([
      ["H₂O", "OHH", 1], ["CO₂", "COO", 2], ["O₂", "OO", 2], ["N₂", "NN", 3],
      ["H₂", "HH", 1], ["NH₃", "NHHH", 1], ["CH₄", "CHHHH", 1],
    ]);
    for (const m of molecules) {
      expect(modelSites(m)).toHaveLength(m.sites.length);
      expect(m.sites.slice(1).every(atom => atom === m.sites[1])).toBe(true);
    }
  });

  it("draws a bent water molecule and a straight carbon dioxide molecule", () => {
    const angle = (index:number) => {
      const [[cx,cy],[x,y],[u,v]] = modelSites(molecules[index]);
      return Math.abs(Math.atan2(y-cy,x-cx) - Math.atan2(v-cy,u-cx)) * 180 / Math.PI;
    };
    expect(angle(0)).toBeCloseTo(104.5);
    expect(angle(1)).toBeCloseTo(180);
  });

  it("lets the slider reach all three states and both transitions for each substance", () => {
    for (const sample of substances) {
      const {min,middle,max} = limits(sample);
      const temps = [min,sample.melt,middle,sample.boil,max];
      expect(temps.map(t => phase(sample,t))).toEqual(["solid","fusion","liquid","boiling","gas"]);
      expect(temps.every(t => (t-min) % sample.step===0)).toBe(true);
    }
    expect(phase(substances[0],200)).toBe("liquid");
    expect(phase(substances[1],-2470)).toBe("liquid");
  });

  it("conserves the amount of metal when a sealed box displaces water", () => {
    for (const {density} of metals) {
      const smallest = Math.ceil(density);
      expect(flotation(density,1).floats).toBe(false);
      expect(flotation(density,smallest-1).floats).toBe(false);
      for (let volume=smallest; volume<=24; volume++){
        const {floats,fraction} = flotation(density,volume);
        expect(floats).toBe(true);
        expect(fraction*volume).toBeCloseTo(density);
      }
    }
    expect(flotation(8.96,9).floats).toBe(true);
    expect(flotation(19.3,19).floats).toBe(false);
  });
});
