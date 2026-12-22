import {Radio,type Calls} from "./Radio";
import studio from "../assets/atlas/nl-nico-english.webp";
import {useState} from "react";
import {mix,type T} from "./academyBank";
import stars from "../assets/atlas/nl-nico-stars.webp";
import moon from "../assets/atlas/nl-nico-moon.webp";
import plants from "../assets/atlas/nl-nico-plants.webp";
import sound from "../assets/atlas/nl-nico-sound.webp";
import planet from "../assets/atlas/nl-nico-planet.webp";
import dragon from "../assets/atlas/nl-nico-creature.webp";

const places=[
 ["🌙","Moon Bay","Bahía Lunar",moon,"Light the landing pad.","Enciende la pista."],
 ["🌱","Sprout","Brote",plants,"Wake the sleeping seeds.","Despierta las semillas."],
 ["🎵","Echo","Eco",sound,"Send the secret song.","Envía la canción secreta."],
 ["🐉","Dragon Peak","Pico Dragón",dragon,"Call the baby dragon.","Llama al dragoncito."],
 ["🪐","The Rings","Los Anillos",planet,"Open the ice tunnel.","Abre el túnel de hielo."],
 ["🌟","Star Port","Puerto Estelar",stars,"Guide Nico home.","Guía a Nico a casa."]
];
const prompts=[
 ["What can you see on the moon?","¿Qué ves en la luna?"],
 ["What does a little plant need?","¿Qué necesita una plantita?"],
 ["What sound does your favourite animal make?","¿Qué sonido hace tu animal favorito?"],
 ["Where would you fly on a dragon?","¿Adónde volarías en un dragón?"],
 ["What would you take on a trip to space?","¿Qué llevarías en un viaje al espacio?"],
 ["Tell someone about your favourite planet.","Cuéntale a alguien sobre tu planeta favorito."]
];
const keys=[
 ["⭐","star","estrella"],["🌙","moon","luna"],["☀️","sun","sol"],
 ["🐟","fish","pez"],["🦀","crab","cangrejo"],["🐢","turtle","tortuga"],
 ["🍎","apple","manzana"],["🍐","pear","pera"],["🍌","banana","plátano"],
 ["⚽","ball","pelota"],["👟","shoe","tenis"],["🧢","cap","gorra"],
 ["🎸","guitar","guitarra"],["🥁","drum","tambor"],["🎺","trumpet","trompeta"],
 ["🚗","car","coche"],["🚀","rocket","cohete"],["🚲","bike","bicicleta"]
];

export function SafariGate({t,go,caption,count}:{t:T;go:()=>void;caption:string;count:number}){
 return <button className="ns-launch" onClick={go}>
 <img src={stars} alt=""/><span>{t("Star Safari","Safari estelar")} <b>→</b>
 <small>{t("4 games + codes + radio","4 juegos + códigos + radio")}</small>
 <small>{caption} · 🪐 {count}/6</small></span></button>
}
export function Orbit({t,found,calls,save,level}:{t:T;found:number[];calls:Calls;save:(v:Calls)=>void;level:number}){
 const [radio,tune]=useState(-1);
 const station=(id:number)=><button className="nr-open" onClick={()=>tune(id)}>📡 {id===0?t("Nico Radio","Radio Nico"):t("Talk to Nico","Habla con Nico")} · {[0,1].filter(i=>calls[id*2+i]?.at===3).length}/2 →</button>;
 const [selected,pick]=useState(-1);
 if(radio>=0)return <Radio place={radio} t={t} calls={calls} save={save} level={level} art={radio===0?studio:places[radio-1][3]} close={()=>tune(-1)}/>;
 return <div className="ns-orbit"><strong>{t("My planets","Mis planetas")} · {found.length}/6</strong>
 <div>{places.map(([icon,en,mx],i)=><button type="button" key={en} data-found={found.includes(i)} aria-pressed={selected===i} aria-label={t(en,mx)} onClick={()=>pick(selected===i?-1:i)}>{icon}</button>)}</div>
 {selected>=0&&(found.includes(selected)?<><div className="ns-post"><img alt="Nico" src={places[selected][3]}/><b>{t(places[selected][1],places[selected][2])}</b></div>
 <div className="ns-say"><strong>🎤 {t("Say it in English","Dilo en inglés")}</strong><div lang="en">{prompts[selected][0]}</div>
 {t("","es")&&<small>{prompts[selected][1]}</small>}</div>{station(selected+1)}</>:<div>{t(places[selected][1],places[selected][2])} · {t("Crack its code to unlock the postcard.","Resuelve su código para desbloquear la postal.")}</div>)}
 {station(0)}
 </div>
}

export function puzzle(stage:number,level:number,again:boolean){
 const zone=stage%6,cycle=Math.floor(stage/6);
 const options=mix([0,1,2],stage+12).map(k=>zone*3+k);
 const rot=(Number(again)+cycle)%3;
 const [a,b,c]=[...options.slice(rot),...options.slice(0,rot)];
 const [x,y,z]=[a,b,c].map(i=>keys[i][1]);
 const tasks:[string,number[]][]=[
 ["Tap the "+x+", then the "+y+".",[a,b]],
 ["First the "+z+", then the "+x+".",[c,a]],
 ["Tap the "+y+" twice, then the "+z+".",[b,b,c]],
 ["Start with the "+x+". Tap the "+z+" before the "+y+".",[a,c,b]],
 ["Tap the "+y+" after the "+z+". Finish with the "+x+".",[c,b,a]],
 ["Put the "+x+" between two taps on the "+y+".",[b,a,b]],
 ["Skip the "+x+". Tap the "+z+" before the "+y+", then repeat the first tap.",[c,b,c]],
 ["Only after tapping the "+y+" twice should you touch the "+x+". End with the "+z+".",[b,b,a,c]],
 ["Start and finish with the "+z+". In between, tap the "+x+" immediately after the "+y+".",[c,b,a,c]],
 ["Reverse this sequence. The "+x+", the "+z+", the "+z+", the "+y+".",[b,c,c,a]]
 ];
 const [line,code]=tasks[Math.min(9,level+Math.floor(zone/2)+cycle%2)];
 return {zone,line,code,options,answer:code.map(i=>keys[i][1]).join(" → ")};
}

export function CodeGate({t,task,done,miss,win,ping}:{t:T;task:ReturnType<typeof puzzle>;done:boolean;miss:(s:string)=>void;win:(x:number)=>void;ping:(p:number)=>void}){
 const [at,step]=useState(0),[help,show]=useState(false);
 const [icon,en,mx,art,mission,mision]=places[task.zone];
 return <>
 <div className="ns-scene" data-landed={done}><img alt="Nico" src={art}/><div>{icon} {t(en,mx)}<small>{done?t("Planet secured!","¡Planeta conquistado!"):t(mission,mision)}</small></div><b aria-hidden="true">🚀</b></div>
 <h4 lang="en">{task.line}</h4>
 <div className="ns-code">{task.code.map((id,i)=><b key={i}>{i<at?keys[id][0]:i+1}</b>)}</div>
 <div className="ns-panel">{task.options.map(id=><button key={id} disabled={done} aria-label={keys[id][1]} lang="en" data-tip={help&&id===task.code[at]} onClick={()=>{
 if(id!==task.code[at]){const k=keys[task.code[at]];show(true);miss(k[1]+" · "+k[2]);return}
 show(false);step(at+1);if(at+1===task.code.length)win(1);else ping(460+at*90)
 }}>{keys[id][0]}</button>)}</div>
 {help&&<small>{t("Tap the gold button.","Toca el botón dorado.")}</small>}
 </>
}
