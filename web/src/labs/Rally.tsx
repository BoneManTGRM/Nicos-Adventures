import {useEffect,useRef,useState} from "react";
import {mix,type T} from "./academyBank";
import {units,rules} from "./islandBank";
import Voice from "./EnglishSound";
import {useChimes} from "./sky";
import {combine,objective,prizes,trails,emptyFeats,type Feats} from "./duel";
import {drive,length,paint,startMotion,nitro,result,jumpOrSpin} from "./rallyRoad";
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
type Race={stats?:Feats;last?:Feats;prize?:number[];topic?:number;zone:number;seed:number;at:number;stars:number;miss:number[];gate:boolean;boost:boolean;review?:number[]};
export type Garage={career?:Feats;solved?:number;trail?:number;lesson?:number;car?:number;quiet?:boolean;easy?:boolean;race?:Race;wins?:number;best?:Record<number,number>;records?:Record<number,number>};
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
 return <button className="rr-open" onClick={go}><span>🏁 {t("Volcano Rally","Rally del Volcán")}<small>{t("Stunt ramps • Nitro • Star magnet","Rampas • Nitro • Imán de estrellas")}</small></span><b>{r&&r.at<12?t("Resume","Seguir")+" "+r.at+"/12":t("Race","Correr")} ▸</b></button>
}
export function RallyReport({t,g}:{t:T;g:Garage}){
 return <details><summary>🏁 {t("Volcano Rally","Rally del Volcán")} · 🏆 {g.wins||0}</summary>
 <p>{t("Best first tries per track","Mejor resultado al primer intento por pista")}</p>
 {tracks.map(([en,mx],i)=><p key={i}>{t(en,mx)} · {g.best?.[i]??"—"}/12 · ⭐ {g.records?.[i]??0}</p>)}</details>
}

function Road({t,r,car,easy,preview,ping,arrive,paused,pause,trail=0}:{t:T;trail?:number;r:Race;car:number;easy:boolean;preview:boolean;ping:(notes:number[])=>void;arrive:(stars:number,feats:Feats)=>void;paused:boolean;pause:(v:boolean)=>void}){
 const canvas=useRef<HTMLCanvasElement>(null),motion=useRef(startMotion(r.at%3,trail)),bar=useRef<HTMLProgressElement>(null),score=useRef<HTMLSpanElement>(null);
 const jumpButton=useRef<HTMLButtonElement>(null);
 const fuel=useRef<HTMLButtonElement>(null),call=useRef<HTMLSpanElement>(null),rank=useRef<HTMLSpanElement>(null),enemy=useRef<HTMLDivElement>(null);
 const latest=useRef({ping,arrive,pause});latest.current={ping,arrive,pause};
 const seed=r.seed*19+r.at;
 function action(n:number){
  if(paused||preview)return;
  const scene=canvas.current;
  if(scene&&scene.getBoundingClientRect().top<80){
   scene.closest(".rr")?.scrollIntoView({block:"start",behavior:"instant"});
  }
  const m=motion.current;
  if(n===3){if(nitro(m))latest.current.ping([262,392,523,784]);return}
  if(n===2){if(jumpOrSpin(m))latest.current.ping(m.spin?[523,784,1047,1319]:[440,660])}
  else m.lane=n;
 }
 useEffect(()=>{
  const c=canvas.current!,ctx=c.getContext("2d");if(!ctx)return;
  const m=motion.current;
  m.trail=trail;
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
   if(!preview){
    const write=(el:HTMLElement|null,value:string)=>{if(el&&el.textContent!==value)el.textContent=value};
    if(fuel.current){
     fuel.current.disabled=paused||m.charge<3;
     write(fuel.current,m.charge===3?"⚡ Nitro":"⚡ "+m.charge+"/3")
    }
    if(enemy.current)enemy.current.style.left=Math.min(100,m.rival/length*100)+"%";
    write(rank.current,m.distance>m.rival?t("1st","1.º"):t("2nd","2.º"));
    const goal=result(m).crowns;
    const ready=m.air>0&&!m.spin;
    write(jumpButton.current,ready?t("↻ Spin","↻ Gira"):t("↑ Jump","↑ Salta"));
    if(jumpButton.current)jumpButton.current.dataset.ready=String(ready);
    write(call.current,ready?t("Tap Spin!","¡Toca Gira!"):m.spin?"↻ 360° +3 ⭐":m.magnet>0?"🧲 "+t("Star magnet","Imán de estrellas")+" · "+Math.ceil(m.magnet):m.burst>0?"⚡ NITRO!":m.hit?t("Jump!","¡Salta!"):m.flash&&m.chain>=3?"🔥 ×2 · "+m.chain:
     goal?"👑 "+(m.mode===0?t("In front!","¡Vas ganando!"):m.mode===1?"⭕ "+m.rings:"🔥 "+m.best):
     objective(m.mode,t)+(m.mode===2?" "+m.chain+"/3":""))
   }
   if(done){latest.current.arrive(m.stars,result(m));return}
   if(!paused&&!(still&&preview))frame=requestAnimationFrame(loop)
  }
  frame=requestAnimationFrame(loop);
  function hide(){if(document.hidden&&!preview)latest.current.pause(true)}
  function key(e:KeyboardEvent){
   if(preview||paused||e.altKey||e.metaKey||e.ctrlKey)return;
   if(e.code==="KeyN"){if(!e.repeat)action(3);return}
   if(e.key==="Escape"){latest.current.pause(true);return}
   if(e.code==="Space"&&e.target instanceof HTMLButtonElement)return;
   if(!["ArrowLeft","ArrowRight","ArrowUp","Space"].includes(e.code))return;
   e.preventDefault();if(e.repeat)return;
   action(e.code==="ArrowLeft"?Math.max(-1,m.lane-1):e.code==="ArrowRight"?Math.min(1,m.lane+1):2)
  }
  window.addEventListener("keydown",key);document.addEventListener("visibilitychange",hide);
  return ()=>{disposed=true;cancelAnimationFrame(frame);window.removeEventListener("keydown",key);document.removeEventListener("visibilitychange",hide)}
 },[paused,preview,car,seed,r.zone,easy,r.boost,trail,t]);
 return <>
 <div className="rr-stage"><canvas width="960" height="720" ref={canvas} aria-label={t(tracks[r.zone][0],tracks[r.zone][1])} onPointerMove={e=>{
  if(!e.buttons||!e.currentTarget.hasPointerCapture(e.pointerId))return;
  const box=e.currentTarget.getBoundingClientRect();
  action(Math.max(-1,Math.min(1,Math.floor(3*(e.clientX-box.left)/box.width)-1)))
 }} onPointerDown={e=>{
  if(!preview)e.currentTarget.setPointerCapture(e.pointerId);
  const rect=e.currentTarget.getBoundingClientRect();action(Math.min(1,Math.max(-1,Math.floor(3*(e.clientX-rect.left)/rect.width)-1)))
 }}/>
 {preview?<div className="rr-versus">{t("Stunt Cup","Copa acrobática")}</div>:<div className="rr-hud"><b>⭐ <span ref={score}>{r.stars}</span></b><b ref={rank}>2/2</b><b>🏁 {r.at+1}/12</b></div>}
 {!preview&&<span className="rr-call" ref={call}>{objective(r.at%3,t)}</span>}
 {paused&&<div className="rr-overlay"><button onClick={()=>pause(false)}>▶ {t("Resume","Continuar")}</button></div>}</div>
 {!preview&&<><div className="rr-meter"><progress aria-label={t("Distance","Distancia")} ref={bar} max={length} value={0}/><div ref={enemy} className="rr-rival" aria-hidden="true">🏎️</div></div>
 <div className="rr-controls">{[t("Left","Izquierda"),t("Centre","Centro"),t("Right","Derecha")].map((s,i)=><button disabled={paused} key={s} aria-label={s} onClick={()=>action(i-1)}>{["◀","●","▶"][i]}</button>)}
 <button ref={fuel} disabled={paused} onClick={()=>action(3)}>⚡ Nitro</button>
 <button ref={jumpButton} disabled={paused} onClick={()=>action(2)}>↑ {t("Jump","Salta")}</button></div></>}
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
 const career=g.career||emptyFeats(),solved=g.solved??(g.wins||0)*12;
 const rewards=prizes(career,solved,t),trail=g.trail??0;
 function arrive(stars:number,feats:Feats=emptyFeats()){
  const total=combine(career,feats);
  const prize=prizes(total,solved,t).flatMap((x,i)=>x.open&&!rewards[i].open?[i]:[]);
  ping(feats.crowns?[523,659,784,1047]:[523,784]);
  save({...g,career:total,race:{...r,stats:combine(r.stats,feats),last:feats,prize,gate:true,stars:r.stars+stars}})
 }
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
  if(!end){save({...g,solved:solved+1,race:finished});return}
  ping([523,659,784,1047,1319]);
  save({...g,solved:solved+1,race:finished,wins:(g.wins||0)+1,best:{...g.best,[r.zone]:Math.max(g.best?.[r.zone]||0,12-r.miss.length)},records:{...g.records,[r.zone]:Math.max(g.records?.[r.zone]||0,r.stars)}})
 }
 const locked=!!g.race&&!done&&!browsing;
 return <div className="rr" ref={root}>
 <div className="rr-head"><button onClick={menu?exit:()=>{track(r.zone);garage(true)}}>‹ {menu?t("Back","Volver"):t("Garage","Garaje")}</button>
 <strong>{t(en,mx)}</strong>
 {live?<button onClick={()=>pause(!paused)}>{paused?"▶":"Ⅱ"} {paused?t("Resume","Seguir"):t("Pause","Pausa")}</button>:<button aria-label={t("Sound effects","Efectos")} aria-pressed={!g.quiet} onClick={()=>save({...g,quiet:!g.quiet})}>{g.quiet?"🔕":"🔔"}</button>}</div>
 {r.gate&&!menu&&!done&&!review.length&&r.last&&<div className="rr-result" role="status">
  <b>{r.last.wins?t("🏁 First place!","🏁 ¡Primer lugar!"):t("🏁 Finish","🏁 Meta")}</b>
  {!!r.last.tricks&&<b>↻ {r.last.tricks} × 360° · +{3*r.last.tricks} ⭐</b>}
  {r.last.crowns>0&&<b>👑 {r.stats?.crowns}/12</b>}
  {r.prize?.map(i=><b key={i}>✨ {t("New trail","Nueva estela")} · {rewards[i].name}</b>)}
 </div>}
 {menu?<><Road {...{t,car,easy,ping,pause,trail}} preview paused={false} r={fresh(zone,0)} arrive={()=>{}}/>
 {!locked?<select className="rr-lesson" aria-label={t("Race topic","Tema de la carrera")} value={lesson} onChange={e=>save({...g,lesson:Number(e.target.value)})}>
 <option value={-2}>{t("Track theme","Tema de la pista")} · {t(topics[suggested][0],topics[suggested][1])}</option>
 <option value={-1}>{t("My level · mixed practice","Mi nivel · práctica mixta")}</option>
 {topics.map(([a,m],i)=><option key={i} value={i}>{i+1}. {t(a,m)}</option>)}
 </select>:<strong>{r.topic!=null&&r.topic>=0?t(topics[r.topic][0],topics[r.topic][1]):t("Mixed practice","Práctica mixta")}</strong>}
 <button className="rr-go" onClick={start}>🏁 {locked?t("Resume","Seguir")+" "+r.at+"/12":browsing?t("Replace race and start","Reemplazar carrera y empezar"):t("Start your engines!","¡Arranca motores!")}</button>
 {browsing&&<small>{t("Starting a new race replaces your unfinished cup.","Al empezar otra carrera se reemplaza tu copa sin terminar.")}</small>}
 <small>{t("Tap or drag to steer. Blue ramps launch you. Tap Spin in the air to grab stars like a magnet! Jump through rings and use Nitro to pass.","Toca o desliza para manejar. Las rampas azules te lanzan. ¡Toca Gira en el aire para atraer estrellas! Salta por los aros y usa Nitro para rebasar.")}</small>
 <Voice key={intro} text={intro} t={t} flight/>
 {!locked&&<div className="rr-row rr-tracks">{tracks.map(([a,m],i)=><button key={a} aria-pressed={zone===i} onClick={()=>track(i)}>{t(a,m)}{g.best?.[i]!=null?" 🏆":""}</button>)}</div>}
 <div className="rr-row rr-cars">{paint.map((_,i)=><button key={i} aria-label={t(names[i][0],names[i][1])} aria-pressed={car===i} onClick={()=>save({...g,car:i})}><i style={{backgroundPosition:(i%2?"100%":"0%")+" "+(i<2?"0%":"100%")}}/>{t(names[i][0],names[i][1])}</button>)}
 <button onClick={()=>save({...g,easy:!easy})}>{easy?t("Cruise","Paseo"):t("Sport","Deportivo")}</button></div>
 <div className="rr-prizes">
 <strong>{t("Turbo trails","Estelas turbo")} · {rewards.filter(x=>x.open).length}/5</strong>
 <div>{rewards.map((x,i)=><button key={i} aria-pressed={trail===i} disabled={!x.open} onClick={()=>save({...g,trail:i})}>
 <span style={{background:"linear-gradient(100deg,"+trails[i].join(",")+")"}}/>{x.open?"":"🔒 "}{x.name}</button>)}</div>
 {rewards.map((x,i)=>!x.open&&<small key={i}>{x.name} · {x.goal}{i===4?" "+solved+"/12":""}</small>)}
 <small>🏁 {career.wins} · ⭕ {career.rings} · 🔥 {career.chain} · 👑 {career.crowns}</small>
 </div>
 {locked&&<button onClick={()=>browse(true)}>{t("Explore other tracks and topics","Explorar otras pistas y temas")}</button>}
 {browsing&&<button onClick={()=>{track(r.zone);browse(false)}}>{t("Keep my saved race","Conservar mi carrera guardada")} · {r.at}/12</button>}</>
 :done?<div className="rr-finish"><span>🏆</span><strong>{t("Cup won!","¡Ganaste la copa!")}</strong>
 {r.stats&&<div className="rr-podium"><b>👑 {r.stats.crowns}/12 {t("missions","misiones")}</b><p>🏁 {r.stats.wins} {t("race wins","victorias")} · ⭕ {r.stats.rings} · 🔥 {r.stats.chain} · ↻ {r.stats.tricks??0}</p></div>}
 {solved>=12&&solved<24&&<button aria-pressed={trail===4} onClick={()=>save({...g,trail:4})}>🌈 {trail===4?t("Rainbow equipped","Arcoíris equipado"):t("Equip rainbow trail","Usar estela arcoíris")}</button>}
 <Voice text={win} t={t} flight/>
 <p>⭐ {r.stars} · {12-r.miss.length}/12 {t("without help","sin ayuda")}</p>
 {r.miss.length>0&&r.review===undefined&&<button onClick={()=>update({review:r.miss,gate:true})}>🔁 {t("Practise","Repasar")} · {r.miss.length}</button>}
 {r.review&&<small>✓ {t("Review complete","Repaso completo")}</small>}
 <button className="rr-go" onClick={()=>{track((r.zone+1)%3);garage(true)}}>{t("Next track","Siguiente pista")} →</button></div>
 :r.gate&&r.topic!=null&&r.topic>=0?<WordGate key={"v"+at+"-"+review.length} {...{t,ping,next,at}} q={topicQuestion(r.topic,r.seed,at)} practice={!!review.length} helped={r.miss.includes(at)&&!review.length} miss={()=>{if(!r.miss.includes(at))update({miss:[...r.miss,at]})}}/>
 :r.gate?<Gate key={at+"-"+review.length} {...{t,ping,next}} q={question(b,r.seed,at)} at={at} helped={r.miss.includes(at)&&!review.length} practice={!!review.length} miss={()=>{if(!r.miss.includes(at))update({miss:[...r.miss,at]})}}/>
 :<Road key={r.at} {...{t,car,easy,ping,r,paused,pause,trail,arrive}} preview={false}/>}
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
