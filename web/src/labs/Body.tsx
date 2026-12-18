import {useEffect,useId,useLayoutEffect,useRef,useState,type PointerEvent} from "react";
import {makeBody} from "./bodyModel";
import {atlas,layers,type Layer} from "./bodyParts";
import {bodyRenderer,projectAt,type View} from "./bodyRenderer";
import {BodyCell,plateFor} from "./BodyCell";
import {BodySystems} from "./BodySystems";
import "./body.css";

const width=672,height=976;
const order=[2,4,1,5,0,6,3];
const viewIds=["full","focus","solo"] as const;
const names={organs:["Organs","Órganos"],bones:["Bones","Huesos"],muscles:["Muscles","Músculos"]};
const views={full:["Body","Cuerpo"],focus:["Zoom","Acercar"],solo:["Isolate","Aislar"]};
const paths={
  organs:"M12 21C10 19 2 14 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 6-8 11-10 13ZM3 11h5l2-4 3 8 2-4h6",
  bones:"M14 6A3 3 0 1 1 20 5a3 3 0 1 1-2 6l-7 7a3 3 0 1 1-6 2 3 3 0 1 1 1-6ZM6 14l8-8",
  muscles:"M4 20C3 15 5 9 7 4l5-1 2 4-4 1-1 6c4-3 5 0 5 0 4-5 9-2 7 3-4 5-10 5-17 3ZM8 15l1-1",
  previous:"M15 5l-7 7 7 7",next:"M9 5l7 7-7 7",
  play:"M7 4v16l13-8Z",pause:"M8 5v14M16 5v14",
  left:"M4 7v6h6M4 13c0-6 16-8 16-1 0 4-5 6-11 5",
  right:"M20 7v6h-6M20 13c0-6-16-8-16-1 0 4 5 6 11 5",
  find:"M20 10A8 8 0 1 1 4 10a8 8 0 1 1 16 0Zm-2 6 5 6M9 10h6M12 7v6",
  reset:"M3 4v6h6M4 10a8.5 8.5 0 1 1 1 7",
  layers:"m12 3 9 5-9 5-9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5",
};
const normalizeSearch=(value:string)=>value.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
function Icon({name}:{name:keyof typeof paths}){
  return <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" strokeWidth={name==="pause"?4:2.25}
    strokeLinejoin="round" strokeLinecap="round" aria-hidden="true" fill={name==="play"?"currentColor":"none"}><path d={paths[name]}/></svg>;
}

export default function Body({es}:{es:boolean}){
 const inputId=useId();
 const lang=es?1:0,t=(en:string,es:string)=>lang?es:en;
 const [layer,setLayer]=useState<Layer>("organs");
 const [part,setPart]=useState(0);
 const [view,setView]=useState<View>("full");
 const [query,setQuery]=useState("");
 const [micro,setMicro]=useState(false);
 const [glass,setGlass]=useState(true);
 const [labels,setLabels]=useState(true);
 const [yaw,setYaw]=useState(0);
 const [tilt,setTilt]=useState(0);
 const [playing,setPlaying]=useState(()=>typeof matchMedia!=="undefined"&&!matchMedia("(prefers-reduced-motion: reduce)").matches);
 const [question,setQuestion]=useState<number|null>(null);
 const [attempt,setAttempt]=useState<number|null>(null);
 const [finished,setFinished]=useState(false);
 const [onScreen,setOnScreen]=useState(true);
 const [hidden,setHidden]=useState(false);
 const canvas=useRef<HTMLCanvasElement>(null);
 const inset=useRef<HTMLCanvasElement>(null);
 const surfaces=useRef<ReturnType<typeof makeBody>|null>(null);
 const clue=useRef<HTMLDivElement>(null);
 const proceed=useRef<HTMLButtonElement>(null);
 const progress=useRef<HTMLParagraphElement>(null);
 const graphics=useRef<ReturnType<typeof bodyRenderer>|null>(null);
 const drag=useRef<{x:number;y:number;start:number;tilt:number;id:number;moved:boolean}|null>(null);
 const clock=useRef(0);
 const data=atlas[layer],selected=data[part];
 const correct=question!==null&&attempt===order[question];
 const quiz=question!==null;
 const plate=plateFor(layer,selected.key);
 const lookup=normalizeSearch(query);
 const matches=lookup?layers.flatMap(l=>atlas[l].flatMap((p,i)=>
   p.name.some(n=>normalizeSearch(n).includes(lookup))
   ?[{layer:l,index:i,part:p}]:[])):[];
 const asking=quiz&&!correct;
 const reverse=Math.cos(yaw)<0;
 const pose={view,yaw,tilt,selected:selected.key,quiz:asking,glass:quiz||glass};

 useEffect(()=>{
   // Keep the next clue and the controls in reach for keyboard users and
   // for small screens, where the quiz starts below the visible model.
   const target=correct?proceed.current:quiz?clue.current:finished?progress.current:null;
   target?.focus({preventScroll:true});
   target?.scrollIntoView({block:"nearest"});
 },[question,correct,layer,finished]);
 useLayoutEffect(()=>{
   const ctx=canvas.current?.getContext("2d");
   if(ctx){
     surfaces.current=makeBody(layer);
     graphics.current=bodyRenderer(ctx,layer,surfaces.current);
   }
   return ()=>{ graphics.current=null;surfaces.current=null; };
 },[layer]);
 useLayoutEffect(()=>{
   const ctx=inset.current?.getContext("2d");
   if(!ctx||!surfaces.current)return;
   // Use the same anatomical surfaces as the main scene, in close-up.
   const detail=bodyRenderer(ctx,layer,surfaces.current.filter(m=>m.key===selected.key));
   detail.draw({view:"solo",selected:selected.key,yaw:selected.reverse?Math.PI+.18:-.24,tilt:-.06,quiz:false},0);
 },[layer,part,asking]);
 useLayoutEffect(()=>{
   graphics.current?.draw(pose,clock.current);
 },[view,yaw,tilt,part,layer,asking,glass,quiz]);
 useEffect(()=>{
   const target=canvas.current;
   const observer=typeof IntersectionObserver!=="undefined"?new IntersectionObserver(([e])=>setOnScreen(e.isIntersecting)):null;
   if(target)observer?.observe(target);
   const visibility=()=>setHidden(document.hidden);
   document.addEventListener("visibilitychange",visibility);
   return ()=>{observer?.disconnect();document.removeEventListener("visibilitychange",visibility);};
 },[]);
 useEffect(()=>{
   if(!playing||layer!=="organs"||hidden||!onScreen||view==="solo"&&!["lungs","heart"].includes(selected.key))return;
   const renderer=graphics.current;
   let handle=0,last=performance.now();
   function tick(now:number){
     if(renderer!==graphics.current)return;
     if(now-last>=54){
       clock.current+=Math.min(now-last,140)/1000;
       last=now;
       renderer?.draw(pose,clock.current);
     }
     handle=requestAnimationFrame(tick);
   }
   handle=requestAnimationFrame(tick);
   return ()=>cancelAnimationFrame(handle);
 },[playing,hidden,onScreen,view,yaw,tilt,part,layer,asking,glass,quiz]);

 function changeSystem(next:Layer){
   if(next===layer)return;
   setQuery("");setMicro(false);setLayer(next);setPart(0);setYaw(0);setTilt(0);setView("full");setQuestion(quiz?0:null);setAttempt(null);setFinished(false);
 }
 function pick(index:number){
   if(index<0||correct)return;
   if(asking){
     setAttempt(index);
     if(index!==order[question!])return;
   }
   setMicro(false);setPart(index);
   setTilt(0);setYaw(data[index].reverse?Math.PI:0);
 }
 function nextQuestion(){
   if(question===null)return;
   if(question===order.length-1){
     setQuestion(null);setFinished(true);
   }else setQuestion(question+1);
   setView("full");setAttempt(null);setYaw(0);setTilt(0);
 }
 function startQuiz(){
   setQuery("");setMicro(false);setLabels(true);setView("full");setQuestion(quiz?null:0);setAttempt(null);setYaw(0);setTilt(0);setFinished(false);
 }
 function pointerDown(e:PointerEvent<HTMLCanvasElement>){
   if(!e.isPrimary||e.button!==0)return;
   e.currentTarget.setPointerCapture(e.pointerId);
   drag.current={x:e.clientX,y:e.clientY,start:yaw,tilt,id:e.pointerId,moved:false};
 }
 function pointerMove(e:PointerEvent<HTMLCanvasElement>){
   const p=drag.current;
   if(!p||e.pointerId!==p.id)return;
   const dx=e.clientX-p.x,dy=e.clientY-p.y;
   if(!p.moved&&Math.hypot(dx,dy)<5)return;
   p.moved=true;
   const unit=1/e.currentTarget.clientWidth;
   setYaw(p.start+dx*unit*6.6);
   setTilt(Math.max(-.46,Math.min(.46,p.tilt+dy*unit*1.7)));
 }
 function pointerUp(e:PointerEvent<HTMLCanvasElement>){
   const p=drag.current;
   if(!p||p.id!==e.pointerId)return;
   drag.current=null;
   if(p.moved||view==="solo")return;
   const rect=e.currentTarget.getBoundingClientRect();
   const hit=graphics.current?.hit((e.clientX-rect.left)/rect.width,(e.clientY-rect.top)/rect.height);
   if(hit)pick(data.findIndex(item=>item.key===hit));
 }
 function anchor(i:number){
   const row=data[i];
   const [x,y,z]=row.point;
   const [dx,dy]=projectAt(x,y-5.12,z,yaw,tilt);
   const scale=Math.min(height/10.9,width/7.9);
   return [270+(540/width)*scale*dx,300-(600/height)*scale*dy];
 }
 const explain=correct?t("Read about this part below.","Lee sobre esta parte abajo."):quiz?t("Pick the answer on the model.","Elige la respuesta en el modelo."):
   view==="solo"?t("Drag to turn. Use the arrows below to switch parts.","Arrastra para girar. Usa las flechas de abajo para cambiar de parte."):
   t("Drag to turn. Tap a part to explore.","Arrastra para girar. Toca una parte para explorar.");
 return <div className="nl-body">
   <header className="nb-atlas-head">
     <div><span>{t("Nico Labs · Anatomy","Nico Labs · Anatomía")}</span>
       <h2>{t("Human Body Atlas","Atlas del cuerpo humano")}</h2>
       <p>{t("Explore the whole body, isolate a part, then look inside a cell.","Explora el cuerpo, aísla una parte y mira dentro de una célula.")}</p>
     </div>
     {!quiz&&<div className="nb-search">
       <label htmlFor={inputId}>{t("Search anatomy","Busca una parte")}</label>
       <input id={inputId} type="search" placeholder={t("Try: heart or ribs","Prueba: corazón o costillas")} value={query}
         onChange={e=>setQuery(e.target.value)} onKeyDown={e=>{if(e.key==="Escape")setQuery("");}}/>
       {lookup&&<div className="nb-results" aria-label={t("Search results","Resultados de búsqueda")}>
         {matches.length?matches.map(({layer:l,index:i,part:p})=><button type="button" key={l+p.key} data-body-search-result={p.key} onClick={()=>{
           setLayer(l);setPart(i);setYaw(p.reverse?Math.PI:0);setTilt(0);setView("focus");setMicro(false);setQuery("");setFinished(false);
           canvas.current?.focus({preventScroll:true});
         }}>{p.name[lang]}<small>{names[l][lang]}</small></button>):<p role="status">{t("No matching parts.","No se encontraron partes.")}</p>}
       </div>}
     </div>}
   </header>
   <div className="nb-layout">
     <div className="nb-interact">
       <div className="nb-toggle" role="group" aria-label={t("Body systems","Sistemas del cuerpo")}>
        {layers.map(l=><button type="button" key={l} data-body-system={l} aria-pressed={layer===l}
          onClick={()=>changeSystem(l)}><Icon name={l}/>{names[l][lang]}</button>)}
       </div>
       {quiz&&<div className="nb-find" ref={clue} tabIndex={-1} role="status">
         <b>{correct?"✓ ":null}{question+1}/{order.length}</b>
         <div>{correct?t("You found it! ","¡Lo encontraste! ")+selected.name[lang]:data[order[question]].clue[lang]}
         {attempt!==null&&!correct&&<span>{t("Try another part.","Prueba con otra parte.")}</span>}</div>
         {correct&&<button type="button" ref={proceed} data-body-next onClick={nextQuestion}>
           {question===order.length-1?t("Finish","Terminar"):t("Next","Sigue")} <Icon name="next"/>
         </button>}
       </div>}
       {!quiz&&<div className="nb-inspect-controls">
         <button type="button" data-body-zoom-control aria-pressed={view!=="full"} onClick={()=>{
           setView(view==="full"?"focus":"full");
           setTilt(0);setYaw(selected.reverse?Math.PI:0);
         }}><Icon name={view==="full"?"find":"reset"}/>{view==="full"?t("Close up","Acercar"):t("Whole body","Cuerpo completo")}</button>
         {layer==="organs"&&view!=="solo"&&<button type="button" data-body-silhouette aria-pressed={glass} onClick={()=>setGlass(!glass)}>
           <Icon name="layers"/>{t("Body outline","Contorno del cuerpo")}</button>}
       </div>}
       <div className="nb-stage" data-view={view} data-layer={layer} data-cutaway={layer==="organs"&&view!=="solo"&&!quiz&&!glass}>
         <div className="nb-figure">
           <span className="nb-orientation">{Math.abs(Math.cos(yaw))<.36?t("Side","Perfil"):reverse?t("Back","Atrás"):t("Front","Frente")}</span>
           <canvas ref={canvas} width={width} height={height} tabIndex={0} aria-label={names[layer][lang]+". "+explain}
             onKeyDown={e=>{
               if(e.key==="ArrowLeft"||e.key==="ArrowRight"){
                 e.preventDefault();setYaw(yaw+(e.key==="ArrowLeft"?-1:1)*Math.PI/8);
               }else if(e.key==="Home"){e.preventDefault();setYaw(0);setTilt(0);}
             }} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp}
             onLostPointerCapture={()=>{drag.current=null;}}/>
           {view==="full"&&(labels||quiz)&&<>
            <svg className="nb-lines" aria-hidden="true" viewBox="0 0 540 600" preserveAspectRatio="none">
             {data.map((p,i)=>{
               const [x,y]=anchor(i),left=(p.side<0)!==reverse;
               const highlight=!asking&&part===i;
               const behind=Boolean(p.reverse)!==reverse;
               const color=highlight?"#ffe77e":behind?"#c0c9ef":"#97f7ff";
               return <g key={p.key} opacity={highlight?1:behind?.63:.82}>
                 <polyline points={[(left?133:407)+","+p.row*6,(left?154:386)+","+p.row*6,
                   (x+(left?-15:15))+","+y,x+","+y].join(" ")}
                   fill="none" strokeDasharray={behind?"5 5":undefined} strokeWidth={highlight?3:1.9} strokeLinejoin="round" stroke={color}/>
                 {highlight&&<circle cx={x} cy={y} r="11" fill="none" stroke="#fff2ba" strokeWidth="2"/>}
                 <circle cx={x} cy={y} r={highlight?6:4.5} stroke={behind?color:"#0d2640"} strokeWidth="2" fill={behind?"#132847":color}/>
               </g>;
             })}
            </svg>
            {data.map((p,i)=><button key={p.key} type="button" className="nb-tag" data-body-part={p.key}
               aria-pressed={!asking&&part===i} data-error={asking&&i===attempt}
               style={{top:p.row+"%",[(p.side<0)!==reverse?"left":"right"]:"1.5%"}}
               disabled={correct} onClick={()=>pick(i)}>{p.name[lang]}</button>)}
           </>}
         </div>
         <div className="nb-controls">
           <div className="nb-turn">
             <button type="button" data-body-rotate="left" aria-label={t("Turn left","Girar a la izquierda")} onClick={()=>setYaw(yaw-Math.PI/6)}><Icon name="left"/></button>
             <button type="button" data-body-rotate="right" aria-label={t("Turn right","Girar a la derecha")} onClick={()=>setYaw(yaw+Math.PI/6)}><Icon name="right"/></button>
           </div>
           {view==="full"&&!quiz&&<button type="button" data-body-labels aria-pressed={labels} onClick={()=>setLabels(!labels)}>
             {t("Labels","Nombres")}</button>}
           <div className="nb-stage-tools">
             <button type="button" data-body-reset aria-label={t("Front view","Vista frontal")} onClick={()=>{setYaw(0);setTilt(0);}}><Icon name="reset"/></button>
             {layer==="organs"&&(view!=="solo"||["lungs","heart"].includes(selected.key))&&
              <button type="button" data-body-play aria-pressed={playing} aria-label={t("Animate heartbeat and breathing","Animar los latidos y la respiración")} onClick={()=>setPlaying(!playing)}><Icon name={playing?"pause":"play"}/></button>}
           </div>
         </div>
       </div>
       <p className="nb-tip">{explain}</p>
     </div>
     <div className="nb-panel">
       {!asking&&<>
         <div className="nb-toggle nb-zoom" role="group" aria-label={t("Model view","Vista del modelo")}>
           {viewIds.map(v=><button type="button" key={v} data-body-view={v} disabled={quiz} aria-pressed={view===v} onClick={()=>setView(v)}>{views[v][lang]}</button>)}
         </div>
         <article className="nb-fact" aria-live="polite">
           <div className="nb-pager">
            {!quiz&&<button type="button" aria-label={t("Previous part","Parte anterior")} onClick={()=>pick((part+data.length-1)%data.length)}><Icon name="previous"/></button>}
            <h3>{selected.name[lang]}</h3>
            {!quiz&&<button type="button" aria-label={t("Next part","Parte siguiente")} onClick={()=>pick((part+1)%data.length)}><Icon name="next"/></button>}
           </div>
           <div className="nb-detail">
            <button type="button" disabled={quiz} data-body-detail aria-label={view==="solo"?t("Show body","Ver cuerpo"):t("Isolate","Aislar")+" · "+selected.name[lang]}
             onClick={()=>{
               setView(view==="solo"?"full":"solo");setYaw(selected.reverse?Math.PI:0);setTilt(0);
               canvas.current?.focus({preventScroll:true});canvas.current?.scrollIntoView({block:"center"});
             }}>
             <canvas ref={inset} width={260} height={260} aria-hidden="true"/>
             {!quiz&&<Icon name={view==="solo"?"reset":"find"}/>}
            </button>
            <p>{selected.fact[lang]}</p>
           </div>
           {!quiz&&plate&&<button type="button" className="nb-micro-toggle" data-body-cells aria-expanded={micro}
             onClick={()=>setMicro(!micro)}><Icon name="find"/>{micro?t("Close cell view","Cerrar vista celular"):t("Explore the cell scale","Explora a escala celular")}</button>}
           {!quiz&&micro&&plate&&<BodyCell plate={plate} es={es}/>}
         </article>
       </>}
       {finished&&<p ref={progress} tabIndex={-1} role="status" className="nb-win">{t("You found all seven! Try another system.","¡Encontraste las siete partes! Explora otro sistema.")}</p>}
       <button type="button" data-body-quiz aria-pressed={quiz} onClick={startQuiz}>
         <Icon name="find"/>{quiz?t("Back to exploring","Volver a explorar"):t("Find it · 7 clues","Encuéntralo · 7 pistas")}
       </button>
       <small>{t("Simplified 3D model. Some parts are left out so you can see inside.","Modelo 3D simplificado. Se omiten algunas partes para que veas el interior.")}</small>
       {!quiz&&<BodySystems es={es} onOrgan={(key)=>{
         const index=atlas.organs.findIndex(item=>item.key===key);
         if(index<0)return;
         setLayer("organs");setPart(index);setView("focus");setQuery("");setMicro(false);
         setYaw(atlas.organs[index].reverse?Math.PI:0);setTilt(0);setFinished(false);
         canvas.current?.focus({preventScroll:true});canvas.current?.scrollIntoView({block:"center"});
       }}/>}
       <details className="nb-sources">
        <summary>{t("About the model","Sobre el modelo")}</summary>
        <p>{t("Dotted lines point to parts on the far side. Tap a label to turn the model.","Las líneas punteadas indican partes del otro lado. Toca su nombre para girar el modelo.")}</p>
        <p>{t("Some models adapted, simplified, mirrored and colored from","Algunos modelos adaptados, simplificados, reflejados y coloreados de")}{" "}
          <a href="https://dbarchive.biosciencedbc.jp/data/bodyparts3d/20130619/README_e.html" target="_blank" rel="noopener noreferrer">BodyParts3D</a>, © The Database Center for Life Science licensed under{" "}
          <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC Attribution 4.0 International</a>.</p>
       </details>
     </div>
   </div>
 </div>;
}
