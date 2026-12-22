import {useClips} from "./tripAudio";
import {useEffect,useRef,useState} from "react";
import {mix,type T} from "./academyBank";
import {cards} from "./wordTrips";
import "./orbit.css";
const animals=[["Panda","Panda"],["Fox","Zorro"],["Koala","Koala"],["Penguin","Pingüino"],["Frog","Rana"],["Kitten","Gatito"],["Monkey","Mono"],["Puppy","Perrito"]];
export function Sprite({id}:{id:number}){
 return <span className="orb-art" aria-hidden="true" style={{backgroundPosition:(id%3)*50+"% "+Math.floor(id/3)*50+"%"}}/>
}
export function animal(id:number,t:T){return t(animals[id][0],animals[id][1])}
export function gates(topic:number,seed:number){
 const ids=[0,1,2,3].map(n=>topic*4+n);
 return mix(ids,seed).map((id,i)=>{
  const others=mix(ids.filter(j=>j!==id&&cards[j].mx!==cards[id].mx),seed+i);
  return {id,options:mix([id,...others.slice(0,2)],seed+31*i+1)}
 })
}
export function course(seed:number){
 const path=mix([0,1,2],seed);
 return [1,path[0],1,path[1],1,path[2]].map((lane,i)=>({lane,x:72+37*i,hit:false}))
}
export function advance(stars:ReturnType<typeof course>,y:number,target:number,dt:number){
 const next=y+(target-y)*(1-Math.exp(-10*dt));
 let earned=0;
 for(const star of stars){
  star.x-=48*dt;
  if(!star.hit&&Math.abs(star.x-15)<6&&Math.abs(star.lane-next)<.38){star.hit=true;earned++}
 }
 return {y:next,earned,done:stars[stars.length-1].x<0}
}
function Clue({id,t}:{id:number;t:T}){
 const voice=useClips(id,false,0);
 return <><audio ref={voice.word} src={voice.wordSrc||undefined} preload="metadata" lang="en"/>
 {voice.isolated.error?<button onClick={voice.isolated.retry}>{t("Retry audio","Reintentar audio")}</button>:<button disabled={!voice.wordSrc} onClick={()=>voice.play("word")}>{voice.active?t("■ Stop","■ Detener"):t("🔊 Hear the word","🔊 Escucha la palabra")}</button>}
 {voice.failed&&<p>{t("Try again or use the Spanish clue.","Intenta otra vez o usa la pista en español.")}</p>}</>
}
type Props={t:T;topic:number;pilot:number;ping:(notes:number[])=>void;best:number;finish:(points:number)=>void;leave:()=>void};
export default function Orbit({t,topic,pilot,ping,best,finish,leave}:Props){
 const [seed,reseed]=useState(()=>Math.floor(Math.random()*100000));
 const [i,set]=useState(0),[score,add]=useState(0),[paused,pause]=useState(false);
 const [phase,stage]=useState<"ready"|"fly"|"gate"|"win"|"end">("ready");
 const [wrong,miss]=useState<number[]>([]);
 const gate=gates(topic,seed)[i],card=cards[gate.id];
 const latest=useRef(ping);latest.current=ping;
 const ship=useRef<HTMLDivElement>(null),field=useRef<HTMLDivElement>(null);
 const target=useRef(1),y=useRef(1),stars=useRef(course(seed));
 function launch(j:number,s:number){
  stars.current=course(s+j*7);target.current=y.current=1;
  set(j);miss([]);pause(false);stage("fly");ping([392,523,784])
 }
 useEffect(()=>{
  if(phase!=="fly"||paused)return;
  let id=0,last=0;
  function tick(time:number){
   const dt=last?Math.min(.05,(time-last)/1000):0;last=time;
   const r=advance(stars.current,y.current,target.current,dt);y.current=r.y;
   if(ship.current)ship.current.style.top=(16.67+y.current*33.33)+"%";
   stars.current.forEach((s,k)=>{
    const el=field.current?.children[k] as HTMLElement|undefined;
    if(el){el.style.left=s.x+"%";el.style.opacity=s.hit?"0":"1"}
   });
   if(r.earned){add(x=>x+r.earned);latest.current([660,988])}
   if(r.done){stage("gate");return}
   id=requestAnimationFrame(tick)
  }
  function key(e:KeyboardEvent){
   if(e.key==="ArrowUp"||e.key==="ArrowDown"){e.preventDefault();target.current=Math.max(0,Math.min(2,target.current+(e.key==="ArrowUp"?-1:1)))}
   if(e.key==="Escape")pause(true)
  }
  function hide(){if(document.hidden)pause(true)}
  window.addEventListener("keydown",key);document.addEventListener("visibilitychange",hide);
  id=requestAnimationFrame(tick);
  return ()=>{cancelAnimationFrame(id);window.removeEventListener("keydown",key);document.removeEventListener("visibilitychange",hide)}
 },[phase,paused,i]);
 function answer(j:number){
  if(phase!=="gate")return;
  if(j!==gate.id){miss([...wrong,j]);return}
  const total=score+(wrong.length?2:4);
  add(total);stage("win");ping([523,659,784,1047]);
  if(i===3)finish(total)
 }
 const flying=phase==="fly";
 return <div className="orb">
 <div className="orb-top"><Sprite id={pilot}/><strong>{t("Star Run","Vuelo estelar")} · {i+1}/4</strong><b>✨ {score}</b></div>
 {phase==="ready"||phase==="end"?<>
 <div className="orb-space orb-intro"><Sprite id={8}/><Sprite id={pilot}/><b>{phase==="end"?t("Safe landing!","¡Aterrizaste!")+" "+score+"/40":animal(pilot,t)+" · "+t("Copilot","Copiloto")}</b></div>
 <p>{phase==="end"?t("Best flight","Mejor vuelo")+" · "+best+"/40":t("Drag up and down to catch stars. At each gate, pick the English word. Four gates bring your crew home!","Desliza hacia arriba y abajo para juntar estrellas. Elige la palabra en inglés en cada portal. ¡Cruza cuatro para regresar a casa!")}</p>
 <button className="rs-go" onClick={()=>{const s=seed+1;reseed(s);add(0);launch(0,s)}}>{phase==="end"?t("Fly again","Volar otra vez"):t("Start flight","Iniciar vuelo")} →</button></>:<>
 <div className="orb-space" data-moving={flying&&!paused} onPointerDown={e=>{
  if(!flying||paused)return;
  e.currentTarget.setPointerCapture(e.pointerId);
  const b=e.currentTarget.getBoundingClientRect();target.current=Math.max(0,Math.min(2,Math.floor((e.clientY-b.top)*3/b.height)))
 }} onPointerMove={e=>{
  if(!flying||paused||!e.currentTarget.hasPointerCapture(e.pointerId))return;
  const b=e.currentTarget.getBoundingClientRect();target.current=Math.max(0,Math.min(2,Math.floor((e.clientY-b.top)*3/b.height)))
 }}>
 {flying?<><div ref={field}>{stars.current.map((s,k)=><i key={k} style={{left:s.x+"%",top:(16.67+33.33*s.lane)+"%",opacity:s.hit?0:1}}>⭐</i>)}</div>
 <div className="orb-ship" ref={ship}><Sprite id={8}/></div></>:<>
 <div className="orb-ship"><Sprite id={8}/></div>
 <div className="orb-gates">{gate.options.map(j=><button key={j} lang="en" disabled={wrong.includes(j)||phase==="win"} data-correct={phase==="win"&&j===gate.id} onClick={()=>answer(j)}>{cards[j].word}</button>)}</div></>}
 </div>
 {flying?<div className="rs-row"><button disabled={paused} onClick={()=>target.current=Math.max(0,target.current-1)}>▲ {t("Up","Sube")}</button><button onClick={()=>pause(!paused)}>{paused?t("Resume","Seguir"):t("Pause","Pausa")}</button><button disabled={paused} onClick={()=>target.current=Math.min(2,target.current+1)}>▼ {t("Down","Baja")}</button></div>:<>
 <strong role="status">{phase==="win"?"✓ "+card.word+" · "+card.mx+" +"+(wrong.length?2:4):t("Find","Busca")+" «"+card.mx+"»"}</strong>
 <Clue key={gate.id} id={gate.id} t={t}/>
 {phase==="gate"&&wrong.length>0&&<p>{t("Try another gate.","Prueba otro portal.")}</p>}
 {phase==="win"&&<button className="rs-go" onClick={()=>i===3?stage("end"):launch(i+1,seed)}>{i===3?t("Land","Aterrizar"):t("Next gate","Siguiente portal")} →</button>}
 </>}
 </>}
 <button onClick={leave}>{t("Back to sentences","Volver a las oraciones")}</button>
 </div>
}
