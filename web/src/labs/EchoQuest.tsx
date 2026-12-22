import {useState} from "react";
import EnglishSound from "./EnglishSound";
import {mix,soundTip,type T} from "./academyBank";
import {units} from "./islandBank";
import "./echo.css";

type Memory={due:number;stage:number};
type Flight={rescue?:boolean;words:string[];at:number;stars:number;helped?:boolean;solved?:boolean;typing:boolean};
export type EchoBook={pilot?:number;crew?:number[];memory:Record<string,Memory>;flight?:Flight;first:number;total:number;reviews:number};
const empty:EchoBook={memory:{},first:0,total:0,reviews:0};
const day=86400000;
export function lexicon(b:number){
 const pool=new Map<string,string>();
 for(const story of units[b])for(const {en,mx} of story.words){
  const word=en.toLowerCase();
  if(/^[a-z]+$/.test(word)&&!pool.has(word))pool.set(word,mx);
 }
 return pool;
}
export function itinerary(pool:Map<string,string>,book:EchoBook,size:number,now:number){
 const all=mix([...pool.keys()],book.total);
 const due=(w:string)=>book.memory[w]?.due??Infinity;
 const late=all.filter(w=>due(w)<=now).sort((a,b)=>due(a)-due(b));
 const fresh=all.filter(w=>!book.memory[w]);
 const early=all.filter(w=>book.memory[w]&&due(w)>now).sort((a,b)=>due(a)-due(b));
 return [...late,...fresh,...early].slice(0,size);
}
export function record(book:EchoBook,run:Flight,now:number):EchoBook{
 const key=run.words[run.at],old=book.memory[key],review=!!old&&old.due<=now;
 const win=!run.helped,stage=win?Math.min(5,(old?.stage||0)+1):0;
 const mark=win&&old&&!review?old:{stage,due:now+[0,1,3,7,14,30][stage]*day};
 return {...book,first:book.first+Number(win),total:book.total+1,reviews:book.reviews+Number(win&&review&&old.stage>0),
 memory:{...book.memory,[key]:mark},flight:{...run,stars:run.stars+Number(win),solved:true}};
}
export function EchoReport({book,t}:{book:EchoBook;t:T}){
 const marks=Object.values(book.memory);
 return <details><summary>🎧 {t("Echo Quest","Misión Eco")} · {book.first}/{book.total}</summary>
 <p>{t("Unaided first tries","Primeros intentos sin ayuda")} · {book.first}/{book.total}</p>
 <p>{t("Words practised","Palabras practicadas")} · {marks.length}<br/>
 {t("Successful delayed reviews","Repasos diferidos acertados")} · {book.reviews}</p>
 <p>{t("Due now","Para hoy")} · {Object.keys(book.memory).filter(w=>book.memory[w].due<=Date.now()).join(", ")||"—"}</p></details>
}
const pilots=["🦊","🐼","🐸","🐱"];
const friends=["🐣","🐧","🐙","🐬","🦄","🐉","🐝","🦋","🐢","🦕","🦖","🦁"];
function Rescue({t,pilot,id,finish}:{t:T;pilot:number;id:number;finish:()=>void}){
 const [lane,steer]=useState(1),[step,move]=useState(0);
 const path=mix([0,1,2],id+pilot);
 const target=path[step],won=step===3;
 const [message,say]=useState("");
 const directions=[t("Left","Izquierda"),t("Middle","Centro"),t("Right","Derecha")];
 return <div className="eq-rescue">
 <strong role="status">{won?t("Safe aboard!","¡A salvo a bordo!"):t("Fly through three stars to rescue","Pasa por tres estrellas para rescatar a")} {friends[id]}</strong>
 <div className="eq-sky" aria-hidden="true">
 <div className="eq-path">{won?"✨ ✨ ✨":Array.from({length:3},(_,i)=><span key={i}>{i===target?"⭐":"☁️"}</span>)}</div>
 <span className="eq-ship" style={{left:(lane*100/3+100/6)+"%"}}>{won?friends[id]:pilots[pilot]}🚀</span></div>
 {won?<button className="ac-main" onClick={finish}>{t("Add to crew","Sumar a la tripulación")} →</button>:<>
 <small aria-live="polite">{step}/3 · {message} {t("Aim for","Apunta a")} {directions[target]}</small>
 <div className="eq-row">{directions.map((label,i)=><button key={i} onClick={()=>{
 steer(i);if(i===target){move(step+1);say("✨")}else say(t("Try again!","¡Otra vez!"))
 }}>{["↖","↑","↗"][i]} {label}</button>)}</div>
 <button onClick={finish}>{t("Autopilot","Piloto automático")}</button></>}
 </div>
}

type Props={book?:EchoBook;b:number;t:T;save:(v:EchoBook)=>void;exit:()=>void};
export default function EchoQuest({book=empty,b,t,save,exit}:Props){
 const pool=lexicon(b),run=book.flight,now=Date.now();
 const [typing,type]=useState(b>=3);
 const due=Object.values(book.memory).filter(m=>m.due<=now).length;
 const pilot=book.pilot??0,crew=book.crew||[];
 const header=<div className="eq-head"><button onClick={exit}>← {t("Lessons","Lecciones")}</button><strong>🎧 {t("Echo Quest","Misión Eco")}</strong></div>;
 if(!run||run.at===run.words.length)return <section className="eq">{header}
 {run&&<strong role="status">🏆 {run.stars}/{run.at} · {t("without help","sin ayuda")}</strong>}
 <div className="eq-sky eq-intro"><span>{pilots[pilot]}🚀</span> <span>⭐ {friends[Math.floor(book.total/5)%friends.length]}</span></div>
 <strong>{t("Pick a pilot. Rescue a friend every five words!","¡Elige piloto y rescata a un amigo cada cinco palabras!")}</strong>
 <div className="eq-row">{pilots.map((p,i)=><button key={p} aria-pressed={pilot===i} onClick={()=>save({...book,pilot:i})}>{p}</button>)}</div>
 <small>{t("My crew","Mi tripulación")} · {crew.length}/{friends.length}</small>
 <div className="eq-crew">{friends.map((f,i)=><span key={i}>{crew.includes(i)?f:"☆"}</span>)}</div>
 <small>{pool.size} {t("words","palabras")} · {due} {t("due first","por repasar primero")}</small>
 <div className="eq-row">{[false,true].map(v=><button key={String(v)} aria-pressed={typing===v} onClick={()=>type(v)}>{v?t("Keyboard","Teclado"):t("Letter tiles","Letras móviles")}</button>)}</div>
 <strong>{t("How many words?","¿Cuántas palabras?")}</strong>
 <div className="eq-row">{[10,20,30].map(n=><button key={n} onClick={()=>save({...book,flight:{words:itinerary(pool,book,n,now),at:0,stars:0,typing}})}>{n} 🚀</button>)}</div>
 <small>{t("Missed words come back next flight. Then review after 1, 3, 7, 14 and 30 days.","Las palabras difíciles vuelven en el próximo vuelo. Después repasa en 1, 3, 7, 14 y 30 días.")}</small></section>;
 const word=run.words[run.at];
 const friend=(Math.floor(book.total/5)-1)%friends.length;
 function advance(){
  if(!run)return;
  const rescue=!run.rescue&&(run.at+1)%5===0;
  save({...book,crew:run.rescue&&!crew.includes(friend)?[...crew,friend]:crew,
   flight:rescue?{...run,rescue:true}:{...run,rescue:false,at:run.at+1,solved:false,helped:false}})
 }
 return <section className="eq">{header}
 <strong>{run.at+1}/{run.words.length} · ⭐ {run.stars}</strong>
 <div className="eq-map" aria-hidden="true">{["🌒","🪐","🌕","🌑","🌞","🌎"].slice(6-run.words.length/5).map((p,i)=><span key={i}>{run.at+Number(!!run.solved)>=(i+1)*5?p:Math.floor(run.at/5)===i?"🚀":"○"}</span>)}</div>
 {run.rescue?<Rescue t={t} pilot={pilot} id={friend} finish={advance}/>:<Challenge key={run.at} word={word} mx={pool.get(word)||""} run={run} t={t}
 help={()=>save({...book,flight:{...run,helped:true}})}
 solve={()=>save(record(book,run,Date.now()))}
 next={advance}/>}</section>
}
function Challenge({word,mx,run,t,help,solve,next}:{word:string;mx:string;run:Flight;t:T;help:()=>void;solve:()=>void;next:()=>void}){
 const [show,reveal]=useState(false);
 const [used,set]=useState<number[]>([]),[value,edit]=useState(""),[wrong,miss]=useState(false);
 const tiles=mix(word.split(""),word.length+run.at);
 if(tiles.join("")===word)tiles.reverse();
 function check(s:string){
  if(s.trim().toLowerCase()===word){solve();return}
  help();miss(true)
 }
 if(run.solved)return <>
 <strong className="eq-answer" role="status">✓ <span lang="en">{word}</span> · <span lang="es-MX">{mx}</span></strong>
 <EnglishSound key="repeat" text={word} t={t} flight/>
 <small>{t("Say it aloud. Can you use it in a sentence?","Dila en voz alta. ¿Puedes usarla en una oración?")}</small>
 <button className="ac-main" onClick={next}>{(run.at+1)%5===0?t("🚀 Rescue!","🚀 ¡Al rescate!"):t("Next","Siguiente")} →</button></>;
 return <>
 <small>{t("Listen, then spell the word.","Escucha y luego escribe la palabra.")}</small>
 <EnglishSound text={word} t={t} flight/>
 {show?<p lang="en">{word}</p>:<button onClick={()=>{help();reveal(true)}}>{t("Show script","Ver texto")}</button>}
 {run.typing?<form onSubmit={e=>{e.preventDefault();if(value.trim())check(value)}}>
 <input aria-label={t("Spell the word","Escribe la palabra")} lang="en" autoComplete="off" autoCorrect="off" autoCapitalize="none" spellCheck={false} value={value} onChange={e=>{edit(e.target.value);miss(false)}}/>
 <button disabled={!value.trim()}>{t("Check","Revisar")}</button></form>:<>
 <strong className="eq-answer" lang="en" aria-live="polite">{used.map(i=>tiles[i]).join("")+"·".repeat(word.length-used.length)}</strong>
 <div className="eq-row">{tiles.map((letter,i)=><button lang="en" key={i} disabled={used.includes(i)} onClick={()=>{
 if(letter!==word[used.length]){miss(true);help();return}
 miss(false);set([...used,i]);if(used.length+1===word.length)solve()
 }}>{letter}</button>)}</div></>}
 {wrong&&<strong role="status">{t("Try again","Intenta otra vez")} · {run.typing?t("Starts with","Empieza con"):t("Next letter","Siguiente letra")} <span lang="en">{word[used.length]}</span></strong>}
 {run.helped?<small>💡 <span lang="es-MX">{mx}</span> · {soundTip(word,t)}</small>:<button onClick={help}>{t("Hint","Pista")}</button>}
 </>
}
