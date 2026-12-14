import {useRef,useState} from "react";
import {createPortal} from "react-dom";
import {art} from "./art";
import {fresh} from "./deck";
import {paint} from "./paint";
import {species} from "./species";
import {missions} from "./missions";

// Print the same 12 unmarked starter cards for all learners. Keep local
// nicknames, practice answers, progress and class codes off the sheets.
async function sheets(es:boolean){
 const cards:string[]=[];
 const canvas=document.createElement("canvas");
 try{
  await document.fonts.ready;
  for(let i=0;i<species.length;i++){
   const image=new Image();
   image.src=art[i];
   await image.decode();
   paint(canvas,image,fresh(i),es,false,false);
   cards.push(canvas.toDataURL("image/jpeg",.92));
  }
 }finally{canvas.width=canvas.height=1;}
 return cards;
}
export default function PrintCards({es}:{es:boolean}){
 const [images,set]=useState<string[]>([]);
 const [status,update]=useState<"idle"|"busy"|"error">("idle");
 const panel=useRef<HTMLDivElement>(null);
 const t=(en:string,mx:string)=>es?mx:en;
 async function prepare(){
  update("busy");
  try{
   set(await sheets(es));update("idle");
   requestAnimationFrame(()=>panel.current?.scrollIntoView({block:"start"}));
  }catch{update("error");}
 }
 return <div className="nc-print" ref={panel}>
   {images.length===0?<button className="nc-main-btn nc-mint" disabled={status==="busy"} data-pack onClick={prepare}>
    {status==="busy"?t("Preparing…","Preparando…"):t("Print 12 starter cards","Imprimir las 12 cartas")}
   </button>:<>
    <p>{t("Two sheets with six cards each. Your nicknames and scores stay private.","Dos hojas con seis cartas cada una. No se imprimen tus apodos ni tus puntos.")}</p>
    <button className="nc-main-btn" onClick={()=>window.print()} data-pack-print>{t("Print sheets","Imprimir hojas")}</button>
    <button className="nc-link" onClick={()=>set([])}>{t("Close","Cerrar")}</button>
    {createPortal(<div className="nc-paper-cards" lang={es?"es-MX":"en"}>
      {[0,6].map(start=><section key={start}>
        <h2>Nico Labs · {t("Creature Lab","Crea criaturas")} <span>{start/6+1} / 2</span></h2>
        <div>{images.slice(start,start+6).map((url,i)=><img key={i} src={url} alt={species[start+i].name}/>)}</div>
        <h3>{t("Cut out the cards. Which creature could help?","Recorta las cartas. ¿Qué criatura puede ayudar?")}</h3>
        <ol>{[start+2,start+4,start].map(i=><li key={i}>{missions[i].task[+es]}</li>)}</ol>
      </section>)}
    </div>,document.body)}
   </>}
   {status==="error"&&<p role="alert">{t("Check your connection and try again.","Revisa tu conexión e intenta de nuevo.")}</p>}
 </div>;
}
