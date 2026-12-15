import {useCallback,useEffect,useRef,useState} from "react";
import {api,explain,language,levels,localLink,memory,QR,roomLink,tFor,workshop} from "./common";
import {teachingGroups} from "./followUp";
import {explanationFor,lessonTitle,stepsFor} from "./course";
import {question,score,type Board,type Plan,type Seat} from "./model";
import {SaveResult} from "./Reports";
import type {Vault} from "./vault";

export function Live({code,es,owner,vault}:{code:string;es:boolean;owner:string;vault:Vault}){
 const t=tFor(es);
 const [board,setBoard]=useState<Board>();
 const [error,setError]=useState(""),[ended,setEnded]=useState(false);
 // Resuming a locked or reloaded projector must never reveal seat results.
 const [project,setProject]=useState(()=>memory("project/"+code)==="qr");
 function toggleProjection(){
   memory("project/"+code,project?"":"qr");
   setProject(!project);
 }
 const [refresh,setRefresh]=useState(0),[busy,setBusy]=useState(false);
 const request=useRef(0),working=useRef(false);
 const sync=useCallback(async(action="board",details={})=>{
   if(!owner||ended||working.current)return;
   working.current=true;
   const n=++request.current;
   setBusy(true);
   try{
    const b=await api<Board>(action,owner,{code,...details});
    if(n!==request.current)return;
    setError("");
    if(action==="end"){
     memory("teacher/"+code,"");memory("project/"+code,"");if(memory("resume")===code)memory("resume","");
     setEnded(true);setBoard(undefined);
    }else{setBoard(b);setRefresh(Date.now());}
   }catch(e){
    if(n!==request.current)return;
    if(e instanceof Error&&["expired","denied"].includes(e.message)){
      if(memory("resume")===code)memory("resume","");
      memory("teacher/"+code,"");memory("project/"+code,"");setBoard(undefined);setEnded(true);
    }
    setError(explain(e,es));
   }finally{working.current=false;if(n===request.current)setBusy(false);}
 },[code,owner,es,ended]);
 useEffect(()=>{
  if(!owner||ended)return;
  const poll=()=>{if(!document.hidden)void sync();};
  const timer=window.setInterval(poll,10000);
  poll();document.addEventListener("visibilitychange",poll);
  return()=>{clearInterval(timer);document.removeEventListener("visibilitychange",poll);};
 },[sync,owner,ended]);
 const back=<a className="sch-btn" href={"/school/?lang="+language(es)}>{t("Back to lessons","Volver a las clases")}</a>;
 if(ended)return <section className="sch-card"><h2>{error||t("Class ended. Room results deleted.","Clase terminada. Resultados de la sala eliminados.")}</h2>{back}</section>;
 if(!owner)return <section className="sch-card"><h2>{t("Use the teacher's original tab to see this room.","Vuelve a la pestaña original para ver esta sala.")}</h2>{back}</section>;
 if(!board)return <section className="sch-card" role="status">{error||t("Opening your room…","Abriendo la sala…")} {error&&<button className="sch-btn" onClick={()=>sync()}>{t("Retry","Reintentar")}</button>}</section>;
 const plan={...board.plan,es},w=workshop(plan.lab);
 const rows=board.seats.map(seat=>({seat,...score(plan,seat.answers)}));
 const finished=rows.filter(r=>r.done);
 const hits=finished.reduce((n,r)=>n+r.right,0);
 const misses=new Map<string,number[]>(),hints=new Map<string,number[]>();
 for(const r of rows)for(const q of r.items)for(const [map,include] of [[misses,!q.passed],[hints,q.hint]] as const){
  if(include)map.set(q.prompt,[...map.get(q.prompt)??[],r.seat.num]);
 }
 const time=(n:number)=>new Date(n).toLocaleTimeString(language(es),{hour:"2-digit",minute:"2-digit",second:"2-digit"});
 function download(){
   const data=[
    es?["Lugar","Taller","Lección","Respuestas","Aciertos","Total","Pistas","Terminó","Siguiente nivel"]:["Seat","Workshop","Lesson","Answered","Correct","Total","Hints","Finished","Next level"],
    ...rows.map(r=>[r.seat.num,w.id,plan.lesson??1,r.items.length,r.right,plan.count,r.hints,r.done?1:0,r.done?levels(es)[r.level]:""])
   ];
   const url=URL.createObjectURL(new Blob(["\ufeff"+data.map(r=>r.join(",")).join("\r\n")],{type:"text/csv;charset=utf-8"}));
   const a=document.createElement("a");a.href=url;a.download="Nico-"+w.id+"-"+new Date().toISOString().slice(0,10)+".csv";a.click();
   setTimeout(()=>URL.revokeObjectURL(url),30000);
 }
 return <div className={"sch-board"+(project?" sch-project":"")}>
  <section className="sch-card sch-display">
   <div><small>{board.open?t("OPEN FOR STUDENTS","ENTRADA ABIERTA"):t("NEW JOINS PAUSED","ENTRADA EN PAUSA")}</small>
    <h1>{w.title[+es]}</h1><h3>{lessonTitle(plan,es)}</h3><p>{t("Scan or enter at nicos-world.com/school/","Escanea o escribe en nicos-world.com/school/")}</p>
    <strong data-room>{code.slice(0,4)} {code.slice(4)}</strong>
    <div className="sch-row"><button className="sch-btn sch-yellow" data-project aria-pressed={project} onClick={toggleProjection}>{project?t("Show private results","Ver resultados privados"):t("Project QR only","Proyectar solo QR")}</button>
    {!project&&<button className="sch-btn" data-lock disabled={busy} onClick={()=>sync("lock",{open:!board.open})}>{board.open?t("Pause entry","Pausar entrada"):t("Open entry","Abrir entrada")}</button>}</div>
    <p>{rows.length}/60 · {t("Closes at","Cierra a las")} {time(board.expires)}</p>
   </div>
   <QR es={es} href={roomLink(code,es)}/>
  </section>
  {error&&<p className="sch-sync" role="alert">{error}</p>}
  {!project&&<>
   <div className="sch-filter"><h2>{t("Class progress","Avance del grupo")}</h2>
    <button className="sch-btn" data-refresh disabled={busy} onClick={()=>sync()}>↻ {t("Refresh","Actualizar")} · {time(refresh)}</button></div>
   <div className="sch-stats">
    <div>{t("Joined","En clase")}<b>{rows.length}</b></div>
    <div>{t("Finished","Terminaron")}<b data-finished>{finished.length}</b></div>
    <div>{t("Average on finished checks","Promedio al terminar")}<b>{finished.length?Math.round(100*hits/(plan.count*finished.length))+"%":"—"}</b></div>
   </div>
   {finished.length>0&&<NextGroups plan={plan} seats={board.seats}/>}
   {rows.length>0?<div className="sch-columns">
    <section className="sch-card"><h2>{t("Results by seat","Resultados por lugar")}</h2>
     <p>{t("Open a seat to review answers. Save finished checks to a weekly report on this device.","Abre un lugar para revisar respuestas. Guarda las evaluaciones completas en un informe semanal en este dispositivo.")}</p>
     {rows.map(r=><details className="sch-seat" data-seat={r.seat.num} key={r.seat.num}>
      <summary>{t("Seat","Lugar")} {r.seat.num} · {r.done?t("Score","Aciertos")+" "+r.right+"/"+plan.count:t("Answered","Contestadas")+" "+r.items.length+"/"+plan.count} {r.done?"✓":""}</summary>
      {r.items.map(q=><p key={q.id}>{q.prompt}<br/><b>{q.passed?"✓ ":"✕ "}{q.options[q.choice]}</b>
        {!q.passed&&<> → {q.options[q.correct]}</>} {q.hint&&<em>· {t("Hint used","Con pista")}</em>}</p>)}
      {r.done&&<><a className="sch-btn" href={localLink({...plan,level:r.level,seed:(plan.seed+1)%10000})} target="_blank" rel="noopener noreferrer">{t("Next","Siguiente")} · {levels(es)[r.level]} ↗</a>
       <SaveResult vault={vault} es={es} code={code} plan={plan} seat={r.seat}/></>}
     </details>)}
    </section>
    <section className="sch-card"><h2>{t("What to revisit","Qué repasar")}</h2>
     {[[misses,t("Missed questions","Preguntas con errores")],[hints,t("Used hints","Usaron pistas")]].map(([map,label])=>{
       const groups=Array.from((map as Map<string,number[]>).entries()).sort((a,b)=>b[1].length-a[1].length);
       return <div key={String(label)}><h3>{String(label)}</h3>{groups.length?groups.map(([prompt,seats])=><p key={prompt}>{prompt}<br/><b>{t("Seats","Lugares")} · {seats.join(", ")}</b></p>):<p>—</p>}</div>;
     })}
     <p>{stepsFor(plan,es)[2]}</p>
    </section>
   </div>:<div className="sch-card"><h3>{t("Ready for your first student","Todo listo para recibir al grupo")}</h3>
    <p>{t("A seat appears here when a student joins. The board checks every 10 seconds.","Aparecerá un lugar cuando entre alguien. El tablero se actualiza cada 10 segundos.")}</p></div>}
   <div className="sch-row">
    <button className="sch-btn" disabled={!rows.length} data-export onClick={download}>{t("Download class CSV","Descargar CSV")}</button>
    <button className="sch-btn" onClick={()=>window.print()}>{t("Print results","Imprimir resultados")}</button>
    <button className="sch-btn sch-red" disabled={busy} data-end onClick={()=>{if(confirm(t("End this class and permanently delete its room results? Saved reports on this device will remain.","¿Terminar la clase y eliminar los resultados de la sala? Se conservarán los informes guardados en este dispositivo.")))void sync("end");}}>{t("End & delete room","Terminar y borrar sala")}</button>
   </div>
  </>}
 </div>;
}

function NextGroups({plan,seats}:{plan:Plan;seats:Seat[]}){
 const {es}=plan,t=tFor(es);
 const {groups,ready,working,next}=teachingGroups(plan,seats);
 const steps=stepsFor(plan,es);
 return <details className="sch-card sch-groups" data-teaching-groups>
   <summary>{t("Plan the next small groups","Organiza el trabajo en grupos pequeños")}</summary>
   <p>{t("One starting point per finished check. Listen to each explanation before regrouping.",
     "Un punto de partida por evaluación terminada. Escucha cada explicación antes de reagrupar.")}</p>
   {groups.map(({kind,id,seats})=>{
     const q=question(plan,id);
     return <article key={kind+id}>
       <h3>{kind==="revisit"?t("Model together","Resuelvan juntos"):t("Try without a hint","Intenten sin pista")} · {t("Seats","Lugares")} {seats.join(", ")}</h3>
       <b>{q.prompt}</b>
       <p>{kind==="revisit"?steps[2]:t("Cover the options. Have each student explain their answer before you reveal it.",
         "Tapa las opciones. Pide que cada estudiante explique su respuesta antes de revelarla.")}</p>
       <p><strong>{q.options[q.correct]}</strong> · {explanationFor(plan,id,es)??steps[4]}</p>
     </article>;
   })}
   {ready.length>0&&<article>
     <h3>{t("Apply it","Pónganlo en práctica")} · {t("Seats","Lugares")} {ready.join(", ")}</h3>
     <p>{steps[3]}</p>
     {next&&<a className="sch-btn" href={localLink(next)} target="_blank" rel="noopener noreferrer">{t("Next practice","Práctica siguiente")} · {lessonTitle(next,es)} →</a>}
   </article>}
   {working.length>0&&<p>{t("Still working","En curso")} · {working.join(", ")}</p>}
 </details>;
}
