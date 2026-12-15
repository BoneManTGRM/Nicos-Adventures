import { useState } from "react";
import { catalogue, connection, filterLessons, subjects, stageList, stageText } from "./curriculumData";
import { exportPlan } from "./planningExport";
import { lessonParam } from "./course";
import type { Plan } from "./model";
import "./curriculum.css";

type Link = ReturnType<typeof connection>;
const tr = (es: boolean) => (en: string, mx: string) => es ? mx : en;

function label(link: Link, es: boolean) {
  const t = tr(es);
  if (!link.sep) return t("SEP review pending", "Revisión SEP pendiente");
  const {phase, grade} = link.sep;
  return t(`SEP · Phase ${phase} · Grade ${grade}`, `SEP · Fase ${phase} · ${grade}.º de primaria`);
}

const external = {target: "_blank", rel: "noopener noreferrer", referrerPolicy: "no-referrer"} as const;

export function Curriculum({plan}: {plan: Plan}) {
  const {es} = plan;
  const t = tr(es), l = +es;
  const link = connection(plan);
  const {sep, extension} = link;
  const [opened, setOpened] = useState(false);
  return <div className="curriculum">
    <details>
      <summary>{t("Curriculum connections", "Vínculos curriculares")}</summary>
      <div className="cur-focus">
        <strong>{label(link, es)}</strong>
        {sep ? <>
          <BridgeTask link={link} es={es}/>
          <p>{sep.prompt[l]}</p>
          {link.bridge&&<p data-criterion><b>{t("Look for","Qué observar")}</b> · {link.bridge.criterion[l]}</p>}
          <a href={sep.url} {...external}>{t("SEP programme", "Programa sintético SEP")} · p. {sep.page} ↗</a>
        </> : <p>{extension
          ? t("Explore together. Ask what the model shows and what it leaves out. No grade assigned.",
            "Exploren en grupo. Pregunta qué muestra el modelo y qué deja fuera. Sin grado asignado.")
          : t("Choose by the goal above. Ask for a second example before moving on. No SEP grade verified.",
            "Usa el objetivo de arriba para elegir. Pide otro ejemplo antes de avanzar. Sin grado SEP verificado.")}</p>}
      </div>
      <Cambridge link={link} es={es}/>
      <Scope es={es}/>
    </details>
    <details onToggle={e => { if (e.currentTarget.open) setOpened(true); }}>
      <summary>{t("Find lessons by grade or subject", "Buscar por grado o materia")}</summary>
      {opened && <Finder es={es}/>}
    </details>
  </div>;
}

const levels = [
  ["", "All lessons", "Todas las lecciones"],
  ["mapped", "SEP · With source", "SEP · Con fuente"],
  ["phase3", "SEP · Phase 3", "SEP · Fase 3"],
  ["grade1", "Grade 1", "1.º de primaria"], ["grade2", "Grade 2", "2.º de primaria"],
  ["phase4", "SEP · Phase 4", "SEP · Fase 4"],
  ["grade3", "Grade 3", "3.º de primaria"], ["grade4", "Grade 4", "4.º de primaria"],
  ["phase5", "SEP · Phase 5", "SEP · Fase 5"],
  ["grade5", "Grade 5", "5.º de primaria"], ["grade6", "Grade 6", "6.º de primaria"],
  ["extension", "Cross-curricular challenges", "Retos transversales"],
];
const pageSize = 5;

function BridgeTask({link,es}: {link:Link;es:boolean}) {
  const t=tr(es),b=link.bridge;
  if(!b)return null;
  return <div className="cur-bridge">
    <b>{t("Cross-curricular task","Tarea transversal")} · {b.area[+es]}</b>
    <p>{t("Enrichment topic. Assess only the skill above.","Tema de ampliación. Evalúa solo la habilidad indicada.")}</p>
  </div>;
}

function Scope({es}: {es:boolean}) {
  return <p className="cur-note">{tr(es)(
    "Nico Labs teaching suggestions. Grades, stages and codes apply only to the tasks shown. The two programmes are independent. Check your school’s current syllabus before assigning.",
    "Sugerencias de Nico Labs. El grado, la etapa y el código corresponden solo a las tareas indicadas. Cada programa es independiente. Revisa el programa vigente de tu escuela antes de asignar."
  )}</p>;
}

function Cambridge({link,es}: {link:Link;es:boolean}) {
  const t=tr(es),l=+es,c=link.cambridge,e=c.evidence;
  const stages=stageList(e),a=link.supplement;
  return <div className="cur-skill">
    <b>Cambridge Primary · {subjects[c.subject][l]} ({e.syllabus})</b>
    <div>{c.label[l]} · <strong>{stages.length?
      (e.code?(stages.length>1?t("Stages ","Etapas "):t("Stage ","Etapa ")):t("Stage example ","Ejemplo de etapa "))+stageText(e)
      :t("Subject overview","Tema general")}{e.code&&" · "+e.code}</strong></div>
    <p>{e.goal[l]}</p>
    <p><b>{t("Ask students to show","Pide que demuestren")}</b> · {e.task[l]}</p>
    {es && (c.subject === "english" || c.subject === "english-as-a-second-language") && <p>Usa el texto en inglés para evaluar esta habilidad.</p>}
    <a href={e.source} {...external}>{e.section[l]} ↗</a>
    {e.source!==c.url&&<div><a href={c.url} {...external}>{t("Cambridge subject page","Materia en Cambridge")} ↗</a></div>}
    {a&&<div className="cur-extra" data-companion>
      <b>{t("Separate activity","Actividad aparte")} · {subjects[a.syllabus==="0058"?"english":"mathematics"][l]} ({a.syllabus})</b>
      <div><strong>{t("Stage ","Etapa ")}{stageText(a)} · {a.code}</strong></div>
      <p>{a.goal[l]}</p><p>{a.task[l]}</p>
      <a href={a.source} {...external}>{a.section[l]} ↗</a>
    </div>}
  </div>;
}

export function CurriculumLibrary({es}:{es:boolean}) {
  const [opened,setOpened]=useState(false);
  const t=tr(es);
  return <div className="curriculum cur-library">
    <details onToggle={e=>{if(e.currentTarget.open)setOpened(true);}}>
      <summary data-curriculum-open>
        <span><b>{t("Plan by grade or skill","Planea por grado o habilidad")}</b>
          <span>SEP · Cambridge Primary</span></span>
      </summary>
      {opened&&<div className="cur-inside"><Finder es={es}/></div>}
    </details>
  </div>;
}

function Finder({es}: {es: boolean}) {
  const [rows] = useState(catalogue);
  const [query, setQuery] = useState("");
  const [subject, setSubject] = useState("");
  const [level, setLevel] = useState("");
  const [stage, setStage] = useState("");
  const [challenges, setChallenges] = useState(false);
  const stages = [...new Set(rows.flatMap(r=>stageList(r.cambridge.evidence)))].sort();
  const coded = rows.filter(r=>r.cambridge.evidence.code);
  const mapped = rows.filter(r=>r.sep);
  const extras = rows.filter(r=>!r.cambridge.evidence.code&&r.supplement?.code);
  const tips = rows.some(r=>!r.cambridge.evidence.code&&stageList(r.cambridge.evidence).length);
  const broad = rows.some(r=>!stageList(r.cambridge.evidence).length);
  const bands = rows.some(r=>r.cambridge.evidence.stages?.length);
  const [limit, setLimit] = useState(pageSize);
  const t = tr(es), l = +es;
  const results = filterLessons(rows, query, subject, level, stage, challenges);
  function clear() {
    setQuery("");
    setSubject("");
    setLevel("");
    setStage("");
    setChallenges(false);
    setLimit(pageSize);
  }
  return <>
    <div className="cur-coverage" data-coverage>
      <div><strong>{mapped.length} / {rows.length}</strong>{t("SEP tasks with grade and page","Tareas SEP con grado y página")}</div>
      <div><strong>{coded.length} / {rows.length}</strong>{t("Main tasks with a Cambridge code","Tareas principales con código Cambridge")}</div>
    </div>
    {extras.length>0&&<p className="cur-note" data-extra-count>{t(
      "In "+extras.length+" Humanities lessons the main task uses a stage example. A separate English or maths task has its own code. Stage and subject filters apply to the main task.",
      "En "+extras.length+" lecciones de Humanidades la tarea principal usa un ejemplo de etapa. Otra tarea de Inglés o Matemáticas tiene su propio código. Los filtros de etapa y materia se aplican a la tarea principal."
    )}</p>}
    <p className="cur-note">{t("Counts cover lessons with a suggested task. A code may serve several lessons. Review the sources with your school before adopting a plan.",
      "Se cuentan las lecciones con una tarea sugerida. Un código puede servir para varias lecciones. Revisa las fuentes con tu escuela antes de adoptar un plan.")}</p>
    <div className="cur-fields" onChange={() => setLimit(pageSize)}>
      <label>{t("Lesson, goal or evidence", "Lección, objetivo o evidencia")}
        <input type="search" placeholder={t("Try fractions or tercios", "Prueba tercios o fractions")}
          value={query} onChange={e => setQuery(e.target.value)}/>
      </label>
      <label>{t("SEP grade or phase", "Grado o fase SEP")}
        <select value={level} onChange={e => setLevel(e.target.value)}>
          {levels.map(([value, en, mx]) => <option value={value} key={value}>{t(en, mx)}</option>)}
        </select>
      </label>
      <label>{t("Cambridge evidence","Evidencia Cambridge")}
        <select value={stage} onChange={e=>setStage(e.target.value)} data-cur-stage>
          <option value="">{t("All sources","Todas las fuentes")}</option>
          <option value="coded">{t("With objective code","Con código de objetivo")}</option>
          {stages.map(n=><option value={"stage"+n} key={n}>{t("Stage ","Etapa ")}{n}</option>)}
          {bands&&<option value="band">{t("Multiple stages","Varias etapas")}</option>}
          {tips&&<option value="sample">{t("Stage example only","Solo ejemplo de etapa")}</option>}
          {broad&&<option value="strand">{t("Topic only","Solo tema")}</option>}
        </select>
      </label>
      <label>{t("Cambridge subject", "Materia Cambridge")}
        <select value={subject} onChange={e => setSubject(e.target.value)}>
          <option value="">{t("All subjects", "Todas las materias")}</option>
          {Object.entries(subjects).map(([value, name]) => <option value={value} key={value}>{name[l]}</option>)}
        </select>
      </label>
    </div>
    <label className="cur-new"><input type="checkbox" data-new-lessons checked={challenges} onChange={e=>{setChallenges(e.target.checked);setLimit(pageSize);}}/>
      {t("Show only the new challenges","Ver solo los nuevos retos")} · 6–7</label>
    <Scope es={es}/>
    <div className="cur-row">
      <strong role="status">{results.length} {t("of", "de")} {rows.length} {t("lessons", "lecciones")}</strong>
      <button type="button" disabled={!results.length} data-cur-export onClick={()=>exportPlan(results,es)}>{t("Save selection","Guardar selección")} ↓ CSV</button>
      <button type="button" onClick={clear}>{t("Clear filters", "Borrar filtros")}</button>
    </div>
    {!results.length && <p>{t("Try a different subject or broaden the grade range.", "Prueba otra materia o amplía el rango de grados.")}</p>}
    {results.slice(0, limit).map(row => <article className="cur-result" key={row.lab + row.lesson}>
      <span>{row.workshop[l]} · {row.lesson}</span>
      <h3><a href={"/school/?teach=" + row.lab + lessonParam(row) + "&lang=" + (es ? "es-MX" : "en")}>
        {row.title[l]} →</a></h3>
      <p>{row.objective[l]}</p>
      <p><b>{t("Evidence", "Evidencia")}</b> · {row.evidence[l]}</p>
      <BridgeTask link={row} es={es}/>
      {row.sep && <p><b>{t("SEP task", "Tarea SEP")}</b> · {row.sep.prompt[l]}</p>}
      {row.bridge&&<p data-criterion><b>{t("Look for","Qué observar")}</b> · {row.bridge.criterion[l]}</p>}
      <Cambridge link={row} es={es}/>
      <div className="cur-row">
        {row.sep ? <a {...external} href={row.sep.url}>{label(row, es)} · p. {row.sep.page} ↗</a> : label(row, es)}
        <a href={"/school/?do="+row.lab+lessonParam(row)+"&lang="+(es?"es-MX":"en")}>▶ {t("Practice","Practicar")}</a>
      </div>
    </article>)}
    {limit < results.length && <button type="button" className="sch-btn" onClick={() => setLimit(limit + pageSize)}>
      {t("Show more lessons", "Ver más lecciones")}</button>}
  </>;
}
