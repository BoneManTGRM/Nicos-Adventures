import {IndependentPractice,clearTabPractice} from "../labs/useLabProgress";
import {Suspense,useEffect,useRef,useState} from "react";
import {explanationFor,stepsFor,lessonTitle,lessonCount} from "./course";
import {AssignedTask} from "./AssignedTask";
import {TeachNico} from "./TeachNico";
import {LessonPicker} from "./LessonPicker";
import {api,explain,levels,localLink,memory,params,secret,tFor,validCode,workshop} from "./common";
import {score,validPlan,type Plan,type Seat,type Picked} from "./model";

export type Membership={plan:Plan;seat:Seat;token:string;code:string};
export function Join({es,onJoin,close}:{es:boolean;onJoin:(room:Membership)=>void;close:()=>void}){
 const [code,setCode]=useState((params.get("join")||"").toUpperCase());
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState("");

 const t=tFor(es);
 async function enter(){
   if(!validCode(code)){setError(t("Enter the 8 characters on the board.","Escribe los 8 caracteres del pizarrón."));return;}
   setBusy(true);setError("");
   try{
    const key="pupil/"+code;
    const token=memory(key)||memory(key,secret());
    const result=await api<{plan:Plan;seat:Seat}>("join",token,{code});
    if(!validPlan(result.plan))throw Error("lesson");
    onJoin({...result,token,code});
    const url=new URL(location.href);url.searchParams.set("join",code);url.hash="";history.replaceState(null,"",url);
   }catch(e){setError(explain(e,es));}finally{setBusy(false);}
 }
 return <form className="sch-card sch-join" onSubmit={e=>{e.preventDefault();void enter();}}>
   <button className="sch-close-code" type="button" disabled={busy} onClick={close} aria-label={t("Close","Cerrar")}>×</button>
   <h2>{t("Have a class code?","¿Tienes un código de clase?")}</h2>
   <label>{t("Class code","Código de clase")}
    <input data-code disabled={busy} value={code} maxLength={10} autoComplete="off" spellCheck={false} autoCapitalize="characters" placeholder="ABCD 2345"
       onChange={e=>setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,8))}/>
   </label>
   <button className="sch-btn sch-yellow" disabled={busy}>{busy?"…":t("Join class","Entrar a clase")} →</button>
   {error&&<p role="alert">{error}</p>}
   <p>{t("You get a seat number. Your teacher can see your answers and hints. No name needed.","Recibirás un número de lugar. Tu docente verá las respuestas y las pistas. No escribas tu nombre.")}</p>
 </form>;
}
export function Student({plan,es,code="",token="",seat,onLesson}:{onLesson?:(id:number)=>void;plan:Plan;es:boolean;code?:string;token?:string;seat?:Seat}){
 const t=tFor(es),w=workshop(plan.lab),lang=+es;
 const [goal,...steps]=stepsFor(plan,es);
 function nextLearner(){
   if(!confirm(t("Clear independent collections in this tab for the next learner? Download any cards you want to keep first.",
      "¿Borrar las colecciones de práctica de esta pestaña para el siguiente estudiante? Descarga primero las cartas que quieras conservar.")))return;
   if(!clearTabPractice())return alert(t("Close this tab and start in a new one.","Cierra esta pestaña y empieza en una nueva."));
   location.reload();
 }
 const discover=plan.lab==="periodic"&&(plan.lesson??1)===1&&!seat;
 const [answers,setAnswers]=useState<Picked[]>(seat?.answers??[]);
 const [checking,setChecking]=useState(answers.length>0);
 const [hint,setHint]=useState(false);
 const [synced,setSynced]=useState(answers.length);
 const [syncError,setSyncError]=useState("");
 const [retry,setRetry]=useState(0);
 const [review,setReview]=useState<number|null>(null);
 const top=useRef<HTMLElement>(null);
 const result=score({...plan,es},answers);
 const q=result.next;
 const pending=Boolean(code)&&synced<answers.length;
 function focus(){requestAnimationFrame(()=>{top.current?.focus({preventScroll:true});window.scrollTo(0,0);});}
 useEffect(()=>{
   if(!pending)return;
   let current=true;
   const send=()=>{
     setSyncError("");
     api<{received:number}>("progress",token,{code,answers}).then(r=>{
       if(current)setSynced(n=>Math.max(n,r.received));
     }).catch(e=>{if(current)setSyncError(explain(e,es));});
   };
   send();window.addEventListener("online",send);
   return()=>{current=false;window.removeEventListener("online",send);};
 },[pending,token,answers,code,retry,es]);
 useEffect(()=>{
   if(!pending)return;
   const warn=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue=true;};
   window.addEventListener("beforeunload",warn);
   return()=>window.removeEventListener("beforeunload",warn);
 },[pending]);
 const last=review===null?null:result.items[review];
 const why=last&&explanationFor(plan,last.id,es);
 return <section className="sch-student" tabIndex={-1} ref={top}>
   <div className="sch-status">
    <span>{seat?t("Seat ","Lugar ")+seat.num:t("Independent practice","Práctica individual")}</span>
    {!seat&&<button className="sch-btn" type="button" data-next-learner onClick={nextLearner}>{t("Next learner","Siguiente estudiante")}</button>}
    <span>{levels(es)[plan.level]} · {answers.length}/{plan.count}</span>
   </div>
   <h1>{w.title[lang]}</h1>
   {!checking&&onLesson?<LessonPicker lab={plan.lab} lesson={plan.lesson} es={es} onChange={onLesson}/>:<h3 className="sch-current">{lessonTitle(plan,es)}</h3>}
   {pending&&<div role="status" className="sch-sync">{syncError?<>{t("Your answers are still on this screen. ","Tus respuestas siguen en la pantalla. ")}{syncError} <button className="sch-btn" onClick={()=>setRetry(retry+1)}>{t("Retry","Reintentar")}</button></>:t("Sending answers…","Enviando respuestas…")}</div>}
   {!checking?<><div className={discover?"sch-mission sch-explore":"sch-mission"}>
      <div>{!discover&&<strong>{steps[0]}</strong>}<details>
        <summary>{t("See the plan","Ver el plan")}</summary><p>{goal}</p>
        <ol start={discover?1:2}>{discover&&<li>{steps[0]}</li>}<li>{steps[1]}</li><li>{steps[2]}</li></ol></details></div>
      <button className="sch-btn sch-yellow" onClick={()=>{setChecking(true);focus();}}>{result.done?t("See results","Ver resultados"):answers.length?t("Continue","Continuar"):t("Start check","Responder")} →</button></div>
     {!seat&&<AssignedTask plan={plan} es={es} kind={params.get("task")} beforeCheck={!result.done}/>}
     <div className="nl-desk"><IndependentPractice.Provider value={!seat}><Suspense fallback={<p role="status">{t("Setting up…","Preparando…")}</p>}><w.Panel es={es} {...(w.id==="creature"||w.id==="blackhole"||w.id==="clouds"?{lesson:plan.lesson}:{})}/></Suspense></IndependentPractice.Provider></div>
     <div className="sch-card sch-next"><h3>{t("Try this next","Ahora intenta esto")}</h3>
      <ol start={2}><li>{steps[1]}</li><li>{steps[2]}</li></ol>
      <button className="sch-btn sch-dark" onClick={()=>{setChecking(true);focus();}}>{result.done?t("See results","Ver resultados"):t("Answer the questions","Contestar las preguntas")} →</button></div></>:
    <div className="sch-card sch-quiz">
      <div className="sch-pips" aria-hidden>{Array.from({length:plan.count},(_,i)=><span key={i} data-outcome={result.items[i]?(result.items[i].passed?"pass":"review"):""} />)}</div>
      {last?<><b>{last.passed?t("You got it!","¡Muy bien!"):t("Let’s look again","Vamos a repasar")}</b>
       <h2>{last.prompt}</h2>
       <p>{t("Correct answer","Respuesta correcta")} · <b>{last.options[last.correct]}</b></p>
       {why
        ?<p data-why data-bh-why={plan.lab==="blackhole"?true:undefined}><strong>{t("Why?","¿Por qué?")}</strong>{" "}{why}</p>
        :!last.passed&&<p>{t("Try it with a partner. ","Prueba con alguien. ")}{steps[1]}</p>}
       <button className="sch-btn sch-yellow" data-continue onClick={()=>{setReview(null);focus();}}>{result.done?t("See results","Ver resultados"):t("Next question","Otra pregunta")} →</button>
      </>:q?<><strong>{t("Question","Pregunta")} {answers.length+1} / {plan.count}</strong>
        <h2>{q.prompt}</h2>
        <div className="sch-choices">
         {q.options.map((option,i)=><button className="sch-btn" key={q.id+":"+i} data-choice={i} disabled={hint&&i===(q.correct+1)%3}
             onClick={()=>{setAnswers([...answers,{choice:i,hint}]);setReview(answers.length);setHint(false);focus();}}>
             <span>{"ABC"[i]}</span>{option}</button>)}
        </div>
        <div className="sch-row">
          <button className="sch-btn" onClick={()=>{setChecking(false);focus();}}>{t("Revisit lab","Ver taller")}</button>
          <button className="sch-btn" disabled={hint} onClick={()=>setHint(true)}>{t("Remove one choice","Quitar una opción")}</button>
        </div>
      </>:<>
        <small>{t("Your results","Tu resultado")}</small>
        <h2 className="sch-score">{result.right} / {plan.count}</h2>
        <p>{t("Hints used","Pistas usadas")} · {result.hints}{seat&&!pending&&<b> · {t("Sent to your teacher","Enviado a tu docente")} ✓</b>}</p>
        {!seat&&<AssignedTask plan={plan} es={es} kind={params.get("task")} revisit={()=>{setChecking(false);focus();}}/>}
        <ol className="sch-review">{result.items.map(item=><li key={item.id}><b>{item.prompt}</b> {item.passed?"✓":t("Review","Repasa")+" → "+item.options[item.correct]}</li>)}</ol>
        <TeachNico plan={{...plan,es}} items={result.items}/>
        <h3>{t("Next step","Siguiente paso")} · {levels(es)[result.level]}</h3>
        <p>{result.right<plan.count?steps[1]:steps[2]}</p>
        <div className="sch-row">
          {onLesson&&(plan.lesson??1)<lessonCount(plan.lab)&&<button className="sch-btn sch-dark" data-next-unit onClick={()=>{onLesson((plan.lesson??1)+1);window.scrollTo(0,0);}}>{t("Next lesson","Siguiente lección")} →</button>}
          {!pending&&<a className="sch-btn sch-yellow" href={localLink({...plan,seed:(plan.seed+1)%10000,level:result.level,es})}>{t("Practice again on my own","Practicar por mi cuenta")}</a>}
          <button className="sch-btn" onClick={()=>window.print()}>{t("Print","Imprimir")}</button>
          {seat&&!pending&&<button className="sch-btn" onClick={()=>{memory("pupil/"+code,"");location.reload();}}>{t("Next student","Otro estudiante")}</button>}
        </div>
      </>}
    </div>}
 </section>;
}
