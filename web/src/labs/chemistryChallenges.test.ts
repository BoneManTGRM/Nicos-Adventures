import {describe,expect,it} from "vitest";
import {questions,topics,round,points} from "./chemistryChallenges";
import {normalizeLabProgress} from "./labProgress";
describe("Chemistry academy",()=>{
 it("has unique question IDs, complete bilingual prompts and four unique choices",()=>{
  expect(questions.length).toBeGreaterThan(1400);
  expect(new Set(questions.map(q=>q.id)).size).toBe(questions.length);
  for(const q of questions){
   expect(q.correct).toBeGreaterThanOrEqual(0);expect(q.correct).toBeLessThan(4);
   for(const l of [0,1]){expect(q.prompt[l]).not.toBe("");expect(q.hint[l]).not.toBe("");expect(q.why[l]).not.toBe("");expect(new Set(q.choices.map(c=>c[l])).size).toBe(4);}
  }
  expect(new Set(questions.map(q=>q.element).filter(Boolean)).size).toBe(118);
 });
 it("offers bounded unique rounds, favors new questions, and honors topic and level",()=>{
  for(const topic of Object.keys(topics) as (keyof typeof topics)[]){
   for(const level of [1,2,3] as const){
    const r=round(topic,level,20,[],42);
    expect(new Set(r.map(q=>q.id)).size).toBe(r.length);
    expect(r.every(q=>q.topic===topic&&q.level===level)).toBe(true);
   }
  }
  const first=round("mixed","all",20,[],42);
  const second=round("mixed","all",20,first.map(q=>q.id),42);
  expect(second.some(q=>first.includes(q))).toBe(false);
 });
 it("scores clean answers, gives limited hint credit, never penalizes mistakes",()=>{
  expect(points(1,false,1,true)).toBe(10);expect(points(5,false,3,true)).toBe(50);
  expect(points(100,false,3,true)).toBe(50);expect(points(10,true,3,true)).toBe(5);expect(points(2,false,3,false)).toBe(0);
 });
 it("preserves challenge mastery with old stickers, bounds and deduplicates saves",()=>{
  expect(normalizeLabProgress({stickers:{pictures:[1],quiz:[1001,1001,0,-5,16001,"1002"]}})).toEqual({stickers:{pictures:[1],atoms:[],symbols:[],quiz:[1001]}});
  expect(normalizeLabProgress({stickers:{quiz:[2001]}})?.stickers?.quiz).toEqual([2001]);
 });
});
