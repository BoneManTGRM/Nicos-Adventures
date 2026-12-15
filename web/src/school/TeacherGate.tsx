import {useEffect,useRef,useState} from "react";
import {flushSync} from "react-dom";
import {api,explain,memory,secret,tFor,validCode} from "./common";
import type {Plan} from "./model";
import {headerKey,lockKey,openVault,readOwner,saveOwner,vaultStatus,type Vault} from "./vault";
import {Reports} from "./Reports";
import {Live} from "./Live";
import "./teacherGate.css";

type Props={es:boolean;code:string|null;pending?:Plan;cancel:()=>void;started:(code:string)=>void};
const idleMs=5*60*1000;
function inspect(){
  try{return crypto.subtle?vaultStatus(localStorage):null;}catch{return null;}
}
export function TeacherGate({es,code,pending,cancel,started}:Props){
 const t=tFor(es);
 const [status,setStatus]=useState(inspect);
 const [entry,setEntry]=useState<{vault:Vault;owner:string}>();
 const [error,setError]=useState("");
 const [busy,setBusy]=useState(false);
 const [locked,setLocked]=useState(false);
 const generation=useRef(0);
 const form=useRef<HTMLFormElement>(null);
 const setup=status?.header===null;
 function lock(){
   generation.current++;
   form.current?.reset();
   setEntry(undefined);
   setError("");setBusy(false);setLocked(true);
   setStatus(inspect());
 }
 useEffect(()=>{
   function changed(e:StorageEvent){
     if(e.key===headerKey||e.key===lockKey||e.key===null)lock();
   }
   // Drop the board and all keys before this document can enter the back/forward cache.
   function hide(){flushSync(lock);}
   window.addEventListener("pagehide",hide);
   window.addEventListener("storage",changed);
   return ()=>{
     generation.current++;
     window.removeEventListener("pagehide",hide);
     window.removeEventListener("storage",changed);
   };
 },[]);
 useEffect(()=>{
   if(!entry)return;
   let deadline=Date.now()+idleMs;
   let timer=window.setTimeout(check,idleMs);
   function check(){
     window.clearTimeout(timer);
     const remaining=deadline-Date.now();
     if(remaining<=0)flushSync(lock);
     else timer=window.setTimeout(check,remaining);
   }
   function touch(){
     if(Date.now()>=deadline){flushSync(lock);return;}
     deadline=Date.now()+idleMs;
   }
   const events=["pointerdown","keydown","wheel"] as const;
   for(const event of events)window.addEventListener(event,touch,true);
   document.addEventListener("visibilitychange",check);
   window.addEventListener("focus",check);
   return ()=>{
     clearTimeout(timer);
     for(const event of events)window.removeEventListener(event,touch,true);
     document.removeEventListener("visibilitychange",check);
     window.removeEventListener("focus",check);
   };
 },[entry]);
 async function unlock(){
   if(!status||busy||!form.current)return;
   const attempt=++generation.current;
   const fields=new FormData(form.current);
   const password=String(fields.get("password")??"");
   if(setup&&(password.trim().length<12||password!==fields.get("confirmation"))){
     setError(t("Enter the same passphrase twice, with at least 12 characters.","Escribe dos veces la misma frase de al menos 12 caracteres."));return;
   }
   form.current.reset();
   setBusy(true);setError("");
   let creating=false;
   try{
     const vault=await openVault(localStorage,sessionStorage,password,status.header);
     if(generation.current!==attempt)return;
     setStatus(inspect());
     let owner="";
     if(pending){
       creating=true;
       owner=secret();
       const {code:created}=await api<{code:string}>("create",owner,{plan:{...pending,es}});
       if(!validCode(created))throw Error("code");
       try{
         if(generation.current!==attempt)throw Error("cancelled");
         await saveOwner(localStorage,sessionStorage,vault,created,owner);
       }catch{
         await api("end",owner,{code:created}).catch(()=>{});
         throw Error("session");
       }
       memory("resume",created);
       if(generation.current!==attempt)return;
       started(created);
     }else if(code&&validCode(code)){
       owner=await readOwner(localStorage,sessionStorage,vault,code);
     }
     if(generation.current===attempt)setEntry({vault,owner});
   }catch(e){
     if(generation.current!==attempt)return;
     setStatus(inspect());
     const reason=e instanceof Error?e.message:"";
     setError(reason==="password"?t("Couldn’t unlock. Check your passphrase.","No se pudo abrir. Revisa tu frase de acceso."):
      reason==="session"?t("Couldn’t save access to this room. Allow tab storage and retry.","No se pudo guardar el acceso a esta sala. Habilita el almacenamiento de pestañas e inténtalo de nuevo."):
      creating?explain(e,es):t("Couldn’t protect all records. Check available storage and reopen with the same passphrase. Keep this browser’s data.","No se pudieron proteger todos los registros. Revisa el espacio y vuelve a entrar con la misma frase. Conserva los datos del navegador."));
   }finally{if(generation.current===attempt)setBusy(false);}
 }
 if(entry)return <>
  <div className="sch-guard"><span>{t("Teacher view · locks after 5 minutes of inactivity","Vista docente · se bloquea tras 5 minutos sin actividad")}</span>
   <button className="sch-btn sch-dark" data-vault-lock onClick={()=>{
     lock();
     try{localStorage.setItem(lockKey,secret());}catch{/* This tab is locked independently. */}
   }}>{t("Lock","Bloquear")}</button></div>
  {code?<Live es={es} code={code} owner={entry.owner} vault={entry.vault}/>:<Reports es={es} vault={entry.vault}/>}
 </>;
 return <section className="sch-card sch-vault">
  <small>{t("TEACHER ACCESS","ACCESO DOCENTE")}</small>
  <h1>{setup?t("Protect this browser","Protege este navegador"):t("Unlock teacher view","Abre la vista docente")}</h1>
  {!status?<p role="alert">{t("Teacher access requires secure browser storage and encryption. Check the connection and keep existing site data.","El acceso docente requiere almacenamiento seguro y cifrado. Revisa la conexión y conserva los datos del sitio.")}</p>:<>
   {locked&&<p role="status">{t("Teacher view is locked.","La vista docente está bloqueada.")}</p>}
   {setup?<p>{t("Set a teacher passphrase before sharing this device. It encrypts reports saved in this browser. Keep a copy somewhere safe. Forgotten passphrases cannot be recovered.","Crea una frase de acceso docente antes de compartir el dispositivo. Cifra los informes de este navegador. Guárdala en un lugar seguro. Si la olvidas, no podemos recuperarla.")}</p>:
    <p>{t("Use the passphrase set by the teacher in this browser.","Usa la frase que creó el docente en este navegador.")}</p>}
   {status.legacy&&<p className="sch-guard-warning" data-vault-warning>{t("This browser has unencrypted reports. Continuing will encrypt them with this passphrase. Only the adult responsible for these records should continue.","Hay informes sin cifrar. Al continuar, se cifrarán con esta frase. Solo debe continuar la persona adulta responsable de estos registros.")}</p>}
   <form ref={form} onSubmit={e=>{e.preventDefault();void unlock();}}>
    <label>{t("Teacher passphrase","Frase de acceso docente")}
      <input data-vault-password name="password" required type="password" autoComplete="off" maxLength={256} disabled={busy}/>
    </label>
    {setup&&<label>{t("Repeat passphrase · 12 characters minimum","Repite la frase · mínimo 12 caracteres")}
      <input data-vault-confirm name="confirmation" required type="password" autoComplete="off" maxLength={256} disabled={busy}/>
    </label>}
    {error&&<p role="alert" data-vault-error>{error}</p>}
    <button type="submit" data-vault-submit disabled={busy} className="sch-btn sch-yellow">{busy?t("Opening…","Abriendo…"):pending?t("Unlock & start class","Abrir e iniciar clase"):setup?t("Protect my reports","Proteger mis informes"):t("Unlock","Abrir")}</button>
    {pending&&<button type="button" className="sch-btn" disabled={busy} onClick={cancel}>{t("Back to lesson plan","Volver al plan de clase")}</button>}
   </form>
   <p className="sch-guard-note">{t("Local access only. Use a trusted device. Clearing site data removes saved reports. Printed copies and downloaded files need separate protection.","Acceso local. Usa un dispositivo de confianza. Borrar los datos del sitio elimina los informes. Protege por separado las copias impresas y las descargas.")}</p>
  </>}
 </section>;
}
