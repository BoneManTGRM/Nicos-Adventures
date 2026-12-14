import { useRef, useState, type PointerEvent } from "react";
import { dayMinutes, digital, elapsed, moveHand, timeWords, wrap } from "./clockModel";
import "./clock.css";

type Hand = "hour" | "minute";
type Mode = "read" | "practice" | "elapsed";
const tasks = [510, 915, 705, 0, 720, 1075, 430, 1295, 61, 539, 850, 1132];
const rad = Math.PI / 180;

function Dial({ time, es, change }: { time: number; es: boolean; change: (t: number) => void }) {
  const drag = useRef<{ id: number; hand: Hand; offset: number; current: number } | null>(null);
  const [held, setHeld] = useState<Hand | null>(null);
  const angle = { hour: time % 720 / 2, minute: time % 60 * 6 };

  function touch(e: PointerEvent<SVGSVGElement>) {
    if (e.type === "pointerdown" && (drag.current || e.button !== 0)) return;
    if (e.type === "pointermove" && drag.current?.id !== e.pointerId) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) * 400 / rect.width - 200;
    const y = (e.clientY - rect.top) * 400 / rect.height - 200;
    const radius = Math.hypot(x, y);
    if (radius < 19) return;
    const degrees = wrap(Math.atan2(x, -y) / rad, 360);
    if (e.type === "pointerdown") {
      const distance = (a: number, r: number) => Math.hypot(x - r * Math.sin(a * rad), y + r * Math.cos(a * rad));
      const h = distance(angle.hour, 93), m = distance(angle.minute, 154);
      const hand: Hand = Math.min(h, m) < 31 ? (h < m ? "hour" : "minute")
        : (e.target as Element).closest("[data-hand]")?.getAttribute("data-hand") === "minute" || radius > 140 ? "minute" : "hour";
      // Keep the finger's initial offset so grabbing the short hand at 3:45 does not jump to 4:45.
      const onHand = Math.min(h, m) < 31 || !!(e.target as Element).closest("[data-hand]");
      const offset = onHand ? degrees - (hand === "hour" ? Math.floor(time / 60) * 30 : angle.minute) : 0;
      drag.current = { id: e.pointerId, hand, offset, current: time };
      setHeld(hand);
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    const g = drag.current;
    if (!g) return;
    const next = moveHand(g.current, g.hand, Math.round((degrees - g.offset) / (g.hand === "hour" ? 30 : 6)));
    if (next !== g.current) change(next);
    g.current = next;
  }
  function release(e: PointerEvent<SVGSVGElement>) {
    if (drag.current?.id === e.pointerId) { drag.current = null; setHeld(null); }
  }

  return <svg className="nt-face" viewBox="0 0 400 400" role="img"
    aria-label={(es ? "Reloj de manecillas, " : "Analog clock, ") + digital(time, false)}
    onPointerDown={touch} onPointerMove={touch} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}>
    <circle cx="200" cy="203" r="196" fill="#102649"/>
    <circle cx="200" cy="199" r="192" fill="#f49927"/>
    <circle cx="200" cy="195" r="189" fill="#ffd454"/>
    <path d="M48 93A186 186 0 0 1 324 56" strokeWidth="7" stroke="#fff6ae" fill="none" strokeLinecap="round"/>
    <circle cx="200" cy="200" r="178" fill="#fff0e6" stroke="#162642" strokeWidth="5"/>
    <circle cx="200" cy="200" r="140" fill="#fff" stroke="#ffc9b6" strokeWidth="2"/>
    {Array.from({ length: 60 }, (_, i) => <path key={i} d={i % 5 ? "M200 57v5" : "M200 54v10"}
      transform={"rotate(" + (6 * i) + " 200 200)"} stroke={i % 5 ? "#db9a8f" : "#bd3952"}
      strokeWidth={i % 5 ? 2 : 5} strokeLinecap="round"/>)}
    {Array.from({ length: 12 }, (_, i) => {
      const dx = Math.sin(i * Math.PI / 6), dy = -Math.cos(i * Math.PI / 6);
      return <g key={i} textAnchor="middle" fontWeight="900">
        <text x={200 + dx * 161} y={207 + dy * 161} fontSize="22" fill="#a01f45">{String(i * 5).padStart(2, "0")}</text>
      </g>;
    })}
    <circle cx="200" cy="200" r="86" fill="#f3fafc"/>
    <circle cx="200" cy="200" r="78" fill="none" stroke="#c5e3ef" strokeDasharray="3 7" strokeWidth="3"/>
    {(["hour", "minute"] as const).map(hand => {
      const hour = hand === "hour";
      const shape = hour ? "M-12 15L-10-72H-19L0-97 19-72H10L12 15Z" : "M-6 19L-5-130H-12L0-147 12-130H5L6 19Z";
      return <g key={hand} data-hand={hand} transform={"translate(200 200) rotate(" + angle[hand] + ")"}>
        <path d={shape} fill="#101d48" opacity=".2" transform="translate(3 5)"/>
        <path d={shape} fill={hour ? "#247cef" : "#fb4868"} stroke={hour ? "#052f89" : "#ae1745"}
          strokeWidth={held === hand ? 5 : 2.5} strokeLinejoin="round"/>
        <path d={hour ? "M-3-20v-46" : "M-1-20v-108"} fill="none" stroke="#fff" opacity=".6" strokeWidth="3" strokeLinecap="round"/>
      </g>;
    })}
    {Array.from({ length: 12 }, (_, i) => <text key={i} textAnchor="middle" pointerEvents="none"
      x={200 + Math.sin(i * Math.PI / 6) * 115} y={211 - Math.cos(i * Math.PI / 6) * 115}
      fontSize="34" fontWeight="900" fill="#163f90" stroke="white" strokeWidth="4" paintOrder="stroke">{i || 12}</text>)}
    <circle cx="200" cy="200" r="16" fill="#ffca3c" stroke="#132642" strokeWidth="4"/>
    <circle cx="196" cy="195" r="5" fill="#fff5ab"/>
  </svg>;
}

function Sky({ time }: { time: number }) {
  const night = time < 360 || time >= 1080;
  const twilight = !night && (time < 450 || time >= 1020);
  const fraction = wrap(time - (night ? 1080 : 360), 720) / 720;
  const x = fraction < .5 ? 38 : 362, y = 108 - 72 * Math.sin(fraction * Math.PI);
  return <svg className="nt-sky" viewBox="0 0 400 425" preserveAspectRatio="none" aria-hidden="true">
    <rect width="400" height="425" fill={night ? "#202858" : twilight ? "#ffb481" : "#85dcf8"}/>
    {night ? [20, 85, 124, 210, 268, 310, 368].map(i =>
      <path key={i} fill="#fff6bd" transform={"translate(" + i + " " + (i % 50 + 8) + ")"} d="M0-6L2-2 6 0 2 2 0 6-2 2-6 0-2-2Z"/>) :
      <path fill="#fff" opacity=".72" d="M-10 52Q7 25 21 42Q46 2 65 41Q91 31 101 52ZM305 63Q310 44 330 47Q353 14 379 49Q397 39 413 63Z"/>}
    <g transform={"translate(" + x + " " + y + ")"}>
      <circle r="33" fill="#fff" opacity=".24"/>
      <circle r="21" fill={night ? "#fff3af" : "#ffdf40"} stroke={night ? "#fff" : "#fff1a1"} strokeWidth="3"/>
      {night && <circle r="18" cx="12" cy="-7" fill="#202858"/>}
    </g>
    <g transform="translate(0 300)">
    <path d="M-4 93L44 53 90 94 292 105 353 55 412 106V132H-4Z" fill={night ? "#414687" : "#3586ad"}/>
    <path d="M26 68L44 53 63 70 48 67 41 74 37 67ZM336 69L353 55 369 69 353 65 349 72Z" fill="#eefaff"/>
    <path d="M-5 83Q46 70 125 114Q222 130 306 93Q361 75 405 86V130H-5Z" fill={night ? "#263d66" : "#50bda1"}/>
    <path d="M-4 101Q53 94 93 120H301Q332 92 406 95V133H-4Z" fill={night ? "#17284b" : "#147b70"}/>
    {[15, 34, 59, 318, 361, 385].map(i => <path key={i} d="M0 1V-14M-9-10H9L3-19H7L0-32-7-19H-3Z"
      transform={"translate(" + i + " " + (i % 18 + 103) + ")"} stroke={night ? "#112044" : "#085369"} fill={night ? "#112044" : "#085369"} strokeWidth="2"/>)}
    </g>
  </svg>;
}

export default function Clock({ es }: { es: boolean }) {
  const t = (en: string, mx: string) => es ? mx : en;
  const [mode, setMode] = useState<Mode>("read");
  const [time, setTime] = useState(610);
  const [start, setStart] = useState(610);
  const [end, setEnd] = useState(695);
  const [editingEnd, setEditingEnd] = useState(true);
  const [task, setTask] = useState(0);
  const [checked, setChecked] = useState(false);
  const [use24, setUse24] = useState(false);
  const practice = mode === "practice", interval = mode === "elapsed";
  const selected = interval ? (editingEnd ? end : start) : time;
  const target = tasks[task];
  const diff = elapsed(start, end);
  const correct = time === target;
  const hint = Math.floor(time / 60) % 12 !== Math.floor(target / 60) % 12
    ? t("Move the short blue hand to the hour.", "Mueve la manecilla azul corta a la hora.")
    : time % 60 !== target % 60 ? t("Move the long red hand to the minutes.", "Mueve la manecilla roja larga a los minutos.")
    : t("Switch AM and PM.", "Cambia entre AM y PM.");
  function change(next: number) {
    const value = wrap(next, dayMinutes);
    if (interval) (editingEnd ? setEnd : setStart)(value);
    else setTime(value);
    setChecked(false);
  }

  return <div className="nl-clock">
    <div className="nt-layout">
      <div className="nt-modes">
        {([["read", t("Read", "Leer")], ["practice", t("Practice", "Practicar")], ["elapsed", t("How long?", "¿Cuánto dura?")]] as const)
          .map(([id, text]) => <button type="button" key={id} data-mode={id} aria-pressed={id === mode}
            onClick={() => { setMode(id); setChecked(false); }}>{text}</button>)}
      </div>
      <div className="nt-stage">
        <Dial time={selected} es={es} change={change}/>
        <div className="nt-readout">
          <Sky time={selected}/>
          <strong>{digital(selected, use24)}</strong>
        </div>
      </div>
      <div className="nt-controls">
        {practice && <div className="nt-task">
          <b>{t("Set the clock to ", "Marca esta hora · ")}{digital(target, use24)}</b>
          <div>
            <button type="button" data-action="check" onClick={() => setChecked(true)}>{t("Check", "Revisar")}</button>
            <button type="button" data-action="next" onClick={() => { setChecked(false); setTask((task + 1) % tasks.length); }}>{t("Next", "Siguiente")} →</button>
          </div>
          <span role="status">{checked && (correct ? t("You got it! ", "¡Muy bien! ") + timeWords(time, es) : hint)}</span>
        </div>}
        {interval && <div className="nt-elapsed">
          <div>{[start, end].map((value, i) =>
            <button type="button" key={i} data-time={i ? "end" : "start"} aria-pressed={editingEnd === !!i}
              onClick={() => setEditingEnd(!!i)}>{i ? t("End", "Fin") : t("Start", "Inicio")}<b>{digital(value, use24)}</b></button>)}</div>
          <span role="status">{t("Time passed", "Tiempo transcurrido")} · <strong>{Math.floor(diff / 60)} h {diff % 60} min</strong></span>
          {end < start && <small>{t("The end is on the next day.", "La hora final es del día siguiente.")}</small>}
        </div>}
        {!practice && !interval && <strong className="nt-words">{timeWords(selected, es)}</strong>}
        <div className="nt-adjust">
          {([60, 5, 1] as const).map(step => {
            const label = step === 60 ? t("1 hour", "1 hora") : step + " min";
            return <div key={step}>
              <span>{label}</span>
              {[-step, step].map(delta => <button type="button" key={delta} data-change={delta}
                aria-label={(delta > 0 ? t("Add ", "Sumar ") : t("Subtract ", "Restar ")) + label}
                onClick={() => change(selected + delta)}>{delta > 0 ? "+" : "−"}</button>)}
            </div>;
          })}
        </div>
        <div className="nt-options">
          <button type="button" data-action="period" onClick={() => change(selected + 720)}>AM ⇄ PM</button>
          <button type="button" data-action="format" aria-pressed={use24} onClick={() => setUse24(!use24)}>24 h</button>
          <button type="button" data-action="now" onClick={() => {
            const now = new Date(); change(now.getHours() * 60 + now.getMinutes());
          }}>{t("Now", "Ahora")}</button>
        </div>
        <p>{interval ? t("Choose Start or End, then set that time. Try crossing midnight.", "Elige Inicio o Fin y ajusta esa hora. Prueba pasar la medianoche.")
          : t("Drag a hand. The short blue hand shows hours. The long red hand shows minutes.", "Arrastra una manecilla. La azul corta marca las horas y la roja larga marca los minutos.")}</p>
        <details>
          <summary>{t("Why does the short hand move too?", "¿Por qué se mueve también la corta?")}</summary>
          <p>{t("One trip around the clock takes the long hand 60 minutes. In that time, the short hand moves one number. Each big mark is 5 minutes.",
            "La manecilla larga tarda 60 minutos en dar una vuelta. En ese tiempo, la corta avanza un número. Cada marca grande equivale a 5 minutos.")}</p>
          <p>{t("12 AM is midnight. 12 PM is noon. The sky here is an example.", "Las 12 AM son la medianoche. Las 12 PM son el mediodía. El cielo es un ejemplo.")}</p>
        </details>
      </div>
    </div>
  </div>;
}
