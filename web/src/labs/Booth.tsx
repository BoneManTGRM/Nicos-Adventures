import {useEffect,useRef,useState} from "react";
import {getPack} from "./EnglishSound";
import {acquireNarration,cancelNarration} from "../nico/speechCoordinator";
import {movies} from "./reelData";
import type {T} from "./academyBank";
import data from "./filmCues.json";

const cues:Record<string,number[]>=data;
export function Booth({id,t,back}:{id:number;t:T;back:()=>void}){
 const film=Math.floor(id/4),route=id%4,movie=movies[film];
 const script=[movie.scenes[0],movie.scenes[1+Math.floor(route/2)],movie.scenes[3+route],movie.ends[route]];
 const [at,seek]=useState(0),[busy,setBusy]=useState(""),[error,warn]=useState("");
 const [failed,fail]=useState(false);
 const [luna,load]=useState<string[]>([]),[takes,refresh]=useState<Record<number,string>>({}),[slow,speed]=useState(false);
 const clips=useRef<Record<number,string>>({}),player=useRef<HTMLAudioElement>(null);
 const recorder=useRef<MediaRecorder|null>(null),timer=useRef(0),token=useRef(0),release=useRef(()=>{});
 const sequence=useRef<string[]>([]),[retry,reload]=useState(0);
 const live=busy==="mic"||busy==="asking",line=script[at];
 function stop(){
  token.current++;window.clearTimeout(timer.current);
  const m=recorder.current;recorder.current=null;
  if(m){if(m.state==="recording")m.stop();m.stream.getTracks().forEach(a=>a.stop())}
  sequence.current=[];const audio=player.current;if(audio){audio.pause();audio.removeAttribute("src");audio.load()}release.current();setBusy("")
 }
 useEffect(()=>{
  let closed=false;const urls:string[]=[];
  getPack(62).then(pack=>{
   if(closed)return;
   for(const [text] of script){
    const [,start,len]=cues[text];
    urls.push(URL.createObjectURL(pack.slice(start,start+len,"audio/mpeg")))
   }
   load(urls)
  }).catch(()=>{if(!closed)fail(true)});
  function hide(){if(document.hidden)stop()}
  document.addEventListener("visibilitychange",hide);
  return ()=>{
   closed=true;stop();document.removeEventListener("visibilitychange",hide);
   urls.forEach(url=>URL.revokeObjectURL(url))
  }
 },[id,retry]);
 useEffect(()=>()=>{Object.values(clips.current).forEach(url=>URL.revokeObjectURL(url))},[]);
 function play(url:string){
  const el=player.current!,v=token.current;
  el.src=url;el.playbackRate=slow?.82:1;
  el.play().catch(()=>{if(token.current===v){stop();warn("audio")}})
 }
 function listen(all:boolean,mine:boolean){
  stop();warn("");release.current=acquireNarration(stop);setBusy(all?"film":"line");
  const sources=luna.map((url,i)=>mine&&takes[i]||url);
  if(all){seek(0);sequence.current=sources;play(sources[0])}
  else play(mine&&takes[at]||sources[at])
 }
 async function record(){
  stop();cancelNarration();release.current=acquireNarration(stop);warn("");setBusy("asking");
  const v=token.current;
  let stream:MediaStream|undefined;
  try{
   stream=await navigator.mediaDevices.getUserMedia({audio:true});
   if(token.current!==v){stream.getTracks().forEach(a=>a.stop());return}
   const m=new MediaRecorder(stream),chunks:Blob[]=[];
   m.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
   m.onerror=()=>{if(token.current===v){stop();warn("mic")}};
   m.onstop=()=>{
    m.stream.getTracks().forEach(a=>a.stop());
    if(token.current!==v)return;
    stop();
    if(!chunks.length){warn("mic");return}
    const old=clips.current[at];if(old)URL.revokeObjectURL(old);
    clips.current[at]=URL.createObjectURL(new Blob(chunks,{type:m.mimeType||chunks[0].type}));
    refresh({...clips.current})
   };
   recorder.current=m;m.start();setBusy("mic");
   timer.current=window.setTimeout(()=>{if(m.state==="recording")m.stop()},15000)
  }catch{
   stream?.getTracks().forEach(a=>a.stop());
   if(token.current===v){stop();warn("mic")}
  }
 }
 function erase(){
  stop();URL.revokeObjectURL(clips.current[at]);delete clips.current[at];refresh({...clips.current})
 }
 const ready=luna.length===4;
 return <>
 <div className="fm-head"><button onClick={back}>‹ {t("Films","Cine")}</button><strong>{t("Voice studio","Estudio de voz")} · {at+1}/4</strong></div>
 <audio ref={player} onEnded={()=>{
  const next=sequence.current[at+1];
  if(next){seek(at+1);play(next)}else stop()
 }} onError={()=>{if(busy&&!live){stop();warn("audio")}}}/>
 <div className="fm-art" style={{backgroundPosition:Math.min(at,2)*50+"% "+film*50+"%"}}>
 <strong>{takes[at]&&busy==="film"?t("My voice","Mi voz"):t(movie.title[0],movie.title[1])}</strong></div>
 <div className="fm-strip">{script.map((_,i)=><button key={i} disabled={live} aria-pressed={i===at} onClick={()=>{stop();seek(i)}}>{i+1}{takes[i]?" 🎙":""}</button>)}</div>
 <p lang="en">{line[0]}</p><details><summary>Español</summary>{line[1]}</details>
 {busy?<button className="fm-main" onClick={()=>busy==="mic"?recorder.current?.state==="recording"&&recorder.current.stop():stop()}>{busy==="mic"?t("Finish recording","Terminar grabación"):t("Stop","Detener")}</button>:<>
 <div className="fm-pieces"><button disabled={!ready} onClick={()=>listen(false,false)}>▶ Luna</button>
 <button aria-pressed={slow} onClick={()=>speed(!slow)}>{t("Slow","Despacio")}</button>
 {takes[at]&&<button onClick={()=>listen(false,true)}>▶ {t("My voice","Mi voz")}</button>}</div>
 <button className="fm-main" onClick={()=>void record()}>🎙 {takes[at]?t("Record again","Volver a grabar"):t("Record my line","Grabar mi frase")}</button>
 {takes[at]&&<button onClick={erase}>{t("Delete this take","Borrar esta grabación")}</button>}
 <button disabled={!ready} onClick={()=>listen(true,true)}>🎬 {t("Play my story","Ver mi historia")} · {Object.keys(takes).length}/4 🎙</button></>}
 {failed&&!busy&&<button onClick={()=>{fail(false);warn("");reload(retry+1)}}>{t("Reload audio","Recargar audio")}</button>}
 {error==="mic"&&<span role="status">{t("No microphone? Read along with Luna.","¿Sin micrófono? Lee con Luna.")}</span>}
 {error==="audio"&&<span role="status">{t("Playback stopped. Tap a line to retry.","Se detuvo el audio. Toca una frase para volver a intentar.")}</span>}
 <span>{t("Optional · 15 seconds per line. Takes stay on this device and clear when you leave the booth. Luna reads any missing lines.","Opcional · 15 segundos por frase. El audio se queda en este dispositivo y se borra al salir del estudio. Luna lee las frases que faltan.")}</span>
 </>
}
