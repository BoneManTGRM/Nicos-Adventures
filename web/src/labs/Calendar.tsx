import { useState } from "react";
import { dayDate, dayIndex, lengthOfMonth, maxDate, minDate, monthGrid, shiftMonth, today } from "./calendarModel";
import "./calendar.css";

const questions = [
  [dayIndex(2028, 1, 28), 1],
  [dayIndex(2027, 2, 1), -1],
  [dayIndex(2026, 11, 27), 7],
  [dayIndex(2027, 0, 6), -10],
  [dayIndex(2029, 3, 22), 14],
  [dayIndex(2026, 9, 1), -3],
  [dayIndex(2030, 5, 8), 17],
];
const years = Array.from({ length: 201 }, (_, i) => 1900 + i);
const months = [
  ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"],
];
const weekdays = [
  ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"],
];
type Mode = "explore" | "count" | "practice";
function Flight() {
  return <svg className="ncal-flight" viewBox="0 0 180 118" aria-hidden="true">
    <path fill="#55b7f1" d="M5 96Q10 73 39 83Q55 48 89 73Q112 69 120 91Q144 59 170 79Q187 65 200 72V118H-5Z"/>
    <path fill="#c2f0ff" d="M-8 118Q20 80 50 104Q71 78 104 93Q129 65 147 85Q176 67 200 83V118Z"/>
    <path fill="#fff" d="M77 118Q90 89 117 103Q142 84 160 95Q171 76 187 82V118Z"/>
    <path d="M0 39C60 22 44 77 27 57S72 21 111 57" fill="none" stroke="#b6edfc" strokeWidth="2" strokeLinecap="round" strokeDasharray="5 6"/>
    <g strokeLinejoin="round" stroke="#162642" strokeWidth="3.5">
      <path d="M66 39L157 12 126 81 109 58 93 72 89 51Z" fill="#ffcf4c"/>
      <path d="M157 12L96 49 93 72 109 58 126 81Z" fill="#ff833b"/>
      <path d="M157 12L103 55 126 81Z" fill="#ffef99"/>
    </g>
    <path fill="#fff189" d="M52 4L55 14 65 17 55 20 52 30 49 20 39 17 49 14ZM157 49L159 55 166 57 159 59 157 66 155 59 148 57 155 55Z"/>
  </svg>;
}

export default function Calendar({ es }: { es: boolean }) {
  const t = (en: string, mx: string) => es ? mx : en;
  const [mode, setMode] = useState<Mode>("explore");
  const [date, setDate] = useState(today);
  const [first, setFirst] = useState(date);
  const [last, setLast] = useState(date + 10);
  const [editingLast, setEditingLast] = useState(true);
  const [hasCounted, setHasCounted] = useState(false);
  const [monday, setMonday] = useState(true);
  const [problem, setProblem] = useState(0);
  const [answer, setAnswer] = useState(questions[0][0]);
  const [checked, setChecked] = useState(false);
  const [base, shift] = questions[problem];
  const count = mode === "count";
  const practice = mode === "practice";
  const value = count ? (editingLast ? last : first) : practice ? answer : date;
  const current = dayDate(value);
  const day = current.getUTCDate(), month = current.getUTCMonth(), year = current.getUTCFullYear();
  const monthNames = months[+es], names = weekdays[+es];
  const leap = lengthOfMonth(year, 1) === 29;
  const firstLeap = years.find(y => y >= year && lengthOfMonth(y, 1) === 29) ?? 2096;
  const distance = Math.abs(last - first);
  const inRange = (n: number) => n >= minDate && n <= maxDate;
  const days = (n: number) => n + (n === 1 ? t(" day", " día") : t(" days", " días"));
  const weeks = (n: number) => n + (n === 1 ? t(" week", " semana") : t(" weeks", " semanas"));
  const display = (index: number, compact = false) => dayDate(index).toLocaleDateString(es ? "es-MX" : "en-US", {
    day: "numeric", month: compact ? "short" : "long", year: "numeric", timeZone: "UTC",
  });
  function choose(index: number) {
    if (!inRange(index)) return;
    if (count) (editingLast ? setLast : setFirst)(index);
    else if (practice) setAnswer(index);
    else setDate(index);
    setChecked(false);
  }
  function nextQuestion() {
    const index = (problem + 1) % questions.length;
    setProblem(index);
    setAnswer(questions[index][0]);
    setChecked(false);
  }
  const dateLabel = (i: number) => names[dayDate(i).getUTCDay()] + ", " + display(i);
  const task = days(Math.abs(shift)) + (shift < 0 ? t(" before ", " antes del ") : t(" after ", " después del ")) + display(base);
  const diff = answer - (base + shift);
  const outcome = diff === 0 ? t("That’s it! ", "¡Muy bien! ") + names[current.getUTCDay()]
    : (diff > 0 ? t("Go back ", "Retrocede ") : t("Go forward ", "Avanza ")) + days(Math.abs(diff)) + ".";
  return <div className="nl-calendar">
    <div className="ncal-layout">
      <div className="ncal-modes">
        {([["explore", t("Explore", "Explorar")], ["count", t("Count days", "Contar días")], ["practice", t("Practice", "Practicar")]] as const)
          .map(([id, label]) => <button type="button" key={id} data-mode={id} aria-pressed={mode === id}
            onClick={() => {
              if (id === "count" && !hasCounted) {
                setFirst(date);
                setLast(inRange(date + 10) ? date + 10 : date - 10);
                setHasCounted(true);
              }
              setMode(id);
              setChecked(false);
            }}>{label}</button>)}
      </div>
      <div className="ncal-book">
        <div className="ncal-header">
          <span>{names[current.getUTCDay()]}</span>
          <strong>{display(value, true)}</strong>
          <Flight/>
        </div>
        <div className="ncal-nav">
          <button type="button" disabled={!inRange(shiftMonth(value, -1))} data-month="-1"
            aria-label={t("Previous month", "Mes anterior")} onClick={() => choose(shiftMonth(value, -1))}>‹</button>
          <div className="ncal-month">
            <span aria-hidden="true">{monthNames[month].slice(0, 3)} ▾</span>
            <select value={month} aria-label={t("Month", "Mes")} onChange={event => choose(shiftMonth(value, Number(event.target.value) - month))}>
              {monthNames.map((name, i) => <option key={i} value={i}>{name}</option>)}
            </select>
          </div>
          <select value={year} aria-label={t("Year", "Año")} onChange={event => choose(shiftMonth(value, (Number(event.target.value) - year) * 12))}>
            {years.map(y => <option key={y} value={y}>{y}</option>)}
          </select>
          <button type="button" disabled={!inRange(shiftMonth(value, 1))} data-month="1"
            aria-label={t("Next month", "Mes siguiente")} onClick={() => choose(shiftMonth(value, 1))}>›</button>
        </div>
        <div className="ncal-grid">
          {names.map((_, i) => {
            const name = names[(i + Number(monday)) % 7];
            return <b key={i} title={name}>{name.slice(0, 2)}</b>;
          })}
          {monthGrid(year, month, monday).map(index => {
            const d = dayDate(index);
            const within = count && index > Math.min(first, last) && index < Math.max(first, last);
            const other = count ? index === (editingLast ? first : last) : practice && index === base;
            return <button key={index} type="button" data-day={d.getUTCMonth() === month ? d.getUTCDate() : undefined}
              data-other={other} data-span={within} data-weekend={d.getUTCDay() % 6 === 0}
              disabled={!inRange(index)} aria-label={dateLabel(index)} aria-pressed={index === value}
              onClick={() => choose(index)}>{d.getUTCDate()}</button>;
          })}
        </div>
      </div>
      <div className="ncal-actions">
        {practice && <div className="ncal-challenge">
          <strong>{t("Find this date", "Encuentra la fecha")}</strong>
          <b>{task}</b>
          <div><button type="button" data-action="check" onClick={() => setChecked(true)}>{t("Check", "Revisar")}</button>
            <button type="button" data-action="next" onClick={nextQuestion}>{t("Next", "Siguiente")} →</button></div>
          <span role="status">{checked && outcome}</span>
        </div>}
        {count && <div className="ncal-range">
          <div>{[first, last].map((n, i) =>
            <button type="button" key={i} data-endpoint={i ? "b" : "a"} aria-pressed={editingLast === !!i}
              onClick={() => setEditingLast(!!i)}>{i ? t("Date B", "Fecha B") : t("Date A", "Fecha A")}<b>{display(n, true)}</b></button>)}</div>
          <strong role="status">{days(distance)}</strong>
          {distance >= 7 && <span>{weeks(Math.floor(distance / 7)) + (distance % 7 ? " + " + days(distance % 7) : "")}</span>}
          <p>{t("Pick A or B, then tap a date. Count the steps between them. Tomorrow is one step from today.",
            "Elige A o B y toca una fecha. Cuenta los pasos entre ellas. De hoy a mañana hay un paso.")}</p>
        </div>}
        {!practice && !count && <div className="ncal-facts">
          <strong>{monthNames[month]} · {days(lengthOfMonth(year, month))}</strong>
          <span>{t("Day ", "Día ")}{value - dayIndex(year, 0, 1) + 1}{t(" of ", " de ")}{leap ? 366 : 365}</span>
        </div>}
        <div className="ncal-jumps">
          {[-7, -1, 1, 7].map(step => <button key={step} type="button" disabled={!inRange(value + step)}
            data-jump={step} onClick={() => choose(value + step)}>{step < 0 ? "−" : "+"}{days(Math.abs(step))}</button>)}
        </div>
        <div className="ncal-options">
          <button type="button" data-action="today" onClick={() => choose(today())}>{t("Today", "Hoy")}</button>
          <button type="button" onClick={() => setMonday(!monday)}>
            {t("Start on ", "Iniciar en ")}{monday ? t("Sunday", "domingo") : t("Monday", "lunes")}
          </button>
        </div>
        {!count && !practice && <div className="ncal-leap">
          <strong>{year}{leap ? t(" is a leap year", " es bisiesto") : t(" has 365 days", " tiene 365 días")}</strong>
          <p>{t("In a leap year, February gets an extra day. That makes 366 days.", "En un año bisiesto, febrero tiene un día más. En total son 366 días.")}</p>
          <button type="button" data-action="leap" onClick={() => choose(dayIndex(firstLeap, 1, 29))}>
            {t("See ", "Ver ")}{display(dayIndex(firstLeap, 1, 29), true)} →
          </button>
        </div>}
      </div>
    </div>
  </div>;
}
