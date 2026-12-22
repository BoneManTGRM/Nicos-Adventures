import {startLuna} from "../nico/luna";
import EnglishSound,{hasEnglishClip} from "./EnglishSound";
import {pickVoice} from "./voiceChoice";
import {useEffect,useRef,useState} from "react";
import {acquireNarration} from "../nico/speechCoordinator";
import type {T} from "./academyBank";

export function Hear({lines,t,help,limit=0}:{lines:string[];t:T;help?:()=>void;limit?:number}){
 // Reset playback and any revealed answer when a new prompt replaces this one.
 return <Player key={JSON.stringify(lines)} {...{lines,t,help,limit}}/>;
}
function Player({lines,t,help,limit}:{lines:string[];t:T;help?:()=>void;limit:number}){
 const [loading,progress]=useState("");
 const [lang,set]=useState("luna"),[error,fail]=useState(false),[show,reveal]=useState(false),[busy,run]=useState(false),[n,count]=useState(0);
 const cancel=useRef(()=>{});
 useEffect(()=>{
  const hidden=()=>{if(document.hidden)cancel.current()};
  document.addEventListener("visibilitychange",hidden);
  return ()=>{document.removeEventListener("visibilitychange",hidden);cancel.current()};
 },[]);
 const phrase=lines.join(" ").trim();
 const clip=hasEnglishClip(phrase)?phrase:hasEnglishClip(phrase.toLowerCase())?phrase.toLowerCase():"";
 const useClip=lang==="luna"&&!!clip&&!limit;
 function playLuna(slow:boolean){
  let dead=false;
  let handle:ReturnType<typeof startLuna>|undefined;
  function stop(){
   if(dead)return;
   dead=true;handle?.stop();release();run(false);progress("");
  }
  const release=acquireNarration(stop);
  cancel.current=stop;
  run(true);
  try{
   handle=startLuna(lines,false,slow ? .8 : .92,{
    loading:label=>{if(!dead)progress(label)},
    playing:()=>{if(!dead)progress("")},
    fallback:()=>{if(!dead){stop();fail(true)}},
    done:()=>{if(!dead){stop();count(x=>x+1)}}
   });
  }catch{stop();fail(true)}
 }
 function play(rate:number){
  cancel.current();fail(false);
  if(lang==="luna"){playLuna(rate<.9);return}
  if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){fail(true);return}
  const engine=window.speechSynthesis;
  let dead=false,timeout=0;
  function stop(){if(dead)return;dead=true;window.clearTimeout(timeout);engine.cancel();release();run(false)}
  const release=acquireNarration(stop);cancel.current=stop;
  run(true);
  function say(i:number){
   if(dead)return;
   if(i===lines.length){count(n+1);dead=true;release();run(false);return}
   const u=new SpeechSynthesisUtterance(lines[i]);
   u.lang=lang;
   u.voice=pickVoice(engine.getVoices(),u.lang);
   if(u.voice)u.lang=u.voice.lang;
   u.rate=rate;
   timeout=window.setTimeout(()=>{if(!dead){fail(true);stop()}},6500);
   u.onstart=()=>window.clearTimeout(timeout);
   u.onerror=()=>{if(!dead){fail(true);stop()}};
   u.onend=()=>{window.clearTimeout(timeout);say(i+1)};
   try{engine.speak(u)}catch{fail(true);stop()}
  }
  if(engine.paused)engine.resume();
  say(0);
 }
 return <div className="ac-row">
 {!useClip&&<select aria-label={t("Reading voice","Voz de lectura")} value={lang} onChange={e=>{cancel.current();fail(false);set(e.target.value)}}>
 <option value="luna">Luna</option>
 {["en-GB","en-US","en-AU"].map(l=><option value={l} key={l}>{t("Device","Dispositivo")} · {l}</option>)}</select>}
 {useClip?<EnglishSound text={clip} t={t}/>:busy?<button onClick={()=>cancel.current()}>■ {t("Stop","Parar")}</button>:<><button disabled={!!limit&&n>=limit} onClick={()=>play(.97)}>▶ {t("Listen","Escuchar")} {limit?n+"/"+limit:""}</button>{!limit&&<button onClick={()=>play(.8)}>{t("Slow","Lento")}</button>}</>}
 {loading&&<small role="status">{loading.includes("/9")?loading:t("Getting Luna ready…","Preparando a Luna…")}</small>}
 {error&&<small role="alert">{t("Audio unavailable. Retry or select another voice.","Audio no disponible. Intenta de nuevo o elige otra voz.")}</small>}
 {help&&!show&&<button onClick={()=>{help();reveal(true)}}>{t("Show script","Ver texto")}</button>}
 {show&&<p lang="en">{lines.join(" ")}</p>}</div>
}

export function Mic({t}:{t:T}){
 const [url,set]=useState(""),[state,status]=useState(0);
 const rec=useRef<MediaRecorder|null>(null),alive=useRef(false);
 useEffect(()=>{alive.current=true;return ()=>{alive.current=false;rec.current?.stream.getTracks().forEach(track=>track.stop())}},[]);
 useEffect(()=>()=>{if(url)URL.revokeObjectURL(url)},[url]);
 async function start(){
  status(1);let stream:MediaStream|undefined;
  try{
   stream=await navigator.mediaDevices.getUserMedia({audio:true});
   if(!alive.current){stream.getTracks().forEach(a=>a.stop());return}
   const m=new MediaRecorder(stream);rec.current=m;const chunks:Blob[]=[];
   m.ondataavailable=e=>chunks.push(e.data);
   m.onstop=()=>{m.stream.getTracks().forEach(a=>a.stop());if(alive.current){set(URL.createObjectURL(new Blob(chunks,{type:m.mimeType})));status(0)}};
   m.start();status(2);window.setTimeout(()=>{if(m.state==="recording")m.stop()},60000)
  }catch{stream?.getTracks().forEach(a=>a.stop());status(3)}
 }
 return <div><small>{t("Optional • 60 seconds. Audio stays here until you leave this task.","Opcional • 60 segundos. El audio se borra al salir de la tarea.")}</small>
 <button disabled={state===1} onClick={()=>state===2?rec.current?.stop():void start()}>{state===2?t("Stop recording","Detener grabación"):t("Record & compare","Graba y compara")}</button>
 {state===3&&<small>{t("No microphone. Practise with a partner.","Sin micrófono. Practica en pareja.")}</small>}
 {url&&<audio controls src={url}/>}</div>
}
