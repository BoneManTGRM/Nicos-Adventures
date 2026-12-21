import terrain from "./terrain.webp";
import fleet from "./fleet.webp";
import gallery from "./gallery.webp";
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
  return <svg width="640" height="320" viewBox={`2 ${512*kind+2} 1020 508`} preserveAspectRatio="none" overflow="hidden">
    <image href={terrain} width="1024" height="1536"/>
  </svg>;
});

const crops={
  rover:[8,15,618,448], drone:[628,115,626,313],
  boat:[142,482,345,770], chute:[642,477,575,748], case:[747,1039,349,186],
};
function Part({name,w,h,x,y}:{name:keyof typeof crops;w:number;h:number;x:number;y:number}){
  return <svg x={x} y={y} width={w} height={h} viewBox={crops[name].join(" ")} preserveAspectRatio="none" overflow="hidden">
    <image href={fleet} width="1254" height="1254"/>
  </svg>;
}

export function Badge({index}:{index:number}){
  const cell=index-3;
  return <svg className="rk-thumb" aria-hidden="true" viewBox="0 0 76 50" preserveAspectRatio="xMidYMid slice">
    {cell<0?<><svg width="76" height="50" viewBox={`190 ${index*512+4} 640 504`} preserveAspectRatio="xMidYMid slice" overflow="hidden">
      <image href={terrain} width="1024" height="1536"/>
    </svg>
      {index===0?<Part name="rover" w={63} h={45} x={6} y={4}/>:index===1?
        <Part name="chute" w={38} h={49} x={19} y={0}/>:<g transform="rotate(32 38 25)"><Part name="boat" w={22} h={49} x={27} y={1}/></g>}
    </>:<svg width="76" height="50" viewBox={`${(cell%5)*200+3} ${Math.floor(cell/5)*200+3} 194 194`} preserveAspectRatio="xMidYMid slice" overflow="hidden">
      <image href={gallery} width="1000" height="400"/>
    </svg>}
  </svg>;
}

function Marker({x,y,hit}:{x:number;y:number;hit:boolean}){
  const uid=useId();
  return <g transform={`translate(${x} ${y})`}>
    <defs><linearGradient id={uid}>
      <stop stopColor={hit?"#00945f":"#b31b3b"}/><stop offset=".42" stopColor={hit?"#40d887":"#ff5342"}/>
      <stop offset=".72" stopColor={hit?"#0f9157":"#cc193a"}/><stop offset="1" stopColor={hit?"#28d289":"#ff6241"}/>
    </linearGradient></defs>
    <ellipse rx="45" ry="14" fill="#112138" opacity=".44"/>
    <ellipse rx="44" ry="13" fill={hit?"#42ffd3":"#ffc924"} fillOpacity=".5" stroke="white" strokeWidth="2.5"/>
    <ellipse rx="34" ry="9" fill="none" stroke={hit?"#40ffd8":"#ffdc5d"} strokeWidth="4" strokeDasharray="12 4"/>
    <path d="M0 -7V-113" stroke="#212c38" strokeWidth="6"/><path d="M-1 -7V-113" stroke="#e4eaf3" strokeWidth="2"/>
    <circle cy="-114" r="4" fill="#ffda75"/>
    <path d="M2 -108C24 -117 43 -97 68 -107L63 -64C39 -54 27 -75 2 -65Z" fill={`url(#${uid})`} stroke="#ffffff" strokeWidth="1.4"/>
    <path d="M29 -103L34 -92 47 -90 37 -81 39 -70 28 -76 17 -71 20 -84 11 -93 24 -92Z" fill="#fff59e" stroke="#ffbc2a"/>
  </g>;
}

type Path = ReturnType<typeof trip>;
function Ride({kind,path,progress:p,ghost,ok}:{kind:number;path:Path;progress:number;ghost?:number;ok:boolean}){
  const {start,end,target,drift,compression}=path;
  const uid=useId();
  const f=kind===0?1-(1-p)**2:p;
  const x=start+(end-start)*f;
  const y=kind===2?266-124*p:kind===1?88+174*p:262;
  const ty=kind===2?142:262;
  const spring=17-11*compression*(1-Math.min(1,p*15));
  const heading=Math.atan2(end-start-drift,124)*180/Math.PI;
  const moving=p>0&&p<1;
  const lift=Math.min(1,p*4);
  const opened=Math.min(1,Math.max(0,(p-.14)*4));
  const wheelCenters=[-34.5,1.1,37.6];
  return <svg className="rk-scene" viewBox="0 0 640 320" aria-hidden="true">
    <Scenery kind={kind}/>
    <defs>
      <radialGradient id={uid+"shadow"}><stop stopColor="#091326" stopOpacity=".86"/><stop offset="1" stopColor="#071327" stopOpacity="0"/></radialGradient>
      <linearGradient id={uid+"steel"} x2="0" y2="1"><stop stopColor="#1d2f42"/><stop offset=".38" stopColor="#fbfdfb"/><stop offset=".64" stopColor="#738391"/><stop offset="1" stopColor="#202b34"/></linearGradient>
      {wheelCenters.map((cx,i)=><clipPath id={uid+"rim"+i} key={i}><circle cx={cx} cy="-19" r="15.7"/></clipPath>)}
    </defs>
    {kind!==0&&drift!==0&&[0,1,2,3,4].map(i=><g key={i} transform={`translate(${(i*140+drift*p+700)%700-30} ${kind===2?202:152}) scale(${Math.sign(drift)} 1)`}>
      <path d="M-21 0H14L4 -8M14 0L4 8" fill="none" stroke="#153555" strokeWidth="7" strokeLinecap="round" opacity=".45"/>
      <path d="M-21 0H14L4 -8M14 0L4 8" fill="none" stroke="white" strokeWidth="3.5" strokeLinecap="round"/>
    </g>)}
    {kind===2&&Array.from({length:30},(_,i)=><ellipse className="rk-glint" key={i} cx={(i*83+drift*p+650)%650} cy={141+(i*57)%175} rx={1+i%4} ry="1" fill="white" style={{animationDelay:-i*.43+"s"}}/>)}
    <Marker x={target} y={ty} hit={ok&&p===1}/>
    {ghost!==undefined&&<g transform={`translate(${ghost} ${ty+24})`}>
      <circle r="12" fill="#152e53" stroke="white" strokeWidth="2"/>
      <path d="M-5 -5L5 5M-5 5L5 -5" stroke="#ffa970" strokeWidth="4"/>
    </g>}
    {kind===0&&<>
      <rect x="0" y="226" width="6" height="36" fill={`url(#${uid}steel)`}/>
      <path d={`M5 244${Array.from({length:4},()=>`l${spring/8} -10 ${spring/8} 10`).join("")}`} fill="none" stroke="#dfebec" strokeWidth="2"/>
      <rect x={5+spring} y="227" width="5" height="29" rx="2" fill="#ffac21"/>
      <ellipse cx={x} cy={y} rx="71" ry="10" fill={`url(#${uid}shadow)`}/>
      <g transform={`translate(${x} ${y})`}>
        <Part name="rover" x={-60} y={-87} w={120} h={87}/>
        {moving&&wheelCenters.map((cx,i)=><g key={i} clipPath={`url(#${uid}rim${i})`}>
          <g transform={`rotate(${(x-start)*3.25} ${cx} -19)`}><Part name="rover" x={-60} y={-87} w={120} h={87}/></g>
        </g>)}
      </g>
    </>}
    {kind===1&&<>
      <ellipse cx={x} cy="264" rx={51-p*20} ry="7" opacity={.25+p*.65} fill={`url(#${uid}shadow)`}/>
      <g transform={`translate(${start-drift*lift*.7} ${36-lift*70})`}>
        <Part name="drone" x={-65} y={-32} w={130} h={65}/>
        {[-39,39].map(cx=><ellipse key={cx} className="rk-rotor" cx={cx} cy="-20" rx="27" ry="3" fill="#bcecff" opacity=".62"/>)}
      </g>
      <g transform={`translate(${x} ${y}) rotate(${-Math.sign(drift)*6*Math.sin(Math.PI*p)})`}>
        {opened<1&&<Part name="case" x={-24} y={-26} w={48} h={26}/>}
        {opened>0&&<g opacity={opened} transform={`scale(${.55+.45*opened} ${.38+.62*opened})`}><Part name="chute" x={-40} y={-104} w={80} h={104}/></g>}
      </g>
    </>}
    {kind===2&&<g transform={`translate(${x} ${y}) rotate(${heading})`}>
      {moving&&[-1,1].map(side=><g key={side} transform={`scale(${side} 1)`}>
        {[0,1,2,3,4].map(i=><path key={i} d={`M17 -21Q${23+i*3} 15 ${43+i*5} ${70+i*8}`} fill="none" stroke="white" strokeLinecap="round" strokeDasharray="7 4 2 5" strokeDashoffset={-p*160-i*11} strokeWidth={4-i*.6} opacity={.8-i*.13}/>)}
        <path d="M0 36L9 109" stroke="white" strokeWidth="9" strokeDasharray="1 5" strokeDashoffset={-p*144} opacity=".6"/>
      </g>)}
      <ellipse cy="6" cx="4" rx="29" ry="55" fill={`url(#${uid}shadow)`}/>
      <Part name="boat" x={-21} y={-47} w={42} h={94}/>
    </g>}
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
