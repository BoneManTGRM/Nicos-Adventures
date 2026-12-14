import {useEffect,useRef,useState,type CSSProperties} from "react";
import {elements,families} from "./periodicData";
import {collectionSize,pictures,readCollection,saveCollection,symbolRound,totalStickers,type Collection} from "./elementQuest";
import "./discovery.css";

type Mode="pictures"|"atoms"|"symbols"|"album";
type Props={es:boolean;reveal:(n:number)=>void};
const color=(n:number)=>families[elements[n-1].family][2];
function Pic({i}:{i:number}){
 return <span aria-hidden className="dq-picture" style={{backgroundPosition:(i%3)*50+"% "+Math.floor(i/3)*50+"%"}}/>;
}
function Sparkles(){
 return <span aria-hidden className="dq-sparks">{Array.from({length:16},(_,i)=><i key={i} style={{"--dir":i*22.5+"deg","--burst":55+(i%4)*21+"px",backgroundColor:["#ffdb5b","#79fff0","#ffffff","#ff8dc7"][i%4]} as CSSProperties}/>)}</span>;
}
function Builder({n,es,complete}:{n:number;es:boolean;complete:()=>void}){
 const item=elements[n-1],t=(en:string,mx:string)=>es?mx:en;
 const [p,setP]=useState(0),[e,setE]=useState(0);
 const done=p===n&&e===n;
 const shells=item.shells, r=[46,67,86,103];
 function change(kind:"p"|"e",delta:number){
  const a=p+(kind==="p"?delta:0),b=e+(kind==="e"?delta:0);
  setP(a);setE(b);
  if(a===n&&b===n)complete();
 }
 return <div className="dq-atom">
  <div className="dq-model">
   <svg viewBox="-114 -114 228 228" aria-label={t("Atom model","Modelo de átomo")} role="img">
    {shells.map((count,s)=>{
      const before=shells.slice(0,s).reduce((a,b)=>a+b,0);
      return <g key={s}>
       <circle r={r[s]} stroke="#b6cfff" strokeWidth="1.4" opacity=".55" fill="none"/>
       {Array.from({length:count},(_,j)=>{
         const angle=2*Math.PI*j/count+s*.6-.92;
         return <g key={j} transform={"translate("+r[s]*Math.cos(angle)+" "+r[s]*Math.sin(angle)+")"}>
           <circle className={before+j<e?"dq-lit":""} r="8" fill={before+j<e?"#6dfbea":"#293566"} stroke="#8ffaff" strokeWidth="1.5"/>
           {before+j<e&&<path d="M-4 0H4" stroke="#163852" strokeWidth="2.2"/>}
         </g>;
       })}
      </g>;
    })}
    {Array.from({length:n},(_,i)=>{
      const angle=2.39996*i,radius=6.4*Math.sqrt(i);
      return <g key={i} transform={"translate("+Math.cos(angle)*radius+" "+Math.sin(angle)*radius+")"}>
       <circle r={n<7?7.1:5.3} fill={i<p?"#ff8d5c":"#513650"} stroke="#ffdb97"/>
       {i<p&&<path d="M-3 0H3M0-3V3" stroke="#3b1f3d" strokeWidth="1.5"/>}
      </g>;
    })}
   </svg>
   {done&&<Sparkles/>}
   <div><small>{n}</small><b>{item.symbol}</b>{item.name[+es]}</div>
  </div>
  <div><h3>{t("Build a neutral atom","Arma un átomo neutro")}</h3>
   <p>{t("Match both counts to the atomic number.","Iguala ambas cantidades al número atómico.")}</p>
   {(["p","e"] as const).map(kind=>{
     const count=kind==="p"?p:e;
     const label=kind==="p"?t("Protons","Protones"):t("Electrons","Electrones");
     return <div className="dq-counter" key={kind}>
       <div><button disabled={done||count===0} onClick={()=>change(kind,-1)} aria-label={t("Remove","Quitar")+" · "+label}>−</button>
       <b>{label}<br/>{count} / {n}</b>
       <button disabled={done||count===n} data-particle={kind} onClick={()=>change(kind,1)} aria-label={t("Add","Agregar")+" · "+label}>+</button></div>
     </div>;
   })}
   <small>{t("Counting model. Neutrons are hidden. Rings show energy levels.","Modelo de conteo. Se ocultan los neutrones. Los anillos indican niveles de energía.")}</small>
  </div>
 </div>;
}
export default function Discovery({es,reveal}:Props){
 const t=(en:string,mx:string)=>es?mx:en, l=+es;
 const [record,setRecord]=useState(readCollection);
 const [saved,setSaved]=useState(true);
 const [mode,setMode]=useState<Mode>("pictures");
 const [turns,setTurns]=useState({pictures:0,atoms:0,symbols:0});
 const [wrong,setWrong]=useState(0);
 const [hint,setHint]=useState(false),[won,setWon]=useState(false);
 const [sound,setSound]=useState(false);
 const ctx=useRef<AudioContext|null>(null);
 useEffect(()=>()=>{void ctx.current?.close().catch(()=>{});},[]);
 const root=useRef<HTMLDivElement>(null);
 const active=mode==="album"?"pictures":mode;
 const index=turns[active],picture=pictures[turns.pictures],symbol=symbolRound(turns.symbols);
 const n=active==="pictures"?picture.n:active==="symbols"?symbol.n:index+1;
 const item=elements[n-1], options=mode==="pictures"?picture.options:symbol.options;
 const max=mode==="pictures"?pictures.length:mode==="atoms"?20:elements.length;
 const earned=mode==="symbols"?n:index+1;
 function chime(yes:boolean){
   if(!yes)return;
   try{
    const audio=ctx.current??(ctx.current=new AudioContext());
    if(audio.state==="suspended")void audio.resume().catch(()=>{});
    [523,659,784].forEach((freq,i)=>{
     const osc=audio.createOscillator(),gain=audio.createGain(),time=audio.currentTime+i*.08;
     osc.frequency.value=freq;gain.gain.setValueAtTime(.001,time);gain.gain.exponentialRampToValueAtTime(.055,time+.015);gain.gain.exponentialRampToValueAtTime(.001,time+.27);
     osc.connect(gain);gain.connect(audio.destination);osc.start(time);osc.stop(time+.3);
    });
   }catch{setSound(false);}
 }
 function reset(){setWrong(0);setHint(false);setWon(false);}
 function switchMode(next:Mode,i?:number){
   if(mode===next&&i===undefined)return;
   reset();setMode(next);
   if(next!=="album"&&i!==undefined)setTurns({...turns,[next]:i});
   if(root.current&&root.current.getBoundingClientRect().top<0)root.current.scrollIntoView({block:"start"});
 }
 function win(){
   setWon(true);setWrong(0);chime(sound);
   if(!record[active].includes(earned)){
     const fresh=readCollection();
     const next={...record};
     for(const key of ["pictures","atoms","symbols"] as const)next[key]=[...new Set([...record[key],...fresh[key]])];
     next[active].push(earned);
     next[active]=[...new Set(next[active])];
     setSaved(saveCollection(next));setRecord(next);
   }
 }
 const tabs:{id:Mode;label:string}[]=[{id:"pictures",label:t("Clues","Pistas")},{id:"atoms",label:t("Build","Armar")},{id:"symbols",label:t("Symbols","Símbolos")},{id:"album",label:t("Album","Álbum")}];
 const caption=mode==="pictures"?t("Picture mystery","Misterio visual"):mode==="atoms"?t("Atom builder","Arma átomos"):t("Name that symbol","¿Qué símbolo es?");
 return <div className="dq" ref={root}>
  <div className="dq-nav">{tabs.map(s=><button key={s.id} data-discover={s.id} aria-pressed={mode===s.id} onClick={()=>switchMode(s.id)}>{s.label}</button>)}</div>
  <section className="dq-sky">
   <div className="dq-strip">
    <b>{mode==="album"?t("My stickers","Mis estampas"):caption+" · "+(index+1)+"/"+max}</b>
    <button className="dq-count" onClick={()=>switchMode(mode==="album"?"pictures":"album")} aria-label={t("Sticker album","Álbum de estampas")}>★ {collectionSize(record)} / {totalStickers}</button>
   </div>
   {mode==="album"?<div className="dq-album">
    <p>{t("Tap a sticker to explore its element. Tap a mystery to try it.","Toca una estampa para explorar su elemento. Toca un misterio para resolverlo.")}</p>
    <div className="dq-gallery">{pictures.map((card,i)=>{
     const got=record.pictures.includes(i+1);
     return <button key={card.n} data-sticker={i+1} data-locked={!got} onClick={()=>got?reveal(card.n):switchMode("pictures",i)}>
       <Pic i={i}/><b>{got?"★ "+elements[card.n-1].symbol:"? "+(i+1)}</b></button>;
    })}</div>
    {(["atoms","symbols"] as const).map(k=><div className="dq-set" key={k}>
      <button onClick={()=>switchMode(k)}>{k==="atoms"?t("Atoms built","Átomos armados"):t("Symbols found","Símbolos encontrados")} · {record[k].length}/{k==="atoms"?20:118} →</button>
      <div>{record[k].map(i=><button key={i} style={{background:color(i)}} onClick={()=>reveal(i)}>{elements[i-1].symbol}</button>)}</div>
    </div>)}
    <small>{saved?t("Your collection stays in this browser.","Tu colección se guarda en este navegador."):t("Storage unavailable. Stickers last until you leave.","No hay almacenamiento. Las estampas duran hasta que salgas.")}</small>
    {collectionSize(record)>0&&<button className="dq-clear" onClick={()=>{
     if(confirm(t("Clear all chemistry stickers in this browser?","¿Borrar todas las estampas de química de este navegador?"))){
       const blank={pictures:[],atoms:[],symbols:[]};setSaved(saveCollection(blank));setRecord(blank);setTurns({atoms:0,pictures:0,symbols:0});
     }
    }}>{t("Clear collection","Borrar colección")}</button>}
   </div>:<>
    {mode==="atoms"?<Builder key={index} es={es} n={n} complete={win}/>:<div className="dq-puzzle">
     <div className="dq-scene" key={index}>
      {mode==="pictures"?<Pic i={index}/>:<div className="dq-symbol" style={{background:color(n)}}><span>{n}</span>{item.symbol}</div>}
      {won&&<><Sparkles/><b className="dq-earned">★ {item.symbol}</b></>}
     </div>
     <div className="dq-question">
      <h3>{mode==="pictures"?picture.clue[l]:t("Which element has this symbol?","¿Qué elemento tiene este símbolo?")}</h3>
      <div className="dq-choices">
       {options.map(i=><button data-guess={i} key={i} type="button" data-outcome={won&&n===i?"yes":wrong===i?"no":""} disabled={won||wrong===i}
        onClick={()=>{if(i===n)win();else{setWrong(i);setHint(true);}}}>
        {mode==="pictures"&&<b style={{background:color(i)}}>{elements[i-1].symbol}</b>}<span>{elements[i-1].name[l]}</span></button>)}
      </div>
      {!won&&hint&&<p role="status" className="dq-hint">{wrong>0&&<>{t("Try again! ","¡Otra vez! ")}</>}{mode==="pictures"?picture.hint[l]:t("The name begins with ","El nombre empieza con ")+item.name[l].charAt(0)+" · "+families[item.family][l]}</p>}
     </div>
    </div>}
    {won&&<div className="dq-result" role="status">
     <h3>★ {item.name[l]} · {item.symbol}</h3><p>{item.fact[l]}</p>
     {record[active].length===max&&<b>{t("Set complete!","¡Colección completa!")}</b>}
     <div><button onClick={()=>reveal(n)}>{t("See atom","Ver átomo")}</button><button data-mystery-next onClick={()=>switchMode(mode,(index+1)%max)}>{t("Next","Siguiente")} →</button></div>
    </div>}
    <div className="dq-footer">
     <button data-dq-sound aria-pressed={sound} onClick={()=>{setSound(!sound);chime(!sound);}}>♫ {sound?t("On","Sí"):t("Off","No")}</button>
     {!won&&mode!=="atoms"&&<button onClick={()=>setHint(!hint)} aria-pressed={hint}>{t("Hint","Ayuda")}</button>}
     {!won&&<button data-skip onClick={()=>switchMode(mode,(index+1)%max)}>{t("Skip","Saltar")} ›</button>}
     {won&&<button onClick={()=>switchMode("album")}>{t("See stickers","Ver estampas")} ★</button>}
    </div>
   </>}
  </section>
 </div>;
}
