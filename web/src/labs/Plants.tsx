import { useState } from "react";
import { Cloud, Sun } from "./NatureArt";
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
    <path fill="#2b8e46" stroke="#13654c" strokeWidth="4"
      d="M0 0Q-33 40-90 9Q-118-9-138-39Q-96-74-27-54Q13-38 0 0"/>
    <path fill="#8bd853" d="M0-5Q-48-29-133-39Q-83-73-26-51Q5-38 0-5"/>
    <path d="M9 3Q-46-25-126-37 M-41-18L-58-48M-73-26L-88-48M-43-18L-79 4M-79-28L-100-12"
      fill="none" stroke="#c7f278" strokeWidth="4" strokeLinecap="round"/>
  </g>;
}

function Bloom({x,y,flip=false}:{x:number;y:number;flip?:boolean}) {
  return <g transform={`translate(${x} ${y}) scale(${flip?-1:1} 1)`}>
    <path d="M0 0Q-24-2-33-26Q-40-60-16-62Q-4-66 0-55Q15-68 29-50Q45-20 0 0Z" fill="#f198db" stroke="#ac427f" strokeWidth="3"/>
    <path d="M0 0C-22-5-22-24-32-22C-72-20-34 21 0 0C20 14 51 0 37-18Q23-34 0 0" fill="#ea529f" stroke="#b42f73" strokeWidth="3"/>
    <path d="M-20-21Q-16-39 10-25Q20-13 1 0Q-22-2-20-21" fill="#fff1ff"/>
    <path d="M-14-7Q-19-15-2-19Q9-15 1-6Z" fill="#ffb531"/>
    <path d="M-14 2L0 12L21-2L4-1Z" fill="#2a8347"/>
  </g>;
}

function BeanScene({stage,sun,soil}: {stage:number; sun:boolean; soil:string}) {
  const tall=stage>=4;
  return <svg viewBox="0 0 640 504" aria-hidden="true">
    <defs>
      <linearGradient id="nlb-sky" x2="0" y2="1">
        <stop stopColor={sun?"#69d9ff":"#122456"}/><stop offset="1" stopColor={sun?"#fff5bb":"#6868a7"}/>
      </linearGradient>
      <linearGradient id="nlb-soil" x2="0" y2="1">
        <stop stopColor={soil==="wet"?"#524656":soil==="dry"?"#ce8f50":"#9e613c"}/><stop offset="1" stopColor="#442333"/>
      </linearGradient>
      <path id="nlb-seed" d="M-28 4C-33-21-2-26 17-17C39-8 24 25 11 16Q2 9-9 17Q-25 25-28 4"/>
    </defs>
    <rect width="640" height="504" fill="url(#nlb-sky)"/>
    {sun?<><Sun x={87} y={85} bright/><Cloud x={540} y={95} scale={.64}/><Cloud x={35} y={197} scale={.47}/></>:
      <g fill="#fff1bd"><path d="M98 35A45 45 0 1 0 130 111Q61 112 98 35"/>
        {[175,242,338,447,564].map(x=><circle key={x} cx={x} cy={x%101+24} r="5"/>)}
      </g>}
    <path d="M0 215Q74 199 176 252T405 251Q545 156 640 160V353H0Z" fill={sun?"#75ce9c":"#395c80"}/>
    <path d="M0 281Q95 235 268 275T640 216V365H0Z" fill={sun?"#47b78d":"#243775"}/>
    <path d="M0 287Q137 242 308 311Q541 289 640 257V358H0Z" fill={sun?"#a3df58":"#1c4970"}/>
    <rect x="0" y="350" width="640" height="154" fill="url(#nlb-soil)"/>
    <path d="M0 360Q123 347 302 355T640 350" fill="none" stroke={soil==="dry"?"#e3ac66":"#76482c"} strokeWidth="23"/>
    {Array.from({length:72},(_,i)=><ellipse key={i} cx={i*275%637} cy={376+i*101%126} rx={i%7+2}
      ry={i%5+1} fill={i%3?"#41242c":"#ffcb8c"} opacity=".45"/>)}
    {soil==="wet"&&<path d="M0 336Q150 323 300 336T640 335V370H0Z" fill="#2da7ef" opacity=".85"/>}
    {soil==="dry"&&<path d="M100 355l17 33-43 15 11 46M521 350l19 22-39 24 12 20" stroke="#79482e" strokeWidth="7" fill="none"/>}
    {stage>0&&<g transform={`translate(319 ${stage===1?390:351}) scale(${Math.min(.45+stage*.16,1)})`} strokeLinecap="round" fill="none">
      <path stroke="#fce6ae" strokeWidth="10" d="M0 0Q20 57-2 90L-4 138"/>
      {(stage>=2)&&<path stroke="#ffeacc" strokeWidth="5" d="M4 20Q-38 41-97 40L-140 55M-56 38L-83 56L-122 71M8 24Q58 40 89 38L140 63M76 38L101 65M9 54L-51 75L-79 102M-23 65L-54 103L-62 121M7 58Q54 81 84 81L130 104M46 76L64 107M-3 95L37 117M-4 111L-35 132M-9 25L-22 58"/>}
    </g>}
    {stage<2&&<g transform="translate(321 387) rotate(-22)">
      <use href="#nlb-seed" fill="#b23639" stroke="#672131" strokeWidth="5"/>
      <path d="M-19 0Q-18-15 5-12" stroke="#f47065" fill="none" strokeWidth="6" strokeLinecap="round"/>
      <path d="M-9 12Q-2 3 9 11" stroke="#f8da99" fill="none" strokeWidth="6"/>
    </g>}
    {stage>=2&&<g transform={tall?"":stage===3?"translate(88 96) scale(.725)":"translate(198 219) scale(.38)"}>
      <g fill="none" strokeLinecap="round">
        <path d="M319 353Q301 280 325 215L313 139" stroke="#167142" strokeWidth="21"/>
        <path d="M315 350Q297 280 321 215L309 139" stroke="#8cce40" strokeWidth="8"/>
        <path d="M322 222Q281 174 236 177M318 189Q354 152 398 144M311 276Q265 256 214 257" stroke="#216c45" strokeWidth="11"/>
      </g>
      <Leaf x={238} y={178} angle={-3}/>
      <Leaf x={394} y={144} flip size={.91}/>
      <Leaf x={223} y={256} angle={-25} size={.81}/>
      <Leaf x={314} y={144} angle={23} size={.85}/>
      {stage===2&&<g fill="#dbdd6f" stroke="#86aa49" strokeWidth="5"><ellipse cx="289" cy="285" rx="32" ry="25"/><ellipse cx="344" cy="285" rx="32" ry="25"/></g>}
      {tall&&<>
        <path d="M318 168Q308 90 359 98M324 131L289 121M319 224Q386 166 425 195" stroke="#226741" strokeWidth="9" fill="none"/>
        <Bloom x={366} y={89}/><Bloom x={285} y={110} flip/>
        <Leaf x={421} y={191} flip size={.77} angle={20}/>
      </>}
      {stage===5&&<g>
        <path d="M424 185Q465 169 489 255Q497 308 554 311Q493 354 451 264Q437 224 424 185Z" fill="#a5de38" stroke="#257437" strokeWidth="6"/>
        <path d="M427 194Q462 196 470 245T539 313Q490 321 464 266Z" fill="#72b72f"/>
        {[0,1,2,3].map(i=><use key={i} href="#nlb-seed" transform={`translate(${451+13*i+3*i*i} ${213+i*30}) rotate(${70-i*13}) scale(.54)`} fill="#e4fb89" stroke="#608922" strokeWidth="4"/>)}
      </g>}
    </g>}
    {sun&&<g transform="translate(80 309)">
      <path d="M0 14Q-15-16-31-6Q-30 14 0 14M0 14Q18-17 32-11Q25 10 0 14" fill="#14894b"/>
      <path d="M0 15V-12" stroke="#14894b" strokeWidth="5"/>
      {[0,72,144,216,288].map(a=><ellipse key={a} transform={`translate(0 -12) rotate(${a})`} cy="-13" rx="9" ry="14" fill="#fff"/>)}<circle cy="-12" r="9" fill="#ffb612"/>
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
