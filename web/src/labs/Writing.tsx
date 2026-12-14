import {useEffect,useRef,useState,type PointerEvent} from "react";
import {createPortal,flushSync} from "react-dom";
import {capitals,lowercase,digits,traceFit,sampleSegment,type InkPoint} from "./letterPaths";
import {SchoolArt,type SchoolIcon} from "./SchoolArt";
import "./writing.css";

type Pair=[string,string];
const words:[SchoolIcon,string,string][]=[
 ["sun","sun","sol"],["cat","cat","gato"],["apple","apple","manzana"],["moon","moon","luna"],
 ["robot","robot","robot"],["juice","juice","jugo"],["boat","boat","barco"],["star","star","estrella"],
 ["book","book","libro"],["kite","kite","papalote"],["rocket","rocket","cohete"],["crayons","crayons","crayones"]
];
const punctuation:[SchoolIcon,Pair,0|1|2,Pair][]=[
 ["moon",["Where is the Moon","Dónde está la Luna"],1,["It asks for a place.","Pregunta por un lugar."]],
 ["boat",["The boat floats on the lake","El barco flota en el lago"],0,["It tells us a fact.","Nos cuenta un hecho."]],
 ["rocket",["What a fast rocket","Qué cohete tan rápido"],2,["The speaker is amazed.","La persona siente asombro."]],
 ["robot",["Can your robot dance","Tu robot puede bailar"],1,["Someone wants an answer.","Alguien espera una respuesta."]],
 ["cat",["Look out, little cat","Cuidado, gatito"],2,["It warns of danger.","Es una advertencia de peligro."]],
 ["juice",["I made juice for my family","Preparé jugo para mi familia"],0,["It tells what happened.","Cuenta lo que pasó."]],
 ["apple",["How many apples are left","Cuántas manzanas quedan"],1,["We need to find a number.","Hay que averiguar una cantidad."]],
 ["kite",["What a beautiful kite","Qué bonito papalote"],2,["The speaker sounds excited.","La persona está emocionada."]],
 ["sun",["The sun warms the sand","El sol calienta la arena"],0,["It describes what the sun does.","Describe lo que hace el sol."]]
];
const prompts:[SchoolIcon,Pair,Pair][]=[
 ["rocket",["A tiny rocket","Un cohete diminuto"],["A rocket lands in your lunch box. Who steps out?","Un cohete aterriza en tu lonchera. ¿Quién sale?"]],
 ["cat",["The cat’s secret","El secreto del gato"],["Your cat whispers a secret at midnight. What does it say?","Tu gato te cuenta un secreto a medianoche. ¿Qué te dice?"]],
 ["boat",["An island of music","Una isla musical"],["You sail to an island where the trees sing. What happens when the music stops?","Llegas en barco a una isla donde los árboles cantan. ¿Qué pasa cuando se callan?"]],
 ["crayons",["Magic crayons","Crayones mágicos"],["Everything you draw comes to life. What do you draw first?","Todo lo que dibujas cobra vida. ¿Qué dibujas primero?"]],
 ["robot",["A new classmate","Un nuevo compañero"],["A shy robot joins your class. How will you make friends?","Un robot tímido llega a tu salón. ¿Cómo le das la bienvenida?"]],
 ["moon",["A pocket moon","Una luna de bolsillo"],["The Moon is hiding in your pocket. How will you get it home?","La Luna se esconde en tu bolsillo. ¿Cómo la ayudas a volver a casa?"]],
 ["book",["My own story","Mi propio cuento"],["Invent a place, a character and a surprise.","Inventa un lugar, un personaje y una sorpresa."]]
];

type Props={es:boolean};
const modes=["trace","spell","punctuation","story"] as const;
type Mode=typeof modes[number];
const translate=(es:boolean)=>(en:string,mx:string)=>es?mx:en;

export default function Writing({es}:Props){
 const [mode,setMode]=useState<Mode>("trace");
 const t=translate(es);
 return <div className="nl-writing">
   <nav className="wrt-modes" aria-label={t("Writing activity","Actividad de escritura")}>
     {modes.map((id,i)=><button type="button" key={id} data-writing-mode={id}
       aria-pressed={mode===id} onClick={()=>setMode(id)}>{t(["Trace","Spell","Marks","Story"][i],["Trazos","Letras","Signos","Cuento"][i])}</button>)}
   </nav>
   {mode==="trace"&&<Trace es={es}/>}
   {mode==="spell"&&<Spell key={+es} es={es}/>}
   {mode==="punctuation"&&<Marks es={es}/>}
   <div hidden={mode!=="story"}><Story es={es}/></div>
 </div>;
}

const types=[capitals,lowercase,digits];
function Trace({es}:Props){
 const [font,setFont]=useState(0);
 const [index,setIndex]=useState(0);
 const list=Object.keys(types[font]).filter(glyph=>es||glyph.toUpperCase()!=="Ñ");
 const i=Math.min(index,list.length-1);
 const glyph=list[i];
 const t=translate(es);
 function advance(n:number){setIndex((i+n+list.length)%list.length);}
 return <div className="wrt-trace">
    <div className="wrt-types" role="group" aria-label={t("Choose a set","Elige un grupo")}>
      {["ABC","abc","123"].map((label,n)=><button type="button" data-script={n} key={label} aria-pressed={font===n}
       onClick={()=>{setFont(n);setIndex(font===2||n===2?0:i);}}>{label}</button>)}
    </div>
    <div className="wrt-switch">
      <button type="button" aria-label={t("Previous symbol","Símbolo anterior")} onClick={()=>advance(-1)}>‹</button>
      <select value={glyph} data-glyph="" aria-label={t("Symbol","Símbolo")} onChange={ev=>setIndex(list.indexOf(ev.target.value))}>
        {list.map((item,n)=><option value={item} key={item}>{item} · {n+1} / {list.length}</option>)}
      </select>
      <button type="button" aria-label={t("Next symbol","Siguiente símbolo")} onClick={()=>advance(1)}>›</button>
    </div>
    <TracePad key={glyph} {...{es,glyph}} guides={types[font][glyph]} next={()=>advance(1)}/>
 </div>;
}

function point(e:PointerEvent<SVGSVGElement>){
 const rect=e.currentTarget.getBoundingClientRect();
 return {x:(e.clientX-rect.left)*230/rect.width-35,y:(e.clientY-rect.top)*178/rect.height};
}
function toPath(points:InkPoint[]){
 const p=points[0];
 return points.map((q,i)=>(i?"L":"M")+q.x.toFixed(1)+" "+q.y.toFixed(1)).join("")+(points.length===1?"L"+(p.x+.1)+" "+p.y:"");
}
function TracePad({es,glyph,guides,next}:Props&{glyph:string;guides:string[];next:()=>void}){
 const [ink,setInk]=useState<InkPoint[][]>([]);
 const [demo,setDemo]=useState(0);
 const [fit,setFit]=useState<ReturnType<typeof traceFit>|null>(null);
 const pad=useRef<SVGSVGElement>(null);
 const pending=useRef<{id:number;pts:InkPoint[]}|null>(null);
 const draft=useRef<SVGPathElement>(null);
 const t=translate(es);
 function start(e:PointerEvent<SVGSVGElement>){
   if(e.button!==0||pending.current||ink.length>=32)return;
   setFit(null);setDemo(0);
   const pts=[point(e)];
   pending.current={id:e.pointerId,pts};
   draft.current?.setAttribute("d",toPath(pts));
   e.currentTarget.setPointerCapture(e.pointerId);
 }
 function draw(e:PointerEvent<SVGSVGElement>){
   const line=pending.current;
   if(!line||line.id!==e.pointerId||line.pts.length>=520)return;
   const p=point(e);
   const last=line.pts[line.pts.length-1];
   if(p.x< -35||p.x>195||p.y<0||p.y>178||Math.hypot(p.x-last.x,p.y-last.y)<.65)return;
   line.pts.push(...sampleSegment(last,p));
   draft.current?.setAttribute("d",toPath(line.pts));
 }
 function stop(e:PointerEvent<SVGSVGElement>){
   const line=pending.current;
   if(line?.id!==e.pointerId)return;
   if(e.type==="pointerup")draw(e);
   setInk(previous=>[...previous,line.pts]);
   draft.current?.removeAttribute("d");
   pending.current=null;
 }
 function assess(){
  const lines=Array.from(pad.current!.querySelectorAll<SVGPathElement>("[data-guide]")).map(path=>{
    const length=path.getTotalLength();
    const n=Math.ceil(length/3);
    return Array.from({length:n+1},(_,j)=>path.getPointAtLength(j*length/n));
  });
  setFit(traceFit(lines,ink));
 }
 const success=!!fit&&fit.missing===-1&&!fit.outside;
 return <div className="wrt-layout">
   <div className="wrt-card wrt-tracing">
    <svg className="wrt-pad" viewBox="-35 0 230 178" ref={pad} role="img" aria-label={t("Trace ","Traza ")+glyph}
      onPointerDown={start} onPointerMove={draw} onPointerUp={stop} onPointerCancel={stop} onLostPointerCapture={stop}>
     <rect width="230" x="-35" height="178" fill="#fffefa"/>
     {Array.from({length:11},(_,j)=><path key={j} d={"M"+(-15+j*19)+" 0v178"} stroke="#e0edf9" strokeWidth=".6"/>)}
     {[24,65,130,162].map((n,i)=><path key={i} d={"M-35 "+n+"h230"} stroke={i===2?"#e48580":"#a9c7db"} strokeDasharray={i%2?"4 3":undefined}/>)}
     <g fill="none" strokeLinecap="round" strokeLinejoin="round">
       {guides.map((path,i)=><g key={path}>
         <path data-guide={i} d={path} stroke={fit?.missing===i?"#ffc84d":"#c5daee"} strokeWidth="14"/>
         <path d={path} stroke="#4879a4" strokeWidth="1.6" strokeDasharray="2 4"/>
       </g>)}
       {demo!==0&&<g key={demo}>{guides.map((path,i)=>
         <path key={path} className="wrt-demo" d={path} pathLength="1" style={{animationDelay:i*1.28+"s"}} stroke="#069d9c" strokeWidth="7"/>
       )}</g>}
       <g stroke="#3451cc" strokeWidth="6.8">
         {ink.map((pts,i)=><path key={i} d={toPath(pts)}/>)}
         <path ref={draft}/>
       </g>
     </g>
     {guides.map((path,i)=>{
       const [,x,y]=path.match(/^M([0-9]+) ([0-9]+)/)!;
       const repeat=guides.slice(0,i).some(other=>other.startsWith("M"+x+" "+y));
       const more=guides.slice(i+1).some(other=>other.startsWith("M"+x+" "+y));
       if(repeat)return null;
       return <g key={path} transform={"translate("+x+" "+y+")"}>
        <rect x={more?-13:-8} y="-8" width={more?26:16} height="16" rx="8" stroke="white" fill="#01685a" strokeWidth="1.4"/>
        <text y="3.4" fill="white" textAnchor="middle" fontSize="9" fontWeight="900">{more?(i+1)+"·"+(i+2):i+1}</text>
       </g>;
     })}
    </svg>
    <div className="wrt-edit">
      <button type="button" data-demo="" onClick={()=>{setDemo(d=>d+1);setFit(null);}}>{t("Show me","Ver trazo")}</button>
      <button type="button" data-undo="" disabled={!ink.length} onClick={()=>{setInk(ink.slice(0,-1));setFit(null);setDemo(0);}}>{t("Undo","Deshacer")}</button>
      <button type="button" disabled={!ink.length&&!demo} onClick={()=>{setInk([]);setFit(null);setDemo(0);}}>{t("Clear","Borrar")}</button>
    </div>
   </div>
   <div className="wrt-right">
    <div className="wrt-instruction" role="status" data-done={success}>
      {ink.length>=32&&!fit?t("Check your lines or clear the pad.","Revisa tus trazos o borra la hoja."):
       !fit?t("Start on a green number. Trace the blue lines in order.","Empieza en un número verde. Sigue las líneas azules en orden."):
       fit.missing!==-1?t("Follow the yellow path from number ","Sigue la línea amarilla desde el número ")+(fit.missing+1)+".":
       fit.outside?t("Stay close to the guide. Try a slower stroke.","Sigue la guía. Prueba con un trazo más lento."):
       t("You traced the whole shape!","¡Trazaste toda la figura!")}
    </div>
    <div className="wrt-actions">
      <button type="button" data-trace-check="" disabled={!ink.length} onClick={assess}>{t("Check","Revisar")}</button>
      <button type="button" data-next-letter="" onClick={next}>{t("Next","Siguiente")} →</button>
    </div>
    <p>{t("Try writing it on paper without the guide. Which line do you start on?","Intenta escribirlo en papel sin la guía. ¿En qué línea empiezas?")}</p>
   </div>
 </div>;
}

function Spell({es}:Props){
 const [i,setI]=useState(0);
 const [selected,select]=useState<number[]>([]);
 const [hint,setHint]=useState(false);
 const [checked,check]=useState(false);
 const [icon,en,mx]=words[i];
 const target=es?mx:en;
 // A cyclic shift keeps duplicates independent and guarantees the original word isn't shown.
 const letters=(target.slice(1)+target[0]).split("").reverse();
 if(letters.join("")===target)letters.reverse();
 const result=selected.map(k=>letters[k]).join("");
 const success=checked&&result===target;
 const wrong=target.split("").findIndex((c,k)=>result[k]!==c);
 const t=translate(es);
 function clear(){select([]);check(false);}
 return <div className="wrt-layout">
  <div className="wrt-card">
   <div className="wrt-scene">
    <small>{t("Spelling","Ortografía")} · {i+1}/{words.length}</small>
    <SchoolArt item={icon}/>
    <strong>{success||hint?target:t("Name this picture","¿Qué ves?")}</strong>
   </div>
   <div className="wrt-slots" aria-live="polite" aria-label={t("Your word","Tu palabra")}>
     {letters.map((_,k)=><span key={k} data-miss={checked&&wrong===k}>{result[k]||" "}</span>)}
   </div>
  </div>
  <div className="wrt-right">
   <p>{t("Tap the letters in order.","Toca las letras en orden.")}</p>
   <div className="wrt-tiles">
     {letters.map((c,k)=><button type="button" key={k} data-letter={k} disabled={selected.includes(k)} onClick={()=>{select([...selected,k]);check(false);}}>{c}</button>)}
   </div>
   <div className="wrt-edit">
    <button type="button" aria-pressed={hint} data-word-hint="" onClick={()=>setHint(!hint)}>{t("Hint","Pista")}</button>
    <button type="button" disabled={!selected.length} onClick={()=>{select(selected.slice(0,-1));check(false);}}>{t("Undo","Deshacer")}</button>
    <button type="button" disabled={!selected.length} onClick={clear}>{t("Clear","Borrar")}</button>
   </div>
   <div className="wrt-instruction" role="status" data-done={success}>
    {success?t("You spelled it! ","¡Lo lograste! ")+en+" · "+mx:checked?t("Look at box ","Revisa la casilla ")+(wrong+1)+t(". Try the letter “",". Prueba con la letra «")+target[wrong]+t("”.","»."):
     t("Say the sounds as you build your word.","Di los sonidos mientras formas tu palabra.")}
   </div>
   <div className="wrt-actions">
    <button type="button" data-spell-check="" onClick={()=>check(true)} disabled={!selected.length}>{t("Check","Revisar")}</button>
    <button type="button" data-next-word="" onClick={()=>{clear();setHint(false);setI((i+1)%words.length);}}>{t("Next","Siguiente")} →</button>
   </div>
  </div>
 </div>;
}

function Marks({es}:Props){
 const [i,setI]=useState(0);
 const [mark,setMark]=useState<number|null>(null);
 const [icon,line,correct,why]=punctuation[i];
 const t=translate(es);
 const leading=mark!==null&&es?["","¿","¡"][mark]:"";
 const labels=es?["Punto","Pregunta","Exclamación"]:["Period","Question","Exclamation"];
 return <div className="wrt-layout">
  <div className="wrt-card">
    <div className="wrt-scene">
      <small>{t("Punctuation","Puntuación")} · {i+1}/{punctuation.length}</small>
      <SchoolArt item={icon}/>
    </div>
    <div className="wrt-reading" aria-live="polite"><b>{leading}</b>{line[+es]}<b>{mark===null?"_":[".","?","!"][mark]}</b></div>
  </div>
  <div className="wrt-right">
    <p>{t("Which mark fits what the speaker means?","¿Qué signo expresa la intención de quien habla?")}</p>
    <div className="wrt-signs">
      {[".","?","!"].map((c,n)=><button type="button" key={c} data-mark={n} aria-pressed={mark===n} onClick={()=>setMark(n)}>
        <b>{es&&n?["","¿","¡"][n]+" ":null}{c}</b>{labels[n]}
      </button>)}
    </div>
    <div className="wrt-instruction" data-done={mark===correct} role="status">
      {mark===null?t("Say it out loud. Does it tell, ask or show a feeling?","Léelo en voz alta. ¿Cuenta algo, pregunta o expresa emoción?"):
        (mark===correct?t("Yes! ","¡Sí! "):t("Try again. ","Inténtalo otra vez. "))+why[+es]+(es&&mark===correct&&mark!==0?" Usamos un signo al inicio y otro al final.":"")}
    </div>
    <button type="button" className="wrt-next" onClick={()=>{setI((i+1)%punctuation.length);setMark(null);}}>{t("Next sentence","Otra oración")} →</button>
  </div>
 </div>;
}

function Story({es}:Props){
 const [i,setI]=useState(0);
 const [parts,setParts]=useState(["","","",""]);
 const [printing,setPrinting]=useState(false);
 const t=translate(es);
 const [icon,name,question]=prompts[i];
 const body=parts.slice(1).map(s=>s.trim());
 const text=body.filter(Boolean).join("\n\n");
 const title=parts[0].trim()||name[+es];
 const count=text?text.split(/\s+/u).length:0;
 const labels=[
   t("Title","Título"),t("Beginning","Inicio"),t("Middle","Desarrollo"),t("Ending","Final")
 ];
 const hints=[name[+es], t("Who is there? Where are they?","¿Quién está ahí? ¿Dónde está?"),
   t("What changes? What does your hero try?","¿Qué cambia? ¿Qué intenta tu personaje?"),
   t("How does it end? How do they feel?","¿Cómo termina? ¿Cómo se siente?")];
 const update=(k:number,s:string)=>setParts(old=>old.map((part,n)=>n===k?s:part));
 useEffect(()=>{
   const close=()=>setPrinting(false);
   window.addEventListener("afterprint",close);
   return ()=>window.removeEventListener("afterprint",close);
 },[]);
 function download(){
   const url=URL.createObjectURL(new Blob([title+"\n\n"+text+"\n"],{type:"text/plain;charset=utf-8"}));
   const a=document.createElement("a");
   a.href=url;a.download=es?"mi-cuento.txt":"my-story.txt";document.body.append(a);a.click();a.remove();
   window.setTimeout(()=>URL.revokeObjectURL(url),30000);
 }
 return <div className="wrt-layout">
  <div className="wrt-right">
   <div className="wrt-card">
     <div className="wrt-scene"><small>{t("Story idea","Idea para tu cuento")} · {i+1}/{prompts.length}</small><SchoolArt item={icon}/><strong>{name[+es]}</strong></div>
     <div className="wrt-prompt">{question[+es]}</div>
   </div>
   <button type="button" className="wrt-next" data-new-idea="" onClick={()=>setI((i+1)%prompts.length)}>{t("Another idea","Otra idea")} →</button>
   <p>{t("Changing ideas keeps your text. Save a copy before you leave this workshop.","Cambiar de idea conserva tu texto. Guarda una copia antes de salir del taller.")}</p>
  </div>
  <div className="wrt-right">
    {labels.map((label,k)=><label className="wrt-field" key={k}>{label}
     {k===0?<input type="text" data-story={k} maxLength={65} autoComplete="off" value={parts[k]} onChange={e=>update(k,e.target.value)} placeholder={hints[k]}/>:
      <textarea data-story={k} rows={3} maxLength={600} value={parts[k]} onChange={e=>update(k,e.target.value)} placeholder={hints[k]}/>}
    </label>)}
    <p data-words="">{count} {count===1?t("word","palabra"):t("words","palabras")} · {body.filter(Boolean).length}/3 {t("parts","partes")}</p>
    <div className="wrt-actions">
     <button type="button" data-save-story="" disabled={!text} onClick={download}>{t("Save text","Guardar texto")}</button>
     <button type="button" data-print-story="" onClick={()=>{flushSync(()=>setPrinting(true));window.print();}}>{t("Print","Imprimir")}</button>
    </div>
  </div>
  {printing&&createPortal(<article className="wrt-sheet" lang={es?"es-MX":"en"}>
   <header><SchoolArt item={icon}/><div><small>Nico Labs · {t("Writing Workshop","Taller de escritura")}</small><h1>{title}</h1></div></header>
   {text?body.filter(Boolean).map((s,k)=><p key={k}>{s}</p>):
    <><p>{question[+es]}</p>{labels.slice(1).map(label=><section key={label}><b>{label}</b><hr/><hr/><hr/></section>)}</>}
  </article>,document.body)}
 </div>;
}
