import type {LessonRef} from "./course";
import {connection} from "./curriculumData";

export type TaskKind="sep"|"cambridge"|"extra"|"lab";

type Props={
  plan:LessonRef;
  kind:string|null;
  es:boolean;
  preview?:boolean;
  beforeCheck?:boolean;
  revisit?:()=>void;
};

// A prompt can hint at a quiz answer. Only show the full task after the
// independent check, or in a teacher's preview. Never change the quiz score.
export function AssignedTask({plan,kind,es,preview=false,beforeCheck=false,revisit}:Props){
  if(kind!=="sep"&&kind!=="cambridge"&&kind!=="extra")return null;
  const {sep,bridge,cambridge,supplement}=connection(plan);
  const l=+es, isSep=kind==="sep", t=(en:string,mx:string)=>es?mx:en;
  const activity=kind==="extra"?supplement:cambridge.evidence;
  const prompt=isSep?sep?.prompt[l]:activity?.task[l];
  if(!prompt)return null;
  const label=isSep?"SEP":kind==="cambridge"?"Cambridge":activity?.syllabus==="0058"?t("English","Inglés"):t("Maths","Matemáticas");
  if(beforeCheck)return <p className="cur-assigned" data-upcoming={kind}>
    {t("After the check, try your teacher’s challenge.","Después de responder, intenta el reto de tu docente.")} · {label}
  </p>;
  const goal=isSep?bridge?.area[l]:activity?.goal[l];
  return <aside data-assigned={kind} className="cur-assigned">
    <small>{preview?t("STUDENT PREVIEW","VISTA DEL ESTUDIANTE"):t("YOUR CHALLENGE","TU RETO")} · {label}</small>
    {goal&&<h3>{goal}</h3>}
    <p data-prompt>{prompt}</p>
    {es&&!isSep&&(activity?.syllabus==="0058"||activity?.syllabus==="0057")&&<p>Usa el texto o el audio en inglés para este reto.</p>}
    <p className="cur-note">{t("Show your work to your teacher. Your quiz score stays the same.",
      "Muestra tu trabajo a tu docente. Tu resultado del cuestionario se mantiene.")}</p>
    {revisit&&<button type="button" className="sch-btn" data-revisit-task onClick={revisit}>
      {t("Explore the lab again","Volver a explorar el taller")} →</button>}
  </aside>;
}
