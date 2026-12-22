import {expect,it} from "vitest";
import {suspects,challenge} from "./DragonCase";
import {clue} from "./caseData";
import cues from "./dragonCues.json";
import words from "./echoCues.json";

it("offers exactly one match, and each distractor differs in one feature",()=>{
 for(let id=0;id<6;id++)for(let round=0;round<12;round++){
  const {target,group}=suspects(id,round);
  expect(group.map(v=>v.filter((n,i)=>n!==target[i]).length).sort()).toEqual([0,1,1,1]);
  expect(new Set(group.map(v=>v.join())).size).toBe(4);
  target.forEach((v,i)=>expect(Object.hasOwn(cues,clue(i,v)[0])).toBe(true));
 }
});
it("provides playable puzzles and recorded audio across all bands and remixes",()=>{
 for(let b=0;b<8;b++)for(let id=0;id<6;id++)for(let r=0;r<4;r++)for(let at=0;at<12;at++){
  const task=challenge(b,id,r,at);
  expect(task.icons).toEqual(expect.arrayContaining(task.pair));
  expect(task.pair[0]).not.toBe(task.pair[1]);
  expect(Object.hasOwn(cues,task.order)&&Object.hasOwn(cues,task.sentence)).toBe(true);
  expect(Object.hasOwn(words,task.word.en.toLowerCase())).toBe(true);
  expect(task.rule.examples[task.seed%task.rule.examples.length]).toContain("___");
 }
});
