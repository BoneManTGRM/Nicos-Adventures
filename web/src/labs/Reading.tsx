import { useRef, useState } from "react";
import { shelf } from "./readingShelf";
import { WordScene } from "./WordArt";
import { Listen, useReader } from "./WordTools";

export default function Reading({es}:{es:boolean}){
  const [index,setIndex]=useState(0);
  const [number,setNumber]=useState(0);
  const [answer,setAnswer]=useState<number|null>(null);
  const [hint,setHint]=useState(false);
  const [translate,setTranslate]=useState(false);
  const reader=useReader(es);
  const storyStart=useRef<HTMLElement>(null);
  const questionStart=useRef<HTMLHeadingElement>(null);
  const t=(en:string,mx:string)=>es?mx:en;
  const lang=es?1:0;
  const {title,lines,questions,art}=shelf[index];
  const q=questions[number];
  const correct=answer===q.correct;
  const clue=hint||answer!==null;
  const last=number===questions.length-1;

  function pick(i:number,n=0){
    reader.stop();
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
        <WordScene who={art[0]} place={art[1]} action={art[2]}/>
        <p className="nw-passage">
          {lines.map((line,i)=><span key={i} data-clue={clue&&q.clue===i} data-speaking={reader.current?.page===i}>
            {line[lang]}{" "}
          </span>)}
        </p>
        {translate&&<p className="nw-passage nw-other" lang={es?"en":"es-MX"}>
          {lines.map((line,i)=><span key={i} data-clue={clue&&q.clue===i}>{line[1-lang]}{" "}</span>)}
        </p>}
      </div>
      <div className="nw-controls">
        <Listen es={es} reader={reader} lines={lines.map(line=>line[lang])}/>
        <button type="button" data-translate="" aria-pressed={translate} onClick={()=>setTranslate(!translate)}>
          {translate?t("Hide","Ocultar"):t("+ Español","+ English")}
        </button>
      </div>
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
