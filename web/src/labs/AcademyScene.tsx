import {useState} from "react";
import {Hear} from "./AcademyAudio";
import {mix,type T} from "./academyBank";
const animals=[["🐒","monkey"],["🦜","parrot"],["🐸","frog"],["🐢","turtle"],["🐘","elephant"],["🐅","tiger"],["🦓","zebra"],["🦒","giraffe"],["🐊","crocodile"]];
const gear=[["🎒","bag"],["🍎","apple"],["⚽","ball"],["🧢","cap"],["🎸","guitar"],["🍌","banana"],["🧸","teddy bear"],["🪁","kite"],["🥁","drum"]];
export default function Scene({t,unit,band,finish}:{t:T;unit:number;band:number;finish:(score:number)=>void}){
 const [n,next]=useState(0),[score,win]=useState(0),[help,hint]=useState(false),[wrong,miss]=useState(-1),[placed,put]=useState<number[]>([]);
 const seed=unit*17+band*41,order=mix(animals,seed),targets=mix([0,1,2,3,4,5,6,7,8],seed+5),items=mix(gear,seed+11),id=targets[n],object=items[n],animal=order[id],other=order[targets[n+1]];
 const near=id%3===0?id+1:id-1,place=id%3===0?"left":"right";
 const lines=band===0?["Find the "+animal[1]+". Give it the "+object[1]+"."]:band===1?["Is the "+object[1]+" for the "+other[1]+"?","No, give it to the "+animal[1]+". It is next to the "+order[near][1]+"."]:["The "+other[1]+" wants the "+object[1]+", doesn't it?","No. Give it to the animal immediately to the "+place+" of the "+order[near][1]+"."];
 return <article className="ac-scene">
 <h4>{t("Nico’s jungle delivery","Entrega en la selva")} · {n+1}/5</h4>
 <small>{t("Listen. Tap the animal that needs this item.","Escucha. Toca al animal que necesita este objeto.")}</small>
 <div className="ac-parcel">{object[0]}</div>
 <Hear key={n} t={t} lines={lines} help={()=>hint(true)}/>
 <div className="ac-jungle">{order.map(([icon,name],j)=>{
  const done=placed.indexOf(j);
  return <button key={name} aria-label={name} disabled={done!==-1} onClick={()=>{
   if(id!==j){miss(j);hint(true);return}
   const value=score+Number(!help);
   if(n===4){finish(value);return}
   win(value);put([...placed,j]);next(n+1);miss(-1);hint(false)
  }}>{icon}{done!==-1&&<span>{items[done][0]}</span>}</button>
 })}</div>
 <small aria-live="polite">{wrong>=0?t("That’s the ","Es el animal llamado ")+order[wrong][1]+t(". Listen again.",". Escucha otra vez."):"⭐ "+score}</small>
 {band>0&&<details><summary>{t("Speak with a partner","Habla en pareja")}</summary><p>{t("Describe the animals without naming them. Ask your partner to find one. Swap roles and tell the story of the lost delivery.","Describe los animales sin nombrarlos. Pide a tu compañero que encuentre uno. Cambien de papel y cuenten la historia de la entrega perdida.")}</p></details>}
 </article>
}
