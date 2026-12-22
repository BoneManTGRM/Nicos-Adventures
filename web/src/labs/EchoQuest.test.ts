import {describe,expect,it} from "vitest";
import {itinerary,lexicon,record,type EchoBook} from "./EchoQuest";

const empty:EchoBook={memory:{},first:0,total:0,reviews:0};
describe("Echo Quest",()=>{
 it("offers full rounds without duplicate targets at every level",()=>{
  for(let b=0;b<8;b++)for(const n of [10,20,30]){
   const pool=lexicon(b);
   const words=itinerary(pool,empty,n,0);
   expect(words).toHaveLength(n);
   expect(new Set(words).size).toBe(n);
   expect(words.every(w=>pool.get(w))).toBe(true);
  }
 });
 it("prioritises assisted words and counts only delayed recall",()=>{
  const pool=lexicon(0);
  const run={words:itinerary(pool,empty,10,0),at:0,stars:0,typing:false};
  const key=run.words[0];
  const missed=record(empty,{...run,helped:true},1);
  expect(missed.first).toBe(0);
  expect(itinerary(pool,missed,10,2)[0]).toBe(key);
  const fixed=record(missed,run,2);
  expect(fixed.reviews).toBe(0);
  expect(fixed.memory[key].due).toBe(86400002);
  const early=record(fixed,run,3);
  expect(early.memory[key]).toEqual(fixed.memory[key]);
  const delayed=record(early,run,86400002);
  expect(delayed.reviews).toBe(1);
  expect(delayed.memory[key].due).toBe(345600002);
 });
 it("keeps word recognition separate from spelling and preserves saved progress",()=>{
  const words=itinerary(lexicon(0),empty,10,0);
  const spelling={words,at:2,stars:1,typing:false};
  const listening={words,at:0,stars:0,typing:false,hunt:true};
  const heard=record({...empty,parked:spelling},listening,10);
  expect(heard.parked).toEqual(spelling);
  expect(heard.listened).toBe(1);
  expect(heard.heard).toBe(1);
  expect(heard.total).toBe(0);
  expect(heard.memory).toEqual({});
  expect(heard.listenMemory?.[words[0]].stage).toBe(1);
 });
});
