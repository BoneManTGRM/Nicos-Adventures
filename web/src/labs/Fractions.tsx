import { useId, useState } from "react";
import { changeAmount, compare, comparisons, matches, pizza, toggleSlice, type Pizza } from "./schoolMath";
import "./schoolMath.css";
import "./fractions.css";

type Mode = "explore" | "match" | "compare";
type Sign = ReturnType<typeof compare>;
type Pair = [Pizza, Pizza];
const initial = (): Pair => [pizza(1, 2), pizza(2, 4)];
const label = (p: Pizza) => p.filled.length + "/" + p.pieces;

function PizzaPlate({ value, side, es, set }: {
  value: Pizza; side: string; es: boolean; set?: (next: Pizza) => void;
}) {
  const id = useId().replace(/[^a-z0-9]/gi, "");
  const { pieces, filled } = value;
  const step = 360 / pieces;
  const half = Math.PI / pieces;
  function wedge(radius: number) {
    const dx = radius * Math.sin(half), y = -radius * Math.cos(half);
    return `M0 0L${-dx} ${y}A${radius} ${radius} 0 0 1 ${dx} ${y}Z`;
  }
  const paint = (name: string) => "url(#" + id + name + ")";
  const description = es ? `Pizza ${side}, ${filled.length} de ${pieces} rebanadas`
    : `Pizza ${side}, ${filled.length} of ${pieces} slices`;
  const accent = side === "A" ? "#167ec2" : "#aa4988";
  return <svg className="nf-plate" role={set ? "group" : "img"} aria-label={description} viewBox="-118 -118 236 240">
    <defs>
      <radialGradient id={id+"crust"}>
        <stop offset=".8" stopColor="#ac4111"/><stop offset=".93" stopColor="#ffbe51"/><stop offset="1" stopColor="#d66b24"/>
      </radialGradient>
      <radialGradient id={id+"cheese"}>
        <stop stopColor="#fff4a4"/><stop offset=".84" stopColor="#ffd44b"/><stop offset="1" stopColor="#ff9d16"/>
      </radialGradient>
      <g id={id+"top"}>
        <circle r="11" cy="1" fill="#c53815"/><circle r="10" fill="#ff5937"/>
        <path d="M-6-3l3-3m7 8-2 2" stroke="#ffb08a" strokeLinecap="round" strokeWidth="3"/>
        <circle r="2" cx="3" cy="-4" fill="#bb301e"/>
      </g>
      <path id={id+"leaf"} d="M0 10Q-16-3 2-11Q13-1 0 10" fill="#36ad56" stroke="#187642" strokeWidth="1.5"/>
      <clipPath id={id+"slice"}><path d={wedge(82)}/></clipPath>
    </defs>
    <circle cy="4" r="115" fill="#0b1539" opacity=".25"/>
    <circle r="114" fill="white" stroke={accent} strokeWidth="4"/>
    <circle r="106" fill="#eef4ff" stroke={accent} strokeWidth="1.8"/>
    {Array.from({length: pieces}, (_, i) => {
      const on = filled.includes(i);
      const select = () => set?.(toggleSlice(value, i));
      const toppings = Math.max(1, Math.round(10 / pieces));
      return <g key={i} transform={`rotate(${(i+.5)*step})`} data-piece={i}
        role={set ? "button" : undefined} tabIndex={set ? 0 : undefined}
        aria-pressed={set ? on : undefined}
        aria-label={set ? (es ? `Rebanada ${i+1} de la pizza ${side}` : `Pizza ${side}, slice ${i+1}`) : undefined}
        onClick={set && select} onKeyDown={set && (e => {
          if (e.key === " " || e.key === "Enter") { e.preventDefault(); select(); }
        })}>
        <path d={wedge(99)} fill={on ? paint("crust") : "#d6e1f4"} stroke={on ? "#853d23" : "#6b80a3"} strokeWidth="2"/>
        {on && <g pointerEvents="none">
          <path d={wedge(87)} fill="#d74624"/>
          <path d={wedge(82)} fill={paint("cheese")}/>
          <g clipPath={paint("slice")}>
            {Array.from({length: toppings}, (_, j) =>
              <g key={j} transform={`rotate(${((j+.5)/toppings-.5)*step})`}>
                <use href={"#"+id+"top"} x={i%2 ? 3 : -4} y="-65" />
                <use href={"#"+id+"leaf"} transform={`translate(${i%2 ? -6 : 6} -43) rotate(${i%2 ? 35 : -35}) scale(.66)`} />
                {pieces < 9 && <circle cx="-2" cy="-28" r="5" fill="none" stroke="#60403a" strokeWidth="3.5"/>}
              </g>)}
          </g>
          <path d={wedge(98)} fill="none" stroke="#783f24" strokeWidth="2"/>
        </g>}
        {!on && set && <path d="M-8-59H8M0-67V-51" pointerEvents="none" stroke="#61769b"
          strokeWidth="4" strokeLinecap="round" transform={`rotate(${-(i+.5)*step} 0 -59)`} />}
        <path className="nf-focus" d={wedge(98)} fill="none" pointerEvents="none" />
      </g>;
    })}
  </svg>;
}

function Adjust({ name, current, min, max, set }: {
  name: string; current: number; min: number; max: number; set: (n: number) => void;
}) {
  return <div className="nf-stepper">
    <button type="button" aria-label={name+" −1"} disabled={current === min} onClick={() => set(current-1)}>−</button>
    <b>{current}</b>
    <button type="button" aria-label={name+" +1"} disabled={current === max} onClick={() => set(current+1)}>+</button>
  </div>;
}

export default function Fractions({ es }: {es: boolean}) {
  const t = (en: string, mx: string) => es ? mx : en;
  const [mode, setMode] = useState<Mode>("explore");
  const [exploration, setExploration] = useState<Pair>(initial);
  const [question, setQuestion] = useState(0);
  const [answer, setAnswer] = useState(pizza(0, matches[0][2]));
  const [checked, setChecked] = useState<Sign | null>(null);
  const [a,b,c,d] = comparisons[question % comparisons.length];
  const [n, den] = matches[question % matches.length];
  const pair: Pair = mode === "explore" ? exploration : mode === "match" ? [pizza(n,den), answer] : [pizza(a,b),pizza(c,d)];
  const sign = compare(...pair);
  const correct = mode === "match" ? sign === "=" : sign === checked;
  const more = sign === ">" ? "A" : "B";
  const shown = mode === "explore" || (checked !== null && correct);
  function ask(nextMode: Mode, index: number) {
    setMode(nextMode); setQuestion(index); setChecked(null);
    setAnswer(pizza(0, matches[index % matches.length][2]));
  }
  function choose(i: number, value: Pizza) {
    setChecked(null);
    if (mode === "match") setAnswer(value);
    else setExploration(i ? [pair[0],value] : [value,pair[1]]);
  }

  const prompt = mode === "explore"
    ? t("Tap slices to add or take away pizza.", "Toca las rebanadas para agregar o quitar pizza.")
    : mode === "match" ? t("Tap B to make the same amount as A.", "Toca B para igualar la cantidad de A.")
    : t("Which plate has more pizza?", "¿Qué plato tiene más pizza?");
  const result = sign === "="
    ? t("Both plates have the same amount!", "¡Los dos platos tienen la misma cantidad!")
    : t(`Plate ${more} has more pizza.`, `El plato ${more} tiene más pizza.`);
  const hint = mode === "match" ? (sign === ">" ? t("Add more to B. Line up the colored bars.", "Agrega más a B. Iguala las barras de color.")
    : t("Take a slice off B and compare again.", "Quita una rebanada de B y compara de nuevo."))
    : t("Compare the lengths of the colored bars. Try again.", "Compara el largo de las barras de color. Inténtalo de nuevo.");
  return <div className="nl-fractions nm-lab">
    <div className="nm-tabs">
      {(["explore","match","compare"] as const).map((key,i) =>
        <button type="button" key={key} data-fraction-mode={key} aria-pressed={mode===key} onClick={()=>{ if (mode !== key) ask(key,0); }}>
          {[t("Explore","Explora"), t("Match","Iguala"), t("Compare","Compara")][i]}
        </button>)}
    </div>
    <p className="nm-prompt">{prompt}</p>
    <div className="nf-table">
      <div className="nf-pizzas">
        {pair.map((p,i) => {
          const side = i ? "B" : "A";
          const canTap = mode === "explore" || (mode === "match" && i===1);
          return <div key={side} className="nf-order" data-plate={side}>
            <PizzaPlate value={p} side={side} es={es} set={canTap ? v => choose(i,v) : undefined}/>
            <div className="nf-label">
              <span>{side}</span>
              <strong aria-label={label(p)}>{p.filled.length}<i>/</i><b>{p.pieces}</b></strong>
            </div>
          </div>;
        })}
        <strong className="nf-sign">{shown ? sign : "?"}</strong>
      </div>
      <div className="nf-bars">
        {pair.map((p,i)=><div key={i} className="nf-row" data-plate={i ? "B" : "A"}>
          <b>{i ? "B" : "A"}</b>
          <div aria-hidden="true">{Array.from({length:p.pieces},(_,k)=><i key={k} data-full={k<p.filled.length}/>)}</div>
        </div>)}
      </div>
    </div>
    {mode === "explore" && <div className="nf-controls">
      {pair.map((p, i) => {
        const side = i ? "B" : "A";
        return <div key={side} data-plate={side}>
          <strong>{side} · {t("Slices","Rebanadas")}</strong>
          <Adjust current={p.filled.length} min={0} max={p.pieces} name={side+" "+t("slices","rebanadas")}
            set={v=>choose(i,changeAmount(p,v-p.filled.length))}/>
          <strong>{t("Equal parts","Partes iguales")}</strong>
          <Adjust current={p.pieces} min={2} max={12} name={side+" "+t("equal parts","partes iguales")}
            set={v=>choose(i,pizza(Math.min(v,p.filled.length),v))}/>
        </div>;
      })}
    </div>}
    {mode === "match" && <div className="nf-match">
      <Adjust current={answer.filled.length} min={0} max={answer.pieces} name={t("B slices","B rebanadas")}
        set={v=>choose(1,changeAmount(answer,v-answer.filled.length))}/>
      <button type="button" data-action="check" className="nm-primary" onClick={()=>setChecked("=")}>{t("Check","Revisar")}</button>
    </div>}
    {mode === "compare" && <div className="nf-choices">
      {([">","=","<"] as const).map((choice,i)=><button type="button" key={choice} aria-pressed={checked===choice}
        onClick={()=>setChecked(choice)}>{[t("A has more","Más en A"), t("Same","Igual"), t("B has more","Más en B")][i]}</button>)}
    </div>}
    <div className="nm-feedback" role="status" data-win={shown}>
      {shown ? result : checked ? hint : t("The two whole pizzas are the same size.", "Las dos pizzas enteras son del mismo tamaño.")}
    </div>
    {mode === "explore"
      ? <div className="nm-bottom"><p>{t("The top number counts your slices. The bottom number counts all the equal parts in one pizza.",
        "El número de arriba cuenta tus rebanadas. El de abajo cuenta todas las partes iguales de una pizza.")}</p>
        <button type="button" onClick={()=>setExploration(initial())}>{t("Reset","Reiniciar")}</button></div>
      : <button type="button" className="nm-primary" data-action="next" onClick={()=>ask(mode,question+1)}>{t("Next pair","Otro par")} →</button>}
  </div>;
}
