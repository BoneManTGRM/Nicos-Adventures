import {expect,test} from "vitest";
import {historyTrail as stops,historyDistance,firstReversal,timePacks} from "./historyTrail";

test("the picture sequence matches the calendar and supplies two clues and a bilingual question per stop",()=>{
  const art=import.meta.glob("../assets/atlas/nl-history-scene-*.webp");
  expect(Object.keys(art)).toHaveLength(stops.length);
  expect(stops.map(e=>e.year)).toEqual([null,-2550,750,1450,1500,1810,1903,1969]);
  stops.forEach((e,i)=>{
    expect(art["../assets/atlas/nl-history-scene-"+i+".webp"]).toBeDefined();
    expect(e.finds).toHaveLength(2);
    for(const [x,y] of e.finds){expect(Math.min(x,100-x,y,100-y)).toBeGreaterThanOrEqual(10);}
    for(const lang of [0,1]){
      for(const text of [e.date,e.title,e.place,e.description,e.story,e.ask,e.choices[e.correct],e.reason])expect(text[lang].length).toBeGreaterThan(0);
      expect(new Set(e.choices.map(choice=>choice[lang])).size).toBe(3);
    }
  });
});
test("compare handles dates on both sides of the era boundary and deep time",()=>{
  expect(historyDistance(2,1,false)).toBe("About 3,299 years");
  expect(historyDistance(1,7,true)).toBe("Unos 4,518 años");
  expect(historyDistance(6,7,false)).toBe("66 years");
  expect(historyDistance(0,3,false)).toBe("About 67 million years");
});
test("ordering rounds are initially mixed, all distinct, and cover the timeline",()=>{
  expect(new Set(timePacks.flat()).size).toBe(stops.length);
  for(const pack of timePacks){
    expect(new Set(pack).size).toBe(4);
    expect(firstReversal(pack)).toBeGreaterThan(0);
    expect(firstReversal([...pack].sort((a,b)=>a-b))).toBe(-1);
  }
});
