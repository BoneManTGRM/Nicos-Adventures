import {useEffect,useState} from "react";
import {createPortal,flushSync} from "react-dom";
import {explanationFor,stepsFor,lessonTitle,questionsFor,validLesson} from "./course";
import {bank} from "./bank";
import {language,levels,localLink,params,QR,tFor,workshop} from "./common";
import {local,score,validPlan,type Plan,type Seat} from "./model";
import {reportPrefix as prefix,readReport,removeReport,saveReport,type Vault} from "./vault";
import "./reports.css";

const change="nico-report-change";
const books=Array.from({length:60},(_,i)=>i+1);
const dayMs=86400000;
// Count calendar days, including days with 23 or 25 hours, in the teacher's time zone.
function today(){
 const now=new Date();
 return Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/dayMs;
}
function dateText(day:number,es:boolean,year=false){
 return new Date(day*dayMs).toLocaleDateString(language(es),{timeZone:"UTC",day:"numeric",month:"short",year:year?"numeric":undefined});
}

// Retain the bank indexes of the actual adaptive questions and answers, not
// the room, its shuffle seed, or the order in which students joined.
type Row={id:number;pick:number;hint:boolean};
type Entry={lesson?:number;day:number;book:number;lab:Plan["lab"];level:number;next:number;rows:Row[]};
type Saved=Entry&{key:string;sealed:string};
function parse(raw:string|null):Entry|null{
 if(!raw)return null;
 try{
  const e:Entry=JSON.parse(raw);
  if(!books.includes(e.book)||!Number.isInteger(e.day)||e.day<0||e.day>100000||
     typeof e.lab!=="string"||!Object.hasOwn(bank,e.lab)||!validLesson(e)||![0,1,2].includes(e.level)||
     ![0,1,2].includes(e.next)||!Array.isArray(e.rows)||![3,5].includes(e.rows.length))return null;
  return e.rows.every(r=>Number.isInteger(r.id)&&!!questionsFor(e)[r.id]&&[0,1,2].includes(r.pick)&&typeof r.hint==="boolean")?e:null;
 }catch{return null;}
}
async function resultKey(code:string,seat:number){
 const value=new TextEncoder().encode(prefix+code.toUpperCase()+"/"+seat);
 const hash=await crypto.subtle.digest("SHA-256",value);
 return prefix+Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,"0")).join("");
}
function listen(refresh:()=>void){
 function storage(event:StorageEvent){if(!event.key||event.key.startsWith(prefix))refresh();}
 window.addEventListener("storage",storage);
 window.addEventListener(change,refresh);
 window.addEventListener("pageshow",refresh);
 return ()=>{
  window.removeEventListener("storage",storage);
  window.removeEventListener(change,refresh);
  window.removeEventListener("pageshow",refresh);
 };
}
type SaveProps={vault:Vault;es:boolean;code:string;seat:Seat;plan:Plan};
export function SaveResult(props:SaveProps){
 const {code,seat,plan}=props;
 if(!code||!validPlan(plan)||seat.answers.length!==plan.count)return null;
 return <FileResult key={code+"-"+seat.num} {...props}/>;
}
function FileResult({vault,es,code,seat,plan}:SaveProps){
 const t=tFor(es);
 const [book,setBook]=useState(0);
 const [key,setKey]=useState("");
 const [saving,setSaving]=useState(false);
 const [saved,setSaved]=useState(0);
 const [failed,setFailed]=useState(false);
 useEffect(()=>{
  let active=true;
  resultKey(code,seat.num).then(k=>{if(active)setKey(k);}).catch(()=>{if(active)setFailed(true);});
  return ()=>{active=false;};
 },[code,seat.num]);
 useEffect(()=>{
  if(!key)return;
  let revision=0;
  async function read(){
    const current=++revision;
    try{
      const record=await readReport(localStorage,vault,key);
      if(current===revision)setSaved(parse(record?.raw??null)?.book??0);
    }catch{if(current===revision)setFailed(true);}
  }
  void read();
  const close=listen(read);
  return ()=>{revision++;close();};
 },[key,vault]);
 async function save(){
  if(saving||!key||!books.includes(book))return;
  setSaving(true);
  try{
    const prior=parse((await readReport(localStorage,vault,key))?.raw??null);
    if(prior){setSaved(prior.book);return;}
    const result=score(plan,seat.answers);
    const record:Entry={
     day:today(),book,lab:plan.lab,lesson:plan.lesson,level:plan.level,next:result.level,
     rows:result.items.map(q=>({id:q.id,pick:(q.choice-q.correct+3)%3,hint:q.hint}))
    };
    await saveReport(localStorage,vault,key,JSON.stringify(record));
    setSaved(book);
    setFailed(false);
    window.dispatchEvent(new Event(change));
  }catch{setFailed(true);}finally{setSaving(false);}
 }
 return <div className="sch-rep sch-rep-save">
   {saved?<div role="status" className="sch-rep-flex" data-report-saved={saved}>
      <b>✓ {t("Saved to book ","Guardado en la libreta ")}{saved}</b>
      <a href={"/school/?reports&book="+saved+"&lang="+language(es)} target="_blank" rel="noopener noreferrer">{t("Open report","Abrir informe")} ↗</a>
    </div>:<>
     <b>{t("Weekly reports","Informes semanales")}</b>
     <p>{t("Seat numbers change with join order. Choose the same book for this child each time. Use a different number for each child, even across classes.","Los lugares cambian según el orden de llegada. Elige siempre la misma libreta para cada estudiante. Usa números distintos incluso en grupos diferentes.")}</p>
     <div className="sch-rep-flex">
       <label>{t("Book number","N.º de libreta")}
         <select data-save-book disabled={saving} value={book} onChange={e=>setBook(Number(e.target.value))}>
           <option value={0} disabled>{t("Choose","Elegir")}</option>
           {books.map(n=><option key={n} value={n}>{n}</option>)}
         </select>
       </label>
       <button type="button" className="sch-btn sch-yellow" data-save-result disabled={!book||!key||saving} onClick={save}>{t("Save result","Guardar resultado")}</button>
     </div>
     <small>{t("Encrypted in this browser only. Lock the teacher view before sharing the device.","Se guarda cifrado solo en este navegador. Bloquea la vista docente antes de compartir el dispositivo.")}</small>
     {failed&&<p role="alert">{t("Couldn’t save. Check browser storage and available space.","No se pudo guardar. Revisa el almacenamiento del navegador y el espacio disponible.")}</p>}
   </>}
 </div>;
}

async function readAll(vault:Vault){
 const list:Saved[]=[];
 let skipped=0;
 try{
  for(const key of Object.keys(localStorage).filter(k=>k.startsWith(prefix))){
    try{
      const record=await readReport(localStorage,vault,key);
      if(!record)continue;
      const entry=parse(record.raw);
      if(entry)list.push({...entry,key,sealed:record.sealed});
      else skipped++;
    }catch{skipped++;}
  }
  return {list:list.sort((a,b)=>b.day-a.day),skipped,blocked:false};
 }catch{return {list:[],skipped:0,blocked:true};}
}
function right(rows:Row[]){return rows.filter(r=>r.pick===0).length;}
function hints(rows:Row[]){return rows.filter(r=>r.hint).length;}
type SheetProps={es:boolean;book:number;period:string;checks:Saved[];remove?:(entry:Saved)=>void};
function Sheet({es,book,period,checks,remove}:SheetProps){
 const t=tFor(es),lang=+es;
 const all=checks.flatMap(c=>c.rows);
 const correct=right(all);
 const helped=all.filter(r=>r.hint&&r.pick===0).length;
 const bars=[
   {label:t("Correct on my own","Aciertos sin pista"),n:correct-helped},
   {label:t("Correct with a hint","Aciertos con pista"),n:helped},
   {label:t("To revisit","Por repasar"),n:all.length-correct}
 ];
 // Prefer a check with the greatest fraction to revisit, then the most hints.
 const focus=checks.reduce((a,b)=>{
   const diff=right(a.rows)/a.rows.length-right(b.rows)/b.rows.length;
   return diff>0||(diff===0&&hints(a.rows)<hints(b.rows))?b:a;
 });
 const lab=workshop(focus.lab);
 const practice=localLink({lab:focus.lab,lesson:focus.lesson,level:focus.next,es,count:3,seed:focus.day%10000});
 return <article className="sch-rep-sheet" lang={language(es)}>
   <div className="sch-rep-banner">
    <div>
     <small>Nico Labs · {t("Family report","Informe familiar")}</small>
     <h2>{t("Book ","Libreta ")}{book}</h2>
     <b>{period}</b>
    </div>
    {remove&&<button type="button" className="sch-btn sch-yellow" data-print-report onClick={()=>window.print()}>{t("Print","Imprimir")}</button>}
   </div>
   <div className="sch-rep-figures">
     <span><b>{checks.length}</b>{t("Checks","Evaluaciones")}</span>
     <span data-report-score><b>{correct}/{all.length}</b>{t("Correct","Aciertos")}</span>
     <span><b>{hints(all)}</b>{t("Hints used","Pistas usadas")}</span>
   </div>
   <div className="sch-rep-bars">
    <div aria-hidden="true">{bars.map(({n},i)=><i key={i} data-band={i} style={{flex:n}}/>)}</div>
    {bars.map(({label,n},i)=><span key={i}><i data-band={i}/>{label} <b>{n}</b></span>)}
   </div>
   <div className="sch-rep-home">
     <div><small>{t("Try this together","Para hacer en familia")}</small>
       <h3>{lab.title[lang]} · {lessonTitle(focus,es)}</h3>
       <p>{stepsFor(focus,es)[1]}</p>
       {remove&&<a href={practice} target="_blank" rel="noopener noreferrer">{t("Open practice","Abrir práctica")} ↗</a>}
       <p>{t("Scan for 3 practice questions. No class code needed.","Escaneen para practicar con 3 preguntas. No necesitan un código de clase.")}</p>
     </div>
     <div className="sch-rep-qr"><QR href={practice} es={es}/></div>
   </div>
   <h3>{t("What we worked on","Lo que practicamos")}</h3>
   {checks.map(entry=>{
     const {day,lab,level,rows}=entry;
     const [goal,,experiment,create]=stepsFor(entry,es);
     const review=rows.filter(r=>r.pick||r.hint);
     return <section className="sch-rep-check" key={entry.key} data-report-check>
       <div className="sch-rep-flex">
        <div>
          <small>{dateText(day,es)} · {levels(es)[level]}</small>
          <h4>{workshop(lab).title[lang]} · {lessonTitle(entry,es)}</h4>
        </div>
        <b>{right(rows)}/{rows.length} · {t("Hints","Pistas")} {hints(rows)}</b>
       </div>
       <p>{goal}</p>
       {!!review.length&&<ol>
        {review.map(({id,pick,hint})=>{
          const [prompt,answer,...others]=questionsFor(entry)[id].split("|").map(s=>local(s,es));
          const why=explanationFor(entry,id,es);
          return <li key={id} data-review={pick?"miss":"hint"}>
            <b>{prompt}</b> {hint&&<em>{t("Hint used","Con pista")}</em>}
            {pick!==0&&<div>{t("I chose","Elegí")} · {others[pick-1]}</div>}
            <div>{t("Correct answer","Respuesta correcta")} · <strong>{answer}</strong></div>
            {why&&<div>{why}</div>}
          </li>;
        })}
       </ol>}
       <p className="sch-rep-try"><b>{t("Next step","Siguiente paso")}</b> · {review.length?experiment:create}</p>
       {remove&&<button type="button" className="sch-rep-delete" data-remove-check onClick={()=>remove(entry)}>{t("Remove this result","Borrar este resultado")}</button>}
     </section>;
   })}
 </article>;
}

export function Reports({es,vault}:{es:boolean;vault:Vault}){
 const t=tFor(es);
 const [db,setDb]=useState<Awaited<ReturnType<typeof readAll>>>();
 const [book,setBook]=useState(()=>{
   const requested=Number(params.get("book"));
   return books.includes(requested)?requested:0;
 });
 const [end,setEnd]=useState(today);
 const [week,setWeek]=useState(0);
 const [printing,setPrinting]=useState(false);
 const [failed,setFailed]=useState(false);
 useEffect(()=>{
   let revision=0;
   async function refresh(){
     const current=++revision;
     const records=await readAll(vault);
     if(current!==revision)return;
     setDb(records);
     setBook(old=>old||records.list[0]?.book||1);
     setEnd(today());
   }
   void refresh();
   const close=listen(refresh);
   const timer=setInterval(()=>setEnd(today()),60000);
   const print=()=>flushSync(()=>setPrinting(true));
   const done=()=>setPrinting(false);
   window.addEventListener("focus",refresh);
   window.addEventListener("beforeprint",print);
   window.addEventListener("afterprint",done);
   return ()=>{
     revision++;close();clearInterval(timer);
     window.removeEventListener("focus",refresh);
     window.removeEventListener("beforeprint",print);
     window.removeEventListener("afterprint",done);
   };
 },[vault]);
 if(!db)return <p role="status">{t("Opening reports…","Abriendo informes…")}</p>;
 const {list,skipped}=db;
 const saved=db.list.filter(entry=>entry.book===book);
 const oldest=saved[saved.length-1]?.day??end;
 const page=Math.min(week,Math.max(0,Math.floor((end-oldest)/7)));
 const last=end-page*7;
 const interval=(endDay:number)=>dateText(endDay-6,es,true)+" – "+dateText(endDay,es,true);
 const period=interval(last);
 const checks=saved.filter(c=>c.day>=last-6&&c.day<=last);
 const weeks=[...new Set(saved.filter(e=>e.day<=end).map(e=>Math.floor((end-e.day)/7)))];
 const any=list.length>0;
 const inUse=new Set(db.list.map(c=>c.book));
 function erase(which:Saved|"book"|"all"){
   const ask=which==="all"?t("Erase all readable reports for every book in this browser?","¿Borrar los informes legibles de todas las libretas de este navegador?"):
    which==="book"?t("Erase all weeks for book ","¿Borrar todas las semanas de la libreta ")+book+"?":
    t("Remove this result from book ","¿Borrar este resultado de la libreta ")+book+"?";
   if(!window.confirm(ask))return;
   try{
     const selected=which==="all"?list:which==="book"?saved:[which];
     for(const c of selected)removeReport(localStorage,vault,c.key,c.sealed);
     setFailed(false);
   }catch{setFailed(true);}
   window.dispatchEvent(new Event(change));
 }
 function select(n:number){
  setBook(n);setWeek(0);
  const url=new URL(location.href);
  url.searchParams.set("book",String(n));
  history.replaceState(null,"",url);
 }
 const sheet={es,book,period,checks};
 return <div className="sch-rep sch-rep-page">
   <h1>{t("Weekly reports","Informes semanales")}</h1>
   <div className="sch-card sch-rep-controls">
     <div className="sch-rep-flex">
       <label>{t("Book number","N.º de libreta")}
         <select value={book} data-report-book onChange={e=>select(Number(e.target.value))}>
           {books.map(n=><option key={n} value={n}>{n}{inUse.has(n)?" · "+t("Saved","Guardada"):""}</option>)}
         </select>
       </label>
       <span>{t("Books in use","Libretas en uso")} · {inUse.size}/60</span>
     </div>
     <div className="sch-rep-week">
       <button type="button" className="sch-btn" aria-label={t("Previous week","Semana anterior")} disabled={last-6<=oldest} data-week-prev onClick={()=>setWeek(page+1)}>‹</button>
       <div aria-live="polite"><b>{page?t("Earlier week","Semana anterior"):t("Last 7 days","Últimos 7 días")}</b><span>{period}</span></div>
       <button type="button" className="sch-btn" aria-label={t("Next week","Semana siguiente")} disabled={!page} data-week-next onClick={()=>setWeek(page-1)}>›</button>
     </div>
     {weeks.length>2&&<label>{t("Weeks with results","Semanas con resultados")}
       <select data-report-week value={checks.length?page:""} onChange={e=>setWeek(Number(e.target.value))}>
         {!checks.length&&<option value="" disabled>{t("Choose a week","Elige una semana")}</option>}
         {weeks.map(n=><option key={n} value={n}>{interval(end-n*7)}</option>)}
       </select>
     </label>}
     {!!page&&<button type="button" className="sch-btn" onClick={()=>setWeek(0)}>{t("Back to today","Volver a hoy")}</button>}
     <small>{t("Grouped by save date in this browser. Only print the selected book for its family.","Se agrupan por fecha de guardado en este navegador. Imprime la libreta seleccionada solo para su familia.")}</small>
   </div>
   {db.blocked?<div className="sch-card" role="alert">{t("Allow browser storage to view saved results.","Permite el almacenamiento del navegador para ver los resultados.")}</div>:
     checks.length?<div className="sch-card"><Sheet {...sheet} remove={erase}/></div>:
     <div className="sch-card sch-rep-empty" data-empty-report>
       <img src="/orbit.svg" alt="" width="68" height="68"/>
       <h2>{t("No results for this week","Sin resultados esta semana")}</h2>
       {saved.length>0?<button type="button" className="sch-btn sch-yellow" onClick={()=>setWeek(Math.max(0,Math.floor((end-saved[0].day)/7)))}>{t("See latest saved week","Ver última semana guardada")}</button>:
        <>
         <p>{t("In a live class, open a seat after the child finishes. Choose a book number and save the result. Reuse that book for the same child each time.","En una clase en vivo, abre el lugar cuando el estudiante termine. Elige una libreta y guarda el resultado. Usa siempre la misma libreta para cada estudiante.")}</p>
         {!db.list.length&&<a href={"/school/?lang="+language(es)} className="sch-btn sch-yellow">{t("Choose a lesson","Elegir clase")} →</a>}
        </>}
     </div>}
   <div className="sch-card sch-rep-manage">
     <b>{t("On this device","En este dispositivo")}</b>
     <p>{t("These results are encrypted in this browser. Keep the number list separately. Clearing site data removes the reports.","Estos resultados se guardan cifrados en este navegador. Guarda la lista de números por separado. Al borrar los datos del sitio se eliminan los informes.")}</p>
     {!!db.skipped&&<p role="alert">{t("Unreadable results skipped","Resultados que no se pudieron leer")} · {db.skipped}</p>}
     {failed&&<p role="alert">{t("Could not remove these results.","No se pudieron borrar estos resultados.")}</p>}
     {any&&<div className="sch-rep-flex">
       {!!saved.length&&<button type="button" className="sch-rep-delete" data-clear-book onClick={()=>erase("book")}>{t("Clear book ","Vaciar libreta ")}{book}</button>}
       <button type="button" className="sch-rep-delete" data-clear-reports onClick={()=>erase("all")}>{skipped?t("Clear readable reports","Borrar informes legibles"):t("Clear all reports","Borrar todos los informes")}</button>
     </div>}
   </div>
   {printing&&checks.length>0&&createPortal(<div className="sch-rep sch-rep-paper"><Sheet {...sheet}/></div>,document.body)}
 </div>;
}
