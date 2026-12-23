import {useEffect,useState} from "react";
import {clean,mix,type T} from "./academyBank";
import {paper,type Task} from "./academyExams";
import {Hear,Mic} from "./AcademyAudio";
export type Run={plays?:Record<string,number>;part:number;end:number;answers:Record<string,string>;marks:Record<string,boolean>;late:boolean;help:boolean};
export type Runs=Record<string,Run>;
export function result(track:number,f:number,r:Run){
 const parts=paper(track,f);
 const rows=parts.map(({name,tasks},p)=>{
  let right=0,pending=0;
  tasks.forEach((task,i)=>{
   const id=p+"-"+i,value=r.answers[id];
   if(!value?.trim())return;
   if(task.oral||task.min){if(r.marks[id]===undefined)pending++;else if(r.marks[id])right++}
   else if(clean(value)===clean(task.key||task.options![0]))right++
  });
  return {name,right,pending,total:tasks.length}
 });
 return {rows,complete:r.part===parts.length,met:r.part===parts.length&&!r.late&&!r.help&&rows.every(x=>!x.pending&&x.right/x.total>=.8)}
}
export function Input({task,t,value,save,help,seed,timed=false,plays,onPlay}:{task:Task;t:T;value:string;save:(v:string)=>void;help:()=>void;seed:number;timed?:boolean;plays?:number;onPlay?:()=>void}){
 const words=value.trim().split(/\s+/).filter(Boolean).length;
 return <>
 {task.pic&&<div className="ac-pic">{task.pic}</div>}
 {task.text&&<p lang="en">{task.text}</p>}
 {task.lines&&<Hear lines={task.lines} t={t} help={help} limit={timed?2:0} plays={plays} onPlay={onPlay}/>}
 <h4 lang="en">{task.q}</h4>
 {task.oral?<><Mic t={t}/><button aria-pressed={!!value} onClick={()=>save(value?"":"✓")}>{value} {t("Partner heard me","Mi compañero me escuchó")}</button></>:task.options?mix(task.options,seed).map(x=><button className="ac-choice" key={x} aria-pressed={value===x} onClick={()=>save(x)}>{x}</button>):<>
 {task.min&&task.min>1?<><textarea rows={6} aria-label={t("Draft","Borrador")} value={value} onChange={e=>save(e.target.value)} spellCheck={false}/><small>{words} {t("words","palabras")} • {task.min}{task.max?"–"+task.max:"+"}</small></>:<input aria-label={t("Answer","Respuesta")} autoComplete="off" autoCorrect="off" autoCapitalize="none" spellCheck={false} value={value} onChange={e=>save(e.target.value)}/>}
 </>}
 </>
}
const fresh=():Run=>({part:0,end:0,answers:{},marks:{},late:false,help:false});
export default function Papers({track,t,runs,save}:{track:number;t:T;runs:Runs;save:(runs:Runs)=>void}){
 const [f,form]=useState(0),[i,go]=useState(0),[now,tick]=useState(Date.now),[confirm,ask]=useState(false);
 const parts=paper(track,f),r=runs[f]||fresh(),p=r.part,part=parts[p],id=p+"-"+i,seconds=Math.max(0,Math.ceil((r.end-now)/1000));
 function patch(x:Partial<Run>){save({...runs,[f]:{...r,...x}})}
 useEffect(()=>{if(!r.end)return;const h=setInterval(()=>tick(Date.now()),500);return ()=>clearInterval(h)},[r.end]);
 function submit(){patch({part:p+1,end:0,late:r.late||Date.now()>=r.end});go(0);ask(false)}
 const score=!part?result(track,f,r):null;
 return <section>
 <div className="ac-row">{Array.from({length:10},(_,j)=><button key={j} aria-pressed={f===j} onClick={()=>{form(j);go(0);ask(false);tick(Date.now())}}>{j+1}{runs[j]?.part===parts.length?" ✓":runs[j]?.end?" ◷":""}</button>)}</div>
 <small>{t("Independent timed practice. Familiar items and simplified tasks recur. Not a Cambridge score.","Práctica con reloj. Se repiten tareas simplificadas y conocidas. Sin calificación oficial.")}</small>
 {score?<><h4>{t("Family review","Revisión familiar")}</h4>
 {score.rows.map((x,j)=><p key={j}>{t(x.name[0],x.name[1])} {x.right}/{x.total} · {t("Pending","Pendientes")} {x.pending}</p>)}
 <strong>{r.help||r.late?t("Assisted or over time","Con ayuda o fuera de tiempo"):score.met?t("Practice target met","Meta de práctica lograda"):t("Check answers and review","Revisa las respuestas")}</strong>
 <small>{t("Adult only • Check the message, organisation, range and accuracy. For speech, check clarity and interaction. If you missed the answer, leave it pending.","Solo adultos • Evalúa mensaje, orden, variedad y precisión. Al hablar, claridad e interacción. Si no escuchaste, deja pendiente.")}</small>
 {parts.map((s,j)=><details key={j}><summary>{t(s.name[0],s.name[1])}</summary>{s.tasks.map((a,k)=>{
  const key=j+"-"+k,v=r.answers[key];
  return <article key={k}><p>{a.text||a.lines?.join(" ")} {a.pic} {a.q}</p><b>{v||"—"}</b>
  {a.hint&&<p>{t("Example","Ejemplo")} • {a.hint}</p>}
  {a.oral||a.min?v?.trim()&&<div className="ac-row">{[true,false].map(m=><button key={+m} aria-pressed={r.marks[key]===m} onClick={()=>patch({marks:{...r.marks,[key]:m}})}>{m?t("Meets task","Cumple"):t("Practise","Practicar")}</button>)}</div>:<p>✓ {a.key||a.options?.[0]}</p>}</article>
 })}</details>)}</>:!r.end?<><h4>{t("Form","Serie")} {f+1}</h4>
 {parts.map((a,j)=><p key={j}>{j<p?"✓ ":j===p?"▶ ":""}{t(a.name[0],a.name[1])} • {a.tasks.length} {t("tasks","tareas")} · {a.minutes} min {t("total","en total")}</p>)}
 <small>{t("Take breaks between sections. The clock keeps running when you leave. Drafts stay in this browser. Use a partner for speaking. Showing scripts marks this form assisted.","Descansa entre secciones. El reloj sigue aunque salgas. Los textos se guardan en este navegador. Habla en pareja. Ver guiones cuenta como ayuda.")}</small>
 <button onClick={()=>{tick(Date.now());patch({end:Date.now()+part.minutes*60000})}}>{t("Start","Empezar")} • {t(part.name[0],part.name[1])}</button></>:<>
 <h4>{t(part.name[0],part.name[1])} · {i+1}/{part.tasks.length} · {Math.floor(seconds/60)}:{String(seconds%60).padStart(2,"0")}</h4>
 {!seconds?<button onClick={submit}>{t("Time up • Submit","Tiempo agotado • Entregar")}</button>:<>
 <Input key={id+":"+f} task={part.tasks[i]} t={t} timed plays={r.plays?.[id]} onPlay={()=>patch({plays:{...r.plays,[id]:(r.plays?.[id]||0)+1}})} value={r.answers[id]||""} seed={i+f*73} help={()=>patch({help:true})} save={v=>{if(Date.now()<r.end)patch({answers:{...r.answers,[id]:v}})}}/>
 <div className="ac-row"><button disabled={!i} onClick={()=>{go(i-1);ask(false)}}>←</button>
 {i<part.tasks.length-1?<button onClick={()=>go(i+1)}>{t("Next","Siguiente")} →</button>:<button onClick={()=>confirm?submit():ask(true)}>{confirm?t("Confirm final submission","Confirmar entrega definitiva"):t("Submit section","Entregar sección")}</button>}</div>
 <small>{part.tasks.filter((_,j)=>!r.answers[p+"-"+j]?.trim()).length} {t("unanswered","sin responder")}</small></>}
 </>}
 </section>
}
