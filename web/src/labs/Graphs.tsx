import { useRef, useState } from "react";
import "./graphs.css";

const surveys = [
  { title:["Favorite fruit","Fruta favorita"], names:[["Apple","Manzana"],["Banana","Plátano"],["Grapes","Uvas"],["Orange","Naranja"]], example:[6,4,8,2] },
  { title:["Dream pet","Mascota ideal"], names:[["Cat","Gato"],["Dog","Perro"],["Fish","Pez"],["Bunny","Conejo"]], example:[4,9,5,4] },
  { title:["Favorite sport","Deporte favorito"], names:[["Soccer","Futbol"],["Tennis","Tenis"],["Baseball","Beisbol"],["Basketball","Básquet"]], example:[11,6,4,7] },
  { title:["Favorite season","Estación favorita"], names:[["Spring","Primavera"],["Summer","Verano"],["Fall","Otoño"],["Winter","Invierno"]], example:[5,6,5,6] },
];
const pigments = ["#ff7986","#ffd044","#af8afe","#42d3be"];
const navy = "#162642";
const empty = () => [0,0,0,0];
const examples = surveys.map(s=>s.example);
const maxVotes = 50;
const modes = ["bars","pictures","tallies"] as const;
type Mode = typeof modes[number];

// The same tiny icon is reused in every vote and in the downloadable class chart.
function Mark({id}:{id:number}) {
  const cat = id===4, dog = id===5;
  return <g stroke={navy} strokeWidth="2.1" strokeLinejoin="round" strokeLinecap="round" fill="none">
    {id===0 && <>
      <path d="M0-8Q-19-17-15 4Q-11 21 0 14Q11 21 15 4Q19-17 0-8Z" fill="#ff5665"/>
      <path d="M0-8L-2-16 M0-9Q3-18 12-16Q10-8 0-9Z" fill="#4ad680"/>
      <path d="M-10 0Q-10-5-6-5" stroke="#fff" strokeWidth="3"/>
    </>}
    {id===1 && <>
      <path d="M-16 4Q8 9 6-15L11-17L13-12Q22 2 9 12Q-6 22-16 7Z" fill="#ffce32"/>
      <path d="M11-5Q13 9-9 10" stroke="#fff599" strokeWidth="3"/>
    </>}
    {id===2 && <>
      <path d="M0-7Q-7-19-14-14Q-10-5 0-7L5-16" fill="#67df86"/>
      {[[-9,-6],[0,-6],[9,-6],[-5,3],[5,3],[0,11]].map(([x,y])=><circle key={x+","+y} cx={x} cy={y} fill="#b994ff" r="5.9"/>)}
    </>}
    {id===3 && <>
      <circle cy="2" r="14" fill="#ff9d2b"/>
      <path d="M0-12Q4-19 15-15Q9-8 0-12Z" fill="#43cd84"/>
      <path d="M-9 1Q-8-4-4-6" stroke="white" strokeWidth="3"/>
    </>}
    {(cat || dog || id===7) && <>
      {id===7 && <path d="M-11-4Q-18-17-11-17Q-6-18-3-6M11-4Q18-17 11-17Q6-18 3-6" fill="#ffb4cf"/>}
      <path d={cat?"M-14 0V-15L-5-9Q0-11 5-9L14-15V0C20 21-20 21-14 0Z":"M-12-3Q0-14 12-3C26 23-26 23-12-3Z"} fill={cat?"#ffb948":dog?"#e7a66c":"#fff5fa"}/>
      {dog && <path d="M-8-6Q-18-9-17 6Q-14 11-10 4ZM8-6Q18-9 17 6Q14 11 10 4Z" fill="#9b5b38"/>}
      <path d="M-6 2V1 M6 2V1 M-2 6H2L0 8Z" strokeWidth="3"/>
    </>}
    {id===6 && <>
      <path d="M-9 0L-17-9V9Z M-10 0Q1-20 17 0Q1 20-10 0Z" fill="#38cdee"/>
      <circle cx="9" r="1.6" fill={navy}/><path d="M1-9Q-4 0 1 9"/>
    </>}
    {id>=8 && id<=11 && <>
      <circle r="16" fill={["white","#bdef4a","#fff","#ff993a"][id-8]}/>
      {id===8 && <><path d="M0-6L6-2L4 5H-4L-6-2Z M0-6V-15 M6-2L15-6 M4 5L10 12 M-4 5L-10 12 M-6-2L-15-6" fill={navy}/></>}
      {id===9 && <path d="M-15-5Q0-2-4 15 M15 5Q0 2 4-15" stroke="#fff" strokeWidth="3"/>}
      {id===10 && <path d="M-10-12Q2 0-10 12 M10-12Q-2 0 10 12" stroke="#db5060" strokeDasharray="2 3"/>}
      {id===11 && <path d="M0-16V16 M-16 0H16 M-9-13Q3 0-9 13 M9-13Q-3 0 9 13"/>}
    </>}
    {id===12 && <>
      {[0,60,120,180,240,300].map(a=><ellipse key={a} transform={`rotate(${a})`} cy="-10" rx="5.5" ry="7" fill="#ff83be"/>)}
      <circle r="6" fill="#ffd241"/>
    </>}
    {id===13 && <>
      <circle r="10" fill="#ffd74a"/>
      {[0,45,90,135,180,225,270,315].map(a=><path transform={`rotate(${a})`} key={a} d="M0-13V-17" stroke="#f78d15" strokeWidth="4"/>)}
    </>}
    {id===14 && <path d="M-9 10Q-19-11 14-15Q17 13-9 10L-15 16L6-6" fill="#ff9045"/>}
    {id===15 && <g stroke="#0077c7" strokeWidth="3">
      {[0,60,120,180,240,300].map(a=><path key={a} transform={`rotate(${a})`} d="M0 0V-17 M-5-12L0-8L5-12"/>)}
    </g>}
  </g>;
}

function SurveyChart({theme,es,counts,mode,sample}:{theme:number;es:boolean;counts:number[];mode:Mode;sample:boolean}) {
  const data = surveys[theme];
  const max = Math.max(...counts);
  const tick = Math.max(1, Math.ceil(max/5));
  const rowHeight = mode==="bars" ? 74 : Math.max(74,Math.ceil(max/(mode==="pictures"?10:25))*31+12);
  const height = 126+rowHeight*4;
  const total = counts.reduce((a,b)=>a+b,0);
  const source = sample?(es?"Ejemplo":"Sample"):(es?"Mi clase":"My class");
  const key = mode==="bars"?(es?"Votos":"Votes"):mode==="pictures"
    ? (es?"1 dibujo = 1 voto":"1 picture = 1 vote")
    : (es?"1 grupo completo = 5 votos":"1 full group = 5 votes");
  return <svg className="nv-chart" xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 560 ${height}`} role="img"
    aria-label={data.title[+es]+" · "+counts.map((n,i)=>data.names[i][+es]+" "+n).join(", ")}
    fontFamily="sans-serif" fontWeight="bold" fill={navy}>
    <rect width="560" height={height} fill="#f1f7ff" rx="24"/>
    <path d="M0 62V24Q0 0 24 0H536Q560 0 560 24V62Z" fill={navy}/>
    <text x="19" y="41" fontSize="28" fill="white">{data.title[+es]}</text>
    <text x="540" y="40" textAnchor="end" fontSize="23" fill="#9cf5e3">{source} · {total}</text>
    {mode==="bars" && [0,1,2,3,4,5].map(k=>
      <g key={k} transform={`translate(${152+k*67} 0)`}>
        <path d={`M0 76V${height-53}`} stroke={k?"#bacbdc":navy} strokeWidth={k?2:3} strokeDasharray={k?"5 4":undefined}/>
        <text y={height-18} textAnchor="middle" fontSize="22">{k*tick}</text>
      </g>)}
    {counts.map((v,i)=><g key={i} className="nv-row" transform={`translate(0 ${73+(i+.5)*rowHeight})`}>
      <g transform="translate(73 -13) scale(1.03)"><Mark id={theme*4+i}/></g>
      <text x="73" y="27" fontSize="23" textAnchor="middle">{data.names[i][+es]}</text>
      {mode==="bars" && v>0 && <g>
        <rect x="152" y="-18" width={67*v/tick} height="36" rx="4" fill={pigments[i]} stroke={navy} strokeWidth="2"/>
        <path d={`M156-10h${Math.max(0,67*v/tick-8)}`} stroke="#fff" opacity=".52" strokeWidth="5"/>
      </g>}
      {mode==="pictures" && Array.from({length:v},(_,j)=>
        <g key={j} transform={`translate(${163+(j%10)*34} ${31*(Math.floor(j/10)-(Math.ceil(v/10)-1)/2)}) scale(.83)`}><Mark id={theme*4+i}/></g>)}
      {mode==="tallies" && Array.from({length:v},(_,j)=>{
        const x = 157+Math.floor((j%25)/5)*68;
        const y = 31*(Math.floor(j/25)-(Math.ceil(v/25)-1)/2);
        return <path key={j} stroke={j%5===4?"#c82353":navy} strokeWidth="4.8" strokeLinecap="round"
          d={j%5===4?`M${x-5} ${y+11}l46-22`:`M${x+j%5*12} ${y-11}v22`}/>;
      })}
      <text x="522" y="9" fontSize="28" textAnchor="middle">{v}</text>
    </g>)}
    <text x={mode==="bars"?73:280} y={height-18} fontSize="22" textAnchor="middle" fill="#3a4d6e">{key}</text>
  </svg>;
}

async function saveChart(svg:SVGSVGElement) {
  const copy=svg.cloneNode(true) as SVGSVGElement;
  const w=copy.viewBox.baseVal.width*3, h=copy.viewBox.baseVal.height*3;
  copy.setAttribute("width",String(w));
  copy.setAttribute("height",String(h));
  const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copy)],{type:"image/svg+xml"}));
  try {
    const image=new Image();
    image.src=url;
    await image.decode();
    const out=document.createElement("canvas");
    out.width=w; out.height=h;
    const c=out.getContext("2d")!;
    c.fillStyle="white"; c.fillRect(0,0,w,h); c.drawImage(image,0,0,w,h);
    const link=document.createElement("a");
    link.href=out.toDataURL("image/png");
    link.download="nico-graph.png";
    document.body.append(link); link.click(); link.remove();
  } finally { URL.revokeObjectURL(url); }
}

export default function Graphs({es}:{es:boolean}) {
  const t=(en:string,mx:string)=>es?mx:en;
  const [theme,setTheme]=useState(0);
  const [sample,setSample]=useState(true);
  const [mode,setMode]=useState<Mode>("bars");
  const [results,setResults]=useState(surveys.map(empty));
  const [samples,setSamples]=useState(examples);
  const [history,setHistory]=useState<number[]|null>(null);
  const [question,setQuestion]=useState(0);
  const [reveal,setReveal]=useState(false);
  const [failed,setFailed]=useState(false);
  const plot=useRef<HTMLDivElement>(null);
  const data=surveys[theme];
  const counts=(sample?samples:results)[theme];
  const names=data.names.map(n=>n[+es]);
  const total=counts.reduce((sum,n)=>sum+n,0);
  const most=Math.max(...counts), least=Math.min(...counts);
  function change(next:number[]) {
    setHistory(counts);
    (sample?setSamples:setResults)(old=>old.map((values,i)=>i===theme?next:values));
    setReveal(false);
  }
  const matching=(n:number)=>names.filter((_,i)=>counts[i]===n).join(", ");
  const questions=[
    [t("Which choices have the most votes?","¿Qué opciones tienen más votos?"),matching(most)+" · "+most],
    [t("Which choices have the fewest votes?","¿Qué opciones tienen menos votos?"),matching(least)+" · "+least],
    [t("What is the gap between the highest and lowest counts?","¿Cuántos votos separan el total más alto del más bajo?"),most+" − "+least+" = "+(most-least)],
    [names[0]+" + "+names[1]+t(" · How many votes together?"," · ¿Cuántos votos suman?"),counts[0]+" + "+counts[1]+" = "+(counts[0]+counts[1])],
    [t("How many votes would make 50 in total?","¿Cuántos votos faltan para llegar a 50?"),"50 − "+total+" = "+(50-total)],
  ];
  const available=total<=50 ? questions.length : questions.length-1;
  const current=questions[question%available];
  return <div className="nl-graphs">
    <div className="nv-layout">
      <div className="nv-display">
        <select aria-label={t("Survey topic","Tema de la encuesta")} value={theme}
          onChange={e=>{setTheme(+e.target.value);setHistory(null);setReveal(false);setQuestion(0);}}>
          {surveys.map(({title},i)=><option key={i} value={i}>{title[+es]}</option>)}
        </select>
        <div className="nv-tabs">
          {modes.map((m,i)=><button key={m} type="button" data-chart={m} aria-pressed={mode===m} onClick={()=>setMode(m)}>
            {[t("Bars","Barras"),t("Pictures","Dibujos"),t("Tallies","Marcas")][i]}
          </button>)}
        </div>
        <div ref={plot}><SurveyChart {...{theme,es,counts,mode,sample}}/></div>
      </div>
      <div className="nv-panel">
        <div className="nv-source">
          {[true,false].map(b=><button key={+b} data-survey={b?"sample":"class"} type="button" aria-pressed={sample===b}
            onClick={()=>{setSample(b);setHistory(null);setReveal(false);setQuestion(0);}}>{b?t("Example","Ejemplo"):t("My class","Mi clase")}</button>)}
        </div>
        <div className="nv-total" aria-live="polite">
          <span>{t("Total votes","Votos totales")}</span><output>{total}</output>
        </div>
        <div className="nv-votes">
          {names.map((name,i)=><div key={i}>
            <button type="button" data-vote="plus" disabled={counts[i]>=maxVotes} style={{background:pigments[i]}}
              aria-label={t("Add one vote for ","Sumar un voto a ")+name} onClick={()=>change(counts.map((n,k)=>k===i?n+1:n))}>+</button>
            <span>{name}</span>
            <b>{counts[i]}</b>
            <button type="button" data-vote="minus" disabled={!counts[i]}
              aria-label={t("Remove one vote for ","Quitar un voto de ")+name} onClick={()=>change(counts.map((n,k)=>k===i?n-1:n))}>−</button>
          </div>)}
        </div>
        <div className="nv-actions">
          <button type="button" data-graph="clear" disabled={sample?counts===data.example:!total} onClick={()=>change(sample?data.example:empty())}>{sample?t("Reset","Reiniciar"):t("Clear","Borrar")}</button>
          <button type="button" data-graph="undo" disabled={!history} onClick={()=>{if(history){change(history);setHistory(null);}}}>{t("Undo","Deshacer")}</button>
          <button type="button" data-graph="save" onClick={()=>{
            setFailed(false);
            const svg=plot.current?.querySelector("svg");
            if(svg) void saveChart(svg).catch(()=>setFailed(true));
          }}>{t("Save","Guardar")}</button>
        </div>
        {failed&&<p role="status">{t("Could not save. Take a screenshot instead.","No se pudo guardar. Toma una captura de pantalla.")}</p>}
        <p>{sample?t("Try changing the example. My class starts with a blank chart.", "Prueba el ejemplo. En Mi clase empiezas con una gráfica vacía."):
          t("One vote per person. No names. Save your graph before leaving.","Un voto por persona. Sin nombres. Guarda la gráfica antes de salir.")}</p>
      </div>
      {total>0&&<div className="nv-question">
        <div aria-live="polite">{current[0]}{reveal&&<strong>{current[1]}</strong>}</div>
        <div>
          <button type="button" data-graph="answer" aria-expanded={reveal} onClick={()=>setReveal(!reveal)}>
            {reveal?t("Hide answer","Ocultar"):t("See answer","Ver respuesta")}
          </button>
          <button type="button" data-graph="next" onClick={()=>{setQuestion((question+1)%available); setReveal(false);}}>
            {t("Next","Otra")} →
          </button>
        </div>
      </div>}
    </div>
  </div>;
}
