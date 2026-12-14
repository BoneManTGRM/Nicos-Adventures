import { memo, useEffect, useRef, useState } from "react";
import { objects, Projectile, WorldPortrait } from "./GravityArt";
import Terrain from "./GravityTerrain";
import { isGiant, position, trajectory, worlds } from "./gravityModel";
import "./gravity.css";

const groups = [
  {en:"Planets",es:"Planetas",ids:[3,4,0,2,5,6,7,8]},
  {en:"Moons",es:"Lunas",ids:[1,10,11,13,12]},
  {en:"Dwarf planet",es:"Planeta enano",ids:[9]},
];

const Landscape = memo(function Landscape({world}:{world:number}) {
  return <>
    <Terrain name={worlds[world].en} />
    <path fill="#182b4e" d="M0 256h216v20H0Z"/>
    <path stroke="#6cf2ea" strokeWidth="4" d="M0 258h216"/>
    <path d="M0 276 12 264m8 12 12-12m8 12 12-12m8 12 12-12m8 12 12-12m8 12 12-12m8 12 12-12m8 12 12-12m8 12 12-12m8 12 12-12m8 12 12-12"
      stroke="#6683b3" strokeWidth="7"/>
    <rect x="-8" y="36" width="30" height="220" fill="#152643" opacity=".82" rx="8"/>
    {Array.from({length:11},(_,i)=><path key={i} stroke="#fffaf0" strokeWidth={i%5?2:3} d={`M0 ${256-i*20}h${i%5?9:16}`}/>)}
  </>;
});

type Path = ReturnType<typeof trajectory>;

function Scene({world,kind,time,path,scale}:{world:number;kind:number;time:number;path:Path;scale:number}) {
  const {altitude,sinceHit} = position(path,time,kind<2);
  const high = 256-path.peak*scale;
  const y = 256-altitude*scale;
  const peakReached = !path.jump || time >= path.hit/2;
  return <svg className="ng-stage" viewBox="0 0 216 276" aria-hidden="true">
    <Landscape world={world}/>
    {peakReached && <>
      <path stroke="#162642" opacity=".58" strokeWidth="5" strokeDasharray="6 6" d={`M22 ${high}h90`}/>
      <path stroke="#fff" strokeWidth="3" strokeDasharray="6 6" d={`M22 ${high}h90`}/>
      <path fill="#ffbe37" stroke="#172643" strokeWidth="2" d={`M7 ${high-7}h13l8 7-8 7H7Z`}/>
    </>}
    {time>0 && time<path.hit && [1,2,3,4,5].map(n=>
      <circle key={n} cx="110" cy={236-position(path,Math.max(0,time-n*path.hit*.035),false).altitude*scale}
        r={13-n*1.6} opacity={.85-n*.115} fill="#fff"/>)}
    <ellipse cx="110" cy="254" rx={20+(256-y)/16} ry="5" fill="#0c2046" opacity={.63/(1+(256-y)/70)}/>
    {sinceHit<.26 && <path d="m-26 0-14-1m17-11-11-7m60 18 14-1m-17-10 11-7"
      transform={`translate(110 249) scale(${1+sinceHit*2})`} stroke="#fff" strokeWidth="4"
      strokeLinecap="round" opacity={1-sinceHit/.26}/>}
    <g transform={`translate(110 ${y-(kind===2?22:20)})`}><Projectile kind={kind}/></g>
  </svg>;
}

function WorldPicker({side,current,es,choose,close}:{
  side:number;current:number;es:boolean;choose:(world:number)=>void;close:()=>void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const lang = es?"es":"en";
  useEffect(()=>{
    const el=dialog.current!;
    el.showModal();
    return ()=>el.close();
  },[]);
  const title = es ? (side?"Mundo derecho":"Mundo izquierdo") : (side?"Right world":"Left world");
  return <dialog ref={dialog} className="ng-dialog" aria-label={title} onCancel={close}
    onClick={event=>{if(event.target===event.currentTarget)close();}}>
    <div>
      <div className="ng-dialog-head">
        <strong>{title}</strong>
        <button type="button" onClick={close} aria-label={es?"Cerrar":"Close"}>×</button>
      </div>
      {groups.map(group=><div key={group.en} className="ng-family">
        <b>{group[lang]}</b>
        <div>{group.ids.map(i=>{
          const w=worlds[i];
          return <button type="button" key={i} data-world={w.en} aria-pressed={i===current}
            onClick={()=>choose(i)}>
            <WorldPortrait name={w.en} colors={w.colors}/>
            <strong>{w[lang]}</strong>
            <small>{w.g.toFixed(2)} m/s²</small>
          </button>;
        })}</div>
      </div>)}
    </div>
  </dialog>;
}

function Glyph({name}:{name:"down"|"up"|"pause"|"play"|"reset"|"next"}) {
  return <svg viewBox="0 0 24 24" width="22" height="22" strokeWidth="2.7" aria-hidden="true"
    stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" fill="none">
    <path d={{
      down:"M12 3v14m-6-6 6 6 6-6M4 21h16",up:"M12 17V3m-6 6 6-6 6 6M4 21h16",
      pause:"M8 5v14M16 5v14",play:"M6 4v16l13-8Z",
      reset:"M3 4v6h6m-6 0a9 9 0 1 1 2 8",next:"m6 9 6 6 6-6",
    }[name]}/>
  </svg>;
}

export default function Gravity({es}:{es:boolean}) {
  const t=(en:string,mx:string)=>es?mx:en;
  const lang=es?"es":"en";
  const [pair,setPair]=useState([0,1]);
  const [picker,setPicker]=useState<number|null>(null);
  const [jump,setJump]=useState(false);
  const [height,setHeight]=useState(7);
  const [speed,setSpeed]=useState(3);
  const [kind,setKind]=useState(0);
  const [rate,setRate]=useState(1);
  const [cursor,setTime]=useState<number|null>(null);
  const time=cursor??0;
  // A new run also restarts the clock if Replay is tapped mid-bounce.
  const [running,setRunning]=useState(0);
  const amount=jump?speed:height;
  const paths=pair.map(i=>trajectory(jump,amount,worlds[i].g));
  const maxTime=Math.max(paths[0].hit,paths[1].hit);
  const duration=(!jump&&kind<2)?4*maxTime:maxTime+.3;
  const scale=200/(jump?Math.max(paths[0].peak,paths[1].peak):Math.max(10,height));
  const landed=time>=maxTime;
  const leader=paths[0].hit<paths[1].hit?0:1;
  const focus=pair[jump?1-leader:leader];
  const place=(es&&focus<2?"la ":!es&&focus===1?"the ":"")+worlds[focus][lang];
  const result=pair[0]===pair[1]
    ? t("A tie! Same gravity.","¡Empate! Misma gravedad.")
    : jump?t(`Higher on ${place}!`,`¡Más alto en ${place}!`)
      : t(`First to land on ${place}!`,`¡Primero en ${place}!`);
  const reset=()=>{setRunning(0);setTime(null);};
  const toggle=()=>{
    if(running&&!landed){setRunning(0);return;}
    if(window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTime(duration);setRunning(0);return;
    }
    if(landed)setTime(0);
    setRunning(run=>run+1);
  };
  useEffect(()=>{
    if(!running)return;
    let frame=0;
    let last=performance.now();
    let elapsed=time;
    const tick=(now:number)=>{
      elapsed=Math.min(duration,elapsed+Math.max(0,now-last)*rate/1000);
      last=now;
      setTime(elapsed);
      if(elapsed<duration)frame=requestAnimationFrame(tick);
      else setRunning(0);
    };
    const hide=()=>{if(document.hidden)setRunning(0);};
    frame=requestAnimationFrame(tick);
    document.addEventListener("visibilitychange",hide);
    return ()=>{cancelAnimationFrame(frame);document.removeEventListener("visibilitychange",hide);};
    // Start from the last frame when resuming or changing playback speed.
  },[running,rate,duration]);
  const label=landed?t("Replay","Repetir"):running?t("Pause","Pausa"):time?t("Resume","Seguir"):
    jump?t("Jump!","¡Saltar!"):t("Drop both","Soltar los dos");
  return <div className="nl-gravity">
    <div className="nl-gravity-layout">
      <div className="ng-view">
        <div className="nl-gravity-scenes">
          {pair.map((index,side)=>{
            const world=worlds[index],path=paths[side];
            return <div className="nl-gravity-window" key={side}>
              <div className="nl-gravity-choice">
                <button type="button" aria-haspopup="dialog" onClick={()=>{setRunning(0);setPicker(side);}}
                  aria-label={(side?t("Right world","Mundo derecho"):t("Left world","Mundo izquierdo"))+" · "+world[lang]}>
                  <WorldPortrait name={world.en} colors={world.colors}/>
                  <span>{world[lang]}</span>
                  <Glyph name="next"/>
                </button>
              </div>
              <Scene world={index} kind={kind} time={time} scale={scale} path={path}/>
              <div className="nl-gravity-clock" data-landed={time>=path.hit}>
                <strong>{Math.min(path.hit,time).toFixed(2)} s</strong>
                <small>{jump&&time>=path.hit/2
                  ? t("Peak ","Altura ")+path.peak.toFixed(2)+" m"
                  : world.g.toFixed(2)+" m/s²"}</small>
              </div>
            </div>;
          })}
        </div>
        <div role="status">
          {landed?result:time?t("Watch the clocks!","¡Mira los relojes!"):
            jump?t("Which jump goes higher?","¿Dónde se salta más alto?"):t("Which will land first?","¿Cuál caerá primero?")}
          {landed&&<span className="nl-gravity-summary">{pair.map((i,s)=>
            worlds[i][lang]+" "+paths[s].hit.toFixed(2)+" s"+(jump?" · "+paths[s].peak.toFixed(2)+" m":"")).join(", ")}</span>}
        </div>
        <div className="nl-gravity-actions">
          <button type="button" className="nl-gravity-drop" onClick={toggle}>
            <Glyph name={landed?"reset":running?"pause":time?"play":jump?"up":"down"}/>{label}
          </button>
          <button type="button" className="nl-gravity-reset" onClick={reset} aria-label={t("Reset","Reiniciar")}><Glyph name="reset"/></button>
        </div>
        {cursor!==null&&<label className="ng-slider ng-timeline">
          <span>{t("Time","Tiempo")}</span>
          <input type="range" min="0" max={maxTime} step="any" value={Math.min(time,maxTime)}
            aria-valuetext={Math.min(time,maxTime).toFixed(2)+" s"}
            onChange={e=>{setRunning(0);setTime(e.currentTarget.valueAsNumber);}}/>
        </label>}
      </div>

      <div className="nl-gravity-controls">
        <div className="ng-tabs">
          {[false,true].map(mode=><button type="button" key={String(mode)} data-mode={mode?"jump":"drop"} aria-pressed={mode===jump}
            onClick={()=>{reset();setJump(mode);}}>
            <Glyph name={mode?"up":"down"}/>{mode?t("Jump","Salto"):t("Drop","Caída")}
          </button>)}
        </div>
        <label className="ng-slider ng-height">
          <span>{jump?t("Lift-off","Impulso"):t("Height","Altura")}</span>
          <input type="range" min={jump?2:1} max={jump?5:30} step={jump ? .5 : 1} value={amount}
            aria-valuetext={amount+(jump?" m/s":" m")} onChange={event=>{
              reset();(jump?setSpeed:setHeight)(event.currentTarget.valueAsNumber);
            }}/>
          <strong>{amount}{jump?" m/s":" m"}</strong>
        </label>
        <div className="ng-objects">
          {objects.map((obj,i)=><button type="button" key={i} aria-pressed={kind===i} onClick={()=>{reset();setKind(i);}}>
            <svg viewBox="-34 -25 68 50" aria-hidden="true"><Projectile kind={i}/></svg>{obj[es?1:0]}
          </button>)}
        </div>
        <div className="ng-rates" role="group" aria-label={t("Playback speed","Velocidad de reproducción")}>
          <span>{t("Speed","Velocidad")}</span>
          {[.25,1,3].map(r=><button type="button" key={r} onClick={()=>setRate(r)} aria-pressed={rate===r}>{r===.25?"¼":r}×</button>)}
        </div>
        <div className="ng-note">
          <strong>{t("Tap a world to visit 14 places.","Toca un mundo para visitar 14 lugares.")}</strong>
          <p>{t("No air in this test. ","En esta prueba no hay aire. ")}{jump?t("Same push-off speed. Less gravity means a higher jump.",
            "Misma velocidad de salida. Con menos gravedad, saltas más alto."):
            kind===2?t("A feather falls as fast as a ball!","¡Una pluma cae tan rápido como una pelota!"):
            t("Try a feather next. Will the times change?","Ahora prueba con una pluma. ¿Cambiarán los tiempos?")}</p>
          {pair.some(isGiant)&&<p>{t("The giant planets have no solid surface to land on. We use an imaginary platform at cloud level.",
            "Los planetas gigantes no tienen un suelo sólido. Usamos una plataforma imaginaria al nivel de las nubes.")}</p>}
        </div>
        <details>
          <summary>{t("How does it work?","¿Cómo funciona?")}</summary>
          <p>{t("Gravity pulls things down. A larger number in m/s² means a stronger pull. Each clock stops at the first landing. Both pictures use the same height scale.",
            "La gravedad atrae las cosas hacia abajo. Un número mayor en m/s² significa más fuerza de atracción. Cada reloj se detiene al primer contacto con el piso. Usamos la misma escala de altura en ambos dibujos.")}</p>
          <p>{t("We use approximate gravity and ignore air resistance. The balls bounce on identical springy floors. The pictures are imaginary and the objects are enlarged.",
            "Usamos valores aproximados de gravedad y omitimos la resistencia del aire. Las pelotas rebotan en pisos elásticos iguales. Los dibujos son imaginarios y los objetos se ven más grandes.")}</p>
        </details>
      </div>
    </div>
    {picker!==null&&<WorldPicker side={picker} current={pair[picker]} es={es} close={()=>setPicker(null)}
      choose={value=>{reset();setPair(pair.map((v,i)=>i===picker?value:v));setPicker(null);}}/>}
  </div>;
}
