import {useEffect, useRef, useState} from "react";
import cover from "../assets/atlas/nl-blackhole.webp";
import {drawClocks, drawTrail, starChart} from "./blackHoleMaps";
import {lightPath, starPath, starPresets} from "./blackHolePhysics";

const key="nico-labs/black-hole/v1";

export function readDiscoveries():number[]{
  try{
    const found=JSON.parse(localStorage.getItem(key)||"[]");
    return Array.isArray(found)?[...new Set<number>(found.filter(n=>Number.isInteger(n)&&n>=1&&n<=5))]:[];
  }catch{return []}
}

export function rememberDiscoveries(ids:number[]){
  try{localStorage.setItem(key,JSON.stringify(ids))}catch{/* In-memory play still works. */}
}

const facts=[
  ["Twice the mass, twice the radius.","Doble masa, doble radio."],
  ["Sideways speed helps a star orbit.","La velocidad lateral ayuda a orbitar."],
  ["Gravity can bend a ray of light.","La gravedad curva la luz."],
  ["Hot gas makes the disk glow.","El gas caliente hace brillar el disco."],
  ["The closer clock ticks more slowly.","El reloj más cercano va más lento."],
] as const;
const colors=["#ffdb72","#93f5dc","#9fdaff","#ffb77b","#d8b3ff"];
const pictures=[["Sky","Cielo"],["Orbit","Órbita"],["Light","Luz"],["Time","Tiempo"]];

function paintCard(canvas:HTMLCanvasElement, es:boolean, order:number[], image:HTMLImageElement|null, picture:number){
  const ctx=canvas.getContext("2d")!;
  const foil=ctx.createLinearGradient(0,100,1200,1460);
  ["#fff7bf","#ffc24f","#fff7bd","#67e5ed","#cea1ff","#fffcbf","#ffb450"].forEach((c,i)=>foil.addColorStop(i/6,c));
  function panel(x:number,y:number,w:number,h:number,r:number,color:string|CanvasGradient){
    ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=color;ctx.fill();
  }
  function title(text:string,x:number,y:number,size:number,max:number,color:string|CanvasGradient,display=true){
    ctx.fillStyle=color;ctx.font=(display?"800 ":"900 ")+size+"px "+(display?"Baloo, ":"")+"Nunito, sans-serif";
    ctx.textBaseline="middle";ctx.fillText(text,x,y,max);
  }
  function star(x:number,y:number,r:number,color:string|CanvasGradient){
    ctx.beginPath();
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5, len=i%2?r*.52:r;
      ctx.lineTo(x+len*Math.sin(a),y-len*Math.cos(a));
    }
    ctx.closePath();ctx.fillStyle=color;ctx.fill();
  }
  ctx.clearRect(0,0,1200,1600);
  panel(0,0,1200,1600,80,foil);
  const dark="#10173d";
  panel(21,21,1158,1558,62,dark);
  ctx.textAlign="left";
  title("NICO LABS",76,92,52,440,"#95f6eb");
  ctx.textAlign="right";
  title(es?"MISIÓN COMPLETA":"MISSION COMPLETE",1124,92,42,600,"#ffe69b",false);
  ctx.save();
  panel(48,155,1104,736,36,foil);ctx.clip();
  if(picture===0&&image)ctx.drawImage(image,48,155,1104,736);
  else{
    const sky=starChart(),brush=sky.getContext("2d")!;
    brush.globalCompositeOperation="source-over";
    if(picture===3)drawClocks(brush,1.1,10,es);
    else if(picture===1)drawTrail(brush,starPath(starPresets.orbit),false,1);
    else drawTrail(brush,lightPath(2.6),true,1);
    ctx.drawImage(sky,48,155,1104,736);
  }
  ctx.restore();
  panel(353,841,494,98,49,foil);
  panel(360,848,480,84,42,dark);
  for(let i=0;i<5;i++)star(424+88*i,891,33,foil);
  ctx.textAlign="center";
  title(es?"Exploré un agujero negro":"Black Hole Explorer",600,1010,94,1050,foil);
  ctx.textAlign="left";
  order.forEach((id,i)=>{
    const y=1127+i*94;
    panel(67,y-41,1066,82,25,i%2?"#202752":"#262d5c");
    const c=colors[id-1];
    star(123,y,26,c);
    title(facts[id-1][+es],177,y+2,51,910,"#fbfcff",false);
  });
}

export function ExplorerCard({es,order,fresh}:{es:boolean;order:number[];fresh:boolean}){
  const ref=useRef<HTMLCanvasElement>(null);
  const [picture,setPicture]=useState(0);
  const [ready,setReady]=useState(false);
  const [failed,setFailed]=useState(false);
  useEffect(()=>{
    let active=true;
    const image=new Image();
    image.src=cover;
    Promise.all([image.decode().catch(()=>{}),document.fonts.ready]).then(()=>{
      if(!active||!ref.current)return;
      paintCard(ref.current,es,order,image.naturalWidth?image:null,picture);
      setReady(true);
    });
    return ()=>{active=false};
  },[picture,es,order]);
  useEffect(()=>{
    if(fresh)ref.current?.closest("section")?.scrollIntoView({block:"nearest"});
  },[fresh]);
  function save(){
    try{
      const a=document.createElement("a");a.href=ref.current!.toDataURL("image/png");
      a.download="Nico-Labs-Black-Hole.png";a.click();
    }catch{setFailed(true)}
  }
  return <section data-bh-award className="bh-award">
    <div className="bh-foil">
      <canvas ref={ref} data-bh-card width="1200" height="1600"
        aria-label={order.map(id=>facts[id-1][+es]).join(" ")}/>
    </div>
    <div className="bh-reward-tools">
      <h3>{es?"¡Ganaste tu tarjeta!":"You earned your card!"}</h3>
      <p>{es?"Tus cinco descubrimientos aparecen en el orden en que los hiciste. Elige tu imagen favorita.":"Your five discoveries are in the order you made them. Pick a favorite picture."}</p>
      <div role="group" aria-label={es?"Imagen de la tarjeta":"Card picture"}>
        {pictures.map((names,i)=><button type="button" key={i} aria-pressed={picture===i} onClick={()=>{
          if(i!==picture){setReady(false);setPicture(i)}
        }}>{names[+es]}</button>)}
      </div>
      <button type="button" data-bh-download disabled={!ready} onClick={save}>
        <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2v13m-6-6 6 6 6-6M3 15v6h18v-6"/>
        </svg>{es?"Guardar tarjeta":"Save explorer card"}
      </button>
      {failed&&<p role="alert">{es?"Toma una captura para guardar la tarjeta.":"Take a screenshot to keep your card."}</p>}
    </div>
  </section>;
}
