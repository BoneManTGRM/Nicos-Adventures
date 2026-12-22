import {useState} from "react";
import {mix,type T} from "./academyBank";
import {rules,units} from "./islandBank";
import {cases,traits,lines,props,orderLine,clue} from "./caseData";
import Voice from "./EnglishSound";
import {useChimes} from "./sky";
import art from "../assets/atlas/nl-nico-creature.webp";
import "./dragonCase.css";

type FileCard={started?:boolean;reason?:number;at:number;round:number;missed:number[];complete?:boolean;best?:number;review?:number[];help?:boolean;found?:boolean;award?:boolean};
export type Files={cards?:Record<number,FileCard>;active?:number;quiet?:boolean};
const blank=():FileCard=>({at:0,round:0,missed:[]});
const colours=["#67dc8b","#c598ff","#57cfff","#ffa451"];
const badges=["⭐","❤️","🌙"];
const hats=["👑","🎩","🎀"];
const names=["Pip","Mochi","Ziggy","Bibi"];
const same=(a:number[],b:number[])=>a.join()===b.join();
export function suspects(id:number,round:number){
 const seed=id+round*7;
 const target=[seed%4,(seed*2+1)%3,(id+round*2)%3];
 const group=[target,...target.map((_,i)=>target.map((n,j)=>j===i?(n+1)%traits[i].length:n))];
 return {target,group:mix(group,seed*23+3)};
}
function Dragon({v}:{v:number[]}){
 return <svg aria-hidden="true" className="dc-dragon" viewBox="0 0 150 152">
 <g stroke="#20204c" strokeWidth="3.5" strokeLinejoin="round" fill={colours[v[0]]}>
 <path d="M56 104Q19 76 6 95L13 118L28 113L33 134L55 128M94 104Q131 76 144 95L137 118L122 113L117 134L95 128" fill="#ffaed5"/>
 <path d="M41 116Q42 86 75 86Q108 86 109 116L115 138Q113 148 98 144Q75 151 52 144Q37 148 35 138Z"/>
 <ellipse cx="75" cy="125" rx="21" ry="20" fill="#fff7cf"/>
 <path d="M35 58Q17 50 16 27Q40 31 51 49M115 58Q133 50 134 27Q110 31 99 49" fill="#ffe38d"/>
 <path d="M28 65C30 23 120 23 122 65Q141 101 75 107Q9 101 28 65Z"/>
 <path d="M30 69L10 60Q9 84 35 85M120 69L140 60Q141 84 115 85"/>
 <g className="dc-eyes">{[52,98].map(x=><g key={x}><ellipse cx={x} cy="67" rx="12" ry="15" fill="white"/><ellipse cx={x+1} cy="68" rx="7" ry="10" fill="#22234e"/><circle cx={x+4} cy="63" r="4" fill="white" stroke="none"/></g>)}</g>
 <ellipse cx="75" cy="89" rx="27" ry="14" fill="#fff1bd" strokeWidth="2"/>
 <path d="M65 90Q75 101 85 90M68 84v1M82 84v1" fill="none" strokeLinecap="round"/>
 </g><text x="75" y="40" fontSize="43" textAnchor="middle">{hats[v[1]]}</text>
 <text x="75" y="135" fontSize="25" textAnchor="middle">{badges[v[2]]}</text>
 </svg>
}
export function Door({t,open,files}:{t:T;open:()=>void;files?:Files}){
 const solved=Object.values(files?.cards||{}).filter(c=>c.complete).length;
 return <button className="dc-door" onClick={open}><img src={art} alt=""/><span>{t("Dragon Detective","Detective de dragones")}<small>{t("6 mysteries · 72 challenges","6 misterios · 72 retos")}</small>🔎 {solved}/6 · {files?.active!=null?t("Resume","Continuar"):t("Play","Jugar")} →</span></button>
}
export function CaseReport({t,files}:{t:T;files:Files}){
 return <details><summary>🔎 {t("Dragon Detective","Detective de dragones")}</summary>
 {cases.map(([icon,en,mx],i)=>{
 const card=files.cards?.[i];if(!card)return null;
 return <p key={i}>{icon} {t(en,mx)} · {card.complete?"✓ ":""}{t("Best unaided","Mejor sin ayuda")} {card.best??"—"}/12 · {t("To practise","Para practicar")} {(card.review??card.missed).length}</p>
 })}</details>
}
export function challenge(b:number,id:number,round:number,at:number){
 const stage=Math.floor(at/4),slot=at%4,seed=id*3+stage+round*19;
 const base=id*3,a=base+(stage+round)%3,z=base+(stage+round+1+round%2)%3;
 const rule=rules[b][(seed+round*5)%rules[b].length];
 const word=units[b][seed%units[b].length].words[(stage+round)%4];
 const sentence=lines[base+(stage+round)%3];
 return {slot,seed,rule,word,sentence,order:orderLine(a,z),pair:[a,z],icons:mix([base,base+1,base+2],seed*13)};
}
type Props={t:T;b:number;files?:Files;save:(data:Files)=>void;exit:()=>void};
export default function DragonCase({t,b,files={},save,exit}:Props){
 const id=files.active??-1,cards=files.cards||{},card=cards[id]||blank();
 const [shelf,setShelf]=useState(false);
 const ping=useChimes(!!files.quiet);
 const header=<div className="dc-top"><button onClick={()=>{setShelf(false);if(id<0)exit();else save({...files,active:undefined})}}>‹ {id<0?t("Lessons","Lecciones"):t("Cases","Casos")}</button>
 <b>🔎 {t("Detective","Detective")}</b><button aria-pressed={!files.quiet} aria-label={t("Sound effects","Efectos de sonido")} onClick={()=>save({...files,quiet:!files.quiet})}>{files.quiet?"🔕":"🔔"}</button></div>;
 function write(changes:Partial<FileCard>){save({...files,cards:{...cards,[id]:{...card,...changes}}})}
 if(id<0)return <section className="dc">{header}<strong>{t("Who left the tracks?","¿Quién dejó las huellas?")}</strong>
 <small>{t("Pick a case. Find three clues and spot the dragon!","Elige un caso. ¡Encuentra tres pistas e identifica al dragón!")}</small>
 <div className="dc-cases">{cases.map(([icon,en,mx],i)=>{
 const c=cards[i];
 return <button key={i} onClick={()=>{ping([392,523]);save({...files,active:i})}}>
 <span>{icon}</span>{t(en,mx)}<small>{c?.found?t("Solved!","¡Resuelto!"):c?.at===12?t("Find the dragon","Busca al dragón"):(c?.at||0)+"/12"}</small></button>})}</div>
 <button onClick={()=>setShelf(!shelf)} aria-expanded={shelf}>🏅 {t("My dragons","Mis dragones")} · {Object.values(cards).filter(c=>c.complete).length}/6</button>
 {shelf&&<div className="dc-cases">{cases.map((c,i)=>{const item=cards[i];return item?.complete?<div key={i}><Dragon v={suspects(i,item.found?item.round:Math.max(0,item.round-1)).target}/>{c[0]} {t(c[1],c[2])}</div>:<div key={i}>🥚 {c[0]}</div>})}</div>}</section>;
 const [icon,en,mx,q,qmx,ending,endmx]=cases[id],{target,group}=suspects(id,card.round);
 const earned=Math.floor(card.at/4);
 const review=card.review||[],practice=review.length>0,at=review[0]??card.at;
 function miss(){
  if(!practice&&!card.missed.includes(at))write({missed:[...card.missed,at]});
 }
 function solve(){
  ping([523,659,784]);
  if(practice){write({review:review.slice(1)});return}
  write({at:at+1,award:(at+1)%4===0});
 }
 const clues=<div className="dc-clues">{target.map((v,i)=><div key={i}>{i<earned?<><span>{i===0?<i style={{background:colours[v]}}/>:i===1?hats[v]:badges[v]}</span><small lang="en">{traits[i][v][0]}</small></>:<span>🔒</span>}</div>)}</div>;
 return <section className="dc">{header}<strong>{icon} {t(en,mx)}</strong>
 {!practice&&clues}
 {practice?<small>🔁 {t("Try again","Otra oportunidad")} · {review.length}</small>:null}
 {!card.started?<div className="dc-reveal"><div className="dc-egg" aria-hidden="true">{icon}</div>
 <strong lang="en">{q}</strong>
 <Voice text={q} t={t} flight/>
 <small>{t("Solve four puzzles to open each lock.",qmx+" Resuelve cuatro retos para abrir cada candado.")}</small>
 <button onClick={()=>{ping([392,523,784]);write({started:true})}}>🔎 {t("Follow the tracks","Seguir las huellas")} →</button></div>
 :card.award?<div className="dc-reveal" role="status"><span>🗝️</span>
 <strong>{t("Clue","Pista")} {earned}/3</strong>
 <p lang="en">{clue(earned-1,target[earned-1])[0]}</p>
 <Voice t={t} text={clue(earned-1,target[earned-1])[0]} flight/>
 <small>{t("Say the clue out loud!","¡Di la pista en voz alta! "+clue(earned-1,target[earned-1])[1])}</small>
 <button onClick={()=>write({award:false})}>{earned===3?t("Find the dragon","Busca al dragón"):t("Next clue","Siguiente pista")} →</button></div>
 :at<12?<Puzzle key={[id,at,card.round,practice].join("-")} {...{t,ping,miss,solve}} task={challenge(b,id,card.round,at)} number={at+1} reviewing={practice}/>
 :!card.found?<><strong>{t(q,qmx)}</strong><Voice text={q} t={t} flight/>
 <small>{t("Match all three clues.","Busca las tres pistas en un solo dragón.")}</small>
 <div className="dc-cases">{group.map((v,i)=><button key={i} aria-label={names[i]+", "+v.map((n,j)=>traits[j][n][0]).join(", ")} onClick={()=>{
 if(same(v,target)){ping([392,523,659,784,1047]);write({complete:true,found:true,help:false,best:Math.max(card.best||0,12-card.missed.length)})}
 else write({help:true,reason:v.findIndex((x,j)=>x!==target[j])})
 }}><Dragon v={v}/>{names[i]}</button>)}</div>
 {card.help&&<small role="status">{t("Check clue ","Revisa la pista ")+((card.reason??0)+1)+" · "+clue(card.reason??0,target[card.reason??0])[0]}</small>}</>
 :<div className="dc-reveal"><Dragon v={target}/><strong>🏆 {t("Case solved!","¡Caso resuelto!")}</strong>
 <p lang="en">{ending}</p><Voice t={t} text={ending} flight/>
 <small>{t("Tell someone how you knew.","Cuéntale a alguien cómo lo supiste. "+endmx)}</small>
 <b>{12-card.missed.length}/12 {t("without help","sin ayuda")}</b>
 {!!card.missed.length&&card.review===undefined&&<button onClick={()=>write({review:card.missed})}>🔁 {t("Practise missed clues","Repasa las pistas difíciles")} · {card.missed.length}</button>}
 {card.review&&<small>✓ {t("Review complete","Repaso completo")}</small>}
 <button onClick={()=>save({...files,active:(id+1)%cases.length})}>{t("Next case","Siguiente caso")} →</button>
 <button onClick={()=>write({...blank(),round:card.round+1,started:false,review:undefined,found:false,award:false,help:false})}>{t("Remix this case","Jugar con nuevas pistas")}</button></div>}
 </section>
}

function Puzzle({t,task,number,ping,miss,solve,reviewing}:{reviewing:boolean;t:T;task:ReturnType<typeof challenge>;number:number;ping:(n:number[])=>void;miss:()=>void;solve:()=>void}){
 const {slot,rule,seed,icons,sentence,pair,order,word}=task;
 const [chosen,choose]=useState<number[]>([]),[hint,show]=useState(false),[bad,wrong]=useState(false);
 const letters=word.en.toLowerCase().split("");
 const parts=sentence.split(" "),step=chosen.length;
 const length=[2,parts.length,1,letters.length][slot],done=step===length;
 const answer=slot===0?pair[step]:slot===2?0:step;
 const prompt=[t("Tap two objects in the order Luna says.","Toca dos objetos en el orden que dice Luna."),t("Build the secret message.","Arma el mensaje secreto."),t("Pick the key that fits.","Elige la llave correcta."),t("Pop the letters in order.","Revienta las letras en orden.")][slot];
 const audio=[order,sentence,"",word.en.toLowerCase()][slot];
 function help(){miss();show(true)}
 function pick(n:number){
  const ok=slot===1?parts[n]===parts[step]:n===answer;
  if(!ok){miss();wrong(true);show(true);return}
  ping(step+1===length?[659,988]:[392+step*40]);wrong(false);choose([...chosen,n])
 }
 const scrambled=mix(parts.map((_,i)=>i),seed);
 if(scrambled.every((n,i)=>n===i))scrambled.reverse();
 const distractors=mix("abcdefghijklmnopqrstuvwxyz".split("").filter(c=>c!==letters[step]),seed+step).slice(0,2);
 const bubbles=mix([0,1,2],seed+step*13);
 const tips=[t(order,order+" · "+pair.map(n=>props[n][2]).join(" → ")),sentence,t(rule.en,rule.mx),word.en+" · "+word.mx];
 return <>
 <div className="dc-meter"><progress value={number-Number(!done)} max={12}/><b>{number}/12</b></div>
 <b>{prompt}</b>
 {audio&&<Voice text={audio} t={t} flight/>}
 {done?<div className="dc-win" role="status"><strong lang="en">✓ {slot===2?rule.examples[seed%rule.examples.length].replace("___",rule.options[0]):audio}</strong>
 <small>{slot===2?t(rule.en,rule.mx):slot===3?word.mx:t("Say it with Luna!","¡Repítelo con Luna!")}</small>
 <button onClick={solve}>{!reviewing&&number%4===0?t("Unlock clue","Descubre la pista"):t("Next","Siguiente")} →</button></div>:<>
 {slot===0&&<div className="dc-items">{icons.map(n=><button key={n} aria-label={props[n][1]} disabled={chosen.includes(n)} data-tip={hint&&n===answer} onClick={()=>pick(n)}>{props[n][0]}{chosen.includes(n)?"✓":""}</button>)}</div>}
 {slot===1&&<><div className="dc-message" lang="en" aria-live="polite">{chosen.map(i=>parts[i]).join(" ")} ▱</div>
 <div className="dc-words">{scrambled.map(i=><button lang="en" key={i} disabled={chosen.includes(i)} onClick={()=>pick(i)} data-tip={hint&&parts[i]===parts[step]}>{parts[i]}</button>)}</div></>}
 {slot===2&&<><div className="dc-message" lang="en">{rule.examples[seed%rule.examples.length]}</div>
 <div className="dc-words">{mix(rule.options.map((_,i)=>i),seed*7).map(i=><button key={i} lang="en" onClick={()=>pick(i)} data-tip={hint&&i===0}>🔑 {rule.options[i]}</button>)}</div></>}
 {slot===3&&<><div className="dc-message" lang="en" aria-live="polite">{letters.slice(0,step).join("")+"·".repeat(length-step)}</div>
 <div key={step} className="dc-items dc-pop">{bubbles.map(i=><button key={i} lang="en" onClick={()=>pick(i===0?step:-1)} data-tip={hint&&i===0}>{i===0?letters[step]:distractors[i-1]}</button>)}</div></>}
 {hint?<small role="status">{bad&&t("Try the gold one! ","¡Prueba el dorado! ")}{tips[slot]}</small>:<button onClick={help}>💡 {t("Give me a hint","Dame una pista")}</button>}
 </>}
 </>
}
