import {lessonsPerWorkshop} from "../labs/dailyMissions";

export const automatic = [
  ["Browser storage","Almacenamiento del navegador","Allow temporary site data on this browser, then try again.","Permite datos temporales del sitio en este navegador y vuelve a intentarlo."],
  ["Private teacher tools","Herramientas privadas del docente","Use a secure connection and a browser that supports local encryption.","Usa una conexión segura y un navegador que admita el cifrado local."],
  ["Classroom page saved","Página del aula guardada","Open the classroom online, wait a moment and retry. Visit each workshop before using it offline.","Abre el aula con conexión, espera un momento y repite la prueba. Visita cada taller antes de usarlo sin conexión."],
  ["Class service responds","El servicio del aula responde","Check the network and try again. Individual practice works without a room.","Revisa la red y vuelve a intentarlo. La práctica individual funciona sin sala."],
] as const;

export const observations = [
  ["Finish the sample lesson without a connection. Restore the network afterward.",
   "Termina la lección de prueba sin conexión. Luego vuelve a conectarte."],
  ["Switch languages, rotate the device and check the text and controls at the zoom students use.",
   "Cambia de idioma, gira el dispositivo y revisa el texto y los controles con el zoom del grupo."],
  ["Join a practice room from another device. Confirm that projecting only the QR hides all results.",
   "Entra a una sala de prueba desde otro dispositivo. Al proyectar solo el QR, verifica que se oculten todos los resultados."],
  ["Disconnect and retry a test answer. Confirm the teacher receives it once.",
   "Desconéctate y reintenta el envío de una respuesta de prueba. Verifica que llegue una sola vez."],
  ["End the room, lock the teacher screen and check the next learner starts with a clean tab.",
   "Cierra la sala, bloquea la pantalla del docente y comprueba que el siguiente estudiante empieza en una pestaña limpia."],
] as const;

export type Mark = "untested"|"pass"|"retry";
export type DeviceResult = {at:string;checks: Mark[]};
export const labels={untested:["Not tested","Sin probar"],pass:["Passed","Pasó"],retry:["Needs attention","Revisar"]};

export function writable(store:Storage, key:string){
  if(store.getItem(key)!==null)return false;
  try{
    store.setItem(key,"1");
    return store.getItem(key)==="1";
  }finally{store.removeItem(key);}
}

async function privateTools(){
  if(!isSecureContext||!crypto.subtle)return false;
  // Exercise the same families of primitives used by the teacher vault with
  // an ephemeral value. Do not open the vault, read reports or prompt for a key.
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const secret=await crypto.subtle.importKey("raw",crypto.getRandomValues(new Uint8Array(32)),"PBKDF2",false,["deriveKey"]);
  const key=await crypto.subtle.deriveKey({name:"PBKDF2",salt:crypto.getRandomValues(new Uint8Array(16)),iterations:1000,hash:"SHA-256"},
    secret,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
  const data=await crypto.subtle.encrypt({name:"AES-GCM",iv},key,new Uint8Array([7]));
  return new Uint8Array(await crypto.subtle.decrypt({name:"AES-GCM",iv},key,data))[0]===7;
}

async function cachedShell(){
  const controller=navigator.serviceWorker?.controller;
  if(!controller||!("caches" in window))return false;
  const script=new URL(controller.scriptURL);
  const version=script.searchParams.get("v");
  if(script.pathname!=="/school/sw.js"||!version)return false;
  const cache="nico-lessons-v1-"+version;
  if(!await caches.has(cache))return false;
  const scripts=Array.from(document.querySelectorAll<HTMLScriptElement>('script[type="module"][src]'),x=>x.src);
  const links=Array.from(document.querySelectorAll<HTMLLinkElement>('link[rel="modulepreload"],link[rel="stylesheet"]'),x=>x.href);
  if(!scripts.some(src=>new URL(src).pathname===version))return false;
  const shell=await caches.match("/school/",{cacheName:cache});
  if(!shell?.ok||!(await shell.text()).includes(version))return false;
  const hits=await Promise.all([...scripts,...links].map(url=>caches.match(url,{cacheName:cache})));
  return hits.every(r=>r?.ok&&!r.headers.get("content-type")?.includes("text/html"));
}

async function service(){
  const control=new AbortController();
  const timer=setTimeout(()=>control.abort(),6000);
  try{
    const r=await fetch("/api/school",{method:"POST",headers:{"Content-Type":"application/json"},
      credentials:"omit",cache:"no-store",referrerPolicy:"origin",signal:control.signal,body:JSON.stringify({action:"probe"})});
    if(!r.ok||!r.headers.get("content-type")?.includes("application/json"))return false;
    const data=await r.json();
    return data.service==="nico-school" && data.lessons===lessonsPerWorkshop;
  }finally{clearTimeout(timer);}
}

export async function runChecks():Promise<DeviceResult>{
  const outcomes=await Promise.allSettled([
    Promise.resolve().then(()=>{
      const key="nico-school/check/"+Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-");
      return writable(localStorage,key)&&writable(sessionStorage,key);
    }), privateTools(),cachedShell(),service()
  ]);
  return {at:new Date().toISOString(),checks:outcomes.map(item=>item.status==="fulfilled"&&item.value?"pass":"retry")};
}

export function deviceCsv(result:DeviceResult,manual:Mark[],es:boolean){
  const l=+es;
  const rows=[es?["Prueba","Tipo","Resultado","Hora de la prueba automática (UTC)"]:["Check","Type","Result","Automatic check time (UTC)"],
    ...automatic.map((name,i)=>[name[l],es?"Automática":"Automatic",labels[result.checks[i]??"untested"][l],result.at]),
    ...observations.map((name,i)=>[name[l],es?"Manual":"Manual",labels[manual[i]??"untested"][l],""])];
  return "\uFEFF"+rows.map(line=>line.map(x=>'"'+x.replaceAll('"','""')+'"').join(",")).join("\r\n");
}
