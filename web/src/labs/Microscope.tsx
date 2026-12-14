import {useRef, useState, type PointerEvent} from "react";
import {boundView, moveLens, slides, sourceRect, type Point, type View} from "./microscopeSlides";
import cells from "../assets/microscope/cells.webp";
import leaf from "../assets/microscope/leaf.webp";
import wing from "../assets/microscope/wing.webp";
import cloth from "../assets/microscope/cloth.webp";
import cellThumb from "../assets/microscope/cells-thumb.webp";
import leafThumb from "../assets/microscope/leaf-thumb.webp";
import wingThumb from "../assets/microscope/wing-thumb.webp";
import clothThumb from "../assets/microscope/cloth-thumb.webp";
import {photoCredits} from "../assets/microscope/photoCredits";
import "./microscope.css";

const photos = [cells, leaf, wing, cloth];
const thumbnails = [cellThumb, leafThumb, wingThumb, clothThumb];
const whole = {x:480,y:480,zoom:1};
const zoomText = (view:View) => Number(view.zoom.toFixed(1))+"×";

function savePhoto(source:HTMLImageElement, view:View, index:number, es:boolean) {
  const slide = slides[index], credit = photoCredits[index];
  const result = document.createElement("canvas");
  const size = 1920;
  result.width = size;
  result.height = size+320;
  const c = result.getContext("2d");
  if (!c) return;
  const {x,y,span} = sourceRect(source.naturalWidth, source.naturalHeight, view);
  c.imageSmoothingQuality = "high";
  c.drawImage(source,x,y,span,span,0,0,size,size);
  c.fillStyle = "#0d1e38";
  c.fillRect(0,size,size,320);
  c.fillStyle = "#fff";
  c.font = "bold 56px sans-serif";
  c.fillText(slide.name[+es],48,size+72,1160);
  c.textAlign = "right";
  c.fillStyle = "#8ef0dc";
  c.font = "bold 40px sans-serif";
  c.fillText("Nico Labs  ·  "+(es?"Recorte digital":"Digital crop")+" "+zoomText(view),size-48,size+70,620);
  c.textAlign = "left";
  c.fillStyle = "#ffe288";
  c.font = "bold 36px sans-serif";
  c.fillText(credit.title+"  ·  "+credit.author,size*.025,size+138,size-96);
  c.fillStyle = "#e3edff";
  c.font = "32px sans-serif";
  c.fillText(decodeURI(credit.source),48,size+203,size-96);
  c.fillText((es?"Recorte bajo ":"Crop licensed under ")+credit.license+"  ·  "+credit.terms,48,size+262,size-96);
  result.toBlob(blob=>{
    if (!blob) return;
    const a=document.createElement("a");
    a.href=URL.createObjectURL(blob);
    a.download="Nico-Labs-"+slide.id+"-"+Number(view.zoom.toFixed(1))+"x.png";
    document.body.append(a);
    a.click();
    a.remove();
    window.setTimeout(()=>URL.revokeObjectURL(a.href),60000);
  },"image/png");
}

type Pointers = Map<number,Point>;
function fingers(points:Pointers) {
  const [a,b] = points.values();
  if (!b) return {center:a, distance:0};
  return {
    center:{x:(a.x+b.x)/2,y:(a.y+b.y)/2},
    distance:Math.hypot(a.x-b.x,a.y-b.y),
  };
}

function Lens({es,index,view,change,blur,pin,focus,expanded,toggle}:{
  es:boolean;index:number;view:View;change:(view:View,keepPin?:boolean)=>void;
  blur:number;pin:number|null;focus:()=>void;expanded:boolean;toggle:()=>void;
}) {
  const t=(en:string,mx:string)=>es?mx:en;
  const active=slides[index];
  const selected=pin===null?null:active.parts[pin];
  const image=useRef<HTMLImageElement>(null);
  const [status,setStatus]=useState<"loading"|"ready"|"error">("loading");
  const [retry,setRetry]=useState(0);
  const pointers=useRef<Pointers>(new Map());
  const gesture=useRef<{start:View;center:Point;distance:number;tap:boolean}|null>(null);

  function position(e:PointerEvent<HTMLDivElement>) {
    const bounds=e.currentTarget.getBoundingClientRect();
    return {x:(e.clientX-bounds.left)/bounds.width,y:(e.clientY-bounds.top)/bounds.height};
  }
  function press(e:PointerEvent<HTMLDivElement>) {
    const points=pointers.current;
    if(e.button!==0 || points.size>=2) return;
    points.set(e.pointerId,position(e));
    e.currentTarget.setPointerCapture(e.pointerId);
    gesture.current={start:view,...fingers(points),tap:points.size===1};
  }
  function move(e:PointerEvent<HTMLDivElement>) {
    const points=pointers.current, g=gesture.current;
    if (!g || !points.has(e.pointerId)) return;
    points.set(e.pointerId,position(e));
    const {center,distance}=fingers(points);
    if(g.tap && Math.hypot(g.center.x-center.x,g.center.y-center.y)<.012) return;
    g.tap=false;
    // A drag at 1× opens the detail beneath the first touch.
    if(points.size===1 && g.start.zoom===1){
      g.start=moveLens(g.start,g.center,g.center,2);
    }
    change(moveLens(g.start,g.center,center,g.distance ? distance/g.distance : 1));
  }
  function release(e:PointerEvent<HTMLDivElement>) {
    const points=pointers.current,g=gesture.current;
    if(!points.delete(e.pointerId)) return;
    if(e.type==="pointerup" && g?.tap && g.start.zoom===1){
      change(boundView({x:g.center.x*960,y:g.center.y*960,zoom:2}));
    }
    gesture.current=points.size ? {start:view,...fingers(points),tap:false} : null;
  }
  function keyPress(key:string) {
    if(key==="Home"){change(whole);return true;}
    if(key==="+"||key==="-"||key==="="){
      change(boundView({...view,zoom:view.zoom+(key==="-"?-1:1)}),true);
      return true;
    }
    const i=["ArrowUp","ArrowRight","ArrowDown","ArrowLeft"].indexOf(key);
    if(i<0) return false;
    const step=90/view.zoom;
    change(boundView({x:view.x+[0,1,0,-1][i]*step,y:view.y+[-1,0,1,0][i]*step,zoom:Math.max(2,view.zoom)}));
    return true;
  }
  const spot=(value:number,center:number)=>50+(value-center)*view.zoom/9.6+"%";
  return <>
    <div className="mxl-camera">
      <div className="mxl-readout">
        <output aria-label={t("Digital zoom","Zoom digital")}>{zoomText(view)}</output>
        <span data-sharp={blur===0}>{blur===0?t("Sharp","Nítido"):t("Blurry","Borroso")}</span>
      </div>
      <div className="mxl-ring">
        <div className="mxl-window" role="group" aria-label={active.name[+es]+" · "+t("Drag or use arrows to pan","Arrastra o usa las flechas para mover")}
          tabIndex={0} data-lens={active.id} data-photo={status}
          onKeyDown={e=>{if(keyPress(e.key))e.preventDefault();}}
          onPointerDown={press} onPointerMove={move} onPointerUp={release} onLostPointerCapture={release} onPointerCancel={release}>
          <div className="mxl-slide" style={{filter:blur?"blur("+blur+"px)":"none"}}>
            <img key={retry} ref={image} src={photos[index]} alt={active.name[+es]} draggable={false}
              onLoad={()=>setStatus("ready")} onError={()=>setStatus("error")}
              style={{width:100*view.zoom+"%",height:100*view.zoom+"%",left:spot(0,view.x),top:spot(0,view.y)}}/>
          </div>
          <div className="mxl-edge"/>
          {status==="loading" && <span className="mxl-loading" role="status">{t("Loading photo…","Cargando foto…")}</span>}
          {status==="error" && <button type="button" className="mxl-retry" onPointerDown={e=>e.stopPropagation()}
            onClick={()=>{setRetry(n=>n+1);setStatus("loading");}}>{t("Reload photo","Volver a cargar")}</button>}
          {selected && status==="ready" && <div className="mxl-pointer" aria-hidden="true"
            style={{left:spot(selected.x,view.x),top:spot(selected.y,view.y)}}/>}
        </div>
      </div>
      <div className="mxl-tools">
        <button type="button" data-lens-action="reset" onClick={()=>{change(whole);focus();}}
          aria-label={t("Center and reset","Centrar y reiniciar")}>
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 10a8 8 0 1 1 1 8M5 4v6h6" fill="none" stroke="currentColor" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
        <button type="button" data-lens-action="photo" disabled={status!=="ready"} onClick={()=>{
          if(image.current){focus();savePhoto(image.current,view,index,es);}
        }}>
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M2 6h5l2-3h6l2 3h5v14H2ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinejoin="round"/>
          </svg>
          {t("Save view","Guardar vista")}
        </button>
        <button type="button" data-lens-action={expanded?"close":"expand"} onClick={toggle}
          aria-label={expanded?t("Close full view","Cerrar vista completa"):t("Open full view","Abrir vista completa")}>
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
              d={expanded?"M5 5l14 14M5 19 19 5":"M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"}/>
          </svg>
        </button>
      </div>
    </div>
    <div className="mxl-zooms" role="group" aria-label={t("Digital zoom","Zoom digital")}>
      {[1,2,3,4,5,6].map(z=><button type="button" key={z} aria-pressed={Number(view.zoom.toFixed(1))===z}
        data-zoom={z} onClick={()=>change(boundView({...view,zoom:z}),true)}>{z}×</button>)}
    </div>
  </>;
}

export default function Microscope({es}:{es:boolean}){
  const t=(en:string,mx:string)=>es?mx:en;
  const [index,setIndex]=useState(0);
  const [view,setView]=useState<View>(whole);
  const [focus,setFocus]=useState(50);
  const [pin,setPin]=useState<number|null>(null);
  const [show,setShow]=useState(false);
  const [expanded,setExpanded]=useState(false);
  const dialog=useRef<HTMLDialogElement>(null);
  const workspace=useRef<HTMLDivElement>(null);
  const active=slides[index],lang=+es,credit=photoCredits[index];
  const selected=pin===null?null:active.parts[pin];
  const blur=Math.max(0,Math.abs(focus-50)-3)/8;
  function changeSlide(next:number){
    setIndex(next);setPin(null);setShow(false);setView(whole);setFocus(50);
  }
  function centerOn(i:number,scroll:boolean){
    const p=active.parts[i];
    setPin(i);setView(boundView({x:p.x,y:p.y,zoom:Math.max(3,view.zoom)}));setFocus(50);
    const box=workspace.current?.getBoundingClientRect();
    if(scroll && box && box.top<64) workspace.current?.scrollIntoView({block:"start"});
  }
  function change(next:View,keepPin=false){
    setView(keepPin && selected ? boundView({x:selected.x,y:selected.y,zoom:next.zoom}) : next);
    if(!keepPin)setPin(null);
  }
  const shared={es,index,view,change,blur,pin,focus:()=>setFocus(50)};
  return <div className="nl-microscope" lang={es?"es-MX":"en"}>
    <div className="mxl-slides" role="group" aria-label={t("Pick a slide","Elige una muestra")}>
      {slides.map((slide,i)=><button type="button" key={slide.id} data-slide={slide.id}
        onClick={()=>changeSlide(i)} aria-pressed={index===i}>
          <img src={thumbnails[i]} alt="" draggable={false} onError={e=>{e.currentTarget.style.visibility="hidden";}}/>
          {slide.title[lang]}
      </button>)}
    </div>
    <div className="mxl-work">
      <div className="mxl-stage" ref={workspace}>
        <div className="mxl-name"><h3>{active.name[lang]}</h3><span>{t("HD photo","Foto HD")}</span></div>
        <Lens {...shared} key={index} expanded={false} toggle={()=>{
          setExpanded(true);setFocus(50);dialog.current?.showModal();
        }}/>
        <p className="mxl-caption">{view.zoom===1?t("Tap to zoom or pinch with two fingers.","Toca para acercar o usa dos dedos."):
          t("Drag to explore. Pinch to zoom.","Arrastra para explorar. Usa dos dedos para acercar.")}</p>
        <div className="mxl-focus">
          <label>{t("Focus","Enfoque")}
            <input data-focus type="range" min={0} max={100} value={focus} onChange={e=>setFocus(Number(e.currentTarget.value))}/>
          </label>
          <button type="button" data-lens-action="auto" onClick={()=>setFocus(50)}>{t("Auto","Auto")}</button>
        </div>
      </div>
      <div className="mxl-panel">
        <div className="mxl-parts" role="group" aria-label={t("Explore a part","Explora una parte")}>
          {active.parts.map((p,i)=><button type="button" key={p.name[0]} aria-pressed={i===pin}
            onClick={e=>centerOn(i,e.detail>0)} data-part={i}>
            <span>{i+1}</span><b>{p.name[lang]}</b>
            <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" strokeWidth="2.5"/>
              <path d="M15 15l6 6M7 10h6m-3-3v6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
            </svg>
          </button>)}
        </div>
        <p className="mxl-fact" role="status" data-selected={!!selected}>
          {selected ? <><strong>{selected.name[lang]}</strong> · {selected.note[lang]}</> :
            t("Choose a part and the lens will find it for you.","Elige una parte y la lupa la encontrará por ti.")}
        </p>
        <div className="mxl-challenge">
          <p>{active.prompt[lang]}</p>
          <button type="button" data-answer-toggle aria-expanded={show} onClick={()=>setShow(!show)}>
            {show?t("Hide answer","Ocultar respuesta"):t("Check my idea","Comparar mi idea")}
          </button>
          {show&&<p className="mxl-answer">{active.answer[lang]}</p>}
        </div>
        <details className="mxl-credits">
          <summary>{t("About this photo","Acerca de esta foto")}</summary>
          <p>{t("The numbers show digital zoom on the photo. Each photo starts at its own scale.","Los números muestran el zoom digital de la foto. Cada foto tiene su propia escala.")}</p>
          <p>{t("Square crop of","Recorte cuadrado de")} <a href={credit.source} target="_blank" rel="noopener noreferrer">{credit.title} ↗</a></p>
          <p>{credit.author} · {t("Crop licensed under ","Recorte bajo ")}<a href={credit.terms} target="_blank" rel="noopener noreferrer">{credit.license} ↗</a></p>
        </details>
      </div>
    </div>
    <dialog className="mxl-detail" ref={dialog} aria-label={active.name[lang]} onClose={()=>setExpanded(false)}>
      {expanded && <div>
        <Lens {...shared} expanded toggle={()=>dialog.current?.close()}/>
        <p>{selected ? selected.name[lang]+" · "+selected.note[lang] : active.name[lang]}</p>
      </div>}
    </dialog>
  </div>;
}
