import examples from "./radioExamples.json";
import {useRef,useState} from "react";
import {levels,levelOrder} from "./englishTrail";
import Voice from "./EnglishSound";
import art from "./rescueMilo.webp";
import cards from "./radioCards.json";
import "./miloClub.css";

type T=(en:string,es:string)=>string;
const islands=[
 ["Turtle Bay","Bahía Tortuga","🐢","Help the turtle get home.","Ayuda a la tortuga a volver a casa."],
 ["Canopy Camp","Campamento Selva","🦜","Take a message to the treehouse.","Lleva un mensaje a la casa del árbol."],
 ["Polar Lights","Luces polares","🐧","Light the way for the penguin.","Ilumina el camino del pingüino."],
 ["Moon Patrol","Patrulla lunar","🚀","Help the robot launch its rocket.","Ayuda al robot a lanzar su cohete."]
];
const spots:[string,number,number,string][] []=[
 [["turtle",74,62,"I have a green shell."],["bucket",14,73,"I am red. Fill me with sand."],["starfish",84,87,"I have five arms."],["boat",85,26,"I have a white sail."]],
 [["bird",23,16,"Look for blue and yellow feathers."],["bananas",87,76,"We are yellow fruit."],["treehouse",69,20,"Look for a wooden roof."],["bridge",55,65,"Walk on me to cross."]],
 [["penguin",83,52,"I have black and white feathers."],["lantern",63,66,"I shine in the dark."],["igloo",16,31,"I am a house made of snow."],["sled",36,85,"I slide across snow."]],
 [["robot",84,54,"I have bright blue eyes."],["rocket",12,27,"I have a pointed red nose."],["planet",78,13,"I have rings."],["helmet",44,21,"I keep Nico’s head safe."]]
];
function scene(w:number){
 return {backgroundImage:"url("+art+")",backgroundPosition:(w%2)*100+"% "+Math.floor(w/2)*100+"%"};
}
export function MiloBanner({t,open}:{t:T;open:()=>void}){
 return <button className="mc-intro" onClick={open}><span style={scene(0)}/><b>{t("Nico’s Rescue Club","Club de rescate de Nico")}<small>{t("Play a mission →","Juega una misión →")}</small></b></button>
}
type RecordCard={updated?:number;step:number;wins:number;retry:number[]};
type Log=Record<number,RecordCard>;
function load(key:string):Log{
 try{
  const data=JSON.parse(localStorage.getItem(key)||"{}");
  if(key&&data&&Object.values(data as Log).every(c=>Number.isInteger(c.step)&&c.step>=0&&c.step<6&&Number.isInteger(c.wins)&&Array.isArray(c.retry)))return data;
 }catch{/* session only */}
 return {};
}
function shuffle(a:string[]){
 const b=a.slice();
 for(let i=b.length-1;i>0;i--){const k=Math.floor(Math.random()*(i+1));[b[i],b[k]]=[b[k],b[i]]}
 return b;
}
const fresh=():RecordCard=>({step:0,wins:0,retry:[]});
type ClubProps={level:number;pick:(i:number)=>void;storage:string;t:T;leave:()=>void};
export default function MiloClub({level,pick,storage,t,leave}:ClubProps){
 const key=storage?storage+".milo1":"";
 const [log,update]=useState(()=>load(key)),[w,select]=useState(-1),[review,focus]=useState(-1);
 const root=useRef<HTMLDivElement>(null);
 const id=level*4+w,card=log[id]??fresh();
 const row=islands.map((_,i)=>log[level*4+i]??fresh());
 const recent=Object.keys(log).map(Number).filter(i=>i>=0&&i<cards.length&&log[i].step>0).sort((a,b)=>(log[b].updated??0)-(log[a].updated??0))[0];
 const wins=row.filter(v=>v.wins).length;
 const returnToTop=()=>{if(root.current && root.current.getBoundingClientRect().top<80)root.current.scrollIntoView({block:"start"})};
 function go(i:number,r=-1){select(i);focus(r);returnToTop()}
 function save(value:RecordCard){
  const next={...log,[id]:{...value,updated:Date.now()}};update(next);
  if(key)try{localStorage.setItem(key,JSON.stringify(next))}catch{/* no profile data leaves the device */}
 }
 return <div className="mc" ref={root}>
 <div className="mc-head"><button onClick={()=>w<0?leave():go(-1)}>‹ {w<0?t("Course","Curso"):t("Map","Mapa")}</button>
 <b>{t("Rescue Club","Club de rescate")}</b><span>★ {wins}/4</span></div>
 {w<0?<><select aria-label={t("Mission level","Nivel de misión")} value={level} onChange={e=>pick(+e.target.value)}>{levelOrder.map(i=><option key={i} value={i}>{levels[i]}</option>)}</select>
 {recent!==undefined&&<button className="ep-next" onClick={()=>{pick(Math.floor(recent/4));go(recent%4)}}>{t("Continue","Continuar")} · {t(islands[recent%4][0],islands[recent%4][1])} · {levels[Math.floor(recent/4)]} · {log[recent].step+1}/6 →</button>}
 <strong>{t("Choose a friend. Collect all four badges!","¡Elige un amigo y reúne las cuatro insignias!")}</strong>
 <div className="mc-grid">{islands.map(([en,es,icon],i)=><button key={en} onClick={()=>go(i)}>
 <span style={scene(i)}>{row[i].wins>0&&<b>★</b>}</span>{t(en,es)}
 <small>{row[i].step?t("Resume","Continuar")+" "+(row[i].step+1)+"/6":row[i].wins?icon+" "+t("Play again","Otra vez"):t("Start →","Empezar →")}</small>
 </button>)}</div>
 {row.some(v=>v.retry.length>0)&&<div className="mc-coach"><strong>{t("One more try with Nico","Otro intento con Nico")}</strong>{row.map((v,i)=>v.retry.length?<button key={i} onClick={()=>go(i,v.retry[0])}>{islands[i][2]} {t("Practise","Practicar")} · {v.retry.length}</button>:null)}</div>}
 <small>{t("My badges","Mis insignias")} · {Object.values(log).filter(c=>c.wins).length}/44</small>
 </>:<Round key={id+"."+review+"."+card.step+"."+card.wins} {...{id,w,t,card,save,go,review,returnToTop}}/>}
 </div>
}
type RoundProps={id:number;w:number;t:T;card:RecordCard;save:(v:RecordCard)=>void;go:(i:number,r?:number)=>void;review:number;returnToTop:()=>void};
function Round({id,w,t,card,save,go,review,returnToTop}:RoundProps){
 const [phrase,q,opts,sign,outcomes,say]=cards[id],chunks=phrase.split("/"),speech=chunks.join(" ");
 const [en,es,icon,goal,meta]=islands[w];
 const step=review<0?card.step:review;
 const [won,win]=useState(false),[miss,wrong]=useState(""),[help,hint]=useState(false),[built,build]=useState<string[]>([]),[word,type]=useState("");
 const [target]=useState(()=>review===0?(Math.floor(id/4)+Math.max(0,card.wins-1))%4:(Math.floor(id/4)+card.wins)%4);
 const [noun,,,clue]=spots[w][target];
 const answer=(step===1?opts:outcomes).split("/");
 const [buttons]=useState(()=>{const b=shuffle(step===3?chunks:answer);if(step===3&&b.join(" ")===speech)b.push(b.shift()!);return b});
 const letters=speech.replace(/[.,!?]/g,"").split(" ").filter(v=>v.length>=3).sort((a,b)=>b.length-a.length);
 const missing=letters[card.wins%Math.min(letters.length,3)];
 const [tiles]=useState(()=>shuffle(Array.from(missing.toLowerCase())));
 const rescued=[t("The turtle is back in the waves!","¡La tortuga volvió al mar!"),t("The treehouse got your message!","¡El mensaje llegó a la casa del árbol!"),t("The penguin found the way home!","¡El pingüino encontró su casa!"),t("The rocket is on its way home!","¡El cohete va de regreso a casa!")];
 const steps=[t("Find it","Encuentra"),t("Radio","Radio"),t("Read","Lee"),t("Build","Arma"),t("Spell","Deletrea"),t("Speak","Habla")];
 const assisted=miss!==""||help;
 function tryAgain(message:string){
  wrong(message);
  if(!card.retry.includes(step))save({...card,retry:[...card.retry,step]});
 }
 function finish(){
  win(true);
  if(!assisted)save({...card,retry:card.retry.filter(x=>x!==step)});
 }
 function next(){
  if(review>=0){go(-1);return}
  if(step===5){save({...card,wins:card.wins+1,step:0});go(-1);return}
  save({...card,step:step+1});returnToTop();
 }
 const model=step===0?clue:step===2?sign:step===5?say:speech;
 return <article className="mc-turn">
 <div className="mc-bar"><strong>{icon} {t(en,es)}</strong><span>{steps[step]} · {step+1}/6</span></div>
 <div className="mc-progress" aria-hidden>{steps.map((x,i)=><i key={x} className={i<step||i===step&&won?"fill":i===step?"now":""}/>)}</div>
 {step===0&&!won&&<><small>{t(goal,meta)}</small><b lang="en">Find the {noun}!</b><Voice t={t} text={"Find the "+noun+"!"}/></>}
 <div className={'mc-art '+(step===0&&!won||won&&step===5?'mc-big':'')} style={scene(w)}>
 {step===0&&!won&&spots[w].map(([name,x,y],i)=><button key={name} aria-label={name} style={{left:x+"%",top:y+"%"}} className={assisted&&i===target?"mc-glow":""} onClick={()=>i===target?finish():tryAgain(clue)}>+</button>)}
 {won&&<span className="mc-star">{step===5?icon:"★"}</span>}</div>
 {won?<div className="mc-reward" role="status"><h3>{step===5&&review<0?t("Rescue complete!","¡Rescate completo!"):t("You got it!","¡Lo lograste!")}</h3>
 <strong>{step===0?noun:step===2?answer[0]:step===5&&review<0?rescued[w]:speech}</strong>
 {step!==2&&<Voice text={step===5?examples[id]:speech} t={t}/>}
 <button className="ep-next" onClick={next}>{review>=0?t("Back to map","Volver al mapa"):step===5?t("Collect badge →","Guardar insignia →"):t("Next →","Siguiente →")}</button></div>:<>
 {(step===1||step===3||step===4)&&<Voice text={speech} t={t}/>}
 {step===1&&<strong lang="en">{q}</strong>}
 {step===2&&<><div className="ep-text" lang="en">{sign}</div><strong>{t("Which fits the message?","¿Qué opción va con el mensaje?")}</strong></>}
 {(step===1||step===2)&&buttons.map(v=><button key={v} lang="en" onClick={()=>v===answer[0]?finish():tryAgain(step===1?speech:sign+" → "+answer[0])}>{v}</button>)}
 {step===3&&<><b>{t("Put the radio message in order.","Ordena el mensaje de radio.")}</b>
 <div className="ep-text" lang="en">{built.join(" ")} …</div>
 {buttons.map(x=>!built.includes(x)&&<button lang="en" key={x} onClick={()=>{
  if(x!==chunks[built.length])return tryAgain(t("Next part","Sigue")+" · "+chunks[built.length]);
  build([...built,x]);if(built.length===2)finish()
 }}>{x}</button>)}</>}
 {step===4&&<><strong lang="en">{speech.replace(missing,"_____")}</strong>
 <form onSubmit={e=>{e.preventDefault();if(word.trim().toLowerCase()===missing.toLowerCase())finish();else{
 const guess=word.trim().toLowerCase(),expected=missing.toLowerCase();
 const k=Array.from(expected).findIndex((c,i)=>guess[i]!==c);
 tryAgain(k<0?t("Check for extra letters.","Revisa si sobran letras."):t("Letter ","Letra ")+(k+1)+" · "+expected[k].toUpperCase());
 }}}>
 <input aria-label={t("Missing word","Palabra que falta")} value={word} placeholder={t("Tap letters or type","Toca letras o escribe")} autoComplete="off" spellCheck={false} autoCapitalize="off" onChange={e=>type(e.target.value)}/>
 <div className="mc-letters">{tiles.map((c,i)=><button type="button" key={i} onClick={()=>type(word+c)}>{c}</button>)}<button type="button" aria-label={t("Erase","Borrar")} onClick={()=>type(word.slice(0,-1))}>⌫</button></div>
 <button className="ep-next" disabled={!word.trim()}>{t("Check","Revisar")}</button></form></>}
 {step===5&&<><b>{t("Your turn on the radio!","¡Tu turno en la radio!")}</b><p lang="en">{say}</p>
 <Voice text={say} t={t}/>
 <small>{t("Say it to a friend or a toy. No microphone needed.","Díselo a un amigo o a un juguete. No necesitas micrófono.")}</small>
 <button onClick={finish} className="ep-next">{t("I said it!","¡Lo dije!")}</button>
 <button aria-expanded={help} onClick={()=>{hint(!help);if(!card.retry.includes(5))save({...card,retry:[...card.retry,5]})}}>{help?t("Hide example","Ocultar ejemplo"):t("Hear an example","Escuchar un ejemplo")}</button>
 {help&&<div className="ep-text"><b>{t("Nico’s answer","La respuesta de Nico")}</b><p lang="en">{examples[id]}</p><Voice text={examples[id]} t={t}/><small>{t("Now change one thing and say it your way.","Ahora cambia algo y dilo a tu manera.")}</small></div>}</>}
 {step<5&&<button className="mc-hint" onClick={()=>{hint(true);if(!card.retry.includes(step))save({...card,retry:[...card.retry,step]})}}>{t("Give me a clue","Dame una pista")}</button>}
 {step<5&&(miss||help)&&<small className="mc-coach" role="status" lang="en">{miss||(step===4?missing.slice(0,1)+" • ".repeat(missing.length-1):step===2?sign+" → "+answer[0]:model)}</small>}
 </>}
 </article>
}
