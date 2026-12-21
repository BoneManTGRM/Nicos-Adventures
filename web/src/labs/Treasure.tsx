import {useRef,useState} from "react";
import Voice from "./EnglishSound";
import art from "./treasure.webp";
import home from "./rescueMilo.webp";
import {scenes,worldId,places,readBook,begin,challenge,collect,type Book,type Run} from "./hunt";
import "./treasure.css";
type T=(a:string,b:string)=>string;
const picture=(i:number)=>({backgroundImage:"url("+(i<4?art:home)+")",backgroundPosition:(i%2)*100+"% "+(Math.floor(i/2)%2)*100+"%"});
export function HuntBanner({t,open}:{t:T;open:()=>void}){
 return <button className="th-banner" type="button" onClick={open}>
 <span style={picture(0)}/><b>{t("Nico’s Treasure Hunt","La búsqueda del tesoro de Nico")}<small>{t("Hear a clue. Tap the picture →","Escucha y toca la imagen →")}</small></b></button>
}
type Props={t:T;storage:string;leave:()=>void};
export default function Treasure({t,storage,leave}:Props){
 const key=storage?storage+".hunt1":"";
 const [book,set]=useState(()=>readBook(key));
 const [screen,show]=useState<"map"|"play"|"album"|"award">("map");
 const [mode,choose]=useState(book.run?.mode??0),[word,inspect]=useState(-1);
 const [last,keep]=useState<Run|null>(null);
 const [saved,report]=useState(!!key);
 const root=useRef<HTMLDivElement>(null);
 function top(){if(root.current&&root.current.getBoundingClientRect().top<76)root.current.scrollIntoView({block:"start"})}
 function save(b:Book){
  set(b);if(key)try{localStorage.setItem(key,JSON.stringify(b));report(true)}catch{report(false)}
 }
 const modes=[t("Find it","Busca"),t("Riddles","Acertijos"),t("Two taps","Dos toques")];
 const name=(w:number)=>t(places[w][0],places[w][1]);
 function start(w:number,m:number){
  const r=book.run?.world===w&&book.run.mode===m?book.run:begin(w,m);
  keep(null);save({...book,run:r});choose(m);show("play");top();
 }
 function map(){show("map");inspect(-1);top()}
 function album(){show("album");inspect(-1);top()}
 // Keep the solved picture visible while the saved book already points to the next clue.
 const r=screen==="play"&&last?last:book.run;
 const item=word>=0?scenes[Math.floor(word/4)][word%4]:null;
 return <section className="th" ref={root}>
 <div className="th-tools"><button onClick={screen==="map"?leave:map}>‹ {screen==="map"?t("Course","Curso"):t("Map","Mapa")}</button>
 <b>★ {book.stars.length}/24</b>
 <button onClick={album}>{t("Album","Álbum")} · {book.words.length}/32</button></div>
 {!saved&&<small>{t("Playing without saved progress","Jugando sin guardar el progreso")}</small>}
 {screen==="map"&&<>
 <h3>{t("Nico’s Treasure Hunt","La búsqueda del tesoro de Nico")}</h3>
 {r&&<button className="ep-next" onClick={()=>start(r.world,r.mode)}>{t("Resume","Continuar")} · {name(r.world)} · {modes[r.mode]} {r.turn+1}/{r.order.length} →</button>}
 <div className="th-modes">{modes.map((m,i)=><button key={m} onClick={()=>choose(i)} aria-pressed={mode===i}>{m}</button>)}</div>
 <small>{[t("Hear a word and find it in the picture.","Escucha una palabra y búscala en la imagen."),t("Work out what Nico is describing.","Adivina qué describe Nico."),t("Remember two things. Tap them in order.","Recuerda dos cosas. Tócalas en orden.")][mode]}</small>
 {r&&<small>{t("Starting a different round replaces this one. You keep your stars and stickers.","Si empiezas otra ronda, se sustituye la anterior. Conservas tus estrellas y estampas.")}</small>}
 <div className="th-grid">{places.map((_,i)=><button key={i} onClick={()=>start(i,mode)}><span style={picture(i)}>{book.stars.includes(i*3+mode)&&<b>★</b>}</span>{name(i)}</button>)}</div>
 </>}
 {screen==="play"&&r&&<HuntTurn key={r.world+"-"+r.mode+"-"+r.turn} {...{r,t}} title={name(r.world)}
 assist={()=>save({...book,run:{...r,helped:true}})} found={()=>{keep(r);save(collect(book,r))}} next={()=>{
  if(book.run)keep(null);else show("award");
  top()
 }}/>}
 {screen==="album"&&<>
 <h3>{t("My picture dictionary","Mi diccionario ilustrado")}</h3>
 {item?<div className="th-word"><button onClick={()=>inspect(-1)}>‹ {t("All stickers","Todas las estampas")}</button>
 <div className="th-scene" style={picture(worldId(Math.floor(word/4)))}><i className="th-ring" style={{left:item.x+"%",top:item.y+"%"}}/></div>
 <b lang="en">{item.name}</b><span lang="es-MX">{item.mx}</span>
 <div lang="en">{item.clue}</div><Voice text={item.clue} t={t}/></div>:<>
 <small>{book.words.length?t("Tap a sticker to hear its clue.","Toca una estampa para escuchar su pista."):t("Find things with Nico to fill your album.","Busca objetos con Nico para llenar tu álbum.")}</small>
 {places.map((_,w)=><div key={w}><strong>{name(w)}</strong><div className="th-stickers">{scenes[worldId(w)].map((x,j)=>{
  const i=worldId(w)*4+j;
  const pos=(v:number,part:number)=>100*(part+Math.min(.6,Math.max(0,v/100-.2)))/1.6;
  return book.words.includes(i)?<button key={i} onClick={()=>{inspect(i);top()}}><span style={{...picture(w),backgroundPosition:pos(x.x,w%2)+"% "+pos(x.y,Math.floor(w/2)%2)+"%"}}/>{x.name}</button>:<span key={i} aria-label={t("Not found yet","Por descubrir")}>?</span>
 })}</div></div>)}
 </>}</>}
 {screen==="award"&&last&&<div className="th-word"><div className="th-scene" style={picture(last.world)}><b className="th-prize">★</b></div>
 <h3>{name(last.world)} · {t("You did it!","¡Lo lograste!")}</h3>
 <span>{scenes[worldId(last.world)].map(x=>x.name).join(" · ")}</span>
 <button className="ep-next" onClick={album}>{t("See my stickers","Ver mis estampas")}</button>
 <button onClick={()=>start(last.world,(last.mode+1)%3)}>{modes[(last.mode+1)%3]} →</button>
 <button onClick={map}>{t("Finish for now","Terminar por ahora")}</button></div>}
 </section>
}
function HuntTurn({r,t,title,next,assist,found}:{r:Run;t:T;title:string;next:()=>void;assist:()=>void;found:()=>void}){
 const {first,other,row,prompt}=challenge(r);
 const [one,hit]=useState(false),[won,win]=useState(false),[peek,reveal]=useState(false),[hint,light]=useState(false),[miss,wrong]=useState(-1);
 const target=one?other:first;
 function tap(i:number){
  if(i!==target){wrong(i);assist();return}
  wrong(-1);light(false);
  if(r.mode===2&&!one)hit(true);else {win(true);found()}
 }
 return <article className="th-turn">
 <div className="th-tools"><b>{title}</b><span>{r.turn>=4?t("Try again","Repaso"):t("Clue","Pista")} {r.turn+1}/{r.order.length}</span></div>
 <div className="th-layout"><div className="th-scene" style={picture(r.world)}>
 {row.map((x,i)=><button type="button" key={x.name} aria-label={x.name} disabled={won||one&&i===first}
 style={{left:x.x+"%",top:x.y+"%"}} className={i===first&&(one||won)||won&&r.mode===2&&i===other?"th-ok":hint&&i===target?"th-lit":miss===i?"th-no":""}
 onClick={()=>tap(i)}>{i===first&&(one||won)||won&&r.mode===2&&i===other?"✓":i===miss?"?":"+"}</button>)}
 {won&&<b className="th-prize">★</b>}
 </div>
 <div className="th-actions">
 {won?<><strong lang="en">{row[first].name}{r.mode===2?" → "+row[other].name:""}</strong>
 <span lang="es-MX">{row[first].mx}{r.mode===2?" → "+row[other].mx:""}</span>
 <button className="ep-next" onClick={next}>{r.turn===r.order.length-1&&(!r.helped||r.turn>=4)?t("See my star ★","Ver mi estrella ★"):t("Next clue →","Siguiente pista →")}</button>
 <div lang="en">{prompt}</div><Voice text={prompt} t={t}/></>:<>
 <strong aria-live="polite">{one?t("Good! Now the second one.","¡Bien! Ahora el segundo."):r.mode===2?t("Listen. Tap two in order.","Escucha. Toca dos en orden."):t("Listen. Tap the right spot.","Escucha. Toca el lugar correcto.")}</strong>
 <Voice text={prompt} t={t}/>
 {miss>=0&&<small role="status">{t("You found","Encontraste")} <b lang="en">{row[miss].name}</b> · {row[miss].mx}. {t("Listen again.","Escucha otra vez.")}</small>}
 {peek&&<div className="ep-text" lang="en">{prompt}</div>}
 <div className="th-modes"><button onClick={()=>reveal(!peek)}>{peek?t("Hide","Ocultar"):t("Read clue","Leer pista")}</button><button onClick={()=>{assist();light(true)}}>{t("Show me","Muéstrame")}</button></div></>}
 </div></div></article>
}
