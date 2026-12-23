import filmCues from "./filmCues.json";
import rallyCues from "./rallyCues.json";
import dragonCues from "./dragonCues.json";
import {pickVoice} from "./voiceChoice";
import {useEffect,useRef,useState} from "react";
import {acquireNarration} from "../nico/speechCoordinator";
import echoCues from "./echoCues.json";
import index from "./elSpeak.json";

const packs=import.meta.glob<string>("./elSpeak*.bin",{eager:true,query:"?url",import:"default"});
const cache=new Map<number,Promise<Blob>>();
const cues:Record<string,number[]>=index;
const echo:Record<string,number[]>={...echoCues,...dragonCues,...rallyCues,...filmCues};
const sizes=new Map<number,number>();
for(const [n,start,length] of [...Object.values(cues),...Object.values(echo)]){
 sizes.set(n,Math.max(sizes.get(n)||0,start+length));
}

export function getPack(n:number){
 const existing=cache.get(n);
 if(existing)return existing;
 const url=packs["./elSpeak"+String(n).padStart(2,"0")+".bin"];
 const abort=new AbortController();
 const timer=window.setTimeout(()=>abort.abort(),12000);
 const request=fetch(url,{signal:abort.signal,cache:"no-cache"}).then(async res=>{
  if(!res.ok)throw Error("Audio pack unavailable");
  const blob=await res.blob();
  if(blob.size!==sizes.get(n))throw Error("Incomplete audio pack");
  return blob;
 }).catch(error=>{cache.delete(n);throw error}).finally(()=>clearTimeout(timer));
 cache.set(n,request);
 return request;
}
export function hasEnglishClip(text:string){
 return Object.hasOwn(cues,text)||Object.hasOwn(echo,text);
}
type Props={label?:string;flight?:boolean;text:string;t:(en:string,mx:string)=>string};
export default function EnglishSound(props:Props){
 return <Clip key={props.text} {...props}/>;
}
function Clip({text,t,flight,label}:Props){
 const audio=useRef<HTMLAudioElement>(null);
 const stop=useRef<null|(()=>void)>(null);
 const [state,set]=useState<"loading"|"ready"|"error">("loading");
 const [playing,playState]=useState(false);
 const [progress,position]=useState(0);
 const [retry,reload]=useState(0);
 const [altError,warn]=useState(false);
 useEffect(()=>{
  const el=audio.current!;
  let alive=true,url="";
  function hide(){if(document.hidden)stop.current?.()}
  document.addEventListener("visibilitychange",hide);
  // Keep the original lesson recordings wherever they already exist.
  const source=Object.hasOwn(cues,text)?cues:echo;
  const cue=Object.hasOwn(source,text)?source[text]:null;
  if(!cue)set("error");
  else{
   const [n,start,len]=cue;
   getPack(n).then(pack=>{
    if(!alive)return;
    url=URL.createObjectURL(pack.slice(start,start+len,"audio/mpeg"));
    el.src=url;set("ready");
   }).catch(()=>{if(alive)set("error")});
  }
  return ()=>{
   alive=false;stop.current?.();
   document.removeEventListener("visibilitychange",hide);
   el.removeAttribute("src");el.load();
   if(url)URL.revokeObjectURL(url);
  };
 },[text,retry,flight]);
 function begin(rate:number,device=false){
  stop.current?.();warn(false);
  const el=audio.current!;
  let timer=0,utterance:SpeechSynthesisUtterance|undefined;
  const release=acquireNarration(()=>finish());
  function finish(){
   if(stop.current!==finish)return;
   stop.current=null;clearTimeout(timer);
   if(utterance){
    utterance.onend=utterance.onerror=utterance.onstart=null;
    window.speechSynthesis?.cancel();
   }else{
    el.onended=el.onerror=el.onplaying=el.onpause=null;
    el.pause();
   }
   release();playState(false);
  }
  function error(){
   if(stop.current!==finish)return;
   finish();
   if(device)warn(true);else set("error");
  }
  stop.current=finish;position(0);playState(true);
  timer=window.setTimeout(error,8000);
  try{
   if(device){
    const engine=window.speechSynthesis;
    utterance=new SpeechSynthesisUtterance(text);
    utterance.lang="en-GB";
    const voices=engine.getVoices().filter(v=>v.localService&&/^en[-_]/i.test(v.lang));
    utterance.voice=pickVoice(voices,"en-GB");
    if(utterance.voice)utterance.lang=utterance.voice.lang;
    utterance.rate=rate;utterance.volume=1;
    utterance.onstart=()=>clearTimeout(timer);utterance.onend=finish;utterance.onerror=error;
    if(engine.paused)engine.resume();
    engine.speak(utterance);
   }else{
    el.onended=finish;el.onerror=error;el.onplaying=()=>clearTimeout(timer);
    el.onpause=()=>{if(el.paused)finish()};
    el.preservesPitch=true;el.muted=false;el.defaultPlaybackRate=rate;el.playbackRate=rate;
    // The new Luna packs include a lead-in. Leave the original lesson clips untouched.
    if(el.readyState>0)el.currentTime=Object.hasOwn(cues,text)?0:.28;
    // Safari requires play() inside the tap, without an intervening fetch or await.
    el.play()?.catch(error);
   }
  }catch{error()}
 }
 return <div>
 <audio ref={audio} onTimeUpdate={e=>{const el=e.currentTarget;if(!el.paused&&el.duration)position(el.currentTime/el.duration)}} lang="en" preload="metadata" data-english-prompt="true"/>
 <div className="ep-row">
 {playing?<button type="button" onClick={()=>stop.current?.()}>{t("■ Stop","■ Detener")}</button>:state==="error"?
 <button type="button" onClick={()=>{set("loading");warn(false);reload(retry+1)}}>{t("Reload audio","Recargar audio")}</button>:
 <button type="button" disabled={state==="loading"} onClick={()=>begin(1)}>{state==="loading"?t("Loading audio…","Cargando audio…"):label??(flight?t("▶ Listen · Luna","▶ Escucha · Luna"):t("▶ Listen","▶ Escucha"))}</button>}
 {!label&&state==="ready"&&<button type="button" onClick={()=>begin(.83)}>{t("Slowly","Despacio")}</button>}
 {state==="error"&&<button type="button" onClick={()=>begin(.97,true)}>{t("Device voice","Voz del dispositivo")}</button>}
 </div>
 {playing&&progress>0&&<progress max={1} value={progress} aria-label={t("Audio progress","Avance del audio")} style={{width:"100%",height:8}}/>}
 {state==="error"&&<small role="status">{t("Audio could not start. Try the device voice or reload the audio.","No se pudo iniciar el audio. Prueba la voz del dispositivo o recarga el audio.")}</small>}
 {altError&&<small role="status">{t("Device voice unavailable. Try the Listen button.","Voz no disponible. Prueba el botón Escucha.")}</small>}
 </div>;
}
