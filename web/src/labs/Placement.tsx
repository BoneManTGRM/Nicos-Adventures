import {useState,type ComponentType} from "react";
import {levels} from "./englishTrail";
import {advance,bands,begin,passed,questions,recommendation,type Attempt} from "./placementBank";
type T=(en:string,mx:string)=>string;
type Props={active:boolean;storage:string;t:T;Voice:ComponentType<{text:string;t:T}>;choose:(track:number)=>void};
type RecordCard={test:Attempt;date:number};
type State={ongoing?:Attempt;history:RecordCard[]};
const checks=[
 ["Name a toy and say its colour.","Write two words for things you can see."],
 ["Describe a day at school.","Write two things you did yesterday."],
 ["Tell a story about a surprise. What happened next?","Invite a friend somewhere. Include what, when and where."],
 ["Compare two ways to travel. Which would you choose and why?","Describe a problem, how you solved it and what you learnt."],
 ["Discuss whether competitions help everyone. Consider both sides.","Write a short argument with a counterargument and a conclusion."],
 ["Explain how a new rule could have unintended consequences.","Propose a change to a school or workplace. Address a likely objection."],
 ["Defend a position, then challenge one of its underlying assumptions.","Compare two accounts of the same event. Explain how tone shapes interpretation."]
];
function valid(a:Attempt){
 if(!a||![0,1,2].includes(a.path)||![0,1].includes(a.form)||!Array.isArray(a.rounds))return false;
 let replay=begin(a.path,a.form);
 for(const r of a.rounds){
  if(!Array.isArray(r.answers)||r.answers.length>6)return false;
  for(const x of r.answers){
   if(replay.finished||![-1,0,1,2].includes(x))return false;
   replay=advance(replay,x);
  }
 }
 return JSON.stringify(replay)===JSON.stringify(a);
}
function load(key:string):State{
 try{
  const data=key&&JSON.parse(localStorage.getItem(key)||"null");
  if(data&&Array.isArray(data.history)&&data.history.every((r:RecordCard)=>valid(r.test)&&r.test.finished&&Number.isFinite(r.date))&&(!data.ongoing||valid(data.ongoing)&&!data.ongoing.finished))return data;
 }catch{/* Storage may be unavailable. */}
 return {history:[]};
}
export default function Placement({active,storage,t,Voice,choose}:Props){
 const key=storage?storage+".placement1":"";
 const [data,update]=useState(()=>load(key));
 const [saved,setSaved]=useState(!!key);
 const [screen,view]=useState(-1); // menu, current attempt, or a past result
 const [restart,confirm]=useState(-1);
 if(!active)return null;
 const paths=[t("Young Learners","Niños"),t("For Schools","Escolar"),t("General English","Inglés general")];
 const skills=[t("Listening","Comprensión auditiva"),t("Reading","Lectura"),t("Grammar","Gramática")];
 function save(value:State){
  update(value);
  if(key)try{localStorage.setItem(key,JSON.stringify(value));setSaved(true)}catch{setSaved(false)}
 }
 function start(path:number){
  if(data.ongoing&&restart!==path){confirm(path);return}
  const last=data.history.find(r=>r.test.path===path);
  save({...data,ongoing:begin(path,last?1-last.test.form:0)});
  confirm(-1);view(-2);
 }
 function answer(x:number){
  if(!data.ongoing)return;
  const next=advance(data.ongoing,x);
  if(!next.finished){save({...data,ongoing:next});return}
  save({history:[{test:next,date:Date.now()},...data.history].slice(0,12)});view(0);
 }
 const note=<small>{saved?t("Saved on this device for this profile.","Guardado en este dispositivo para este perfil."):t("Session only. Keep this lab open.","Solo esta sesión. Mantén abierto el laboratorio.")}</small>;
 const back=<button onClick={()=>{confirm(-1);view(-1)}}>← {t("Placement tests","Pruebas de nivel")}</button>;
 if(screen===-2&&data.ongoing){
  const a=data.ongoing,last=a.rounds[a.rounds.length-1],n=last.answers.length;
  const q=questions(a.path,last.band,a.form)[n];
  return <article className="sp ep-card">
  <div className="ep-row"><button onClick={()=>view(-1)}>{t("Pause","Pausar")}</button><strong>{paths[a.path]} · {t("Round","Ronda")} {a.rounds.length} · {n+1}/6</strong></div>
  <progress max={6} value={n}/>
  <b>{skills[Math.floor(n/2)]}</b>
  <Prompt key={[a.path,a.form,last.band,n].join("-")} {...{t,Voice,answer,q}} listen={n<2} seed={last.band*11+a.form*5+n*7+q.prompt.length}/>
  {note}</article>;
 }
 if(screen>=0&&data.history[screen]){
  const {test:a}=data.history[screen],{best,track}=recommendation(a);
  const top=Math.max(0,best),all=a.rounds.flatMap(r=>r.answers);
  const result=skills.map((_,i)=>all.filter((x,j)=>Math.floor(j%6/2)===i&&x===0).length);
  return <article className="sp ep-card">
  {back}<small>{paths[a.path]} · {t("Suggested starting course","Curso sugerido para empezar")}</small>
  <h3>{levels[track]}</h3>
  {best<0&&<p>{t("There isn’t enough evidence for a level yet. Try Starters with a grown-up.","Aún faltan datos para estimar tu nivel. Prueba Starters con un adulto.")}</p>}
  {best===2&&a.path===0&&<p>{t("You reached the top of this test. Try For Schools to explore higher levels.","Llegaste al nivel más alto de esta prueba. Prueba Escolar para explorar niveles superiores.")}</p>}
  <button className="ep-next" onClick={()=>choose(track)}>{t("Open course","Abrir curso")} · {levels[track]} →</button>
  <p>{t("Correct answers across all rounds","Aciertos de todas las rondas")} · {all.filter(x=>x===0).length}/{all.length}</p>
  {skills.map((s,i)=><div key={s}>{s} · {result[i]}/{a.rounds.length*2}<progress max={a.rounds.length*2} value={result[i]}/></div>)}
  {Math.min(...result)<a.rounds.length*2&&<strong>{t("Practise first","Practica primero")} · {skills.filter((_,i)=>result[i]===Math.min(...result)).join(" · ")}</strong>}
  <details><summary>{t("How we chose this course","Cómo elegimos el curso")}</summary>
  <p>{t("We use the highest round with at least 4 correct out of 6 and at least one correct in each skill. Skips count as missed.","Usamos la ronda más alta con al menos 4 aciertos de 6 y uno por habilidad. Las preguntas omitidas cuentan como errores.")}</p>
  {a.rounds.map(r=><p key={r.band}>{bands[r.band]} · {r.answers.filter(x=>x===0).length}/6 {passed(r.answers)?"✓":""}</p>)}</details>
  <details><summary>{t("Check speaking and writing together","Revisen juntos el habla y la escritura")}</summary>
  <p>{t("These skills are outside the score. Ask the learner to try both without help. If either is difficult, compare with an easier course.","Estas habilidades no entran en el puntaje. Pide que intente ambas sin ayuda. Si alguna cuesta trabajo, compara con un curso más fácil.")}</p>
  <b>{t("Say it","Dilo")}</b><p lang="en">{checks[top][0]}</p><b>{t("Write it","Escríbelo")}</b><p lang="en">{checks[top][1]}</p></details>
  <small>{t("Independent practice estimate. No official Cambridge result or certificate.","Estimación de práctica sin validez oficial de Cambridge.")}</small>{note}
  </article>;
 }
 return <article className="sp ep-card">
 <h3>{t("Find my starting level","Encuentra tu nivel")}</h3>
 <p>{t("Choose one path. Each round has six questions. The next round changes with your answers. No timer.","Elige una ruta. Cada ronda tiene seis preguntas. La siguiente ronda cambia según tus respuestas. Sin límite de tiempo.")}</p>
 {data.ongoing&&<button className="ep-next" onClick={()=>{confirm(-1);view(-2)}}>{t("Resume","Continuar")} · {paths[data.ongoing.path]} →</button>}
 {restart>=0?<><p>{t("Replace your unfinished test? Completed results will stay.","¿Reemplazar la prueba sin terminar? Se conservan los resultados anteriores.")}</p>
 <div className="ep-row"><button onClick={()=>confirm(-1)}>{t("Keep it","Conservarla")}</button><button onClick={()=>start(restart)}>{t("Start over","Empezar de nuevo")} · {paths[restart]}</button></div></>:
 paths.map((p,i)=><button className={i===0&&!data.ongoing?"ep-next":""} key={p} onClick={()=>start(i)}>{p} · {i===0?"Pre A1 – A2":"Pre A1 – C2"} →</button>)}
 <small>{t("Young Learners starts with pictures. School and General start at A2. Choose “I don’t know” instead of guessing. If you can’t hear, pause before answering.","Niños empieza con imágenes. Escolar y General empiezan en A2. Elige «No sé» si tienes dudas. Si no escuchas, pausa antes de responder.")}</small>
 {note}<small>{t("Original practice tests. Your course scores stay separate.","Pruebas de práctica independientes. Tus calificaciones del curso se guardan aparte.")}</small>
 {data.history.length>0&&<><h3>{t("Previous results","Resultados anteriores")}</h3>
 {data.history.map(({test,date},i)=><button key={date} onClick={()=>view(i)}>{paths[test.path]} · {test.form?"B":"A"} · {new Date(date).toLocaleDateString()} · {levels[recommendation(test).track]}</button>)}</>}
 </article>;
}
function Prompt({t,Voice,answer,q,listen,seed}:Pick<Props,"t"|"Voice">&{answer:(n:number)=>void;q:ReturnType<typeof questions>[number];listen:boolean;seed:number}){
 const [choice,set]=useState<number|null>(null);
 const [order]=useState(()=>{
  const shift=(seed+Math.floor(Math.random()*3))%3;
  return [shift,(shift+1)%3,(shift+2)%3];
 });
 return <>
 {listen?<><Voice text={q.passage} t={t}/><details><summary>{t("Adult • Read aloud if sound fails","Adulto • Leer si falla el audio")}</summary><p lang="en">{q.passage}</p></details></>:q.passage&&<p className="ep-text" lang="en">{q.passage}</p>}
 <h3 lang="en">{q.prompt}</h3>
 {order.map(i=><button key={i} lang="en" style={{fontSize:/\p{Extended_Pictographic}/u.test(q.options[i])?"2rem":"1.05rem"}} aria-pressed={choice===i} onClick={()=>set(i)}>{q.options[i]}</button>)}
 <button aria-pressed={choice===-1} onClick={()=>set(-1)}>{t("I don’t know","No sé")}</button>
 <button className="ep-next" disabled={choice===null} onClick={()=>{if(choice!==null)answer(choice)}}>{t("Confirm →","Confirmar →")}</button>
 </>;
}
