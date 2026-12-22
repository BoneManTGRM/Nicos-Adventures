import {Recording} from "./Recording";
import { NarrationControls } from "../nico/Narration";
import { useReader } from "./WordTools";
import { lazy, Suspense, useLayoutEffect, useRef, useState } from "react";
import { WorldIcon } from "../world/WorldIcon";
import {DailyMission,LearningCheck} from "./DailyMission";
import {operation, type Operation} from "./dailyMissions";
const MathCoach = lazy(() => import("./MathCoach").then(m=>({default:m.MathCoach})));
import { CometCard } from "./comet/CometCard";
import { VolcanCupCard } from "./VolcanCupCard";
import {workshops, type Workshop} from "./workshops";
export type {LabId} from "./workshops";
import "./labs.css";
import {LessonPicker,updateLesson} from "../school/LessonPicker";
import {lessonCount} from "../school/course";
const Expeditions=lazy(()=>import("./expeditions/Studio"));
const Classroom = lazy(() => import("./Classroom"));

const englishLab = workshops.find(item => item.id === "english");

const topics = {
  all: ["All", "Todos"], time: ["Time", "Tiempo"], math: ["Math", "Mate"],
  science: ["Science", "Ciencias"], world: ["World","Mundo"], words: ["Words", "Lengua"], create: ["Create", "Crear"],
} as const;
type Topic = keyof typeof topics;

function linkedTopic(): Topic {
  if (typeof window === "undefined") return "all";
  const query = new URLSearchParams(window.location.search);
  const id = query.get("topic");
  return query.get("play") === "nico-labs" && id && Object.hasOwn(topics, id) ? id as Topic : "all";
}

// These workshops open the experiment for the chosen lesson directly.
function guided(workshop: Workshop | null) {
  return workshop?.id === "blackhole" || workshop?.id === "clouds";
}

function linkedCoach() {
  if (typeof window === "undefined") return null;
  const query = new URLSearchParams(location.search);
  return query.get("play")==="nico-labs" && !linkedWorkshop() ? operation(query.get("coach")) : null;
}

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

function LabVoice({es}:{es:boolean}){
  const reader=useReader(es);
  return <NarrationControls narrator={reader} language={es?"es-MX":"en"}/>;
}

export default function NicoLabs({ es }: { es: boolean }) {
  const [studio,setStudio]=useState(()=>typeof window!=="undefined" && new URLSearchParams(location.search).has("studio"));
  const lang = es ? 1 : 0;
  const [coach,setCoach]=useState(linkedCoach);
  const [active, setActive] = useState<Workshop | null>(linkedWorkshop);
  const [lesson,setLesson]=useState(()=>linkedLesson(active));
  const [topic, setTopic] = useState<Topic>(linkedTopic);
  const [teaching, setTeaching] = useState(lesson>1&&!guided(active));
  const visible = workshops.filter(item => topic === "all" || topic === item.topic);
  const heading = useRef<HTMLHeadingElement>(null);
  const lastCard = useRef<string | null>(null);
  function chooseTopic(id: Topic) {
    // Keep browser Back and the game's Labs link on the selected subject.
    const url = new URL(window.location.href);
    url.searchParams.set("play", "nico-labs");
    if (id === "all") url.searchParams.delete("topic");
    else url.searchParams.set("topic", id);
    history.replaceState(history.state, "", url);
    setTopic(id);
  }
  function selectLesson(n:number){
    updateLesson(n);
    setLesson(n);
    if(!guided(active))setTeaching(true);
  }
  function openCoach(op:Operation|null) {
    const url=new URL(location.href);
    url.searchParams.set("play","nico-labs");
    url.searchParams.set("topic","math");
    if (op) url.searchParams.set("coach",op);
    else url.searchParams.delete("coach");
    history.replaceState(history.state,"",url);
    setTopic("math");
    setCoach(op);
    if (!op) lastCard.current="cup-link";
  }
  function show(next: Workshop | null, n=1) {
    const url = new URL(window.location.href);
    setLesson(n);
    url.searchParams.delete("coach");
    url.searchParams.delete("lesson");
    url.searchParams.set("play", "nico-labs");
    url.searchParams.delete("lab");
    if (next) {
      // Give the directory a real history entry even when opened from the map.
      history.replaceState(history.state, "", url);
      url.searchParams.set("lab", next.id);
      if(n>1) url.searchParams.set("lesson",String(n));
      history.pushState({...history.state,fromLabs:true}, "", url);
    } else if (history.state?.fromLabs) {
      history.back();
      return;
    } else {
      history.replaceState(history.state, "", url);
    }
    if (active && lastCard.current !== "nl-cambridge") lastCard.current = "lab-" + active.id;
    setTeaching(false);
    setActive(next);
  }
  useLayoutEffect(() => {
    function follow() {
      if (new URLSearchParams(location.search).get("play")!=="nico-labs") return;
      if (active && lastCard.current !== "nl-cambridge") lastCard.current="lab-"+active.id;
      const next=linkedWorkshop(), n=linkedLesson(next);
      setStudio(new URLSearchParams(location.search).has("studio"));
      setTopic(linkedTopic());
      setCoach(linkedCoach());
      setLesson(n);
      setTeaching(n>1&&!guided(next));
      setActive(next);
    }
    window.addEventListener("popstate",follow);
    return ()=>window.removeEventListener("popstate",follow);
  },[active]);
  useLayoutEffect(() => {
    if (active || coach) {
      window.scrollTo(0, 0);
      heading.current?.focus({ preventScroll: true });
    } else if (lastCard.current) {
      const previous = document.getElementById(lastCard.current);
      previous?.focus({ preventScroll: true });
      previous?.scrollIntoView({ block: lastCard.current === "nl-cambridge" ? "nearest" : "center" });
      lastCard.current = null;
    }
  }, [active,coach]);

  if (coach && !active) return <section className="nl-workshop" aria-labelledby="nl-title">
    <div className="nl-top">
      <button type="button" className="nl-back" onClick={()=>openCoach(null)}>
        <WorldIcon name="next" /> Nico Labs
      </button>
      <h2 id="nl-title" ref={heading} tabIndex={-1}>{es?"Práctica de la Copa":"Cup practice"}</h2>
    </div>
    <Suspense fallback={<p role="status">{es?"Preparando…":"Getting ready…"}</p>}>
      <MathCoach key={coach} es={es} op={coach} onClose={()=>openCoach(null)}/>
    </Suspense>
  </section>;

  function toggleStudio(open:boolean){
    const url=new URL(location.href);
    if(open)url.searchParams.set("studio","1");
    else url.searchParams.delete("studio");
    history.replaceState(history.state,"",url);
    setStudio(open);
    window.scrollTo(0,0);
  }
  if(studio&&!active)return <Suspense fallback={<p role="status">{es?"Preparando…":"Getting ready…"}</p>}>
    <Expeditions es={es} close={()=>toggleStudio(false)} visit={(id,n)=>{const w=workshops.find(x=>x.id===id);if(w){toggleStudio(false);show(w,n)}}}/>
  </Suspense>;
  if (!active) return (
    <section className="nl-directory">
    {englishLab && <button type="button" id="nl-cambridge"
      onClick={() => { lastCard.current = "nl-cambridge"; show(englishLab); }}
      style={{display:"flex",alignItems:"center",width:"100%",gap:"clamp(9px,2vw,20px)",
        background:"linear-gradient(110deg,#123259,#214784)",color:"#fff",textAlign:"left",
        border:"2px solid #ffdc71",borderRadius:20,padding:8,margin:"8px 0",cursor:"pointer"}}>
      <img src={englishLab.art} alt="" width="82" height="72"
        style={{width:"clamp(60px,18vw,110px)",objectFit:"cover",borderRadius:13}} />
      <span style={{flex:1,font:"800 clamp(18px,3vw,26px)/1.12 var(--display)"}}>
        {es ? "Inglés Cambridge" : "Cambridge English"}
        <small style={{display:"block",marginTop:5,color:"#b5fff1",font:"700 14px/1.3 system-ui"}}>
          {es ? "198 historias · Preguntas y juegos" : "198 stories · Questions & games"}
        </small>
      </span>
      <b aria-hidden="true" style={{borderRadius:"50%",background:"#ffdf79",color:"#102748",
        font:"900 21px/36px system-ui",width:36,textAlign:"center"}}>→</b>
    </button>}
    <div className="nl-school-nav">
      <a href={"/school/?lang="+(es?"es-MX":"en")}><img src="/orbit.svg" width="37" height="37" alt=""/>{es?"Aula de Nico":"Nico’s Classroom"}</a>
      <a href={"/school/?lang="+(es?"es-MX":"en")+"#lessons"}>{es?"Ver lecciones":"Browse lessons"} →</a>
    </div>
    <button type="button" className="nl-expedition" onClick={()=>toggleStudio(true)}>
      <span>{es?"Expediciones e ingeniería":"Expeditions & engineering"}<small>{es?"22 proyectos · 13 misiones":"22 projects · 13 missions"}</small></span><b aria-hidden="true">→</b>
    </button>
    <div className="nl-subjects" role="group" aria-label={es ? "Materias" : "Subjects"}>
      {(Object.keys(topics) as Topic[]).map(id =>
        <button type="button" key={id} data-topic={id} aria-pressed={topic === id}
          onClick={() => chooseTopic(id)}>{topics[id][lang]}</button>)}
    </div>
    {(topic === "all" || topic === "math") && <>
      <VolcanCupCard es={es} />
      <CometCard es={es} />
      <DailyMission es={es} mathOnly={topic==="math"} show={show} coach={openCoach}/>
    </>}
    <div className="nl-directory-info">
      <span role="status">{visible.length} {es ? "talleres" : "workshops"}</span>
      <span>{es ? "En cada taller, abre Clase para imprimir." : "Open Class in any workshop to print."}</span>
    </div>
    <section className="nl-grid" aria-label={es ? "Talleres" : "Workshops"}>
      {visible.map(item => (
        <button type="button" key={item.id} id={`lab-${item.id}`} className="nl-door"
          onClick={() => show(item)}>
          <img src={item.art} alt="" width="372" height="242" decoding="async" />
          <span className="nl-door-label">
            <strong>{item.title[lang]}</strong>
            <span>{item.id === "english" ? (es ? "Inglés Cambridge" : "Cambridge English") : item.hint[lang]}</span>
            <span className="nl-count">{item.id==="english"?(es?"198 historias":"198 stories"):lessonCount(item.id)+(es?" lecciones":" lessons")}</span>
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
        <h2 id="nl-title" ref={heading} tabIndex={-1}><img className="nl-action" src={active.art} alt="" />{active.title[lang]}</h2>
        <button type="button" className="nl-class-open" aria-expanded={teaching} onClick={() => setTeaching(!teaching)}>
          <svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"><path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/></svg>
          {es ? "Clase" : "Class"}
        </button>
      </div>
      {(active.id!=="english"||teaching)&&<>
      {active.id==="english"&&<strong>{es?"Clase · Fichas para imprimir":"Class · Printable worksheets"}</strong>}
      <LessonPicker lab={active.id} lesson={lesson} es={es} onChange={selectLesson}/>
      <Recording id={active.id+"-"+lesson} es={es} intro/>
      <LabVoice key={active.id+lesson} es={es}/>
      <LearningCheck key={active.id+lesson} lab={active.id} lesson={lesson} es={es}/>
      </>}
      {teaching && <Suspense fallback={<p role="status">{es ? "Preparando…" : "Getting ready…"}</p>}>
        <Classroom key={lesson} lesson={lesson} id={active.id} title={active.title[lang]} es={es} />
      </Suspense>}
      <div className="nl-desk">
        <Suspense fallback={<p role="status">{es ? "Abriendo el taller…" : "Opening the workshop…"}</p>}>
          {active.id==="blackhole"
            ? <active.Panel es={es} lesson={lesson} onLesson={selectLesson}/>
            : active.id==="creature" || active.id==="clouds"
              ? <active.Panel key={lesson} es={es} lesson={lesson}/>
              : <active.Panel es={es}/>}
        </Suspense>
      </div>
      <aside className="nl-pair">
        <img className="nl-buddy" src={active.art} alt="" />
        <div><strong>{es ? "Para hacer juntos" : "Try it together"}</strong>
        <p>{active.together[lang]}</p></div>
      </aside>
    </section>
  );
}
