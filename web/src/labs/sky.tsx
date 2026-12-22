import {useEffect,useRef} from "react";
import type {T} from "./academyBank";

export const pilots=["🦊","🐼","🐸","🐱"];
export const friends=["🐣","🐧","🐙","🐬","🦄","🐉","🐝","🦋","🐢","🦕","🦖","🦁"];
const worlds=[
 ["Aurora Reef","Arrecife Aurora"],["Candy Comet","Cometa de Dulce"],["Dragon Dunes","Dunas del Dragón"],["Ice Giants","Gigantes de Hielo"]
];

export function useChimes(muted:boolean){
 const audio=useRef<AudioContext|null>(null);
 useEffect(()=>()=>{void audio.current?.close().catch(()=>{});audio.current=null},[]);
 return (notes:number[])=>{
  if(muted)return;
  try{
   const ctx=audio.current??(audio.current=new AudioContext());
   if(ctx.state==="suspended")void ctx.resume().catch(()=>{});
   notes.forEach((hz,i)=>{
    const osc=ctx.createOscillator(),amp=ctx.createGain(),start=ctx.currentTime+i*.085;
    osc.frequency.setValueAtTime(hz,start);
    osc.frequency.exponentialRampToValueAtTime(hz*1.013,start+.1);
    amp.gain.setValueAtTime(.0001,start);amp.gain.exponentialRampToValueAtTime(.048,start+.012);
    amp.gain.exponentialRampToValueAtTime(.0001,start+.25);
    osc.connect(amp);amp.connect(ctx.destination);osc.start(start);osc.stop(start+.27);
   });
  }catch{/* Visual feedback remains available. */}
 };
}

export function Sky({t,pilot,id,progress=0,won=false}:{t:T;pilot:number;id:number;progress?:number;won?:boolean}){
 const zone=id%4;
 return <div className="sky" data-zone={zone} data-won={won}>
 <div className="sky-stars"/><div className="sky-orb"/><div className="sky-trail"/>
 <span className="sky-name">{t(worlds[zone][0],worlds[zone][1])}</span>
 <div aria-hidden="true" className="sky-rocket" style={{left:(4+progress*9)+"%"}}>
 <svg viewBox="0 0 156 94" role="presentation">
 <path className="sky-fire" d="M58 36Q23 29 1 53L24 51L12 62Q34 65 58 57Z" fill="#ff7136"/>
 <path d="M58 42L17 50L57 54Z" fill="#fff38a"/>
 <g stroke="#142554" strokeWidth="3" strokeLinejoin="round">
 <path d="M59 33L40 8Q68 1 94 29L96 65Q68 89 40 86L58 62" fill="#ff5766"/>
 <path d="M65 26H46L44 67H65" fill="#74cbee"/>
 <path d="M57 23Q122 9 152 47Q118 84 57 71Z" fill="#effaff"/>
 <path d="M58 61Q114 70 146 49Q119 82 58 71" fill="#8dd4fb" stroke="none"/>
 <path d="M124 25Q144 33 152 47Q142 60 124 67Q132 46 124 25Z" fill="#f94f61"/>
 <circle cx="91" cy="45" r="26" fill="#64e4ff"/><circle cx="91" cy="45" r="21" fill="#214275"/>
 </g><text x="91" y="56" textAnchor="middle" fontSize="30">{pilots[pilot]}</text>
 </svg></div>
 <span className="sky-friend" aria-hidden="true">{friends[id]}</span>
 {won&&<div className="sky-pop" aria-hidden="true">{Array.from({length:12},(_,i)=><i key={i} style={{transform:"rotate("+i*30+"deg)"}}>✦</i>)}</div>}
 </div>
}
