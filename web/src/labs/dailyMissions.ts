// Shared with profile import, so this file must stay independent of browser state,
// React and the full lesson bank. Only compact progress belongs in a backup.
export const lessonsPerWorkshop=7;
type LabId = typeof subjects[number];

export const operations=["add","sub","mul","div"] as const;
export type Operation=typeof operations[number];
export type Fact={a:number;b:number;blank:0|1|2};
export type Evidence=Fact & {tries:number;correct:number;misses:number;rank:number;at:number};
export type MissionKey=`${LabId}:${number}`|`math:${Operation}`;
export type Practice={
  day:number; due:number; score:number; rounds:number; streak:number;
  // The last completed result survives starting or pausing another attempt.
  run?:{seed:number;started:number;choices:number[]};
};
export type DailyMissions={
  cup?:Partial<Record<Operation,Evidence>>;
  checks?:Partial<Record<MissionKey,Practice>>;
};
export function operation(value:unknown):Operation|null {
  return operations.find(o=>o===value)??null;
}
export const skillKey=(op:Operation):MissionKey=>`math:${op}`;
export const lessonKey=(lab:LabId,n:number):MissionKey=>`${lab}:${n}`;
export const dayNumber=(now=new Date())=>Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000;
const int=(n:unknown,min:number,max:number):n is number=>typeof n==="number"&&Number.isInteger(n)&&n>=min&&n<=max;
const record=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==="object"&&!Array.isArray(v);
export function solution(op:Operation,a:number,b:number){
  switch(op){case "add":return a+b;case "sub":return a-b;case "mul":return a*b;case "div":return a/b}
}
export function validFact(op:Operation,x:unknown):x is Fact & Record<string,unknown>{
  if(!record(x)||!int(x.a,1,144)||!int(x.b,1,50)||!int(x.blank,0,2))return false;
  const n=solution(op,x.a,x.b);
  switch(op){
    case "add":return n<=50;
    case "sub":return n>0&&x.a<=50;
    case "mul":return x.a<=12&&x.b<=12;
    case "div":return x.b<=12&&int(n,1,12);
  }
}
export const subjects=[
  "numbers","plants","reading","clock","globe","drawbot","money","body","english","calendar","map","creature",
  "fractions","water","sentences","moon","history","sound","measure","science","fluency","planet","stars","graphs",
  "microscope","writing","light","gravity","periodic","camera","blackhole","clouds"
] as const;
export function normalizeDailyMissions(value:unknown):DailyMissions|undefined{
  if(!record(value))return;
  const cup:DailyMissions["cup"]={},checks:NonNullable<DailyMissions["checks"]>={};
  if(record(value.cup))for(const op of operations){
    const e=value.cup[op];
    if(!record(e)||!validFact(op,e)||!int(e.tries,1,10000)||!int(e.correct,0,e.tries)||!int(e.misses,0,e.tries)||
       !int(e.at,0,8640000000000000)||!int(e.rank,0,2))continue;
    cup[op]={a:e.a,b:e.b,blank:e.blank,tries:e.tries,correct:e.correct,misses:e.misses,rank:e.rank,at:e.at};
  }
  if(record(value.checks))for(const [key,p] of Object.entries(value.checks)){
    const [lab,code]=key.split(":");
    const math=lab==="math";
    if(key!==lab+":"+code||!(math?operation(code):subjects.some(s=>s===lab)&&/^[1-9]$/.test(code)&&Number(code)<=lessonsPerWorkshop))continue;
    if(!record(p)||!int(p.day,0,100000)||!int(p.due,0,100000)||!int(p.score,0,math?2:3)||
      !int(p.rounds,0,10000)||!int(p.streak,0,10000))continue;
    const item:Practice={day:p.day,due:p.due,score:p.score,rounds:p.rounds,streak:p.streak};
    const r=p.run;
    if(record(r)&&int(r.seed,0,9999)&&int(r.started,1,100000)&&Array.isArray(r.choices)&&
       r.choices.length<=(math?1:2)&&r.choices.every(v=>int(v,0,math?144:2))){
      item.run={seed:r.seed,started:r.started,choices:[...r.choices]};
    }
    if(item.rounds||item.run)checks[key as MissionKey]=item;
  }
  if(!Object.keys(cup).length&&!Object.keys(checks).length)return;
  return {cup,checks};
}
export const emptyCheck=():Practice=>({day:0,due:0,score:0,rounds:0,streak:0});
export const begin=(p:Practice|undefined,day:number,seed:number):Practice=>
  p?.run?p:{...p??emptyCheck(),run:{started:day,seed,choices:[]}};

export function finish(p:Practice,day:number,score:number,total:number):Practice {
  const streak=score===total?Math.min(10000,Math.max(1,p.streak+(p.day===day?0:1))):0;
  // Repeating a check on the same day cannot make a review disappear for longer.
  const delay=streak===0?1:streak===1?3:streak===2?7:14;
  return {day,due:day+delay,score,rounds:Math.min(10000,p.rounds+1),streak};
}
export function putCheck(data:DailyMissions,key:MissionKey,p:Practice):DailyMissions{
  const op=operation(key.split(":")[1]),e=op&&data.cup?.[op];
  const next={...data,checks:{...data.checks,[key]:p}};
  if(op&&e&&!p.run&&p.score===2)next.cup={...data.cup,[op]:{...e,misses:0}};
  return next;
}
export type Reason="assist"|"resume"|"review"|"complete"|"practiced"|"discover";
export type Suggestion={key:MissionKey;reason:Reason};
export function suggest(data:DailyMissions,day:number,player:string):Suggestion{
  const {checks={},cup={}}=data;
  const keys=Object.keys(checks) as MissionKey[];
  const recent=operations.filter(op=>(cup[op]?.misses??0)>=2)
    .sort((a,b)=>cup[b]!.at-cup[a]!.at);
  if(recent.length)return {key:skillKey(recent[0]),reason:"assist"};
  const resume=keys.filter(k=>checks[k]!.run).sort((a,b)=>checks[b]!.run!.started-checks[a]!.run!.started)[0];
  if(resume)return {key:resume,reason:"resume"};
  const done=keys.find(k=>checks[k]!.day===day && checks[k]!.streak>0);
  const attempted=keys.find(k=>checks[k]!.day===day);
  if(done)return {key:done,reason:"complete"};
  if(attempted)return {key:attempted,reason:"practiced"};
  const due=keys.filter(k=>checks[k]!.due<=day)
    .sort((a,b)=>checks[a]!.due-checks[b]!.due||checks[a]!.streak-checks[b]!.streak)[0];
  const daysPracticed=keys.filter(k=>checks[k]!.rounds).length;
  // Mix new ideas with retrieval practice. Give yesterday's missed skills priority.
  if(due&&(!checks[due]!.streak||day%2===0))return {key:due,reason:"review"};
  const offset=Array.from(player).reduce((v,ch)=>(v*31+ch.charCodeAt(0))%subjects.length,0);
  for(let lesson=1;lesson<=lessonsPerWorkshop;lesson++)for(let j=0;j<subjects.length;j++){
    const lab=subjects[(offset+day+daysPracticed+j)%subjects.length];
    const key=lessonKey(lab,lesson);
    if(!checks[key])return {key,reason:"discover"};
  }
  const earliest=keys.sort((a,b)=>checks[a]!.due-checks[b]!.due)[0];
  return {key:due??earliest,reason:"review"};
}
