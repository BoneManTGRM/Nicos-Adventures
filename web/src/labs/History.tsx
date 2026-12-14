import { useEffect, useRef, useState } from "react";
import { historyTrail as stops, historyDistance, firstReversal, timePacks } from "./historyTrail";
import "./history.css";

const pictures = import.meta.glob<string>("../assets/atlas/nl-history-scene-*.webp", {
  eager:true, query:"?url", import:"default",
});
const art=(id:number)=>pictures["../assets/atlas/nl-history-scene-"+id+".webp"];
const views = [
  ["explore","Travel","Viajar","M4 11a8 8 0 1 1 2 6M4 5v6h6m2-4v5l3 2"],
  ["compare","Compare","Comparar","M4 2h5v20H4zm11 0h5v20h-5z"],
  ["order","Order","Ordenar","M5 3v18m-3-3 3 3 3-3M11 5h4m-4 7h7m-7 7h10"],
] as const;
type View = typeof views[number][0];

function Glyph({path}:{path:string}){
  return <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path}/></svg>;
}

function Explore({es,id,go}:{es:boolean;id:number;go:(id:number)=>void}) {
  const l=es?1:0;
  const [clue,setClue]=useState<number|null>(null);
  const [guess,setGuess]=useState<number|null>(null);
  const rail=useRef<HTMLDivElement>(null);
  const heading=useRef<HTMLHeadingElement>(null);
  const event=stops[id];
  const right=guess===event.correct;
  const selected=clue===null?null:event.finds[clue];
  useEffect(()=>{
    const bar=rail.current;
    const tile=bar?.children[id] as HTMLElement | undefined;
    if (tile && bar) bar.scrollLeft=tile.offsetLeft+tile.offsetWidth/2-bar.clientWidth/2;
  },[id]);

  function pick(i:number,focus=false) {
    go(i);
    setClue(null);setGuess(null);
    if(focus)requestAnimationFrame(()=>{
      const title=heading.current;
      if(title){
        title.focus({preventScroll:true});
        title.scrollIntoView({block:"start"});
      }
    });
  }

  return <>
    <div className="ht-head">
      <button type="button" data-time-dir="back" aria-label={es?"Momento anterior":"Earlier stop"} disabled={!id} onClick={()=>pick(id-1)}>
        <Glyph path="m15 5-7 7 7 7"/>
      </button>
      <div aria-live="polite">
        <p>{event.date[l]}</p>
        <h3 tabIndex={-1} ref={heading}>{event.title[l]}</h3>
      </div>
      <button type="button" data-time-dir="next" aria-label={es?"Momento siguiente":"Later stop"} disabled={id===stops.length-1} onClick={()=>pick(id+1)}>
        <Glyph path="m9 5 7 7-7 7"/>
      </button>
    </div>
    <div className="ht-grid">
      <div className="ht-art">
        <div className="ht-scene">
          <img key={id} src={art(id)} height={378} width={506} alt={event.description[l]} />
          {event.finds.map(([x,y,name],i)=>
            <button type="button" key={i} data-time-clue={i} style={{left:x+"%",top:y+"%"}}
              aria-label={(es?"Pista ":"Clue ")+(i+1)+". "+name[l]} aria-pressed={clue===i}
              onClick={()=>setClue(i===clue?null:i)}>
              <span>{i+1}</span>
            </button>)}
        </div>
        <div className="ht-place">
          <Glyph path="M12 22s8-8 8-13a8 8 0 1 0-16 0c0 5 8 13 8 13Zm3-13a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
          {event.place[l]}
        </div>
        <div className="ht-lens" aria-live="polite">
          {selected?
            <><div className="ht-zoom" aria-hidden="true" style={{backgroundImage:"url("+art(id)+")",backgroundPosition:selected[0]+"% "+selected[1]+"%"}}/>
            <div><strong>{selected[2][l]}</strong> {selected[3][l]}</div></>:
            <><Glyph path="M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6M7 10h6m-3-3v6"/>
              <span>{es?"Toca el 1 o el 2 para investigar una pista.":"Tap 1 or 2 to examine a clue."}</span></>}
        </div>
      </div>
      <div className="ht-rail-wrap">
        <div className="ht-rail-title">
          <strong>{es?"Línea del tiempo":"Timeline"} · {id+1}/{stops.length}</strong>
          <small>{es?"Saltos de distinta duración":"Time jumps vary"}</small>
        </div>
        <div ref={rail} className="ht-rail" role="group" aria-label={es?"Elige una escena":"Pick a scene"}>
          {stops.map((item,i)=><button key={i} type="button" data-time-stop={i}
            aria-label={item.title[l]+", "+item.date[l]} aria-pressed={i===id} onClick={()=>pick(i)}
            onKeyDown={e=>{
              if(e.key!=="ArrowLeft"&&e.key!=="ArrowRight")return;
              e.preventDefault();
              const n=Math.max(0,Math.min(stops.length-1,i+(e.key==="ArrowLeft"?-1:1)));
              pick(n);
              (rail.current?.children[n] as HTMLButtonElement)?.focus({preventScroll:true});
            }}>
              <img src={art(i)} width="68" height="49" alt=""/>
              <span>{item.year===null?"Dinos":item.year<0?(es?"2550 a.C.":"2550 BCE"):item.year}</span>
            </button>)}
        </div>
      </div>
      <div className="ht-learn">
        <p className="ht-story">{event.story[l]}</p>
        <article className="ht-ask">
          <h4>{event.ask[l]}</h4>
          {event.choices.map((pair,i)=><button key={i} type="button" data-time-answer={i}
            aria-pressed={guess===i} disabled={right} data-right={right&&guess===i} onClick={()=>setGuess(i)}>
            <span aria-hidden="true">{guess===i?(right?"✓":"?"):"ABC"[i]}</span>{pair[l]}</button>)}
          <div role="status">
            {guess!==null&&<p>{right?event.reason[l]:(es?"Mira otra vez la escena y sus pistas. Prueba otra respuesta.":"Look at the scene and its clues again. Try another answer.")}</p>}
          </div>
          {right&&<button className="ht-primary" type="button" data-time-continue onClick={()=>pick((id+1)%stops.length,true)}>
            {id===stops.length-1?(es?"Volver al principio":"Back to the beginning"):(es?"Siguiente momento":"Next stop")} →
          </button>}
        </article>
      </div>
    </div>
    <small className="ht-note">{es?"Las ilustraciones recrean escenas del pasado. a. C. significa antes de Cristo. d. C. significa después de Cristo.":"The illustrations imagine scenes from the past. BCE means Before the Common Era. CE means Common Era."}</small>
  </>;
}

function Compare({es,id}:{es:boolean;id:number}) {
  const l=es?1:0;
  const [pair,setPair]=useState([id,(id+3)%stops.length]);
  const [chosen,setChosen]=useState<number|null>(null);
  const early=Math.min(...pair),late=Math.max(...pair);
  const startYear=stops[early].year, endYear=stops[late].year;
  const solved=chosen===early;
  function change(p:number[]) {setPair(p);setChosen(null);}
  return <div className="ht-activity">
    <h3>{es?"¿Qué escena ocurrió antes?":"Which scene came earlier?"}</h3>
    <p>{es?"Elige dos momentos distintos. Toca la imagen más antigua.":"Pick two different moments. Tap the earlier picture."}</p>
    <div className="ht-pair">
      {pair.map((n,i)=><div key={i}>
        <select aria-label={(es?"Escena ":"Scene ")+(i+1)} data-time-pick={i} value={n}
          onChange={e=>change(pair.map((t,j)=>i===j?Number(e.target.value):t))}>
          {stops.map((s,j)=><option value={j} disabled={pair[1-i]===j} key={j}>{s.title[l]}</option>)}
        </select>
        <button type="button" data-time-older={i} aria-pressed={chosen===n} data-right={chosen===n&&solved}
          onClick={()=>setChosen(n)} disabled={solved}>
          <img src={art(n)} width={506} height={378} alt={stops[n].description[l]}/>
          <strong>{chosen===n&&(solved?"✓ ":"? ")}{stops[n].title[l]}</strong>
          {chosen!==null&&<small>{stops[n].date[l]}</small>}
        </button>
      </div>)}
    </div>
    <div aria-live="polite">
      {solved?<section className="ht-result">
        <strong>{historyDistance(early,late,es)}</strong>
        <p>{stops[early].title[l]} → {stops[late].title[l]}</p>
        {startYear===null?<p>{es?"Los fósiles nos ayudan a calcular cuántos millones de años han pasado.":"Fossils give us clues to how many millions of years have passed."}</p>:
          startYear<0?<p>{es?"Del año 1 a. C. se pasa al 1 d. C. No hay año cero.":"The year 1 BCE leads right into 1 CE. There is no year zero."}
            <br/>{-startYear} + {endYear} − 1 = {Number(endYear)-startYear-1}</p>:
          <p>{es?"Compara los años del calendario.":"Compare the calendar years."}
            <br/>{endYear} − {startYear} = {Number(endYear)-startYear}</p>}
        <p>{es?"Piensa en un cambio entre las dos escenas. ¿Qué pista de cada imagen te ayuda a explicarlo?":"Find one difference between these scenes. What clue in each picture helps you explain it?"}</p>
      </section>:chosen!==null?<p>{es?"Esa escena ocurrió después. Compara las fechas e intenta de nuevo.":"That scene came later. Look at the dates and try again."}</p>:null}
    </div>
    <button type="button" className="ht-primary" data-time-pair onClick={()=>change([(pair[1]+1)%stops.length,(pair[0]+1)%stops.length])}>
      {es?"Otra pareja":"Another pair"} ↻
    </button>
  </div>;
}

function Order({es}:{es:boolean}) {
  const l=es?1:0;
  const [round,setRound]=useState(0);
  const [order,setOrder]=useState<number[]>([]);
  const [dates,setDates]=useState(false);
  const pack=timePacks[round];
  const full=order.length===pack.length;
  const inversion=firstReversal(order);
  const solved=full&&inversion===-1;
  return <div className="ht-activity">
    <h3>{es?"Arma la línea del tiempo":"Build a timeline"}</h3>
    <p>{es?"Toca las escenas de la más antigua a la más reciente. Para quitar una, tócala otra vez.":"Tap the scenes from earliest to latest. Tap again to remove a choice."}</p>
    <div className="ht-pack">
      {pack.map(n=>{
        const position=order.indexOf(n);
        return <button type="button" key={n} data-time-sort={n} aria-pressed={position>=0} disabled={solved}
          onClick={()=>setOrder(position===-1?[...order,n]:order.filter(i=>i!==n))}>
          <img width={506} height={378} src={art(n)} alt=""/>
          {position>=0&&<span>{position+1}</span>}
          <strong>{stops[n].title[l]}</strong>
          {(full||dates)&&<small>{stops[n].date[l]}</small>}
        </button>;
      })}
    </div>
    <ol className="ht-order" aria-label={es?"Tu línea del tiempo":"Your timeline"}>
      {order.map((n,i)=><li key={n} data-time-misplaced={full&&inversion===i}>
        <span>{i+1}</span>
        <strong>{stops[n].title[l]}</strong>
        {(full||dates)&&<small>{stops[n].date[l]}</small>}
      </li>)}
    </ol>
    <div role="status">
      {solved?<p>{es?"¡En orden! Diferencia en años entre la primera escena y la última":"In order! Difference in years from first to last"} · {historyDistance(order[0],order[order.length-1],es)}</p>:
       full?<p>{stops[order[inversion]].title[l]} ({stops[order[inversion]].date[l]}) {es?"va antes de":"comes before"} {stops[order[inversion-1]].title[l]} ({stops[order[inversion-1]].date[l]}). {es?"Quita escenas y cambia el orden.":"Remove some choices to change the order."}</p>:
       <p>{es?"Elegiste":"Chosen"} {order.length} / {pack.length}</p>}
    </div>
    <div className="ht-actions">
      {!solved&&<button type="button" data-time-hint disabled={full} aria-pressed={full||dates} onClick={()=>setDates(!dates)}>
        {dates||full?(es?"Ocultar fechas":"Hide dates"):(es?"Ver fechas":"Show dates")}
      </button>}
      {solved?<button type="button" data-time-next className="ht-primary" onClick={()=>{setOrder([]);setDates(false);setRound((round+1)%timePacks.length);}}>
         {es?"Otra línea del tiempo":"Next timeline"} →
      </button>:<button type="button" data-time-reset disabled={!order.length} onClick={()=>setOrder([])}>{es?"Reiniciar":"Start over"}</button>}
    </div>
  </div>;
}

export default function History({es}:{es:boolean}) {
  const [view,setView]=useState<View>("explore");
  const [id,go]=useState(0);
  return <div className="nl-history" lang={es?"es-MX":"en"}>
    <nav aria-label={es?"Actividades de historia":"History activities"}>
      {views.map(([key,en,mx,path])=><button type="button" data-time-view={key} aria-pressed={view===key} key={key}
        onClick={()=>setView(key)}><Glyph path={path}/>{es?mx:en}</button>)}
    </nav>
    {view==="explore"?<Explore {...{es,id,go}}/>:view==="compare"?<Compare {...{es,id}}/>:<Order es={es}/>}
  </div>;
}
