import {it,expect} from "vitest";
import {puzzle,record,normalize} from "./Rescue";
import {topics} from "./wordTrips";
it("rebuilds all bilingual lines, including repeated tokens",()=>{
 for(let mode=0;mode<3;mode++){
  const lines=new Set<string>();
  for(let t=0;t<topics.length;t++)for(let i=0;i<8;i++){
   const q=puzzle(t,i,mode,41);
   if(!q.mx||!normalize(q.en)||normalize(q.pieces.join(" "))!==normalize(q.en)||q.order.every((j,k)=>q.pieces[j]===q.pieces[k])||new Set(q.order).size!==q.pieces.length)throw Error(q.en);
   lines.add(q.en)
  }
  expect(lines.size).toBe(608)
 }
});
it("keeps a single star and clears review after independent success",()=>{
 const f=record({done:[],retry:[]},3,true);
 const repeat=record(f,3,true);
 expect(repeat.retry.length).toBe(1);
 const win=record(repeat,3,false);
 expect(win.done.length).toBe(1);expect(win.retry.length).toBe(0)
});
