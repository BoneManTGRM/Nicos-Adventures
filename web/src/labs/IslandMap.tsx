import IslandTalk,{type Chats} from "./IslandTalk";
import {useRef,useState} from "react";
import {mix,type T} from "./academyBank";
import {Hear,Mic} from "./AcademyAudio";
import {stories} from "./islandStories";
import {useChimes} from "./sky";
import "./islandMap.css";

export type MapBook={chats?:Chats;wins?:number[];retry?:number[];build?:number[];home?:number;quiet?:boolean;place?:number};
const places=[["Volcano","Volcán"],["Spaceport","Base espacial"],["Stadium","Estadio"],["Mystery","Misterio"],["Market","Mercado"],["Treasure","Tesoro"]];
const buildings=["🏁","🔬","🛰️","🏥","🎾","🥋","🏛️","🎹","🏪","📚","🦕","🏰"];
const homes=["🏡","🏯","🏕️","🛖"];
// Navigation tokens are scoped to the map. 0–9 are Academy worlds.
const destinations:[number,string,string][][]=[
 [[11,"Volcano Rally","Rally del Volcán"],[0,"Grammar Castle","Castillo de gramática"],[9,"Championship","Campeonato"]],
 [[12,"Rocket Rescue + Star Run","Rescate espacial + Vuelo estelar"],[13,"Echo Quest","Misión Eco"],[24,"Star Safari","Safari estelar"],[14,"Star flight","Vuelo estelar"],[4,"Spelling","Ortografía"]],
 [[20,"Goal rush","Golazo"],[6,"English World Cup","Copa de inglés"],[21,"Sky pop","Globos"]],
 [[15,"Detective cases","Casos de detectives"],[2,"Detective Nico","Detective Nico"],[3,"Voice studio","Estudio de voz"],[7,"Story wizard","Mago de cuentos"]],
 [[23,"Nico’s Café","Café de Nico"],[8,"Talk with Nico","Habla con Nico"],[16,"15 island games","15 juegos de la isla"]],
 [[1,"Vocabulary pirates","Piratas de vocabulario"],[5,"Dinosaur rescue","Rescate de dinosaurios"],[22,"Reef rescue","Rescate marino"],[17,"20 mixed questions","20 preguntas variadas"]]
];
export function complete(book:MapBook,id:number,help:boolean){
 const wins=Array.from(new Set([...(book.wins||[]),id]));
 const retry=(book.retry||[]).filter(x=>x!==id);
 if(help)retry.push(id);
 return {...book,wins,retry,build:book.wins?.includes(id)?book.build:[...(book.build||[]),id]}
}
export function IslandSummary({book,t}:{book:MapBook;t:T}){
 return <details><summary>🏝️ {t("Island stories","Historias de la isla")} · {book.wins?.length||0}/12</summary>
 <p>{t("Conversation missions","Misiones de conversación")} · {book.chats?.done?.length||0}/200 · ↻ {book.chats?.retry?.length||0}</p>
 <p>{t("Stories to retry without hints or mistakes","Historias para repetir sin pistas ni errores")} · {book.retry?.length||0}</p>
 {book.retry?.map(i=><p key={i}>{stories[i][0]} {t(stories[i][1],stories[i][2])}</p>)}</details>
}
type Props={t:T;book?:MapBook;save:(v:MapBook)=>void;go:(id:number)=>void;activity:number[];due:number;review:()=>void};
export default function IslandMap({t,book={},save,go,activity,due,review}:Props){
 const [talk,chat]=useState(false);
 const [id,select]=useState(-1),[at,move]=useState(0),[wrong,miss]=useState<number[]>([]),[help,assist]=useState(false),[show,reveal]=useState(false),[right,pass]=useState(false),[town,visit]=useState(false);
 const [seed,shuffle]=useState(0),root=useRef<HTMLDivElement>(null),ping=useChimes(!!book.quiet);
 const wins=book.wins||[],retry=book.retry||[],build=book.build||[];
 const next=retry[0]??stories.findIndex((_,i)=>!wins.includes(i));
 const place=book.place??Math.floor(Math.max(0,next)/2);
 const mainGame=destinations[Math.floor(Math.max(0,id)/2)][0];
 const story=stories[Math.max(id,0)],q=story[3+at] as readonly string[];
 function focus(){root.current?.scrollIntoView({block:"start"})}
 function reset(){miss([]);reveal(false);pass(false)}
 function begin(n:number){visit(false);select(n);shuffle(seed+1);move(0);assist(false);reset();focus()}
 function answer(i:number){
  if(right)return;
  if(i!==0){miss([...wrong,i]);assist(true);return}
  pass(true);ping(at===2?[523,659,784,1047]:[494,740]);
  if(at===2)save(complete(book,id,help))
 }
 function toggle(i:number){save({...book,build:build.includes(i)?build.filter(j=>j!==i):[...build,i]})}
 const title=t("Nico’s Adventure Island","Isla Aventura de Nico");
 if(talk)return <div className="isle" ref={root}><IslandTalk t={t} data={book.chats} save={chats=>save({...book,chats})} leave={()=>chat(false)}/></div>;
 return <div className="isle" ref={root}>
 <div className="il-head">{id>=0||town?<button onClick={()=>begin(-1)}>‹ {t("Map","Mapa")}</button>:<strong>{title}</strong>}
 <button aria-pressed={town} onClick={()=>{select(-1);visit(!town);focus()}}>🏡 {t("Town","Pueblo")} · {wins.length}/12</button></div>
 {town?<><div className="il-town"><strong>{t("My island town","Mi pueblo isleño")}</strong>
 <div>{[0,1,2,3,4,5,6,7,8,9,10,11].map(i=><span key={i}>{build.includes(i)?buildings[i]:"🌴"}</span>)}</div><b>{homes[book.home??0]}</b></div>
 <p>{t("Pick a home. Finish stories to earn new places, then tap them to add or remove them.","Elige una casa. Termina historias para ganar lugares. Tócalos para ponerlos o quitarlos.")}</p>
 <div className="il-row">{homes.map((h,i)=><button key={h} aria-pressed={(book.home??0)===i} onClick={()=>save({...book,home:i})}>{h}</button>)}</div>
 <div className="il-row">{wins.map(i=><button key={i} aria-pressed={build.includes(i)} onClick={()=>toggle(i)}>{buildings[i]} {t(stories[i][1],stories[i][2])}</button>)}</div>
 {next>=0&&<button onClick={()=>begin(next)}>{t("Next story","Siguiente historia")} →</button>}</>:id>=0?<div className="il-panel">
 <div className="il-view" style={{backgroundPosition:(id%4<2?"0%":"100%")+" "+[0,46,94][Math.floor(id/4)]+"%"}}><b>{story[0]} {t(story[1],story[2])} · {at+1}/3</b></div>
 <p lang="en">{q[0]}</p><Hear t={t} lines={[q[0]]}/>
 {!right&&<button onClick={()=>{reveal(!show);assist(true)}}>💡 {t("Spanish hint","Pista en español")}</button>}
 {(show||right)&&<small lang="es-MX">{q[1]}</small>}
 {right?<><strong lang="en" role="status">✓ {q[2]}</strong>
 {at===2?<><p>{buildings[id]} {t("In your town collection!","¡En tu colección del pueblo!")}</p>
 <button className="il-play" onClick={()=>go(mainGame[0])}>{t(mainGame[1],mainGame[2])} →</button>
 {next>=0&&next!==id&&<button onClick={()=>begin(next)}>{t("Next story","Siguiente historia")} →</button>}</>:<button className="il-play" onClick={()=>{move(at+1);reset();focus()}}>{t("Next","Siguiente")} →</button>}
 <details><summary>{t("Say it yourself","Dilo tú")}</summary><Hear t={t} lines={[q[2]]}/><Mic t={t}/></details></>:<>
 {mix([0,1,2],seed+id*7+at).map(i=><button lang="en" key={i} disabled={wrong.includes(i)} onClick={()=>answer(i)}>{q[2+i]}</button>)}
 {!!wrong.length&&<p role="status">{t("Try again. Listen slowly or use the clue.","Intenta otra vez. Escucha despacio o usa la pista.")}</p>}</>}
 <button onClick={()=>save({...book,quiet:!book.quiet})}>{book.quiet?"🔕":"🔔"} {t("Sound effects","Efectos de sonido")}</button>
 </div>:<>
 <div className="il-map">{places.map(([en,mx],i)=><button key={en} aria-pressed={i===place} onClick={()=>{save({...book,place:i});ping([440+i*45,660+i*45])}}>
 <span>{wins.includes(i*2)&&wins.includes(i*2+1)?"⭐ ":""}{t(en,mx)}</span></button>)}</div>
 <div className="il-head"><strong>{t(places[place][0],places[place][1])} · {wins.filter(i=>Math.floor(i/2)===place).length}/2</strong><small>{activity[place]} {t(["pit stops","rescues","matches","cases","activities","rounds"][place],["paradas","rescates","partidos","casos","actividades","rondas"][place])}</small></div>
 <div className="il-row">{destinations[place].map(([j,en,mx],k)=><button className={k===0?"il-play":""} key={j} onClick={()=>go(j)}>{t(en,mx)} ▸</button>)}</div>
 <div className="il-row">{[place*2,place*2+1].map(j=><button key={j} onClick={()=>begin(j)}>{stories[j][0]} {t(stories[j][1],stories[j][2])} {retry.includes(j)?"↻":wins.includes(j)?"✓":"→"}</button>)}</div>
 {next>=0?<button className="il-route" onClick={()=>begin(next)}>{retry.length?t("Try again","Repasar"):t("Next story","Siguiente historia")} · {t(stories[next][1],stories[next][2])} →</button>:<strong>🏆 {t("All island stories complete!","¡Completaste todas las historias!")}</strong>}
 <button onClick={()=>{chat(true);focus()}}>💬 {t("Talk around town","Habla en el pueblo")} · {book.chats?.done?.length||0}/200</button>
 {due>0&&<button onClick={review}>↻ {t("Ready for review","Para repasar")} · {due}</button>}
 </>}
 </div>
}
