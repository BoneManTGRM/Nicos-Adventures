import {describe,it,expect} from "vitest";
import {explanationFor,lessonCount,challengeFor} from "./course";
import {workshops} from "../labs/workshops";
import {focusItem,teachingGroups} from "./followUp";
import {score,question,type Plan,type Picked} from "./model";

const plan:Plan={lab:"numbers",lesson:6,level:1,es:false,count:3,seed:82};
function attempt(outcomes:string){
  const answers:Picked[]=[];
  for(const outcome of outcomes){
    const q=score(plan,answers).next!;
    answers.push({choice:outcome==="x"?(q.correct+1)%3:q.correct,hint:outcome==="h"});
  }
  return answers;
}
describe("Teaching after a check",()=>{
  it("prioritizes a missed answer over earlier hints and relocalizes the distractor",()=>{
    const answers=attempt("hxo"), {items}=score(plan,answers);
    const es={...plan,es:true};
    const focus=focusItem(es,items);
    expect(focus.kind).toBe("revisit");
    expect(focus.q).toEqual(question(es,items[1].id));
    expect(focus.distractor).toBe(answers[1].choice);
    expect(focus.q.correct).not.toBe(focus.distractor);
    expect(score(plan,answers).right).toBe(2);
  });
  it("fades hints before extending and uses a fresh challenge when available",()=>{
    for(const pattern of ["oho","ooo"]){
      const items=score(plan,attempt(pattern)).items;
      const focus=focusItem(plan,items);
      expect(focus.distractor).not.toBe(focus.q.correct);
      if(pattern==="oho"){
        expect(focus.kind).toBe("independent");
        expect(focus.q.id).toBe(items[1].id);
      }else{
        expect(focus.kind).toBe("extend");
        expect(items.map(i=>i.id)).not.toContain(focus.q.id);
      }
    }
  });
  it("suggests one group per completed seat and excludes unfinished work",()=>{
    const seats=["ooo","hho","xoo","xxo","x","","ohx"].map((p,i)=>({num:i+1,answers:attempt(p)}));
    const before=JSON.stringify(seats);
    const {groups,ready,working,next}=teachingGroups(plan,seats);
    expect(ready).toEqual([1]);
    expect(working).toEqual([5,6]);
    expect(groups[0]).toEqual({kind:"revisit",id:1,seats:[3,4]});
    expect(groups).toContainEqual({kind:"independent",id:1,seats:[2]});
    expect(groups.flatMap(g=>g.seats).sort()).toEqual([2,3,4,7]);
    expect(next?.lesson).toBe(7);
    expect(teachingGroups(next!,seats).next).toBeUndefined();
    expect(JSON.stringify(seats)).toBe(before);
  });
  it("keys teaching feedback to the original item in both languages",()=>{
    let count=0;
    for(const {id:lab} of workshops)for(let lesson=1;lesson<=lessonCount(lab);lesson++){
      const ref={lab,lesson}, extra=challengeFor(ref);
      if(lesson>=6)expect(extra?.why).toHaveLength(5);
      for(let id=0;id<5;id++){
        const why=[false,true].map(es=>explanationFor(ref,id,es));
        for(const text of why)expect(text,lab+" "+lesson+" "+id).toMatch(/^[^|~]{10,}$/);
        expect(why[0]).not.toBe(why[1]);
        if(extra)expect(why.join("~")).toBe(extra.why[id]);
        count++;
      }
    }
    expect(count).toBe(1120);
    expect(explanationFor(plan,5,true)).toBeUndefined();
    expect(explanationFor({...plan,lesson:8},0,false)).toBeUndefined();
  });
});
