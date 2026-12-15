import {useLabProgress} from "./useLabProgress";
import {useRef,useState,type ReactNode} from "react";
import {art} from "./creatures/art";
import {cardNumber,earn,finishes,forMix,fresh,keyFor,nameFor,putCard,safeName,type Card,type Deck} from "./creatures/deck";
import {species} from "./creatures/species";
import Hybrid,{CreatureArt,type Recipe} from "./creatures/Hybrid";
import FieldLab from "./creatures/FieldLab";
import PrintCards from "./creatures/PrintCards";
import Quests from "./creatures/Quests";
import Portrait from "./creatures/Portrait";
import "./creature.css";

const paths={
 card:"M6 2H18Q20 2 20 4V20Q20 22 18 22H6Q4 22 4 20V4Q4 2 6 2ZM8 17H16M12 6L15 10L12 14L9 10Z",
 lab:"M9 3H15M10 3V9L4 18Q2 21 6 21H18Q22 21 20 18L14 9V3M8 14H16",
 album:"M3 5Q7 2 12 6Q17 2 21 5V20Q17 17 12 21Q7 17 3 20ZM12 6V21",
 bolt:"M14 2L4 14H11L10 22L21 9H14Z",
 save:"M12 2V15M7 10L12 15L17 10M3 15V21H21V15",
 pen:"M3 21L4 16L16 4Q19 1 21 4Q23 6 20 8L8 20ZM14 6L18 10M4 16L8 20",
 arrow:"M8 4L16 12L8 20"
};
function Icon({kind}:{kind:keyof typeof paths}){
 return <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill={kind==="bolt"?"currentColor":"none"} stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round"><path d={paths[kind]}/></svg>;
}
function Actions({children}:{children:ReactNode}){return <div className="nc-actions">{children}</div>}
type Mode="cards"|"mix"|"album"|"quests";
type Pane="lab"|"make";
export default function Creature({es,lesson=1}:{es:boolean;lesson?:number}){
 const t=(en:string,mx:string)=>es?mx:en,l=+es;
 const {progress,keep:save,saved:available}=useLabProgress();
 const deck:Deck=progress.creatures??{stars:[],cards:[]};
 const [mode,setMode]=useState<Mode>(lesson>1?"mix":"cards");
 const [pane,setPane]=useState<Pane>("lab");
 const [card,setCard]=useState<Card>(()=>deck.cards.find(c=>!c.recipe&&c.id===0)??fresh(0));
 const [mix,setMix]=useState<Recipe>();
 const [run,setRun]=useState(0);
 const [reply,setReply]=useState(-1);
 const [message,say]=useState<"added"|"png"|"error"|"">("");
 const [ready,setReady]=useState(false);
 const canvas=useRef<HTMLCanvasElement>(null);
 const top=useRef<HTMLDivElement>(null),panel=useRef<HTMLDivElement>(null);
 const id=card.id,item=species[id],star=deck.stars.includes(id),won=reply===item.correct;
 const saved=deck.cards.find(c=>keyFor(c)===keyFor(card));
 function keep(next:Deck){save({creatures:next});}
 function focusTop(){
   requestAnimationFrame(()=>{
     if(top.current&&top.current.getBoundingClientRect().top<72)top.current.scrollIntoView({block:"start"});
   });
 }
 function show(c:Card,next:Pane="lab"){
   setCard(c);setRun(0);setReply(-1);say("");setMode("cards");setPane(next);focusTop();
   if(c.recipe)setMix(c.recipe);
 }
 function wild(n:number){
   const next=(n+species.length)%species.length;
   show(deck.cards.find(c=>!c.recipe&&c.id===next)??fresh(next));
 }
 function cast(){setRun(n=>n+1);}
 function forge(recipe:Recipe){
   const base=forMix(recipe);
   show(deck.cards.find(c=>keyFor(c)===keyFor(base))??base,"make");
 }
 function update(patch:Partial<Card>){say("");setCard({...card,...patch});}
 function selectPane(p:Pane){
   setPane(p);say("");
   requestAnimationFrame(()=>{
    if(panel.current&&panel.current.getBoundingClientRect().top>innerHeight*.5)panel.current.scrollIntoView({block:"start"});
   });
 }
 function download(){
   if(!canvas.current||!ready)return;
   try{
    const a=document.createElement("a");
    a.download="Nico-Labs-"+cardNumber(card).replace("#","")+ ".png";
    a.href=canvas.current.toDataURL("image/png");document.body.appendChild(a);a.click();a.remove();say("png");
   }catch{say("error");}
 }
 function answer(n:number){
   setReply(n);
   if(n===item.correct){keep(earn(deck,card));cast();}
 }
 function openTab(m:Mode){
   if(m==="cards"&&mode==="cards"&&card.recipe){wild(0);return;}
   setMode(m);setRun(0);say("");focusTop();
 }
 const gems=deck.gems??[];
 function reward(i:number){
   const c=deck.cards.find(a=>a.id===i&&!a.recipe)??fresh(i);
   keep(putCard({...deck,gems:[...new Set([...gems,i])]},c));
 }
 const empty=!deck.cards.length;
 const starProgress=<span className="nc-progress" aria-label={t("Science stars","Estrellas de ciencia")}>★ {deck.stars.length}/{species.length}</span>;
 return <div className="nl-creature" lang={es?"es-MX":"en"} ref={top}>
   <div className="nc-nav" role="group" aria-label={t("Creature Lab","Crea criaturas")}>
    <button data-cc="cards" aria-pressed={mode==="cards"} onClick={()=>openTab("cards")}><Icon kind="card"/>{t("Cards","Cartas")}</button>
    <button data-cc="mix" aria-pressed={mode==="mix"} onClick={()=>openTab("mix")}><Icon kind="lab"/>{t("Mix lab","Mezclar")}</button>
    <button data-cc="quests" aria-pressed={mode==="quests"} onClick={()=>openTab("quests")}><Icon kind="bolt"/>{t("Quests","Misiones")}</button>
    <button data-cc="album" aria-pressed={mode==="album"} onClick={()=>openTab("album")}><Icon kind="album"/>{t("Album","Álbum")} {deck.cards.length||""}</button>
   </div>
   {!available&&<p role="status">{t("Session only. Download your card before leaving.","Solo para esta sesión. Descarga tu carta antes de salir.")}</p>}
   {mode==="mix"&&<Hybrid es={es} start={mix} onDraft={setMix} onForge={forge}/>}
   {mode==="quests"&&<Quests es={es} completed={gems} reward={reward} inspect={wild}/>}
   {mode==="album"&&<section className="nc-album">
     <div className="nc-header"><h3>{t("My cards","Mis cartas")}</h3><span className="nc-gem">◆ {gems.length}/12</span>{starProgress}</div>
     {empty?<p>{t("Win a science star or save a card to start your album.","Gana una estrella de ciencia o guarda una carta para empezar tu álbum.")}</p>:
     <div className="nc-tiles">{deck.cards.map(c=>
      <button key={keyFor(c)} data-collected={keyFor(c)} onClick={()=>show(c,"make")} style={{borderColor:finishes[c.foil][3]}}>
       {c.recipe?<CreatureArt recipe={c.recipe}/>:<img src={art[c.id]} alt="" loading="lazy"/>}
       <span>{gems.includes(c.id)&&"◆ "}{deck.stars.includes(c.id)&&"★ "}{nameFor(c)}</span>
      </button>)}</div>}
     <p className="nc-caption">{t("Each player can keep one card per creature or mix.","Cada jugador puede guardar una carta por criatura o mezcla.")}</p>
     {deck.stars.length===species.length&&<h3 className="nc-done">{t("All 12 science stars earned!","¡Ganaste las 12 estrellas de ciencia!")}</h3>}
     <PrintCards key={l} es={es}/>
     <h3>{t("Find a power","Elige un poder")}</h3>
     <div className="nc-tiles">{species.map((sp,i)=>
       <button key={i} data-browse={i} onClick={()=>wild(i)}><img src={art[i]} alt=""/><span>{gems.includes(i)&&"◆ "}{deck.stars.includes(i)&&"★ "}{sp.name}</span></button>)}</div>
     {(!empty||deck.stars.length>0||gems.length>0)&&<button className="nc-delete" onClick={()=>{
      if(confirm(t("Clear this player’s creature cards, gems and science stars?","¿Borrar las cartas, gemas y estrellas de ciencia de este jugador?"))){
        keep({cards:[],stars:[]});setCard(fresh(0));setReply(-1);setMix(undefined);setPane("lab");
      }
     }}>{t("Clear album","Borrar álbum")}</button>}
   </section>}
   {mode==="cards"&&<div className="nc-display">
     <section className="nc-stage" aria-label={t("Creature card","Carta de criatura")}>
      <Portrait key={keyFor(card)+"-"+id} card={card} es={es} run={run} star={star} gem={gems.includes(id)} canvas={canvas} onPower={cast} onStep={d=>wild(id+d)} ready={setReady}/>
      <Actions>
        {card.recipe?<button data-change-mix onClick={()=>openTab("mix")}><Icon kind="pen"/>{t("Edit mix","Editar")}</button>:
        <button data-cc-prev aria-label={t("Previous creature","Criatura anterior")} onClick={()=>wild(id-1)}><Icon kind="arrow"/></button>}
        <button data-cast onClick={cast}><Icon kind="bolt"/>{t("Use power","Usar poder")}</button>
        {!card.recipe&&<button data-cc-next aria-label={t("Next creature","Siguiente criatura")} onClick={()=>wild(id+1)}><Icon kind="arrow"/></button>}
      </Actions>
     </section>
     <div className="nc-right">
      <div className="nc-switch">
        <button aria-pressed={pane==="make"} data-cc-edit onClick={()=>selectPane("make")}><Icon kind="pen"/>{t("Make card","Crear carta")}</button>
        <button aria-pressed={pane==="lab"} data-cc-try onClick={()=>selectPane("lab")}><Icon kind="lab"/>{t("Test power","Probar poder")}</button>
      </div>
      <div ref={panel} className="nc-panel">
       {pane==="make"?<>
        <div className="nc-header"><h3>{t("My power card","Mi carta de poder")}</h3>{starProgress}</div>
        <label>{t("Creature nickname","Apodo de la criatura")}
          <input value={card.name} maxLength={14} autoComplete="off" data-cc-name placeholder={nameFor({...card,name:""})} onChange={e=>update({name:safeName(e.target.value)})}/>
        </label>
        <b>{t("Foil color","Color del marco")}</b>
        <div className="nc-foils">{finishes.map((f,i)=><button key={i} data-foil={i} aria-label={f[l]} aria-pressed={card.foil===i}
         onClick={()=>update({foil:i})} style={{background:"linear-gradient(140deg,"+f[4]+","+f[2]+" 34%,"+f[3]+" 63%,"+f[4]+")"}}>{i===card.foil?"✓":""}</button>)}</div>
        {card.recipe&&<label>{t("Borrow a power","Elige un poder")}
         <select data-borrow value={id} onChange={e=>{update({id:+e.currentTarget.value});setReply(-1);setRun(0);}}>
         {species.map((sp,i)=><option key={i} value={i}>{sp.power[l]} · {sp.animal[l]}</option>)}</select>
        </label>}
        <p className="nc-caption">{gems.includes(id)&&t("◆ Your gem is lit. ","◆ Tu gema brilla. ")}{star?t("Your science star is on the card.","Tu estrella de ciencia ya está en la carta."):t("Try the power test to add a gold star.","Prueba el poder para añadir una estrella dorada.")}</p>
        <button className="nc-main-btn" data-cc-save onClick={()=>{keep(putCard(deck,card));say("added");}}><Icon kind="album"/>{saved?t("Update in album","Actualizar carta"):t("Add to album","Guardar en álbum")}</button>
        <button className="nc-main-btn nc-mint" data-cc-png disabled={!ready} onClick={download}><Icon kind="save"/>{t("Download card","Descargar carta")}</button>
        <div role="status">{message==="added"?t("Saved to your album!","¡Carta guardada!"):message==="png"?t("PNG ready. Look in Downloads.","Busca el archivo PNG en Descargas."):message==="error"?t("Couldn’t download. Try a screenshot.","Haz una captura de pantalla si no puedes descargar."):""}</div>
        <button className="nc-link" onClick={focusTop}>{t("See my card","Ver mi carta")} ↑</button>
        {saved&&<button className="nc-delete" onClick={()=>{
          if(confirm(t("Remove this card? You keep your rewards.","¿Quitar esta carta? Conservas tus premios."))){
           keep({...deck,cards:deck.cards.filter(c=>keyFor(c)!==keyFor(card))});say("");setMode("album");focusTop();
          }
        }}>{t("Remove card","Quitar carta")}</button>}
       </>:<>
        <div className="nc-header"><h3>{item.animal[l]}</h3>{starProgress}</div>
        <p className="nc-blurb">{item.trade[l]}</p>
        <FieldLab key={id} id={id} es={es}/>
        <div className="nc-quiz">
         <b>{star?"★ ":"☆ "}{t("Science challenge","Reto de ciencia")}</b>
         <h3>{item.question[l]}</h3>
         {item.options.map((choice,i)=><button key={i} data-cc-answer={i} data-outcome={reply===i?won?"hit":"miss":""} disabled={won||reply===i} onClick={()=>answer(i)}><span>{"ABC"[i]}</span>{choice[l]}</button>)}
         <div role="status">{reply<0?null:won?<div className="nc-result">
          <b>★ {t("Power mastered!","¡Dominaste el poder!")}</b>
          <p>{item.explain[l]}</p>
          <p>{t("Your starred card is in the album.","La carta con estrella está en tu álbum.")}</p>
          <button className="nc-main-btn" data-prize onClick={()=>{selectPane("make");focusTop();}}>{t("See my card","Ver mi carta")} ↑</button>
          <button className="nc-link" data-cc-continue onClick={()=>wild(deck.stars.length===species.length?(id+1)%species.length:nextUnsolved(id,deck.stars))}>{t("Next creature","Otra criatura")} →</button>
         </div>:<p className="nc-tip">{t("Try again. ","Intenta otra vez. ")}{item.fact[l]}</p>}</div>
        </div>
        <details className="nc-notes"><summary>{t("Animal science for grown-ups","Ciencia para adultos")}</summary>
        <p>{t("The characters and magic are imaginary. The animal adaptations are real.","Las criaturas y la magia son imaginarias. Las adaptaciones de los animales son reales.")}</p>
        <a href={item.url} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">{item.source} ↗</a></details>
       </>}
      </div>
     </div>
    </div>}
 </div>;
}

function nextUnsolved(id:number,stars:number[]){
 for(let n=1;n<=species.length;n++){
  const i=(id+n)%species.length;
  if(!stars.includes(i))return i;
 }
 return 0;
}
