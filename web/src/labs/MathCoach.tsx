import {useId, useRef, useState, type FormEvent} from "react";
import {begin, finish, skillKey, solution, type Fact, type Operation} from "./dailyMissions";
import {MathModel} from "./MathModel";
import {exampleFor, missing, transferFacts, transferSeed} from "./transfer";
import {usePractice} from "./usePractice";
import {nicoVolcanCupUrl} from "./volcanCup";
import "./mathCoach.css";

type Props = {op: Operation; es: boolean; onClose: () => void};
type Feedback = {fact: Fact; seed: number; right: boolean; score?: number};
const signs = {add: "+", sub: "−", mul: "×", div: "÷"};
const spoken = {add: ["plus","más"], sub: ["minus","menos"], mul: ["times","por"], div: ["divided by","entre"]};

export function MathCoach(props: Props) {
  return <PracticeRound key={props.op} {...props} />;
}

function PracticeRound({op, es, onClose}: Props) {
  const t = (en: string, mx: string) => es ? mx : en;
  const {p, data, day, store, saved} = usePractice(skillKey(op));
  const evidence = data.cup?.[op];
  const model = exampleFor(op, evidence);
  const [ready, setReady] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>();
  const [answer, setAnswer] = useState("");
  const status = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const id = useId();
  const run = p?.run;
  const question = run && transferFacts(op, run.seed)[run.choices.length];
  const valid = /^\d{1,3}$/.test(answer) && Number(answer) <= 144;
  const completed = feedback?.score === 2;
  const equation = (fact: Fact, hide = false, read = false) => {
    const terms = [fact.a, fact.b, solution(op, fact.a, fact.b)].map(String);
    if (hide) terms[fact.blank] = read ? t("what number","qué número") : "?";
    return terms[0] + " " + (read ? spoken[op][+es] : signs[op]) + " " + terms[1] +
      (read ? t(" equals "," es igual a ") : " = ") + terms[2];
  };

  function next() {
    setAnswer("");
    setReady(false);
    setFeedback(undefined);
    requestAnimationFrame(() => input.current?.focus());
  }
  function start() {
    const seed = transferSeed(op, model, evidence?.rank ?? 0, Math.random(), feedback?.seed);
    store(begin(p, day, seed));
    next();
  }
  function check(event: FormEvent) {
    event.preventDefault();
    if (!p || !run || !question || !valid || feedback) return;
    const right = Number(answer) === missing(op, question);
    const result = {fact: question, seed: run.seed, right};
    if (!run.choices.length) {
      store({...p, run: {...run, choices: [Number(answer)]}});
      setFeedback(result);
    } else {
      const first = transferFacts(op, run.seed)[0];
      const score = Number(run.choices[0] === missing(op, first)) + Number(right);
      store(finish(p, day, score, 2));
      setFeedback({...result, score});
    }
    requestAnimationFrame(() => status.current?.focus());
  }

  const activity = (fact: Fact) => <MathModel op={op} {...fact} es={es} onReady={() => setReady(true)} />;
  return <div className="nl-coach" data-coach={op} lang={es ? "es-MX" : "en"}>
    {!saved && <div role="alert">{t("This device couldn’t save your progress.", "No se pudo guardar tu avance en este dispositivo.")}</div>}
    {feedback ? <>
      <div className="nl-coach-status" tabIndex={-1} ref={status} role="status">
        <strong>{completed ? t("Two for two!","¡Dos de dos!") : feedback.right
          ? t("You got it!","¡Lo lograste!") : t("Let’s build it together.","Vamos a resolverlo juntos.")}</strong>
        <div role="math" aria-label={equation(feedback.fact, false, true)}>{equation(feedback.fact)}</div>
      </div>
      {!feedback.right && activity(feedback.fact)}
      {completed ? <>
        <span>{t("You found both missing numbers on your own.","Encontraste los dos números que faltaban sin ayuda.")}</span>
        <a className="nl-coach-action" data-coach-return href={nicoVolcanCupUrl(es) + "&practice=" + op}>
          {t("Play Volcán Cup","Jugar la Copa Volcán")} <span aria-hidden="true">→</span>
        </a>
        <button className="nl-coach-close" data-coach-close type="button" onClick={onClose}>
          {t("Back to Labs","Volver a los laboratorios")}
        </button>
      </> : (feedback.right || ready) && (feedback.score === undefined
        ? <button className="nl-coach-action" type="button" data-coach-next onClick={next}>
            {t("Next problem","Siguiente ejercicio")} <span aria-hidden="true">→</span>
          </button>
        : <>
          <span>{t("Solve both on your own to finish. Try two new ones.", "Resuelve los dos sin ayuda para terminar. Prueba con dos nuevos.")}</span>
          <button className="nl-coach-action" type="button" data-coach-retry onClick={start}>
            {t("Try again","Volver a intentar")}
          </button>
        </>)}
    </> : question && run ? (
      <form className="nl-coach-quiz" onSubmit={check}>
        <span className="nl-coach-stage">{t("On your own","Sin ayuda")} · {run.choices.length + 1}/2</span>
        <div className="nl-coach-question" data-coach-question role="math" id={id}
          aria-label={equation(question, true, true)}>{equation(question, true)}</div>
        <label htmlFor={id+"-answer"}>{t("What number goes in the gap?","¿Qué número falta?")}</label>
        <input data-coach-input ref={input} id={id+"-answer"} aria-describedby={id}
          type="text" autoComplete="off" inputMode="numeric" maxLength={3} pattern="[0-9]{1,3}"
          value={answer} onChange={e => setAnswer(e.target.value)} required />
        {!!answer && !valid && <span role="alert">{t("Enter a whole number from 0 to 144.","Escribe un número entero del 0 al 144.")}</span>}
        <button className="nl-coach-action" data-coach-check type="submit" disabled={!valid}>
          {t("Check my answer","Revisar mi respuesta")}
        </button>
      </form>
    ) : <>
      <span className="nl-coach-stage">{t("Build it with stars","Resuelve con estrellas")}</span>
      {activity(model)}
      {ready && <button className="nl-coach-action" type="button" data-coach-start onClick={start}>
        {t("Try two on my own","Resolver dos sin ayuda")} <span aria-hidden="true">→</span>
      </button>}
    </>}
  </div>;
}
