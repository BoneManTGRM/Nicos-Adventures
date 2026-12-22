import {useState,useRef,useEffect,type CSSProperties} from "react";
import {band,mix,type T} from "./academyBank";
import {rules,units} from "./islandBank";
import {Hear} from "./AcademyAudio";
import nico from "../assets/atlas/nl-nico-english.webp";
import "./action-park.css";

export type Cups=Record<number,{runs:number;first:number;best:number}>;
const games=[["⚽","Goal rush","Golazo"],["🎈","Sky pop","Globos"],["🐢","Reef rescue","Rescate marino"]];
const medals=["🏆","🎖️","🐚"];
export function ParkDoors({t,launch,cups}:{t:T;launch:(n:number)=>void;cups:Cups}){
 return <div className="np-doors">{games.map(([icon,en,mx],i)=><button key={i} onClick={()=>launch(i)}>
 <span aria-hidden="true">{icon}</span>{t(en,mx)}{cups[i]?.runs>0&&<b>{medals[i]} {cups[i].best}/3</b>}</button>)}</div>
}
export function ParkScores({t,cups}:{t:T;cups:Cups}){
 return <details><summary>{t("Action games","Juegos de acción")}</summary>
 {games.map(([icon,en,mx],i)=>{const c=cups[i];return <p key={i}>{icon} {t(en,mx)} · {c?t("First try","Al primer intento")+" "+c.first+"/"+(3*c.runs):"—"}</p>})}</details>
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

export default function ActionPark({t,track,game,cups,save,exit}:{t:T;track:number;game:number;cups:Cups;save:(v:Cups)=>void;exit:()=>void}){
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
 const b=band(track),c=cups[game]||{runs:0,first:0,best:0},n=(c.runs-Number(done&&round===2))*3+round;
 const [icon,en,mx]=games[game],r=rules[b][n%rules[b].length],sentence=r.examples[Math.floor(n/rules[b].length)%2];
 const keeper=(n*2+1)%3;
 const pool=units[b].flatMap(u=>u.words).filter(w=>/^[a-z]+$/i.test(w.en));
 const word=pool[(n*7+Math.floor(n/pool.length))%pool.length],letters=word.en.toUpperCase(),goal=letters[letter],chunk=Math.floor(letter/5)*5;
 const tiles=mix([...new Set((letters.slice(chunk,chunk+5)+"AEIOULNS").split(""))].slice(0,6),n+chunk);
 const target=mix([0,1,2,3,4,5],Math.floor(n/3)+track)[round],row=Math.floor(target/3),col=target%3;
 const species=(i:number)=>(i+n+Math.floor(i/3))%3,hue=(i:number)=>(Math.floor(i/3)+2*n)%3;
 const animal=animals[species(target)],other=animals[species((1-row)*3+col)];
 const clue=b===0?"Find the "+hues[hue(target)]+" "+animal+".":b===1?"Find the "+animal+(row?" below":" above")+" the "+other+".":b<4?"Rescue the "+animal+" in the "+(row?"bottom":"top")+" row. Leave the other one alone.":"Ignore the "+hues[hue((1-row)*3)]+" "+animal+". Rescue its twin in the opposite row.";
 function miss(msg:string){setHint(msg);ping(195)}
 function win(x:number){
  if(done)return;
  move(x);finish(true);ping(420,true);
  const points=wins+Number(!hint);setWins(points);
  if(round===2)save({...cups,[game]:{runs:c.runs+1,first:c.first+points,best:Math.max(c.best,points)}})
 }
 function next(){
  if(round===2&&!end){summary(true);return}
  if(end){summary(false);setWins(0)}
  setRound((round+1)%3);solve(false);finish(false);setHint("");spell(0);move(1);burst(-1);
  playfield.current?.scrollIntoView({block:"start"})
 }
 const cheer=[t("GOAL!","¡GOOOL!"),t("You spelled it!","¡Lo deletreaste!"),t("Rescued!","¡A salvo!")];
 return <div ref={playfield} className="np" data-still={still}>
 <div className="np-tools"><button onClick={exit}>‹ {t("Back","Volver")}</button><strong>{icon} {t(en,mx)}</strong>
 <button aria-label={t("Game sounds","Sonidos del juego")} aria-pressed={sound} onClick={()=>{enable(!sound);if(!sound)ping(510,false,true)}}>{sound?"🔊":"🔇"}</button>
 <button aria-label={t("Pause motion","Pausar movimiento")} aria-pressed={still} onClick={()=>pause(!still)}>{still?"▶":"Ⅱ"}</button></div>
 {end?<div className="np-final"><div>{medals[game]}</div><h4>{t("Three missions complete!","¡Tres misiones completas!")}</h4><p>{t("First try","Al primer intento")} · {wins}/3</p>
 <button onClick={next}>{t("New round","Otra ronda")}</button> <button onClick={exit}>{t("Finish","Terminar")}</button></div>:<>
 <div className="np-progress" aria-label={t("Round","Ronda")+" "+(round+1)+"/3"}>{[0,1,2].map(i=><i key={i} data-win={i<round+Number(done)}>{i<round+Number(done)?"★":i+1}</i>)}</div>
 <div className="np-round" key={game+"-"+n}>
 {game===0?<><h4 lang="en">{solved?sentence.replace("___",r.options[0]):sentence}</h4>
 <div className="np-pitch np-scene">
 <div className="np-net">{spots.map((s,i)=><button key={s} lang="en" disabled={!solved||done} onClick={()=>i===keeper?miss(t("The keeper is there. Aim for an empty space!","Ahí está el portero. ¡Busca un espacio libre!")):win(i)}>{i===keeper?<span>🥅<b>🧤</b></span>:<span>◎</span>}{s}</button>)}</div>
 <div className="np-ball" data-goal={done} style={{left:(done?17+pos*33:50)+"%",bottom:done?"58%":"3%"}}><span>⚽</span></div>
 </div>
 {!solved?<><small>{t("Finish the sentence to unlock your kick.","Completa la frase para poder tirar.")}</small><div className="np-pick">{mix(r.options,n+9).map(x=><button key={x} lang="en" onClick={()=>{if(x===r.options[0]){solve(true);ping(620)}else miss(t(r.en,r.mx))}}>{x}</button>)}</div></>:!done&&<strong>{t("Shoot! Tap an open spot in the net.","¡Tira! Toca un espacio libre en la portería.")}</strong>}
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
 <div role="status">{done?<div className="np-cheer">{cheer[game]} {game===1?word.en:""} ★</div>:hint&&!(game===0&&solved&&hint===t(r.en,r.mx))?<p className="np-help">{hint}</p>:null}</div>
 {done&&<button className="ac-main" onClick={next}>{round===2?t("Collect medal","Recoge tu medalla"):t("Next","Siguiente")} →</button>}
 <Hear key={Number(solved)} t={t} lines={[game===0?sentence.replace("___",solved?r.options[0]:"blank"):game===1?word.en:clue]}/>
 </div></>}
 </div>
}
