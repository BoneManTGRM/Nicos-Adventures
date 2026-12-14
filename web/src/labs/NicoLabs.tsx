import { lazy, Suspense, useLayoutEffect, useRef, useState } from "react";
import { WorldIcon } from "../world/WorldIcon";
import {workshops, type Workshop} from "./workshops";
export type {LabId} from "./workshops";
import "./labs.css";
import {LessonPicker,updateLesson} from "../school/LessonPicker";
import {lessonCount} from "../school/course";
const Classroom = lazy(() => import("./Classroom"));

const topics = {
  all: ["All", "Todos"], time: ["Time", "Tiempo"], math: ["Math", "Mate"],
  science: ["Science", "Ciencias"], world: ["World","Mundo"], words: ["Words", "Lengua"], create: ["Create", "Crear"],
} as const;
type Topic = keyof typeof topics;


function linkedLesson(workshop: Workshop | null) {
  const n=Number(new URLSearchParams(location.search).get("lesson"));
  return workshop&&Number.isInteger(n)&&n>=1&&n<=lessonCount(workshop.id)?n:1;
}

function linkedWorkshop() {
  if (typeof window === "undefined") return null;
  const query = new URLSearchParams(window.location.search);
  if (query.get("play") !== "nico-labs") return null;
  return workshops.find(item => item.id === query.get("lab")) ?? null;
}

export default function NicoLabs({ es }: { es: boolean }) {
  const lang = es ? 1 : 0;
  const [active, setActive] = useState<Workshop | null>(linkedWorkshop);
  const [lesson,setLesson]=useState(()=>linkedLesson(active));
  const [topic, setTopic] = useState<Topic>("all");
  const [teaching, setTeaching] = useState(lesson>1&&active?.id!=="blackhole");
  const visible = workshops.filter(item => topic === "all" || topic === item.topic);
  const heading = useRef<HTMLHeadingElement>(null);
  const lastCard = useRef<string | null>(null);
  function selectLesson(n:number){
    updateLesson(n);
    setLesson(n);
    if(active?.id!=="blackhole")setTeaching(true);
  }
  function show(next: Workshop | null) {
    const url = new URL(window.location.href);
    setLesson(1);
    url.searchParams.delete("lesson");
    url.searchParams.set("play", "nico-labs");
    url.searchParams.delete("lab");
    if (next) {
      // Give the directory a real history entry even when opened from the map.
      history.replaceState(history.state, "", url);
      url.searchParams.set("lab", next.id);
      history.pushState({...history.state,fromLabs:true}, "", url);
    } else if (history.state?.fromLabs) {
      history.back();
      return;
    } else {
      history.replaceState(history.state, "", url);
    }
    if (active) lastCard.current = "lab-" + active.id;
    setTeaching(false);
    setActive(next);
  }
  useLayoutEffect(() => {
    function follow() {
      if (new URLSearchParams(location.search).get("play")!=="nico-labs") return;
      if (active) lastCard.current="lab-"+active.id;
      const next=linkedWorkshop(), n=linkedLesson(next);
      setLesson(n);
      setTeaching(n>1&&next?.id!=="blackhole");
      setActive(next);
    }
    window.addEventListener("popstate",follow);
    return ()=>window.removeEventListener("popstate",follow);
  },[active]);
  useLayoutEffect(() => {
    if (active) {
      window.scrollTo(0, 0);
      heading.current?.focus({ preventScroll: true });
    } else if (lastCard.current) {
      const previous = document.getElementById(lastCard.current);
      previous?.focus({ preventScroll: true });
      previous?.scrollIntoView({ block: "center" });
    }
  }, [active]);

  if (!active) return (
    <section className="nl-directory">
    <div className="nl-school-nav">
      <a href={"/school/?lang="+(es?"es-MX":"en")}><img src="/orbit.svg" width="37" height="37" alt=""/>{es?"Aula de Nico":"Nico’s Classroom"}</a>
      <a href={"/school/?lang="+(es?"es-MX":"en")+"#lessons"}>{es?"Ver lecciones":"Browse lessons"} →</a>
    </div>
    <div className="nl-subjects" role="group" aria-label={es ? "Materias" : "Subjects"}>
      {(Object.keys(topics) as Topic[]).map(id =>
        <button type="button" key={id} data-topic={id} aria-pressed={topic === id}
          onClick={() => setTopic(id)}>{topics[id][lang]}</button>)}
    </div>
    <div className="nl-directory-info">
      <span role="status">{visible.length} {es ? "talleres" : "workshops"}</span>
      <span>{es ? "En cada taller, abre Clase para imprimir." : "Open Class in any workshop to print."}</span>
    </div>
    <section className="nl-grid" aria-label={es ? "Talleres" : "Workshops"}>
      {visible.map(item => (
        <button type="button" key={item.id} id={`lab-${item.id}`} className="nl-door"
          onClick={() => show(item)}>
          <img src={item.art} alt="" width="508" height="310" />
          <span className="nl-door-label">
            <strong>{item.title[lang]}</strong>
            <span>{item.hint[lang]}</span>
            <span className="nl-count">{lessonCount(item.id)} {es?"lecciones":"lessons"}</span>
            <WorldIcon name="next" />
          </span>
        </button>
      ))}
    </section>
    </section>
  );

  return (
    <section className="nl-workshop" aria-labelledby="nl-title">
      <div className="nl-top">
        <button type="button" className="nl-back" onClick={() => show(null)}>
          <WorldIcon name="next" /> Nico Labs
        </button>
        <h2 id="nl-title" ref={heading} tabIndex={-1}>{active.title[lang]}</h2>
        <button type="button" className="nl-class-open" aria-expanded={teaching} onClick={() => setTeaching(!teaching)}>
          <svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"><path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/></svg>
          {es ? "Clase" : "Class"}
        </button>
      </div>
      <LessonPicker lab={active.id} lesson={lesson} es={es} onChange={selectLesson}/>
      {teaching && <Suspense fallback={<p role="status">{es ? "Preparando…" : "Getting ready…"}</p>}>
        <Classroom key={lesson} lesson={lesson} id={active.id} title={active.title[lang]} es={es} />
      </Suspense>}
      <div className="nl-desk">
        <Suspense fallback={<p role="status">{es ? "Abriendo el taller…" : "Opening the workshop…"}</p>}>
          {active.id==="blackhole"
            ? <active.Panel es={es} lesson={lesson} onLesson={selectLesson}/>
            : <active.Panel es={es} {...(active.id==="creature"?{lesson,key:lesson}:{})} />}
        </Suspense>
      </div>
      <aside className="nl-pair">
        <WorldIcon name="create" />
        <div><strong>{es ? "Para hacer juntos" : "Try it together"}</strong>
        <p>{active.together[lang]}</p></div>
      </aside>
    </section>
  );
}
