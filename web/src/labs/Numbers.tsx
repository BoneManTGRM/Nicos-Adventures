import { useId, useState } from "react";
import { arrayTasks, buildTasks, digits, regroup, units } from "./schoolMath";
import "./schoolMath.css";
import "./numbers.css";

const range = (count:number) => Array.from({length:count}, (_,i)=>i);
const places = [["Hundreds","Centenas"],["Tens","Decenas"],["Ones","Unidades"]];
const front = ["#4be7d4","#ffcb60","#ff9acb"];
const edge = ["#0a927e","#b56706","#b3488a"];
const names = ["hundreds", "tens", "ones"];

function Blocks({ index, count, name }: { index:number; count:number; name:string }) {
  const id = "block"+useId().replace(/[^a-z0-9]/gi, "");
  const cols = index===1 ? 1 : 10;
  const rows = index===2 ? 1 : 10;
  const w = [58,14,40][index], h = [58,150,40][index];
  const x0 = [7,15,28][index], y0 = [8,30,29][index];
  const stride = [66,19,50][index];
  return <svg className="nn-blocks" role="img" aria-label={name+" "+count} viewBox="0 0 210 210">
    <defs>
      <g id={id} strokeLinejoin="round">
        <path d={`M0 0L4 -4H${w+4}L${w} 0Z`} fill="#fff" opacity=".95"/>
        <path d={`M${w} 0l4 -4v${h}l-4 4Z`} fill={edge[index]}/>
        <rect width={w} height={h} fill={front[index]} rx={index===2 ? 3 : 0}/>
        {index!==2 && <g stroke={edge[index]} strokeWidth={index===1?1.5:.85} fill="none">
          {range(cols-1).map(i=><path key={i} d={`M${(i+1)*w/10} 0v${h}`}/>)}
          {range(rows-1).map(i=><path key={i} d={`M0 ${(i+1)*h/10}h${w}`}/>)}
        </g>}
        {index===2 && <path d="M6 16V6H17" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" opacity=".75"/>}
      </g>
    </defs>
    {range(9).map(i=>
      <g key={i} transform={`translate(${x0 + (index===1 ? i : i%3)*stride} ${y0 + (index===1 ? 0 : Math.floor(i/3)*stride)})`}>
        {i<count ? <use href={"#"+id}/> :
          <rect width={w} height={h} fill="#0b1939" stroke="#5e7397" strokeWidth="2" strokeDasharray="6 4" rx="4"/>}
      </g>)}
  </svg>;
}

function StarArray({ rows, cols, es }: { rows:number; cols:number; es:boolean }) {
  const id = "star"+useId().replace(/[^a-z0-9]/gi, "");
  const width = 42*cols, height = 42*rows;
  return <svg role="img" aria-label={es ? `${rows} filas de ${cols} estrellas` : `${rows} rows of ${cols} stars`}
    className="nn-stars" viewBox={`-6 -6 ${width+12} ${height+12}`}>
    <defs>
      <g id={id}>
        <path d="M0-18L6-6L18-4L9 5L11 17L0 11L-11 17L-9 5L-18-4L-6-6Z"
          stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" fill="currentColor"/>
        <path d="M0-17L0 0L-17-4L-6-6ZM0 0L11 16L9 5L17-4Z" fill="white" opacity=".45"/>
        <path d="M0 0L0 11L-10 16Z" fill="#ad5806" opacity=".35"/>
      </g>
    </defs>
    {range(rows).map(i=><g key={i} transform={`translate(0 ${i*42})`} color={front[i%2?0:1]}>
      <rect width={width} height="40" fill={i%2?"#0b253f":"#304671"} rx="10"/>
      {range(cols).map(j=><use key={j} href={"#"+id} x={21+42*j} y="19"/>)}
    </g>)}
  </svg>;
}

type LessonProps = {es:boolean; practice:boolean; index:number; next:()=>void};
function PlaceValue({es, practice, index, next}:LessonProps) {
  const t = (en:string,mx:string) => es ? mx : en;
  const [value, setValue] = useState(practice ? 0 : 234);
  const [checked, check] = useState(false);
  const [message, setMessage] = useState(0);
  const target = buildTasks[index%buildTasks.length];
  const counts = digits(value);
  const missing = counts.findIndex((n,i)=>n!==digits(target)[i]);
  function change(by:number) {
    setMessage(regroup(value,by) * Math.sign(by));
    check(false);
    setValue(value+by);
  }
  const notes: Record<number, string> = {
    0: t("Add one to 99. Which blocks change?", "Suma uno a 99. ¿Qué bloques cambian?"),
    10: t("Ten ones make one ten!", "¡Diez unidades forman una decena!"),
    100: t("Ten tens make one hundred!", "¡Diez decenas forman una centena!"),
    [-10]:t("One ten splits into ten ones.", "Una decena se separa en diez unidades."),
    [-100]:t("One hundred splits into ten tens.", "Una centena se separa en diez decenas."),
  };
  const feedback = missing<0 ? t("Exactly right!", "¡Lo lograste!")
    : t(`Look at the ${places[missing][0].toLowerCase()}. You need ${digits(target)[missing]}.`,
      `Fíjate en las ${places[missing][1].toLowerCase()}. Necesitas ${digits(target)[missing]}.`);
  const showSum = !practice || (checked && missing<0);
  return <>
    <p className="nm-prompt">{practice ? t(`Build ${target} with blocks.`,`Forma ${target} con bloques.`) :
      t("Build a number with blocks.", "Forma un número con bloques.")}</p>
    <div className="nn-board">
      <div className="nn-units">
        {units.map((unit,i)=>
          <div key={unit} data-place={names[i]}>
            <strong>{places[i][+es]}</strong>
            <Blocks index={i} count={counts[i]} name={places[i][+es]}/>
            <b style={{color:front[i]}}>{counts[i]}</b>
            {[unit,-unit].map(by=><button type="button" key={by} data-add={by}
              disabled={value+by>999 || value+by<0}
              aria-label={by>0?t("Add ","Sumar ")+unit:t("Subtract ","Restar ")+unit}
              onClick={()=>change(by)}>{by>0?"+":"−"} {unit}</button>)}
          </div>)}
      </div>
      <div className="nn-equation" aria-live="polite">
        {counts.map((n,i)=><span key={i}>{i>0 && " + "}<b style={{color:front[i]}}>{n*units[i]}</b></span>)}
        {" = "}{showSum ? value : "?"}
      </div>
    </div>
    <div className="nn-actions">
      <button type="button" onClick={()=>{setValue(0);check(false);setMessage(0);}}>{t("Clear","Borrar")}</button>
      {practice ? <>
        <button type="button" data-action="check" className="nm-primary" onClick={()=>check(true)}>{t("Check","Revisar")}</button>
        <button type="button" data-action="next" onClick={next}>{t("Next","Otro")} →</button>
      </> : [9,99,100].map(n=><button type="button" key={n} aria-label={t("Build ","Formar ")+n}
        onClick={()=>{setValue(n);setMessage(0);}}>{n}</button>)}
    </div>
    <div className="nm-feedback" role="status" data-win={practice?checked && missing<0:!!message}>
      {practice && checked ? feedback : practice && !message
        ? t("Start with the biggest blocks you need.", "Empieza con los bloques más grandes que necesites.") : notes[message]}
    </div>
  </>;
}

function Arrays({es,practice,index,next}:LessonProps) {
  const t = (en:string,mx:string) => es ? mx : en;
  const [grid, setGrid] = useState([3,4]);
  const [response, setResponse] = useState("");
  const [checked, check] = useState(false);
  const [rows,cols] = practice ? arrayTasks[index%arrayTasks.length] : grid;
  const total = rows*cols;
  const correct = Number(response)===total;
  const rowsText = es ? `${rows} ${rows===1?"fila":"filas"} de ${cols} ${cols===1?"estrella":"estrellas"}` :
    `${rows} ${rows===1?"row":"rows"} of ${cols} ${cols===1?"star":"stars"}`;
  return <>
    <p className="nm-prompt">{practice?t("How many stars are there?", "¿Cuántas estrellas hay?"):rowsText}</p>
    <div className="nn-board">
      <StarArray rows={rows} cols={cols} es={es}/>
      <div className="nn-equation" aria-live="polite">{rows} × {cols} = <b>{practice && !(checked && correct) ? "?" : total}</b></div>
      <div className="nn-add">{Array(rows).fill(cols).join(" + ")}</div>
    </div>
    {practice ? <>
      <form className="nn-actions" onSubmit={e=>{e.preventDefault(); if(response) check(true);}}>
        <input inputMode="numeric" autoComplete="off" maxLength={3} value={response}
          aria-label={t("Number of stars","Cantidad de estrellas")} placeholder="?"
          onChange={e=>{setResponse(e.target.value.replace(/\D/g,""));check(false);}}/>
        <button type="submit" className="nm-primary" data-action="check" disabled={!response}>{t("Check","Revisar")}</button>
        <button type="button" data-action="next" onClick={next}>{t("Next","Otro")} →</button>
      </form>
      <div className="nm-feedback" role="status" data-win={checked && correct}>
        {!checked ? rowsText : correct ? t(`Exactly! There are ${total} stars.`,`¡Muy bien! Hay ${total} estrellas.`)
          : t(`Count by ${cols}s, once for each row.`,`Cuenta de ${cols} en ${cols}, una vez por fila.`)}
      </div>
    </> : <>
      <div className="nn-columns">
        {grid.map((n,i)=>{
          const name=i?t("In each row","En cada fila"):t("Rows","Filas");
          return <div key={i}>
            <strong>{name}</strong>
            {[-1,1].map(by=><button type="button" key={by} disabled={n+by<1 || n+by>12}
              aria-label={name+(by<0?" −1":" +1")} onClick={()=>setGrid(i?[rows,cols+by]:[rows+by,cols])}>{by<0?"−":"+"}</button>)}
            <b>{n}</b>
          </div>;
        })}
      </div>
      <button type="button" className="nm-primary" data-action="swap" onClick={()=>setGrid([cols,rows])}>
        {t("Swap rows and columns","Intercambiar filas y columnas")} ↔</button>
      <p>{t("Try swapping. Does the total change?", "Al intercambiar, ¿cambia el total?")}</p>
    </>}
  </>;
}

export default function Numbers({es}:{es:boolean}) {
  const [arrays,setArrays] = useState(false);
  const [practice,setPractice] = useState(false);
  const [index,setIndex] = useState(0);
  const Lab = arrays ? Arrays : PlaceValue;
  return <div className="nl-numbers nm-lab">
    <div className="nm-tabs">
      {[false,true].map(useArray=>
        <button type="button" key={String(useArray)} data-number-mode={useArray ? "arrays":"blocks"} aria-pressed={arrays===useArray}
          onClick={()=>{if(arrays !== useArray){setArrays(useArray);setIndex(0);}}}>
          {useArray ? (es?"Multiplicar":"Multiply") : (es?"Bloques":"Blocks")}
        </button>)}
    </div>
    <div className="nn-lessons">
      {[false,true].map(task=><button key={String(task)} type="button" data-practice={task} aria-pressed={task===practice}
        onClick={()=>{if(practice !== task){setPractice(task);setIndex(0);}}}>
        {task ? (es?"Practica":"Practice") : (es?"Explora":"Explore")}
      </button>)}
    </div>
    <Lab key={String(practice)+"-"+index} es={es} practice={practice} index={index} next={()=>setIndex(index+1)}/>
  </div>;
}
