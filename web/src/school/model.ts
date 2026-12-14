import type {LabId} from "../labs/workshops";
import {questionsFor,validLesson} from "./course";
export {local} from "./course";
import {local} from "./course";
import {bank} from "./bank";
export type Plan={lab:LabId;lesson?:number;level:number;count:number;seed:number;es:boolean};
export type Picked={choice:number;hint:boolean};
export type Seat={num:number;answers:Picked[]};
export type Board={plan:Plan;expires:number;open:boolean;seats:Seat[]};
export const validPlan=(p:Plan)=>p&&Object.hasOwn(bank,p.lab)&&typeof p.lab==="string"&&
  typeof p.es==="boolean"&&[3,5].includes(p.count)&&[0,1,2].includes(p.level)&&Number.isInteger(p.seed)&&p.seed>=0&&p.seed<10000&&validLesson(p);
export function question(plan:Plan,id:number){
 const row=questionsFor(plan)[id].split("|");
 const correct=((id*7+plan.seed*3+Math.floor(plan.seed/7)+id*id+Math.floor(plan.seed/(id+1)))%3);
 const options=row.slice(1).map(v=>local(v,plan.es));
 options.unshift(...options.splice(3-correct));
 return {id,prompt:local(row[0],plan.es),options,correct};
}
// After a miss, move to a simpler unused question. After independent success, move up.
export function score(plan:Plan,answers:Picked[],paper=false){
 let id=plan.level;
 const seen=new Set<number>();
 const items=answers.map((answer,index)=>{
   const q=question(plan,paper?(plan.count===3?plan.level+index:index):id);
   seen.add(id);
   const passed=q.correct===answer.choice;
   const direction=passed&&!answer.hint?1:-1;
   for(let jump=1;jump<=5;jump++){
     const possible=[id+direction*jump,id-direction*jump].find(n=>n>=0&&n<5&&!seen.has(n));
     if(possible!==undefined){id=possible;break;}
   }
   return {...q,...answer,passed};
 });
 const right=items.filter(q=>q.passed).length;
 const hints=items.filter(q=>q.hint).length;
 const done=items.length===plan.count;
 return {items,right,hints,done,next:done?null:question(plan,id),level:!done?plan.level:right===plan.count&&!hints?Math.min(2,plan.level+1):right*3<plan.count*2?Math.max(0,plan.level-1):plan.level};
}
export function paperItems(p:Plan){
 const ids=[0,1,2,3,4].slice(p.count===3?p.level:0,p.count===3?p.level+3:5);
 return ids.map(i=>question(p,i));
}
