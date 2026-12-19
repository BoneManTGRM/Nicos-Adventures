import { useId, useState } from "react";
import { local } from "../../school/course";
import { Listen, useReader } from "../WordTools";
import type { Model } from "./models";
import { Scene } from "./Scene";
import { sweep } from "./investigations";

type Point = ReturnType<typeof sweep>["points"][number];
type Props = {s: Model; es: boolean; back: () => void; apply: (base: Point, current: Point) => void};

export function FieldGuide({s, es, back, apply}: Props) {
  const t = (value: string) => local(value, es);
  const reader = useReader(es);
  const uid = useId();
  const {points, axis, other, fixed, start, end, question, explanation, direction} = sweep(s);
  const [guess, setGuess] = useState<number>();
  const [index, seek] = useState(end);
  const current = points[index], base = points[start], target = points[end];
  const unit = t(s.unit);
  const low = Math.min(0, ...points.map(p => p.y));
  const high = Math.max(0, ...points.map(p => p.y));
  const X = (i: number) => 18 + i * 284 / (points.length - 1);
  const Y = (y: number) => 125 - (y - low) * 105 / (high - low || 1);
  const line = points.map((p, i) => X(i) + "," + Y(p.y)).join(" ");
  const change = t(s[axis][0]) + " " + base.x + " → " + target.x;
  const held = t(s[other][0]) + " = " + fixed;
  const reveal = guess !== undefined;
  const choices = es ? ["Menor", "Igual", "Mayor"] : ["Lower", "Same", "Higher"];
  const prompt = t("How will the result change?~¿Cómo cambiará el resultado?");
  return <section className="fg">
    <button onClick={back}>← {t(s.title)}</button>
    <div className="fg-intro">
      <div className="fg-portrait" aria-hidden="true"/>
      <div><small>{t("INVESTIGATE WITH NICO~INVESTIGA CON NICO")}</small><h3>{t(question)}</h3></div>
    </div>
    <div className="fg-columns">
      <div>
        <p>{change} · {t("Keep fixed~Mantén fijo")} · {held}</p>
        <Scene s={s} a={reveal ? current.a : base.a} b={reveal ? current.b : base.b}/>
        <div className="xp-readout">
          <small>{t("Start~Inicio")} · {base.y} {unit}</small>
          {reveal && <output aria-live="polite">{current.y} {unit}</output>}
        </div>
        <Listen es={es} reader={reader} lines={[t(question), change, held, reveal ? t(explanation) : prompt]}/>
      </div>
      <div>
        {!reveal ? <>
          <h3>{prompt}</h3>
          <p>{t("Make a prediction to uncover the graph.~Haz una predicción para descubrir la gráfica.")}</p>
          <div className="fg-choices">{choices.map((label,i) =>
            <button key={i} onClick={() => {setGuess(i-1); requestAnimationFrame(() => document.querySelector(".fg-plot")?.scrollIntoView({block:"center"}));}}>{label}</button>)}</div>
        </> : <>
          <div role="status" className="xp-hint">
            <strong>{guess === direction ? t("You called it!~¡Acertaste!") : t("Look closely~Fíjate bien")} · {base.y} → {target.y} {unit}</strong>
            <p>{t(explanation)}</p>
          </div>
          <div className="fg-plot">
            <small>{unit} · {low} – {high}</small>
            <svg viewBox="0 0 320 152" aria-hidden="true">
              <defs><linearGradient id={uid} x2="0" y2="1">
                <stop stopColor="#43ead6" stopOpacity=".55"/>
                <stop offset="1" stopColor="#00a1fb" stopOpacity=".07"/>
              </linearGradient></defs>
              {[20,55,90,125].map(y => <path key={y} d={"M18 "+y+"H302"} stroke="#b7d9fe" opacity=".2" strokeDasharray="4 5"/>)}
              <polygon points={"18,"+Y(0)+" "+line+" 302,"+Y(0)} fill={"url(#"+uid+")"}/>
              <path d={"M18 "+Y(0)+"H302"} stroke="#ccdfff"/>
              <polyline points={line} stroke="#67f6df" strokeWidth="3" fill="none"/>
              {points.map((p,i) => <circle key={i} cx={X(i)} cy={Y(p.y)} r="2.8" fill="white"/>)}
              <path d={"M"+X(index)+" 12V128"} stroke="#ffe077" strokeDasharray="4 4"/>
              <circle cx={X(start)} cy={Y(base.y)} r="7" stroke="white" strokeWidth="2" fill="none"/>
              <circle cx={X(index)} cy={Y(current.y)} r="6" fill="#ffcf49" stroke="#482f12"/>
              <g fill="white" fontSize="13" textAnchor="middle">
                <text x="18" y="146">{points[0].x}</text><text x="302" y="146">{points[points.length-1].x}</text>
              </g>
            </svg>
            <label>{t(s[axis][0])} · {current.x} → {current.y} {unit}
              <input type="range" min={points[0].x} max={points[points.length-1].x} step={s[axis][4] || 1}
                value={current.x} onChange={ev => seek(points.findIndex(p => p.x === Number(ev.target.value)))}/>
            </label>
            <small>{t("White ring = start · Gold = your test~Aro blanco = inicio · Dorado = tu prueba")}</small>
          </div>
          <button onClick={()=>seek(start)}>{t("Start~Inicio")} · {base.x}</button>
          <button onClick={()=>seek(end)}>{t("Compare~Compara")} · {target.x}</button>
          <button className="xp-primary" onClick={()=>apply(base,current)}>{t("Test this in the workshop →~Probar en el taller →")}</button>
        </>}
      </div>
    </div>
  </section>;
}
