import {useLayoutEffect,useRef,useState} from "react";
import {boundView,renderSlide,slides,type View} from "./microscopeSlides";
import "./microscope.css";

const whole={x:480,y:480,zoom:1};
const emblems=[
  "M3 4h18v16H3ZM9 4v16m0-8h12M3 10h6m6 2v8m0-16v8M6 14v1M12 7v1M18 15v1",
  "M4 20C-1 4 15 10 20 3c3 10-2 19-16 17ZM3 22 16 9m-7 7 1-6m-1 6 6-1",
  "M12 10C5-2-4 5 7 13c-9 5 2 13 5 1 3 12 14 4 5-1 11-8 2-15-5-3ZM10 4l2 4 2-4m-2 4v10",
  "M2 5h20M2 12h20M2 19h20M5 2v20M12 2v20M19 2v20"
];

function photo(source:HTMLCanvasElement,view:View,title:string,lab:string,id:string){
  const result=document.createElement("canvas"),side=1200;
  result.width=side;result.height=side+170;
  const c=result.getContext("2d");
  if(!c)return;
  c.fillStyle="#142340";c.fillRect(0,0,result.width,result.height);
  const fraction=source.width/960;
  const width=source.width/view.zoom;
  c.drawImage(source,view.x*fraction-width/2,view.y*fraction-width/2,width,width,0,0,side,side);
  c.font="bold 52px sans-serif";c.fillStyle="#fff";c.fillText(title,38,side+70);
  c.font="bold 32px sans-serif";c.fillStyle="#adf6e7";c.fillText("Nico Labs  ·  "+lab,38,side+126);
  c.textAlign="right";c.font="bold 58px sans-serif";c.fillStyle="#ffe681";c.fillText(view.zoom+"×",side-42,side+98);
  result.toBlob(blob=>{
    if(!blob)return;
    const a=document.createElement("a");a.href=URL.createObjectURL(blob);
    a.download="Nico-Labs-"+id+"-"+view.zoom+"x.png";
    document.body.append(a);a.click();a.remove();window.setTimeout(()=>URL.revokeObjectURL(a.href),60000);
  },"image/png");
}

export default function Microscope({es}:{es:boolean}){
  const t=(en:string,mx:string)=>es?mx:en;
  const [index,setIndex]=useState(0);
  const [view,setView]=useState<View>(whole);
  const [focus,setFocus]=useState(50);
  const [pin,setPin]=useState<number|null>(null);
  const [show,setShow]=useState(false);
  const lens=useRef<HTMLDivElement>(null);
  const canvas=useRef<HTMLCanvasElement>(null);
  const drag=useRef<{id:number;x:number;y:number;start:View}|null>(null);
  const active=slides[index],lang=+es;
  const selected=pin===null?null:active.parts[pin];
  const blur=Math.max(0,Math.abs(focus-50)-3)/8;
  const spot=(n:number,center:number)=>50+(n-center)*view.zoom/9.6;
  useLayoutEffect(()=>{if(canvas.current)renderSlide(canvas.current,index);},[index]);

  function changeSlide(next:number){
    setIndex(next);setPin(null);setShow(false);setView(whole);setFocus(50);
    drag.current=null;
  }
  function centerOn(i:number){
    const p=active.parts[i];
    setPin(i);setView(boundView({...p,zoom:Math.max(3,view.zoom)}));setFocus(50);
  }
  function pan(x:number,y:number){
    setView(boundView({x,y,zoom:view.zoom}));setPin(null);
  }
  function zoom(z:number){
    setView(boundView({...view,zoom:z}));
  }
  return <div className="nl-microscope">
    <div className="mxl-slides" role="group" aria-label={t("Pick a slide","Elige una muestra")}>
      {slides.map((slide,i)=><button type="button" key={slide.id} data-slide={slide.id}
        onClick={()=>changeSlide(i)} aria-pressed={index===i}>
          <svg width="23" height="23" viewBox="0 0 24 24" aria-hidden="true">
            <path d={emblems[i]} fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinejoin="round" strokeLinecap="round"/>
          </svg>
          {slide.title[lang]}
      </button>)}
    </div>
    <div className="mxl-work">
      <div className="mxl-stage">
        <div className="mxl-camera">
          <div className="mxl-readout">
            <output aria-label={t("Zoom","Aumento")}>{view.zoom}×</output>
            <span data-sharp={blur===0}>{blur===0?t("Sharp","Nítido"):t("Blurry","Borroso")}</span>
          </div>
          <div className="mxl-ring">
            <div className="mxl-window" role="group" aria-label={active.name[lang]+" · "+t("Drag or use arrows to pan","Arrastra o usa las flechas para mover")}
              tabIndex={0} ref={lens} data-lens={active.id}
              onKeyDown={e=>{
                if(e.key==="Home"){setView(whole);setPin(null);e.preventDefault();return;}
                if(e.key==="+"||e.key==="-"){zoom(view.zoom+(e.key==="+"?1:-1));e.preventDefault();return;}
                const key=["ArrowUp","ArrowRight","ArrowDown","ArrowLeft"].indexOf(e.key);
                if(key<0)return;
                e.preventDefault();
                if(view.zoom===1){zoom(2);return;}
                pan(view.x+[0,1,0,-1][key]*90/view.zoom,view.y+[-1,0,1,0][key]*90/view.zoom);
              }}
              onPointerDown={e=>{
                if(!e.isPrimary||e.button!==0)return;
                const el=e.currentTarget;
                const b=el.getBoundingClientRect();
                const x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height;
                const start=view.zoom>1?view:boundView({x:x*960,y:y*960,zoom:2});
                if(view.zoom===1){setView(start);setPin(null);}
                drag.current={id:e.pointerId,x:e.clientX,y:e.clientY,start};
                el.setPointerCapture(e.pointerId);
              }} onPointerMove={e=>{
                const d=drag.current;
                if(!d||d.id!==e.pointerId)return;
                const factor=960/(e.currentTarget.clientWidth*d.start.zoom);
                setView(boundView({x:d.start.x+(d.x-e.clientX)*factor,y:d.start.y+(d.y-e.clientY)*factor,zoom:d.start.zoom}));
                setPin(null);
              }} onLostPointerCapture={()=>{drag.current=null;}}>
              <div className="mxl-slide" style={{filter:blur?"blur("+blur+"px)":"none"}}>
                <canvas ref={canvas} width="1440" height="1440" aria-hidden="true" style={{
                  transform:"translate("+(50-view.zoom*view.x/9.6)+"%,"+(50-view.zoom*view.y/9.6)+"%) scale("+view.zoom+")"
                }}/>
              </div>
              <div className="mxl-edge"/>
              {selected&&<div className="mxl-pointer" aria-hidden="true" style={{
                left:spot(selected.x,view.x)+"%",top:spot(selected.y,view.y)+"%",
              }}/>}
            </div>
          </div>
          <div className="mxl-tools">
            <button type="button" data-lens-action="reset" onClick={()=>changeSlide(index)}
             aria-label={t("Center and reset","Centrar y reiniciar")}>
              <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 10a8 8 0 1 1 1 8M5 4v6h6" fill="none" stroke="currentColor" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
            <button type="button" data-lens-action="photo" onClick={()=>{
              if(!canvas.current)return;
              setFocus(50);
              photo(canvas.current,view,active.name[lang],t("Illustrated view","Vista ilustrada"),active.id);
            }}>
              <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M2 6h5l2-3h6l2 3h5v14H2ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinejoin="round"/>
              </svg>
              {t("Save view","Guardar vista")}
            </button>
          </div>
        </div>
        <p className="mxl-caption">{view.zoom===1?t("Tap inside the lens to zoom in.","Toca la lupa para acercarte."):
          t("Drag the slide to explore.","Arrastra la muestra para explorar.")} {t("Illustrated model.","Modelo ilustrado.")}</p>
        <div className="mxl-zooms" role="group" aria-label={t("Zoom","Aumento")}>
          {[1,2,3,4,5,6].map(z=><button type="button" key={z} aria-pressed={view.zoom===z}
            data-zoom={z} onClick={()=>zoom(z)}>{z}×</button>)}
        </div>
        <div className="mxl-focus">
          <label>{t("Focus","Enfoque")}
            <input data-focus type="range" min={0} max={100} value={focus} onChange={e=>setFocus(Number(e.currentTarget.value))}/>
          </label>
          <button type="button" data-lens-action="auto" onClick={()=>setFocus(50)}>{t("Auto","Auto")}</button>
        </div>
      </div>
      <div className="mxl-panel">
        <h3>{active.name[lang]}</h3>
        <div className="mxl-parts" role="group" aria-label={t("Explore a part","Explora una parte")}>
          {active.parts.map((p,i)=><button type="button" key={p.name[0]} aria-pressed={i===pin}
            onClick={()=>centerOn(i)} data-part={i}>
            <span>{i+1}</span><b>{p.name[lang]}</b>
            <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" strokeWidth="2.5"/>
              <path d="M15 15l6 6M7 10h6m-3-3v6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
            </svg>
          </button>)}
        </div>
        <p className="mxl-fact" role="status">{selected?selected.note[lang]:t("Choose a part and the lens will find it for you.","Elige una parte y la lupa la encontrará por ti.")}</p>
        <div className="mxl-challenge">
          <p>{active.prompt[lang]}</p>
          <button type="button" data-answer-toggle aria-expanded={show} onClick={()=>setShow(!show)}>
            {show?t("Hide answer","Ocultar respuesta"):t("Check my idea","Comparar mi idea")}
          </button>
          {show&&<p className="mxl-answer">{active.answer[lang]}</p>}
        </div>
      </div>
    </div>
  </div>;
}
