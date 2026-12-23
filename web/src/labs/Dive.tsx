import {useEffect,useRef,useState} from "react";
import {animals,award,queue,sites,targets,type DiveBook} from "./diveBank";
import {mix,type T} from "./academyBank";
import {Hear,Mic} from "./AcademyAudio";
import {useChimes} from "./sky";
import "./dive.css";

const position=(i:number)=>({backgroundPosition:i%3*50+"% "+Math.floor(i%9/3)*50+"%"});
const title=(t:T)=>t("Ocean Explorers","Exploradores del mar");
type Base={book?:DiveBook;t:T;b:number};
const critter=(id:number,size:number)=>id>=size-9?id-size+9:id%9;
export function DiveDoor({t,b,book={}}:Base&{go?:()=>void}){
 const size=sites(b).length;
 return <span className="dv-label"><i style={position(critter(queue(book,size,Date.now()).next,size))}/><span>{title(t)}<small>{Object.keys(book.log||{}).length}/{size} {t("dives · Match, listen & read","buceos · Une, escucha y lee")}</small></span></span>
}
export function DiveReport({t,b,book={}}:Base){
 const list=sites(b),log=book.log||{};
 return <details><summary>🐬 {title(t)} · {Object.keys(log).length}/{list.length}</summary>
 <p>{t("Ready for review","Para repasar")} · {queue(book,list.length,Date.now()).due.length}</p>
 {Object.entries(log).map(([key,x])=>{
 const s=list[+key];if(!s)return null;
 const weak=Array.from(new Set(x.again.map(i=>i===8?t("Reading","Lectura"):s.words[i%4].en)));
 return <p key={key}>{+key+1}. {s.words[0].en} · {t("Best","Mejor")} {x.best}/9 {weak.length?" · ↻ "+weak.join(", "):"✓"}</p>
 })}</details>
}
export default function Dive({book={},b,t,save,exit}:Base&{save:(v:DiveBook)=>void;exit:()=>void}){
 const list=sites(b),size=list.length,{due,next}=queue(book,size,Date.now());
 const [id,pick]=useState(next),[phase,step]=useState(-1),[left,select]=useState(-1),[wrong,reject]=useState(-1);
 const [misses,miss]=useState<number[]>([]),[solved,solve]=useState<number[]>([]),[right,pass]=useState(false),[hint,show]=useState(false);
 const [order,sort]=useState([0,1,2,3]),[seed,change]=useState(0),[album,open]=useState(-1);
 const [quest,explore]=useState(false);
 const [rush,play]=useState(false);
 const ref=useRef<HTMLDivElement>(null),ping=useChimes(!!book.quiet);
 const s=list[id],animal=critter(id,size),name=(i:number)=>t(animals[i][0],animals[i][1]);
 const found=new Set(Object.keys(book.log||{}).map(k=>critter(+k,size)));
 const target=order[phase-4]??0;
 const label=(i:number)=>list[i].translation?"🐠 "+name(critter(i,size)):list[i].words.map(w=>w.en).join(" · ");
 function reset(){select(-1);reject(-1);pass(false);show(false)}
 function begin(j:number){
  pick(j);step(0);reset();sort(targets(book,j));change((book.turns||0)*47+j);miss([]);solve([]);open(-1);
  ref.current?.scrollIntoView({block:"start"})
 }
 function flag(k:number){miss(m=>m.includes(k)?m:[...m,k])}
 function pair(i:number){
  if(left<0||solved.includes(i))return;
  if(i!==left){flag(left);reject(i);return}
  solve([...solved,i]);ping([440+phase*80,660+phase*80]);reset();step(phase+1)
 }
 function answer(i:number){
  if(right)return;
  if(i!==(phase===8?0:target)){flag(phase===8?8:target+4);reject(i);return}
  pass(true);ping(phase===8?[523,659,784,1047,1319]:[523,784]);reject(-1);
  if(phase===8)save(award(book,id,misses,Date.now()))
 }
 const end=phase===8&&right;
 const progress=phase<0?0:phase+Number(right);
 const follow=due.find(k=>k!==id)??list.findIndex((_,k)=>!book.log?.[k]);
 return <div className="dv" ref={ref}>
 <div className="dv-top"><button onClick={()=>quest?explore(false):rush?play(false):phase<0?exit():step(-1)}>‹ {rush||quest?t("Back","Volver"):phase<0?t("Back","Volver"):t("Dives","Buceos")}</button>
 <strong>{title(t)}</strong><button aria-label={t("Sound effects","Efectos")} aria-pressed={!book.quiet} onClick={()=>save({...book,quiet:!book.quiet})}>{book.quiet?"🔕":"🔔"}</button></div>
 {quest?<Treasure t={t} animal={animal} words={s.words} ping={ping} best={book.gems?.[id]||0} record={n=>save({...book,gems:{...book.gems,[id]:n}})} done={()=>explore(false)}/>:rush?<Rush t={t} animal={animal} best={book.pearls?.[animal]||0} ping={ping} record={score=>save({...book,pearls:{...book.pearls,[animal]:score}})} album={phase<0} done={()=>play(false)}/>:phase<0?<>
 <div className="dv-tank" style={water(book.home||0)}>
 {Array.from(found).slice(0,9).map((a,k)=><button key={a} className="dv-friend" aria-label={t("Choose ","Elegir ")+name(a)} style={{...position(a),left:6+k%5*19+(k>4?8:0)+"%",top:(k>4?48:10)+k%2*8+"%",animationDelay:-k*.7+"s"}} onClick={()=>{open(a);pick(size-9+a);ping([660,880])}}/>)}
 {!found.size&&<strong>{t("Find nine ocean friends!","¡Encuentra nueve amigos del mar!")}</strong>}
 <small>💎 {Object.values(book.gems||{}).reduce((x,y)=>x+y,0)} · {name(animal)}</small></div>
 <div className="dv-homes">{waters(t).map((w,k)=><button key={k} aria-label={w} aria-pressed={(book.home||0)===k} onClick={()=>save({...book,home:k})} style={water(k)}><span>{w}</span></button>)}</div>
 <select aria-label={t("Dive lesson","Lección de buceo")} value={id} onChange={e=>{pick(+e.target.value);open(-1)}}>{list.map((_,i)=><option key={i} value={i}>{book.log?.[i]?"✓ ":""}{i+1}. {label(i)}</option>)}</select>
 <button className="dv-gold" onClick={()=>begin(id)}>{t("Dive in","¡Al agua!")} · {name(animal)} →</button>
 <button className="dv-quest" onClick={()=>{explore(true);ref.current?.scrollIntoView({block:"start"})}}>💎 {t("Treasure Trail","Ruta del tesoro")} · {book.gems?.[id]||0}/12</button>
 {found.has(animal)&&<button onClick={()=>{play(true);ref.current?.scrollIntoView({block:"start"})}}>🫧 {t("Replay Pearl Rush","Jugar Carrera de perlas")} · 🏆 {book.pearls?.[animal]||0}</button>}
 {!!due.length&&<button onClick={()=>begin(due[0])}>↻ {t("Review","Repasar")} · {due.length} · {list[due[0]].words[0].en}</button>}
 <div className="dv-album">{animals.map((_,i)=><button key={i} aria-label={name(i)} aria-pressed={album===i} onClick={()=>{open(i);pick(size-9+i);ref.current?.scrollIntoView({block:"start"})}} style={position(i)}><span>{found.has(i)?"★ ":""}{name(i)}</span></button>)}</div>
 <strong>⭐ {found.size}/9 · {Object.keys(book.log||{}).length}/{size} {t("dives","buceos")}</strong>
 <p>{t("Pick an animal or lesson. Finish a dive to race!","Elige un animal o una lección. ¡Termina un buceo para correr!")}</p>
</>:<>
 <div className="dv-top"><strong>{name(animal)} · {progress}/9</strong><progress max={9} value={progress}/></div>
 <div className="dv-picture" data-end={end} style={position(animal)}>{mix([0,1,2,3,4,5,6,7,8],seed).map(j=><i key={j} data-lit={j<progress}>{j===progress?"✦":""}</i>)}</div>
 {phase<4?<><strong>{t("Match English and Spanish","Une inglés y español")}</strong>
 <div className="dv-pairs">{[order,mix([0,1,2,3],seed+22)].map((arr,col)=><div key={col}>{arr.map(i=><button key={i} lang={col?"es-MX":"en"} disabled={solved.includes(i)||!!col&&left<0} aria-pressed={!col&&left===i} data-wrong={!!col&&wrong===i} onClick={()=>col?pair(i):(select(i),reject(-1))}>{solved.includes(i)?"✓ ":""}{col?s.words[i].mx:s.words[i].en}</button>)}</div>)}</div>
 {left>=0&&<Hear lines={[s.words[left].en]} t={t}/>}
 {wrong>=0&&<p role="status">{t("Try another match.","Prueba otra pareja.")}</p>}</>:end?<><strong role="status">⭐ {name(animal)} · {9-misses.length}/9 {t("without help","sin ayuda")}</strong>
 <button className="dv-gold" onClick={()=>{play(true);ref.current?.scrollIntoView({block:"start"})}}>🫧 {t("Play Pearl Rush","Carrera de perlas")} →</button>
 <button className="dv-quest" onClick={()=>{explore(true);ref.current?.scrollIntoView({block:"start"})}}>💎 {t("Treasure Trail","Ruta del tesoro")} · {book.gems?.[id]||0}/12</button>
 {misses.length>0&&<button onClick={()=>begin(id)}>↻ {t("Retry this dive","Repetir este buceo")}</button>}
 <button className="dv-gold" onClick={()=>begin(follow<0?(id+1)%size:follow)}>{t("Next dive","Siguiente buceo")} →</button>
 <button onClick={()=>step(-1)}>{t("My aquarium","Mi acuario")} · {found.size}/9</button></>:<>
 {phase===8?<><p lang="en">{s.text}</p><Hear lines={[s.text]} t={t}/><strong lang="en">{s.q}</strong></>:<>
 <strong>{t("Listen. What does it mean?","Escucha. ¿Qué significa?")}</strong><Hear key={target} lines={[s.words[target].en]} t={t}/></>}
 {right?<><strong role="status">✓ {s.words[target].en} · {s.words[target].mx}</strong><button className="dv-gold" onClick={()=>{step(phase+1);reset()}}>{t("Next","Siguiente")} →</button>
 <details><summary>{t("Say it yourself","Dilo tú")}</summary><Mic t={t}/></details></>:<>
 {mix(phase===8?[0,1,2]:[0,1,2,3],seed+phase).map(i=><button key={i} data-wrong={i===wrong} lang={phase===8?"en":"es-MX"} onClick={()=>answer(i)}>{phase===8?s.options[i]:s.words[i].mx}</button>)}
 {wrong>=0&&<p role="status">{t("Try again or ask for a clue.","Intenta de nuevo o pide una pista.")}</p>}
 {hint?<strong>{phase===8?s.translation||s.options[0]:s.words[target].en}</strong>:<button onClick={()=>{flag(phase===8?8:target+4);show(true)}}>💡 {t("Hint","Pista")}</button>}</>}
 </>}</>}
 </div>
}

function Rush({t,animal,best,ping,record,done,album}:{album:boolean;t:T;animal:number;best:number;ping:(notes:number[])=>void;record:(s:number)=>void;done:()=>void}){
 const [mode,set]=useState<"ready"|"fast"|"calm"|"pause"|"finish">("ready");
 const [gate,advance]=useState(0),[points,score]=useState(0),[streak,chain]=useState(0);
 const [trail,roll]=useState(()=>course()),[lane,move]=useState(1),[flash,say]=useState("");
 const board=useRef<HTMLDivElement>(null),lock=useRef(false);
 function course(){return Array.from({length:12},()=>Math.floor(Math.random()*3))}
 const target=trail[gate],gold=gate%4===3,active=mode==="fast"||mode==="calm";
 function start(fast:boolean){
  roll(course());advance(0);score(0);chain(0);move(1);say("");set(fast?"fast":"calm");board.current?.focus()
 }
 function hit(i:number){
  if(lock.current||!active)return;
  lock.current=true;
  const win=i===target,bonus=win?(gold?3:1)+(streak>=2?1:0):0;
  chain(win?streak+1:0);score(points+bonus);
  say(win?"+"+bonus+(streak>=2?" ⚡":""):t("Keep swimming!","¡Sigue nadando!"));
  ping(win?[523+streak*40,784+streak*40,gold?1568:1047]:[330,262]);
  if(gate===11){
   if(points+bonus>best)record(points+bonus);
   set("finish")
  }else advance(gate+1)
 }
 useEffect(()=>{lock.current=false},[gate,mode]);
 useEffect(()=>{
  if(mode!=="fast")return;
  function hide(){if(document.hidden)set("pause")}
  document.addEventListener("visibilitychange",hide);
  return ()=>document.removeEventListener("visibilitychange",hide)
 },[mode]);
 const dirs=["Left","Middle","Right"];
 return <><strong>🫧 {t("Pearl Rush","Carrera de perlas")} · {points} 🏆 {best}</strong>
 <div className="dv-sea" style={water(Math.floor(gate/3))} tabIndex={0} ref={board} onKeyDown={e=>{
  const i=["ArrowLeft","ArrowUp","ArrowRight"].indexOf(e.key);
  if(active&&i>=0&&!e.repeat){e.preventDefault();move(i);if(mode==="calm")hit(i)}
 }}>
 {active||mode==="pause"?<>
 <strong>{gate+1}/12 · <span lang="en">{dirs[target]}</span> · {streak}⚡</strong>
 <div className="dv-wave" key={gate} style={{animationDuration:mode==="calm"?"0s":(2.3-gate*.09)+"s",animationName:mode==="calm"?"none":"dv-drift",animationPlayState:mode==="fast"?"running":"paused"}} onAnimationEnd={e=>{if(e.target===e.currentTarget&&mode==="fast")hit(lane)}}>
 {dirs.map((d,i)=><i key={d}>{i===target?<b data-gold={gold}/>:"🪼"}</i>)}</div>
 <div className="dv-swim" style={{left:(lane+.5)*100/3+"%",...position(animal)}}/>
 <div className="dv-pads">{dirs.map((d,i)=><button key={d} disabled={!active} aria-label={d} aria-pressed={lane===i} onClick={()=>{move(i);if(mode==="calm")hit(i)}}>{["←","↑","→"][i]}</button>)}</div>
 <small key={gate+"f"}>{flash}</small></>:<>
 <div className="dv-medal" style={position(animal)}/>
 <strong>{mode==="finish"?points+" 🫧 · "+(points>=22?"🥇":points>=12?"🥈":"🥉"):t("Catch the pearls!","¡Atrapa las perlas!")}</strong>
 </>}
 </div>
 {active||mode==="pause"?mode==="calm"?<p>{t("Tap the lane with the pearl.","Toca el carril de la perla.")}</p>:<button onClick={()=>set(mode==="pause"?"fast":"pause")}>{mode==="pause"?t("Resume","Continuar"):t("Pause","Pausa")}</button>:<>
 <p>{t("Tap a lane to steer past the jellyfish. Gold pearls are worth 3. Catch three in a row for extra points!","Toca un carril para esquivar las medusas. Las perlas doradas valen 3. ¡Atrapa tres seguidas para ganar puntos extra!")}</p>
 <button className="dv-gold" onClick={()=>start(true)}>⚡ {t("Race","Correr")}</button>
 <button onClick={()=>start(false)}>{t("One move at a time","Sin prisa")}</button></>}
 <button onClick={done}>‹ {album?t("My aquarium","Mi acuario"):t("Dive results","Resultados")}</button></>
}

const waters=(t:T)=>[t("Reef","Arrecife"),t("Caves","Cuevas"),t("Temple","Templo"),t("Wreck","Barco")];
const water=(k:number)=>({backgroundPosition:k%2*100+"% "+Math.floor(k/2)*100+"%"});
type Word={en:string;mx:string};
function Treasure({t,animal,words,ping,best,record,done}:{t:T;animal:number;words:Word[];ping:(notes:number[])=>void;best:number;record:(n:number)=>void;done:()=>void}){
 const [seed,shuffle]=useState(()=>Math.floor(Math.random()*100000));
 const [stage,setStage]=useState(0),[gems,earn]=useState(0),[lane,swim]=useState(1);
 const [missed,mark]=useState<number[]>([]),[wrong,shake]=useState(-1),[won,win]=useState(false),[help,show]=useState(false);
 const [retry,repeat]=useState<number[]>([]);
 const round=retry.length?retry[stage]:stage,zone=Math.floor(round/3),kind=round%3;
 const index=mix([0,1,2,3],seed)[(zone+kind)%4],word=words[index];
 const letters=Array.from(word.en).map((x,i)=>x===" "?-1:i).filter(i=>i>=0);
 const gap=letters[(seed+round)%letters.length];
 const letter=word.en[gap],other=mix(Array.from("abcdefghijklmnopqrstuvwxyz").filter(x=>x!==letter.toLowerCase()),seed+round);
 const choices=kind===2?[letter,...other.slice(0,2)]:[kind?word.mx:word.en,...mix(words.filter((_,i)=>i!==index),seed+round).slice(0,2).map(v=>kind?v.mx:v.en)];
 const lanes=mix([0,1,2],seed+round*7),end=stage===(retry.length||12)-1&&won;
 const boat=useRef<HTMLDivElement>(null);
 function reset(){win(false);shake(-1);show(false)}
 function flag(){if(!missed.includes(round))mark([...missed,round])}
 function choose(i:number){
  if(won)return;
  swim(i);
  if(lanes[i]!==0){flag();shake(i);ping([330,262]);return}
  win(true);shake(-1);
  const total=gems+Number(!missed.includes(round));
  earn(total);
  if(!retry.length&&stage===11&&total>best)record(total);
  ping(stage===(retry.length||12)-1?[523,659,784,1047,1319,1568]:[523,784,1047])
 }
 function replay(again:number[]){
  repeat(again);mark([]);earn(0);setStage(0);if(!again.length)shuffle(seed+53);reset();
  boat.current?.scrollIntoView({block:"start"})
 }
 return <div className="dv-route" ref={boat}>
 <div className="dv-top"><strong>{retry.length?t("Try again","Repaso"):waters(t)[zone]} · {stage+1}/{retry.length||12}</strong><strong>💎 {gems} · 🏆 {best}</strong></div>
 <div className="dv-lagoon" style={water(zone)}>
 <div className="dv-trail">{waters(t).map((w,i)=><span key={w} data-now={i===zone}>{i===zone?w:i<zone&&!retry.length?"✓":"◇"}</span>)}</div>
 <div className="dv-swim" style={{...position(animal),left:(lane+.5)*100/3+"%"}}/>
 <div key={round} className="dv-drops">{lanes.map((v,i)=><span key={i} data-win={won&&v===0}>{won?v===0?"💎":"":wrong===i?"🫧":"🔒"}</span>)}</div>
 {end&&<strong role="status">{gems===stage+1?"🏆":"⭐"} {t("Treasure found!","¡Encontraste el tesoro!")}</strong>}
 </div>
 {won?<><strong role="status">✓ {word.en} · {word.mx}</strong>
 {end?<>{!!missed.length&&<button className="dv-gold" onClick={()=>replay(missed)}>↻ {t("Practise missed clues","Repasar pistas")} · {missed.length}</button>}
 <button onClick={()=>replay([])}>{t("New run","Otra partida")} →</button></>:<button className="dv-gold" onClick={()=>{setStage(stage+1);reset()}}>{round%3===2&&!retry.length?waters(t)[zone+1]:t("Next","Siguiente")} →</button>}
 <Hear lines={[word.en]} t={t}/></>:<>
 <strong>{[t("Find the English word","Encuentra la palabra en inglés"),t("Listen and choose the meaning","Escucha y elige el significado"),t("Find the missing letter","Encuentra la letra que falta")][kind]}</strong>
 {kind===1?<Hear lines={[word.en]} t={t}/>:<strong className="dv-clue" lang={kind?"en":"es-MX"}>{kind?word.en.slice(0,gap)+"_"+word.en.slice(gap+1):word.mx}</strong>}
 {kind===2&&<span>{word.mx}</span>}
 <div className="dv-lanes">{lanes.map((v,i)=><button key={i} data-wrong={wrong===i} lang={kind===1?"es-MX":"en"} onClick={()=>choose(i)}>{choices[v]}</button>)}</div>
 {wrong>=0&&<span role="status">{t("Try another lock!","¡Prueba otro candado!")}</span>}
 {help?<strong>{word.en} · {word.mx}</strong>:<button onClick={()=>{flag();show(true)}}>💡 {t("Hint","Pista")}</button>}</>}
 <button onClick={done}>‹ {t("Back","Volver")}</button>
 </div>
}
