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
