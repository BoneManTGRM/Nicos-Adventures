import { useId, useRef, useState } from "react";
import "./mathModel.css";

type Operation = "add" | "sub" | "mul" | "div";
type Fact = { op: Operation; a: number; b: number };
type Props = Fact & { blank: 0 | 1 | 2; es: boolean; onReady: () => void };
const symbol = { add: "+", sub: "−", mul: "×", div: "÷" };
const signs = {
  add: ["plus", "más"], sub: ["minus", "menos"],
  mul: ["times", "por"], div: ["divided by", "entre"],
};
function value({ op, a, b }: Fact) {
  switch (op) {
    case "add": return a + b;
    case "sub": return a - b;
    case "mul": return a * b;
    case "div": return a / b;
  }
}

// Put the unknown on the right so we can build it from the two known numbers.
// For 12 ÷ ? = 3 we count rows of three instead of dividing by an unknown.
function workFor({op, a, b, blank}: Props, c: number): Fact {
  if (blank === 2) return {op, a, b};
  switch (op) {
    case "add": return {op: "sub", a: c, b: blank === 0 ? b : a};
    case "sub": return blank === 0 ? {op: "add", a: c, b} : {op, a, b: c};
    case "mul": return {op: "div", a: c, b: blank === 0 ? b : a};
    case "div": return blank === 0 ? {op: "mul", a: b, b: c} : {op, a, b: c};
  }
}

// A path through a multiple of ten, then whole tens and the last few ones.
function jumps(start: number, change: number, subtract: boolean) {
  const first = Math.min(change, subtract ? start % 10 : (10 - start % 10) % 10);
  const ones = (change - first) % 10;
  return [first, change - first - ones, ones].filter(n => n > 0);
}

export function MathModel(props: Props) {
  return <BuildFact key={[props.op, props.a, props.b, props.blank].join("-")} {...props} />;
}

function BuildFact(props: Props) {
  const { op, a, b, es, blank, onReady } = props;
  const t = (en: string, mx: string) => es ? mx : en;
  const c = value(props);
  const work = workFor(props, c);
  const [step, setStep] = useState(0);
  const done = useRef(false);
  const status = useRef<HTMLDivElement>(null);
  const id = useId();
  const terms = [a, b, c];
  const take = work.op === "sub";
  const share = work.op === "div" && !(op === "div" && blank === 1);
  const bundle = work.op === "div" && !share;
  const tens = work.op === "add" || take;
  const target = value(work);
  const rows = tens ? Math.max(1, Math.ceil(Math.max(work.a, target) / 10))
    : share ? work.b : bundle ? target : work.a;
  const cols = tens ? 10 : share ? target : work.b;
  // Equal sharing adds one column at a time across all rows. Forming groups
  // and multiplying add complete rows. Batch the remaining groups for big facts.
  const groups = share ? cols : rows;
  const parts = tens ? jumps(work.a, work.b, take)
    : [1, groups - 1].filter(n => n > 0);
  if (!parts.length) parts.push(0);
  const solved = step >= parts.length;
  const before = parts.slice(0, step).reduce((s, n) => s + n, 0);
  const next = parts[step] ?? 0;
  const count = tens ? work.a + (take ? -before : before) : before * (share ? rows : cols);
  const stars = (n: number) => n === 1 ? t("1 star", "1 estrella") : t(`${n} stars`, `${n} estrellas`);
  const lines = (n: number) => n === 1 ? t("1 row", "1 fila") : t(`${n} rows`, `${n} filas`);
  const array = (n: number, m: number) => t(`${lines(n)} of ${stars(m)}`, `${lines(n)} de ${stars(m)}`);
  const guided = [
    t("Count the stars in both parts.", "Cuenta las estrellas de las dos partes."),
    t("Start with the whole. Take away the part you know.", "Empieza con el total. Quita la parte que conoces."),
    t("Find the difference between the two numbers.", "Busca la diferencia entre los dos números."),
    t("Put the two parts back together.", "Vuelve a juntar las dos partes."),
  ];
  const instruction = tens
    ? guided[op === "add" ? (blank === 2 ? 0 : 1) : (blank === 0 ? 3 : 2)]
    : share ? t(`Share ${stars(work.a)} equally across ${lines(rows)}.`,
        `Reparte ${stars(work.a)} por igual en ${lines(rows)}.`)
    : bundle ? t(`How many rows of ${cols} can you make with ${stars(work.a)}?`,
        `¿Cuántas filas de ${cols} puedes formar con ${stars(work.a)}?`)
    : t(`Build ${array(rows, cols)}.`, `Forma ${array(rows, cols)}.`);
  const action = tens
    ? take ? t(`Take away ${next}`, `Quita ${next}`) : t(`Add ${next}`, `Agrega ${next}`)
    : share ? (step === 0 ? t("Give each row one star", "Pon una estrella en cada fila")
      : t("Share the rest equally", "Reparte el resto por igual"))
    : bundle && step > 0 ? t("Group the rest", "Agrupa las demás")
    : t(`Build ${array(next, cols)}`, `Forma ${array(next, cols)}`);
  const summary = tens
    ? take ? t(`${stars(count)} left`, `${stars(count)} sin tachar`) : stars(count)
    : work.op === "div" && !solved
      ? t(`${count} placed · ${work.a-count} left`, `${count} ${count===1 ? "colocada" : "colocadas"} · ${work.a-count===1 ? "falta" : "faltan"} ${work.a-count}`)
      : before ? array(share ? rows : before, share ? before : cols) : stars(0);
  const equation = (n:number) => blank === n && !solved ? "?" : terms[n];
  const spoken = `${equation(0)} ${signs[op][+es]} ${equation(1)} ${t("equals","es igual a")} ${equation(2)}`
    .replace("?", t("what number", "qué número"));
  const proof = `${work.a} ${symbol[work.op]} ${work.b} = ${target}`;
  const last = parts[step - 1] ?? 0;
  const justBuilt = tens && step > 0
    ? `${count + (take ? last : -last)} ${symbol[work.op]} ${last} = ${count}`
    : summary;
  function build() {
    if (done.current) return;
    setStep(step + 1);
    if (step + 1 === parts.length) {
      done.current = true;
      onReady();
      requestAnimationFrame(() => status.current?.focus({preventScroll:true}));
    }
  }

  // Ten-wide star trays have a small break after five. Empty sockets indicate
  // capacity, not an answer. A slash distinguishes removed stars without color.
  const width = cols * 24 + (tens ? 6 : 0);
  const height = rows * 26;
  return <div className="nl-model" data-model-solved={solved ? "yes" : undefined}>
    <div className="nl-model-equation" role="math" aria-label={spoken}>
      {terms.map((_, i) => <span key={i}>
        {i > 0 && <span>{i === 1 ? symbol[op] : "="}</span>}
        <b className={blank === i ? "nl-model-gap" : undefined}>{equation(i)}</b>
      </span>)}
    </div>
    <div className="nl-model-guide">{instruction}</div>
    <div className="nl-model-sky">
      <svg role="img" aria-label={summary} viewBox={`0 0 ${width} ${height}`}
        style={{width:width*1.55,maxWidth:"100%",height:"auto",maxHeight:248}}>
        <defs>
          <g id={id}>
            <path fill="currentColor" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"
              d="M0-9 L2.8-3.5 9-2.6 4.5 1.9 5.6 8 0 5.1-5.6 8-4.5 1.9-9-2.6-2.8-3.5Z"/>
            <path d="M0 0 0-9-2.8-3.5-9-2.6ZM0 0 4.5 1.9 5.6 8Z" fill="#fff" opacity=".67"/>
          </g>
        </defs>
        {Array.from({length:rows}, (_, i) => <g key={i} transform={`translate(0 ${i*26})`}>
          <rect width={width} y="1" height="24" rx="7" fill={i%2 ? "#263c63" : "#1b3152"}/>
          {Array.from({length:cols}, (_, j) => {
            const index = i*cols+j;
            const filled = share ? j < before : index < count;
            const removed = take && !filled && index < work.a;
            const gold = tens ? index >= work.a : (share ? j : i) % 2 === 1;
            return <g key={j} transform={`translate(${12+24*j+(tens && j>=5 ? 6 : 0)} 13)`}>
              {filled || removed ? <use href={"#"+id} className={filled ? "nl-model-star" : ""}
                color={removed ? "#746588" : gold ? "#ffce55" : "#59e5da"}/>
                : <circle r="4.5" fill="#0c203b" stroke="#5a729a"/>}
              {removed && <path d="M-7 7 7-7" stroke="#ffd9ef" strokeWidth="3" strokeLinecap="round"/>}
            </g>;
          })}
        </g>)}
      </svg>
    </div>
    <div className="nl-model-state" role="status" aria-live="polite" aria-atomic="true" ref={status} tabIndex={-1}>
      {solved ? <>
        <span>{summary}</span>
        {tens && parts.length > 1 && <span>{justBuilt}</span>}
        <strong>{proof}</strong>
        {blank !== 2 && <span>{t(`The missing number is ${target}.`,`El número que falta es ${target}.`)}</span>}
      </> : justBuilt}
    </div>
    {!solved && <button type="button" className="nl-model-step" data-model-step onClick={build}>
      <span>{action}</span><b aria-hidden="true">{step+1}/{parts.length}</b>
    </button>}
  </div>;
}
