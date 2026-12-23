import {cards,firstNew} from "./wordTrips";
import { useCallback, useEffect, useRef, useState } from "react";
import { acquireNarration } from "../nico/speechCoordinator";
import { cards as base, playRange } from "./english/lexicon";
import wordTrack from "./english/nl-voice-words.mp3";
import storyCues from "./narration/timing.json";
const tracks=import.meta.glob<string>("./narration/nl-voice-en-*.mp3",{eager:true,query:"?url",import:"default"});
const starts:Record<string,number[]>=storyCues;
type Mode="word"|"sentence";
import index from "./tripCues.json";
const cues:Record<string,number[]>=index;
const urls=import.meta.glob<string>("./tripVoice*.bin",{eager:true,query:"?url",import:"default"});
const cache=new Map<number,Promise<Blob>>();
function pack(n:number){
 const existing=cache.get(n);
 if(existing)return existing;
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),15000);
 const request=fetch(urls["./tripVoice"+n+".bin"],{signal:controller.signal}).then(async res=>{
  if(!res.ok)throw Error("Audio unavailable");
  const data=await res.blob();
  const size=Math.max(...Object.values(cues).filter(c=>c[0]===n).map(c=>c[1]+c[2]));
  if(data.size!==size)throw Error("Incomplete recording");
  return data;
 }).catch(e=>{cache.delete(n);throw e}).finally(()=>clearTimeout(timer));
 cache.set(n,request);return request;
}
// Load the current group on demand. A ready URL keeps play() inside the tap on iOS.
export function useRecording(text:string){
 const [retry,reload]=useState(0);
 const [result,set]=useState({text:"",src:"",error:false});
 useEffect(()=>{
  if(!text){set({text:"",src:"",error:false});return;}
  let active=true,url="";
  if(!Object.hasOwn(cues,text)){set({text,src:"",error:true});return}
  const [n,start,size]=cues[text];
  pack(n).then(blob=>{
   if(!active)return;
   url=URL.createObjectURL(blob.slice(start,start+size,"audio/mpeg"));
   set({text,src:url,error:false});
  }).catch(()=>{if(active)set({text,src:"",error:true})});
  return ()=>{active=false;if(url)URL.revokeObjectURL(url)};
 },[text,retry]);
 const current=result.text===text&&!!text;
 return {src:current?result.src:"",error:current&&result.error,retry:()=>{set({text:"",src:"",error:false});reload(x=>x+1)}};
}

export function useClips(index:number,slow:boolean,example:number){
  const phrase=useRef<HTMLAudioElement>(null);
  const word=useRef<HTMLAudioElement>(null);
  const [active,setActive]=useState<Mode|null>(null);
  const [failed,setFailed]=useState(false);
  const playing=useRef<HTMLAudioElement|null>(null);
  const release=useRef<null|(()=>void)>(null);
  const tick=useRef(0),session=useRef(0);
  const name="en-"+(Math.floor(index/4)+1)+".mp3";
  const newWord=index>=firstNew,newLine=newWord||example===1;
  const isolated=useRecording(newWord?cards[index].word:"");
  const recording=useRecording(newLine?cards[index].examples[example][0]:"");
  const wordSrc=newWord?isolated.src:wordTrack;
  const src=newLine?recording.src:tracks["./narration/nl-voice-"+name];

  const stop=useCallback(()=>{
    session.current++;
    cancelAnimationFrame(tick.current);
    const el=playing.current;
    if(el){
      el.onloadedmetadata=null;el.onended=null;el.onerror=null;
      el.pause();
    }
    playing.current=null;
    release.current?.();release.current=null;
    setActive(null);
  },[]);
  useEffect(()=>{
    const hide=()=>{if(document.hidden)stop();};
    document.addEventListener("visibilitychange",hide);
    return ()=>{stop();document.removeEventListener("visibilitychange",hide);};
  },[stop]);
  useEffect(()=>{stop();setFailed(false)},[index,example,stop]);
  useEffect(()=>{
    if(playing.current)playing.current.playbackRate=slow ? .8 : 1;
  },[slow]);

  function play(kind:Mode){
    stop();
    if(active===kind)return;
    const sound=kind==="word"?word.current:phrase.current;
    if(!sound)return;
    const line=index%4;
    const [from,to]=kind==="word"
      ?(newWord?[0,Infinity]:playRange(base[index].word))
      :(newLine?[0,Infinity]:[starts[name][line],starts[name][line+1]??Infinity]);
    const token=++session.current;
    release.current=acquireNarration(stop);
    playing.current=sound;
    setActive(kind);setFailed(false);
    const fail=()=>{if(token===session.current){stop();setFailed(true);}};
    const seek=()=>{
      if(session.current!==token)return;
      try{sound.currentTime=from}catch{fail();return}
      sound.preservesPitch=true;
      sound.playbackRate=slow ? .8 : 1;
      sound.onloadedmetadata=null;
    };
    const follow=()=>{
      if(session.current!==token)return;
      if(sound.ended||sound.currentTime>=to){stop();return;}
      tick.current=requestAnimationFrame(follow);
    };
    sound.onended=stop;sound.onerror=fail;
    // iOS needs play() directly in the user gesture, even when metadata is deferred.
    if(sound.error)sound.load();
    if(sound.readyState>=1)seek();
    else sound.onloadedmetadata=seek;
    if(token!==session.current)return;
    try{sound.play().then(follow).catch(fail)}catch{fail()}
  }
  return {active,play,stop,failed:failed||isolated.error||recording.error,isolated,recording,word,phrase,src,wordSrc,clearError:()=>setFailed(false)};
}

