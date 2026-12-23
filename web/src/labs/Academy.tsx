import {topics} from "./wordTrips";
import Film,{FilmDoor,type Shelf} from "./Film";
import Dive,{DiveDoor,DiveReport} from "./Dive";
import type {DiveBook} from "./diveBank";
import IslandMap,{IslandSummary,type MapBook} from "./IslandMap";
import Rescue,{RescueDoor,RescueReport,type RescueBook} from "./Rescue";
import Rally,{RallyDoor,RallyReport,type Garage} from "./Rally";
import DragonCase,{Door as DragonDoor,CaseReport,type Files} from "./DragonCase";
import EchoQuest,{EchoReport,type EchoBook} from "./EchoQuest";
import ActionPark,{ParkDoors,ParkScores,type Cups} from "./ActionPark";
import QuickEnglish,{type Races} from "./QuickEnglish";
import StarFlight from "./StarFlight";
import Scene from "./AcademyScene";
import NewCheck,{freshPass,type Evidence} from "./AcademyCheck";
import {useRef,useState,type ReactNode} from "react";
import {levels,levelOrder,stories} from "./englishTrail";
import {prep} from "./studyBank";
import {units,rules,ruleId,storyAudio} from "./islandBank";
import AdventureIsland,{IslandReport,type Passport} from "./AdventureIsland";
import {band,clean,icons,mix,school,skills,soundTip,worlds,type T} from "./academyBank";
import {dialogue,type Task} from "./academyExams";
import {paper} from "./academyExams";
import Papers,{Input,result,type Runs} from "./AcademyPapers";
import {Hear,Mic} from "./AcademyAudio";
import Voice from "./EnglishSound";
import a0 from "../assets/atlas/nl-nico-stars.webp";
import a1 from "../assets/atlas/nl-nico-creature.webp";
import a2 from "../assets/atlas/nl-nico-light.webp";
import a3 from "../assets/atlas/nl-nico-sound.webp";
import a4 from "../assets/atlas/nl-nico-moon.webp";
import a5 from "../assets/atlas/nl-nico-plants.webp";
import a6 from "../assets/atlas/nl-nico-planet.webp";
import a7 from "../assets/atlas/nl-nico-writing.webp";
import a8 from "../assets/atlas/nl-nico-globe.webp";
import a9 from "../assets/atlas/nl-nico-english.webp";
import "./academy.css";
const art=[a0,a1,a2,a3,a4,a5,a6,a7,a8,a9];
type Mark={retained?:boolean;unit:number;world:number;label:string;attempts:number;wins:number;streak:number;due:number;misses:number[];first:boolean};
type Round={cycle?:number;at:number;points:number;best?:number};
type Log={films?:Shelf;dives?:DiveBook;mapBook?:MapBook;rescue?:RescueBook;garage?:Garage;files?:Files;echo?:EchoBook;cups?:Cups;races?:Races;book?:Passport;results?:Record<string,number>;flight?:Record<number,number>;rounds?:Record<string,Round>;jungle?:Record<number,number>;evidence?:Evidence;marks:Record<string,Mark>;runs:Runs;gear:number;checks:boolean[];done:string[]};
type DB={track:number;data:Record<number,Log>};
const blank=():Log=>({marks:{},runs:{},gear:0,checks:[],done:[]});
const validIndex=(n:number,size:number)=>Number.isInteger(n)&&n>=0&&n<size;
function restore(raw:Log,track:number):Log{
 const log={...blank(),...raw},size=units[band(track)].length;
 if(!Array.isArray(log.done))log.done=[];
 if(!Array.isArray(log.checks))log.checks=[];
 log.marks=Object.fromEntries(Object.entries(log.marks||{}).filter(([,m])=>
  m&&validIndex(m.unit,size)&&validIndex(m.world,10)&&Number.isFinite(m.due)
 ).map(([id,m])=>[id,{...m,misses:Array.isArray(m.misses)?m.misses:[]}]));
 log.runs=Object.fromEntries(Object.entries(log.runs||{}).filter(([id,r])=>
  r&&validIndex(+id,10)&&validIndex(r.part,paper(track,+id).length+1)
 ).map(([id,r])=>[id,{...r,answers:r.answers||{},marks:r.marks||{}}]));
 if(log.rounds)for(const [key,r] of Object.entries(log.rounds)){
  if(!r||!validIndex(r.at,key.endsWith("-12")?20:12))log.rounds[key]={at:0,points:0,best:r?.best,cycle:r?.cycle}
 }
 if(log.films&&typeof log.films!=="object")delete log.films;
 if(log.films){
  log.films.again=Array.isArray(log.films.again)?log.films.again.filter(k=>validIndex(k,63)):[];
  log.films.best=Object.fromEntries(Object.entries(log.films.best||{}).filter(([k])=>validIndex(+k,12)))
 }
 if(log.dives?.log)log.dives.log=Object.fromEntries(Object.entries(log.dives.log).filter(([k,v])=>validIndex(+k,size+9)&&v&&Array.isArray(v.again)).map(([k,v])=>[k,{...v,again:v.again.filter(i=>validIndex(i,9))}]));
 if(log.rescue){
  const x=log.rescue;
  if(x.topic!=null&&!validIndex(x.topic,topics.length))delete x.topic;
  if(x.pilot!=null&&!validIndex(x.pilot,8))delete x.pilot;
  x.routes=Object.fromEntries(Object.entries(x.routes||{}).filter(([k,v])=>validIndex(+k,topics.length)&&v&&Array.isArray(v.done)).map(([k,v])=>{
   const done=[...new Set(v.done.filter(j=>validIndex(j,8)))];
   const retry=Array.isArray(v.retry)?[...new Set(v.retry.filter(j=>done.includes(j)))]:[];
   return [k,{done,retry}]
  }))
 }
 if(log.garage){
  const g=log.garage,r=g.race;
  if(g.car!=null&&!validIndex(g.car,4))delete g.car;
  if(g.trail!=null&&!validIndex(g.trail,5))delete g.trail;
  if(g.lesson!=null&&!validIndex(g.lesson+2,topics.length+2))delete g.lesson;
  if(r){
   if(!validIndex(r.zone,3)||!validIndex(r.at,13)||!Number.isSafeInteger(r.seed)||r.seed<0)delete g.race;
   else{
    if(r.topic!=null&&!validIndex(r.topic+1,topics.length+1))r.topic=-1;
    r.miss=Array.isArray(r.miss)?r.miss.filter(i=>validIndex(i,12)):[];
    if(r.review)r.review=Array.isArray(r.review)?r.review.filter(i=>r.miss.includes(i)):undefined
   }
  }
 }
 return log
}
function read(key:string):DB{
 try{
  const d=key&&JSON.parse(localStorage.getItem(key)||"null");
  if(d?.data&&typeof d.data==="object"&&!Array.isArray(d.data)){
   const data:DB["data"]={};
   for(const n of levelOrder)if(d.data[n]){
    try{data[n]=restore(d.data[n],n)}catch{continue}
   }
   return {track:validIndex(d.track,levels.length)?d.track:0,data}
  }
 }catch{/* private window */}
 return {track:0,data:{}}
}
type Card=Task&{source?:number;world:number;label:string;tip?:string;word?:string;dialog?:string[];clip?:string};
function deck(track:number,u:number,w:number,log:Log,boss:boolean,t:T):Card[]{
 const b=band(track),page=units[b],unit=page[u],rule=rules[b][ruleId(b,u)],grammar="rule"+ruleId(b,u),turn=log.marks[grammar]?.attempts||0;
 const pick=(n:number)=>unit.words[n%4],word=pick(0),s=stories[track*4+u%4],focus=track>=8?school[u%10]:word.en;
 const g={world:0,id:grammar,q:rule.examples[turn%2],label:rule.en,tip:t(rule.en,rule.mx),options:rule.options};
 const readCard={world:2,id:"case"+u,label:unit.q,text:unit.text,q:unit.q,options:unit.options};
 const vocab=unit.words.map((v,j)=>({world:1,id:"word"+v.en,label:v.en,q:v.mx,options:[v.en,...unit.words.filter((_,i)=>i!==j).map(x=>x.en)],tip:v.en+" • "+v.mx}));
 const spell=unit.words.map(v=>({world:4,id:"spell"+v.en,label:v.en,q:t("Write the word you hear.","Escribe lo que escuchas."),lines:[v.en],key:v.en,tip:soundTip(v.en,t)}));
 const d=storyAudio(b,u)??dialogue(track,u%10,(u+(log.marks["ear"+u]?.attempts||0))%30);
 const ear={...d,id:"ear"+u,label:d.q,world:5};
 const voice=unit.words.map(v=>({world:3,id:"voice"+v.en,label:v.en,word:v.en,q:v.en,oral:true,tip:soundTip(v.en,t)}));
 const writing={world:7,id:"draft"+u,label:focus,text:unit.text,q:[
 "Write a sentence with "+word.en+".","What happens next? Write two sentences.","Give the story a different ending. Use "+word.en+".",
 "Email a friend about "+focus+". Suggest when to meet, where and why.",
 "Write an article about "+focus+". Explain a problem and give a solution.",
 "Should a school teach a lesson about "+focus+"? Give two reasons and consider the opposite view.",
 "Write a report on the issue in the text. Evaluate two options and recommend a course of action.",
 "Evaluate the assumptions in both texts. Synthesise their arguments and defend your own position."
 ][b],min:[3,6,20,25,90,140,220,240][b],max:[0,0,0,0,110,190,260,280][b]};
 if(b===7)writing.text+="\n\n"+page[(u+1)%page.length].text;
 const travel={world:8,id:"trip"+u,label:focus,q:b<2?"Use this word to tell Nico about the story • "+word.en:"You meet Nico at "+(track>=8?focus:"a travel fair")+". Talk about "+focus+".",oral:true,dialog:b<2?["What is it?","Do you like it?","Tell me why."]:["What would you recommend?","I only have an hour. How could we change the plan?",b<4?"Where shall we meet?":"My friend disagrees. How would you persuade them?"]};
 const cup=mix(vocab,u+turn).map(v=>({...v,id:"cup"+v.label,world:6}));
 const clip={world:5,id:"clip"+u%4,label:s.questions[0],clip:s.audio,q:s.questions[0],options:s.options[0]};
 const combo=[g,vocab[u%4],readCard,ear,spell[(u+1)%4]];
 return boss?mix([...combo,clip,...cup],u+turn):[[g],vocab,[readCard],voice,spell,[ear,clip],cup,[writing],[travel],mix(combo,u+turn)][w];
}
function practice(track:number,u:number,mixed:boolean,log:Log,t:T){
 const page=units[band(track)];
 function story(j:number){
  const get=(w:number)=>deck(track,j,w,log,false,t);
  const words=get(1),listen=get(5);
  const spelling=get(4).map((c,k)=>{
   const word=page[j].words[k],letters=mix([...word.en],j+k);
   if(letters.join("")===word.en)letters.reverse();
   return {...c,lines:undefined,q:t("Spell the English word","Escribe la palabra en inglés")+" • "+word.mx+"\n"+letters.join("  ")};
  });
  const cards=mixed?[get(2)[0],words[j%4],get(0)[0],listen[1],spelling[(j+1)%4]]:[get(2)[0],...words,get(0)[0],listen[0],...spelling,listen[1]];
  return cards.map(c=>({...c,source:j}));
 }
 return mixed?[0,1,2,3].flatMap(offset=>story((u+offset)%page.length)):story(u)
}
type RecordMark=(card:Card,pass:boolean,at:number,points:number)=>void;
function Mission({cards,t,mark,finish,world,resume}:{resume?:Round;cards:Card[];t:T;mark:RecordMark;finish:(score:number,total:number)=>void;world:number}){
 const [list]=useState(cards),[i,move]=useState(resume?.at||0),[score,add]=useState(resume?.at?resume.points:0),[start]=useState(Date.now);
 const [value,set]=useState(""),[help,assist]=useState(false),[answer,judge]=useState<boolean|null>(null),[stage,step]=useState(0);
 const c=list[i];
 if(!c)return <button onClick={()=>finish(0,0)}>{t("Return to lessons","Volver a las lecciones")}</button>;
 const target=c.key||c.options?.[0],words=value.trim().split(/\s+/).filter(Boolean).length;
 function check(ok:boolean){const pass=ok&&!help;mark(c,pass,i+1,score+Number(pass));judge(ok);if(pass)add(score+1)}
 const notes=c.min?[
 words<c.min&&t("Add detail. Who did what?","Agrega detalles. ¿Quién hizo qué?"),
 !!c.max&&words>c.max&&t("Trim repeated points.","Elimina repeticiones."),
 !/^[A-Z]/.test(value.trim())&&t("Start with a capital.","Empieza con mayúscula."),
 !/[.!?]$/.test(value.trim())&&t("Add an end mark.","Usa puntuación al final."),
 /\bi\b/.test(value)&&t("Write I with a capital.","Escribe I con mayúscula."),
 /\b(he|she|it) (are|were)\b/i.test(value)&&t("Check is or was after he, she, it.","Revisa is o was con he, she, it."),
 /\b(we|they) (is|was)\b/i.test(value)&&t("Use are or were with we and they.","Usa are o were con we y they."),
 c.min>40&&!/\b(because|although|however|while|therefore|but|so|yet)\b/i.test(value)&&t("Link ideas with a reason or contrast.","Conecta ideas con una razón o contraste."),
 c.min===3&&!clean(value).split(/[^a-zA-Z']+/).includes(clean(c.label))&&t("Include the mission word.","Incluye la palabra de la misión.")
 ].filter(Boolean):[];
 return <article key={i}>
 <div className="ac-road" aria-hidden="true"><span style={{left:(i+(answer!==null?1:0))/list.length*85+"%"}}>{["🛡️","⛵","🔦","🎙️","🚀","🚁","⚽","🪄","✈️","🏃"][world]||"🚀"}</span><b>{["🏰","🏝️","🔑","🎶","🪐","🦕","🥅","📖","🌎","🏆"][world]||"🏁"}</b></div>
 <small>{i+1} / {list.length} • ⭐ {score} {world===6?"⚽":""}</small><progress max={list.length} value={i+(answer!==null?1:0)}/>
 {answer===null?<>{c.clip&&<Voice text={c.clip} t={t}/>}
 {c.oral?<><h4>{c.q}</h4><p>{c.tip||c.dialog?.[stage]}</p><Hear t={t} lines={[c.word||c.dialog![stage]]}/><Mic key={stage} t={t}/>
 {c.dialog&&stage<c.dialog.length-1?<button onClick={()=>step(stage+1)}>{t("I answered • Next","Ya respondí • Siguiente")}</button>:<><small>{t("Partner • Was it clear and complete?","Acompañante • ¿Se entendió la respuesta completa?")}</small><button onClick={()=>check(true)}>{t("Clear","Claro")}</button> <button onClick={()=>check(false)}>{t("Practise again","Repetir")}</button></>}</>:
 <><Input task={c} t={t} value={value} save={set} help={()=>assist(true)} seed={i+start%999}/>
 {c.min?<><p>{t("Plan → Write → Read aloud → Edit","Planea → Escribe → Lee en voz alta → Corrige")}</p>{notes.map((x,k)=><small key={k}>• {x}</small>)}
 <small>{t("Adult • Check meaning, organisation and language. Ask for one revision.","Adulto • Revisa contenido, orden y lenguaje. Pide una corrección.")}</small>
 <button disabled={!value.trim()||!!notes.length} onClick={()=>check(true)}>{t("Adult reviewed ✓","Adulto revisó ✓")}</button> <button onClick={()=>check(false)}>{t("Needs work","Repasar")}</button></>:<button className="ac-main" disabled={!value.trim()} onClick={()=>check(clean(value)===clean(target!))}>{t("Check","Comprobar")}</button>}</>}
 </>:<div role="status"><h4>{help?t("With help • Try again later","Con ayuda • Repasa después"):answer?t("You did it!","¡Lo lograste!"):t("Let’s practise","Vamos a practicar")}</h4>
 {target&&<p>{c.q.includes("___")?c.q.replace("___",target):c.q+" → "+target}</p>}
 {c.lines&&<p>{c.lines.join(" ")}</p>}{c.tip&&<p>{c.tip}</p>}{c.min&&<p>{value}</p>}
 {world>=11&&<p>⭐ {score}/{i+1} {t("without help","sin ayuda")}</p>}
 {world===6&&<b>⚽ {score} / {i+1} • {Math.floor((Date.now()-start)/1000)} s</b>}
 <button className="ac-main" onClick={()=>{if(i===list.length-1)return finish(score,list.length);move(i+1);judge(null);set("");assist(false);step(0)}}>{i===list.length-1?t("Finish","Terminar"):t("Next","Siguiente")} →</button></div>}
 </article>
}
function Ladder({t,track,select}:{t:T;track:number;select:(n:number)=>void}){
 const [b,level]=useState(band(track)),[i,next]=useState(0),[score,count]=useState(0),[v,set]=useState(""),[hint,help]=useState(false),[round,turn]=useState(0),[end,stop]=useState(false),[seed]=useState(()=>Math.floor(Math.random()*100));
 const u=(seed+round*5)%units[b].length,unit=units[b][u],r=rules[b][seed%rules[b].length],s=stories[b*4+seed%4];
 const items:Task[]=[{id:"a",q:r.examples[1],options:r.options},{id:"b",q:unit.q,text:unit.text,options:unit.options},dialogue(b,seed%10,7),{id:"d",q:t("Dictation","Dictado"),lines:[unit.words[1].en],key:unit.words[1].en},{id:"e",q:s.speak,oral:true},{id:"f",q:s.write,min:[1,4,10,20,35,50,60,75][b]}];
 const a=items[i];
 function advance(ok:boolean){
  const total=score+Number(ok&&!hint);set("");help(false);count(total);
  if(i<5){next(i+1);return}
  if(total>=5&&b<7&&round<2){level(b+1);turn(round+1);count(0);next(0)}
  else if(total<3&&b>0&&round===0){level(b-1);turn(1);count(0);next(0)}
  else{if(total<5&&round>0&&b>band(track))level(b-1);stop(true)}
 }
 return end?<><p>{t("Suggested practice level","Nivel sugerido")} • {levels[b]}</p><button onClick={()=>select(track>=8&&b>=3&&b<=5?b+5:b)}>{t("Play here","Jugar aquí")}</button></>:<article key={b+"-"+i}>
 <small>{t("Short adaptive check • Start at the selected level. Ask an adult to review the last two tasks. This is an estimate.","Prueba adaptativa breve • Empieza en el nivel elegido. Un adulto revisa las dos últimas tareas. Es una estimación.")}</small>
 <h4>{levels[b]} · {i+1}/6 · ⭐ {score}</h4>
 <Input task={a} t={t} value={v} save={set} help={()=>help(true)} seed={seed+i}/>
 {i<4?<button disabled={!v.trim()} onClick={()=>advance(clean(v)===clean(a.key||a.options![0]))}>{t("Next","Siguiente")}</button>:<><p>{t("Adult • Clear, relevant and accurate?","Adulto • ¿Es claro, pertinente y correcto?")}</p>
 <button disabled={!v.trim()||!!a.min&&v.trim().split(/\s+/).length<a.min} onClick={()=>advance(true)}>{t("Yes","Sí")}</button> <button onClick={()=>advance(false)}>{t("Needs help","Necesita ayuda")}</button></>}
 </article>
}
export default function Academy({storage,t,leave,courses}:{courses?:ReactNode;storage:string;t:T;leave:()=>void}){
 const top=useRef<HTMLDivElement>(null);
 const key=storage?storage+".academy.1":"";
 const [db,update]=useState(()=>read(key)),[lost,warn]=useState(!key),[tab,open]=useState(5),[u,unit]=useState(0),[world,play]=useState(-1),[boss,challenge]=useState(false),[focus,filter]=useState("");
 const {track}=db,log=db.data[track]||blank(),b=band(track),page=units[b],marks=Object.values(log.marks),now=Date.now(),due=Object.entries(log.marks).filter(([,v])=>v.due<=now).sort((a,b)=>a[1].due-b[1].due);
 const badges=["⭐","🎧","👑","🛸","🦖","🏆"],wins=marks.filter(m=>m.wins).length;
 function persist(x:DB){update(x);try{if(key)localStorage.setItem(key,JSON.stringify(x))}catch{warn(true)}}
 function save(x:Partial<Log>){persist({...db,data:{...db.data,[track]:{...log,...x}}})}
 function nav(n:number){launch(false);if(top.current&&top.current.getBoundingClientRect().top<70)top.current.scrollIntoView({block:"start"});open(n);play(-1);challenge(false);filter("")}
 function select(n:number){search("");unit(0);persist({...db,track:n});nav(tab===7?7:tab===6?6:tab===0&&world<11?0:5)}
 function start(w:number,j=u,id="",hard=false){nav(0);unit(j);play(w);filter(id);challenge(hard)}
 function mark(c:Card,pass:boolean,at:number,points:number){
  const time=Date.now(),m=log.marks[c.id],early=pass&&m&&m.due>time,streak=pass?(m?.streak||0)+(early?0:1):0;
  const next={retained:pass&&!!m&&(!!m.retained||(m.streak>0&&m.due<=time)),unit:c.source??u,world:c.world,label:c.label,attempts:(m?.attempts||0)+1,wins:(m?.wins||0)+Number(pass),first:m?.first??pass,streak,due:early?m.due:time+[0,1,3,7,14,30,60][Math.min(streak,6)]*86400000,misses:pass?m?.misses||[]:[...(m?.misses||[]),time]};
  const complete=at===(world===12?20:12);
  const prior=log.rounds?.[token];
  const round={cycle:(prior?.cycle||0)+Number(complete),at:complete?0:at,points,best:complete?Math.max(prior?.best??0,points):prior?.best};
  save({marks:{...log.marks,[c.id]:next},...(world>=11?{rounds:{...log.rounds,[token]:round}}:{})})
 }
 const finished=log.done,token=u+"-"+(boss?10:world);
 const completed=worlds.map((_,i)=>finished.includes(u+"-"+i)),count=completed.filter(Boolean).length;
 const nextWorld=completed.indexOf(false);
 const [flight,launch]=useState(false);
 const jumpStory=(j:number)=>{unit(j);nav(0)};
 const actions=[
  t("Fix a sentence","Corrige una oración"),t("Find four words","Busca cuatro palabras"),
  t("Solve a clue","Resuelve una pista"),t("Say four words","Di cuatro palabras"),
  t("Spell four words","Escribe cuatro palabras"),t("Listen for clues","Escucha las pistas"),
  t("Score four goals","Marca cuatro goles"),t("Write a story","Escribe una historia"),
  t("Talk with Nico","Habla con Nico"),t("Try five challenges","Supera cinco retos")
 ];
 const titles=["The lost ball","Wet paws","The fruit bowl","Inside my bag","Simon says","The jumping fish","Wake up!","Getting dressed","On the road","An empty cup","Hide and seek","A tiny mouse","By the sea","Birthday wishes","The runaway kite"];
 const title=b===0&&titles[u]?titles[u]:page[u].words.map(x=>x.en).slice(0,2).join(" · ");
 const best=log.flight?.[u];
 const achieved=Object.entries(log.runs).filter(([f,r])=>result(track,+f,r).met).length;
 const checks=[t("An adult verified a new official sample under exam conditions.","Un adulto verificó una muestra oficial nueva en condiciones de examen."),t("A reviewer assessed independent writing.","Se evaluó escritura independiente."),t("A reviewer assessed live speaking.","Se evaluó conversación en vivo.")];
 const area=world===10?5:world<0||world>=11?u%10:world;
 const [sport,arena]=useState(0);
 const [expanded,expand]=useState<Record<number,boolean>>({});
 const [query,search]=useState("");
 const names=[t("Worlds","Mundos"),t("Tutor","Tutor"),t("Level check","Nivel"),t("Timed papers","Simulacros"),t("Family","Familia"),t("Lessons","Lecciones")];
 const list=page.map((v,j)=>({v,j})).filter(({v})=>[v.text,...v.words.flatMap(x=>[x.en,x.mx])].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
 const mixed=log.rounds?.["0-12"];
 const rotation=((mixed?.cycle||0)*3)%page.length;
 const back=()=>nav(world>=11?5:0);
 return <><div ref={top} className="ac">
 {tab===14?<Film key={track} t={t} shelf={log.films} save={films=>save({films})} exit={()=>nav(5)}/>:tab===13?<Dive key={track} t={t} b={b} book={log.dives} save={dives=>save({dives})} exit={()=>nav(5)}/>:tab===12?<Rescue key={track} t={t} beginner={b<2} book={log.rescue} save={rescue=>save({rescue})} exit={()=>nav(5)}/>:tab===11?<Rally key={track} b={b} t={t} g={log.garage} save={garage=>save({garage})} exit={()=>nav(5)}/>:tab===8?<ActionPark key={track+"-"+sport} game={sport} t={t} track={track} cups={log.cups||{}} save={cups=>save({cups})} exit={()=>nav(5)}/>:<>
 <div className="ac-title"><img src={art[0]} alt=""/><div><h3>Cambridge English</h3><small>{t("270 stories · 8 levels + 3 Schools tracks","270 historias · 8 niveles + 3 versiones escolares")}</small></div></div>
 <select aria-label={t("Academy level","Nivel de academia")} value={track} onChange={e=>select(+e.target.value)}>{levelOrder.map(n=><option key={n} value={n}>{levels[n]} · {units[band(n)].length} {t("stories","historias")}</option>)}</select>
 {lost&&<small role="alert">{t("Session only. Progress may be lost.","Solo esta sesión. Es posible perder el avance.")}</small>}
 {world<0&&!flight&&<nav className="ac-row">{[5,0,1,2,3,4].map(i=><button key={i} aria-pressed={tab===i} onClick={()=>nav(i)}>{names[i]}</button>)}</nav>}
 {(tab===5||tab===0||tab===1)&&world<0&&!flight&&<FilmDoor t={t} shelf={log.films} launch={()=>nav(14)}/>}
 {(tab===5||tab===0||tab===1)&&world<0&&!flight&&<button className="dv-door" onClick={()=>nav(13)}><DiveDoor t={t} b={b} book={log.dives}/></button>}
 {tab===5&&<IslandMap key={track} t={t} book={log.mapBook} save={mapBook=>save({mapBook})} due={due.length} review={()=>nav(1)}
 activity={[
  log.garage?.solved??0,
  Object.values(log.rescue?.routes||{}).reduce((a,f)=>a+f.done.length,0),
  (log.cups?.[0]?.runs||0)+(log.cups?.[1]?.runs||0),
  Object.values(log.files?.cards||{}).filter(v=>v.complete).length,
  (log.cups?.[3]?.runs||0)+Object.keys(log.book||{}).length,
  (log.cups?.[2]?.runs||0)+Number(log.rounds?.["0-12"]?.cycle||0)
 ]}
 go={j=>{
  if(j<10){start(j);return}
  if(j>=20){arena(j-20);nav(8);return}
  if(j===14){nav(0);launch(true);return}
  if(j===17){start(12,0);return}
  nav(j===13?9:j===15?10:j===16?6:j)
 }}/>}
 {tab===10&&<DragonCase key={track} t={t} b={b} files={log.files} save={files=>save({files})} exit={()=>nav(5)}/>}
 {tab===9&&<EchoQuest key={track} b={b} t={t} book={log.echo} save={echo=>save({echo})} exit={()=>nav(5)}/>}
 {tab===6&&<AdventureIsland key={track} track={track} t={t} book={log.book||{}} save={book=>save({book})} exit={()=>nav(5)}/>}
 {world<0&&!flight&&(tab===5||tab===0||tab===1)&&<details className="il-quick" key={tab} open={tab!==5}><summary>🎮 {t("All game shortcuts","Accesos a todos los juegos")}</summary>
 {(tab===5||tab===0||tab===1)&&world<0&&!flight&&<RescueDoor t={t} book={log.rescue} go={()=>nav(12)}/> }
 {(tab===5||tab===0)&&world<0&&!flight&&<RallyDoor t={t} g={log.garage} go={()=>nav(11)}/>}
 {(tab===5||tab===0)&&world<0&&!flight&&<DragonDoor t={t} files={log.files} open={()=>nav(10)}/>}
 {(tab===5||tab===0||tab===1)&&world<0&&!flight&&<button className="sky-gate" onClick={()=>nav(9)}><img src={a4} alt=""/><span>🚀 {t("Echo Quest","Misión Eco")}<small>{t("Planet Pop & Spell and Fly","Atrapa planetas y Escribe y vuela")}</small>{log.echo?.flight&&log.echo.flight.at<log.echo.flight.words.length?t("Resume","Continuar")+" "+(log.echo.flight.at+1)+"/"+log.echo.flight.words.length:"10 · 20 · 30"} →</span></button>}
 {((tab===5||tab===0)&&world<0&&!flight)&&<ParkDoors t={t} cups={log.cups||{}} launch={i=>{arena(i);nav(8)}}/>}
 {(tab===5||tab===0)&&world<0&&!flight&&<button className="ai-open" onClick={()=>nav(6)}><img src={a8} alt=""/><span>{t("Adventure Island","Isla Aventura")} →<small>{t("15 games · Play 3 missions","15 juegos · Juega 3 misiones")}</small></span></button>}
 </details>}
 {tab===5&&<>
 {courses&&<button onClick={()=>document.getElementById("english-audio-club")?.scrollIntoView({block:"start"})}>🎧 {t("Recorded lessons, games & placement","Lecciones grabadas, juegos y nivel")} ↓</button>}
 <button onClick={()=>{search("");start(11,page.length-9)}}>✨ {t("New story","Historia nueva")} · {page[page.length-9].words[0].en} →</button>
 <div className="ac-summary"><strong>{page.length} {t("story lessons","lecciones con historia")}</strong><small>{12*page.length} {t("practice questions","preguntas de práctica")}</small></div>
 <button className="ac-main ac-mix" onClick={()=>start(12,0)}>{mixed?.at?t("Resume","Continuar")+" "+(mixed.at+1)+"/20":t("20 mixed questions","20 preguntas variadas")} {mixed?.best!==undefined?"★ "+mixed.best+"/20":""} →</button>
 <input type="search" aria-label={t("Find a lesson","Buscar una lección")} placeholder={t("Find a word or story…","Busca una palabra o historia…")} value={query} onChange={e=>search(e.target.value)}/>
 {!list.length&&<button onClick={()=>search("")}>{t("No match · Show all","Sin resultados · Ver todo")}</button>}
 <div className="ac-lessons">{list.map(({v,j})=>{
  const entry=log.rounds?.[j+"-11"];
  return <article key={j}><div className="ac-topic"><img loading="lazy" alt="" src={art[j%10]}/><div><b>{j+1}. {v.words[0].en} · {v.words[1].en}</b><small>{v.words[2].en} · {v.words[3].en}</small></div></div>
  <div className="ac-row"><button className="ac-main ac-begin" onClick={()=>start(11,j)}>{entry?.at?t("Resume","Continuar")+" "+(entry.at+1)+"/12":t("12 questions","12 preguntas")} →</button>
  <button onClick={()=>{unit(j);nav(0)}}>{t("Games","Juegos")}</button></div>
  {entry?.best!==undefined&&<small>⭐ {t("Best","Mejor")} {entry.best}/12</small>}
  <details><summary>{t("Read & learn","Lee y aprende")}</summary><p lang="en">{v.text}</p><Hear t={t} lines={[v.text]}/>{v.words.map(x=><p key={x.en}><b>{x.en}</b> • {x.mx}</p>)}<p>{t(rules[b][ruleId(b,j)].en,rules[b][ruleId(b,j)].mx)}</p></details></article>
 })}</div>
 </>}
 {tab===0&&<>
 {world>=0&&world<11&&<div className="ac-hero"><img src={art[area]} alt="Nico"/><span>{badges[log.gear]}</span><b>{world===10?t("Jungle delivery","Entrega en la selva"):boss?t("Boss round","Reto final"):world<0?t("Nico’s English Academy","Academia de inglés de Nico"):t(worlds[world][0],worlds[world][1])}</b></div>}
 {flight&&<><button onClick={()=>nav(0)}>← {t("Worlds","Mundos")}</button><StarFlight t={t} seed={u+track*47} scene={page[u]} award={stars=>save({flight:{...log.flight,[u]:Math.max(best??0,stars)}})} leave={()=>nav(0)}/></>}
 {world<0&&!flight&&<>
 <div className="wm-pass">
 <div className="wm-cover"><img src={art[(u+2)%10]} alt=""/><span>{badges[log.gear]} {t("Story","Historia")} {u+1}/{page.length}</span>
 <b lang="en">{title}</b></div>
 <div className="wm-meter"><strong>{t("Worlds finished","Mundos completados")}</strong><strong>{count}/10</strong></div>
 <div className="wm-steps" aria-hidden="true">{completed.map((v,i)=><i key={i} className={v?"won":i===nextWorld?"now":""}/>)}</div>
 {nextWorld>=0?<button className="wm-go" onClick={()=>start(nextWorld)}>{icons[nextWorld]} {t("Next","Sigue")} · {t(worlds[nextWorld][0],worlds[nextWorld][1])} →</button>:<button className="wm-go" onClick={()=>jumpStory((u+1)%page.length)}>🏆 {u+1===page.length?t("Return to story 1","Volver a la historia 1"):t("Next story","Siguiente historia")} →</button>}
 </div>
 <div className="ac-row wm-picker"><button aria-label={t("Previous story","Historia anterior")} onClick={()=>jumpStory((u+page.length-1)%page.length)}>←</button>
 <select value={u} aria-label={t("Story","Historia")} onChange={e=>jumpStory(+e.target.value)}>{page.map((v,j)=><option key={j} value={j}>{j+1}. {b===0&&titles[j]?titles[j]:v.words[0].en+" · "+v.words[1].en}</option>)}</select>
 <button aria-label={t("Next story","Siguiente historia")} onClick={()=>jumpStory((u+1)%page.length)}>→</button></div>
 <button className="wm-flight" onClick={()=>{nav(0);launch(true)}}><img src={a4} alt=""/><span>{t("Star flight","Vuelo estelar")} ↗<small>{best===undefined?t("Match · Spell · Build","Une · Escribe · Arma"):"★ "+best+"/3 · "+t("Play again","Jugar otra vez")}</small></span></button>
 {due.length>0&&<button onClick={()=>start(due[0][1].world,due[0][1].unit,due[0][0])}>↻ {t("Review","Repasar")} ({due.length}) · {due[0][1].label}</button>}
 {b<3&&<button onClick={()=>start(10)}>🐒 {t("Jungle delivery","Entrega en la selva")} • {log.jungle?.[u]!==undefined?"✓ "+t("Solo","Sin ayuda")+" "+log.jungle[u]+"/5":t("5 deliveries","5 entregas")}</button>}
 <div className="ac-grid wm-grid">{worlds.map(([en,mx],j)=><button key={j} onClick={()=>start(j)} className={completed[j]?"wm-done":""}><img src={art[j]} alt=""/><b>{completed[j]?"✓":j+1}</b><span>{t(en,mx)}</span><small>{actions[j]}</small>{log.results?.[u+"-"+j]!==undefined&&<small>{t("No hints","Sin pistas")} · {log.results[u+"-"+j]}%</small>}</button>)}</div>
 <button className="ac-main" onClick={()=>start(9,u,"",true)}>🔥 {t("Optional boss • 10 tasks","Reto opcional • 10 tareas")}</button>
 <small>{t("Choose Nico’s badge. Unlock one every five successful challenges.","Elige la insignia de Nico. Gana una cada cinco retos logrados.")} · {wins}</small>
 <div className="ac-row">{badges.map((x,i)=><button key={i} disabled={wins<i*5} aria-pressed={i===log.gear} onClick={()=>save({gear:i})}>{x}</button>)}</div></>}
 {world>=0&&<>
 <button onClick={back}>← {world>=11?names[5]:t("Map","Mapa")}</button>
 {world===10?<Scene t={t} unit={u} band={b} finish={score=>{save({jungle:{...log.jungle,[u]:score}});nav(0)}}/>:<Mission key={token+focus} resume={world>=11?log.rounds?.[token]:undefined} cards={world>=11?practice(track,world===12?rotation:u,world===12,log,t):deck(track,u,world,log,boss,t).filter(x=>!focus||x.id===focus)} mark={mark} t={t} world={world} finish={(score,total)=>{if(world>=11||!total)return back();if(!focus)save({done:finished.includes(token)?finished:[...finished,token],results:{...log.results,[token]:Math.round(score*100/total)}});nav(0)}}/>}
 </>}
 </>}
 {tab===1&&<><h4>{t("Due now","Para hoy")} · {due.length}</h4>
 <small>{t("Try misses again now. Correct answers return after 1, 3, 7, 14, 30 and 60 days.","Repite errores ahora. Los aciertos vuelven en 1, 3, 7, 14, 30 y 60 días.")}</small>
 {due.map(([id,m])=><button className="ac-choice" key={id} onClick={()=>start(m.world,m.unit,id)}>{icons[m.world]} {m.label} · {m.misses.length} ↻</button>)}
 <h4>{t("Word & grammar notebook","Cuaderno de palabras y gramática")}</h4>
 {page.map((item,j)=>{const r=rules[b][ruleId(b,j)];return <details key={track+"-"+j} onToggle={e=>{const visible=e.currentTarget.open;expand(prev=>({...prev,[j]:visible}))}}><summary>{j+1}. {item.words.map(x=>x.en).join(" · ")}</summary>
 <p>{t(r.en,r.mx)} {r.examples[0].replace("___",r.options[0])}</p>
 <button onClick={()=>start(0,j)}>{t("Try it","Inténtalo")}</button>
 {expanded[j]&&item.words.map(x=>{const m=log.marks["word"+x.en];return <article key={x.en}><b>{x.en} • {x.mx}</b> {m?m.wins+"/"+m.attempts:"—"}<Voice text={x.en.toLowerCase()} t={t} flight/><button onClick={()=>start(4,j,"spell"+x.en)}>{t("Spell","Deletrea")}</button></article>})}</details>})}</>}
 {tab===2&&<Ladder key={track} t={t} track={track} select={select}/>}
 {tab===7&&<><button onClick={()=>nav(3)}>← {t("Timed papers","Simulacros")}</button><QuickEnglish key={track} track={track} t={t} records={log.races||{}} save={races=>save({races})}/></>}
 {tab===3&&<button className="ac-main" onClick={()=>nav(7)}>⏱ {t("Quick challenge · 5 questions","Reto rápido · 5 preguntas")} →</button>}
 {tab===3&&<Papers key={track} t={t} track={track} runs={log.runs} save={runs=>save({runs})}/>}
 {tab===4&&<>{log.dives&&<DiveReport t={t} b={b} book={log.dives}/>}{log.mapBook&&<IslandSummary t={t} book={log.mapBook}/>}{log.rescue&&<RescueReport t={t} book={log.rescue}/>}{log.garage&&<RallyReport t={t} g={log.garage}/>} {log.files&&<CaseReport t={t} files={log.files}/>}{log.echo&&<EchoReport book={log.echo} t={t}/>}<ParkScores t={t} cups={log.cups||{}}/><IslandReport book={log.book||{}} t={t}/><NewCheck key={track} track={track} t={t} e={log.evidence} save={evidence=>save({evidence})}/><h4>{t("First attempts","Primeros intentos")}</h4>
 <small>{t("Practice evidence on this device. Speaking and writing use partner ratings. No predicted grade.","Práctica en este dispositivo. Habla y escritura usan revisión en pareja. Sin predicción de nota.")}</small>
 {[1,0,2,3,4,5,7].map(j=>{const set=marks.filter(x=>x.world===j||j===1&&x.world===6||j===3&&x.world===8),n=set.filter(x=>x.first).length;
 return <article key={j}>{icons[j]} {t(skills[j][0],skills[j][1])} • {set.length?Math.round(n*100/set.length)+"% ("+n+"/"+set.length+")":"—"}<progress value={n} max={set.length||1}/><small>{t("Correct again when due","Otro acierto al repasar a tiempo")} · {set.filter(x=>x.retained).length} / {set.length}</small></article>})}
 <h4>{t("Most missed","Errores frecuentes")}</h4>
 {Object.entries(log.marks).filter(([,m])=>m.misses.length).sort((a,b)=>b[1].misses.length-a[1].misses.length).slice(0,8).map(([id,m])=><button className="ac-choice" key={id} onClick={()=>start(m.world,m.unit,id)}>{icons[m.world]} {m.label} × {m.misses.length}</button>)}
 <h4>{t("Readiness checklist","Preparación")}</h4>
 <p>{achieved}/2 • {t("Different timed forms at 80% in each section, including adult reviews. Local goal only.","Series distintas a tiempo con 80% en cada sección y revisión adulta. Meta interna.")}</p>
 <a href={"https://www.cambridgeenglish.org/exams-and-tests/qualifications/"+prep[track]+"/preparation/"} target="_blank" rel="noreferrer">{t("Official samples","Ejemplos oficiales")} ↗</a>
 {checks.map((label,j)=><button key={j} className="ac-choice" aria-pressed={!!log.checks[j]} onClick={()=>save({checks:checks.map((_,i)=>j===i?!log.checks[i]:!!log.checks[i])})}>{log.checks[j]?"✓":"○"} {label}</button>)}
 <p>{freshPass(log.evidence)?"✓":"○"} {t("First look • 4/5 without the script","Primera vez • 4/5 sin guion")}</p>
 <p>{achieved>=2&&freshPass(log.evidence)&&checks.every((_,j)=>log.checks[j])?t("Discuss next steps with your teacher.","Consulta el siguiente paso con tu docente."):t("Collect more independent evidence.","Faltan evidencias independientes.")}</p></>}
 {world<0&&!flight&&tab!==6&&<button onClick={leave}>{t("More courses & word games","Más cursos y juegos de palabras")} →</button>}
 </>}
 </div>
 {tab===5&&courses&&<div id="english-audio-club" className="ep-card" style={{scrollMarginTop:90}}>{courses}</div>}</>
}
