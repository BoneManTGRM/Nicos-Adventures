import {useEffect, useLayoutEffect, useMemo, useRef, useState} from "react";
import {createBlackHoleRenderer} from "./blackHoleRenderer";
import {drawClocks, drawRadius, drawTrail, starChart} from "./blackHoleMaps";
import {clockRatio, horizonKm, lightPath, lightPresets, starPath, starPresets} from "./blackHolePhysics";
import {narration} from "./blackHoleNarration";
import {lessonTitle} from "../school/course";
import {useLabProgress} from "./useLabProgress";
import {ExplorerCard} from "./BlackHoleCard";
import "./blackHole.css";

const icons={
  size:"M2 12h20M2 12l4-4m-4 4 4 4m16-4-4-4m4 4-4 4M6 5a9 9 0 0 1 12 0M6 19a9 9 0 0 0 12 0",
  orbit:"M20 10a9 9 0 1 1-6-6m-4 8a2 2 0 1 0 4 0 2 2 0 1 0-4 0m6-7a3 3 0 1 0 6 0 3 3 0 1 0-6 0",
  light:"M2 6h4q9 0 15 14m-6-3 6 3 1-6M8 15a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  glow:"M5 10a7.2 7.2 0 0 1 14 0M6 16a7 7 0 0 0 13-3M4 13C-9 27 35 6 19 8M2 16l19-7",
  time:"M21 12A9 9 0 1 1 3 12a9 9 0 1 1 18 0M12 6v6l4 2",
  play:"M6 3v18l14-9Z",pause:"M8 4v16M16 4v16",reset:"M3 4v6h6M3 10a9 9 0 1 1 2 8",
  listen:"M3 9v6h4l5 5V4L7 9ZM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14",
  save:"M3 10V6h4l2-3h6l2 3h4v14H3V10m13 3a4 4 0 1 1-8 0 4 4 0 1 1 8 0",
  check:"M4 12l5 5L20 6",next:"M4 12h16m-6-6 6 6-6 6",
};
function Icon({name}:{name:keyof typeof icons}){
  return <svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" fill={name==="play"?"currentColor":"none"}
    stroke="currentColor" strokeWidth={name==="pause"?4:2.1} strokeLinecap="round" strokeLinejoin="round"><path d={icons[name]}/></svg>;
}

const topics=[
  ["size","Size","Tamaño"],["orbit","Orbit","Órbita"],["light","Light","Luz"],
  ["glow","Gas","Gas"],["time","Time","Tiempo"]
] as const;
type Mode=typeof topics[number][0];
type Translate=(en:string,mx:string)=>string;
type Phase="ready"|"running"|"paused"|"done";

function controlsFor(t:Translate){
  return {
    size:{label:t("Mass","Masa"),min:3,max:30,step:1,initial:15,
      options:[[5,t("5 Suns","5 soles")],[10,t("10 Suns","10 soles")],[20,t("20 Suns","20 soles")]]},
    orbit:{label:t("Launch speed","Velocidad"),min:0,max:100,step:1,initial:starPresets.orbit,
      options:[[starPresets.slow,t("Slow","Lenta")],[starPresets.orbit,t("Orbit","Órbita")],[starPresets.fast,t("Fast","Rápida")]]},
    light:{label:t("Aim above center","Altura del rayo"),min:0,max:7,step:.1,initial:lightPresets.bend,
      options:[[0,t("Center","Centro")],[2.6,t("Loop","Vuelta")],[lightPresets.bend,t("Bend","Curva")],[lightPresets.far,t("Far","Lejos")]]},
    glow:{label:t("Viewing angle","Ángulo de vista"),min:0,max:85,step:1,initial:81,
      options:[[0,t("Top","Arriba")],[48,t("Tilt","Inclinar")],[85,t("Side","De lado")]]},
    time:{label:t("From the center","Desde el centro"),min:1.1,max:10,step:.1,initial:1.1,
      options:[[1.1,t("Closest","Más cerca")],[3,t("Middle","En medio")],[10,t("Farthest","Más lejos")]]},
  } as const;
}

function Listen({lesson,es}:{lesson:number;es:boolean}){
  const [speaking,setSpeaking]=useState(false),[failed,setFailed]=useState(false);
  const player=useRef<HTMLAudioElement>(null),sound=narration[lesson-1];
  useEffect(()=>{
    const node=player.current!;
    function stop(){if(document.hidden)node.pause()}
    document.addEventListener("visibilitychange",stop);
    return ()=>{node.pause();document.removeEventListener("visibilitychange",stop)};
  },[]);
  return <section className="bh-learn">
    <div>
      <h3>{es?"¿Cómo funciona?":"How does it work?"}</h3>
      <audio ref={player} src={sound.audio[+es]} preload="none" onPlay={()=>setSpeaking(true)} onError={()=>setFailed(true)}
        onPause={()=>setSpeaking(false)} onEnded={()=>setSpeaking(false)}/>
      <button type="button" data-bh-listen aria-pressed={speaking} onClick={()=>{
        const audio=player.current!;
        if(!audio.paused){audio.pause();return;}
        if(failed){audio.load();setFailed(false)}
        void audio.play().catch(()=>{if(audio===player.current){setFailed(true);setSpeaking(false)}});
      }}><Icon name={speaking?"pause":"listen"}/>{speaking?(es?"Pausa":"Pause"):(es?"Escuchar":"Listen")}</button>
    </div>
    <p>{sound.text[+es]}</p>
    {failed&&<small role="status">{es?"No se pudo reproducir el audio. Toca para reintentar.":"Audio unavailable. Tap Listen to retry."}</small>}
  </section>;
}

function Activity({mode,lesson,es,t}:{mode:Mode;lesson:number;es:boolean;t:Translate}){
  const settings=controlsFor(t)[mode];
  const [value,setValue]=useState<number>(settings.initial);
  const [disk,setDisk]=useState(true),[ruler,setRuler]=useState(false);
  const [phase,setPhase]=useState<Phase>("ready");
  const [spinning,setSpinning]=useState(()=>!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [saveError,setSaveError]=useState(false);
  const canvas=useRef<HTMLCanvasElement>(null);
  const elapsed=useRef(0);
  const [grid,setGrid]=useState(true);
  const [pinned,setPinned]=useState<number|null>(null);
  const [slow,setSlow]=useState(false);
  const [guess,setGuess]=useState<ReturnType<typeof lightPath>["outcome"]|null>(null);
  const [won,setWon]=useState<number[]>([]);
  const [challenge,setChallenge]=useState(false);
  const [cursor,setCursor]=useState(0);
  const ghost=useMemo(()=>pinned===null?undefined:mode==="orbit"?starPath(pinned):lightPath(pinned),[pinned,mode]);
  const trials=mode==="orbit"?[32,50,82,45,46,64,65]:[1.2,6.5,2.5,2.6,4.2,2.4,2.7];
  const telescope=(mode==="size"&&!ruler)||mode==="glow";
  const moving=telescope?(mode==="size"||disk)&&spinning:phase==="running";
  const duration=mode==="time"?10:mode==="orbit"?3.8:2.7;
  const renderer=useRef<ReturnType<typeof createBlackHoleRenderer>|null>(null);
  const sky=useRef<HTMLCanvasElement|null>(null);
  const path=useMemo(()=>mode==="orbit"?starPath(value):mode==="light"?lightPath(value):null,[mode,value]);
  const running=phase==="running",finished=phase==="done";
  const radius=horizonKm(value);
  const nearReading=mode==="time"?(clockRatio(value)*10).toFixed(1):"";
  const speed=path&&"fractionC" in path?Math.round(Number(path.fractionC)*100):0;
  const measured=mode==="size"?value+t(" Suns"," soles"):mode==="glow"?value+"°":
    mode==="orbit"?speed+t("% of light speed","% de la luz"):value.toFixed(1)+" R";
  function change(n:number){
    setGuess(null);setCursor(0);setValue(n);
    if(!telescope){elapsed.current=0;setPhase("ready")}
  }
  useLayoutEffect(()=>{
    const screen=canvas.current!;
    if(telescope&&!renderer.current)renderer.current=createBlackHoleRenderer(screen);
    if(!telescope&&!sky.current)sky.current=starChart(!!path);
    let handle=0,prior=0;
    let visible=true;
    const ctx=screen.getContext("2d")!;
    function paint(){
      if(telescope){
        renderer.current!.draw({time:elapsed.current,radius:mode==="size"?value*6.8:109,tilt:mode==="glow"?value:81,disk});
      }else{
        ctx.save();
        ctx.drawImage(sky.current!,0,0);
        if(mode==="size")drawRadius(ctx,value,es);
        else if(path)drawTrail(ctx,path,mode==="light",Math.min(1,elapsed.current/duration),!challenge||phase==="done",challenge?undefined:ghost,grid);
        else drawClocks(ctx,value,elapsed.current,es);
        ctx.restore();
      }
    }
    function tick(ms:number){
      if(!prior)prior=ms;
      if(ms-prior>=(telescope?40:22)){
        elapsed.current+=Math.min(ms-prior,200)/1000*(slow ? .35 : 1);
        prior=ms;
        if(!telescope&&elapsed.current>=duration){
          elapsed.current=duration;paint();setCursor(100);
          if(challenge&&guess===path?.outcome)setWon(prev=>prev.includes(value)?prev:[...prev,value]);
          setPhase("done");return;
        }
        paint();
      }
      handle=requestAnimationFrame(tick);
    }
    function resume(){
      cancelAnimationFrame(handle);prior=0;
      if(moving&&visible&&!document.hidden)handle=requestAnimationFrame(tick);
    }
    paint();
    const observer=typeof IntersectionObserver!=="undefined"?new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;resume();
    }):null;
    observer?.observe(screen);
    document.addEventListener("visibilitychange",resume);
    resume();
    return ()=>{cancelAnimationFrame(handle);observer?.disconnect();document.removeEventListener("visibilitychange",resume);};
  },[mode,value,phase,moving,telescope,disk,path,es,duration,grid,ghost,slow,challenge,guess,cursor]);
  useEffect(()=>()=>{renderer.current?.dispose();renderer.current=null},[]);

  const runText=running?t("Pause","Pausa"):phase==="paused"?t("Resume","Continuar"):finished?t("Replay","Repetir"):
    mode==="orbit"?t("Launch star","Lanzar estrella"):mode==="light"?t("Send light","Enviar luz"):t("Start clocks","Iniciar relojes");
  const finding=mode==="size"?t("Horizon radius","Radio del horizonte")+" ≈ "+radius.toFixed(1)+" km":
    mode==="glow"?disk?value<18?t("Looking down on hot gas","Gas caliente visto desde arriba"):
        value>70?t("Bent light reveals the far side","La luz nos muestra el otro lado"):t("One disk, seen at a tilt","Un disco visto en ángulo"):
        t("The gas is gone. The shadow stays.","Sin gas, la sombra sigue ahí."):
    mode==="time"?(finished?t("Far 10 s  ·  Near ","Lejos 10 s  ·  Cerca ")+nearReading+" s":
        t("Which clock reaches 10 first?","¿Cuál reloj llega a 10 primero?")):
    !finished?(mode==="orbit"?t("Will it fall in, orbit or escape?","¿Caerá, girará o escapará?"):t("Will the light get away?","¿Escapará la luz?")):
    path?.outcome==="captured"?t("It crossed the event horizon!","¡Cruzó el horizonte de sucesos!"):
    path?.outcome==="orbit"?(value>52?t("Bound orbit · continues off screen","Sigue en órbita fuera de la vista"):t("In orbit around the black hole!","¡En órbita alrededor del agujero negro!")):
    mode==="light"&&value===2.6?t("A full loop and the light escaped!","¡La luz dio una vuelta y escapó!"):
    mode==="light"?t("The light bent and escaped!","¡La luz se curvó y escapó!"):t("Fast enough to escape!","¡Escapó por su velocidad!");
  const help={
    size:ruler?t("The line runs from the center to the horizon. Try 5 Suns, then 10.","La línea va del centro al horizonte. Prueba con 5 soles y luego con 10."):
      t("The shadow looks bigger than the horizon. Tap Measure to see the difference.","La sombra se ve más grande que el horizonte. Toca Medir para comparar."),
    orbit:t("Start in the same spot. Try Slow, Orbit and Fast. The dotted line previews each path.","Empieza en el mismo lugar. Prueba Lenta, Órbita y Rápida. Los puntos marcan el camino."),
    light:t("Tap the map to aim. Try Loop to send light all the way around! R is the horizon radius.","Toca el mapa para apuntar. ¡Prueba Vuelta para que la luz dé una vuelta completa! R es el radio del horizonte."),
    glow:t("Look from above, then from the side. Can you see the same disk above and below the shadow?","Mira desde arriba y luego de lado. ¿Ves el mismo disco arriba y abajo de la sombra?"),
    time:t("R is the horizon radius. Try 1.1 R, then 10 R. Each run lasts 10 seconds on the far clock.","R es el radio del horizonte. Prueba 1.1 R y luego 10 R. El reloj lejano cuenta 10 segundos."),
  }[mode];
  function run(){
    if(!running&&canvas.current){
      const rect=canvas.current.getBoundingClientRect();
      if(rect.top<70||rect.bottom>window.innerHeight-42){
        canvas.current.scrollIntoView({block:"center",behavior:"instant"});
      }
    }
    if(running)setCursor(Math.round(elapsed.current/duration*100));
    if(finished){elapsed.current=0;setCursor(0);}
    setPhase(running?"paused":"running");
  }
  function save(){
    try{
      setSaveError(false);
      const shot=document.createElement("canvas");
      shot.width=1260;shot.height=1100;
      const c=shot.getContext("2d")!;
      c.fillStyle="#0d1735";c.fillRect(0,0,1260,1100);
      c.drawImage(canvas.current!,0,98,1260,840);
      c.fillStyle="#8cf6da";c.font="900 38px Nunito, sans-serif";
      c.fillText("Nico Labs   /   "+t("Black Hole Simulator","Simulador de agujeros negros"),42,63,1160);
      c.font="900 47px Nunito, sans-serif";c.fillStyle="#ffda67";
      c.fillText(lessonTitle({lab:"blackhole",lesson},es)+"   ·   "+measured,42,1003,1170);
      c.font="800 36px Nunito, sans-serif";c.fillStyle="white";c.fillText(finding,42,1061,1170);
      const a=document.createElement("a");a.download="Nico-Labs-"+mode+".png";
      a.href=shot.toDataURL("image/png");a.click();
    }catch{setSaveError(true)}
  }
  return <div className="bh-experiment">
    <div className="bh-screen">
      <canvas ref={canvas} width="900" height="600" data-bh-scene={mode} data-bh-phase={phase}
        data-bh-result={finished?path?.outcome:undefined}
        aria-label={lessonTitle({lab:"blackhole",lesson},es)+". "+measured+". "+finding}
        onClick={e=>{
          if(mode!=="light"||challenge)return;
          const rect=e.currentTarget.getBoundingClientRect();
          change(Math.min(7,Math.round(Math.abs(e.clientY-rect.top-rect.height/2)*6000/(34*rect.height))/10));
        }}/>
      {telescope&&<div className="bh-tools">
        <button type="button" disabled={!disk} data-bh-motion aria-label={spinning?t("Pause motion","Pausar movimiento"):t("Play motion","Activar movimiento")}
          onClick={()=>setSpinning(!spinning)}><Icon name={spinning?"pause":"play"}/></button>
      </div>}
      <div className="bh-readout">
        <strong role="status" data-bh-finding>{finding}</strong>
        <button type="button" data-bh-save onClick={save} aria-label={t("Save observation","Guardar observación")}><Icon name="save"/></button>
      </div>
      {saveError&&<p role="alert">{t("Try a screenshot to keep this view.","Prueba una captura de pantalla para guardar esta vista.")}</p>}
    </div>
    <div className="bh-adjust">
      {path&&<div className="bh-mode">
        <button type="button" aria-pressed={!challenge} onClick={()=>{setChallenge(false);change(settings.initial)}}>{t("Explore","Explorar")}</button>
        <button type="button" data-bh-predict aria-pressed={challenge} onClick={()=>{setChallenge(true);change(trials.find(n=>!won.includes(n))??trials[0])}}>
          {t("Predict","Predecir")} · {won.length}/7</button>
      </div>}
      <label><span>{settings.label}<output>{measured}</output></span>
        {!challenge&&<input type="range" data-bh-range={mode} min={settings.min} max={settings.max} step={settings.step}
          value={value} aria-label={settings.label} aria-valuetext={measured} onChange={e=>change(+e.target.value)}/>}
      </label>
      {challenge&&path?<div className="bh-guess">
        <p>{t("What will happen? Pick one, then test it.","¿Qué pasará? Elige y haz la prueba.")}</p>
        <div className="bh-presets">
          {(["captured","orbit","escaped"] as const).filter(k=>mode==="orbit"||k!=="orbit").map(k=>
            <button type="button" key={k} data-bh-guess={k} disabled={phase!=="ready"} aria-pressed={guess===k} onClick={()=>setGuess(k)}>
              {k==="captured"?t("Fall in","Caer"):k==="orbit"?t("Orbit","Orbitar"):t("Escape","Escapar")}</button>)}
        </div>
        {finished&&<div role="status">
          <strong>{guess===path.outcome?t("You called it!","¡Acertaste!"):t("Look at the trail.","Mira el recorrido.")}</strong>{" "}
          {mode==="light"?t("Below 2.598 R the ray falls in. Just above it, light can loop and get out.","Por debajo de 2.598 R el rayo cae. Un poco más arriba, puede dar una vuelta y salir."):
          t("At 6 R, a sideways launch needs about 41% of light speed to escape. Slower objects can orbit or fall in.","A 6 R, un lanzamiento lateral necesita cerca del 41% de la velocidad de la luz para escapar. A menor velocidad puede orbitar o caer.")}
          <button type="button" data-bh-next-trial onClick={()=>{
            const i=trials.indexOf(value);
            const next=[...trials.slice(i+1),...trials.slice(0,i+1)].find(n=>!won.includes(n));
            if(next===undefined)setWon([]);
            change(next??trials[0]);
          }}>{won.length===7?t("All seven! Play again","¡Siete aciertos! Volver a jugar"):t("Next prediction","Otra predicción")}</button>
        </div>}
      </div>:<div className="bh-presets">
        {settings.options.map(([n,label])=><button key={n} type="button" data-bh-preset={n}
          aria-pressed={n===value} onClick={()=>change(n)}>{label}</button>)}
      </div>}
      {mode==="size"?<button className="bh-primary" type="button" data-bh-ruler aria-pressed={ruler} onClick={()=>{elapsed.current=0;setRuler(!ruler)}}>
        <Icon name={ruler?"glow":"size"}/>{ruler?t("Telescope view","Vista del telescopio"):t("Measure the horizon","Medir el horizonte")}</button>:
       mode==="glow"?<button className="bh-primary" type="button" data-bh-disk aria-pressed={disk} onClick={()=>setDisk(!disk)}>
        <Icon name="glow"/>{disk?t("Hide the gas","Ocultar el gas"):t("Show the gas","Mostrar el gas")}</button>:
        <div className="bh-run">
          <button className="bh-primary" type="button" data-bh-run disabled={challenge&&!guess} onClick={run}><Icon name={running?"pause":"play"}/>{runText}</button>
          <button type="button" data-bh-reset aria-label={t("Rewind","Reiniciar")} onClick={()=>change(value)}><Icon name="reset"/></button>
        </div>}
      {path&&<div className="bh-instruments">
        <div className="bh-toggle">
          <button type="button" aria-pressed={grid} onClick={()=>setGrid(!grid)}>{t("Grid","Cuadrícula")}</button>
          <button type="button" aria-pressed={slow} onClick={()=>setSlow(!slow)}>{t("Slow motion","Cámara lenta")}</button>
          {!challenge&&<button type="button" data-bh-pin aria-pressed={pinned!==null} onClick={()=>setPinned(pinned===null?value:null)}>
            {pinned===null?t("Pin path","Fijar ruta"):t("Unpin","Quitar")}</button>}
        </div>
        {!challenge&&pinned!==null&&<p className="bh-reference">{t("Purple trail","Ruta morada")} · {mode==="orbit"?Math.round(starPath(pinned).fractionC*100)+"% c":pinned.toFixed(1)+" R"} · {t("Change the slider to compare.","Mueve el control para comparar.")}</p>}
        {!challenge&&!running&&(finished||phase==="paused")&&<label>{t("Scrub through the flight","Recorre el vuelo")}
          <input type="range" data-bh-seek min={0} max={100} value={cursor} onChange={e=>{
            const n=Number(e.target.value);elapsed.current=duration*n/100;setCursor(n);setPhase(n===100?"done":"paused");
          }}/></label>}
        {finished&&<p>{t("Closest approach shown","Distancia mínima mostrada")} · <b>{path.closest.toFixed(2)} R</b></p>}
      </div>}
      <p className="bh-help">{challenge?t("Earn one point per correct prediction. Rewind to retry.","Gana un punto por cada predicción correcta. Reinicia para volver a intentar."):help}</p>
    </div>
  </div>;
}

function Checkpoint({mode,t,next,solved,pass,total}:{total:number;mode:Mode;t:Translate;next:()=>void;solved:boolean;pass:()=>void}){
  const [miss,setMiss]=useState<number>();
  const [again,setAgain]=useState(false);
  const done=solved&&!again;
  const [prompt,options,answer,hint,why]={
    size:[t("Double the mass. What happens to the radius?","Duplica la masa. ¿Qué pasa con el radio?"),
      [t("It doubles","Se duplica"),t("It stays the same","Queda igual")],0,
      t("Measure at 5 Suns, then 10. Compare the numbers.","Mide con 5 soles y luego con 10. Compara los números."),
      t("About 15 km becomes 30 km.","Unos 15 km se convierten en 30 km.")],
    orbit:[t("The star fell in on Slow. What could keep it circling?","La estrella cayó con la opción Lenta. ¿Qué la mantendría en órbita?"),
      [t("Stop it","Detenerla"),t("More sideways speed","Más velocidad lateral")],1,
      t("Try launching with zero speed. Where does it go?","Prueba con velocidad cero. ¿Adónde va?"),
      t("The right sideways speed lets it fall around the black hole.","Con la velocidad lateral justa, cae dando vueltas.")],
    light:[t("Which ray gets trapped?","¿Qué rayo queda atrapado?"),
      [t("Aimed at the center","El del centro"),t("Far to one side","El más lejano")],0,
      t("Compare Center and Far. Look for the path that ends at the ring.","Compara Centro y Lejos. Busca el camino que termina en el anillo."),
      t("Once the ray crosses the horizon, it cannot come back.","Al cruzar el horizonte, el rayo ya no puede volver.")],
    glow:[t("What lights up the disk?","¿Qué ilumina el disco?"),
      [t("The black center","El centro negro"),t("Hot gas","El gas caliente")],1,
      t("Hide the gas. What happened to the glow?","Oculta el gas. ¿Qué pasó con el brillo?"),
      t("The shining gas is outside the event horizon.","El gas brillante está fuera del horizonte de sucesos.")],
    time:[t("Which clock counts fewer seconds?","¿Cuál reloj cuenta menos segundos?"),
      [t("Near the black hole","El cercano"),t("Far away","El lejano")],0,
      t("Try Closest, then start both clocks. Watch the numbers.","Prueba Más cerca e inicia los relojes. Fíjate en los números."),
      t("At the closest setting, about 3 seconds pass for every 10 far away.","En la posición más cercana pasan unos 3 segundos por cada 10 del reloj lejano.")]
  }[mode] as [string,string[],number,string,string];
  return <section className="bh-challenge">
    <header className="bh-badge-line">
      <strong data-bh-progress>{total}/5</strong>
      {total===5?t("Explorer card unlocked","Tarjeta desbloqueada"):t("Solve five to earn a card","Resuelve cinco y gana una tarjeta")}
    </header>
    <h3>{done?t("✓ You figured it out!","✓ ¡Lo descubriste!"):prompt}</h3>
    {done?<><p role="status">{why}</p><button type="button" data-bh-next onClick={next}>
      {mode==="time"?t("Back to size","Volver al tamaño"):t("Next experiment","Siguiente experimento")}<Icon name="next"/></button>
        <button type="button" className="bh-retry" onClick={()=>{setMiss(undefined);setAgain(true)}}>{t("Ask me again","Pregúntame de nuevo")}</button></>:
      <><div>{options.map((o,i)=><button key={i} type="button" data-bh-answer={i} aria-pressed={i===miss} onClick={()=>{if(i===answer){setAgain(false);pass()}else setMiss(i)}}>{o}</button>)}</div>
        {miss!==undefined&&<p role="status">{hint}</p>}</>}
  </section>;
}

export default function BlackHole({es,lesson=1,onLesson}:{es:boolean;lesson?:number;onLesson?:(n:number)=>void}){
  const t:Translate=(en,mx)=>es?mx:en;
  const {progress,keep}=useLabProgress();
  const solved=onLesson?progress.discoveries??[]:[];
  const [fresh,setFresh]=useState(false);
  function pass(){
    if(solved.includes(lesson))return;
    const discoveries=[...solved,lesson];
    keep({discoveries});
    if(discoveries.length===topics.length)setFresh(true);
  }
  const lab=useRef<HTMLDivElement>(null);
  // Extension tasks use the existing ruler and disk experiments. Their
  // lesson checks are independent of the five original explorer stamps.
  const experiment=lesson===6?1:lesson===7?4:lesson;
  const mode=topics[experiment-1][0];
  function next(){
    onLesson?.(lesson%5+1);
    lab.current?.scrollIntoView({block:"start"});
    lab.current?.querySelector<HTMLButtonElement>('[data-bh-tab="'+(lesson%5+1)+'"]')?.focus({preventScroll:true});
  }
  return <div ref={lab} className="nl-blackhole" data-bh-lesson={lesson}>
    {onLesson&&<div className="bh-tabs" role="group" aria-label={t("Experiments","Experimentos")}>
      {topics.map(([icon,en,mx],i)=><button type="button" key={icon} data-bh-tab={i+1}
        aria-pressed={experiment===i+1} onClick={()=>onLesson(i+1)}>
        <Icon name={icon}/>{t(en,mx)}
        {solved.includes(i+1)&&<span aria-label={t("Solved","Resuelto")}><Icon name="check"/></span>}
      </button>)}
    </div>}
    <Activity key={lesson} {...{lesson,es,t,mode}}/>
    <div className="bh-bottom">
      <Listen key={mode+es} es={es} lesson={experiment}/>
      {onLesson&&lesson<=topics.length&&<Checkpoint key={mode} t={t} mode={mode} next={next} solved={solved.includes(lesson)}
        pass={pass} total={solved.length}/>}
    </div>
    {onLesson&&solved.length===topics.length&&<ExplorerCard order={solved} es={es} fresh={fresh}/>}
    <details className="bh-about">
      <summary>{t("What does this model show?","¿Qué muestra este modelo?")}</summary>
      <p>{t("This is a simulation of a black hole that does not spin. One R is the distance from its center to the event horizon. Each Sun’s worth of mass adds about 3 km to that radius.",
        "Simulamos un agujero negro que no gira. Una R es la distancia del centro al horizonte de sucesos. Cada masa solar añade unos 3 km a ese radio.")}</p>
      <p>{t("The telescope shows bent light and a dark shadow. Measure switches to a map with its own scale. Colors and motion help us see what happens.",
        "El telescopio muestra la luz desviada y una sombra oscura. Medir cambia a un mapa con su propia escala. Los colores y el movimiento nos ayudan a entender lo que pasa.")}</p>
      <p>{t("The star marks a tiny test object. A real star this close could be torn apart. We adjust the playback speed so you can follow each path. The light slider sets where the ray would pass without gravity.",
        "La estrella representa un objeto diminuto. Una estrella real tan cerca podría romperse. Ajustamos la velocidad para que puedas seguir cada recorrido. El control de luz indica por dónde pasaría el rayo sin gravedad.")}</p>
      <p>{t("The clocks hover at fixed distances. The far clock is so far away that we ignore the black hole’s pull there.",
        "Los relojes se mantienen a distancias fijas. El lejano está tan lejos que ignoramos allí la atracción del agujero negro.")}</p>
      <p>{t("Orbit and Light are maps. The bright gas and stretching star are illustrations. The thin central circle marks the horizon. Path playback shows shape, not real travel time. Each grid ring adds 2 R.",
        "Órbita y Luz son mapas. El gas brillante y la estrella estirada son ilustraciones. El círculo central fino marca el horizonte. El recorrido muestra la forma, no el tiempo real. Cada anillo añade 2 R.")}</p>
      <a href="https://science.nasa.gov/universe/black-holes/anatomy/" target="_blank" rel="noopener noreferrer">
        {t("More from NASA","Más información de la NASA")} ↗
      </a>
    </details>
  </div>;
}

