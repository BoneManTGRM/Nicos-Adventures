import {Recording,trackFor} from "./Recording";
import {memo, useEffect, useRef, useState} from "react";
import {stepsFor} from "../school/course";
import {AirColumn} from "./AirColumn";
import {CloudSky} from "./CloudSky";
import {clouds, layers} from "./skyGuide";
import {Listen, useReader} from "./WordTools";
import {StormLab} from "./StormLab";
import "./clouds.css";

type Language = {es:boolean};
const tabs = [
  ["clouds","Clouds","Nubes"],
  ["lift","Make a cloud","Crea una nube"],
  ["air","Atmosphere","Atmósfera"],
  ["storm","Storm Lab","Tormentas"],
  ["guess","Guess the cloud","Adivina la nube"],
] as const;
type Tab = typeof tabs[number][0];

function ReadAloud({es,lines,id}:Language & {lines:string[];id?:string}) {
  const reader = useReader(es);
  const text = lines.join(" ");
  useEffect(()=>reader.stop,[text,reader.stop]);
  if(id&&trackFor(id,es))return <Recording id={id} es={es}/>;
  return reader.canSpeak ? <Listen es={es} reader={reader} lines={lines}/> : null;
}

const Preview = memo(CloudSky);

function Guide({es,lesson}:{es:boolean;lesson:number}) {
  const lang=+es;
  const [index,select]=useState(lesson===3?1:lesson===4?7:lesson===5?8:0);
  const sky=useRef<HTMLDivElement>(null);
  const cloud=clouds[index];
  const [zoom,setZoom]=useState(false),[compare,setCompare]=useState(false),[split,setSplit]=useState(50);
  const [other,setOther]=useState(11);
  const reference=other===11?"sunset":other===10?"clear":clouds[other].id;
  const extras=es?["Despejado","Atardecer"]:["Clear sky","Sunset"];
  function pick(i:number) {
    select(i);
    const node=sky.current;
    if(node && node.getBoundingClientRect().top<0) node.scrollIntoView({block:"start"});
  }
  return <div className="sky-layout">
    <div className="sky-window" ref={sky}>
      <div className="sky-pair">
        <CloudSky kind={cloud.id} zoom={zoom}/>
        {compare&&<div style={{width:split+"%"}}><CloudSky kind={reference} zoom={zoom}/></div>}
      </div>
      <div className="sky-actions">
        <button type="button" aria-pressed={zoom} onClick={()=>setZoom(!zoom)}>{es?"Acercar":"Zoom in"}</button>
        <button type="button" data-sky-compare aria-pressed={compare} onClick={()=>setCompare(!compare)}>{es?"Comparar":"Compare"}</button>
      </div>
      {compare&&<div className="sky-split">
        <label>{es?"Izquierda":"Left"} <select value={other} onChange={e=>setOther(+e.target.value)}>
          {[...clouds.map(c=>c.name[lang]),...extras].map((name,i)=><option key={i} value={i}>{name}</option>)}
        </select></label>
        <input type="range" min="5" max="95" value={split} aria-label={es?"Dividir la vista":"Split view"} onChange={e=>setSplit(+e.target.value)}/>
        {es?"Derecha":"Right"} · {cloud.name[lang]}
      </div>}
      <div className="sky-browse">
        <button type="button" aria-label={es?"Nube anterior":"Previous cloud"} onClick={()=>select((index+clouds.length-1)%clouds.length)}>‹</button>
        <h3 aria-live="polite">{cloud.name[lang]}<small>{cloud.height[lang]} · {index+1} / {clouds.length}</small></h3>
        <button type="button" aria-label={es?"Nube siguiente":"Next cloud"} onClick={()=>select((index+1)%clouds.length)}>›</button>
      </div>
      <div className="sky-notes">
        <p><strong>{cloud.clue[lang]}</strong></p>
        <p>{cloud.story[lang]}</p>
        <ReadAloud es={es} id={cloud.id} lines={[cloud.name[lang]+".",cloud.clue[lang],cloud.story[lang]]}/>
      </div>
    </div>
    <div className="sky-collection">
      <h3>{es?"Guía de nubes":"Cloud guide"}</h3>
      <p>{[3,4,5].includes(lesson) ? stepsFor({lab:"clouds",lesson},es)[1] : es?
        "Las nubes están hechas de gotitas de agua, cristales de hielo o ambos. Elige una nube para verla de cerca.":
        "Clouds are made of tiny water drops, ice crystals or both. Pick a cloud to see it up close."}</p>
      <div className="sky-grid" role="group" aria-label={es?"Tipos de nubes":"Cloud types"}>
        {clouds.map((c,i)=><button key={c.id} type="button" aria-pressed={i===index} onClick={()=>pick(i)}>
          <Preview kind={c.id} mini/>{c.name[lang]}
        </button>)}
      </div>
    </div>
  </div>;
}

const stages = [
  {name:["Water vapor","Vapor de agua"],
    text:["Water evaporates from the lake. It becomes an invisible gas called water vapor. The dark dots in our magnifying glass are specks of dust.",
      "El agua del lago se evapora. Se vuelve un gas invisible llamado vapor de agua. Los puntos oscuros en nuestra lupa son partículas de polvo."]},
  {name:["Rising and cooling","Sube y se enfría"],
    text:["Higher up, less air presses down. Our pocket of air expands and cools. Will any drops appear if you lift it again?",
      "Más arriba, el aire de alrededor presiona menos. Nuestra porción de aire se expande y se enfría. ¿Aparecerán gotitas si la subes otra vez?"]},
  {name:["A cloud forms!","¡Se forma una nube!"],
    text:["It’s cool enough for water vapor to turn into drops on the dust. This is condensation. Many drops together make a cloud we can see.",
      "Hace suficiente frío para que el vapor se convierta en gotitas sobre el polvo. Esto se llama condensación. Muchas gotitas juntas forman una nube que podemos ver."]},
  {name:["Still clear!","¡Sigue despejado!"],
    text:["This air has less water vapor. It cooled just as much, but it would have to cool more for drops to form. Switch to moist air at the same height.",
      "Este aire tiene menos vapor de agua. Se enfrió igual, pero tendría que enfriarse más para formar gotitas. Cambia a aire húmedo a la misma altura."]},
] as const;
function MakeCloud({es}:Language) {
  const [stage,setStage]=useState(0),[dry,setDry]=useState(false);
  const lang=+es, item=stages[dry && stage===2?3:stage];
  return <div className="sky-layout">
    <div>
      <div className="sky-window">
        <CloudSky kind={stage===2&&!dry?"cumulus":"clear"} lift={{stage,dry}}/>
        <div className="sky-steps" role="group" aria-label={es?"Altura del aire":"Height of the air"}>
          {[0,1,2].map(i=><button key={i} type="button" aria-pressed={stage===i} onClick={()=>setStage(i)}>{i+1}</button>)}
          <button type="button" className="sky-primary" onClick={()=>setStage((stage+1)%3)}>
            {stage===2?(es?"Reiniciar ↺":"Start again ↺"):(es?"Subir el aire ↑":"Lift the air ↑")}
          </button>
        </div>
      </div>
      <div className="sky-moisture" role="group" aria-label={es?"Humedad":"Moisture"}>
        <button type="button" aria-pressed={!dry} onClick={()=>setDry(false)}>{es?"Aire húmedo":"Moist air"}</button>
        <button type="button" aria-pressed={dry} onClick={()=>setDry(true)}>{es?"Aire más seco":"Drier air"}</button>
      </div>
    </div>
    <div className="sky-story">
      <div aria-live="polite" aria-atomic="true">
        <small>{es?"Paso":"Step"} {stage+1} / 3</small>
        <h3>{item.name[lang]}</h3>
        <p>{item.text[lang]}</p>
      </div>
      <ReadAloud es={es} id={'stage'+stages.indexOf(item)} lines={[item.name[lang],item.text[lang]]}/>
      <p className="sky-tip">{es?"Prueba los dos tipos de aire en el paso 3. ¿En cuál se ven gotitas azules en la lupa?":
        "Try both kinds of air at step 3. Which one makes blue drops appear in the magnifying glass?"}</p>
    </div>
  </div>;
}

function Atmosphere({es,lesson}:Language & {lesson:number}){
  const [selected,choose]=useState(lesson===7?2:0);
  const lang=+es, layer=layers[selected];
  const intro=es?"La atmósfera es la mezcla de gases que rodea la Tierra. A mayor altura hay menos aire en cada respiro.":
    "The atmosphere is the mix of gases around Earth. The higher you go, the less air you get in each breath.";
  return <>
    <p className="sky-intro">{intro}</p>
    <div className="sky-layout">
      <div>
        <div className="sky-column" role="group" aria-label={es?"Capas de la atmósfera":"Atmospheric layers"}>
          <AirColumn selected={selected}/>
          {layers.map((l,i)=><button type="button" key={l.km} aria-pressed={i===selected} onClick={()=>choose(i)} style={{bottom:i*20+"%"}}>
            <span>{l.name[lang]}<small>{l.km} km</small></span>
          </button>)}
        </div>
        <p className="sky-scale">{es?"Alturas aproximadas sobre el nivel del mar. Dibujo sin escala.":"Approximate heights above sea level. Drawing not to scale."}</p>
      </div>
      <div className="sky-story">
        <div aria-live="polite" aria-atomic="true">
          <small>{layer.name[lang]} · {selected+1} / 5</small>
          <h3>{layer.headline[lang]}</h3>
          <p>{layer.fact[lang]}</p>
        </div>
        <ReadAloud es={es} id={'layer'+selected} lines={[intro,layer.name[lang]+".",layer.fact[lang]]}/>
        <div className="sky-air">
          <h4>{es?"¿Qué hay en el aire seco?":"What’s in dry air?"}</h4>
          <div aria-hidden="true" className="sky-gases">{Array.from({length:100},(_,i)=><i key={i} data-gas={(i*37)%100<78?0:(i*37)%100<99?1:2}/>)}</div>
          <div>
            {[["78% nitrogen","78% nitrógeno"],["21% oxygen","21% oxígeno"],["1% other gases","1% otros gases"]].map((name,i)=>
              <span key={i}><i data-gas={i}/>{name[lang]}</span>)}
          </div>
          <p>{es?"Cada punto vale cerca del 1%. Entre los demás gases están el argón y el dióxido de carbono.":
            "Each dot stands for about 1%. Other gases include argon and carbon dioxide."}</p>
        </div>
      </div>
    </div>
  </>;
}

function shuffled<T>(values:readonly T[]) {
  const items=[...values];
  for(let i=items.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [items[i],items[j]]=[items[j],items[i]];
  }
  return items;
}
function skyRound(count=3){
  return shuffled(clouds).map(target=>({
    target, choices:shuffled([target,...shuffled(clouds.filter(c=>c!==target)).slice(0,count-1)])
  }));
}

function Guess({es}:Language) {
  const lang=+es;
  const view=useRef<HTMLDivElement>(null);
  const [deck,setDeck]=useState(()=>skyRound()),[round,setRound]=useState(0),[answer,pick]=useState<number|null>(null);
  const {target,choices}=deck[round];
  const hard=choices.length===5;
  const [points,score]=useState(0),[streak,combo]=useState(0),[hinted,reveal]=useState(false);
  function restart(expert:boolean){
    setDeck(skyRound(expert?5:3));setRound(0);pick(null);score(0);combo(0);reveal(false);
  }
  function chooseCloud(i:number){
    if(correct)return;
    if(choices[i]===target){
      const clean=answer===null&&!hinted;
      score(p=>p+(clean?(hard?150:100)+Math.min(5,streak)*20:40));
      combo(clean?streak+1:0);
    }else combo(0);
    pick(i);
  }
  const correct=answer!==null && choices[answer]===target, last=round===deck.length-1;
  const question=es?"¿Qué nube ves?":"Which cloud do you see?";
  const hint=answer===null?target.clue[lang]:correct?target.story[lang]:(es?"Prueba otra vez. ":"Try again. ")+target.clue[lang];
  function next(){
    if(last)restart(hard);
    reveal(false);
    setRound(last?0:round+1);
    pick(null);
    if(view.current && view.current.getBoundingClientRect().top<60) view.current.scrollIntoView({block:"start"});
  }
  return <div className="sky-layout sky-guess">
    <div className="sky-window" ref={view}>
      <CloudSky kind={target.id}/>
      <div className="sky-notes" aria-live="polite">
        <strong>{correct?("✓ "+target.name[lang]):target.height[lang]}</strong>
        {hard&&!hinted&&answer===null?<button type="button" onClick={()=>reveal(true)}>{es?"Ver pista":"Show hint"}</button>:<>
          <p>{hint}</p><ReadAloud es={es} id={correct?target.id:undefined} lines={[hint]}/>
        </>}
      </div>
    </div>
    <div className="sky-story">
      <div className="sky-actions">{[false,true].map(v=><button key={+v} type="button" aria-pressed={v===hard} onClick={()=>{if(v!==hard)restart(v)}}>
        {v?(es?"Experto · 5":"Expert · 5"):(es?"Guía · 3":"Guided · 3")}</button>)}</div>
      <div aria-live="polite">{points} {es?"puntos":"points"} · {es?"Racha":"Streak"} × {streak}</div>
      <small>{es?"Nube":"Cloud"} {round+1} / {deck.length}</small>
      <h3>{correct?(last?(es?"¡Encontraste las diez!":"You found all ten!"):(es?"¡Muy bien!":"You got it!")):question}</h3>
      <div className="sky-choices" role="group" aria-label={question}>
        {choices.map((choice,i)=><button type="button" key={choice.id} aria-pressed={answer===i}
          data-miss={answer===i&&!correct} disabled={correct} onClick={()=>chooseCloud(i)}>
          {answer===i?(correct?"✓ ":"× "):""}{choice.name[lang]}
        </button>)}
        {correct&&<button type="button" className="sky-primary" onClick={next}>{last?(es?"Jugar de nuevo":"Play again"):(es?"Siguiente nube →":"Next cloud →")}</button>}
      </div>
    </div>
  </div>;
}

export default function Clouds({es,lesson=1}:Language & {lesson?:number}) {
  const [startFog]=useState(()=>lesson===1&&new URLSearchParams(window.location.search).get("storm")==="fog");
  const [tab,setTab]=useState<Tab>(startFog?"storm":lesson===2?"lift":lesson>=6?"air":"clouds");
  return <section className="nl-clouds" aria-label={es?"Nubes y atmósfera":"Clouds and atmosphere"}>
    <div className="sky-nav" role="group" aria-label={es?"Explora el cielo":"Explore the sky"}>
      {tabs.map(([key,en,mx])=><button key={key} type="button" aria-pressed={tab===key} onClick={()=>setTab(key)}>{es?mx:en}</button>)}
    </div>
    {tab==="clouds"&&<Guide es={es} lesson={lesson}/>}
    {tab==="lift"&&<MakeCloud es={es}/>}
    {tab==="air"&&<Atmosphere es={es} lesson={lesson}/>}
    {tab==="storm"&&<StormLab es={es} startFog={startFog}/>}
    {tab==="guess"&&<Guess es={es}/>}
  </section>;
}

