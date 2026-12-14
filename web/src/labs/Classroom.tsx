import { useEffect, useRef, useState } from "react";
import { createPortal, flushSync } from "react-dom";
import type { LabId } from "./NicoLabs";
import { symbols } from "./classCodes";
import { lessons } from "./lessons";
import "./classroom.css";

function Code({id,es}:{id:LabId; es:boolean}) {
  const bits = atob(symbols[id][+es]);
  let path = "";
  for (let i=0; i<37*37; i++) {
    if (bits.charCodeAt(i>>3) & (128 >> (i%8))) path += "M"+(i%37)+" "+Math.floor(i/37)+"h1v1h-1z";
  }
  return <svg viewBox="-4 -4 45 45" shapeRendering="crispEdges" className="nl-share-code" role="img"
    aria-label={es ? "Código QR del taller" : "Workshop QR code"}>
    <rect x="-4" y="-4" width="45" height="45" fill="white"/><path d={path} fill="#060e1e"/>
  </svg>;
}

function WorksheetSpace({id}:{id:LabId}) {
  if (id === "clock" || id === "moon" || id === "fractions") {
    return <svg viewBox="0 0 400 88" className="nl-write-figure">
      {(id === "moon" ? [66,200,334] : [110,290]).map(x =>
        <g key={x} transform={"translate("+x+" 44)"}>
          <circle r="40" fill="none" stroke="#203147"/>
          {id==="clock" && <>
            <circle r="1.4" fill="#203147"/>
            {Array.from({length:60},(_,i)=><path key={i} d={i%5?"M0-39v2":"M0-39v4"} stroke="#203147" strokeWidth=".7" transform={"rotate("+i*6+")"}/>)}
            {Array.from({length:12},(_,i)=><text key={i} fill="#203147" x={Math.sin(i*Math.PI/6)*29} y={3-Math.cos(i*Math.PI/6)*29} fontSize="9" textAnchor="middle">{i||12}</text>)}
          </>}
          {id==="fractions" && <path d={x<200?"M0-40V40M-40 0H40":"M0-40V40M-40 0H40M-28.28-28.28L28.28 28.28M-28.28 28.28L28.28-28.28"} stroke="#203147" fill="none"/>}
        </g>)}
    </svg>;
  }
  return <div className="nl-workspace" />;
}

export default function Classroom({id,title,es}:{id:LabId; title:string; es:boolean}) {
  const t = (en:string,mx:string) => es ? mx : en;
  const [goal,first,second,last,key] = lessons[id][+es];
  const [print,setPrint] = useState(false);
  const [copied,setCopied] = useState("");
  const [large,setLarge] = useState(false);
  const link = "https://nicos-world.com/?play=nico-labs&lab="+id+"&lang="+(es?"es-MX":"en");
  const address = useRef<HTMLInputElement>(null);
  useEffect(()=>{
    const clear=()=>setPrint(false);
    window.addEventListener("afterprint",clear);
    return ()=>window.removeEventListener("afterprint",clear);
  },[]);
  async function copy(){
    try {
      await navigator.clipboard.writeText(link);
      setCopied(link);
    } catch {
      address.current?.focus();
      address.current?.select();
    }
  }
  function worksheet(){
    flushSync(()=>setPrint(true));
    window.print();
  }
  return <section className="nl-class" aria-label={t("Classroom tools","Recursos para clase")}>
    <div className="nl-class-content">
      <strong>{t("Today’s goal","Meta de hoy")}</strong>
      <p>{goal}</p>
      <a className="nl-assign" href={"/school/?teach="+id+"&lang="+(es?"es-MX":"en")}>{t("Assign this lesson","Asignar esta lección")} →</a>
      <ol>{[first,second,last].map((task,i)=><li key={i}>{task}</li>)}</ol>
      <details><summary>{t("Teaching notes & answers","Notas y respuestas para docentes")}</summary><p>{key}</p></details>
      <button type="button" className="nl-print" onClick={worksheet}>
        {t("Print student sheet","Imprimir hoja de trabajo")}
      </button>
    </div>
    <div className="nl-share" data-zoom={large}>
      <button type="button" className="nl-code-toggle" aria-expanded={large} onClick={()=>setLarge(!large)}>
        <Code id={id} es={es} />
        {large?t("Smaller QR","Reducir QR"):t("Enlarge QR","Ampliar QR")}
      </button>
      <label>{t("Share this workshop","Comparte este taller")}
        <input readOnly value={link} ref={address} onFocus={e=>e.currentTarget.select()} />
      </label>
      <button type="button" onClick={copy} aria-live="polite">{copied===link?t("Copied!","¡Copiado!"):t("Copy link","Copiar enlace")}</button>
    </div>
    {print && createPortal(<article className="nl-print-sheet">
      <div className="nl-paper-title">
        <div><b>Nico Labs</b><h1>{title}</h1><p>{goal}</p></div>
        <Code id={id} es={es} />
      </div>
      <div className="nl-paper-name"><span>{t("Name","Nombre")}</span><i/><span>{t("Date","Fecha")}</span><i/></div>
      {[first,second,last].map((task,i)=><section key={i}>
        <h2><span>{i+1}</span>{task}</h2>
        {i===2 ? <WorksheetSpace id={id}/> : <><div className="nl-write-line"/><div className="nl-write-line"/></>}
      </section>)}
      <p className="nl-paper-link">{link}</p>
    </article>,document.body)}
  </section>;
}
