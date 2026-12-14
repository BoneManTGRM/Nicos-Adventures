import {useEffect,useRef,useState,type RefObject} from "react";
import {art} from "./art";
import {CreatureArt,describe} from "./Hybrid";
import {paint,width,height} from "./paint";
import {nameFor,type Card} from "./deck";
import {species} from "./species";
import PowerFX from "./PowerFX";

async function loadPhoto(src:string){
 const image=new Image();
 image.src=src;
 await image.decode();
 return image;
}
const fonts=()=>Promise.all(["850 36px Baloo","850 20px Nunito"].map(f=>document.fonts.load(f).catch(()=>[])));

type Props={card:Card;es:boolean;star:boolean;gem:boolean;run:number;canvas:RefObject<HTMLCanvasElement|null>;onPower:()=>void;onStep:(d:number)=>void;ready:(ok:boolean)=>void};
export default function Portrait({card,es,star,gem,run,canvas,onPower,onStep,ready}:Props){
 const hidden=useRef<HTMLDivElement>(null),touch=useRef<[number,number]|null>(null);
 const [failed,retry]=useState(false), [attempt,again]=useState(0);
 const item=species[card.id], l=+es;
 const label=[nameFor(card),card.recipe?describe(card.recipe,es):"",item.power[l],item.animal[l],item.fact[l]].filter(Boolean).join(". ");
 const [photo,show]=useState<HTMLImageElement>();
 useEffect(()=>{
  let active=true;
  retry(false);show(undefined);ready(false);
  const svg=hidden.current?.querySelector("svg");
  if(svg){svg.setAttribute("width","1320");svg.setAttribute("height","1020");}
  const url=svg?"data:image/svg+xml;charset=utf-8,"+encodeURIComponent(new XMLSerializer().serializeToString(svg)):art[card.id];
  Promise.all([loadPhoto(url),fonts()]).then(([result])=>{if(active)show(result)}).catch(()=>{if(active)retry(true)});
  return ()=>{active=false};
 },[card.id,card.recipe,attempt,ready]);
 useEffect(()=>{
  if(!photo||!canvas.current)return;
  try{paint(canvas.current,photo,card,es,star,gem);ready(true);}catch{retry(true);ready(false);}
 },[photo,card,es,star,gem,ready,canvas]);
 return <div className="nc-picture">
   {card.recipe&&<div hidden ref={hidden}><CreatureArt recipe={card.recipe}/></div>}
   <button type="button" className="nc-cast" aria-label={(es?"Usar poder. ":"Use power. ")+label} onClick={onPower}
    onTouchStart={e=>{touch.current=e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null;}}
    onTouchEnd={e=>{
      const from=touch.current;touch.current=null;
      if(!from||card.recipe||!e.changedTouches[0])return;
      const dx=e.changedTouches[0].clientX-from[0],dy=e.changedTouches[0].clientY-from[1];
      if(Math.abs(dx)>55&&Math.abs(dy)<Math.abs(dx)*.6)onStep(dx<0?1:-1);
    }}>
    <canvas ref={canvas} width={width*3} height={height*3} data-card-art={card.id} aria-label={label} role="img"/>
    <span className="nc-magic"><PowerFX id={card.recipe?12:card.id} run={run}/></span>
    {(star||gem)&&<span className="nc-glint" aria-hidden/>}
   </button>
   {failed&&<button className="nc-fail" onClick={()=>again(n=>n+1)}>{es?"Volver a cargar la imagen":"Load picture again"} ↻</button>}
 </div>;
}
