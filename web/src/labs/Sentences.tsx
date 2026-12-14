import { useState } from "react";
import { ActionDrawing, FriendDrawing, WordScene } from "./WordArt";
import { Listen, useReader } from "./WordTools";

const friends=[
  ["cat","cat","cats","gato","gatos"],
  ["robot","robot","robots","robot","robots"],
  ["fox","fox","foxes","zorro","zorros"],
  ["frog","frog","frogs","rana","ranas"],
] as const;
const actions=[
  {art:"sing", en:["sings","sing","sang"], mx:["canta","cantan","cantó","cantaron","cantará","cantarán"]},
  {art:"jump", en:["jumps","jump","jumped"], mx:["salta","saltan","saltó","saltaron","saltará","saltarán"]},
  {art:"read", en:["reads","read","read"], mx:["lee","leen","leyó","leyeron","leerá","leerán"]},
  {art:"dance", en:["dances","dance","danced"], mx:["baila","bailan","bailó","bailaron","bailará","bailarán"]},
] as const;
const places=[
  ["beach","at the beach","en la playa"],
  ["woods","in the forest","en el bosque"],
  ["moon","on the Moon","en la Luna"],
  ["snow","in the snow","en la nieve"],
] as const;

export default function Sentences({es}:{es:boolean}) {
  const [who,setWho]=useState(0), [act,setAct]=useState(0), [spot,setSpot]=useState(0);
  const [pair,setPair]=useState(false), [tense,setTense]=useState(0);
  const [translated,setTranslated]=useState(false);
  const reader=useReader(es);
  const text=(en:string,mx:string)=>es?mx:en;
  const subject=(mx:boolean)=>{
    const article=pair?(mx?"Dos":"Two"):mx?(friends[who][0]==="frog"?"La":"El"):"The";
    return article+" "+friends[who][(mx?3:1)+Number(pair)];
  };
  const verb=(i:number,mx:boolean)=>{
    const action=actions[i];
    if(mx) return action.mx[tense*2+Number(pair)];
    return tense===2 ? "will "+action.en[1] : action.en[tense===1 ? 2 : Number(pair)];
  };
  const words=(mx:boolean)=>[subject(mx),verb(act,mx),places[spot][mx?2:1]];
  const sentence=(mx:boolean)=>words(mx).join(" ")+".";
  const pick=(update:()=>void)=>{reader.stop();update();};
  const tip=es
    ? (pair?"Con dos personajes, el verbo va en plural. Prueba con uno.":"Cambia a dos personajes y mira cómo cambia el verbo.")
    : tense===1&&act===2 ? "In the past, “read” sounds like “red.”"
      : tense===2 ? "Use “will” with the basic verb for the future."
        : tense===1 ? "The past verb here stays the same with one or two friends."
          : "Try one friend, then two. What happens to the end of the verb?";

  return <div className="nl-sentences nw-words">
    <div className="nw-left">
      <div className="nw-stage">
        <WordScene who={friends[who][0]} action={actions[act].art} place={places[spot][0]} pair={pair}/>
        <div className="nw-lines">
          <p className="nw-sentence" aria-live="polite" aria-atomic="true">
            {words(es).map((word,i)=><span key={i} className={"nw-part-"+i}>{word}{i===2?".":" "}</span>)}
          </p>
          {translated&&<p className="nw-translation" lang={es?"en":"es-MX"}>{sentence(!es)}</p>}
        </div>
      </div>
      <div className="nw-controls">
        <Listen es={es} reader={reader} lines={[sentence(es)]}/>
        <button type="button" data-translate="" aria-pressed={translated}
          onClick={()=>setTranslated(!translated)}>{translated ? text("Hide","Ocultar") : text("+ Español","+ English")}</button>
      </div>
      <div className="nw-agreement">
        <div className="nw-tabs" role="group" aria-label={text("How many?","¿Cuántos?")}>
          {[text("One","Uno"),text("Two","Dos")].map((label,i)=>
            <button key={i} type="button" data-count={i+1} aria-pressed={pair===!!i} onClick={()=>pick(()=>setPair(!!i))}>{label}</button>)}
        </div>
        <div className="nw-tabs" role="group" aria-label={text("When?","¿Cuándo?")}>
          {[1,0,2].map(i=><button type="button" data-tense={i} key={i} aria-pressed={tense===i}
            onClick={()=>pick(()=>setTense(i))}>{[text("Now","Ahora"),text("Past","Pasado"),text("Future","Futuro")][i]}</button>)}
        </div>
      </div>
      <p className="nw-tip">{tip}</p>
    </div>
    <div className="nw-grid">
      {[
        {title:text("Who?","¿Quién?"),value:who,set:setWho,tiles:friends.map(([friend,en,,mx])=>({
          icon:<FriendDrawing who={friend}/>,name:text(en,mx)}))},
        {title:text("What happens?","¿Qué pasa?"),value:act,set:setAct,tiles:actions.map(({art},i)=>({
          icon:<ActionDrawing action={art}/>,name:verb(i,es)}))},
        {title:text("Where?","¿Dónde?"),value:spot,set:setSpot,tiles:places.map(([place,en,mx])=>({
          icon:<WordScene place={place}/>,name:text(en,mx)}))}
      ].map(({title,value,set,tiles},i)=><div key={i} className={"nw-part-"+i} role="group" aria-label={title}>
        <strong>{title}</strong>
        <div className="nw-tiles">{tiles.map(({icon,name},j)=><button key={j} type="button" aria-pressed={value===j}
          data-tile={i+"-"+j} onClick={()=>pick(()=>set(j))}>{icon}<span>{name}</span></button>)}</div>
      </div>)}
    </div>
  </div>;
}
