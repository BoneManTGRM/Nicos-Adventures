import {it,expect} from "vitest";
import {stories} from "./islandStories";
import {complete} from "./IslandMap";
import {chat} from "./IslandTalk";
it("keeps town rewards unique and clears a mistake after a solo replay",()=>{
 const first=complete({},0,true);
 expect(first.retry.length).toBe(1);
 const again=complete(first,0,false);
 expect(again.retry.length).toBe(0);expect(again.build?.length).toBe(1);
 for(const s of stories)for(const q of s.slice(3)){
  expect(q.length).toBe(5);expect(new Set(q.slice(2)).size).toBe(3)
 }
});
it("offers 200 distinct two-turn requests",()=>{
 const scripts=new Set<string>();
 for(let i=0;i<200;i++){
  const pair=[chat(i,0),chat(i,1)];
  for(const q of pair){
   expect(q.options.includes(q.answer)).toBe(true);
   expect(new Set(q.options).size).toBe(3);
   expect(!!q.mx&&!!q.ask&&!q.answer.includes("#")).toBe(true)
  }
  scripts.add(pair.map(q=>q.answer).join(" "))
 }
 expect(scripts.size).toBe(200)
});
