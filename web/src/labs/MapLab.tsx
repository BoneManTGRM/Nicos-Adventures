import {useEffect, useRef, useState} from "react";
import village from "../assets/atlas/nl-village.webp";
import isles from "../assets/atlas/nl-isles.webp";
import outpost from "../assets/atlas/nl-outpost.webp";
import {maps,coordinate,directions,neighbor,shortest,stopsReached} from "./mapRoutes";
import "./mapLab.css";

const art=[village,isles,outpost];
const x=(n:number)=>50+n%5*100;
const y=(n:number)=>50+Math.floor(n/5)*100;
const pathPoints=(route:number[])=>route.map(i=>x(i)+","+y(i)).join(" ");
const max=200;
export default function MapLab({es}:{es:boolean}){
 const [page,setPage]=useState(0);
 const [grid,setGrid]=useState(true);
 const lang=es?1:0;
 return <div className="nl-map">
   <nav className="nmap-switch" aria-label={es?"Mapas":"Maps"}>
    {maps.map(({name},i)=><button key={i} type="button" data-region={i} aria-pressed={page===i} onClick={()=>setPage(i)}>
      <img src={art[i]} alt=""/>{name[lang]}
    </button>)}
   </nav>
   <Explorer key={page} {...{es,page,grid,setGrid}}/>
 </div>;
}

function Explorer({es,page,grid,setGrid}:{es:boolean;page:number;grid:boolean;setGrid:(on:boolean)=>void}){
 const lang=es?1:0,t=(en:string,mx:string)=>es?mx:en;
 const scene=maps[page];
 const [route,setRoute]=useState([scene.start]);
 const [target,setTarget]=useState(scene.goal);
 const [trip,setTrip]=useState(false);
 const [distance,setDistance]=useState(scene.scale);
 const [guide,setGuide]=useState(false);
 const [moving,setMoving]=useState(false);
 const drag=useRef<{id:number;last:number;bounds:DOMRect}|null>(null);
 const current=route[route.length-1],steps=route.length-1;
 const reached=trip?stopsReached(route,scene.trip):0;
 const goal=trip?scene.trip[Math.min(reached,scene.trip.length-1)]:target;
 const arrived=goal===current&&(!trip||reached===scene.trip.length);
 const name=(i:number)=>coordinate(i)+" · "+scene.places[i][lang];
 const trail=shortest(current,goal);
 const next=trail[0];
 const dx=goal%5-current%5,dy=Math.floor(goal/5)-Math.floor(current/5);
 const hints=[dx && Math.abs(dx)+" "+directions[dx>0?1:3][lang+1],dy && Math.abs(dy)+" "+directions[dy>0?2:0][lang+1]].filter(Boolean);
 const choose=(n:number)=>{setMoving(false);setTarget(n);setTrip(false);setGuide(false);};
 const restart=(start:number,fieldTrip:boolean)=>{
   setRoute([start]);setMoving(false);setGuide(false);setTrip(fieldTrip);
   if(!fieldTrip)setTarget(goal);
 };
 const move=(i:number)=>{
   setMoving(false);
   setRoute(r=>{
    const n=neighbor(r[r.length-1],i);
    return n<0||r.length>max?r:[...r,n];
   });
 };
 useEffect(()=>{
   if(!moving)return;
   if(arrived||steps>=max){setMoving(false);return;}
   const tick=window.setTimeout(()=>{
     setRoute(r=>[...r,next]);
     if(next===goal)setMoving(false);
   },580);
   return ()=>window.clearTimeout(tick);
 },[moving,steps,next,goal,arrived]);
 const options=scene.places.map((_,i)=><option value={i} key={i}>{name(i)}</option>);
 return <div className="nmap-layout" onKeyDown={e=>{
   if(e.target instanceof HTMLSelectElement)return;
   const i=["ArrowUp","ArrowRight","ArrowDown","ArrowLeft"].indexOf(e.key);
   if(i>=0){e.preventDefault();move(i);}
 }}>
   <div className="nmap-view">
    <div className="nmap-here" role="status">
     <strong className="nmap-location">{name(current)}</strong>
     <span>{steps} {t(steps===1?"step":"steps",steps===1?"paso":"pasos")} · {steps*distance} m</span>
    </div>
    <div className="nmap-town">
     <svg viewBox="0 0 540 540" aria-hidden="true">
      <defs><clipPath id="nmap-frame"><rect width="500" height="500" rx="14"/></clipPath></defs>
      {"ABCDE".split("").map((l,i)=><g key={l} textAnchor="middle" fill="white" fontSize="22" fontWeight="900">
        <text x={83+100*i} y="25">{l}</text><text x="16" y={91+i*100}>{i+1}</text></g>)}
      <path d="M15 3 6 26 15 21 25 26Z" fill="#ffda65"/>
      <g transform="translate(33 33)" clipPath="url(#nmap-frame)">
       <image href={art[page]} width="500" height="500"/>
       {grid&&[100,200,300,400].map(n=><g key={n}>
        <path d={"M0 "+n+"H500M"+n+" 0V500"} stroke="#09254c" strokeOpacity=".38" strokeWidth="3.8"/>
        <path d={"M0 "+n+"H500M"+n+" 0V500"} stroke="white" strokeWidth="2" strokeDasharray="6 5"/>
       </g>)}
       {guide&&!arrived&&<g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <polyline points={pathPoints([current,...trail])} stroke="#332346" strokeOpacity=".8" strokeWidth="10"/>
        <polyline points={pathPoints([current,...trail])} stroke="#ffda54" strokeWidth="6" strokeDasharray="3 11"/>
       </g>}
       <polyline points={pathPoints(route)} stroke="#fff" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
       <polyline points={pathPoints(route)} stroke="#1652d6" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
       {steps>0&&<circle cx={x(route[0])} cy={y(route[0])} r="9" stroke="white" strokeWidth="4" fill="#113cb6"/>}
       {!arrived&&<g transform={"translate("+x(goal)+" "+y(goal)+")"}>
        <rect x="-46" y="-46" width="92" height="92" rx="14" fill="#ffdd460a" stroke="#56361f" strokeWidth="8"/>
        <rect x="-46" y="-46" width="92" height="92" rx="14" fill="none" stroke="#ffec69" strokeWidth="5"/>
        <path d="M-5 3V-37" stroke="#152745" strokeWidth="8" strokeLinecap="round"/>
        <path d="M-5 2V-38" stroke="white" strokeWidth="4" strokeLinecap="round"/>
        <path d="M-4-38H26L17-27 26-16H-4Z" fill="#ff3559" stroke="white" strokeWidth="3" strokeLinejoin="round"/>
       </g>}
       <g className="nmap-cursor" style={{transform:"translate("+x(current)+"px,"+y(current)+"px)"}}>
        <ellipse rx="16" ry="6" fill="#14274888"/>
        <path fill={arrived?"#008364":"#1750ed"} stroke="#fff" strokeWidth="4" d="M0 3C-6-6-22-17-22-28A22 22 0 1 1 22-28C22-17 6-6 0 3Z"/>
        {arrived?<path d="m-11-28 7 7 14-15" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" stroke="white" fill="none"/>:<circle r="9" cy="-28" fill="white"/>}
       </g>
      </g>
     </svg>
     <div className="nmap-cells" role="group" aria-label={t("Pick a destination","Elige un destino")}
      onPointerDown={e=>{
       if(!e.isPrimary||e.button!==0||(e.target as HTMLElement).dataset.mapCell!==String(current))return;
       setMoving(false);
       drag.current={id:e.pointerId,last:current,bounds:e.currentTarget.getBoundingClientRect()};
       e.currentTarget.setPointerCapture(e.pointerId);
      }} onPointerMove={e=>{
       const d=drag.current;
       if(d?.id!==e.pointerId)return;
       const rect=d.bounds,col=Math.floor((e.clientX-rect.left)/rect.width*5),row=Math.floor((e.clientY-rect.top)/rect.height*5);
       if(col<0||row<0||col>=5||row>=5)return;
       const n=row*5+col;
       if(n===d.last)return;
       const segment=shortest(d.last,n);
       d.last=n;
       setRoute(r=>[...r,...segment].slice(0,max+1));
      }} onLostPointerCapture={()=>{drag.current=null;}}>
       {scene.places.map((_,i)=><button type="button" key={i} data-map-cell={i} aria-current={i===current?"location":undefined} aria-pressed={i===goal} aria-label={name(i)} onClick={()=>choose(i)}/>)}
     </div>
    </div>
    <div className="nmap-pad">
      {[3,0,2,1].map(i=><button type="button" data-move={directions[i][0]} key={i} onClick={()=>move(i)} disabled={neighbor(current,i)<0||steps>=max}>
        <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" style={{transform:"rotate("+i*90+"deg)"}}>
          <path d="M12 21V3M4 11l8-8 8 8" stroke="currentColor" strokeWidth="3.25" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
        </svg>{directions[i][lang+1]}
      </button>)}
    </div>
    <p>{t("Drag the pin to draw a route. Tap a square to move the flag.","Arrastra el pin para trazar tu ruta. Toca una casilla para mover la bandera.")}</p>
   </div>
   <div className="nmap-panel">
    <div className="nmap-goal">
     <div className="nmap-preview" style={{backgroundImage:"url("+art[page]+")",backgroundPosition:goal%5*25+"% "+Math.floor(goal/5)*25+"%"}}/>
     <label>{trip?scene.tripName[lang]+" · "+Math.min(reached+1,3)+"/3":t("Destination","Destino")}
       <select data-destination value={goal} onChange={e=>choose(Number(e.target.value))}>{options}</select>
     </label>
    </div>
    <div className="nmap-guide">
      {arrived?<strong role="status">{trip?t("Field trip complete!","¡Excursión completa!"):t("You reached ","Llegaste a ")+name(goal)+"!"}</strong>:
       steps>=max?<strong>{t("Path full. Undo or restart.","Ruta llena. Deshaz un paso o reinicia.")}</strong>:
       <>
        <button type="button" data-hint aria-pressed={guide} onClick={()=>{setMoving(false);setGuide(!guide);}}>{guide?t("Hide route","Ocultar ruta"):t("Show route","Ver ruta")}</button>
        <button type="button" data-travel aria-pressed={moving} onClick={()=>{setGuide(true);setMoving(!moving);}}>{moving?t("Ⅱ Pause","Ⅱ Pausa"):t("▶ Take me there","▶ Ir al destino")}</button>
        {guide&&<strong>{hints.join(" + ")} · {trail.length*distance} m</strong>}
       </>}
    </div>
    <div className="nmap-actions">
     <button type="button" disabled={!steps&&!moving} onClick={()=>{setMoving(false);if(steps)setRoute(route.slice(0,-1));}}>{t("Undo","Deshacer")}</button>
     <button type="button" onClick={()=>restart(route[0],trip)}>{t("Restart","Reiniciar")}</button>
     <button type="button" data-grid aria-pressed={grid} onClick={()=>setGrid(!grid)}>{grid?"✓ ":""}{t("Grid","Cuadrícula")}</button>
    </div>
    <div className="nmap-start">
     <label>{t("Start at","Salida")}<select value={route[0]} onChange={e=>restart(Number(e.target.value),false)}>{options}</select></label>
     <label>{t("One step","Un paso")}<select value={distance} onChange={e=>setDistance(Number(e.target.value))}>
       {[5,10,20,50,100].map(v=><option value={v} key={v}>{v} m</option>)}
     </select></label>
    </div>
    <button type="button" data-trip aria-pressed={trip} onClick={()=>restart(scene.start,!trip)}>
     <b>{trip?t("Leave field trip","Salir de la excursión"):t("Field trip","Excursión")+" · "+scene.tripName[lang]}</b>
     <small>{scene.trip.map((p,i)=><span key={p}>{reached>i?"✓ ":""}{scene.places[p][lang]}{i<2?" → ":""}</span>)}</small>
    </button>
   </div>
 </div>;
}
