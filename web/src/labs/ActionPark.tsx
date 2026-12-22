import type {Calls} from "./Radio";
import {SafariGate,Orbit,CodeGate,puzzle} from "./Safari";
import {Cafe,order} from "./Cafe";
import {useState,useRef,useEffect,type CSSProperties} from "react";
import {band,mix,type T} from "./academyBank";
import {rules,units} from "./islandBank";
import {Hear} from "./AcademyAudio";
import nico from "../assets/atlas/nl-nico-english.webp";
import "./action-park.css";

type Match={start:number;at:number;points:number;helped?:boolean;review:string[]};
type RecordCard={calls?:Calls;found?:number[];pending?:number[];recovered?:number;runs:number;first:number;best:number;total?:number;legacy?:number;records?:Record<number,number>;active?:Record<number,Match>;cursor?:number;lastSize?:number};
export type Cups=Record<number,RecordCard>;
const sizes=[10,20,30];
function caption(c:RecordCard|undefined,t:T){
 const active=sizes.find(size=>c?.active?.[size]);
 if(active&&c?.active)return t("Resume","Seguir")+" "+c.active[active].at+"/"+active;
 if(c?.lastSize)return t("Best","Récord")+" "+c.records?.[c.lastSize]+"/"+c.lastSize;
 return "10 · 20 · 30";
}
const football=[
 ["Nico ___ a blue shirt.","has/have/having","One player takes has.","Con un jugador usa has."],
 ["I ___ on the red team.","am/is/are","Use am after I.","Con I usa am."],
 ["There ___ two balls.","are/is/am","Two means more than one.","Dos es más de uno."],
 ["Can you ___ the ball?","kick/kicks/kicking","Use the short verb after can.","Después de can usa el verbo sin terminación."],
 ["Look! The keeper is ___.","jumping/jump/jumps","For an action now, try -ing.","Para una acción en curso usa -ing."],
 ["___ is my hat? On the bench.","Where/Who/How","Ask about a place.","Pregunta por un lugar."],
 ["We have two ___.","goals/goal/a goal","Two needs a plural.","Con dos usa el plural."],
 ["___ are my boots.","These/This/That","Boots is plural.","Boots está en plural."],
 ["Nico has ___ orange ball.","an/a/two","Orange starts with a vowel sound.","Orange empieza con sonido de vocal."],
 ["___ is in goal? Ana!","Who/Where/What colour","Ask about a person.","Pregunta por una persona."],
 ["My friends ___ football.","like/likes/liking","Friends takes the simple verb.","Con friends usa el verbo sin s."],
 ["The ball ___ red.","is/am/are","There is just one ball.","Solo hay una pelota."]
].map(([q,key,en,mx])=>({examples:[q],options:key.split("/"),en,mx}));
const replayShots=[
 "The captain ___ a whistle.","I ___ ready to play.","There ___ three players.","Can you ___ with your left foot?",
 "The striker is ___ over the line.","___ is the ball? Under the seat.","We scored three ___.","___ are our new shirts.",
 "I have ___ extra ticket.","___ has the whistle? Nico!","My cousins ___ tennis.","The goal ___ white."
];
const games=[["⚽","Goal rush","Golazo"],["🎈","Sky pop","Globos"],["🐢","Reef rescue","Rescate marino"],["🥞","Nico’s Café","Café de Nico"],["🚀","Star Safari","Safari estelar"]];
const medals=["🏆","🎖️","🐚","👨‍🍳","🚀"];
export function ParkDoors({t,launch,cups}:{t:T;launch:(n:number)=>void;cups:Cups}){
 return <><SafariGate t={t} go={()=>launch(4)} count={cups[4]?.found?.length||0} caption={caption(cups[4],t)}/><div className="np-doors">{games.slice(0,4).map(([icon,en,mx],i)=><button key={i} onClick={()=>launch(i)}>
 <span aria-hidden="true">{icon}</span>{t(en,mx)}<b>{caption(cups[i],t)}</b>{!!cups[i]?.pending?.length&&<small className="np-count">↻ {t("Rematch","Revancha")} · {cups[i].pending?.length}</small>}</button>)}</div></>
}
export function ParkScores({t,cups}:{t:T;cups:Cups}){
 return <details><summary>{t("Action games","Juegos de acción")}</summary>
 {games.map(([icon,en,mx],i)=>{const c=cups[i];return <p key={i}>{icon} {t(en,mx)} · {c?.runs?t("First try","Al primer intento")+" "+c.first+"/"+(c.total??3*c.runs):"—"}
 {c&&(c.legacy??c.best)>0&&<small>{t("Previous best","Récord anterior")} · {c.legacy??c.best}/3</small>}
 {i===4&&c&&<small>{t("Planets","Planetas")} · {c.found?.length||0}/6</small>}
 {i===4&&c?.calls&&<small>{t("Radio replies built","Respuestas formadas")} · {Object.values(c.calls).reduce((n,x)=>n+x.at,0)}/42<br/>{t("Said aloud (self-reported)","En voz alta (según el estudiante)")} · {Object.values(c.calls).reduce((n,x)=>n+x.spoken.toString(2).split("1").length-1,0)}/42</small>}
 {c?.recovered?<small>{t("Solved in a rematch","Resueltos en la revancha")} · {c.recovered}</small>:null}
 {sizes.map(size=>{const match=c?.active?.[size],best=c?.records?.[size];return match||best!=null?<small key={size}>{size} · {best!=null?t("Best","Récord")+" "+best+"/"+size:""} {match?t("In progress","En curso")+" "+match.at+"/"+size:""}</small>:null})}</p>})}</details>
}
const animals=["fish","turtle","crab"],hues=["pink","green","gold"],paint=["#ff719e","#7dfa9c","#ffe260"];
const spots=["left","middle","right"];
const sky=["#f64879","#00afd5","#9b5bf4","#f98622","#13b890","#ec569b"];
const style=(v:Record<string,string>)=>v as CSSProperties;

function Buddy({species,hue}:{species:number;hue:number}){
 return <svg aria-hidden="true" viewBox="0 0 100 74" fill={paint[hue]} stroke="#102e52" strokeWidth="3" strokeLinejoin="round">
 {species===0?<><path d="M25 32Q-2 1 7 38Q-2 69 28 48M40 24Q49 -6 67 22"/><ellipse cx="54" cy="39" rx="36" ry="26"/><path d="M31 32q-13 8 2 19" fill="none" stroke="#fff"/></>:
 species===1?<><path d="M22 32Q-7 0 12 37Q-4 68 27 49M39 20Q60 -12 57 25M23 48Q41 84 49 54"/><ellipse cx="38" cy="36" rx="30" ry="23"/><path d="M20 35l10-13 17 4 3 17-14 8-16-6Z" fill="#157964" stroke="white"/><circle cx="70" cy="38" r="24"/></>:
 <><path d="M28 44Q6 44 4 56M28 51Q10 53 12 67M72 44Q94 44 96 56M72 51Q90 53 88 67M20 39Q-4 31 8 9l10 14 6-13q13 17-4 29M80 39Q104 31 92 9L82 23l-6-13Q63 27 80 39"/><ellipse cx="50" cy="42" rx="33" ry="23"/></>}
 <g transform={"translate("+[63,70,50][species]+" 36)"}>{[-10,10].map(x=><g key={x}><circle cx={x} cy="-3" r="8" fill="white" strokeWidth="1.5"/><circle cx={x+1} cy="-2" r="4" fill="#142950" stroke="none"/><circle cx={x+2} cy="-4" r="1.6" fill="white" stroke="none"/></g>)}<path d="M-6 10q6 8 12 0" fill="none" strokeLinecap="round"/></g></svg>
}

export default function ActionPark({t,track,game:mode,cups,save,exit}:{t:T;track:number;game:number;cups:Cups;save:(v:Cups)=>void;exit:()=>void}){
 const [retry,replay]=useState<number[]>([]);
 const practicing=retry.length>0;
 const [size,lengthOf]=useState(0),[start,offset]=useState(0),[review,reviewed]=useState<string[]>([]);
 const [round,setRound]=useState(0),[wins,setWins]=useState(0),[hint,setHint]=useState(""),[solved,solve]=useState(false),[done,finish]=useState(false),[end,summary]=useState(false);
 const [pop,burst]=useState(-1);
 const [pos,move]=useState(1),[letter,spell]=useState(0),[sound,enable]=useState(true),[still,pause]=useState(()=>typeof matchMedia!=="undefined"&&matchMedia("(prefers-reduced-motion: reduce)").matches);
 const audio=useRef<AudioContext|null>(null),playfield=useRef<HTMLDivElement>(null);
 useEffect(()=>{playfield.current?.scrollIntoView({block:"start"});return()=>{void audio.current?.close().catch(()=>{});audio.current=null}},[]);
 function ping(high:number,win=false,force=false){
  if(!sound&&!force)return;
  try{
   const ctx=audio.current??(audio.current=new AudioContext());
   if(ctx.state==="suspended")void ctx.resume().catch(()=>{});
   (win?[1,1.25,1.5,2]:[1]).forEach((pitch,i)=>{
    const osc=ctx.createOscillator(),gain=ctx.createGain(),at=ctx.currentTime+i*.09;
    osc.frequency.value=high*pitch;gain.gain.setValueAtTime(.001,at);gain.gain.exponentialRampToValueAtTime(.065,at+.012);gain.gain.exponentialRampToValueAtTime(.001,at+.24);
    osc.connect(gain).connect(ctx.destination);osc.start(at);osc.stop(at+.25)
   })
  }catch{/* Visual cues always work. */}
 }
 const b=band(track),c:RecordCard=cups[mode]||{runs:0,first:0,best:0},index=retry[round]??start+round;
 const safari=mode===4,stage=Math.floor(index/5),slot=index%5;
 const game=safari?(slot===4?4:(slot+stage)%4):mode;
 const n=safari?stage:index,found=c.found||[],task=puzzle(stage,b,practicing);
 const earned=safari&&game===4&&!found.includes(task.zone)?[...found,task.zone]:found;
 const destination=games[safari&&(!size||end)?mode:game];
 const radio={calls:c.calls||{},level:b,save:(calls:Calls)=>save({...cups,[mode]:{...c,calls}})};
 const pending=c.pending||[],variation=practicing?1:0;
 const [icon,en,mx]=destination,last=round===size-1;
 const grammar=rules[b].flatMap((rule,i)=>rule.examples.map((sentence,j)=>({rule,sentence,order:i+j*rules[b].length}))).sort((x,y)=>x.order-y.order);
 if(b===0)football.forEach((rule,i)=>grammar.splice(i*3,0,{rule,sentence:rule.examples[0],order:0}));
 const {rule:r,sentence:original}=grammar[n%grammar.length];
 const shot=football.indexOf(r);
 const sentence=practicing?(shot>=0?replayShots[shot]:r.examples.find(x=>x!==original)??original):original;
 const keeper=(n*2+1+variation)%3;
 const pool=Array.from(new Map(units[b].flatMap(u=>u.words).filter(w=>/^[a-z]+$/i.test(w.en)).map(w=>[w.en.toLowerCase(),w])).values());
 const word=pool[n%pool.length],letters=word.en.toUpperCase(),goal=letters[letter],chunk=Math.floor(letter/5)*5;
 const tiles=mix([...new Set((letters.slice(chunk,chunk+5)+"AEIOULNS").split(""))].slice(0,6),n+chunk+variation*31);
 const target=mix([0,1,2,3,4,5],Math.floor(n/6)+track)[(n+variation*3)%6],row=Math.floor(target/3),col=target%3;
 const species=(i:number)=>(i+n+Math.floor(i/3))%3,hue=(i:number)=>(Math.floor(i/3)+2*n+Math.floor(n/6))%3;
 const animal=animals[species(target)],other=animals[species((1-row)*3+col)],colour=hues[hue(target)],side=row?"bottom":"top",direction=row?"below":"above";
 const opposite=hues[hue((1-row)*3)],location=col===1?"in the middle":"on the "+spots[col];
 const clues=[
 "Find the "+colour+" "+animal+".",
 "Save the "+animal+" in the "+side+" row.",
 "Which "+animal+" is "+location+"?",
 "Pick the "+animal+" "+direction+" the "+other+".",
 "Find the "+colour+" animal "+location+".",
 "Leave the "+opposite+" "+animal+" alone. Help the other "+animal+".",
 "Go to the "+side+" row. Pick the animal "+location+".",
 "One "+animal+" is "+opposite+". Rescue its twin.",
 "Look "+direction+" the "+opposite+" "+other+". Who is there?",
 "Ignore the "+(row?"top":"bottom")+" row. Choose the "+animal+"."
 ];
 const clue=clues[(Math.floor(n/3)+Math.min(b,5))%clues.length];
 const ticket=order(n,b,practicing);
 const solution=game===4?task.line+" → "+task.answer:game===3?ticket.line+" → "+ticket.answer:game===0?sentence.replace("___",r.options[0]):game===1?word.en+" · "+word.mx:clue+" → "+colour+" "+animal;
 function storeMatch(size:number,value:Match,queue=pending,planets=found){
  save({...cups,[mode]:{...c,found:planets,pending:queue,active:{...c.active,[size]:value},cursor:Math.max(c.cursor??3*c.runs,value.start+size)}})
 }
 function begin(size:number){
  replay([]);
  const match=c.active?.[size]??{start:c.cursor??3*c.runs,at:0,points:0,review:[]};
  if(!c.active?.[size])storeMatch(size,match);
  lengthOf(size);offset(match.start);setRound(match.at);setWins(match.points);reviewed(match.review);summary(false);
  reset();if(match.helped)setHint(t("Try again. You can do it!","¡Inténtalo de nuevo!"));
  playfield.current?.scrollIntoView({block:"start"})
 }
 function rematch(){
  const deck=pending.slice(0,10);
  if(!deck.length)return;
  replay(deck);lengthOf(deck.length);setRound(0);setWins(0);reviewed([]);summary(false);reset();
  playfield.current?.scrollIntoView({block:"start"})
 }
 const rematchButton=pending.length>0&&<button className="np-retry" onClick={rematch}>↻ {t("Rematch","Revancha")} · {Math.min(10,pending.length)}</button>;
 function miss(msg:string){
  if(practicing){
   if(!hint)save({...cups,[mode]:{...c,pending:[...pending.filter(id=>id!==index),index]}});
   setHint(msg);ping(195);return
  }
  if(!hint)storeMatch(size,{start,at:round,points:wins,review,helped:true});
  setHint(msg);ping(195)
 }
 function win(x:number){
  if(done)return;
  move(x);finish(true);ping(420,true);
  const points=wins+Number(!hint),notes=hint?[...review,solution]:review;
  setWins(points);reviewed(notes);
  if(practicing){
   if(!hint)save({...cups,[mode]:{...c,pending:pending.filter(id=>id!==index),recovered:(c.recovered||0)+1}});
   return
  }
  const queue=hint&&!pending.includes(index)?[...pending,index]:pending;
  if(!last){storeMatch(size,{start,at:round+1,points,review:notes},queue,earned);return}
  const active={...c.active};delete active[size];
  save({...cups,[mode]:{...c,found:earned,pending:queue,active,runs:c.runs+1,first:c.first+points,total:(c.total??c.runs*3)+size,legacy:c.legacy??c.best,
   lastSize:size,records:{...c.records,[size]:Math.max(c.records?.[size]??0,points)}}})
 }
 function reset(){solve(false);finish(false);setHint("");spell(0);move(1);burst(-1)}
 function next(){
  if(last)summary(true);
  else{setRound(round+1);reset()}
  playfield.current?.scrollIntoView({block:"start"})
 }
 const cheer=[t("GOAL!","¡GOOOL!"),t("You spelled it!","¡Lo deletreaste!"),t("Rescued!","¡A salvo!"),t("Delicious!","¡Delicioso!"),t("Code cracked!","¡Código resuelto!")];
 return <div ref={playfield} className="np" data-still={still}>
 <div className="np-tools"><button onClick={exit}>‹ {t("Back","Volver")}</button><strong>{icon} {t(en,mx)}</strong>
 <button aria-label={t("Game sounds","Sonidos del juego")} aria-pressed={sound} onClick={()=>{enable(!sound);if(!sound)ping(510,false,true)}}>{sound?"🔊":"🔇"}</button>
 <button aria-label={t("Pause motion","Pausar movimiento")} aria-pressed={still} onClick={()=>pause(!still)}>{still?"▶":"Ⅱ"}</button></div>
 {!size?<div className="np-length">
 {safari&&<><Orbit t={t} found={found} {...radio}/><small>{t("Play four games, then crack a code to land on a planet. Tap a planet to see your postcard.","Juega cuatro juegos y descifra un código para aterrizar. Toca un planeta para ver tu postal.")}</small></>}
 <h4>{t("How many questions?","¿Cuántas preguntas?")}</h4>
 {sizes.map((v,i)=>{const match=c.active?.[v],best=c.records?.[v];return <button key={v} onClick={()=>begin(v)}>
 <b>{v}</b><span>{match?t("Resume","Continuar")+" · "+match.at+"/"+v:[t("Warm-up","Calentamiento"),t("Challenge","Desafío"),t("Championship","Campeonato")][i]}
 <small>{best!=null?t("Best","Récord")+" "+best+"/"+v:t("Questions","Preguntas")+" · "+v}</small></span>{["🥉","🥈","🏆"][i]}</button>})}
 {rematchButton}
 <small>{t("Pause any time. Each answer saves your place on this device.","Pausa cuando quieras. Cada respuesta guarda tu avance en este dispositivo.")}</small></div>
 :end?<div className="np-final"><div>{medals[mode]}</div><h4>{practicing?t("Rematch complete!","¡Revancha terminada!"):t(size+" questions complete!","¡"+size+" preguntas completadas!")}</h4><p>{t("First try","Al primer intento")} · {wins}/{size}</p>
 {rematchButton}
 {safari&&<Orbit t={t} found={found} {...radio}/>}
 {practicing&&<small>{t("Your original score stays the same.","Tu puntuación original se conserva.")}</small>}
 {review.length>0&&<details><summary>{t("Practise again","Repasa")} · {review.length}</summary>{review.map((x,i)=><p lang="en" key={i}>{x}</p>)}</details>}
 <button onClick={()=>{lengthOf(0);replay([])}}>{t("New round","Otra ronda")}</button> <button onClick={exit}>{t("Finish","Terminar")}</button></div>:<>
 <div className="np-score"><b>{practicing?t("Rematch","Revancha"):t("Question","Pregunta")} {round+1}/{size}</b><span>★ {wins} {t("first try","al primer intento")}</span></div>
 <div className="np-progress" aria-hidden="true">{[0,1,2,3,4].slice(0,size-5*Math.floor(round/5)).map(i=><i key={i} data-win={i<round%5+Number(done)}>{i<round%5+Number(done)?"★":safari&&!practicing?games[i===4?4:(i+stage)%4][0]:5*Math.floor(round/5)+i+1}</i>)}</div>
 {safari&&!practicing&&<div className="ns-bar"><b style={{width:((round+Number(done))*100/size)+"%"}}/></div>}
 <div className="np-round" key={index+"-"+variation}>
 {game===4?<CodeGate task={task} {...{t,miss,win,ping,done}}/>:game===3?<Cafe ticket={ticket} {...{t,miss,win,ping,done}}/>:game===0?<><h4 lang="en">{solved?sentence.replace("___",r.options[0]):sentence}</h4>
 <div className="np-pitch np-scene">
 <div className="np-net">{spots.map((s,i)=><button key={s} lang="en" disabled={!solved||done} onClick={()=>i===keeper?miss(t("The keeper is there. Aim for an empty space!","Ahí está el portero. ¡Busca un espacio libre!")):win(i)}>{i===keeper?<span>🥅<b>🧤</b></span>:<span>◎</span>}{s}</button>)}</div>
 <div className="np-ball" data-goal={done} style={{left:(done?17+pos*33:50)+"%",bottom:done?"58%":"3%"}}><span>⚽</span></div>
 </div>
 {!solved?<><small>{t("Finish the sentence to unlock your kick.","Completa la frase para poder tirar.")}</small><div className="np-pick">{mix(r.options,n+9+variation).map(x=><button key={x} lang="en" onClick={()=>{if(x===r.options[0]){solve(true);ping(620)}else miss(t(r.en,r.mx))}}>{x}</button>)}</div></>:!done&&<strong>{t("Shoot! Tap an open spot in the net.","¡Tira! Toca un espacio libre en la portería.")}</strong>}
 </>:game===1?<><h4>{t("Pop the letters in order","Revienta las letras en orden")} · <span lang="es-MX">{word.mx}</span></h4>
 <div className="np-word" lang="en">{letters.split("").map((x,i)=><b key={i} data-lit={i<letter}>{i<letter||hint||b===0?x:"_"}</b>)}</div>
 <div className="np-sky np-scene">{tiles.map((x,i)=><button key={chunk+"-"+i} disabled={done} lang="en" style={style({"--tone":sky[i],"--time":(-i*.58)+"s"})} onClick={()=>{
 if(x!==goal){miss(t("Look for the next letter in gold.","Busca la siguiente letra en dorado."));return}
 burst(i);spell(letter+1);if(letter+1===letters.length)win(1);else ping(410+letter*45)
 }} data-tip={!!hint&&x===goal}>{x}</button>)}{pop>=0&&<span className="np-pop" key={"burst"+letter} aria-hidden="true" style={{left:(17+33*(pop%3))+"%",top:(pop<3?25:75)+"%"}}>{letters[letter-1]}</span>}</div>
 {!done&&<button onClick={()=>miss(t("Follow the gold letters.","Sigue las letras doradas."))}>{t("Hint","Pista")}</button>}
 </>:<><h4 lang="en">{clue}</h4>
 <div className="np-reef np-scene">
 <div className="np-sub" style={{left:(done?17+col*33:50)+"%",top:done?(row?"73%":"36%"):"12%"}}><img alt="Nico" src={nico}/></div>
 {Array.from({length:6},(_,i)=><button key={i} lang="en" disabled={done} aria-label={hues[hue(i)]+" "+animals[species(i)]} data-saved={done&&i===target} style={style({"--time":(-i*.7)+"s"})} onClick={()=>i===target?win(i):miss(t("Look in the "+(row?"bottom":"top")+" row for a "+animal+".","Busca en la fila de "+(row?"abajo":"arriba")+" "+["un pez","una tortuga","un cangrejo"][species(target)]+"."))}><Buddy species={species(i)} hue={hue(i)}/></button>)}
 </div></>}
 {done&&<div className="np-sparks" aria-hidden="true">{sky.map((color,i)=><i key={color} style={{left:(10+i*16)+"%",color,animationDelay:i*.058+"s"}}>★</i>)}</div>}
 <div role="status">{done?<div className="np-cheer">{cheer[game]} {game===1?word.en:""} ★</div>:hint&&game!==3&&game!==4&&!(game===0&&solved&&hint===t(r.en,r.mx))?<p className="np-help">{hint}</p>:null}</div>
 {done&&<button className="ac-main" onClick={next}>{last?(practicing?t("See results","Ver resultados"):t("Collect medal","Recoge tu medalla")):(round+1)%5===0?t("Checkpoint! Keep playing","¡Etapa completa! Sigue jugando"):t("Next","Siguiente")} →</button>}
 {done&&!last&&(round+1)%5===0&&<button onClick={exit}>{t("Take a break","Descansar")}</button>}
 <Hear key={Number(solved)} t={t} lines={[game===0?sentence.replace("___",solved?r.options[0]:"blank"):game===1?word.en:game===3?ticket.line:game===4?task.line:clue]}/>
 </div></>}
 </div>
}
