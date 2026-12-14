import {useState} from "react";
import {labs,experiment,defaults,targets,type Lab,type Trial} from "./scienceModel";
import {ScienceArt} from "./ScienceArt";
import "./science.css";

const menu=[
  ["Power","Foco","M10 17h6m-5 3h4M14 2 5 13h6l-1 4 9-11h-6Z"],
  ["Magnets","Imanes","M4 4v9a8 8 0 0 0 16 0V4h-5v9a3 3 0 0 1-6 0V4H4Zm0 5h5m6 0h5"],
  ["Sky","Clima","M6 16a4 4 0 1 1 1-8 6 6 0 0 1 12 2 3 3 0 0 1-1 6H6Zm2 3-1 2m6-2-1 2m6-2-1 2"],
  ["Light","Luz","M3 19h18M4 5l8 11 8-11m-4 0h4v4M12 4V5m0 4v1"],
  ["Lever","Palanca","m2 17 20-9M3 12l-1-4 5-2 2 4-6 2Zm9 2-4 7h9Z"]
];
const heading=[
  ["Build a circuit","Arma un circuito"],["Test two magnets","Prueba dos imanes"],["Change the weather","Cambia el clima"],
  ["Aim a reflection","Refleja la luz"],["Balance the lever","Equilibra la palanca"]
];
type Records<T>=Partial<Record<Lab,T>>;
export default function Science({es}:{es:boolean}){
  const [lab,setLab]=useState<Lab>("circuit");
  const [work,setWork]=useState<Records<Trial>>({});
  const [saved,setSaved]=useState<Records<Trial>>({});
  const [released,setReleased]=useState(false);
  const [paused,setPaused]=useState(false);
  const t=(en:string,mx:string)=>es?mx:en;
  const s=work[lab]??defaults;
  const update=(patch:Partial<Trial>)=>{
    setReleased(false);
    setWork(prev=>({...prev,[lab]:{...(prev[lab]??defaults),...patch}}));
  };
  const trial=experiment(lab,s,es);
  const earlier=saved[lab];
  const logged=earlier&&experiment(lab,earlier,es);
  const options=(key:keyof Trial,label:string,values:(number|boolean)[],words?:string[])=>
    <div className="scx-group" role="group" aria-label={label}>
      <div className="scx-label">{label}</div>
      <div className="scx-options">
        {values.map((v,i)=><button key={String(v)} type="button" data-factor={key} data-choice={String(v)} aria-pressed={s[key]===v}
          onClick={()=>update({[key]:v})}>{words?.[i]??String(v)}</button>)}
      </div>
    </div>;
  const range=(key:"angle"|"degrees",label:string,min:number,max:number,step:number,unit:string)=>
    <label className="scx-group">
      <span className="scx-label">{label}<strong>{s[key]}{unit}</strong></span>
      <input type="range" min={min} max={max} step={step} value={s[key]} data-factor={key} aria-valuetext={s[key]+unit}
        onChange={e=>update({[key]:Number(e.currentTarget.value)})}/>
    </label>;
  return <div className="nl-science" data-paused={paused}>
    <div className="scx-menu" role="group" aria-label={t("Experiments","Experimentos")}>
      {labs.map((id,i)=><button key={id} type="button" data-experiment={id} aria-pressed={lab===id} onClick={()=>{setLab(id);setReleased(false);}}>
        <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
          <path d={menu[i][2]} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        {menu[i][+es]}
      </button>)}
    </div>
    <div className="scx-layout">
      <div className="scx-stage">
        <div className="scx-monitor">
          <ScienceArt {...{lab,s,released}}/>
          <div className="scx-strip" role="status">
            <span>{trial.setup}</span><strong>{trial.result}</strong>
          </div>
        </div>
        <p className="scx-question">{trial.question}</p>
      </div>
      <div className="scx-settings">
        <div className="scx-title"><h3>{heading[labs.indexOf(lab)][+es]}</h3>
          <button type="button" data-restore onClick={()=>update(defaults)}
            aria-label={t("Reset this experiment","Reiniciar experimento")}>
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 10a8 8 0 1 1 1 8M5 4v6h6" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.7"/></svg>
          </button>
        </div>
        {lab==="circuit"&&<>
          {options("closed",t("Switch","Interruptor"),[false,true],[t("Open","Abierto"),t("Closed","Cerrado")])}
          {options("cells",t("Cells in a row","Pilas en serie"),[1,2],["1 · 1.5 V","2 · 3 V"])}
        </>}
        {lab==="magnets"&&<>
          {options("flip",t("Poles that face each other","Polos frente a frente"),[false,true],["S ↔ N","S ↔ S"])}
          {options("gap",t("Starting gap","Distancia inicial"),[1,2,3],[t("Near","Cerca"),t("Middle","Medio"),t("Far","Lejos")])}
          <button type="button" className="scx-go" data-release aria-pressed={released} onClick={()=>setReleased(!released)}>
            {released?t("Return the cart","Regresar el carrito"):t("Let go of the cart","Soltar el carrito")}
          </button>
        </>}
        {lab==="weather"&&<>
          {range("degrees",t("Air temperature","Temperatura del aire"),-10,30,1," °C")}
          {options("wet",t("Sky","Cielo"),[false,true],[t("Clear","Despejado"),t("Wet cloud","Nube húmeda")])}
          {options("windy",t("Wind","Viento"),[false,true],[t("Calm","Sin viento"),t("Strong","Fuerte")])}
        </>}
        {lab==="mirror"&&<>
          {options("target",t("Move the star","Mueve la estrella"),targets,targets.map(v=>v+"°"))}
          {range("angle",t("Incoming angle","Ángulo de entrada"),10,70,5,"°")}
        </>}
        {lab==="lever"&&<>
          <div className="scx-stack" data-weight="red">
            {options("red",t("Red blocks","Bloques rojos"),[1,2,3])}
            {options("left",t("Spaces from center","Espacios al centro"),[1,2,3,4])}
          </div>
          <div className="scx-stack" data-weight="blue">
            {options("blue",t("Blue blocks","Bloques azules"),[1,2,3])}
            {options("right",t("Spaces from center","Espacios al centro"),[1,2,3,4])}
          </div>
        </>}
        <p>{trial.why}</p>
        {logged&&<div className="scx-record">
          <b>{t("Saved","Guardado")}</b><span>{logged.setup} · {logged.result}</span>
          <b>{t("Now","Ahora")}</b><span>{trial.setup} · {trial.result}</span>
        </div>}
        <div className="scx-options">
          <button type="button" className="scx-save" data-compare onClick={()=>setSaved(prev=>({...prev,[lab]:logged?undefined:s}))}>
            {logged?t("Clear comparison","Borrar comparación"):t("Keep to compare","Comparar después")}
          </button>
          {lab!=="lever"&&lab!=="magnets"&&
            <button type="button" data-motion aria-pressed={paused} onClick={()=>setPaused(!paused)}>
              {paused?t("Resume motion","Reanudar"):t("Pause motion","Pausar")}
            </button>}
        </div>
      </div>
    </div>
  </div>;
}
