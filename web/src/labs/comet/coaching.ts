import { generate, type Puzzle } from "./progress";
import type { Model } from "./questions";
import { icon } from "./icons";

export function challenge(puzzle:Puzzle) {
  return { puzzle, question:generate(puzzle), missed:new Set<number>(), hint:false, solved:false };
}
export type Challenge=ReturnType<typeof challenge>;
export function independent(c:Challenge) { return !c.hint && !c.missed.size; }
export function choose(c:Challenge,n:number) {
  if (c.solved || c.missed.has(n) || !c.question.choices.includes(n)) return "ignored";
  if (n!==c.question.answer) {
    c.missed.add(n);
    return "missed";
  }
  c.solved=true;
  return independent(c)?"first":"guided";
}
// These diagrams supplement the spoken hint. Keep the hidden number out of the markup.
function diagram(model:Model) {
  let content="";
  if (model.kind==="line") {
    content=model.values.map((value,i)=>{
      const label=i===model.hole?"?":value;
      const step=model.hole===(model.back?i:i+1);
      const arrow=step?(model.back?"←":"→"):"";
      return '<b class="'+(i===model.hole?"hole":"")+'">'+label+'</b>'+
        (i<model.values.length-1?'<span>'+arrow+'</span>':"");
    }).join("");
  } else if (model.kind==="dots") {
    content=Array.from({length:model.groups},(_,i)=>
      '<span style="--cols:'+Math.min(5,model.size)+'" class="'+(i<model.take?"take":"")+'">'+"<i></i>".repeat(model.size)+'</span>'
    ).join("");
  } else {
    content='<span>'+"<i></i>".repeat(model.marked)+
      ('<i class="'+(model.remove?"cross":"other")+'"></i>').repeat(model.whole-model.marked)+'</span>';
  }
  return '<div aria-hidden="true" class="model '+model.kind+'">'+content+'</div>';
}

export function coaching(c:Challenge,es:boolean) {
  const lang=es?"es":"en";
  const {question,solved,missed}=c;
  const prompt=question.prompt[lang];
  const hint=c.hint || missed.size>0;
  const feedback=solved || missed.size>=2 ? question.explanation[lang] : hint?question.hint[lang]:"";
  const options=question.choices.map((n,i)=>{
    const right=solved && n===question.answer, wrong=missed.has(n);
    const state=right?"right":wrong?"wrong":"";
    const label=state?icon(right?"yes":"no"):i+1;
    return '<button class="choice '+state+'" data-answer="'+n+'" aria-keyshortcuts="'+(i+1)+'" '+(solved||wrong?"disabled":"")+
      '><span aria-hidden="true">'+label+'</span>'+n+'</button>';
  }).join("");
  const hintButton='<button id="hint">'+icon("hint")+(es?"Dame una pista":"Show a hint")+'</button>';
  const visual=hint && missed.size<2 && !solved && question.model ? diagram(question.model) : "";
  const body='<h2 tabindex="-1" class="'+(prompt.length>32?"story":prompt.length>17?"medium":"")+'">'+prompt+
    '</h2><div class="choices">'+options+'</div>'+
    (feedback?'<div class="feedback">'+(solved?icon("yes"):icon("hint"))+feedback+'</div>'+visual:hintButton);
  return { body, prompt, feedback };
}
