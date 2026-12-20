import {useCallback,useEffect,useRef,useState} from "react";
import {acquireNarration} from "../nico/speechCoordinator";
import cues from "./narration/timing.json";

const recordings=import.meta.glob<string>("./narration/*.mp3",{eager:true,query:"?url",import:"default"});
const timings:Record<string,number[]>=cues;
const preference="nico:story-voice:v1";
function readPreference() {
  try {
    const p=JSON.parse(localStorage.getItem(preference)||"{}");
    return {alternate:p?.alternate===true,rate:[.8,1,1.15].includes(p?.rate)?Number(p.rate):1};
  } catch {return {alternate:false,rate:1};}
}
export function useStoryVoice(index:number,es:boolean,enabled:boolean){
  const [prefs,setPrefs]=useState(readPreference);
  const file=(prefs.alternate?"alternate-":"")+(es?"es-MX":"en")+"-"+(index+1)+".mp3";
  const source=recordings["./narration/nl-voice-"+file];
  const times=timings[file];
  const audio=useRef<HTMLAudioElement>(null);
  const [failed,setFailed]=useState("");
  const [status,setStatus]=useState<"idle"|"playing"|"paused">("idle");
  const [line,setLine]=useState(-1);
  const session=useRef(0);
  const release=useRef<(()=>void)|null>(null);
  const endAt=useRef(Infinity);
  const seek=useRef<number|null>(null);
  const frame=useRef(0);
  const stop=useCallback(()=>{
    session.current++;
    release.current?.();release.current=null;
    window.cancelAnimationFrame(frame.current);
    audio.current?.pause();
    seek.current=null;
    setLine(-1);setStatus("idle");
  },[]);
  useEffect(()=>{
    stop();
    const el=audio.current;
    const hide=()=>{if(document.hidden)stop();};
    document.addEventListener("visibilitychange",hide);
    return ()=>{el?.pause();stop();document.removeEventListener("visibilitychange",hide);};
  },[file,enabled,stop]);

  function change(next:typeof prefs){
    if(next.alternate!==prefs.alternate)stop();
    else if(audio.current && !audio.current.paused)audio.current.playbackRate=next.rate;
    setPrefs(next);
    try {localStorage.setItem(preference,JSON.stringify(next));}catch{/* Session only. */}
  }
  function onMetadata(){
    const el=audio.current;
    if(!el)return;
    if(seek.current!==null){
      if(el.currentTime!==seek.current)el.currentTime=seek.current;
      seek.current=null;
    }
  }
  function failure(){
    stop();setFailed(file);
  }
  function play(sentence?:number){
    const el=audio.current;
    if(!el||!enabled||!times)return;
    const resume=sentence===undefined&&status==="paused";
    if(!resume){
      stop();
      const position=times[sentence??0];
      endAt.current=sentence===undefined?Infinity:(times[sentence+1]??Infinity);
      if(el.readyState>=1){if(el.currentTime!==position)el.currentTime=position;}
      else seek.current=position;
      setLine(sentence??0);
    }
    release.current?.();
    release.current=acquireNarration(stop);
    const id=++session.current;
    el.preservesPitch=true;
    // Start the decoder before requesting a rate change on WebKit.
    setStatus("playing");
    const tick=()=>{
      if(session.current!==id)return;
      if(el.ended||el.currentTime>=endAt.current){stop();return;}
      let i=0;
      while(i+1<times.length && el.currentTime>=times[i+1])i++;
      setLine(i);
      frame.current=window.requestAnimationFrame(tick);
    };
    // Keep play() in the tap event even when iOS has deferred the metadata request.
    el.play().then(()=>{
      if(id!==session.current)return;
      if(el.playbackRate!==prefs.rate)el.playbackRate=prefs.rate;
      tick();
    }).catch(()=>{if(id===session.current)failure();});
  }
  function toggle(){
    if(status!=="playing"){play();return;}
    session.current++;
    window.cancelAnimationFrame(frame.current);
    audio.current?.pause();setStatus("paused");
  }
  return {audio,file,source,onMetadata,failure,available:Boolean(source&&times&&failed!==file&&enabled),
    line,status,stop,toggle,play,change,prefs};
}

