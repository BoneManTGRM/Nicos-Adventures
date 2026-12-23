import {Booth} from "./Booth";
import {useRef,useState} from "react";
import {mix,type T} from "./academyBank";
import Voice from "./EnglishSound";
import {movies} from "./reelData";
import {useChimes} from "./sky";
import "./film.css";

export type Shelf={again?:number[];best?:Record<number,number>;mute?:boolean};
type Base={shelf?:Shelf;t:T};
const frame=(n:number)=>({backgroundPosition:(n%3)*50+"% "+Math.floor(n/3)*50+"%"});
const heading=(t:T)=>t("Nico’s Story Studio","Cine de Nico");
export function FilmDoor({t,shelf={},launch}:Base&{launch:()=>void}){
 return <button className="fm-door" onClick={launch}><i style={frame(0)}/><span>{heading(t)}<small>{t("Choose the ending","Elige el final")} · {Object.keys(shelf.best||{}).length}/12</small></span></button>
}
export default function Film({t,shelf={},save,exit}:Base&{save:(s:Shelf)=>void;exit:()=>void}){
 const [film,select]=useState(-1),[path,branch]=useState<number[]>([]),[part,step]=useState(0);
 const [won,win]=useState(false),[hint,show]=useState(false),[missed,miss]=useState(false),[score,earn]=useState(0);
 const [wrong,reject]=useState(-1),[built,build]=useState<number[]>([]),[seed,random]=useState(0);
 const [booth,dub]=useState(-1),[review,practice]=useState<number[]>([]);
 const again=shelf.again||[];
 const top=useRef<HTMLDivElement>(null),ping=useChimes(!!shelf.mute);
 const scene=path.length,id=film*4+(path[0]||0)*2+(path[1]||0);
 const movie=movies[Math.max(0,film)],row=movie.scenes[scene===0?0:scene===1?1+path[0]:3+id%4];
 const [line,mx,target,,,question]=row,words=line.split(" "),final=part===3&&scene===2;
 const options=part===0?row.slice(2,5):part===1?words:row.slice(6);
 const order=mix(options.map((_,j)=>j),seed+scene*13+part);
 if(order.every((v,i)=>v===i))order.push(order.shift()!);
 function reset(){
  build([]);reject(-1);show(false);miss(false);win(false);
  top.current?.scrollIntoView({block:"start"})
 }
 function openBooth(n:number){dub(n);reset()}
 function drill(q:number[]){
  practice(q);
  if(!q.length){start(-1);return}
  const k=q[0],j=Math.floor(k/21),r=Math.floor(k%21/3);
  select(j);branch(r===0?[]:r<3?[r-1]:[Math.floor((r-3)/2),(r-3)%2]);step(k%3);earn(0);reset()
 }
 function start(i:number){practice([]);select(i);branch([]);step(0);earn(0);random(Math.floor(Math.random()*10000));reset()}
 const key=film*21+(scene===0?0:scene===1?1+path[0]:3+id%4)*3+part;
 function flag(){
  miss(true);
  if(!again.includes(key))save({...shelf,again:[...again,key]})
 }
 function answer(i:number){
  if(won||built.includes(i))return;
  if(part===1?words[i]!==words[built.length]:i!==0){
   flag();reject(i);ping([349,294]);return
  }
  reject(-1);
  if(part===1){
   build([...built,i]);
   if(built.length+1<words.length){ping([440+45*built.length]);return}
  }
  const n=score+Number(!missed);
  earn(n);win(true);ping([523,659,784]);
  // Shared opening and middle scenes each have one review entry.
 
  const pending=again.filter(x=>x!==key);
  if(missed)pending.push(key);
  save({...shelf,again:pending,best:!review.length&&scene===2&&part===2?{...shelf.best,[id]:Math.max(shelf.best?.[id]||0,n)}:shelf.best})
 }
 function go(){
  if(review.length){drill(review.slice(1));return}
  if(scene===2&&part===2)ping([392,523,659,784,1047]);
  step(part+1);reset()
 }
 const marks=(i:number)=>[0,1,2,3].map(j=>shelf.best?.[i*4+j]!==undefined?"★":"☆").join(" ");
 return <div className="fm" ref={top}>
 {booth>=0?<Booth key={booth} id={booth} t={t} back={()=>{dub(-1);start(-1)}}/>:<>
 <div className="fm-head"><button onClick={()=>film<0?exit():start(-1)}>‹ {film<0?t("Back","Volver"):t("Films","Cine")}</button>
 <strong>{film<0?heading(t):review.length?t("Review","Repaso")+" · "+review.length:"⭐ "+score+"/9"}</strong>
 <button aria-label={t("Sound effects","Efectos")} aria-pressed={!shelf.mute} onClick={()=>save({...shelf,mute:!shelf.mute})}>{shelf.mute?"🔕":"🔔"}</button></div>
 {film<0?<><p>{t("Listen, build sentences and choose what happens. Find four endings in each film!","Escucha, arma oraciones y decide qué pasa. ¡Encuentra cuatro finales en cada película!")}</p>
 {!!again.length&&<button className="fm-main fm-fix" onClick={()=>drill(again)}>↻ {t("Retry tricky clues","Repasar pistas difíciles")} · {again.length}</button>}
 <button className="fm-record" onClick={()=>openBooth(0)}>🎙 {t("Try the voice studio","Probar el estudio de voz")}</button>
 {!!Object.keys(shelf.best||{}).length&&<details><summary>🎬 {t("My endings","Mis finales")} · {Object.keys(shelf.best||{}).length}/12</summary>
 <div className="fm-endings">{Object.entries(shelf.best||{}).map(([key,n])=>{
 const m=movies[Math.floor(+key/4)];
 return <button key={key} onClick={()=>openBooth(+key)}>🎙 {t(m.title[0],m.title[1])} · {+key%4+1} · ⭐ {n}/9</button>
 })}</div></details>}
 {movies.map((m,i)=><button key={i} className="fm-poster" onClick={()=>start(i)}><i style={frame(i*3)}/><span>{t(m.title[0],m.title[1])}<small>{marks(i)}</small></span>▶</button>)}</>:<>
 <div className="fm-art" key={film*3+scene} style={frame(film*3+scene)}><strong>{t(movie.title[0],movie.title[1])} · {scene+1}/3</strong></div>
 {final?<><strong>🎬 {t("Ending","Final")} {id%4+1}/4 · {marks(film)}</strong>
 <p lang="en">{movie.ends[id%4][0]}</p><Voice text={movie.ends[id%4][0]} t={t}/>
 <details><summary>Español</summary>{movie.ends[id%4][1]}</details>
 <button className="fm-record" onClick={()=>openBooth(id)}>🎙 {t("Voice this ending","Grabar este final")}</button>
 <button className="fm-main" onClick={()=>start(film)}>{t("Try a different path","Prueba otro camino")}</button>
 <button onClick={()=>start((film+1)%3)}>{t("Next film","Siguiente película")} ▶</button></>:part===3?<><strong>{t("You direct! What happens next?","¡Tú diriges! ¿Qué sigue?")}</strong>
 {[0,1].map(i=>{
 const choice=movie.paths[scene*2+i],k=film*4+(scene===0?i*2:path[0]*2+i);
 const stars=[k,...(scene===0?[k+1]:[])].filter(j=>shelf.best?.[j]!==undefined).length;
 return <button className="fm-main" key={i} onClick={()=>{branch([...path,i]);step(0);reset()}}>{choice[0]} · {stars}/{scene===0?2:1} ★<small>{choice[1]}</small></button>
 })}</>:<>
 <strong>{[t("Listen for the missing word","Escucha la palabra que falta"),t("Build the sentence","Arma la oración"),t("Solve the clue","Resuelve la pista")][part]}</strong>
 <p lang="en">{won?line:part===0?line.replace(target,"____"):part===1?built.map(i=>words[i]).join(" ")+" ___":question}</p>
 <Voice text={part===2&&!won?question:line} t={t}/>
 {won?<><strong role="status">✓ {part===2?row[6]:mx}</strong>
 <button className="fm-main" onClick={go}>{review.length?t("Continue","Continuar"):part===2?t("Roll film","¡Acción!"):t("Next","Siguiente")} ▶</button></>:<>
 <div className="fm-pieces">{order.map(i=><button lang="en" key={i} data-wrong={wrong===i} disabled={built.includes(i)} onClick={()=>answer(i)}>{options[i]}</button>)}</div>
 {wrong>=0&&<span role="status">{t("Try another piece.","Prueba otra opción.")}</span>}
 {hint?<strong>{line}<br/>{mx}</strong>:<button onClick={()=>{flag();show(true)}}>💡 {t("Show the line","Ver la frase")}</button>}</>}
 </>}</>}</>}
 </div>
}
