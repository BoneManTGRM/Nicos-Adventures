import {useState} from "react";
import {useAppStore} from "../app/AppStoreContext";
import {TeachNico} from "../school/TeachNico";
import {explanationFor, lessonTitle, stepsFor} from "../school/course";
import {score, type Plan, type Picked} from "../school/model";
import {begin, finish, lessonKey, operation, putCheck, suggest, type MissionKey, type Operation, type Practice} from "./dailyMissions";
import {usePractice, useDay} from "./usePractice";
import {workshops, type LabId, type Workshop} from "./workshops";
import "./dailyMission.css";

const skills = {
  add: ["Addition", "Sumas"], sub: ["Subtraction", "Restas"],
  mul: ["Multiplication", "Multiplicaciones"], div: ["Division", "Divisiones"],
};
const labels = {
  assist: ["Practice from Volcán Cup", "Práctica de la Copa Volcán"],
  resume: ["Continue your mission", "Continúa tu misión"],
  review: ["Time to review", "Hora de repasar"],
  practiced: ["Practice logged", "Práctica registrada"],
  complete: ["Mission complete", "Misión cumplida"],
  discover: ["Today’s mission", "Misión de hoy"],
};
const seed = () => Math.floor(Math.random()*10000);
function detail(key: MissionKey, es: boolean) {
  const [id,n] = key.split(":");
  const op = operation(n), lab = id as LabId, lesson = Number(n);
  const workshop = workshops.find(w => w.id === lab);
  const title = op ? skills[op][+es] : lessonTitle({lab,lesson},es);
  return {title, workshop, lesson, op};
}
function dueText(p: Practice, day: number, es: boolean) {
  if (p.run) return es ? "En curso" : "In progress";
  if (p.due <= day) return es ? "Repasar hoy" : "Review today";
  if (p.due === day+1) return es ? "Repaso mañana" : "Review tomorrow";
  const date = new Date(p.due*86400000).toLocaleDateString(es?"es-MX":"en", {timeZone:"UTC", month:"short", day:"numeric"});
  return (es?"Repaso · ":"Review · ") + date;
}

type Props = {es:boolean; mathOnly:boolean; show:(workshop:Workshop,lesson:number)=>void; coach:(op:Operation)=>void};
export function DailyMission({es, mathOnly, show, coach}: Props) {
  const {profile, commitProfile, saveState} = useAppStore();
  const day = useDay(), data = profile.dailyMissions ?? {};
  const {key, reason} = suggest(data, day, profile.id);
  const {op, workshop, title} = detail(key, es);
  if (mathOnly && (!op || reason==="complete")) return null;
  const checks = data.checks ?? {};
  const keys = (Object.keys(checks) as MissionKey[]).sort((a,b) =>
    Number(!!checks[b]?.run)-Number(!!checks[a]?.run) || checks[a]!.due-checks[b]!.due);
  function start(target: MissionKey) {
    const item = detail(target,es);
    if (item.op) return coach(item.op);
    if (!item.workshop) return;
    const n = seed();
    commitProfile(current => {
      const old = current.dailyMissions ?? {};
      return {...current, dailyMissions: putCheck(old,target,begin(old.checks?.[target],day,n))};
    });
    show(item.workshop,item.lesson);
  }
  const action = (reason==="complete" || reason==="practiced") ? (es?"Repetir":"Try again")
    : reason==="resume" ? (es?"Continuar":"Resume") : (es?"Empezar":"Start");
  return <section className="nl-mission" data-mission={reason} aria-label={es?"Mi misión":"My mission"}>
    <div className="nm-lead">
      <img alt="" src={workshop?.art ?? "/games/nico-volcan-cup/art/cover.webp"} width="108" height="78"/>
      <div><span className="nm-label">{labels[reason][+es]}</span>
        <strong>{title}</strong>
        <span>{(reason==="complete" || reason==="practiced") ? dueText(checks[key]!,day,es)
          : op ? (es?"Arma el modelo y resuelve dos retos.":"Build a model and solve two challenges.")
          : (es?"Explora y contesta tres preguntas.":"Explore and answer three questions.")}</span>
      </div>
      <button type="button" data-start-mission className="nm-action" onClick={()=>start(key)}>{action} →</button>
    </div>
    {keys.length>0 && !mathOnly && <details className="nm-history">
      <summary>{es?"Mi progreso":"My progress"} · {profile.playerName}</summary>
      <div>{keys.map(k=>{
        const item=detail(k,es), p=checks[k]!;
        return <button type="button" key={k} onClick={()=>start(k)}>
          <strong>{item.title}</strong>
          <span>{p.rounds>0 && p.score+"/"+(item.op?2:3)+" · "}{dueText(p,day,es)} →</span>
        </button>;
      })}</div>
    </details>}
    {saveState.status==="error" && <p role="alert">{es?"Este navegador no guardó tu progreso.":"This browser couldn’t save your progress."}</p>}
  </section>;
}

export function LearningCheck({lab, lesson, es}: {lab: LabId; lesson: number; es: boolean}) {
  const {p, day, store, saved} = usePractice(lessonKey(lab,lesson));
  const [open,setOpen] = useState(!!p?.run?.choices.length);
  const [result,setResult] = useState<{plan:Plan;picks:Picked[]} | null>(null);
  const run = p?.run;
  const steps = stepsFor({lab,lesson},es);
  const plan:Plan = {lab,lesson,es,count:3,level:(p?.rounds??0)%3,seed:run?.seed??0};
  const picks = (run?.choices ?? []).map(choice=>({choice,hint:false}));
  const {next,items} = score(plan,picks);
  const previous = items.at(-1);
  const ended = !run && p && p.rounds>0;
  function start() {
    store(begin(p,day,seed()));
    setResult(null);
    setOpen(true);
  }
  function answer(choice:number) {
    if (!p || !run) return;
    const round = score(plan,[...picks,{choice,hint:false}]);
    if (round.done) {
      store(finish(p,day,round.right,3));
      setResult({plan,picks:[...picks,{choice,hint:false}]});
    } else {
      store({...p,run:{...run,choices:[...run.choices,choice]}});
    }
  }
  // Re-localize the final item too, even though completing a run clears its answers.
  const complete = result && score({...result.plan,es},result.picks);
  const last = run ? previous : complete?.items.at(-1);
  const correct = last?.passed;
  const why = last && explanationFor(plan,last.id,es);
  return <section className="nl-check" aria-label={es?"Práctica individual":"Individual practice"}>
    <div className="nm-check-head">
      <div>{run ? <strong>{es?"Tu misión":"Your mission"} · {run.choices.length}/3</strong>
        : ended ? <strong>{es?"Último intento":"Last check"} · {p.score}/3 · {dueText(p,day,es)}</strong>
        : <strong>{es?"Practica a tu ritmo":"Practice at your pace"}</strong>}
        {!open && (lesson>5 ? <details className="nm-task">
          <summary>{steps[0]}</summary>
          <p>{steps[1]}</p><p>{steps[2]}</p>
        </details> : run && <p>{steps[1]}</p>)}
      </div>
      {run && open ? <button type="button" className="nm-switch" onClick={()=>setOpen(false)}>{es?"Explorar":"Explore"} ↓</button>
        : <button type="button" data-open-check className="nm-action" onClick={start}>
          {run && run.choices.length ? (es?"Continuar":"Continue") : ended ? (es?"Repetir":"Try again") : (es?"3 preguntas":"3 questions")} →</button>}
    </div>
    <div aria-live="polite">
      {last && (open || ended) && <div className="nm-check-feedback">
        <b>{correct ? (es?"¡Bien hecho!":"Well done!") : (es?"Repasemos":"Let’s review")}</b>
        <span>{last.prompt} <strong>{last.options[last.correct]}</strong></span>
        {why && <span data-why>{why}</span>}
      </div>}
      {ended && result && <p>{p.score===3 ? (es?"¡Misión cumplida! Explícaselo a alguien.":"Mission complete! Try explaining it to someone.") : steps[4]}</p>}
      {run && open && next && <fieldset key={next.id}>
        <legend>{next.prompt}</legend>
        {next.options.map((option,i)=><button type="button" key={i} data-answer={i} onClick={()=>answer(i)}>{option}</button>)}
      </fieldset>}
    </div>
    {ended && result && complete && <TeachNico plan={{...result.plan,es}} items={complete.items}/>}
    {!saved && <p role="alert">{es?"No se pudo guardar este intento.":"This attempt couldn’t be saved."}</p>}
  </section>;
}
