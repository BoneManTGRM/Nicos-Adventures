import { useId, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { idealPhase, monthLength, moonDay, moveMonth } from "./moonModel";
import "./moon.css";

// Teaching references: https://science.nasa.gov/moon/moon-phases/
const names = [
  ["New Moon", "Luna nueva"], ["Waxing crescent", "Luna creciente"],
  ["First quarter", "Cuarto creciente"], ["Waxing gibbous", "Gibosa creciente"],
  ["Full Moon", "Luna llena"], ["Waning gibbous", "Gibosa menguante"],
  ["Last quarter", "Cuarto menguante"], ["Waning crescent", "Luna menguante"],
];
const clues = [
  ["The sunlit half faces away from us. The Moon is still there!", "La mitad iluminada mira hacia el otro lado. ¡La Luna sigue ahí!"],
  ["A thin curve of light grows a little each day.", "La curva de luz crece un poco cada día."],
  ["A quarter of the cycle is over. Can you see half a circle?", "Pasó un cuarto del ciclo. ¿Ves medio círculo?"],
  ["More than half the face looks bright. The light is still growing.", "Más de la mitad se ve brillante y la luz sigue creciendo."],
  ["We see almost the whole sunlit half. Can you spot any dark patches?", "Vemos casi toda la mitad iluminada. ¿Ves manchas oscuras?"],
  ["Most of the face still looks bright. A dark edge is growing.", "Casi toda la cara se ve brillante. El borde oscuro crece."],
  ["Half a circle again! This time the bright part is shrinking.", "¡Otro medio círculo! Esta vez la parte brillante se hace más pequeña."],
  ["One last sliver of light before the cycle starts again.", "Queda una rayita de luz antes de que el ciclo empiece otra vez."],
];
const days = [
  ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"],
  ["Dom","Lun","Mar","Mié","Jue","Vie","Sáb"],
];
const craters = [
  [-54, -30, 16], [37, -41, 9], [23, -36, 6], [72, -25, 8],
  [-35, 22, 13], [-20, 49, 5], [52, 36, 6], [37, 43, 12],
  [16, 63, 7], [-3, -70, 5], [-62, 23, 8], [0, -10, 4], [-17, -63, 9],
  [1, 29, 5], [22, 8, 14], [-44, 55, 5], [61, 9, 7],
];
type Shape = ReturnType<typeof idealPhase>;
type Day = ReturnType<typeof moonDay>;

function Disc({ shape, south, large = false }: { shape: Shape; south: boolean; large?: boolean }) {
  const id = useId();
  // Project the terminator onto the disc. Its horizontal radius goes to zero
  // at a quarter Moon, then the illuminated segment grows past the center.
  const x = 94 * (1 - 2 * shape.fraction);
  const terminator = Math.abs(x) < .001 ? "V-94" : `A${Math.abs(x)} 94 0 0 ${x < 0 ? 1 : 0} 0 -94`;
  return <svg className="lm-disc" viewBox="-100 -100 200 200" aria-hidden="true">
    {large && <defs>
      <radialGradient id={id} cx=".42" cy=".36" r=".68">
        <stop stopColor="#fffce3"/><stop offset=".73" stopColor="#fff1bb"/>
        <stop offset="1" stopColor="#ddbf78"/>
      </radialGradient>
    </defs>}
    <g transform={south ? "rotate(180)" : undefined}>
      <circle r="94" fill={large ? "#364571" : "#263254"}/>
      <path d={`M0 -94 A94 94 0 0 1 0 94 ${terminator} Z`}
        transform={shape.waxing ? undefined : "scale(-1 1)"} fill={large ? `url(#${id})` : "#fff1ac"}/>
      {large && <>
        <path fill="#433055" opacity=".12" d="M-77 -17Q-76 -72 -34 -54C-5 -75 4 -27 -20 -16Q-22 6 -47 -3Q-48 22 -64 13ZM13 -32Q19 -65 38 -56C57 -62 58 -43 53 -35Q73 -12 50 -4C42 13 26 -9 28 -14Q6 -12 13 -32Z"/>
        <g opacity=".19">{craters.map(([cx,cy,r],i)=><g key={i}>
          <circle cx={cx} cy={cy+1} r={r+1} fill="#fffbd2"/>
          <circle cx={cx} cy={cy} r={r} fill="#282644"/>
          <circle cx={cx} cy={cy+1.5} r={r*.79} fill="#746080"/>
        </g>)}</g>
        <path stroke="#fff" opacity=".18" strokeWidth="1.5" d="M-17 77L-20 49 -75 42M-50 72L-20 49 -10 26M-6 54L-20 49 2 65"/>
      </>}
      <circle r="94" fill="none" stroke={large ? "#adbce0" : "#788bb1"} strokeWidth={large ? 1 : 4}/>
    </g>
  </svg>;
}

function Sky() {
  return <svg aria-hidden="true" className="lm-sky" viewBox="0 0 360 200" preserveAspectRatio="none">
    {Array.from({length: 48}, (_,i) => <circle key={i} cx={(i*137)%357} cy={(i*i*3+163)%182}
      r={i%3===0 ? 1.25 : .75} opacity={.25+i%5*.13} fill="white"/>)}
    <path d="M58 28l2 6 6 2-6 2-2 6-2-6-6-2 6-2ZM289 124l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z" fill="#fff099"/>
    <path d="M0 140 46 154 68 152 119 176 182 184 225 171 322 146 360 157V200H0Z" fill="#3f4e80"/>
    <path d="M0 146 58 161 80 158 150 182 191 193 226 176 295 168 360 146V200H0Z" fill="#233360"/>
    <path d="M0 163 90 181 148 197 223 192 301 178 360 166V200H0Z" fill="#151f42"/>
    {[12,30,47,74,301,326,351].map((n,i)=><path key={i} fill="#151f42"
      transform={`translate(${n} ${n < 24 || n > 320 ? 175 : 185}) scale(${i%2 ? 1.1 : .65})`}
      d="M-2 7V-3H-16L-8-15H-13L-6-25H-10L0-45 10-25H6L13-15H8L16-3H2V7Z"/>)}
  </svg>;
}

function Calendar({ month, lang, south, selected, pick }: {
  month: Day[]; lang: number; south: boolean; selected: number; pick?: (d: Date) => void;
}) {
  return <div className="lm-calendar">
    {days[lang].map(d=><span className="lm-week" key={d}>{d}</span>)}
    {Array.from({length: month[0].date.getDay()}, (_,i)=><span key={i} />)}
    {month.map(day=>{
      const num = day.date.getDate();
      const cell = <>
        <span>{num}</span>
        {day.phase % 2 === 0 && <i aria-hidden="true" className="lm-primary"/>}
        <Disc shape={day} south={south}/>
      </>;
      return pick ? <button key={+day.date} type="button" data-moon-day={num}
        aria-label={`${num} · ${names[day.phase][lang]} · ${Math.round(day.fraction*100)}%`}
        aria-pressed={selected===num} onClick={()=>pick(day.date)}>{cell}</button>
        : <div className="lm-cell" key={+day.date}>{cell}</div>;
    })}
  </div>;
}

const today = () => {
  const date = new Date();
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12);
};
const minDate = new Date(1900, 0, 1, 12);
const maxDate = new Date(2100, 11, 31, 12);

export default function Moon({es}: {es: boolean}) {
  const lang = es ? 1 : 0;
  const t = (en:string, mx:string) => es ? mx : en;
  const locale = es ? "es-MX" : "en-US";
  const [date, setDate] = useState(today);
  const [south, setSouth] = useState(false);
  const [example, setExample] = useState<number | null>(null);
  const isCalendar = example === null;
  const year = date.getFullYear(), m = date.getMonth(), day = date.getDate();
  const month = useMemo(() => Array.from({length:monthLength(year,m)}, (_,i) => moonDay(year,m,i+1)), [year,m]);
  const shape = example === null ? month[day-1] : idealPhase(example);
  const { phase } = shape;
  const selectedDate = date.toLocaleDateString(locale,{weekday:"short", day:"numeric", month:"short", year:"numeric"});
  const monthLabel = date.toLocaleDateString(locale, {year:"numeric", month:"long"});
  const note = t("Estimates use local noon. The Moon can look tilted in your sky.",
    "Estimaciones al mediodía local. La Luna puede verse inclinada en tu cielo.");
  const key = <div className="lm-key"><i aria-hidden="true" className="lm-primary"/>
    {t("New, full or quarter Moon", "Luna nueva, llena o en cuarto")}</div>;
  const direction = t(south ? "Southern Hemisphere" : "Northern Hemisphere", south ? "Hemisferio sur" : "Hemisferio norte");
  const step = (by: number) => {
    if (example !== null) setExample((example + by + 8) % 8);
    else setDate(new Date(year,m,day+by,12));
  };
  const cycle = names.map((pair,i)=><button type="button" key={i} data-moon-phase={i}
    aria-pressed={example===i} onClick={()=>setExample(i)}>
    <Disc shape={idealPhase(i)} south={south}/><span>{pair[lang]}</span>
  </button>);

  return <div className="nl-moon">
    <div className="lm-layout">
      <div className="lm-view">
        <div className="lm-scene">
          <Sky/>
          <button type="button" data-moon-action="prev" disabled={isCalendar && date<=minDate}
            aria-label={isCalendar ? t("Previous day","Día anterior") : t("Previous phase","Fase anterior")}
            onClick={()=>step(-1)}>‹</button>
          <Disc shape={shape} south={south} large/>
          <button type="button" data-moon-action="next" disabled={isCalendar && date>=maxDate}
            aria-label={isCalendar ? t("Next day","Día siguiente") : t("Next phase","Fase siguiente")}
            onClick={()=>step(1)}>›</button>
        </div>
        <div className="lm-readout" role="status">
          <div>{isCalendar ? selectedDate : t(`Phase ${phase+1} of 8`, `Fase ${phase+1} de 8`)}</div>
          <strong>{names[phase][lang]}</strong>
          <span>{Math.round(shape.fraction*100)}% {t("sunlit","iluminada")}</span>
        </div>
        {!isCalendar && <p>{clues[phase][lang]}</p>}
      </div>
      <div className="lm-browser">
        <div className="lm-tabs">
          <button type="button" data-moon-mode="calendar" aria-pressed={isCalendar} onClick={()=>setExample(null)}>{t("Calendar","Calendario")}</button>
          <button type="button" data-moon-mode="phases" aria-pressed={!isCalendar} onClick={()=>setExample(phase)}>{t("8 phases","8 fases")}</button>
        </div>
        {isCalendar ? <>
          <div className="lm-month">
            <button type="button" data-moon-action="prev-month" aria-label={t("Previous month","Mes anterior")}
              disabled={year===1900 && m===0} onClick={()=>setDate(moveMonth(date,-1))}>‹</button>
            <strong aria-live="polite">{monthLabel}</strong>
            <button type="button" data-moon-action="next-month" aria-label={t("Next month","Mes siguiente")}
              disabled={year===2100 && m===11} onClick={()=>setDate(moveMonth(date,1))}>›</button>
          </div>
          <Calendar month={month} lang={lang} south={south} selected={day} pick={setDate}/>
          {key}
          <div className="lm-actions">
            <button type="button" data-moon-action="today" onClick={()=>setDate(today())}>{t("Today","Hoy")}</button>
            <button type="button" data-moon-action="print" onClick={()=>window.print()}>
              <svg aria-hidden="true" viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
                <path d="M6 8V3H18V8M6 18H2V8H22V18H18M6 14H18V22H6ZM17 11H19"/>
              </svg>{t("Print month","Imprimir mes")}
            </button>
          </div>
        </> : <div className="lm-phases">{cycle}</div>}
      </div>
    </div>
    <div className="lm-below">
      <div className="lm-options">
        <strong>{t("Hemisphere","Hemisferio")}</strong>
        <div className="lm-tabs">
          <button type="button" data-moon-action="north" aria-pressed={!south} onClick={()=>setSouth(false)}>{t("North","Norte")}</button>
          <button type="button" data-moon-action="south" aria-pressed={south} onClick={()=>setSouth(true)}>{t("South","Sur")}</button>
        </div>
        <small>{isCalendar ? note : t("The phase stays the same. The view turns around.", "La fase es la misma. Cambia la orientación.")}</small>
      </div>
      <div className="lm-learn">
        <strong>{t("Where does the light go?","¿A dónde va la luz?")}</strong>
        <p>{t("The Sun lights up half the Moon. As the Moon goes around Earth, we see more or less of that bright half. The pattern repeats about every 29½ days.",
          "El Sol ilumina la mitad de la Luna. Al dar la vuelta a la Tierra, vemos más o menos de esa mitad. El ciclo se repite cada 29 días y medio, aproximadamente.")}</p>
      </div>
    </div>
    {typeof document !== "undefined" && createPortal(<section className="lm-print" aria-hidden="true">
      <header><b>Nico Labs · {t("Moon phases","Fases de la Luna")}</b><span>{direction}</span></header>
      <h2>{monthLabel}</h2>
      <Calendar month={month} lang={lang} south={south} selected={day}/>
      {key}
      <p>{note}</p>
      <div className="lm-legend">{names.map((pair,i)=><div key={i}>
        <Disc shape={idealPhase(i)} south={south}/><span>{pair[lang]}</span>
      </div>)}</div>
      <h3>{t("Moon journal","Diario lunar")}</h3>
      <p>{t("Find the Moon on three different days. Write the dates and draw what you see.",
        "Busca la Luna en tres días distintos. Anota las fechas y dibuja lo que ves.")}</p>
      <div className="lm-journal">{[1,2,3].map(n=><div key={n}>{t("Date","Fecha")} __________</div>)}</div>
    </section>, document.body)}
  </div>;
}
