import {useEffect,useRef,useState} from "react";
import {acquireNarration} from "../nico/speechCoordinator";
import {tracks} from "./recordings";

export function trackFor(id:string,es:boolean){
  const key=id+"-"+Number(es);
  return Object.hasOwn(tracks,key)?key:null;
}

export function Recording({id,es,intro=false}:{id:string;es:boolean;intro?:boolean}){
  const exact=trackFor(id,es);
  const name=exact??(intro?trackFor(id.replace(/-\d+$/,"-1"),es):null);
  return name?<Player key={name+id} workshop={!exact} name={name} es={es} intro={intro}/>:null;
}

function Player({name,es,intro,workshop}:{workshop:boolean;name:string;es:boolean;intro:boolean}){
  const player=useRef<HTMLAudioElement>(null);
  const owner=useRef<(()=>void)|null>(null);
  const [failed,setFailed]=useState(false);
  const label=workshop?(es?"Introducción al taller":"Workshop introduction"):intro?(es?"Escucha la introducción":"Listen to the introduction"):(es?"Escucha la explicación":"Listen to the explanation");
  useEffect(()=>{
    const audio=player.current!;
    function hide(){if(document.hidden)audio.pause()}
    document.addEventListener("visibilitychange",hide);
    return ()=>{document.removeEventListener("visibilitychange",hide);audio.pause();owner.current?.()};
  },[]);
  return <div style={{display:"grid",padding:intro?"10px 14px":0,borderRadius:16,background:intro?"#edf7fc":undefined,color:intro?"#123451":undefined,boxSizing:"border-box",gap:5,minWidth:0,width:"100%",marginBlock:10,textAlign:"left",fontSize:"1rem",lineHeight:1.4}}>
    <strong>{label}</strong>
    <audio controls preload="none" ref={player} lang={es?"es-MX":"en-US"} aria-label={label}
      style={{width:"100%",minWidth:0,display:"block"}} src={"/narration/v2/"+name+".mp3"}
      onPlay={e=>{const audio=e.currentTarget;if(audio.paused)return;setFailed(false);owner.current?.();owner.current=acquireNarration(()=>audio.pause())}}
      onPause={e=>{if(e.currentTarget.paused)owner.current?.()}}
      onError={()=>setFailed(true)}/>
    {failed&&<span role="status">{es?"Audio no disponible.":"Audio unavailable."}</span>}
    {(intro||failed||name.startsWith("storm"))&&<details>
      <summary style={{cursor:"pointer"}}>{es?"Leer la narración":"Read transcript"}</summary>
      <p>{tracks[name]}</p>
    </details>}
  </div>;
}
