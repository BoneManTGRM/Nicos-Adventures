import {useState} from "react";
import {species} from "./species";
import {missions} from "./missions";
import {art} from "./art";
import PowerFX from "./PowerFX";

type Props={es:boolean;completed:number[];reward:(id:number)=>void;inspect:(id:number)=>void};
export default function Quests({es,completed,reward,inspect}:Props){
 const l=+es,t=(en:string,mx:string)=>es?mx:en;
 const [id,move]=useState(()=>Math.max(0,missions.findIndex((_,i)=>!completed.includes(i))));
 const [answer,reply]=useState(-1);
 const mission=missions[id],won=answer===id;
 function next(){
   let n=(id+1)%missions.length;
   if(completed.length<missions.length)while(completed.includes(n))n=(n+1)%missions.length;
   move(n);reply(-1);
 }
 return <section className="nc-quest">
  <div className="nc-header">
   <b>{t("Quest","Misión")} {id+1} / {missions.length}</b>
   <span className="nc-gem">◆ {completed.length} / {missions.length}</span>
  </div>
  <div className="nc-track">{missions.map((m,i)=><i key={m.title[0]} data-earned={completed.includes(i)}/>)}</div>
  <h3>{mission.title[l]}</h3>
  <p>{mission.task[l]}</p>
  <div className="nc-team" role="group" aria-label={t("Choose a creature","Elige una criatura")}>
    {mission.choices.map(i=><button data-helper={i} data-picked={i===answer?won?"win":"retry":""} key={i} disabled={won||answer===i}
     onClick={()=>{reply(i);if(i===id)reward(id);}}>
      <span><img src={art[i]} alt=""/>{won&&i===id&&<PowerFX id={i} run={1}/>}</span>
      <b>{species[i].name}</b><small>{species[i].power[l]}</small>
    </button>)}
  </div>
  <div role="status">
   {answer===-1?<p className="nc-rule">{t("Pick a helper. Solve its quest to light up the gem on its card.","Elige quién puede ayudar. Resuelve la misión para encender la gema de su carta.")}</p>:
    won?<div className="nc-result">
      <b>◆ {completed.length===missions.length?t("All 12 gems shine!","¡Las 12 gemas brillan!"):t("Power gem earned!","¡Ganaste una gema!")}</b>
      <p>{mission.win[l]}</p>
      <button className="nc-main-btn" data-next-quest onClick={next}>{completed.length===missions.length?t("Play again","Jugar otra vez"):t("Next quest","Otra misión")} →</button>
      <button className="nc-link" data-see-helper onClick={()=>inspect(id)}>{t("View card","Ver carta")} · {species[id].name}</button>
    </div>:<div className="nc-tip"><b>{t("Try another power.","Prueba otro poder.")}</b><p>{species[answer].fact[l]}</p></div>}
  </div>
  {!won&&<button className="nc-skip" onClick={()=>{move((id+1)%missions.length);reply(-1);}}>{t("Skip","Saltar")} →</button>}
 </section>;
}
