import { useRef, useState } from "react";
import { shelf } from "./readingShelf";
import { useStoryVoice } from "./storyVoice";
import { Listen, useReader } from "./WordTools";

const illustrations=import.meta.glob<string>("../assets/atlas/nl-story-*.webp",{eager:true,query:"?url",import:"default"});

export default function Reading({es}:{es:boolean}){
  const [index,setIndex]=useState(0);
  const [number,setNumber]=useState(0);
  const [answer,setAnswer]=useState<number|null>(null);
  const [hint,setHint]=useState(false);
  const [translate,setTranslate]=useState(false);
  const reader=useReader(es);
  const voice=useStoryVoice(index,es,reader.enabled);
  const {prefs}=voice;
  const storyStart=useRef<HTMLElement>(null);
  const questionStart=useRef<HTMLHeadingElement>(null);
  const t=(en:string,mx:string)=>es?mx:en;
  const lang=es?1:0;
  const {title,lines,questions}=shelf[index];
  const q=questions[number];
  const correct=answer===q.correct;
  const clue=hint||answer!==null;
  const last=number===questions.length-1;

  function pick(i:number,n=0){
    reader.stop();voice.stop();
    setIndex(i);
    setNumber(n);
    setAnswer(null);
    setHint(false);
    const next=i===index?questionStart:storyStart;
    requestAnimationFrame(()=>next.current?.focus());
  }

  return <div className="nl-reading nw-words">
    <article className="nw-left" ref={storyStart} tabIndex={-1} aria-label={title[lang]}>
      <nav className="nw-stories" aria-label={t("Story shelf","Cuentos")}>
        <button type="button" aria-label={t("Previous story","Cuento anterior")} onClick={()=>pick((index+shelf.length-1)%shelf.length)}>‹</button>
        <div>
          <small>{t("Story","Cuento")} {index+1} / {shelf.length}</small>
          <h3>{title[lang]}</h3>
        </div>
        <button type="button" aria-label={t("Next story","Siguiente cuento")} onClick={()=>pick((index+1)%shelf.length)}>›</button>
      </nav>
      <div className="nw-stage">
        <img className="nw-art" width="640" height="360" src={illustrations["../assets/atlas/nl-story-"+(index+1)+".webp"]} alt=""/>
        <p className="nw-passage">
          {lines.map((line,i)=><span key={i} data-clue={clue&&q.clue===i} data-speaking={voice.line===i||reader.current?.page===i}
            role={voice.available?"button":undefined} tabIndex={voice.available?0:undefined}
            onKeyDown={e=>{if(voice.available&&(e.key==="Enter"||e.key===" ")){e.preventDefault();voice.play(i);}}}
            onClick={()=>{if(voice.available)voice.play(i);}}>
            {line[lang]}{" "}
          </span>)}
        </p>
        {translate&&<p className="nw-passage nw-other" lang={es?"en":"es-MX"}>
          {lines.map((line,i)=><span key={i} data-clue={clue&&q.clue===i} data-speaking={voice.line===i}>{line[1-lang]}{" "}</span>)}
        </p>}
      </div>
      {voice.available&&<audio key={voice.file} ref={voice.audio} src={voice.source} preload="metadata"
        onLoadedMetadata={voice.onMetadata} onEnded={voice.stop} onError={voice.failure}/>}
      <div className="nw-controls">
        {voice.available?<><button type="button" className="nw-play" data-voice-state={voice.status} onClick={voice.toggle}>
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
            <path fill="currentColor" d={voice.status==="playing"?"M2 1h4v14H2ZM10 1h4v14h-4Z":"M2 1v14L15 8Z"}/>
          </svg>
          {voice.status==="playing"?t("Pause","Pausa"):voice.status==="paused"?t("Resume","Seguir"):t("Listen","Escuchar")}
        </button>
        {voice.status!=="idle"&&<button type="button" className="nw-stop" aria-label={t("Stop","Detener")} onClick={voice.stop}>
          <svg width="16" height="16" aria-hidden="true"><rect width="14" height="14" x="1" y="1" rx="3" fill="currentColor"/></svg>
        </button>}</>:<Listen es={es} reader={reader} lines={lines.map(line=>line[lang])}/>}
        <button type="button" data-translate="" aria-pressed={translate} onClick={()=>setTranslate(!translate)}>
          {translate?t("Hide","Ocultar"):t("+ Español","+ English")}
        </button>
      </div>
      {voice.available&&<div className="nw-audio">
        <label>{t("Storyteller","Voz")}
          <select data-voice value={+prefs.alternate} onChange={e=>voice.change({...prefs,alternate:e.target.value==="1"})}>
            <option value="0">Luna</option><option value="1">Leo</option>
          </select>
        </label>
        <label>{t("Speed","Ritmo")}
          <select data-speed value={prefs.rate} onChange={e=>voice.change({...prefs,rate:Number(e.target.value)})}>
            <option value={.8}>{t("Slow","Lento")}</option><option value={1}>{t("Normal","Normal")}</option><option value={1.15}>{t("Fast","Rápido")}</option>
          </select>
        </label>
        <small>{t("Tap any sentence to hear it on its own.","Toca una oración para escucharla por separado.")}</small>
      </div>}
    </article>
    <div className="nw-quiz">
      <div className="nw-clue">
        <strong>{t("Question","Pregunta")} {number+1} / {questions.length}</strong>
        <button type="button" aria-pressed={clue} disabled={correct} onClick={()=>{setHint(!clue);setAnswer(null);}}>
          {clue?t("Hide clue","Ocultar pista"):t("Find a clue","Ver pista")}
        </button>
      </div>
      <h4 ref={questionStart} tabIndex={-1} aria-live="polite">{q.ask[lang]}</h4>
      {clue&&<blockquote>{lines[q.clue][lang]}</blockquote>}
      <div className="nw-answers">
        {q.choices.map((choice,i)=><button type="button" key={i} data-answer={i} aria-pressed={i===answer} disabled={correct}
          data-correct={correct} onClick={()=>setAnswer(i)}>
          <span aria-hidden="true">{answer===i?(correct?"✓":"?"):"ABC"[i]}</span>{choice[lang]}
        </button>)}
      </div>
      <p role="status" className="nw-feedback">
        {answer!==null&&(correct?t("Yes! ","¡Sí! ")+q.why[lang]:t("Read the yellow clue and try again.","Lee la pista amarilla e inténtalo de nuevo."))}
      </p>
      {correct&&<button type="button" className="nw-next" onClick={()=>last?pick((index+1)%shelf.length):pick(index,number+1)}>
        {last?t("Next story","Siguiente cuento"):t("Next question","Siguiente pregunta")} →
      </button>}
    </div>
  </div>;
}
