import {useState} from "react";
import nico from "../assets/nico/nico-librarian.webp";
import {explanationFor,stepsFor} from "./course";
import {focusItem} from "./followUp";
import type {Plan,score} from "./model";
import "./teachNico.css";

// The child can demonstrate reasoning aloud, on paper, or in the workshop.
// No recording, free-text submission or automatic grading of their explanation.
export function TeachNico({plan,items}:{plan:Plan;items:ReturnType<typeof score>["items"]}){
 const {es}=plan,t=(en:string,mx:string)=>es?mx:en;
 const {q,kind,distractor}=focusItem(plan,items);
 const [choice,pick]=useState<number|null>(null);
 const [done,finish]=useState(false);
 const [support,show]=useState(false);
 const steps=stepsFor(plan,es);
 const why=explanationFor(plan,q.id,es);
 const correct=choice===q.correct;
 return <details className="teach-nico" data-teach-nico={kind}>
  <summary><img src={nico} alt="" width="56" height="74"/>
    <span><strong>{t("Teach Nico","Enséñale a Nico")}</strong>
      {kind==="extend"?t("Try a challenge together","Resuelvan un reto juntos")
       :kind==="independent"?t("Try it without a hint","Inténtalo sin pista")
       :t("Help me fix my mistake","Ayúdame a corregir mi error")}</span>
  </summary>
  <div className="tn-body">
    <strong className="tn-question">{q.prompt}</strong>
    <p>{t("Nico’s guess","Respuesta de Nico")} · <s>{q.options[distractor]}</s></p>
    {!correct&&<>
      <p>{t("Which answer would you show me?","¿Qué respuesta me enseñarías?")}</p>
      <div className="tn-options">{q.options.map((value,i)=><button key={i} type="button"
        data-teach-choice={i} aria-pressed={i===choice} onClick={()=>pick(i)}>{value}</button>)}</div>
    </>}
    <div role="status">
      {choice!==null&&(correct?<div className="tn-reason">
        <b>{t("That works!","¡Eso funciona!")} · {q.options[q.correct]}</b>
        {why&&<p>{why}</p>}
      </div>:<p className="tn-reason">{t("Try another way.","Prueba otra estrategia.")} {why??steps[1]}</p>)}
    </div>
    {correct&&!done&&<>
      <h4>{t("Now explain it in your own words","Ahora explícalo con tus palabras")}</h4>
      <p>{t("Tell a partner or draw how you know. What did Nico overlook?","Cuéntale a alguien o dibuja cómo lo sabes. ¿Qué se le pasó a Nico?")}</p>
      <div className="tn-options">
        <button type="button" onClick={()=>finish(true)}>{t("I explained it","Ya lo expliqué")} ✓</button>
        <button type="button" aria-expanded={support} onClick={()=>show(!support)}>{t("Give me an example","Dame un ejemplo")}</button>
      </div>
      {support&&<p className="tn-reason">{steps[4]}</p>}
    </>}
    {done&&<div role="status"><b>{t("One more way to show it","Otra forma de demostrarlo")}</b><p>{steps[3]}</p></div>}
    <small>{t("Practice only. Your score stays the same.","Solo para practicar. Tu calificación se mantiene.")}</small>
  </div>
 </details>;
}
