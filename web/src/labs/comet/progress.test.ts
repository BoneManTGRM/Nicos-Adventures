import { afterEach, expect, it, vi } from "vitest";
import { progress } from "./progress";

afterEach(()=>vi.unstubAllGlobals());

it("remembers best stars and best points separately and isolates players",()=>{
  let player="first";
  const store = new Map<string,string>();
  vi.stubGlobal("localStorage", {
    getItem:(key:string)=>key==="nicos-world-local-save-v4"
      ? JSON.stringify({activeProfileId:player}) : store.get(key)??null,
    setItem:(key:string,value:string)=>store.set(key,value),
  });
  const book=progress();
  expect(book.finish(1,3,900)).toBe(true);
  book.finish(1,2,1100);
  book.toggle();
  expect(progress().records).toEqual([{stars:3,best:1100}]);
  expect(progress().muted).toBe(true);
  player="second";
  expect(progress().records).toEqual([]);
  expect(book.finish(2,3,1050)).toBe(false);
  expect(progress().records).toEqual([]);
  expect(progress().muted).toBe(false);
});

it("still unlocks the next level for this session when storage is blocked",()=>{
  vi.stubGlobal("localStorage", {getItem:()=>{ throw new Error("Storage disabled"); }});
  const book=progress();
  expect(book.finish(1,0,450)).toBe(false);
  expect(book.records).toEqual([{stars:0,best:450}]);
});

it("preserves the first 12 levels and reviews only problems that still need practice", async()=>{
  const { generate } = await import("./progress");
  const store=new Map([["nico-comet-quest-v1-guest",JSON.stringify({
    records:Array.from({length:12},()=>({best:1300,stars:2})), muted:true,
    review:[{level:-2,index:0,seed:1},null], companion:3
  })]]);
  vi.stubGlobal("localStorage", {getItem:(k:string)=>store.get(k)??null, setItem:(k:string,s:string)=>store.set(k,s)});
  const p=progress();
  expect(p.records).toHaveLength(12);
  expect(p.companion).toBe(-1);
  p.equip(1);
  p.setPace(0);
  expect(p.review).toEqual([]);
  const puzzle={level:15,index:1,seed:17745};
  p.track(puzzle,false);
  p.track(puzzle,false);
  p.finish(13,3,1100);
  const saved=progress();
  expect(saved.muted).toBe(true);
  expect(saved.companion).toBe(1);
  expect(saved.pace).toBe(0);
  expect(saved.records).toHaveLength(13);
  expect(saved.review).toEqual([puzzle]);
  expect(generate(saved.review[0])).toEqual(generate(puzzle));
  saved.track(puzzle,true);
  expect(progress().review).toEqual([]);
});
