import {question,score,type Plan,type Seat} from "./model";
import {lessonCount} from "./course";

type Items=ReturnType<typeof score>["items"];
// Use evidence in the student's own route. An unasked question is not a miss.
// Keep this separate from grading. It cannot replace a class submission.
export function focusItem(plan:Plan,items:Items){
 const missed=items.find(item=>!item.passed);
 const scaffold=items.find(item=>item.hint);
 const fresh=[4,3,2,1,0].find(id=>!items.some(q=>q.id===id));
 const source=missed??scaffold;
 const id=source?.id??fresh??items.at(-1)?.id??0;
 const q=question(plan,id);
 const distractor=missed?.choice??(q.correct+1+plan.seed%2)%3;
 return {q,distractor,kind:missed?"revisit":scaffold?"independent":"extend"} as const;
}

export function teachingGroups(plan:Plan,seats:Seat[]){
 const ready:number[]=[], working:number[]=[];
 const grouped=new Map<string,{id:number;kind:"revisit"|"independent";seats:number[]}>();
 for(const seat of seats){
   const round=score(plan,seat.answers);
   if(!round.done){working.push(seat.num);continue;}
   const {q,kind}=focusItem(plan,round.items);
   if(kind==="extend"){ready.push(seat.num);continue;}
   const key=kind+q.id;
   if(!grouped.has(key))grouped.set(key,{id:q.id,kind,seats:[]});
   grouped.get(key)!.seats.push(seat.num);
 }
 const groups=[...grouped.values()].sort((a,b)=>b.seats.length-a.seats.length||a.id-b.id);
 const current=plan.lesson??1;
 const next=current<lessonCount(plan.lab)?{...plan,lesson:current+1,level:1}:undefined;
 return {groups,ready,working,next};
}
