import Treasure,{HuntBanner} from "./Treasure";
import MiloClub,{MiloBanner} from "./MiloClub";
import Placement from "./Placement";
import {useState,type ComponentType} from "react";
import {levels,levelOrder,stories} from "./englishTrail";
import {guides,prep,paper,starter,oral,forms,matches,type Item} from "./studyBank";
import strip from "./storyStrip.webp";
import "./studyPlan.css";
type T=(en:string,mx:string)=>string;
type VoiceType=ComponentType<{text:string;t:T}>;
type Props={tab:number;change:(n:number)=>void;active:boolean;t:T;Voice:VoiceType;storage:string;marks:Record<string,string>;jump:(n:number)=>void};
type Score={results:string;rubric:string;time:number};
type Ledger=Record<string,Score>;
const blank:Score={results:"",rubric:"",time:0};
const days=86400000;
const hits=(s:string)=>s.split("").filter(x=>x==="Y").length;
const tasks=(code:number)=>code===22?starter:paper(code);
const skills=(code:number,j:number)=>code===22?j<20?0:j<45?1:4:j<6?Math.floor(j/2):j===6?3:4;
function initial(key:string):Ledger{
 try{
  const x=key&&JSON.parse(localStorage.getItem(key)||"{}");
  if(x&&typeof x==="object"&&Object.values(x as Ledger).every(v=>v&&typeof v.results==="string"&&typeof v.rubric==="string"&&Number.isFinite(v.time)))return x;
 }catch{/* local data unavailable */}
 return {};
}
function ordered(item:Item,index:number){
 const a=item.options.slice();
 const k=(index*17+item.prompt.length+Math.floor(index/2))%a.length;
 return a.slice(k).concat(a.slice(0,k));
}
export default function StudyPlan({tab,change,active,t,storage,marks,jump,Voice}:Props){
 const key=storage?storage+".course2":"";
 const [book,set]=useState(()=>initial(key));
 const [saved,save]=useState(!!key);
 const [level,pick]=useState(()=>{const latest=Number(Object.keys(book).filter(k=>Number.isInteger(+k)&&+k>=0&&+k<=22).sort((a,b)=>book[b].time-book[a].time)[0]??0);return latest===22?0:Math.floor(latest/2)});
 const [mode,open]=useState(-1),[retry,redo]=useState(-1),[feedback,tell]=useState("");
 const [version,bump]=useState(0);
 const placement=<Placement active={tab===6} {...{storage,t,Voice}} choose={i=>{pick(i);show(-1);change(5)}}/>;
 if(tab===8)return <Treasure t={t} storage={storage} leave={()=>change(5)}/>;
 if(tab===7)return <MiloClub t={t} level={level} pick={pick} storage={storage} leave={()=>change(5)}/>;
 if(!active)return <>{placement}{null}</>;
 const names=[t("Listening","Comprensión auditiva"),t("Reading","Lectura"),t("Language","Uso del inglés"),t("Writing","Escritura"),t("Speaking","Expresión oral")];
 const [en,mx,model,frame]=guides[level];
 const codes=level===0?[0,1,22]:[level*2,level*2+1];
 const label=(i:number)=>i===22?t("Starters • Long practice","Starters • Práctica larga"):i%2?t("After practice","Después de practicar"):t("Starting check","Prueba inicial");
 const record=(i:number)=>book[i]||blank;
 const fixes=codes.flatMap(c=>record(c).results.split("").flatMap((x,i)=>x==="Y"?[]:[{c,i,k:"r"+c+"."+i}]));
 const due=fixes.filter(({k})=>!book[k]||book[k].time<=Date.now());
 function write(id:string,value:Score){
  const data={...book,[id]:value};set(data);
  if(key)try{localStorage.setItem(key,JSON.stringify(data));save(true)}catch{save(false)}
 }
 function show(i:number,r=-1){open(i);redo(r);tell("");bump(version+1)}
 const completed=(i:number)=>record(i).results.length===tasks(i).length&&record(i).rubric.length===(i===22?4:2);
 const done=(j:number)=>marks[level*20+j]==="done";
 const progress=Array.from({length:20},(_,i)=>i).filter(done).length;
 const start=level*2,base=record(start);
 const weak=[0,1,2,3,4].filter(j=>j<3?base.results.slice(j*2,j*2+2).includes("N"):base.rubric[j-3]==="H");
 const next=Array.from({length:20},(_,i)=>i).sort((a,b)=>Number(weak.includes(b%5))-Number(weak.includes(a%5))).find(i=>!done(i));
 const plan=(c:number)=>{
  const s=record(c),len=tasks(c).length;
  return <button key={c} onClick={()=>show(c)}>{label(c)} · {s.results.length}/{len} {completed(c)?t("• Report","• Informe"):"→"}</button>;
 };
 if(mode<0)return <>{placement}<article className="sp ep-card">
 <HuntBanner t={t} open={()=>change(8)}/>
 <MiloBanner t={t} open={()=>change(7)}/>
 <button onClick={()=>change(6)}>{t("Not sure? Find my level →","¿Tienes dudas? Encuentra tu nivel →")}</button>
 <select aria-label={t("Course level","Nivel del curso")} value={level} onChange={e=>pick(+e.target.value)}>{levelOrder.map(i=><option key={i} value={i}>{levels[i]}</option>)}</select>
 <h3>{t("My goal","Mi meta")}</h3><p>{t(en,mx)}</p>
 <div className="ep-text" lang="en">{model}<br/><b>{frame}</b></div>
 <Voice text={model} t={t}/>
 <button className="ep-next" onClick={()=>!completed(start)?show(start):due.length?show(due[0].c,due[0].i):next!==undefined?jump(level*20+next):show(start+1)}>
 {t("Up next","Sigue")} · {!completed(start)?label(start):due.length?t("Review a mistake","Repasar un error"):next!==undefined?names[next%5]:label(start+1)} →</button>
 <small>{t("Checks use different questions. Answer without help. Ask an adult to read the audio script if needed.","Las pruebas son diferentes. Responde sin ayuda. Si hace falta, pide a un adulto que lea el guion.")}</small>
 <div className="ep-row">{codes.map(plan)}</div>
 <details><summary>{t("Teach me • Four worked examples","Explícame • Cuatro ejemplos resueltos")}</summary>
 {stories.slice(level*4,level*4+4).map((s,i)=><div key={s.title} className="ep-text"><b lang="en">{s.questions[2].replace("___",s.options[2][0])}</b><p lang="en">{s.rule}</p><Voice text={s.questions[2].replace("___",s.options[2][0])} t={t}/><button onClick={()=>jump(level*20+i*5+2)}>{t("Try it","Intentarlo")} →</button></div>)}</details>
 <details><summary>{t("How to practise each skill","Cómo practicar cada habilidad")}</summary>
 {[t("Listen twice. First catch the main idea. Then check names, numbers or corrections.","Escucha dos veces. Primero identifica la idea principal. Luego revisa nombres, números o correcciones."),t("Read the question. Find a line that proves your answer. Say it in your own words.","Lee la pregunta. Busca una línea que demuestre tu respuesta y explícala con tus palabras."),t("Read past the gap. Find the subject, the time and the type of word you need.","Lee más allá del espacio. Identifica el sujeto, el tiempo y el tipo de palabra que necesitas."),t("Plan who you are writing to. Answer every point. Read aloud and edit.","Piensa a quién le escribes. Responde cada punto. Lee en voz alta y corrige."),t("Answer, add a detail and ask a question back. Take turns with someone.","Responde, agrega un detalle y haz otra pregunta. Tomen turnos.")].map((tip,i)=><p key={i}><b>{names[i]} · </b>{tip}</p>)}</details>
 <h3>{t("Four guided lessons","Cuatro lecciones guiadas")} · {progress}/20</h3>
 {stories.slice(level*4,level*4+4).map((s,i)=>{
 const steps=names.map((_,j)=>i*5+j);
 return <button key={s.title} onClick={()=>jump(level*20+(steps.find(j=>!done(j))??i*5))}>{s.title} · {steps.filter(done).length}/5 →</button>;
 })}
 {level<3&&<details><summary>{t("Picture story • The lost ball","Historia ilustrada • La pelota perdida")}</summary>
 <img src={strip} alt={t("Four scenes at a park","Cuatro escenas en el parque")}/>
 <p lang="en">{["Point to the dog. What colour is the ball?","Tell the story. Start with “One day, a boy and his dog…”","Write at least 20 words about the problem and its solution. Then tell a different ending."][level]}</p>
 <details><summary>{t("Example","Ejemplo")}</summary><p lang="en">A boy threw a yellow ball. It got stuck in a tree. A woman helped him. Soon the dog was playing again.</p></details></details>}
 <h3>{t("Family report","Informe familiar")}</h3>
 <small>{t("First answers stay on the report. Practice results are separate. No level or exam score is awarded.","Se conserva el primer intento. El repaso se registra por separado. No se asignan niveles ni calificaciones oficiales.")}</small>
 {codes.map(c=>{
 const s=record(c);
 if(!s.results)return null;
 return <div key={c} className="ep-text"><b>{label(c)} · {new Date(s.time).toLocaleDateString()}</b>
 {names.map((name,j)=>{
 const segment=s.results.split("").filter((_,i)=>skills(c,i)===j).join("");
 return segment?<p key={j}>{name} · {hits(segment)}/{segment.length}</p>:null;
 })}
 {s.rubric.split("").map((x,i)=><p key={i}>{names[skills(c,tasks(c).length+i)]} {c===22?i+1:""} · {x==="I"?t("Independent","Sin ayuda"):x==="H"?t("Needs practice","Necesita práctica"):t("Awaiting review","Por revisar")}</p>)}
 {s.rubric.includes("?")&&<button onClick={()=>show(c,tasks(c).length+s.rubric.indexOf("?"))}>{t("Review together","Revisar juntos")}</button>}
 </div>})}
 {!codes.some(c=>record(c).results)&&<p>{t("Take the starting check to see results here.","Haz la prueba inicial para ver tus resultados.")}</p>}
 <p>{t("Review now","Repasar ahora")} · {due.length} / {fixes.length}</p>
 <small>{t("Correct a mistake, then revisit it after 1, 3 and 7 days. A miss brings it back today.","Corrige un error y repásalo después de 1, 3 y 7 días. Si fallas, vuelve hoy.")}</small>
 {fixes.map(({c,i,k})=><button key={k} onClick={()=>show(c,i)}>{label(c)} · {names[skills(c,i)]} {i+1} · {book[k]?.time>Date.now()?new Date(book[k].time).toLocaleDateString():t("Today","Hoy")}</button>)}
 <a href={"https://www.cambridgeenglish.org/exams-and-tests/qualifications/"+prep[level]+"/preparation/"} target="_blank" rel="noreferrer">{t("Official Cambridge preparation and samples","Preparación y muestras oficiales de Cambridge")} ↗</a>
 <small>{saved?t("Progress on this profile and device. No drafts or recordings saved.","Avance en este perfil y dispositivo. No se guardan textos ni grabaciones."):t("Session only. Keep this lab open.","Solo esta sesión. Mantén abierto el laboratorio.")}</small>
 </article></>;
 const s=record(mode),items=tasks(mode),j=retry>=0?retry:s.results.length+s.rubric.length;
 const item=items[j],long=mode===22,limit=items.length+(long?4:2);
 function submit(answer:string){
  const right=matches(item,answer);
  if(retry<0){write(String(mode),{...s,results:s.results+(right?"Y":"N"),time:Date.now()});return}
  const k="r"+mode+"."+j;
  const prev=book[k]??blank;
  const streak=right?Math.min(3,prev.results.length+1):0;
  const interval=[0,1,3,7][streak];
  write(k,{results:"Y".repeat(streak),time:Date.now()+days*interval,rubric:""});
  tell(right?t("Correct!","¡Correcto!"):t("Try again","Intenta otra vez"));
 }
 function rate(x:string){
  const pos=j-items.length;
  write(String(mode),{...s,rubric:s.rubric.slice(0,pos)+x+s.rubric.slice(pos+1),time:Date.now()});
  if(retry>=0)show(-1);
 }
 return <>{placement}<article className="sp ep-card">
 <div className="ep-row"><button onClick={()=>show(-1)}>← {t("My course","Mi curso")}</button></div>
 <small>{levels[level]} · {label(mode)} · {Math.min(limit,j+1)}/{limit}</small>
 <progress value={j} max={limit}/>
 {j===limit?<><h3>{t("Check complete","Prueba terminada")} · {hits(s.results)}/{items.length}</h3>
 <p>{t("First answers only. Open any question below to see the key. Open responses are reviewed separately.","Abre cada pregunta para ver la respuesta. Las respuestas abiertas se revisan aparte.")}</p>
 <button className="ep-next" onClick={()=>show(-1)}>{t("See report and next step","Ver informe y siguiente paso")}</button>
 {items.map((q,i)=><details key={i}><summary>{s.results[i]==="Y"?"✓":"↻"} {i+1}. {q.prompt}</summary>
 <p lang="en">{q.audio||q.text}</p><b lang="en">{q.options[0].split("~")[0]}</b>
 {s.results[i]==="N"&&<button onClick={()=>show(mode,i)}>{t("Practise again","Practicar de nuevo")}</button>}</details>)}</>:
 feedback?<><h3>{feedback}</h3><p lang="en">{item.audio||item.text}</p><strong lang="en">{item.prompt} • {item.options[0].split("~")[0]}</strong><button onClick={()=>show(-1)}>{t("Back to plan","Volver al plan")}</button></>:
 item?<Question key={version+"-"+j} {...{item,t,Voice,submit}} index={mode*11+j} skill={names[skills(mode,j)]}/>:
 <Performance key={j} {...{t,Voice,rate,long,level}} n={j-items.length} code={mode}/>}
 </article></>;
}
function Question({item,t,Voice,submit,index,skill}:{item:Item;t:T;Voice:VoiceType;submit:(x:string)=>void;index:number;skill:string}){
 const [answer,input]=useState("");
 return <>
 <b>{skill} {item.part?(" · "+t("Part ","Parte ")+(item.part>4?item.part-4:item.part)):""}</b>
 {item.audio&&<><Voice text={item.audio} t={t}/><details><summary>{t("Adult • Read aloud twice","Adulto • Leer dos veces")}</summary><p lang="en">{item.audio}</p></details></>}
 {item.pic!==undefined&&<div className="sp-pic" role="img" aria-label={t("Park scene","Escena del parque")+" "+(item.pic+1)} style={{backgroundImage:"url("+strip+")",backgroundPosition:(item.pic%2?"right":"left")+" "+(item.pic<2?"top":"bottom")}}/>}
 {item.text&&<p className="ep-text" lang="en">{item.text}</p>}
 <h3 lang="en">{item.prompt}</h3>
 {item.options.length===1?<input autoCapitalize="off" autoComplete="off" spellCheck={false} autoCorrect="off" lang="en" aria-label={t("Answer","Respuesta")} value={answer} onChange={e=>input(e.target.value)}/>:ordered(item,index).map(x=><button key={x} lang="en" aria-pressed={answer===x} onClick={()=>input(x)}>{x}</button>)}
 <button className="ep-next" disabled={!answer.trim()} onClick={()=>submit(answer)}>{t("Confirm answer →","Confirmar respuesta →")}</button>
 </>;
}
function Performance({t,Voice,rate,long,level,n,code}:{t:T;Voice:VoiceType;rate:(x:string)=>void;long:boolean;level:number;n:number;code:number}){
 const [draft,edit]=useState(""),[review,set]=useState(false);
 const writing=!long&&n===0;
 const prompt=long?oral[n]:writing?forms[code].write:forms[code].speak;
 return <>
 <b>{writing?t("Writing","Escritura"):t("Speaking • Work with a partner","Habla • Practica con alguien")}</b>
 {long&&n<2&&<img src={strip} alt={t("The park story","La historia del parque")}/>}
 {long&&n===2&&<p>🪁　📖　🍎</p>}
 {writing&&level===7&&<p lang="en">{forms[code].text}</p>}
 <h3 lang="en">{prompt}</h3><Voice text={prompt} t={t}/>
 {writing&&<><textarea lang="en" aria-label={t("Draft","Borrador")} value={draft} onChange={e=>edit(e.target.value)}/>
 <small>{draft.trim()?draft.trim().split(/\s+/).length:0} {t("words • Draft clears when you leave. Paper is fine.","palabras • El texto se borra al salir. También puedes usar papel.")}</small></>}
 {!review?<button onClick={()=>set(true)}>{t("Ready for review","Listo para revisar")}</button>:<>
 <p>{t("Adult or teacher • Did the learner answer every part independently?","Adulto o docente • ¿Respondió todo sin ayuda?")}</p>
 <p>{writing?t("Check meaning, spelling and word order.","Revisa el significado, la ortografía y el orden."):t("Check understanding, clear speech and a relevant response. Allow thinking time.","Revisa comprensión, claridad y pertinencia. Dale tiempo para pensar.")}</p>
 {level>=4&&<p>{t("Look for connected ideas, appropriate tone and varied language. Ask for one supporting example.","Busca ideas conectadas, tono adecuado y lenguaje variado. Pide un ejemplo.")}</p>}
 <div className="ep-row"><button onClick={()=>rate("I")}>{t("Independent","Sin ayuda")}</button><button onClick={()=>rate("H")}>{t("Needs practice","Necesita práctica")}</button><button onClick={()=>rate("?")}>{t("Review later","Revisar después")}</button></div></>}
 </>;
}
