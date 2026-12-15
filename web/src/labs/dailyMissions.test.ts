import {describe, expect, it} from "vitest";
import {begin, dayNumber, emptyCheck, finish, lessonKey, normalizeDailyMissions, putCheck,
  skillKey, subjects, suggest, type DailyMissions, type Evidence} from "./dailyMissions";
import {lessonCount, modules, stepsFor} from "../school/course";
import {score} from "../school/model";

const evidence:Evidence = {tries:6,correct:4,misses:2,at:5,rank:1,a:4,b:3,blank:2};
describe("daily practice",()=>{
  it("uses local calendar days and leaves less time before revisiting a mistake",()=>{
    expect(dayNumber(new Date(2026,11,16,0,1))-dayNumber(new Date(2026,11,15,23,59))).toBe(1);
    let p=finish(emptyCheck(),10,2,3);
    expect(p.due).toBe(11);
    p=finish(p,10,3,3);
    expect(p.due).toBe(13);
    expect(finish(p,10,3,3).due).toBe(13);
    p=finish(p,13,3,3);
    expect(p.due).toBe(20);
    p=finish(p,20,3,3);
    expect(p.due).toBe(34);
    expect(finish(p,34,1,3).due).toBe(35);
  });

  it("keeps partial checks, prioritizes repeated mistakes, and clears only a verified skill",()=>{
    const partial=begin(undefined,3,885);
    let data:DailyMissions={cup:{add:evidence,mul:{...evidence,at:8}},checks:{"money:1":partial}};
    expect(suggest(data,4,"a")).toEqual({reason:"assist",key:"math:mul"});
    data=putCheck(data,skillKey("mul"),finish(partial,4,1,2));
    expect(data.cup!.mul!.misses).toBe(2);
    data=putCheck(data,skillKey("mul"),finish(partial,4,2,2));
    expect(data.cup!.mul!.misses).toBe(0);
    expect(data.cup!.add!.misses).toBe(2);
    expect(suggest(data,4,"a").key).toBe("math:add");
    data=putCheck(data,skillKey("add"),finish(partial,4,2,2));
    expect(suggest(data,4,"a")).toEqual({reason:"resume",key:"money:1"});
    expect(begin(partial,4,256)).toEqual(partial);
    data=putCheck(data,"money:1",finish(partial,4,1,3));
    expect(suggest(data,4,"a").reason).toBe("complete");
    expect(suggest(data,5,"a")).toEqual({reason:"review",key:"money:1"});
    expect(suggest(data,6,"a")).toEqual({reason:"review",key:"money:1"});
  });

  it("rejects invalid evidence, profile fields and attempts outside actual lessons",()=>{
    const partial=begin(undefined,3,7);
    expect(normalizeDailyMissions({cup:{add:{...evidence,a:-1},div:{...evidence,b:0},mul:{...evidence,raw:"x"}},
      checks:{"math:no":partial,"money:0":partial, "moon:8":partial,"moon:1:2":partial,
        "clock:1":{...partial,run:{...partial.run,choices:[5]}}, "clock:2":partial,
        "math:sub":{...partial,run:{...partial.run,choices:[112,113]}}}}))
      .toEqual({cup:{mul:evidence},checks:{"clock:2":partial}});
  });

  it("can reach all 217 distinct lessons and resume their adaptive questions in either language",()=>{
    expect([...subjects].sort()).toEqual(Object.keys(modules).sort());
    const keys=new Set<string>();
    let data:DailyMissions={};
    for(let n=1;n<=217;n++){
      const {key,reason}=suggest(data,50,"local");
      expect(reason).toBe("discover");
      keys.add(key);
      data=putCheck(data,key,finish(emptyCheck(),49,3,3));
    }
    expect(keys.size).toBe(217);
    for(const lab of subjects)for(let lesson=1;lesson<=lessonCount(lab);lesson++){
      expect(keys.has(lessonKey(lab,lesson))).toBe(true);
      const plan={lab,lesson,seed:239,level:lesson%3,count:3};
      const picks=[{choice:1,hint:false},{choice:2,hint:false}];
      const en=score({...plan,es:false},picks), es=score({...plan,es:true},picks);
      expect(en.next!.correct).toBe(es.next!.correct);
      expect(en.next!.id).toBe(es.next!.id);
      expect(new Set([...en.items,en.next!].map(q=>q.id)).size).toBe(3);
      for(const lang of [false,true])expect(stepsFor(plan,lang)[4].length).toBeGreaterThan(0);
    }
  });
});
