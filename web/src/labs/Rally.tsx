import {useEffect,useRef,useState} from "react";
import {mix,type T} from "./academyBank";
import {units,rules} from "./islandBank";
import Voice from "./EnglishSound";
import {useChimes} from "./sky";
import {drive,length,paint,startMotion} from "./rallyRoad";
import {preload,drawRace} from "./rallyArt";
import {cards,topics,choices} from "./wordTrips";
import {useClips} from "./tripAudio";
import "./rally.css";

const tracks=[
 ["Volcano Run","Ruta del volcán","Grab the stars and jump over the rocks!","You won the volcano cup!"],
 ["Jaguar Jungle","Selva del jaguar","Race through the jungle and collect the stars!","You won the jungle cup!"],
 ["Midnight City","Ciudad de medianoche","Light up the city! Let's race!","You won the midnight cup!"]
];
const names=[["Fire","Fuego"],["Ice","Hielo"],["Sun","Sol"],["Storm","Tormenta"]];
type Race={topic?:number;zone:number;seed:number;at:number;stars:number;miss:number[];gate:boolean;boost:boolean;review?:number[]};
export type Garage={lesson?:number;car?:number;quiet?:boolean;easy?:boolean;race?:Race;wins?:number;best?:Record<number,number>;records?:Record<number,number>};
export function question(b:number,seed:number,at:number){
 const page=units[b],unit=page[(seed*5+at)%page.length],kind=at%3;
 const rule=rules[b][(seed*4+Math.floor(at/3))%rules[b].length];
 const words=unit.words.map(w=>w.en.toLowerCase()),word=words[(seed+at)%words.length];
 const index=(seed+at)%word.length;
 const key=kind===1?rule.options[0]:kind===2?word[index]:word;
 const options=kind===1?rule.options:kind===2?[key,...mix("abcdefghijklmnopqrstuvwxyz".split("").filter(x=>x!==key),seed+at).slice(0,2)]:[word,...words.filter(w=>w!==word).slice(0,2)];
 const line=rule.examples[(seed+at)%rule.examples.length];
 return {kind,word,key,choices:mix([...options],seed*97+at*23),rule,line,mask:word.slice(0,index)+"＿"+word.slice(index+1),mx:unit.words[(seed+at)%unit.words.length].mx};
}
export function RallyDoor({t,go,g}:{t:T;go:()=>void;g?:Garage}){
 const r=g?.race;
 return <button className="rr-open" onClick={go}><span>🏁 {t("Volcano Rally","Rally del Volcán")}<small>{t("Drive • Jump • Race with Luna","Maneja • Salta • Corre con Luna")}</small></span><b>{r&&r.at<12?t("Resume","Seguir")+" "+r.at+"/12":t("Race","Correr")} ▸</b></button>
}
export function RallyReport({t,g}:{t:T;g:Garage}){
 return <details><summary>🏁 {t("Volcano Rally","Rally del Volcán")} · 🏆 {g.wins||0}</summary>
 <p>{t("Best first tries per track","Mejor resultado al primer intento por pista")}</p>
 {tracks.map(([en,mx],i)=><p key={i}>{t(en,mx)} · {g.best?.[i]??"—"}/12 · ⭐ {g.records?.[i]??0}</p>)}</details>
}
function Road({t,r,car,easy,preview,ping,arrive,paused,pause}:{t:T;r:Race;car:number;easy:boolean;preview:boolean;ping:(notes:number[])=>void;arrive:(stars:number)=>void;paused:boolean;pause:(v:boolean)=>void}){
 const canvas=useRef<HTMLCanvasElement>(null),motion=useRef(startMotion()),bar=useRef<HTMLProgressElement>(null),score=useRef<HTMLSpanElement>(null);
 const latest=useRef({ping,arrive,pause});latest.current={ping,arrive,pause};
 const seed=r.seed*19+r.at;
 function action(n:number){
  if(paused||preview)return;
  const m=motion.current;
  if(n===2){if(!m.jump){m.jump=.85;latest.current.ping([440,660])}}
  else m.lane=n;
 }
 useEffect(()=>{
  const c=canvas.current!,ctx=c.getContext("2d");if(!ctx)return;
  const m=motion.current;
  if(!preview&&r.boost&&m.distance===0)m.boost=1.7;
  const still=matchMedia("(prefers-reduced-motion: reduce)").matches;
  let frame=0,last=0,disposed=false;
  void preload().then(()=>{if(!disposed&&(paused||still&&preview)){cancelAnimationFrame(frame);frame=requestAnimationFrame(loop)}});
  function loop(time:number){
   let dt=last?Math.min(.3,(time-last)/1000):0;last=time;
   let done=false;
   while(!paused&&!preview&&!done&&dt>0){
    const step=Math.min(dt,.04);done=drive(m,step,seed,easy,latest.current.ping);dt-=step
   }
   ctx!.setTransform(2,0,0,2,0,0);drawRace(ctx!,m,seed,r.zone,car,still?0:time/1000,preview);
   if(bar.current)bar.current.value=m.distance;
   if(score.current)score.current.textContent=String(m.stars+r.stars);
   if(done){latest.current.arrive(m.stars);return}
   if(!paused&&!(still&&preview))frame=requestAnimationFrame(loop)
  }
  frame=requestAnimationFrame(loop);
  function hide(){if(document.hidden&&!preview)latest.current.pause(true)}
  function key(e:KeyboardEvent){
   if(preview||paused||e.altKey||e.metaKey||e.ctrlKey)return;
   if(e.key==="Escape"){latest.current.pause(true);return}
   if(e.code==="Space"&&e.target instanceof HTMLButtonElement)return;
   if(!["ArrowLeft","ArrowRight","ArrowUp","Space"].includes(e.code))return;
   e.preventDefault();if(e.repeat)return;
   action(e.code==="ArrowLeft"?Math.max(-1,m.lane-1):e.code==="ArrowRight"?Math.min(1,m.lane+1):2)
  }
  window.addEventListener("keydown",key);document.addEventListener("visibilitychange",hide);
  return ()=>{disposed=true;cancelAnimationFrame(frame);window.removeEventListener("keydown",key);document.removeEventListener("visibilitychange",hide)}
 },[paused,preview,car,seed,r.zone,easy,r.boost]);
 return <>
 <div className="rr-stage"><canvas width="960" height="720" ref={canvas} aria-label={t(tracks[r.zone][0],tracks[r.zone][1])} onPointerDown={e=>{
  const rect=e.currentTarget.getBoundingClientRect();action(Math.min(1,Math.max(-1,Math.floor(3*(e.clientX-rect.left)/rect.width)-1)))
 }}/>
 {!preview&&<div className="rr-hud"><b>⭐ <span ref={score}>{r.stars}</span></b><b>🏁 {r.at+1}/12</b></div>}
 {paused&&<div className="rr-overlay"><button onClick={()=>pause(false)}>▶ {t("Resume","Continuar")}</button></div>}</div>
 {!preview&&<><progress aria-label={t("Distance","Distancia")} ref={bar} max={length} value={0}/>
 <div className="rr-controls">{[t("Left","Izquierda"),t("Centre","Centro"),t("Right","Derecha")].map((s,i)=><button disabled={paused} key={s} aria-label={s} onClick={()=>action(i-1)}>{["◀","●","▶"][i]}</button>)}
 <button disabled={paused} onClick={()=>action(2)}>↑ {t("Jump","Salta")}</button></div></>}
 </>
}
const fresh=(zone:number,seed:number):Race=>({zone,seed,at:0,stars:0,miss:[],gate:false,boost:false});
export default function Rally({g={},b,t,save,exit}:{g?:Garage;b:number;t:T;save:(g:Garage)=>void;exit:()=>void}){
 const [browsing,browse]=useState(false);
 const [zone,track]=useState(g.race?.zone||0),[menu,garage]=useState(true),[paused,pause]=useState(false);
 const ping=useChimes(!!g.quiet),root=useRef<HTMLDivElement>(null);
 const r=g.race||fresh(zone,0),car=g.car??0,easy=g.easy??b<2;
 const review=r.review||[],at=review[0]??r.at,done=r.at===12&&!review.length;
 const lesson=g.lesson??(b<2?-2:-1);
 const suggested=[38,39,40][zone];
 const selected=lesson===-2?suggested:lesson;
 const live=!menu&&!done&&!r.gate;
 const [en,mx,intro,win]=tracks[menu?zone:r.zone];
 useEffect(()=>{root.current?.scrollIntoView({block:"start"})},[menu,r.gate,r.at,review.length]);
 function start(){
  ping([330,440,660,880]);pause(false);garage(false);
  if(!g.race||done||browsing)save({...g,race:{...fresh(zone,(g.wins||0)*3+zone),topic:selected}});
  browse(false)
 }
 function update(v:Partial<Race>){save({...g,race:{...r,...v}})}
 function next(){
  if(review.length){update({review:review.slice(1)});return}
  const end=r.at===11,pass=!r.miss.includes(at);
  const finished={...r,at:r.at+1,gate:false,boost:pass};
  if(!end){save({...g,race:finished});return}
  ping([523,659,784,1047,1319]);
  save({...g,race:finished,wins:(g.wins||0)+1,best:{...g.best,[r.zone]:Math.max(g.best?.[r.zone]||0,12-r.miss.length)},records:{...g.records,[r.zone]:Math.max(g.records?.[r.zone]||0,r.stars)}})
 }
 const locked=!!g.race&&!done&&!browsing;
 return <div className="rr" ref={root}>
 <div className="rr-head"><button onClick={menu?exit:()=>{track(r.zone);garage(true)}}>‹ {menu?t("Back","Volver"):t("Garage","Garaje")}</button>
 <strong>{t(en,mx)}</strong>
 {live?<button onClick={()=>pause(!paused)}>{paused?"▶":"Ⅱ"} {paused?t("Resume","Seguir"):t("Pause","Pausa")}</button>:<button aria-label={t("Sound effects","Efectos")} aria-pressed={!g.quiet} onClick={()=>save({...g,quiet:!g.quiet})}>{g.quiet?"🔕":"🔔"}</button>}</div>
 {menu?<><Road {...{t,car,easy,ping,pause}} preview paused={false} r={fresh(zone,0)} arrive={()=>{}}/>
 {!locked?<select className="rr-lesson" aria-label={t("Race topic","Tema de la carrera")} value={lesson} onChange={e=>save({...g,lesson:Number(e.target.value)})}>
 <option value={-2}>{t("Track theme","Tema de la pista")} · {t(topics[suggested][0],topics[suggested][1])}</option>
 <option value={-1}>{t("My level · mixed practice","Mi nivel · práctica mixta")}</option>
 {topics.map(([a,m],i)=><option key={i} value={i}>{i+1}. {t(a,m)}</option>)}
 </select>:<strong>{r.topic!=null&&r.topic>=0?t(topics[r.topic][0],topics[r.topic][1]):t("Mixed practice","Práctica mixta")}</strong>}
 <button className="rr-go" onClick={start}>🏁 {locked?t("Resume","Seguir")+" "+r.at+"/12":browsing?t("Replace race and start","Reemplazar carrera y empezar"):t("Start your engines!","¡Arranca motores!")}</button>
 {browsing&&<small>{t("Starting a new race replaces your unfinished cup.","Al empezar otra carrera se reemplaza tu copa sin terminar.")}</small>}
 <small>{t("Tap a lane to steer. Grab stars, jump rocks and hit lightning for turbo. Solve 12 English gates to win!","Toca un carril. Junta estrellas, salta las rocas y atrapa rayos para acelerar. ¡Supera 12 retos de inglés para ganar!")}</small>
 <Voice key={intro} text={intro} t={t} flight/>
 {!locked&&<div className="rr-row rr-tracks">{tracks.map(([a,m],i)=><button key={a} aria-pressed={zone===i} onClick={()=>track(i)}>{t(a,m)}{g.best?.[i]!=null?" 🏆":""}</button>)}</div>}
 <div className="rr-row rr-cars">{paint.map((_,i)=><button key={i} aria-label={t(names[i][0],names[i][1])} aria-pressed={car===i} onClick={()=>save({...g,car:i})}><i style={{backgroundPosition:(i%2?"100%":"0%")+" "+(i<2?"0%":"100%")}}/>{t(names[i][0],names[i][1])}</button>)}
 <button onClick={()=>save({...g,easy:!easy})}>{easy?t("Cruise","Paseo"):t("Sport","Deportivo")}</button></div>
 {locked&&<button onClick={()=>browse(true)}>{t("Explore other tracks and topics","Explorar otras pistas y temas")}</button>}
 {browsing&&<button onClick={()=>{track(r.zone);browse(false)}}>{t("Keep my saved race","Conservar mi carrera guardada")} · {r.at}/12</button>}</>
 :done?<div className="rr-finish"><span>🏆</span><strong>{t("Cup won!","¡Ganaste la copa!")}</strong>
 <Voice text={win} t={t} flight/>
 <p>⭐ {r.stars} · {12-r.miss.length}/12 {t("without help","sin ayuda")}</p>
 {r.miss.length>0&&r.review===undefined&&<button onClick={()=>update({review:r.miss,gate:true})}>🔁 {t("Practise","Repasar")} · {r.miss.length}</button>}
 {r.review&&<small>✓ {t("Review complete","Repaso completo")}</small>}
 <button className="rr-go" onClick={()=>{track((r.zone+1)%3);garage(true)}}>{t("Next track","Siguiente pista")} →</button></div>
 :r.gate&&r.topic!=null&&r.topic>=0?<WordGate key={"v"+at+"-"+review.length} {...{t,ping,next,at}} q={topicQuestion(r.topic,r.seed,at)} practice={!!review.length} helped={r.miss.includes(at)&&!review.length} miss={()=>{if(!r.miss.includes(at))update({miss:[...r.miss,at]})}}/>
 :r.gate?<Gate key={at+"-"+review.length} {...{t,ping,next}} q={question(b,r.seed,at)} at={at} helped={r.miss.includes(at)&&!review.length} practice={!!review.length} miss={()=>{if(!r.miss.includes(at))update({miss:[...r.miss,at]})}}/>
 :<Road key={r.at} {...{t,car,easy,ping,r,paused,pause}} preview={false} arrive={stars=>{ping([523,784]);update({gate:true,stars:r.stars+stars})}}/>}
 </div>
}
function Gate({t,q,ping,next,miss,at,helped,practice}:{t:T;q:ReturnType<typeof question>;ping:(n:number[])=>void;next:()=>void;miss:()=>void;at:number;helped:boolean;practice:boolean}){
 const [correct,win]=useState(false),[tip,show]=useState(helped);
 function help(){miss();show(true)}
 return <div className="rr-gate">
 <strong>{practice?t("Practice","Repaso"):t("Pit stop","En boxes")} · {at+1}/12</strong>
 <p>{[t("Which word did Luna say?","¿Qué palabra dijo Luna?"),t("Complete the sentence.","Completa la oración."),t("Find the missing letter.","Encuentra la letra que falta.")][q.kind]}</p>
 {q.kind!==1&&<Voice text={q.word} t={t} flight/>}
 {q.kind!==0&&<b lang="en">{q.kind===1?q.line.replace("___",correct?q.key:"___"):correct?q.word:q.mask}</b>}
 {correct?<><strong role="status">{tip||practice?"✓":at===11?"🏁":"⚡ Turbo!"} {q.kind===1?t(q.rule.en,q.rule.mx):q.word+" · "+q.mx}</strong>
 <button className="rr-go" onClick={next}>{practice?t("Next","Siguiente"):at===11?t("Finish","Meta"):t("Race on!","¡A correr!")} →</button></>:<>
 <div className="rr-row">{q.choices.map(x=><button key={x} lang="en" data-help={tip&&x===q.key} onClick={()=>{if(x!==q.key){help();return}win(true);ping([494,659,988])}}>{x}</button>)}</div>
 {tip?<small role="status">{q.kind===1?t(q.rule.en,q.rule.mx):q.word+" · "+q.mx}</small>:<button onClick={help}>💡 {t("Hint","Pista")}</button>}</>}
 </div>
}

// Each block uses all four words once. The second block switches sentences.
export function topicQuestion(topic:number,seed:number,at:number){
 const stage=Math.floor(at/4);
 const id=topic*4+mix([0,1,2,3],seed*13+topic+stage*7)[at%4];
 const card=cards[id],example=(seed+stage)%2;
 const [en,mx]=card.examples[example];
 const pos=(seed+id+at)%card.word.length,letter=card.word[pos];
 const key=stage===2?letter:card.word;
 const mask=stage===2?card.word.slice(0,pos)+"＿"+card.word.slice(pos+1):en.replace(new RegExp("\\b"+card.word+"\\b","i"),"___");
 const options=stage===2?[key,...mix([..."abcdefghijklmnopqrstuvwxyz"].filter(x=>x!==key),seed+at).slice(0,2)]:choices(id);
 return {stage,id,example,en,mx,key,mask,card,options:mix(options,seed*19+at*7+id)};
}
function WordGate({t,ping,next,miss,q,practice,helped,at}:{t:T;ping:(n:number[])=>void;next:()=>void;miss:()=>void;q:ReturnType<typeof topicQuestion>;practice:boolean;helped:boolean;at:number}){
 const [slow,change]=useState(false),[tip,show]=useState(helped),[correct,win]=useState(false);
 const voice=useClips(q.id,slow,q.example);
 const word=q.stage===2&&!correct,clip=word?voice.isolated:voice.recording;
 const audioReady=word?voice.wordSrc:voice.src;
 function help(){miss();show(true)}
 return <div className="rr-gate">
 <audio ref={voice.word} src={voice.wordSrc||undefined} preload="metadata" lang="en"/>
 <audio ref={voice.phrase} src={voice.src||undefined} preload="metadata" lang="en"/>
 <strong>{practice?t("Practice","Repaso"):t("Pit stop","En boxes")} · {at+1}/12</strong>
 {!correct&&<p>{[t("Which word do you hear?","¿Qué palabra escuchas?"),t("Complete the sentence.","Completa la oración."),t("Find the missing letter.","Encuentra la letra que falta.")][q.stage]}</p>}
 {correct?<><b lang="en">{q.en}</b><p lang="es-MX">{q.mx}</p></>:q.stage!==0&&<b lang="en">{q.mask}</b>}
 <div className="ep-row">
 {clip.error?<button onClick={clip.retry}>↻ {t("Retry","Reintentar")}</button>:<button disabled={!audioReady} onClick={()=>voice.play(word?"word":"sentence")}>{voice.active?t("■ Stop","■ Detener"):t("▶ Listen","▶ Escuchar")}</button>}
 <button aria-pressed={slow} onClick={()=>change(!slow)}>{t("Slow","Lento")}</button></div>
 {voice.failed&&<small>{t("Try again or tap Hint.","Vuelve a intentar o toca Pista.")}</small>}
 {correct?<><strong role="status">{practice||tip?"✓":at===11?"🏁":"⚡ Turbo!"} {q.card.word} · {q.card.mx}</strong>
 <button className="rr-go" onClick={next}>{practice?t("Next","Siguiente"):at===11?t("Finish","Meta"):t("Race on!","¡A correr!")} →</button></>:<>
 <div className="rr-row">{q.options.map(x=><button key={x} lang="en" data-help={tip&&x===q.key} onClick={()=>{
  if(x!==q.key){help();return}voice.stop();win(true);ping([494,659,988])
 }}>{x}</button>)}</div>
 {tip?<small role="status">{q.en} · {q.mx}</small>:<button onClick={help}>💡 {t("Hint","Pista")}</button>}</>}
 </div>
}
