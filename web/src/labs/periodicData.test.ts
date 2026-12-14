import {expect,test} from "vitest";
import {elements,familyKeys,findElements} from "./periodicData";

test("118 unique symbols sit in unique positions and have bilingual notes",()=>{
  expect(elements).toHaveLength(118);
  expect(new Set(elements.map(e=>e.symbol)).size).toBe(118);
  expect(new Set(elements.map(e=>e.row+":"+e.column)).size).toBe(118);
  elements.forEach((e,i)=>{
    expect(e.number).toBe(i+1);
    expect(e.symbol).toMatch(/^[A-Z][a-z]?$/);
    expect(e.column).toBeGreaterThanOrEqual(1);
    expect(e.column).toBeLessThanOrEqual(18);
    expect(familyKeys).toContain(e.family);
    for(const lang of [0,1]){
      expect(findElements(e.name[lang])[0]).toBe(e);
      expect(e.fact[lang].length).toBeGreaterThan(15);
    }
    expect(findElements(e.symbol)[0]).toBe(e);
  });
  expect(elements[1].group).toBe(18);
  expect(elements[71].group).toBe(4);
  expect(elements[103].group).toBe(4);
  expect(elements[117].group).toBe(18);
  expect([1,2,3,4,5,6,7].map(p=>elements.filter(e=>e.period===p).length)).toEqual([2,8,8,18,18,32,32]);
});

test("neutral electron counts and shell capacities hold, including exceptions",()=>{
  elements.forEach(e=>{
    expect(e.shells.reduce((a,b)=>a+b,0)).toBe(e.number);
    e.shells.forEach((n,i)=>expect(n).toBeLessThanOrEqual(2*(i+1)**2));
  });
  expect(elements[7].shells).toEqual([2,6]);
  expect(elements[23].shells).toEqual([2,8,13,1]);
  expect(elements[28].shells).toEqual([2,8,18,1]);
  expect(elements[45].shells).toEqual([2,8,18,18]);
  expect(elements[102].shells).toEqual([2,8,18,32,32,8,3]);
  expect(elements[117].shells).toEqual([2,8,18,32,32,18,8]);
});

test("family filters combine with bilingual, accent-insensitive search",()=>{
  expect(findElements(" OXiGENo ")[0].number).toBe(8);
  expect(findElements("gold")[0].symbol).toBe("Au");
  expect(findElements("tungsteno")[0].symbol).toBe("W");
  expect(findElements("26")[0].symbol).toBe("Fe");
  expect(findElements("26","halogen")).toEqual([]);
  expect(findElements("","noble").map(e=>e.number)).toEqual([2,10,18,36,54,86,118]);
  expect(findElements("","alkali").map(e=>e.number)).toEqual([3,11,19,37,55,87]);
  expect(findElements("","lanthanide")).toHaveLength(15);
  expect(findElements("","actinide")).toHaveLength(15);
});
