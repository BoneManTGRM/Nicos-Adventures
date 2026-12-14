import { useEffect, useRef, useState } from "react";
import { createPortal, flushSync } from "react-dom";
import { books, readingScore } from "./fluencyBooks";
import "./fluency.css";

const photos=import.meta.glob<string>("../assets/atlas/nl-story-*.webp",{eager:true,query:"?url",import:"default"});
const art=(book:number)=>photos["../assets/atlas/nl-story-"+(book+1)+".webp"];
const clock=(ms:number)=>Math.floor(ms/60000)+":"+String(Math.floor(ms/1000)%60).padStart(2,"0");
type Stage="ready"|"running"|"paused"|"review"|"check"|"summary";
type RecordRow={
  index:number; lang:number; seconds:number; count:number; correct:number; errors:number[]; stamp:string; expression:number;
};
const styleLabels=[["Not rated","Sin evaluar"],["One word at a time","Palabra por palabra"],["In phrases","Por frases"],["With expression","Con expresión"]];

function Results({rows,es}:{rows:RecordRow[];es:boolean}){
  const t=(en:string,mx:string)=>es?mx:en;
  return <div className="flu-results">
    {rows.map(({index,lang,seconds,count,correct,errors,stamp,expression},i)=>{
      const words=books[index].passage[lang].split(" ");
      const score=readingScore(count,errors,seconds);
      return <section key={i}>
        <strong>{i+1}. {books[index].title[lang]} · {lang?"ES":"EN"}</strong>
        <small>{stamp} · {count}/{words.length} {t("words","palabras")} · {seconds.toFixed(1)} s</small>
        <div>{score.rate??"—"} {t("correct words/min","palabras correctas/min")} · {score.accuracy??"—"}% · {t("Meaning","Comprensión")} {correct}/2</div>
        <div>{styleLabels[expression][+es]}{errors.length>0&&" · "+t("Practice ","Practica ")+errors.map(n=>words[n].replace(/[^\p{L}]/gu,"")).join(", ")}</div>
      </section>;
    })}
  </div>;
}

export default function Fluency({es}:{es:boolean}){
  const [index,setIndex]=useState(0);
  const [stage,setStage]=useState<Stage>("ready");
  const [language,setLanguage]=useState(+es);
  const [minute,setMinute]=useState(false);
  const [ms,setMs]=useState(0);
  const [misses,setMisses]=useState<number[]>([]);
  const [count,setCount]=useState(0);
  const [markLast,setMarkLast]=useState(false);
  const [expression,setExpression]=useState(0);
  const [answers,setAnswers]=useState<number[]>([]);
  const [rows,setRows]=useState<RecordRow[]>([]);
  const [print,setPrint]=useState(false);
  const [large,setLarge]=useState(false);
  const started=useRef(0),before=useRef(0);
  const top=useRef<HTMLDivElement>(null), quiz=useRef<HTMLDivElement>(null);
  const t=(en:string,mx:string)=>es?mx:en;
  const ready=stage==="ready",running=stage==="running",paused=stage==="paused",review=stage==="review",summary=stage==="summary";
  const lang=ready?+es:language,book=books[index],words=book.passage[lang].split(" ");
  const msShown=minute&&running ? Math.max(0,60000-Math.floor(ms/1000)*1000) : ms;
  const score=readingScore(count,misses,ms/1000);
  const correct=answers.filter((answer,i)=>book.quiz[i][4]===answer).length;
  const display=(type:"top"|"quiz")=>requestAnimationFrame(()=>{
    const el=type==="top"?top.current:quiz.current;
    el?.focus({preventScroll:true});
    el?.scrollIntoView({block:"start"});
  });

  useEffect(()=>{
    if(!running)return;
    function update(){
      const now=before.current+performance.now()-started.current;
      if(minute&&now>=60000){
        setMs(60000);setStage("review");setMarkLast(true);setCount(0);
        display("top");
      }else{
        setMs(now);
        if(document.hidden){before.current=now;setStage("paused");}
      }
    }
    const timer=window.setInterval(update,125);
    document.addEventListener("visibilitychange",update);
    return ()=>{window.clearInterval(timer);document.removeEventListener("visibilitychange",update);};
  },[running,minute]);

  useEffect(()=>{
    const done=()=>setPrint(false);
    window.addEventListener("afterprint",done);
    return ()=>window.removeEventListener("afterprint",done);
  },[]);

  function reset(){
    setStage("ready");setMisses([]);setMs(0);setCount(0);setAnswers([]);setMarkLast(false);setExpression(0);
    before.current=0;display("top");
  }
  function start(){
    if(ready){setLanguage(+es);before.current=0;display("top");}
    started.current=performance.now();setStage("running");
  }
  function stop(pause:boolean){
    const elapsed=running?before.current+performance.now()-started.current:before.current;
    const ended=minute&&elapsed>=60000;
    const value=ended?60000:elapsed;
    setMs(value);
    if(pause&&!ended){before.current=value;setStage("paused");return;}
    setCount(ended?0:words.length);setMarkLast(ended);
    setStage("review");display("top");
  }
  function toggle(i:number){
    if(review&&markLast){setCount(i+1);setMarkLast(false);return;}
    if(!running&&!review&&!paused)return;
    setMisses(old=>old.includes(i)?old.filter(w=>i!==w):[...old,i]);
  }
  function complete(){
    const errors=misses.filter(i=>i<count).sort((a,b)=>a-b);
    setRows(old=>[...old,{index,lang,seconds:ms/1000,count,correct,errors,expression,
      stamp:new Date().toLocaleDateString(es?"es-MX":"en-US")}]);
    setStage("summary");display("top");
  }

  return <div className="nl-fluency" ref={top} tabIndex={-1} data-flu-stage={stage}>
    {ready&&<>
      <div className="flu-level">
        {Array.from({length:3},(_,i)=><button type="button" key={i} aria-pressed={Math.floor(index/2)===i}
          data-flu-level={i+1} onClick={()=>setIndex(2*i)}>{t("Level","Nivel")} {i+1}</button>)}
      </div>
      <nav className="flu-books" aria-label={t("Select a passage","Elige un texto")}>
        {[0,1].map(n=>{
          const k=index-index%2+n;
          return <button type="button" key={k} data-flu-book={k} aria-pressed={index===k} onClick={()=>setIndex(k)}>
            <img src={art(k)} alt=""/><strong>{books[k].title[lang]}</strong>
            <span>{books[k].passage[lang].split(" ").length} {t("words","palabras")}</span>
          </button>;
        })}
      </nav>
    </>}
    {summary&&<div className="flu-finish">
      <img src={art(index)} alt=""/>
      <div><small>{t("Reading complete","Lectura completa")}</small>
        <h3>{book.title[lang]}</h3>
        <b>{t("Comprehension","Comprensión")} {correct}/2</b>
      </div>
    </div>}
    <div className="flu-layout">
      <div className="flu-read">
        {!summary&&<div className="flu-bar">
          {ready?<><label>
            <select data-flu-duration aria-label={t("Reading time","Tiempo de lectura")} value={minute?"minute":"all"} onChange={e=>setMinute(e.target.value==="minute")}>
              <option value="all">{t("Whole story","Texto completo")}</option>
              <option value="minute">{t("One minute","Un minuto")}</option>
            </select>
          </label><button type="button" data-flu-start className="flu-start" onClick={start}>▶︎ {t("Start","Iniciar")}</button></>:<>
            <strong role="timer">{minute&&running?t("Left ","Faltan "):""}{clock(msShown)}</strong>
            {(running||paused)&&<>
              <button type="button" data-flu-pause onClick={()=>running?stop(true):start()}>{running?t("Pause","Pausa"):t("Resume","Seguir")}</button>
              <button type="button" className="flu-done" data-flu-stop onClick={()=>stop(false)}>{t("Stop","Terminar")}</button>
            </>}
            {review&&<button type="button" data-flu-last aria-pressed={markLast} onClick={()=>setMarkLast(!markLast)}>
              {markLast?t("Cancel","Cancelar"):t("Set last word","Última palabra")}</button>}
            {stage==="check"&&<span>{t("Read to the end","Lee hasta el final")}</span>}
          </>}
        </div>}
        {review&&<div className="flu-end">
          <p role="status">{markLast?t("Tap the last word reached, even if missed.","Toca la última palabra leída, aunque haya un error."):
            count===0?t("Choose the last word reached.","Elige la última palabra leída."):
            t("Last word","Última palabra")+" · "+count+" · "+words[count-1]}</p>
          {(markLast||count!==words.length)&&<button type="button" data-flu-all onClick={()=>{setCount(words.length);setMarkLast(false);}}>
            {t("Finished all","Leí todo")}</button>}
        </div>}
        {!summary&&<div className="flu-text" data-large={large} lang={lang?"es-MX":"en"}>
          <header><h3>{book.title[lang]}</h3>
            <button lang={es?"es-MX":"en"} type="button" aria-pressed={large} aria-label={t("Large type","Letra grande")} onClick={()=>setLarge(!large)}>A+</button>
          </header>
          <p>{words.map((word,i)=><span key={i}>
            {ready||stage==="check"?<span className="flu-token">{word}</span>:
            <button type="button" data-flu-word={i} aria-pressed={misses.includes(i)} data-finish={review&&count===i+1}
              disabled={review&&!markLast&&i>=count} onClick={()=>toggle(i)}>{word}</button>}{" "}
          </span>)}</p>
        </div>}
        {summary&&<>
          <div className="flu-metrics">
            <div><b>{score.rate??"—"}</b>{t("correct / min","correctas / min")}</div>
            <div><b>{score.accuracy}%</b>{t("accuracy","precisión")}</div>
            <div><b>{(ms/1000).toFixed(1)} s</b>{t("time","tiempo")}</div>
          </div>
          <p>{score.right}/{count} {t("words correct.","palabras correctas.")} {styleLabels[expression][+es]}</p>
          {ms<30000&&<small>{t("Short read. The rate is a rough estimate.","Lectura breve. El ritmo es aproximado.")}</small>}
          <p className="flu-call">{score.missed?
            t("Read these words together, then try the sentence again.","Lean estas palabras juntos. Luego repitan la oración."):
            t("Try a new voice for each character as you read.","Prueba una voz distinta para cada personaje al leer.")}</p>
          <div className="flu-practice">{[...new Set(misses.filter(i=>i<count).map(i=>words[i].replace(/[^\p{L}]/gu,"")))].map(word=><b key={word}>{word}</b>)}</div>
          <button type="button" className="flu-start" data-flu-reset onClick={reset}>{t("Read again","Otra lectura")} ↻</button>
        </>}
      </div>
      <aside>
        {(ready||running||paused)&&<div className="flu-guide">
          <h3>{t("Read with a partner","Lee en pareja")}</h3>
          <p>{t("A reader reads aloud. A listener starts the timer on the first word and taps each skipped or misread word. Tap again to undo a mark.","Una persona lee en voz alta. La otra inicia el reloj con la primera palabra y toca cada palabra omitida o mal leída. Otro toque borra la marca.")}</p>
          <p>{t("At the end, tap Stop. If time runs out, choose the last word reached.","Al acabar, toca Terminar. Si se acaba el tiempo, elige la última palabra leída.")}</p>
          <small>{t("No microphone or recording. A partner checks the reading.","Sin micrófono ni grabación. Tu acompañante revisa la lectura.")}</small>
          {paused&&<button type="button" onClick={reset}>{t("Discard this try","Descartar intento")}</button>}
        </div>}
        {review&&<div className="flu-guide">
          <h3>{t("Listener check","Para quien escucha")}</h3>
          <p>{count} {t("words read","palabras leídas")} · {score.missed} {t("marked","con marca")}</p>
          <p>{t("Check the last word and any missed words. Remove a mark if the reader corrected it.","Revisa la última palabra y las marcas. Quita la marca si quien leyó se corrigió.")}</p>
          <label>{t("How did it sound?","¿Cómo sonó?")}
            <select value={expression} onChange={e=>setExpression(Number(e.target.value))}>
              {styleLabels.map((name,i)=><option key={i} value={i}>{name[+es]}</option>)}
            </select>
          </label>
          {ms<1000&&<p>{t("Read for at least a second to measure your pace.","Lee al menos un segundo para medir tu ritmo.")}</p>}
          <button type="button" className="flu-start" data-flu-meaning disabled={!count||markLast||ms<1000}
            onClick={()=>{setStage("check");display("quiz");}}>{t("Check meaning","Comprensión")} →</button>
          <button type="button" onClick={reset}>{t("Discard this try","Descartar intento")}</button>
        </div>}
        {stage==="check"&&<div ref={quiz} tabIndex={-1} className="flu-guide">
          {count<words.length&&<p className="flu-call">{t("Read the rest before answering. The timer is off.","Termina de leer antes de contestar. El reloj ya se detuvo.")}</p>}
          {book.quiz.map(([ask,a,b,c,key],i)=>i<=answers.length&&<section className="flu-check" key={i} lang={lang?"es-MX":"en"}>
            <h3>{i+1}. {ask[lang]}</h3>
            {[a,b,c].map((choice,n)=><button type="button" key={n} data-flu-answer={i+"-"+n} disabled={answers.length>i}
              data-result={answers.length<=i?"":n===key?"right":answers[i]===n?"miss":""}
              onClick={()=>setAnswers(old=>[...old,n])}>
              {answers.length>i?(n===key?"✓ ":answers[i]===n?"× ":""):""}{choice[lang]}
            </button>)}
          </section>)}
          {answers.length===2&&<button type="button" className="flu-start" data-flu-results onClick={complete}>{t("My reading","Mi lectura")} →</button>}
        </div>}
        {(summary||ready)&&rows.length>0&&<section className="flu-history">
          <h3>{t("This session","Esta sesión")} · {rows.length}</h3>
          <small>{t("Print before leaving. Clear for the next reader.","Imprime antes de salir. Borra antes de cambiar de lector.")}</small>
          <Results rows={rows} es={es}/>
          <button type="button" data-flu-print onClick={()=>{flushSync(()=>setPrint(true));window.print();}}>{t("Print progress","Imprimir progreso")}</button>
          <button type="button" data-flu-clear onClick={()=>{setRows([]);reset();}}>{t("Clear session","Borrar sesión")}</button>
        </section>}
      </aside>
    </div>
    {print&&createPortal(<div className="flu-print"><h1>Nico Labs · {t("Reading progress","Progreso de lectura")}</h1>
      <p>{t("Reader","Lector")} _______________________　{t("Partner","Acompañante")} _______________________</p>
      <p>{t("A listener marked the missed words. Rate = correct words × 60 ÷ seconds. Accuracy = correct words ÷ words attempted × 100. Short readings give a rough estimate.","Otra persona marcó los errores. Ritmo = palabras correctas × 60 ÷ segundos. Precisión = palabras correctas ÷ palabras leídas × 100. Los textos breves solo dan una estimación.")}</p>
      <Results rows={rows} es={es}/>
      <p>{t("Our next goal","Nuestra próxima meta")} _______________________________________________</p>
    </div>,document.body)}
  </div>;
}
