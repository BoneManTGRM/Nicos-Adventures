import {useMemo,useState} from "react";
import {lessonParam} from "./course";
import qr from "qrcode-generator";
import type {Plan} from "./model";
import {workshops} from "../labs/workshops";

export const params=new URLSearchParams(location.search);
export const workshop=(id:string)=>workshops.find(w=>w.id===id)??workshops[0];
export const tFor=(es:boolean)=>(en:string,mx:string)=>es?mx:en;
export const levels=(es:boolean)=>es?["Con apoyo","Práctica","Reto"]:["Guided","Practice","Challenge"];
export const language=(es:boolean)=>es?"es-MX":"en";
export const localLink=(plan:Plan)=>"/school/?do="+plan.lab+lessonParam(plan)+"&level="+plan.level+"&count="+plan.count+"&seed="+plan.seed+"&lang="+language(plan.es);
export const roomLink=(code:string,es:boolean)=>"/school/?join="+code+"&lang="+language(es);
export const validCode=(s:string)=>/^[A-HJ-NP-Z2-9]{8}$/.test(s);
export const secret=()=>Array.from(crypto.getRandomValues(new Uint8Array(24)),n=>n.toString(16).padStart(2,"0")).join("");
const volatile=new Map<string,string>();
export function memory(key:string,value?:string){
 key="nico-school/1/"+key;
 if(value!==undefined)volatile.set(key,value);
 try{
  if(value==="")sessionStorage.removeItem(key);
  else if(value!==undefined)sessionStorage.setItem(key,value);
  return volatile.get(key)??sessionStorage.getItem(key)??"";
 }catch{return volatile.get(key)??"";}
}
export async function api<T>(action:string,token:string,details:object):Promise<T>{
 const abort=new AbortController();
 const timer=setTimeout(()=>abort.abort(),12000);
 try{
   const r=await fetch("/api/school",{method:"POST",cache:"no-store",credentials:"omit",referrerPolicy:"origin",signal:abort.signal,
    headers:{"Content-Type":"application/json"},body:JSON.stringify({action,token,...details})});
   if(!r.headers.get("content-type")?.includes("application/json"))throw Error("unavailable");
   const result=await r.json();
   if(!r.ok)throw Error(result.error);
   return result;
 }finally{clearTimeout(timer);}
}
export function explain(error:unknown,es:boolean){
 const t=tFor(es);
 switch(error instanceof Error?error.message:""){
   case "code":case "expired":return t("Check the code. The room may have ended.","Revisa el código. Es posible que la clase haya terminado.");
   case "denied":return t("Return to the original tab for this session.","Vuelve a la pestaña original de esta sesión.");
   case "full":return t("All 60 seats are taken. Ask for another room.","Los 60 lugares están ocupados. Pide otra sala.");
   case "locked":return t("The teacher has paused new joins.","Tu docente ha pausado las entradas.");
   case "busy":return t("Please wait one minute and try again.","Espera un minuto y vuelve a intentar.");
   case "conflict":return t("Reload this tab to resume the submitted answers.","Recarga esta pestaña para recuperar las respuestas enviadas.");
   default:return t("Check your connection and retry. Individual practice still works without a room.","Revisa tu conexión y vuelve a intentar. La práctica individual funciona sin sala.");
 }
}
export function QR({href,es}:{href:string;es:boolean}){
 const url=new URL(href,location.origin).href;
 const [copied,setCopied]=useState("");
 const {size,path}=useMemo(()=>{
  const data=qr(0,"M");data.addData(url,"Byte");data.make();
  const size=data.getModuleCount();let path="";
  for(let y=0;y<size;y++)for(let x=0;x<size;x++)if(data.isDark(y,x))path+="M"+x+" "+y+"h1v1h-1z";
  return {size,path};
 },[url]);
 return <div className="sch-qr">
  <svg role="img" aria-label={es?"Código QR de la actividad":"Student QR code"} viewBox={"-4 -4 "+(size+8)+" "+(size+8)} shapeRendering="crispEdges">
    <rect x="-4" y="-4" width={size+8} height={size+8} fill="#fff"/><path d={path} fill="#0e1934"/>
  </svg>
  <div><button className="sch-btn" onClick={async e=>{
    const field=e.currentTarget.nextElementSibling as HTMLInputElement;
    try{await navigator.clipboard.writeText(url);setCopied(url);}catch{field.focus();field.select();}
  }}>{copied===url?(es?"Copiado ✓":"Copied ✓"):(es?"Copiar enlace":"Copy student link")}</button>
  <input readOnly aria-label={es?"Enlace para estudiantes":"Student link"} value={url} onFocus={e=>e.currentTarget.select()}/></div>
 </div>;
}
