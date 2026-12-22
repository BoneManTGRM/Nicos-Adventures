import {expect,it} from "vitest";
import {award,queue,sites,targets} from "./diveBank";
import {units} from "./islandBank";
import audio from "./echoCues.json";
it("has distinct answer sets and recorded level vocabulary",()=>{
 const words=new Set<string>();
 for(let b=0;b<units.length;b++){
  const list=sites(b);
  expect(list.length).toBe(units[b].length+9);
  for(const s of list){
   expect(new Set(s.words.map(x=>x.en)).size).toBe(4);
   expect(new Set(s.words.map(x=>x.mx)).size).toBe(4);
   expect(new Set(s.options).size).toBe(3);
   for(const w of s.words){
    words.add(w.en);
    if(!s.translation)expect(Object.hasOwn(audio,w.en)).toBe(true)
   }
  }
 }
 expect(words.size>900).toBe(true)
});
it("prioritises missed words and never extends the interval for early replay",()=>{
 const b=award({},2,[6,6,8],0);
 expect(b.log[2].best).toBe(7);
 expect(targets(b,2)[0]).toBe(2);
 expect(queue(b,5,1).next).toBe(2);
 const fixed=award(b,2,[],100);
 expect(queue(fixed,5,101).next).toBe(0);
 const early=award(fixed,2,[],200);
 expect(early.log[2].due).toBe(86400100);
 expect(award(early,2,[],86400100).log[2].stage).toBe(2)
});
