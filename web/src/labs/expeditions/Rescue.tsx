import { memo, useEffect, useId, useState } from "react";
import { local } from "../../school/course";
import { Listen, useReader } from "../WordTools";

export const rescue = [
  ["🚙", "Rover~Carrito", "Stop the rover on the star!~¡Frena el carrito en la estrella!", "Spring push~Fuerza del resorte", "Launch!~¡Lanzar!", "Soft|Medium|Strong~Suave|Medio|Fuerte",
   "A bigger squeeze stores more energy in the spring.~Al comprimir más el resorte, guardas más energía.",
   "Roll a toy car over a towel and a smooth floor. Where does it go farther?~Haz rodar un carrito sobre una toalla y luego en el piso. ¿Dónde llega más lejos?"],
  ["🪂", "Air drop~Entrega", "Land the lunch on the star!~¡Que el almuerzo caiga en la estrella!", "Drop from…~Suelta desde…", "Drop!~¡Soltar!", "Left|Middle|Right~Izquierda|Centro|Derecha",
   "Wind carries the parachute sideways as it falls.~El viento empuja el paracaídas mientras baja.",
   "Drop a tissue. Try again while fanning it with paper. Which way does it float?~Deja caer un pañuelo de papel. Repite mientras le echas aire con una hoja. ¿Hacia dónde se mueve?"],
  ["🚤", "River~Río", "Steer to the star across the river!~¡Cruza el río hasta la estrella!", "Point the boat~Apunta la lancha", "Sail!~¡Zarpar!", "↖ Left|↑ Ahead|↗ Right~↖ Izquierda|↑ Recto|↗ Derecha",
   "The river moves the boat too. Aim against the current.~El río también mueve la lancha. Apunta contra la corriente.",
   "Slide a toy forward on a sheet while a friend slides the sheet sideways. Where does it go?~Mueve un juguete hacia delante sobre una hoja mientras alguien mueve la hoja de lado. ¿A dónde llega?"]
];

// A model trip lasts one unit of time. Wind and current add horizontal drift.
// Spring energy grows with compression squared. Constant rolling resistance
// removes that energy over the stopping distance.
export function trip(kind:number, round:number, setting:number) {
  const drift = [[0,0,0],[0,82,-96],[0,-142,142]][kind][round];
  const compression = Math.sqrt(132/442) + (1-Math.sqrt(132/442))*setting/2;
  const drive = 442*compression**2;
  const start = kind===0 ? 86 : kind===1 ? 320+136*(setting-1) : 320;
  const end = kind===0 ? start+drive : kind===1 ? start+drift : start+142*(setting-1)+drift;
  const target = [[86+442*((1+Math.sqrt(132/442))/2)**2,528,218],[184,402,360],[320,320,320]][kind][round];
  return {drift,start,end,target,compression};
}

const Scenery = memo(function Scenery({kind}:{kind:number}){
  const uid=useId();
  const water=kind===2;
  const sky=kind===1?["#8565da","#ffb27d"]:["#229ee5","#a2f4ff"];
  return <g>
    <defs>
      <linearGradient id={uid+"sky"} x2="0" y2="1"><stop stopColor={sky[0]}/><stop offset="1" stopColor={sky[1]}/></linearGradient>
      <linearGradient id={uid+"lake"} x2="0" y2="1"><stop stopColor="#00b6c8"/><stop offset="1" stopColor="#0060a9"/></linearGradient>
    </defs>
    <rect width="640" height="320" fill={`url(#${uid}sky)`}/>
    <circle cx="523" cy="77" r="62" fill="#fff" opacity=".15"/><circle cx="523" cy="77" r="43" fill="#fff3a8"/>
    {[50,235,486].map((cx,i)=><g key={cx} transform={`translate(${cx} ${55+i%2*46})`}>
      <path className="rk-cloud" d="M0 0a15 15 0 0 1 15-19a25 25 0 0 1 48-3a17 17 0 0 1 22 22Z" fill="white" opacity=".8"/>
    </g>)}
    <g transform={water?"translate(0 -115)":"translate(0 0)"}>
      <path d="M0 188L118 76 203 156 307 42 418 148 475 105 640 204V280H0Z" fill="#577dba"/>
      <path d="M307 42L418 148 373 177 340 151Z M118 76L203 156 136 180Z" fill="#395996"/>
      <path d="M242 114L307 42 368 100 329 87 312 110 294 86 277 106Z M80 112L118 76 165 120 128 106 117 117 108 104Z" fill="#e3fbff"/>
      <path d="M0 142Q104 130 223 201 Q444 116 640 145V270H0Z" fill="#249b96"/>
      <path d="M0 176Q103 149 331 217Q520 124 640 187V268H0Z" fill="#64ca73"/>
      {Array.from({length:15},(_,i)=><g key={i} transform={`translate(${i*47} ${208-13*(i%3)}) scale(${.65+i%4*.13})`}>
        <path d="M0 0V-34" stroke="#684639" strokeWidth="7"/><path d="M-24 -9L-12 -28H-20L0 -67 21 -28H13L24 -9Z" fill="#096567"/><path d="M0 -67V-9H-24L-12 -28H-20Z" fill="#189078"/>
      </g>)}
      <path d="M0 209Q156 192 320 218T640 199V267H0Z" fill="#afe255"/>
    </g>
    {water ? <>
      <rect y="115" width="640" height="205" fill={`url(#${uid}lake)`}/>
      <path d="M0 115H640" stroke="#fff4c2" strokeWidth="10"/>
    </> : <>
      <rect y="240" width="640" height="80" fill="#b25e45"/>
      <rect y="243" width="640" height="47" fill="#425276"/>
      <path d="M0 242H640M0 291H640" stroke="#ffe8a3" strokeWidth="6"/>
      <path d="M0 274H640" stroke="white" strokeWidth="4" strokeDasharray="28 24" opacity=".7"/>
    </>}
  </g>;
});

function Bot(){
  return <g stroke="#112d51" strokeWidth="4">
    <path d="M0 -23V-35"/><circle cy="-37" r="5" fill="#ffb218"/>
    <rect x="-27" y="-26" width="54" height="41" rx="16" fill="#fffded"/>
    <rect x="-20" y="-18" width="40" height="25" rx="10" fill="#123255"/>
    <path d="M-10 -10v6m20 -6v6" stroke="#78fff6" strokeWidth="6" strokeLinecap="round"/>
    <path d="M-4 -2q4 5 8 0" fill="none" stroke="white" strokeWidth="2"/>
  </g>;
}

type Path = ReturnType<typeof trip>;
function Ride({kind,path,progress:p,ghost,ok}:{kind:number;path:Path;progress:number;ghost?:number;ok:boolean}){
  const {start,end,target,drift,compression}=path;
  const f=kind===0 ? 1-(1-p)**2 : p;
  const x=start+(end-start)*f;
  const y=kind===2 ? 276-146*p : kind===1 ? 92+170*p : 262;
  const ty=kind===2?130:262;
  const spring=28-21*compression*(1-Math.min(1,p*12));
  return <svg className="rk-scene" viewBox="0 0 640 320" aria-hidden="true">
    <Scenery kind={kind}/>
    {kind!==0 && Array.from({length:20},(_,i)=><g key={i} transform={`translate(${((i*131+drift*p+670)%670)-15} ${(kind===2?149:44)+i%5*33}) scale(${drift<0?-1:1} 1)`}>
      <path d={drift?"M-18 0H18L9 -6M18 0L9 6":"M-10 0h20"} stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity={kind===2?.55:.42} fill="none"/>
    </g>)}
    <g transform={`translate(${target} ${ty})`}>
      <ellipse rx="50" ry="17" fill={ok&&p===1?"#50ff95":"#ffe049"} stroke="#152e53" strokeWidth="4"/>
      <path d="M0 -8V-83" stroke="#163455" strokeWidth="6"/>
      <path d="M0 -85H55L43 -65 55 -44H0Z" fill="#ed3650" stroke="#782749" strokeWidth="3"/>
      <path d="M23 -81L28 -70 40 -69 31 -61 34 -49 23 -55 12 -49 15 -61 6 -69 18 -70Z" fill="#fff889"/>
    </g>
    {ghost!==undefined && <g transform={`translate(${ghost} ${ty+19})`}>
      <circle r="13" fill="#152e53" stroke="white" strokeWidth="3"/>
      <path d="M-5 -5L5 5M-5 5L5 -5" stroke="#ffa970" strokeWidth="4"/>
    </g>}
    {kind===0 && <>
      <path d="M10 212V265" stroke="#203858" strokeWidth="15"/>
      <path d={`M13 235l${spring/8} -13 ${spring/8} 26 ${spring/8} -26 ${spring/8} 26 ${spring/8} -26 ${spring/8} 26 ${spring/8} -26 ${spring/8} 13`} stroke="#102748" strokeWidth="4" fill="none"/>
      <rect x={12+spring} y="214" width="8" height="44" rx="4" fill="#f64a44"/>
    </>}
    {kind===1 && <g transform={`translate(${start} 39)`}>
      <path d="M-55 -8H55" stroke="#122f56" strokeWidth="9"/>
      {[-52,52].map(n=><path className="rk-rotor" key={n} d={`M${n-30} -15h60`} stroke="white" strokeWidth="6" strokeLinecap="round"/>)}
      <Bot/>
    </g>}
    <g transform={`translate(${x} ${y})`}>
      {kind===0 ? <>
        <g transform="translate(-6 -44)"><Bot/></g>
        <path d="M-44 -36H21L45 -22 40 -9H-45Z" fill="#ff7d28" stroke="#152e53" strokeWidth="5"/>
        <path d="M-14 -24H12" stroke="#fff1aa" strokeWidth="7"/>
        {[-27,25].map(n=><g key={n} transform={`translate(${n} -11) rotate(${(x-start)*4})`}><circle r="14" fill="#172444"/><circle r="8" fill="#53dcec"/><path d="M0 -8V8M-8 0H8" stroke="#1e4476" strokeWidth="3"/></g>)}
      </> : kind===1 ? <>
        {p>0 && <g transform={`scale(${Math.min(1,p*7)})`}>
          <path d="M0 -30L-49 -81H49Z" stroke="white" strokeWidth="3" fill="none"/>
          <path d="M-52 -78a52 49 0 0 1 104 0Q28 -89 0 -78Q-28 -89 -52 -78Z" fill="#ff5940" stroke="#8f2b49" strokeWidth="3"/>
          <path d="M-16 -83Q-13 -123 0 -127Q14 -123 16 -83L0 -78Z" fill="#fff6d1"/>
        </g>}
        <rect x="-24" y="-38" width="48" height="38" rx="7" fill="#ffbd35" stroke="#7a391f" strokeWidth="4"/>
        <path d="M-24 -26H24M0 -38V0" stroke="#bd552e" strokeWidth="5"/>
      </> : <g transform={`rotate(${(end-start-drift)*.27})`}>
        <path d="M-24 12Q-38 37 -47 47M24 12Q38 37 47 47" stroke="white" strokeWidth="6" opacity={p>0&&p<1?.8:0}/>
        <path d="M0 -55Q42 -27 28 29Q0 39 -28 29Q-42 -27 0 -55Z" fill="#ff7137" stroke="#fff" strokeWidth="6"/>
        <Bot/>
      </g>}
    </g>
  </svg>;
}

type Props={
  kind:number; age:number; es:boolean; round:number;
  change:(round:number)=>void; next:()=>void;
  won:string[]; earn:(id:string)=>void;
};
export function Rescue({kind,age,es,round,change,next,won,earn}:Props){
  const t=(s:string)=>local(s,es);
  const reader=useReader(es);
  const [setting,adjust]=useState(kind===2||kind===0&&round===0?0:1);
  const [time,animate]=useState<number|null>(null);
  const [ghost,trace]=useState<number>();
  const [tries,count]=useState(0);
  const [hint,reveal]=useState(false);
  const [icon,name,goal,control,action,choices,lesson,home]=rescue[kind];
  const path=trip(kind,round,setting);
  const delta=path.end-path.target;
  const ok=Math.abs(delta)<[46,32,17][age];
  const busy=time!==null&&time<1;
  const done=time===1;
  const drift=path.drift;
  const label=t(choices).split("|");
  const state=kind===0?t(["Middle flag~Bandera al centro","Far flag~Bandera lejana","Near flag~Bandera cercana"][round]):
    (kind===1?t("Wind~Viento"):t("Current~Corriente"))+" "+(drift===0?t("· Calm~· En calma"):drift>0?t("→ Right~→ Derecha"):t("← Left~← Izquierda"));
  const advice=t(kind===0?(delta<0?"Too short! Push harder.~¡Faltó impulso! Empuja más fuerte.":"Too far! Use a softer push.~¡Te pasaste! Empuja más suave."):
    kind===1?(delta<0?"Drop farther right.~Suelta más a la derecha.":"Drop farther left.~Suelta más a la izquierda."):
    delta<0?"Steer more to the right.~Apunta más a la derecha.":"Steer more to the left.~Apunta más a la izquierda.");
  const result=ok?t("★ Right on target!~★ ¡Diste en el blanco!"):advice;
  const key=kind+"-"+round;
  useEffect(()=>{
    if(!busy)return;
    const begin=performance.now();
    let frame=0;
    const tick=(now:number)=>{
      const p=Math.max(0,Math.min(1,(now-begin)/2100));
      animate(p);
      if(p<1)frame=requestAnimationFrame(tick);
    };
    frame=requestAnimationFrame(tick);
    return ()=>cancelAnimationFrame(frame);
  },[busy]);
  useEffect(()=>{if(done&&ok&&!won.includes(key))earn(key)},[done,ok,won,key,earn]);
  function set(n:number){
    if(busy)return;
    reader.stop();
    if(done)trace(path.end);
    animate(null);adjust(n);reveal(false);
  }
  function go(){
    reader.stop();reveal(false);
    if(done)trace(path.end);
    count(n=>n+1);
    animate(matchMedia("(prefers-reduced-motion: reduce)").matches?1:0);
  }
  const clue=t(["Look at the distance to the flag. A stronger push goes farther.~Mira qué tan lejos está la bandera. Más impulso te lleva más lejos.",
    "Watch the arrows. Start on the side the wind comes from.~Mira las flechas. Empieza del lado de donde viene el viento.",
    "The arrows show the river’s push. Point the other way to go straight.~Las flechas indican hacia dónde empuja el río. Apunta al otro lado para ir recto."][kind]);
  return <>
    <div className="rk-top">
      <strong>{icon} {t(name)}</strong>
      <div>{[0,1,2].map(n=><button key={n} disabled={busy} aria-pressed={round===n}
        aria-label={t("Round~Ronda")+" "+(n+1)} onClick={()=>change(n)}>{won.includes(kind+"-"+n)?"⭐":n+1}</button>)}</div>
    </div>
    <div className="kit-body">
      <div className="kit-stage">
        <Ride kind={kind} path={path} progress={time??0} ghost={ghost} ok={ok}/>
        {done&&ok&&<div className="kit-stars" aria-hidden="true">✨ ⭐ ✨</div>}
        <div className="rk-strip"><span>{state}</span><span>{t("Try~Intento")} {tries}</span></div>
      </div>
      <div>
        <div className="rk-goal">{t(goal)}</div>
        <div className="kit-dial">
          <strong>{t(control)}</strong>
          <div className="kit-row">{label.map((word,n)=><button key={n} disabled={busy} aria-pressed={setting===n} onClick={()=>set(n)}>
            {kind!==2&&<span aria-hidden="true" style={{width:(23+n*26)+"%"}}/>}{word}
          </button>)}</div>
          {age>0&&<input type="range" aria-label={t(control)} min={0} max={2} step={age===1?.2:.05} value={setting} disabled={busy} onChange={e=>set(+e.target.value)}/>}
        </div>
        <button className="kit-go" disabled={busy} onClick={go}>
          {busy?t("Here we go…~¡Allá vamos!"):done?"↻ "+t(action):"▶ "+t(action)}
        </button>
        <div role="status">{done&&<div className="rk-feedback">
          <strong>{result}</strong>
          {ok&&<button onClick={round===2?next:()=>change(round+1)}>{round===2?t("Next game →~Otro juego →"):t("Next round →~Otra ronda →")}</button>}
          {age>0&&<small>{t("Distance from star~Distancia a la estrella")} · {Math.round(Math.abs(delta))} px</small>}
        </div>}</div>
        {ghost!==undefined&&!busy&&<small>{t("ⓧ Your last landing~ⓧ Tu intento anterior")}</small>}
        <div className="rk-help">
          <button onClick={()=>reveal(!hint)} aria-expanded={hint}>💡 {t("Hint~Pista")}</button>
          {reader.canSpeak&&<Listen es={es} reader={reader} lines={[t(goal),state,t(control),...label,done?result:"",hint?clue:""].filter(Boolean)}/>}
        </div>
        {hint&&<p>{clue}</p>}
      </div>
    </div>
    {done&&<p>{t(lesson)}</p>}
    <details><summary>{t("Try it at home~Pruébalo en casa")}</summary><p>{t(home)}</p></details>
  </>;
}
