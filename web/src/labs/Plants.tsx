import { useState } from "react";
import "./nature.css";
import garden from "./garden-bed.webp";
import specimens from "./bean-parts.webp";
import "./plants.css";

// A simplified observation sequence for common beans. Conditions affect whether
// the model advances, not the speed or yield of an actual crop.
// https://extension.msstate.edu/lawn-and-garden/vegetable-gardens/beans
const parts = [
  { x:51, y:85, name:["Roots","Raíces"], about:["Roots hold the plant in place. They absorb water and minerals from the soil.",
    "Las raíces sujetan la planta. Absorben agua y minerales del suelo."] },
  { x:49, y:55, name:["Stem","Tallo"], about:["The stem holds up the leaves. It carries water from the roots and moves sugars around the plant.",
    "El tallo sostiene las hojas. Lleva agua desde las raíces y reparte azúcares por la planta."] },
  { x:23, y:30, name:["Leaves","Hojas"], about:["Leaves use light, water and carbon dioxide from the air to make sugars. This is photosynthesis.",
    "Las hojas usan luz, agua y dióxido de carbono del aire para hacer azúcares. Esto se llama fotosíntesis."] },
  { x:57, y:17, name:["Flowers","Flores"], about:["Inside a bean flower, pollen helps seeds form. Bean flowers can pollinate themselves.",
    "El polen ayuda a formar semillas en la flor del frijol. Sus flores pueden usar su propio polen."] },
  { x:79, y:54, name:["Pod","Vaina"], about:["The pod is the fruit. It protects the beans inside. Each bean is a seed that can grow into another plant.",
    "La vaina es el fruto. Protege los frijoles que lleva dentro. Cada frijol es una semilla que puede dar otra planta."] },
];

const stages = [
  ["Seed","Semilla","A bean holds a tiny plant and a store of food. Can it sprout in the dark?","Un frijol guarda una plantita y alimento. ¿Puede brotar en la oscuridad?"],
  ["First root","Primera raíz","A root comes out first. The seed uses the food stored inside it.","Primero sale una raíz. La semilla usa el alimento que tiene dentro."],
  ["Sprout","Brote","The shoot lifts the two seed halves above ground. Now the sprout needs light to keep growing.","El brote levanta las dos mitades de la semilla. Ahora necesita luz para seguir creciendo."],
  ["New leaves","Hojas nuevas","The plant uses sunlight to make its own food. What might appear next?","La planta usa la luz del sol para fabricar su alimento. ¿Qué aparecerá después?"],
  ["Flowers","Flores","Little flowers open. After pollination and fertilization, pods can grow.","Se abren las flores. Tras la polinización y la fecundación pueden crecer vainas."],
  ["New beans","Nuevos frijoles","New seeds grow inside the pods. Plant a bean to start the cycle again.","Dentro de las vainas crecen nuevas semillas. Siembra un frijol para repetir el ciclo."],
];

function Leaf({x,y,flip=false,angle=0,size=1}:{x:number;y:number;flip?:boolean;angle?:number;size?:number}) {
  return <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${flip?-size:size} ${size})`}>
    <use href="#bean-leaf" transform="scale(.255) translate(-612 -336)"/>
  </g>;
}

function BeanScene({stage,sun,soil}: {stage:number; sun:boolean; soil:string}) {
  const tall=stage>=4;
  return <svg viewBox="0 0 640 504" aria-hidden="true">
    <defs>
      <image id="bean-atlas" href={specimens} width="1254" height="1254"/>
      {(["leaf","bloom","pod","seed"] as const).map((part,i)=><g key={part}>
        <clipPath id={"crop-"+part}><rect x={(i%2)*627} y={i>1?627:0} width="627" height="627"/></clipPath>
        <g id={"bean-"+part} clipPath={`url(#crop-${part})`}><use href="#bean-atlas"/></g>
      </g>)}
      <linearGradient id="bean-stalk">
        <stop stopColor="#274717"/><stop offset=".34" stopColor="#90b733"/><stop offset="1" stopColor="#355417"/>
      </linearGradient>
      <linearGradient id="bean-wet" x2="0" y2="1"><stop stopColor="#9df4ff"/><stop offset="1" stopColor="#144276" stopOpacity=".4"/></linearGradient>
    </defs>
    <image href={garden} y="-1" width="640" height="535" preserveAspectRatio="none"/>
    {!sun&&<g>
      <rect width="640" height="504" fill="#071737" opacity=".85"/>
      <path fill="#fff5c5" d="M98 35A45 45 0 1 0 130 111Q61 112 98 35"/>
      {Array.from({length:32},(_,i)=><circle key={i} cx={23+i*273%605} cy={16+i*117%201} r={1+i%3*.6} fill="white"/>)}
    </g>}
    {soil==="wet"&&<>
      <path d="M0 326Q82 320 180 327T387 326T640 325V398H0Z" fill="url(#bean-wet)" opacity=".78"/>
      <path d="M0 326Q82 320 180 327T387 326T640 325" fill="none" stroke="#ddfcff" strokeWidth="3"/>
    </>}
    {soil==="dry"&&<g>
      <rect y="351" width="640" height="153" fill="#e1a154" opacity=".48"/>
      <path d="M100 355l17 33-43 15 11 46M521 350l19 22-39 24 12 20M117 388l34 5 13 33M501 396l-30 -8" stroke="#54290e" strokeWidth="5" fill="none"/>
    </g>}
    {stage>0&&<g transform={`translate(319 ${stage===1?390:351}) scale(${Math.min(.45+stage*.16,1)})`} strokeLinecap="round" fill="none">
      <path fill="#ffeac0" d="M-7 0Q11 54-3 90L-4 138L3 93Q23 53 7 0Z"/>
      {stage>=2&&[-1,1].map(side=><g key={side} transform={`scale(${side} 1)`} stroke="#ffe5b6">
        {[0,1,2,3].map(i=><g key={i} transform={`translate(${i===0?7:4} ${12+i*24}) scale(${1-i*.2} ${side===1?1:.86})`}>
          <path strokeWidth="4" d="M0 0Q35 26 77 23T145 56"/>
          <path strokeWidth="1.9" d="M34 16Q39 44 65 57L72 71M44 43L40 62M72 23Q78 53 101 57L116 71M92 54L87 67M103 29L124 43 131 54M55 21L69 37"/>
        </g>)}
      </g>)}
    </g>}
    {stage<2&&<use href="#bean-seed" transform="translate(320 388) rotate(-16) scale(.145) translate(-940 -938)"/>}
    {stage>=2&&<g transform={tall?"":stage===3?"translate(88 96) scale(.725)":"translate(198 219) scale(.38)"}>
      <g fill="none" strokeLinecap="round">
        <path d="M319 353Q301 280 325 215L313 139" stroke="url(#bean-stalk)" strokeWidth="16"/>
        <path d="M322 222Q281 174 236 177M318 189Q354 152 398 144M311 276Q265 256 214 257" stroke="#416516" strokeWidth="7"/>
      </g>
      <Leaf x={238} y={178} angle={14}/>
      <Leaf x={394} y={144} flip angle={-14} size={.96}/>
      <Leaf x={223} y={256} angle={-14} size={.81}/>
      <Leaf x={314} y={144} angle={41} size={.85}/>
      {stage===2&&<g fill="#c5d769" stroke="#739539" strokeWidth="4"><ellipse cx="289" cy="285" rx="31" ry="22"/><ellipse cx="344" cy="285" rx="31" ry="22"/></g>}
      {tall&&<>
        <path d="M318 168Q308 90 359 112M324 131L288 125M319 224Q386 166 425 195" stroke="#526d19" strokeWidth="7" fill="none"/>
        <use href="#bean-bloom" transform="translate(359 116) rotate(16) scale(.17) translate(-927 -603)"/>
        <use href="#bean-bloom" transform="translate(288 130) rotate(-24) scale(-.14 .14) translate(-927 -603)"/>
        <Leaf x={421} y={191} flip size={.72} angle={6}/>
      </>}
      {stage===5&&<use href="#bean-pod" transform="translate(420 191) scale(.245) translate(-10 -650)"/>}
    </g>}
  </svg>;
}

export default function Plants({es}:{es:boolean}) {
  const [part,setPart]=useState(0);
  const [growing,setGrowing]=useState(false);
  const [stage,setStage]=useState(0);
  const [soil,setSoil]=useState("damp");
  const [sun,setSun]=useState(true);
  const [checked,setChecked]=useState(false);
  const lang=es?1:0;
  const t=(en:string,mx:string)=>es?mx:en;
  const blocked=soil==="dry"?t("Too dry! The bean needs water. Try damp soil.","¡Está seco! El frijol necesita agua. Prueba con tierra húmeda."):
    soil==="wet"?t("Water fills the air gaps. Roots and seeds need oxygen. Let the soil drain.","El agua llena los espacios de aire. Las raíces y semillas necesitan oxígeno. Deja que salga el agua."):
    !sun&&stage>=2?t("The seed has limited food. Give the sprout light to help it make more.","La semilla tiene poco alimento. Dale luz al brote para que produzca más."):"";
  const reset=()=>{setStage(0);setChecked(false);setSoil("damp");setSun(true);};
  const advance=()=>{
    if(blocked){setChecked(true);return;}
    setChecked(false);
    setStage(stage+1);
  };
  return <div className="nl-plants nl-nature">
    <div className="nln-body">
      <div className="nln-view">
        <div className="nln-choices">
          {[false,true].map(mode=><button key={String(mode)} type="button" data-plant-mode={mode?"grow":"parts"}
            aria-pressed={mode===growing} onClick={()=>setGrowing(mode)}>
            {mode?t("Grow a bean","Cultiva un frijol"):t("Plant parts","Partes de la planta")}</button>)}
        </div>
        <div className="nln-scene">
          <BeanScene stage={growing?stage:5} sun={!growing||sun} soil={growing?soil:"damp"}/>
          {!growing&&parts.map((p,i)=><button type="button" className="nln-point" key={i}
            aria-label={p.name[lang]} aria-pressed={part===i} style={{left:p.x+"%",top:p.y+"%"}}
            onClick={()=>setPart(i)}><span>{i+1}</span></button>)}
        </div>
        {growing&&<div className="nlb-progress" aria-hidden="true">{stages.map((s,i)=><b key={s[0]} data-past={i<=stage}/>)}</div>}
      </div>
      {growing?<div className="nln-controls">
        <div className="nln-note" data-stage={stage} role="status">
          <h3 className="nln-heading">{stage+1}. {stages[stage][lang]}</h3>
          <p>{stages[stage][2+lang]}</p>
        </div>
        {stage<5&&<>
          <div className="nln-label">{t("Soil","Tierra")}</div>
          <div className="nln-choices">
            {["dry","damp","wet"].map((s,i)=><button key={s} type="button" data-soil={s} aria-pressed={soil===s}
              onClick={()=>{setSoil(s);setChecked(false);}}>{(es?["Seca","Húmeda","Inundada"]:["Dry","Damp","Flooded"])[i]}</button>)}
          </div>
          <div className="nln-label">{t("Light","Luz")}</div>
          <div className="nln-choices">
            {[true,false].map(s=><button type="button" key={String(s)} data-light={s?"sun":"shade"} aria-pressed={s===sun}
              onClick={()=>{setSun(s);setChecked(false);}}>{s?t("Sunlight","Con sol"):t("Darkness","Sin luz")}</button>)}
          </div>
          {checked&&blocked&&<p role="status" className="nlb-check">{blocked}</p>}
          <button type="button" className="nln-gold" data-grow onClick={advance}>{t("Let time pass","Dejar pasar el tiempo")} →</button>
        </>}
        <button type="button" className={stage===5?"nln-gold":""} data-replant onClick={reset}>{t("Plant another bean","Sembrar otro frijol")}</button>
        <small>{t("This model skips ahead to each new stage. Real beans need weeks of care, warmth, air and nutrients.",
          "En este modelo saltamos de una etapa a otra. Un frijol de verdad necesita semanas de cuidados, calor, aire y nutrientes.")}</small>
      </div>:<div className="nln-controls">
        <h3 className="nln-heading">{t("What does each part do?","¿Para qué sirve cada parte?")}</h3>
        <div className="nlb-labels">
          {parts.map((p,i)=><button key={i} type="button" data-part={i} aria-pressed={part===i} onClick={()=>setPart(i)}>
            {i+1}. {p.name[lang]}</button>)}
        </div>
        <div className="nln-note" role="status">
          <h3 className="nln-heading">{parts[part].name[lang]}</h3>
          <p>{parts[part].about[lang]}</p>
        </div>
        <p>{t("Can a bean sprout without light? Try growing one in the dark.","¿Puede brotar un frijol sin luz? Intenta cultivar uno en la oscuridad.")}</p>
        <button type="button" className="nln-gold" onClick={()=>setGrowing(true)}>{t("Try the experiment","Probar el experimento")} →</button>
      </div>}
    </div>
  </div>;
}
