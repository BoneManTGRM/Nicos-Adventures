import {useEffect,useRef,useState} from "react";
import {Join,type Membership} from "./Student";
import {flushSync} from "react-dom";
import {workshops,type Workshop} from "../labs/workshops";
import {lessonCount,stepsFor,lessonTitle,titlesFor,lessonParam} from "./course";
import {api,explain,levels,language,localLink,memory,QR,secret,tFor,workshop} from "./common";
import {paperItems,type Plan} from "./model";

const subjects={
 all:["All","Todas"],science:["Science","Ciencias"],words:["Language","Lengua"],math:["Math","Matemáticas"],
 time:["Time","Tiempo"],world:["World","Mundo"],create:["Create","Creación"]
};
const plain=(s:string)=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
export function Directory({es,invite=false,onJoin}:{es:boolean;invite?:boolean;onJoin:(room:Membership)=>void}){
 const [showCode,setShowCode]=useState(invite);
 const trigger=useRef<HTMLButtonElement>(null);
 const entry=useRef<HTMLDivElement>(null);
 useEffect(()=>{
   if(showCode&&!invite)entry.current?.querySelector("input")?.focus();
 },[showCode,invite]);
 useEffect(()=>{
   if(location.hash==="#lessons")document.getElementById("lessons")?.scrollIntoView();
 },[]);
 function closeCode(){
   if(invite){ location.assign("/school/?lang="+language(es)+"#lessons"); return; }
   setShowCode(false);
   trigger.current?.focus();
 }
 const t=tFor(es),l=+es;
 const [topic,setTopic]=useState("all"),[filter,setFilter]=useState("");
 const query=plain(filter.trim());
 const list=workshops.filter(w=>topic==="all"||topic===w.topic).flatMap(w=>{
   const all=plain([...w.title,...w.hint].join(" ")).includes(query);
   const selections=titlesFor(w.id,es).map((name,i)=>({name,lab:w.id,lesson:i+1})).filter(ref=>all||
     [true,false].some(mx=>plain(lessonTitle(ref,mx)+" "+stepsFor(ref,mx).slice(0,3).join(" ")).includes(query)));
   return selections.length?[{w,selections}]:[];
 });
 const total=list.reduce((s,x)=>s+x.selections.length,0);
 return <>
  {!invite&&<section className="sch-banner">
    <img alt="" src={workshop("fluency").art}/>
    <div><b>{t("LESSONS & ACTIVITIES","LECCIONES Y ACTIVIDADES")}</b>
    <h1>{t("What will we discover?","¿Qué vamos a descubrir?")}</h1>
    <p>{t("Practice on your own or plan a lesson for your class.","Practica por tu cuenta o prepara una lección para tu grupo.")}</p>
    <a className="sch-btn sch-yellow" href="#lessons">{t("Browse lessons","Ver lecciones")} ↓</a>
    <button type="button" className="sch-btn sch-glass" data-open-code ref={trigger} aria-expanded={showCode} onClick={()=>setShowCode(!showCode)}>{t("I have a code","Tengo un código")}</button></div>
  </section>}
  {showCode&&<div ref={entry}><Join es={es} onJoin={onJoin} close={closeCode}/></div>}
  <div className="sch-filter" id="lessons">
   <h2>{t("Lesson library","Lecciones")} <span data-total-lessons>{total} {t("lessons","lecciones")}</span></h2>
   <input type="search" value={filter} onChange={e=>setFilter(e.target.value)} aria-label={t("Find a lesson","Busca una lección")} placeholder={t("Search lessons…","Buscar lecciones…")}/>
  </div>
  <div className="sch-tabs">{Object.entries(subjects).map(([key,label])=>
    <button key={key} aria-pressed={topic===key} onClick={()=>setTopic(key)}>{label[l]}</button>)}</div>
  {!list.length&&<button className="sch-btn" onClick={()=>{setTopic("all");setFilter("");}}>{t("Show all lessons","Ver todas las lecciones")}</button>}
  <div className="sch-grid">{list.map(({w,selections},i)=><article className="sch-choice" key={w.id}>
    <a href={"/school/?teach="+w.id+lessonParam(selections[0])+"&lang="+language(es)} data-lesson={w.id}>
    <img src={w.art} loading={i<4?"eager":"lazy"} width="508" height="310" alt=""/>
    <div><h3>{w.title[l]}</h3><p>{query?selections[0].name:w.hint[l]}</p><b className="sch-count">{selections.length} {selections.length===1?t("lesson","lección"):t("lessons","lecciones")} →</b></div>
    </a>
    <a className="sch-practice" data-practice={w.id} aria-label={t("Practice","Practicar")+" · "+w.title[l]} href={"/school/?do="+w.id+lessonParam(selections[0])+"&lang="+language(es)}>▶ {t("Practice","Practicar")}</a>
  </article>)}</div>
 </>;
}
const areas={
 time:["Saberes y Pensamiento Científico","Mathematics"],math:["Saberes y Pensamiento Científico","Mathematics"],
 words:["Lenguajes","English"],science:["Saberes y Pensamiento Científico","Science"],
 world:["Ética, Naturaleza y Sociedades","Global Perspectives"],create:["Lenguajes","Art & Design"]
};
function Guidance({w,es,lesson}:{w:Workshop;es:boolean;lesson:number}){
 const t=tFor(es),[goal,a,b,c,note]=stepsFor({lab:w.id,lesson},es);
 const [field,subject]=areas[w.topic];
 return <section className="sch-card sch-guide">
  <small>{t("LESSON PLAN","PLAN DE CLASE")}</small><h2>{goal}</h2>
  <ol>{[a,b,c].map((s,i)=><li key={i}><strong>{[t("Ask","Pregunta"),t("Explore","Explora"),t("Explain","Explica")][i]} · {[2,8,5][i]} min</strong><br/>{s}</li>)}</ol>
  <details><summary>{t("Teacher notes & curriculum ideas","Notas y sugerencias curriculares")}</summary>
    <p>{note}</p>
    <p><b>SEP · {field}</b></p><p>{t("Phase 3 · Grades 1–2. Model one step, then let partners point, draw or answer aloud.","Fase 3 · 1.º y 2.º. Modela un paso. En parejas, señalen, dibujen o respondan en voz alta.")}</p>
    <p>{t("Phase 4 · Grades 3–4. Compare two examples and write one sentence using evidence.","Fase 4 · 3.º y 4.º. Comparen dos ejemplos y escriban una oración con evidencia.")}</p>
    <p><b>Cambridge Primary · {w.id==="drawbot"?"Computing":w.id==="english"?"English as a Second Language":subject}</b></p><p>{lesson===1?w.together[+es]:b}</p>
    <p>{t("Suggested connections for teachers to adapt. No official endorsement.","Sugerencias para adaptar al grupo. Sin aval oficial.")}</p>
  </details>
 </section>;
}
function Sheet({plan}:{plan:Plan}){
 const {es}=plan,t=tFor(es),w=workshop(plan.lab);
 const [key,setKey]=useState(false);
 const [goal,first,explore,draw,notes]=stepsFor(plan,es);
 function print(answer:boolean){flushSync(()=>setKey(answer));window.print();}
 return <section className="sch-card sch-paper">
   <h2>{t("Print a worksheet","Imprimir una hoja")}</h2>
   <p>{t("A fixed set of questions for paper. Print the key separately.","Preguntas fijas para papel. Imprime la clave por separado.")}</p>
   <div className="sch-row"><button className="sch-btn" data-print onClick={()=>print(false)}>{t("Student sheet","Hoja del grupo")}</button>
    <button className="sch-btn" data-key onClick={()=>print(true)}>{t("Answer key","Clave de respuestas")}</button></div>
   <article id="sheet">
     <b>Nico Labs · {levels(es)[plan.level]} · #{plan.seed} · {key?t("TEACHER KEY","CLAVE DOCENTE"):t("WORKSHEET","HOJA DE TRABAJO")}</b>
     <h1>{w.title[+es]}</h1><h2>{lessonTitle(plan,es)}</h2>
     {!key&&<p>{t("Name","Nombre")} _______________________________ &nbsp; {t("Date","Fecha")} ______________</p>}
     <p><strong>{goal}</strong> {first} {explore}</p>
     <p>{key?t("One point per correct answer.","Un punto por acierto."):t("Circle one answer for each question.","Encierra una opción en cada pregunta.")}</p>
     <ol>{paperItems(plan).map(q=><li key={q.id}><b>{q.prompt}</b><div>{q.options.map((o,i)=>key&&i!==q.correct?null:<span key={i}>{"ABC"[i]}) {o}</span>)}</div></li>)}</ol>
     <h3>{t("Show what you learned","Muestra lo que aprendiste")}</h3><p>{draw}</p>
     {key?<p>{notes}</p>:<div className="sch-blank"/>}
   </article>
 </section>;
}
export function Builder({w,es,lesson,onLesson}:{w:Workshop;es:boolean;lesson:number;onLesson:(n:number)=>void}){
 const t=tFor(es),l=+es;
 const [level,setLevel]=useState(1),[count,setCount]=useState(3);
 const [seed,setSeed]=useState(()=>Math.floor(Math.random()*10000));
 const [error,setError]=useState(""),[busy,setBusy]=useState(false);
 const plan={level,count,seed,lab:w.id,es,lesson};
 const href=localLink(plan);
 async function start(){
   if(busy)return;
   setBusy(true);setError("");
   try{
    const token=secret();
    const {code}=await api<{code:string}>("create",token,{plan});
    memory("teacher/"+code,token);memory("resume",code);
    try{if(sessionStorage.getItem("nico-school/1/teacher/"+code)!==token)throw Error("session");}
    catch{await api("end",token,{code});setError(t("Allow tab storage for a live room, or share independent practice.","Habilita el almacenamiento de pestañas o comparte la práctica individual."));setBusy(false);return;}
    location.assign("/school/?board="+code+"&lang="+language(es));
   }catch(e){setError(explain(e,es));setBusy(false);}
 }
 return <div className="sch-build">
   <div className="sch-intro"><img src={w.art} alt=""/><div><small>{subjects[w.topic][l]} · 15 min</small><h1>{w.title[l]}</h1></div></div>
   <section className="sch-card sch-course">
    <h2>{t("Choose a lesson","Elige una lección")} <small>{lesson} / {lessonCount(w.id)}</small></h2>
    <div>{titlesFor(w.id,es).map((name,i)=><button key={i} data-unit={i+1} disabled={busy} aria-pressed={lesson===i+1} onClick={()=>onLesson(i+1)}><b>{i+1}</b>{name}</button>)}</div>
    <p>{stepsFor(plan,es)[0]}</p>
   </section>
   <div className="sch-columns">
    <div><section className="sch-card">
     <h2>{t("Set up your lesson","Prepara tu clase")}</h2>
     <h3>{t("Starting level","Nivel inicial")}</h3>
     <div className="sch-tabs">{levels(es).map((v,i)=><button key={i} aria-pressed={level===i} onClick={()=>setLevel(i)}>{v}</button>)}</div>
     <p>{t("The next question adapts to each child's answers and hints.","La siguiente pregunta se adapta a las respuestas y pistas de cada estudiante.")}</p>
     <h3>{t("Quick check","Evaluación breve")}</h3>
     <div className="sch-tabs">{[3,5].map(n=><button key={n} aria-pressed={count===n} onClick={()=>setCount(n)}>{n} {t("questions","preguntas")}</button>)}
     <button onClick={()=>setSeed((seed+1)%10000)}>↻ {t("Shuffle","Mezclar")} #{seed}</button></div>
     <a className="sch-btn" href={href}>{t("Open lesson","Abrir lección")} →</a>
    </section>
    <Guidance w={w} es={es} lesson={lesson}/>
    <Sheet plan={plan}/></div>
    <div><section className="sch-card sch-start"><small>{t("LIVE CLASSROOM","AULA EN VIVO")}</small><h2>{t("Bring everyone in","Invita a tu grupo")}</h2>
     <p>{t("Share a QR code. Follow answers, scores and hints by seat number. Up to 60 seats per room.","Comparte un código QR. Sigue respuestas, resultados y pistas por lugar. Hasta 60 lugares por sala.")}</p>
     <button className="sch-btn sch-yellow" data-start disabled={busy} onClick={start}>{busy?"…":t("Start live class","Iniciar clase en vivo")} →</button>
     {error&&<p role="alert">{error}</p>}
     <p>{t("Keep this tab open. Room results are deleted when you end class or after 2 hours. No student names required.","Deja abierta esta pestaña. Los resultados de la sala se borran al terminar o tras 2 horas. No se piden nombres.")}</p>
    </section>
    <section className="sch-card"><h2>{t("Independent practice","Práctica individual")}</h2>
     <p>{t("Share anytime. Results appear on the student's screen only.","Comparte en cualquier momento. El resultado solo aparece en la pantalla de quien practica.")}</p>
     <QR href={href} es={es}/></section></div>
   </div>
 </div>;
}
