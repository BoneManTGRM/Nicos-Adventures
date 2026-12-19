import {useId,useRef,useState,type CSSProperties,type KeyboardEvent} from "react";
import {elements,families,familyKeys,findElements,type ElementInfo,type Family} from "./periodicData";
import ElementExperiments from "./ElementExperiments";
import "./periodic.css";
import Discovery from "./Discovery";
import ChemistryChallenge from "./ChemistryChallenge";
import {questions as chemistryQuestions} from "./chemistryChallenges";

const color=(item:ElementInfo)=>({"--el-color":families[item.family][2]}) as CSSProperties;
const arrows=["ArrowRight","ArrowLeft","ArrowDown","ArrowUp"];
const paths={
  table:"M3 4h18v16H3zM3 10h18M3 15h18M9 4v16m6-16v16",
  flask:"M9 3h6M10 3v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3M8 14h8",
  cards:"M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  next:"m9 5 7 7-7 7",back:"m15 5-7 7 7 7", search:"M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6",
  light:"M9 17q0-2-2-4a7 7 0 1 1 10 0q-2 2-2 4ZM10 21h4m-2-4v-6",
};
function Icon({kind}:{kind:keyof typeof paths}) {
  return <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round"
    viewBox="0 0 24 24" aria-hidden="true"><path d={paths[kind]}/></svg>;
}

function Atom({item,ring,es}:{item:ElementInfo;ring:number;es:boolean}) {
  const uid=useId().replace(/[^a-z0-9]/gi,"");
  const size=item.shells.length;
  const title=(es?"Electrones por capa de adentro hacia afuera":"Electrons per shell from inside out")+" • "+item.shells.join(", ");
  return <svg role="img" aria-label={title} className="pt-atom" viewBox="-120 -120 240 240">
    <defs>
      <radialGradient id={uid+"g"} cx=".32" cy=".22" r=".77">
        <stop stopColor="#fffad9"/><stop offset=".36" stopColor="#ffd86a"/><stop offset=".84" stopColor="#ffa52d"/><stop offset="1" stopColor="#ec5b47"/>
      </radialGradient>
      <radialGradient id={uid+"b"} cx=".3" cy=".22" r=".75">
        <stop stopColor="#fff"/><stop offset=".65" stopColor="#6affed"/><stop offset="1" stopColor="#39a4ed"/>
      </radialGradient>
      <radialGradient id={uid+"a"}>
        <stop stopColor="#47b7ff" stopOpacity=".5"/><stop offset="1" stopColor="#725dff" stopOpacity="0"/>
      </radialGradient>
    </defs>
    <circle r="119" fill={"url(#"+uid+"a)"}/>
    {item.shells.map((count,i)=>{
      const radius=size===1?83:106-(size-1-i)*Math.min(46,74/(size-1));
      const dot=Math.min(size<4?8:5.4,Math.PI*radius/count*.75);
      const active=ring===i;
      return <g key={i} opacity={ring<0||active?1:.4}>
        {active&&<circle r={radius} stroke="#ffdc7c" strokeWidth="10" opacity=".23" fill="none"/>}
        <circle r={radius} stroke={active?"#ffd667":"#84c5f7"} strokeWidth={active?2.5:1.5} fill="none"/>
        {Array.from({length:count},(_,j)=>{
          const angle=j/count*Math.PI*2+i*.65-.84;
          return <circle data-electron={i+1} key={j} r={dot} cx={radius*Math.cos(angle)} cy={radius*Math.sin(angle)}
            fill={"url(#"+uid+(active?"g":"b")+")"} stroke="#e3ffff" strokeWidth=".75"/>;
        })}
      </g>;
    })}
    <circle r={size<4?29:20} fill={"url(#"+uid+"g)"} stroke="#fff6b6" strokeWidth="1.5"/>
    <text fill="#362148" y=".34em" textAnchor="middle" fontSize={size<4?26:19} fontWeight="950">{item.symbol}</text>
  </svg>;
}

type Move=(num:number)=>void;
function Detail({item,es,prev,next,move}:{item:ElementInfo;es:boolean;prev?:number;next?:number;move:Move}){
  const lang=es?1:0;
  const [ring,chooseRing]=useState(-1);
  const n=item.number, count=item.shells[ring];
  return <section className="pt-detail" data-element-detail={n} style={color(item)} aria-label={item.name[lang]}>
    <div className="pt-top">
      <button type="button" aria-label={es?"Elemento anterior":"Previous element"} data-element-prev disabled={!prev} onClick={()=>prev&&move(prev)}><Icon kind="back"/></button>
      <h3 tabIndex={-1} aria-live="polite">{item.name[lang]}</h3>
      <button type="button" aria-label={es?"Siguiente elemento":"Next element"} data-element-next disabled={!next} onClick={()=>next&&move(next)}><Icon kind="next"/></button>
    </div>
    <div className="pt-display">
      <div className="pt-info">
        <div className="pt-badge"><small>{n}</small>{item.symbol}</div>
        <b>{families[item.family][lang]}</b>
        <p>{es?"Período":"Period"} {item.period}{item.group&&<> · {es?"Grupo":"Group"} {item.group}</>}</p>
      </div>
      <Atom item={item} ring={ring} es={es}/>
      <div className="pt-stats">
        <p><b>{n}</b> {es?(n===1?"protón":"protones"):(n===1?"proton":"protons")}</p>
        <p><b>{n}</b> {es?(n===1?"electrón":"electrones"):(n===1?"electron":"electrons")}</p>
      </div>
    </div>
    <div className="pt-rings">
      <div role="status">{ring<0?(es?"Electrones por capa":"Electrons per shell"):
        (es?"Capa ":"Shell ")+(ring+1)+" · "+count+(es?(count===1?" electrón":" electrones"):(count===1?" electron":" electrons"))}</div>
      <div role="group" aria-label={es?"Resalta una capa":"Highlight a shell"}>
        {item.shells.map((value,i)=><button key={i} data-element-ring={i+1} type="button"
          aria-label={(es?"Capa ":"Shell ")+(i+1)+", "+value} aria-pressed={ring===i}
          onClick={()=>chooseRing(ring===i?-1:i)}>{value}</button>)}
      </div>
    </div>
    <div className="pt-fact"><Icon kind="light"/><p>{item.fact[lang]}</p></div>
    <details>
      <summary>{es?"Cómo leer este átomo":"How to read this atom"}</summary>
      <p>{es?"El número atómico cuenta los protones del núcleo. En un átomo neutro hay igual número de electrones. Cada punto representa un electrón. Toca los números de izquierda a derecha para ver las capas desde el centro.":"The atomic number counts the protons in the nucleus. A neutral atom has just as many electrons. Each dot is one electron. Tap the numbers from left to right to see the shells from the center out."}</p>
      <p>{es?"Los círculos muestran niveles de energía. Los electrones no viajan por pistas fijas. El dibujo no está a escala.":"The circles show energy levels. Electrons do not travel on fixed tracks. The drawing is not to scale."}</p>
      <p>{es?"Un período es una fila. Un grupo es una columna. Las dos filas separadas son parte de los períodos 6 y 7.":"A period is a row. A group is a column. The two separate rows are parts of periods 6 and 7."}</p>
    </details>
    {n>=103&&<small>{es?"La distribución de electrones de este elemento incluye predicciones.":"This element’s electron arrangement includes predictions."}</small>}
  </section>;
}

export default function Periodic({es}:{es:boolean}) {
  const lang=es?1:0;
  const [view,setView]=useState<"discover"|"elements"|"experiments"|"challenges">("discover");
  const tabs=useRef<HTMLDivElement>(null);
  const lab=view==="experiments";
  const [table,setTable]=useState(()=>typeof window==="undefined"||window.innerWidth>=910);
  const [n,setN]=useState(8);
  const [query,setQuery]=useState("");
  const [family,setFamily]=useState<Family|"all">("all");
  const area=useRef<HTMLDivElement>(null);
  const rail=useRef<HTMLDivElement>(null);
  const matches=findElements(query,family);
  const index=matches.findIndex(e=>e.number===n);
  const current=matches[Math.max(0,index)];
  const valid=new Set(matches.map(e=>e.number));

  function select(number:number, fromLab=false) {
    if(fromLab){setView("elements");setQuery("");setFamily("all");}
    setN(number);
    requestAnimationFrame(()=>{
      const title=area.current?.querySelector<HTMLElement>("h3");
      title?.focus({preventScroll:true});
      if(fromLab)tabs.current?.scrollIntoView({block:"start"});else if(title&&title.getBoundingClientRect().top<100)area.current?.scrollIntoView({block:"start"});
    });
  }
  function filter(text:string,category:Family|"all"){
    setQuery(text);setFamily(category);
    const first=findElements(text,category)[0];
    if(first)setN(first.number);
    if(table&&first)requestAnimationFrame(()=>{
      const el=rail.current?.querySelector<HTMLElement>('[data-element-number="'+first.number+'"]');
      if(el&&rail.current) rail.current.scrollLeft=el.offsetLeft+el.clientWidth/2-rail.current.clientWidth/2;
    });
  }
  function navigate(e:KeyboardEvent<HTMLButtonElement>,item:ElementInfo){
    if(!arrows.includes(e.key))return;
    e.preventDefault();
    const horizontal=e.key==="ArrowRight"||e.key==="ArrowLeft";
    const direction=e.key==="ArrowRight"||e.key==="ArrowDown"?1:-1;
    const step=horizontal?1:Math.round((rail.current?.clientWidth??1)/(e.currentTarget.clientWidth+6));
    const target=table?matches.filter(it=>horizontal?it.row===item.row:it.column===item.column)
      .sort((a,b)=>a.row-b.row||a.column-b.column):matches;
    const next=target[target.indexOf(item)+direction*(table?1:step)];
    if(next)rail.current?.querySelector<HTMLElement>('[data-element-number="'+next.number+'"]')?.focus();
  }
  return <div className="nl-periodic" lang={es?"es-MX":"en"}>
    <div ref={tabs} className="pt-tabs" role="group" aria-label={es?"Explora la química":"Explore chemistry"}>
      <button data-periodic-view="discover" type="button" aria-pressed={view==="discover"} onClick={()=>setView("discover")}><Icon kind="light"/>{es?"Descubre":"Discover"}</button>
      <button data-periodic-view="elements" type="button" aria-pressed={view==="elements"} onClick={()=>setView("elements")}><Icon kind="table"/>{es?"Elementos":"Elements"}</button>
      <button data-periodic-view="experiments" type="button" aria-pressed={lab} onClick={()=>setView("experiments")}><Icon kind="flask"/>{es?"Experimentos":"Experiments"}</button>
      <button data-periodic-view="challenges" type="button" aria-pressed={view==="challenges"} onClick={()=>setView("challenges")}><Icon kind="cards"/>{es?"Retos":"Challenges"}</button>
    </div>
    {view==="discover"&&<button className="cq-entry" type="button" onClick={()=>setView("challenges")}><span>⚛ {es?"Academia de química":"Chemistry academy"}<small>{chemistryQuestions.length.toLocaleString(es?"es-MX":"en-US")} {es?"preguntas · desde inicial hasta universitario":"questions · beginner to college"}</small></span><span aria-hidden="true">→</span></button>}
    <div hidden={view!=="discover"}><Discovery es={es} reveal={num=>select(num,true)}/></div>
    {view==="discover"&&<h3 className="dq-separator">{es?"Busca un elemento":"Find an element"}</h3>}
    {view==="challenges"?<ChemistryChallenge es={es} reveal={num=>select(num,true)}/>:lab?<ElementExperiments es={es} number={current?.number??n} select={num=>select(num,true)}/>:<div className="pt-body" ref={area}>
      <div className="pt-filters">
        <label><Icon kind="search"/>
          <input type="search" data-element-search autoComplete="off" autoCorrect="off" spellCheck={false}
            aria-label={es?"Nombre, símbolo o número atómico":"Name, symbol or atomic number"}
            placeholder={es?"Nombre, símbolo o número":"Name, symbol or number"} value={query}
            onChange={e=>filter(e.target.value,family)}
            onKeyDown={e=>{if(e.key==="Enter"&&current) {e.currentTarget.blur();select(current.number);}}}/>
        </label>
        <select value={family} data-element-family aria-label={es?"Familia":"Family"} onChange={e=>filter(query,e.target.value as Family|"all")}>
          <option value="all">{es?"Todas las familias":"All families"}</option>
          {familyKeys.map(key=><option key={key} value={key}>{families[key][lang]}</option>)}
        </select>
        {(query||family!=="all")&&<button data-element-clear type="button" onClick={()=>filter("","all")}>{es?"Ver todos":"Show all"}</button>}
      </div>
      {current?<Detail key={current.number} es={es} item={current} prev={matches[index-1]?.number} next={matches[index+1]?.number} move={setN}/>:
        <p role="status" className="pt-empty">{es?"No hay coincidencias. Prueba otro nombre o cambia de familia.":"No matches. Try another name or change the family."}</p>}
      <div className="pt-tools">
        <span role="status">{matches.length} {es?(matches.length===1?"elemento":"elementos"):(matches.length===1?"element":"elements")}</span>
        <div role="group" aria-label={es?"Vista":"View"}>
          <button data-element-layout="table" type="button" aria-pressed={table} onClick={()=>setTable(true)}><Icon kind="table"/>{es?"Tabla":"Table"}</button>
          <button data-element-layout="cards" type="button" aria-pressed={!table} onClick={()=>setTable(false)}><Icon kind="cards"/>{es?"Fichas":"Cards"}</button>
        </div>
      </div>
      {table&&<small className="pt-drag">{es?"Desliza a los lados para ver los 18 grupos.":"Swipe sideways to see all 18 groups."}</small>}
      <div className="pt-scroll" ref={rail} tabIndex={table?0:undefined} role="group" aria-label={es?"Elige un elemento":"Choose an element"}>
        <div className={table?"pt-table":"pt-cards"}>
          {table&&<>
            {Array.from({length:18},(_,i)=><span className="pt-axis" key={i} style={{gridColumn:i+2,gridRow:1}}>{i+1}</span>)}
            {Array.from({length:7},(_,i)=><span className="pt-axis" key={i} style={{gridColumn:1,gridRow:i+2}}>{i+1}</span>)}
            <span className="pt-series" style={{gridRow:7}}>57–71</span><span className="pt-series" style={{gridRow:8}}>89–103</span>
            <span className="pt-series-label" style={{gridRow:10}}>{es?"Lantánidos":"Lanthanides"}</span>
            <span className="pt-series-label" style={{gridRow:11}}>{es?"Actínidos":"Actinides"}</span>
            <div className="pt-key">{es?"Grupo ↓":"Group ↓"} <span>{es?"Número atómico":"Atomic number"} + {es?"símbolo":"symbol"}</span></div>
          </>}
          {(table?elements:matches).map(item=><button data-element-number={item.number} key={item.number} type="button"
            disabled={!valid.has(item.number)} aria-pressed={current===item} title={item.name[lang]}
            aria-label={[item.number,item.symbol,item.name[lang],families[item.family][lang]].join(", ")}
            style={{...color(item),...(table?{gridColumn:item.column+1,gridRow:item.row+(item.row<=7?1:2)}:{})}}
            onKeyDown={e=>navigate(e,item)} onClick={()=>select(item.number)}>
            <small>{item.number}</small><strong>{item.symbol}</strong>{!table&&<span>{item.name[lang]}</span>}
          </button>)}
        </div>
      </div>
      {matches.length>0&&<details className="pt-legend">
        <summary>{es?"Clave de colores":"Color key"}</summary>
        <div>{familyKeys.map(f=><button type="button" key={f} aria-pressed={family===f} onClick={()=>{filter("",family===f?"all":f);area.current?.scrollIntoView({block:"start"});}}>
          <span style={{background:families[f][2]}}/>{families[f][lang]}
        </button>)}</div>
        <p>{es?"Los colores agrupan elementos relacionados. Algunas clasificaciones, sobre todo las de elementos muy pesados, pueden variar.":"Colors group related elements. Some classifications vary, especially for very heavy elements."}</p>
      </details>}
    </div>}
  </div>;
}
