import {useState,type ComponentType} from "react";
import {levels,levelOrder} from "./englishTrail";
import {routes} from "./questDeck";
import poster from "./questAtlas.webp";
import "./englishQuest.css";

type Translate=(a:string,b:string)=>string;
type Props={t:Translate; marks:Record<string,string>; award:(id:string)=>void; Voice:ComponentType<{t:Translate;text:string}>; lesson:(i:number)=>void};
const places=[["Treehouse","Casa del árbol"],["Dolphin Bay","Bahía Delfín"],["Dinosaur Canyon","Cañón Dino"],["Ice Cave","Cueva de hielo"],["Sky City","Ciudad del cielo"],["Moon Base","Base lunar"]];
const order=[...levelOrder,...Array.from({length:9},(_,i)=>i+11)];
const star=(route:number,n:number)=>"quest-"+route+"-"+n;
function mix(values:string[]){
 const a=values.slice();
 for(let i=a.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));
  [a[i],a[j]]=[a[j],a[i]];
 }
 if(a.every((x,i)=>x===values[i]))a.push(a.shift()!);
 return a;
}
export default function EnglishQuest(props:Props){
 const {marks,t,lesson}=props;
 const name=(i:number)=>levels[i]||(i<17?t("Primary","Primaria"):t("Lower Secondary","Secundaria"))+" · "+t("Stage ","Etapa ")+(i-10);
 const points=(i:number)=>Array.from({length:18},(_,n)=>marks[star(i,n)]==="done").filter(Boolean).length;
 const first=(i:number,start=0,len=18)=>{
  for(let n=start;n<start+len;n++)if(marks[star(i,n)]!=="done")return n;
  return start;
 };
 const [route,setRoute]=useState(()=>order.find(i=>points(i)>0&&points(i)<18)??order.find(i=>points(i)<18)??0);
 const [n,setN]=useState(()=>first(route));
 const [round,replay]=useState(0);
 const world=Math.floor(n/3),total=points(route);
 function move(next:number){setN(next);replay(v=>v+1)}
 function select(i:number){setRoute(i);move(first(i))}
 return <div className="eq">
 <select value={route} aria-label={t("Adventure level","Nivel de aventura")} onChange={e=>select(Number(e.target.value))}>
 {[order.slice(0,11),order.slice(11)].map((list,j)=><optgroup key={j} label={j?t("School stages","Etapas escolares"):t("English levels","Niveles de inglés")}>
 {list.map(i=><option key={i} value={i}>{name(i)} · ★ {points(i)}/18</option>)}</optgroup>)}</select>
 <div className="eq-view" style={{backgroundImage:"url("+poster+")",backgroundPosition:(world%2?"right":"left")+" "+Math.floor(world/2)*50+"%"}}>
 <strong>{t(places[world][0],places[world][1])}</strong>
 <b aria-label={t("Stars","Estrellas")}>★ {total}/18</b>
 <div className="eq-rail"><span style={{width:total/18*100+"%"}}/></div>
 </div>
 <div className="eq-map">{places.map(([en,mx],i)=><button key={i} aria-pressed={world===i} onClick={()=>move(first(route,i*3,3))}>
 {t(en,mx)}<span>{[0,1,2].map(k=>marks[star(route,i*3+k)]==="done"?"★":"☆").join("")}</span></button>)}</div>
 <Play {...props} key={round} id={star(route,n)} index={route*6+world} kind={n%3} next={()=>move(n===17?first(route):(n+1))} complete={total===18} advance={()=>select(order[(order.indexOf(route)+1)%order.length])}/>
 {route<11&&<button onClick={()=>lesson(route)}>{t("Try the lessons","Ir a las lecciones")} · {name(route)} →</button>}
 </div>;
}
function Play({id,index,kind,t,award,Voice,next,complete,advance}:Props&{id:string;index:number;kind:number;next:()=>void;complete:boolean;advance:()=>void}){
 const {word,clue,parts}=routes[index];
 const target=kind===0?[word]:kind===1?[...word]:parts;
 const [tiles]=useState(()=>mix(kind?target:[word,routes[index-index%6+(index+1)%6].word,routes[index-index%6+(index+3)%6].word]));
 const [used,pick]=useState<number[]>([]),[wrong,miss]=useState(-1),[hint,help]=useState(false);
 const done=used.length===target.length;
 const speech=kind===0?clue:kind===1?word:parts.join(" ");
 function tap(i:number){
  if(tiles[i]!==target[used.length]){miss(i);help(true);return}
  pick([...used,i]);miss(-1);help(false);
  if(used.length+1===target.length)award(id);
 }
 return <div className="ep-card">
 <small>{kind+1}/3 · {[t("Solve the clue","Resuelve la pista"),t("Spell the word","Forma la palabra"),t("Build the sentence","Arma la oración")][kind]}</small>
 <h3 lang="en">{kind===0?clue:kind===1?target.map((c,i)=>i<used.length?c:"_").join(" "):parts.slice(0,used.length).join(" ")+(done?"":" …")}</h3>
 {kind===1&&<p lang="en">{clue}</p>}
 <Voice text={speech} t={t}/>
 {done?<div className="eq-win" role="status">
 <strong>★ {complete?t("All six worlds complete!","¡Completaste los seis mundos!"):t("You got it!","¡Lo lograste!")}</strong>
 <p lang="en">{kind===0?word:kind===1?clue:parts.join(" ")}</p>
 <button className="ep-next" onClick={complete?advance:next}>{complete?t("Play next level →","Siguiente nivel →"):kind===2?t("Travel on →","Seguir viajando →"):t("Next challenge →","Siguiente reto →")}</button>
 </div>:<>
 <div className="eq-tiles" lang="en">{tiles.map((x,i)=><button key={i} disabled={used.includes(i)} className={wrong===i?"ep-wrong":hint&&kind!==0&&x===target[used.length]&&!used.includes(i)?"eq-tip":""} onClick={()=>tap(i)}>{x}</button>)}</div>
 <div role="status">{wrong!==-1&&<strong>{t("Try another tile! ","¡Prueba otra ficha! ")}</strong>}
 {hint?<span>{kind===0?t("Starts with ","Empieza con "):t("Next tile • ","Siguiente ficha • ")}<b lang="en">{kind===0?word.slice(0,Math.min(3,word.length-1)):target[used.length]}</b></span>:<button onClick={()=>help(true)}>{t("Give me a hint","Dame una pista")}</button>}</div>
 </>}
 </div>;
}
