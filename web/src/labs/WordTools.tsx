import { useSpeechSetting } from "../app/AppStoreContext";
import { useNarration, type Narrator } from "../nico/Narration";
import "./words.css";

export function useReader(es:boolean) {
  const enabled = useSpeechSetting();
  return useNarration(es ? "es-MX" : "en", enabled);
}

export function Listen({es,reader,lines}:{es:boolean;reader:Narrator;lines:string[]}){
  const active=reader.status==="speaking"||reader.status==="paused";
  if(!reader.canSpeak) return <span className="nw-quiet">
    {es?"Lean en voz alta por turnos.":"Take turns reading aloud."}
  </span>;
  return <><button className="nw-play" type="button" onClick={()=>active ? reader.stop() :
    reader.speak(lines.map((text,page)=>({text,page})))}>
    <svg width="18" height="18" aria-hidden="true" viewBox="0 0 24 24">
      {active ? <rect fill="currentColor" x="3" y="3" width="18" height="18" rx="3"/>:<>
        <path d="M1 8h5l7-6v20l-7-6H1Z" fill="currentColor"/>
        <path d="M16 8q4 4 0 8m3-12q8 8 0 16" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" fill="none"/>
      </>}
    </svg>
    {active ? (es?"Detener":"Stop") : (es?"Escuchar":"Listen")}
  </button>{(reader.loading||reader.error)&&<small role="status">{reader.loading||reader.error}</small>}</>;
}
