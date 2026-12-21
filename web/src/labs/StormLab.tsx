import fogEn from "./nl-voice-milo-10.mp3";
import fogEs from "./nl-voice-milo-11.mp3";
import {Recording,trackFor} from "./Recording";
import { Listen, useReader } from "./WordTools";
import {useEffect,useRef,useState} from "react";
import storm from "../assets/sky/storm.webp";
import flood from "../assets/sky/flood.webp";
import {storms} from "./stormGuide";
import {stormFrame} from "./stormMotion";

import {acquireNarration} from "../nico/speechCoordinator";

function FogAudio({es}:{es:boolean}){
  const player=useRef<HTMLAudioElement>(null);
  const release=useRef<(()=>void)|null>(null);
  const [failed,setFailed]=useState(false);
  const title=es?"¿Dónde están los árboles?":"Where did the trees go?";
  useEffect(()=>{
    const audio=player.current!;
    const pause=()=>audio.pause();
    function onVisibility(){if(document.hidden)pause()}
    document.addEventListener("visibilitychange",onVisibility);
    return ()=>{document.removeEventListener("visibilitychange",onVisibility);pause();release.current?.()};
  },[]);
  return <div style={{minWidth:0,display:"grid",gap:6}}>
    <strong>{title}</strong>
    <audio ref={player} controls preload="none" aria-label={title} lang={es?"es-MX":"en-US"}
      style={{display:"block",width:"100%",minWidth:0}}
      src={es?fogEs:fogEn}
      onPlay={e=>{
        const audio=e.currentTarget;
        if(audio.paused)return;
        setFailed(false);
        release.current?.();
        release.current=acquireNarration(()=>audio.pause());
      }}
      onPause={()=>{release.current?.();release.current=null}}
      onError={()=>setFailed(true)}/>
    {failed&&<small role="status">{es?"No se pudo cargar el audio. Puedes leer el texto.":"Audio unavailable. You can read the transcript."}</small>}
    <details><summary style={{cursor:"pointer"}}>{es?"Leer la narración":"Read transcript"}</summary>
      <p>{es?"¿Ves los árboles que están allá al fondo? Mueve el puntito a la derecha. ¿Todavía los ves? Ahí siguen. Las gotitas de agua que hay en el aire dispersan la luz. Por eso nos cuesta trabajo ver cuando hay neblina. Ahora regresa el puntito a la izquierda. ¿Ya viste? Ahí están los árboles.":"See those trees way back there? Move the little dot to the right. Can you still see the trees? They’re still there. Tiny drops of water in the air scatter the light. That’s why it’s hard to see through fog. Now move the dot back to the left. There they are."}</p>
    </details>
  </div>
}

export function StormLab({es,startFog=false}:{es:boolean;startFog?:boolean}){
  const l=+es,tr=(en:string,mx:string)=>es?mx:en;
  const [mode,select]=useState(startFog?7:0),item=storms[mode];
  const [values,setValues]=useState<number[]>(()=>item.ranges.map(r=>r[2]));
  const [a,b]=values;
  const [play,toggle]=useState(()=>!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [slow,setSlow]=useState(false),[answer,pick]=useState<boolean|null>(null);
  const [earned,award]=useState<number[]>([]),[missions,complete]=useState<number[]>([]);
  const reader=useReader(es);
  const canvas=useRef<HTMLCanvasElement>(null),time=useRef(0);
  const [snapshot,pin]=useState<number[]|null>(null);
  function change(i:number){
    reader.stop();select(i);setValues(storms[i].ranges.map(r=>r[2]));time.current=0;pick(null);pin(null);
  }
  useEffect(()=>{
    const screen=canvas.current!,ctx=screen.getContext("2d")!;
    const art=new Image();
    let id=0,last=0,visible=true,ready=false;
    function paint(){stormFrame(ctx,art,mode,a,b,time.current)}
    function tick(ms:number){
      if(!last)last=ms;
      if(ms-last>=33){time.current+=Math.min(100,ms-last)*(slow ? .00032:.001);last=ms;paint()}
      id=requestAnimationFrame(tick);
    }
    function sync(){
      cancelAnimationFrame(id);last=0;
      if(ready&&visible&&!document.hidden){paint();if(play)id=requestAnimationFrame(tick)}
    }
    const observer=typeof IntersectionObserver==="undefined"?null:new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()});
    observer?.observe(screen);
    art.onload=()=>{ready=true;sync()};art.src=mode<4?storm:flood;
    document.addEventListener("visibilitychange",sync);
    return ()=>{art.onload=null;observer?.disconnect();cancelAnimationFrame(id);document.removeEventListener("visibilitychange",sync)};
  },[mode,a,b,play,slow]);
  const category=(v:number)=>1+[154,178,209,252].filter(n=>v>=n).length;
  function read(x:number,y:number){
    if(mode===1)return tr("Category ","Categoría ")+category(x);
    if(mode===4)return tr("Water retained · ","Agua retenida · ")+Math.max(0,x-y)+" mm";
    if(mode===6)return tr("Water level · ","Nivel del agua · ")+((x+y)/100).toFixed(2)+" m";
    return x+" "+item.units[0]+" · "+y+" "+item.units[1];
  }
  const goals=[
    tr("Make a narrow funnel under 30% with wind over 200 km/h.","Crea un embudo de menos del 30% con viento superior a 200 km/h."),
    tr("Find the lowest Category 3 speed.","Encuentra la velocidad mínima de categoría 3."),
    tr("Set a 40 km/h wind with gusts above 75%.","Ajusta el viento a 40 km/h con ráfagas de más del 75%."),
    tr("Make heavy rain above 80% fall straight down.","Haz que la lluvia de más del 80% caiga verticalmente."),
    tr("Keep 80 mm of rain but drain all the water.","Mantén 80 mm de lluvia y drena toda el agua."),
    tr("Blow snow above 90% with wind over 70 km/h.","Usa más del 90% de nieve con viento superior a 70 km/h."),
    tr("Reach 4 m with exactly 1 m of tide.","Llega a 4 m con exactamente 1 m de marea."),
    tr("Clear the fog without changing the breeze.","Despeja la niebla con la brisa inicial de 8 km/h.")
  ];
  const hit=[b<30&&a>200,a===178,a===40&&b>75,a>80&&b===0,a===80&&b>=a,b>90&&a>70,a===300&&b===100,a===0&&b===8][mode];
  useEffect(()=>{if(hit)complete(old=>old.includes(mode)?old:[...old,mode])},[hit,mode]);
  return <div className="weather-lab">
    <div className="weather-modes">{storms.map((s,i)=><button type="button" data-storm={i} key={i} aria-pressed={mode===i} onClick={()=>change(i)}>
      {s.name[l]}{earned.includes(i)&&missions.includes(i)?" ✓":""}</button>)}</div>
    <div className="sky-layout">
      <div className="sky-window">
        <canvas width="768" height="512" ref={canvas} aria-label={item.name[l]+" · "+read(a,b)}/>
        <div className="weather-read">{item.name[l]} · {read(a,b)}</div>
        <div className="sky-actions">
          <button type="button" onClick={()=>toggle(!play)}>{play?tr("Pause","Pausa"):tr("Play","Iniciar")}</button>
          <button type="button" aria-pressed={slow} onClick={()=>setSlow(!slow)}>{tr("Slow","Lento")}</button>
          <button type="button" onClick={()=>change(mode)}>{tr("Reset","Reiniciar")}</button>
        </div>
        <div className="weather-controls">{mode===7?<FogAudio key={String(es)} es={es}/>:<Recording id={"storm"+mode} es={es}/>}{item.controls.map((labels,i)=><label key={i}>{labels[l]} <output>{values[i]} {item.units[i]}</output>
          <input type="range" min={item.ranges[i][0]} max={item.ranges[i][1]} value={values[i]} onChange={e=>setValues(values.map((v,j)=>i===j?+e.target.value:v))}/>
        </label>)}
        <button type="button" onClick={()=>pin(snapshot?null:[a,b])}>{snapshot?tr("Clear comparison","Borrar comparación"):tr("Save reading to compare","Guardar para comparar")}</button>
        {snapshot&&<p>{tr("Before","Antes")} · {read(snapshot[0],snapshot[1])} → {read(a,b)}</p>}
        <p>{item.science[l]}</p>
        {reader.canSpeak&&<Listen es={es} reader={reader} lines={mode===7||trackFor("storm"+mode,es)?[item.risk[l],item.act[l]]:[item.name[l]+".",item.science[l],item.risk[l],item.act[l]]}/>}
        <small>{tr("Animated illustration. The scenery stays fixed. No live weather or forecasts.","Ilustración animada con fondo fijo. Sin datos en vivo ni pronósticos.")}</small>
        </div>
      </div>
      <div className="weather-safety">
        <div className="weather-mission" role="status"><b>{tr("Mission","Misión")} · {missions.length}/8</b>
          <p>{missions.includes(mode)?"✓ ":""}{goals[mode]}</p>
          {mode===1&&<small>1 · 119–153 / 2 · 154–177 / 3 · 178–208 / 4 · 209–251 / 5 · ≥252 km/h</small>}
        </div>
        <h3>{tr("Why it’s dangerous","Por qué es peligroso")}</h3><p>{item.risk[l]}</p>
        <h3>{tr("What to do","Qué hacer")}</h3><p>{item.act[l]}</p>
        <p>{tr("Tell a trusted adult and follow local alerts. For an emergency in Mexico, call 911.","Avisa a un adulto de confianza y sigue las alertas de Protección Civil. En México, llama al 911 en una emergencia.")}</p>
        <a href={"https://www.weather.gov/safety/"+item.source} target="_blank" rel="noopener noreferrer">{tr("Weather safety guide","Guía de seguridad en inglés")} ↗</a>
        <strong>{tr("Safety practice","Práctica de seguridad")} · {earned.length}/8</strong>
        <p>{item.quiz[l]}</p>
        {(mode%3===0||mode===5?[false,true]:[true,false]).map(ok=><button type="button" key={String(ok)} disabled={answer===true} aria-pressed={answer===ok} onClick={()=>{
          pick(ok);if(ok)award(prev=>prev.includes(mode)?prev:[...prev,mode]);
        }}>{(ok?item.yes:item.no)[l]}</button>)}
        {answer!==null&&<p role="status">{answer?tr("Correct! ","¡Correcto! "):tr("Try again. ","Inténtalo de nuevo. ")}{answer?item.risk[l]:item.act[l]}</p>}
        {answer&&<button type="button" className="sky-primary" onClick={()=>{change((mode+1)%storms.length);canvas.current?.scrollIntoView({block:"center"})}}>{tr("Next scene →","Otra escena →")}</button>}
      </div>
    </div>
  </div>
}
