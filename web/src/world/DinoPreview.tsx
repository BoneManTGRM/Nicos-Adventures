import {useLayoutEffect, useRef, useState} from "react";
import {hatchlings} from "./dinosaurDash";
import "./dino-preview.css";

const hints=[
  ["Look for a big head and tiny arms.", "Busca una cabeza grande y brazos cortitos."],
  ["Count three horns on its face.", "Cuenta tres cuernos en su cara."],
  ["Find the tall plates on its back.", "Busca las placas altas en el lomo."],
  ["Who has the longest neck?", "¿Quién tiene el cuello más largo?"],
  ["Look for a round lump at the tip of its tail.", "Busca una bola en la punta de su cola."],
  ["Look for feathers on its head and arms.", "Busca plumas en la cabeza y los brazos."],
];

function Baby({index, shadow=false}:{index:number;shadow?:boolean}) {
  return <span className={"dv-baby"+(shadow?" dv-shadow":"")} aria-hidden="true"
    style={{backgroundPosition:(index%3*50)+"% "+Math.floor(index/3)*100+"%"}}/>;
}

// A no-stakes game outside the gate. Nothing here marks the valley as visited,
// awards mission stars or changes the player's Star Bridge checkpoint.
export default function DinoPreview({es,close,go,action}:{
  es:boolean;close:()=>void;go:()=>void;action:string;
}) {
  const box=useRef<HTMLDialogElement>(null);
  const [round,setRound]=useState(0);
  const [pick,setPick]=useState<number>();
  const [deck,setDeck]=useState(()=>hatchlings.map((_,i)=>i));
  const target=deck[round], baby=hatchlings[target];
  const solved=pick===target;
  const t=(a:string,b:string)=>es?b:a;
  const choices=[deck[(round+2)%6],deck[(round+5)%6]];
  choices.splice((round*2+1)%3,0,target);
  useLayoutEffect(()=>{
    const element=box.current!;
    element.showModal();
    return ()=>element.close();
  },[]);
  useLayoutEffect(()=>{
    box.current?.querySelector<HTMLButtonElement>(solved?"[data-shadow-next]":"[data-shadow-choice]")?.focus({preventScroll:true});
  },[round,solved]);
  function next(){
    if(round===deck.length-1){
      const shuffle=[...deck];
      for(let i=shuffle.length-1;i>0;i--){
        const j=Math.floor(Math.random()*(i+1));
        [shuffle[i],shuffle[j]]=[shuffle[j],shuffle[i]];
      }
      setDeck(shuffle);
    }
    setRound((round+1)%deck.length);
    setPick(undefined);
  }
  return <dialog className="dv-preview" aria-labelledby="dv-title" ref={box}
    onCancel={close} onClick={e=>{if(e.target===box.current)close();}}>
    <div>
      <div className="dv-view">
        <button type="button" data-close-preview onClick={close} aria-label={t("Close","Cerrar")}>×</button>
        <span className="dv-count">{round+1} / 6</span>
        <Baby key={target} index={target} shadow={!solved}/>
      </div>
      <div className="dv-game">
        <h2 id="dv-title" aria-live="polite">{solved?"★ "+baby.name:t("Whose shadow is it?","¿De quién es la sombra?")}</h2>
        <div className="dv-trio">
          {choices.map(i=><button type="button" data-shadow-choice={i} aria-label={hatchlings[i].name}
            key={i} disabled={solved} aria-pressed={pick===i}
            data-result={pick!==i?"":solved?"yes":"no"} onClick={()=>setPick(i)}>
            <Baby index={i}/>
          </button>)}
        </div>
        {solved?<button className="dv-more" type="button" data-shadow-next onClick={next}>
          {round===5?t("All six! Play again","¡Los seis! Jugar de nuevo"):t("Next shadow","Otra sombra")} →</button>:
          <p role="status">{pick===undefined?t("Tap the matching baby.","Toca a la cría que coincide."):hints[target][+es]}</p>}
      </div>
      <div className="dv-unlock">
        <strong>{t("Dinosaur Valley","Valle de dinosaurios")}</strong>
        <p>{t("Fix the Star Bridge to race through the jungle and hatch six babies.","Repara el Puente Estelar para correr por la selva y ayudar a nacer a seis crías.")}</p>
        <button type="button" data-valley-mission onClick={go}>{action} →</button>
      </div>
    </div>
  </dialog>;
}
