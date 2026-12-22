import {useState} from "react";
import {mix,type T} from "./academyBank";
import {Hear} from "./AcademyAudio";

type Scene={text:string;words:{en:string;mx:string}[]};
export function pieces(text:string){
 const line=text.match(/[^.!?]+[.!?]+[’”"]?/g)?.map(s=>s.trim()).find(s=>s.split(/\s+/).length>=4)||text;
 const words=line.trim().split(/\s+/),size=Math.ceil(words.length/8);
 return Array.from({length:Math.ceil(words.length/size)},(_,i)=>words.slice(i*size,i*size+size).join(" "));
}
export default function StarFlight({t,scene,seed,award,leave}:{t:T;scene:Scene;seed:number;award:(stars:number)=>void;leave:()=>void}){
 const [stage,set]=useState(0),[chosen,choose]=useState(-1),[used,put]=useState<number[]>([]),[help,hint]=useState(false),[stars,collect]=useState(0),[message,say]=useState(""),[attempt,replay]=useState(0);
 const parts=pieces(scene.text),sentence=parts.join(" "),words=scene.words;
 const targets=mix([0,1,2,3],seed+attempt),word=words[targets[0]];
 const items=stage===0?words.map(v=>v.mx):stage===1?[...word.en]:parts;
 const order=mix(items.map((_,i)=>i),seed+attempt*13+stage*7);
 if(order.every((x,i)=>items[x]===items[i]))order.push(order.shift()!);
 const done=used.length===items.length;
 function tap(i:number){
  if(stage===0&&chosen<0){say(t("Pick an English word first.","Elige primero una palabra en inglés."));return}
  const correct=stage===0?items[chosen]:items[used.length];
  if(items[i]!==correct){say(t("Try another tile.","Prueba otra ficha."));return}
  put([...used,i]);choose(-1);say(stage===0?words[chosen].en+" · "+items[i]:"");
  if(used.length+1===items.length){
   const total=stars+Number(!help);collect(total);if(stage===2)award(total);
  }
 }
 function next(){put([]);say("");hint(false);choose(-1);set((stage+1)%3);if(stage===2){collect(0);replay(attempt+1)}}
 return <article className="sf">
 <div className="sf-sky"><b>{t("Star flight","Vuelo estelar")} · {stage+1}/3</b><span>★ {stars}</span>
 <div className="sf-track" aria-hidden="true"><i style={{left:((stage+used.length/items.length)*27)+"%"}}>🚀</i>🪐</div></div>
 <h4>{[t("Match English and Spanish","Une inglés y español"),t("Build the word","Forma la palabra"),t("Rebuild Nico’s sentence","Arma la oración de Nico")][stage]}</h4>
 {!done&&stage===0&&<div className="sf-pairs">{words.map((v,i)=><div key={i}>
 <button lang="en" aria-pressed={chosen===i} disabled={used.includes(i)} onClick={()=>{choose(i);say("")}}>{used.includes(i)?"✓ ":""}{v.en}</button>
 <button lang="es" disabled={used.includes(order[i])} onClick={()=>tap(order[i])}>{used.includes(order[i])?"✓ ":""}{items[order[i]]}</button>
 </div>)}</div>}
 {stage>0&&<>{stage===1&&<strong>{word.mx}</strong>}
 <Hear key={stage} t={t} lines={[stage===1?word.en:sentence]}/>
 <div className="sf-answer" aria-live="polite">{used.map(i=>items[i]).join(stage===1?"":" ")||t("Tap the tiles below.","Toca las fichas de abajo.")}</div>
 {!done&&<div className="ac-row">{order.map(i=><button key={i} disabled={used.includes(i)} onClick={()=>tap(i)}>{items[i]}</button>)}</div>}</>}
 <small role="status">{message}</small>
 {done?<><h4>{stage===2?t("You landed!","¡Aterrizaste!"):t("Stage cleared!","¡Etapa superada!")}</h4>
 {stage===2&&<><p>{t("Stages without hints","Etapas sin pistas")} · {stars}/3</p><button className="ac-main" onClick={leave}>{t("Back to worlds","Volver a mundos")}</button></>}
 <button onClick={next}>{stage===2?t("Play again","Jugar otra vez"):t("Next stage","Siguiente etapa")} →</button></>:<>
 {stage>0&&<button onClick={()=>hint(true)}>{t("Show a hint","Ver una pista")}</button>}
 {help&&<strong>{stage===1?word.en:sentence}</strong>}
 </>}
 </article>
}
