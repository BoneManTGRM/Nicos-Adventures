import Orbit,{Sprite,animal} from "./Orbit";
import {useState} from "react";
import {mix,type T} from "./academyBank";
import {cards,topics} from "./wordTrips";
import {useClips} from "./tripAudio";
import {useChimes} from "./sky";
import "./rescue.css";

type Flight={done:number[];retry:number[]};
export type RescueBook={best?:Record<number,number>;pilot?:number;topic?:number;mode?:number;quiet?:boolean;routes?:Record<number,Flight>};
const crewId=(topic:number,n:number)=>(topic*5+n)%8;
const empty=():Flight=>({done:[],retry:[]});
const all=Array.from({length:8},(_,i)=>i);
export function puzzle(topic:number,n:number,mode:number,seed:number){
 const id=topic*4+n%4,example=Math.floor(n/4);
 const [en,mx]=cards[id].examples[example];
 const words=en.trim().split(/\s+/);
 const size=mode===0?Math.ceil(words.length/4):1;
 const pieces:string[]=[];
 for(let i=0;i<words.length;i+=size)pieces.push(words.slice(i,i+size).join(" "));
 const order=mix(pieces.map((_,i)=>i),seed+topic*8+n);
 if(order.every((j,i)=>pieces[j]===pieces[i]))order.push(order.shift()!);
 return {en,mx,id,example,pieces,order}
}
export function record(f:Flight,n:number,help:boolean):Flight{
 const done=f.done.includes(n)?f.done:[...f.done,n];
 const retry=f.retry.filter(i=>i!==n);
 if(help)retry.push(n);
 return {done,retry}
}
function counts(book:RescueBook={}){
 const routes=Object.values(book.routes||{});
 const stars=routes.reduce((sum,x)=>sum+x.done.length,0);
 const review=routes.reduce((sum,x)=>sum+x.retry.length,0);
 return {stars,review}
}
export function RescueDoor({t,go,book}:{t:T;go:()=>void;book?:RescueBook}){
 return <button className="rs-door" onClick={go}><Sprite id={1}/><span>{t("Rocket Rescue","Rescate espacial")}<small>{t("Build sentences • Fly with pets","Arma oraciones • Vuela con mascotas")}</small></span><b>⭐ {counts(book).stars} ▸</b></button>
}
export function RescueReport({t,book}:{t:T;book:RescueBook}){
 const {stars,review}=counts(book);
 return <details><summary>🚀 {t("Rocket Rescue","Rescate espacial")} · {stars}/{cards.length*2}</summary>
 <p>{t("Built without help on the latest try","Sin ayuda en el último intento")} · {stars-review} · {t("To review","Para repasar")} · {review}</p>
 {Object.entries(book.routes||{}).map(([i,f])=><p key={i}>{t(topics[+i][0],topics[+i][1])} · {f.done.length}/8 · ↻ {f.retry.length} · ✨ {book.best?.[+i]??0}/40</p>)}</details>
}
type Props={book?:RescueBook;t:T;beginner:boolean;save:(x:RescueBook)=>void;exit:()=>void};
export default function Rescue({book={},t,beginner,save,exit}:Props){
 const topic=book.topic??0,mode=book.mode??(beginner?0:1);
 const route=book.routes?.[topic]??empty();
 const [round,set]=useState<{queue:number[];at:number;seed:number}|null>(null);
 const [slow,speed]=useState(false);
 const ping=useChimes(!!book.quiet);
 const title=t("Rocket Rescue","Rescate espacial");
 function play(queue:number[]){set({queue,at:0,seed:Math.floor(Math.random()*100000)})}
 const pending=all.filter(i=>!route.done.includes(i));
 const total=counts(book);
 const pet=(n:number)=>crewId(topic,n);
 const crew=new Set(Object.entries(book.routes||{}).flatMap(([j,f])=>f.done.map(k=>crewId(+j,k))));
 const [flying,fly]=useState(false);
 const pilot=book.pilot??[...crew][0]??0;
 const best=book.best?.[topic]??0;
 const [resume,skip]=useState(false);
 const n=round?.queue[round.at];
 return <div className="rs">
 <div className="rs-row"><button onClick={()=>{fly(false);skip(false);round?set(null):exit()}}>‹ {round?t("Map","Mapa"):t("Back","Volver")}</button><strong>{title}</strong>
 <button aria-label={t("Sound effects","Efectos de sonido")} aria-pressed={!book.quiet} onClick={()=>save({...book,quiet:!book.quiet})}>{book.quiet?"🔕":"🔔"}</button></div>
 {flying?<Orbit {...{t,topic,pilot,ping,best}} finish={points=>save({...book,best:{...book.best,[topic]:Math.max(best,points)}})} leave={()=>{fly(false);if(resume&&round)set({...round,at:round.at+1});skip(false)}}/>:round&&n!=null?<Mission takeoff={()=>{skip(true);fly(true)}} key={round.seed+"-"+round.at} {...{topic,n,mode,t,ping,slow,speed}} pet={pet(n)} seed={round.seed} label={round.at+1+" / "+round.queue.length}
 finish={help=>save({...book,pilot:book.pilot??pet(n),routes:{...book.routes,[topic]:record(route,n,help)}})}
 next={()=>set({...round,at:round.at+1})}/>:<>
 <div className="rs-sky"><strong>{round?t("Mission complete!","¡Misión cumplida!"):t("Rescue the space pets","Rescata a las mascotas")}</strong>
 <div className="rs-pets">{all.map(i=><button key={i} disabled={!crew.has(pet(i))} aria-label={animal(pet(i),t)} aria-pressed={crew.has(pet(i))&&pilot===pet(i)} onClick={()=>save({...book,pilot:pet(i)})}><Sprite id={pet(i)}/><small>{route.done.includes(i)?"⭐":crew.has(pet(i))?"✓":"🔒"}</small></button>)}</div>
 {crew.size>0&&<div>{t("Choose a copilot","Elige copiloto")} · {animal(pilot,t)} · {crew.size}/8</div>}
 <b>{route.done.length}/8 · ⭐ {total.stars}/{cards.length*2}</b></div>
 <select aria-label={t("Rescue topic","Tema del rescate")} value={topic} onChange={e=>{set(null);save({...book,topic:+e.target.value})}}>
 {topics.map(([a,b],i)=><option key={i} value={i}>{i+1}. {t(a,b)} · {book.routes?.[i]?.done.length??0}/8</option>)}</select>
 <div className="rs-row">{[t("Phrases","Frases"),t("Words","Palabras"),t("Expert","Experto")].map((s,i)=><button key={s} aria-pressed={mode===i} onClick={()=>save({...book,mode:i})}>{s}</button>)}</div>
 <p>{mode===2?t("Listen and type the whole sentence.","Escucha y escribe toda la oración."):t("Listen and tap the tiles in order. Each sentence brings a pet home.","Escucha y toca las piezas en orden. Cada oración trae una mascota a casa.")}</p>
 {crew.size>0&&<button onClick={()=>fly(true)}>🚀 {t("Star Run","Vuelo estelar")} · ✨ {best}/40</button>}
 {!!route.retry.length&&<button onClick={()=>play([...route.retry])}>↻ {t("Try again without help","Intenta sin ayuda")} · {route.retry.length}</button>}
 {pending.length?<button className="rs-go" onClick={()=>play(pending)}>🚀 {route.done.length?t("Continue","Continuar"):t("Launch","Despegar")} · {pending.length}</button>:<>
 <button className="rs-go" onClick={()=>{set(null);save({...book,topic:(topic+1)%topics.length})}}>{t("Next planet","Siguiente planeta")} →</button>
 <button onClick={()=>play(all)}>{t("Play again","Jugar de nuevo")}</button></>}
 </>}
 </div>
}
export const normalize=(s:string)=>s.toLowerCase().replace(/[’‘]/g,"'").replace(/[.,!?“”:;]/g,"").replace(/\s+/g," ").trim();
function Mission({takeoff,topic,n,mode,seed,pet,label,t,ping,slow,speed,finish,next}:{takeoff:()=>void;topic:number;n:number;mode:number;seed:number;pet:number;label:string;t:T;ping:(notes:number[])=>void;slow:boolean;speed:(v:boolean)=>void;finish:(help:boolean)=>void;next:()=>void}){
 const {en,mx,id,example,pieces,order}=puzzle(topic,n,mode,seed);
 const voice=useClips(id,slow,example);
 const [used,pick]=useState<number[]>([]),[tip,hint]=useState(false),[help,assist]=useState(false),[win,won]=useState(false);
 const [text,type]=useState(""),[wrong,miss]=useState(false),[spanish,show]=useState(false);
 const expert=mode===2;
 function success(){
  voice.stop();won(true);finish(help);ping([523,659,784,1047,1319])
 }
 function choose(i:number){
  if(win||used.includes(i))return;
  if(pieces[i]!==pieces[used.length]){miss(true);assist(true);return}
  miss(false);hint(false);pick([...used,i]);
  if(used.length+1===pieces.length)success();
  else if(!voice.active)ping([392+used.length*50])
 }
 const progress=win?1:expert?0:used.length/pieces.length;
 return <>
 <audio ref={voice.word} src={voice.wordSrc||undefined} preload="metadata" lang="en"/>
 <audio ref={voice.phrase} src={voice.src||undefined} preload="metadata" lang="en"/>
 <div className="rs-sky rs-flight" data-win={win}><b>{label} · {win?t("Rescued!","¡A salvo!"):cards[id].word}</b>
 <div className="rs-route"><span style={{left:progress*100+"%"}}><Sprite id={8}/></span><i><Sprite id={pet}/></i></div></div>
 <div className="rs-row">
 {voice.recording.error?<button onClick={voice.recording.retry}>{t("Retry audio","Reintentar audio")}</button>:<button disabled={!voice.src} onClick={()=>voice.play("sentence")}>{voice.active==="sentence"?t("◼ Stop","◼ Detener"):t("▶ Listen","▶ Escuchar")}</button>}
 <button aria-pressed={slow} onClick={()=>speed(!slow)}>{t("Slow","Lento")}</button>
 <button aria-pressed={spanish} onClick={()=>show(!spanish)}>{t("Spanish","Español")}</button></div>
 {voice.failed&&<p>{t("Try the recording again or use a hint.","Intenta de nuevo o usa una pista.")}</p>}
 <div className="rs-line" lang="en" aria-live="polite">{win?en:expert?"🎧":used.map(i=>pieces[i]).join(" ")+" ▰"}</div>
 {(spanish||win)&&<p lang="es-MX">{mx}</p>}
 {win?<><strong role="status">⭐ {cards[id].word} · {cards[id].mx}</strong>{voice.isolated.error?<button onClick={voice.isolated.retry}>↻ {t("Retry word","Reintentar palabra")}</button>:<button disabled={!voice.wordSrc} onClick={()=>voice.play("word")}>{voice.active==="word"?"◼":"🔊"} {cards[id].word}</button>}<button onClick={takeoff}>🚀 {t("Star Run","Vuelo estelar")} · {t("Bonus flight","Vuelo extra")}</button><button className="rs-go" onClick={next}>{t("Continue","Continuar")} →</button></>:<>
 {expert?<form onSubmit={e=>{e.preventDefault();if(normalize(text)===normalize(en))success();else{miss(true);assist(true)}}}>
 <input lang="en" autoComplete="off" spellCheck={false} aria-label={t("Your sentence","Tu oración")} placeholder={t("Type what you hear","Escribe lo que escuchas")} value={text} onChange={e=>type(e.target.value)}/>
 <button disabled={!text.trim()}>{t("Check","Revisar")}</button></form>:
 <div className="rs-tiles">{order.map(i=><button key={i} lang="en" data-hint={tip&&pieces[i]===pieces[used.length]} disabled={used.includes(i)} onClick={()=>choose(i)}>{pieces[i]}</button>)}</div>}
 <div role="status">{tip?(expert?en:t("Tap the gold tile.","Toca la pieza dorada.")):wrong?t("Listen again. You can use a hint!","Escucha otra vez. ¡Puedes pedir una pista!"):expert?t("Write what you hear.","Escribe lo que escuchas."):t("Tap in the order you hear.","Toca en el orden que escuchas.")}</div>
 <button onClick={()=>{assist(true);hint(true)}}>💡 {t("Hint","Pista")}</button></>}
 </>
}
