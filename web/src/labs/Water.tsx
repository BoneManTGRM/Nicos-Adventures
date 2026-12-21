import { useState } from "react";
import "./nature.css";
import lake from "./lake-slope.webp";
import earth from "./garden-bed.webp";
import "./water.css";

// Processes follow https://water.usgs.gov/edu/watercycle-kids-beg.html
// Our ten drops illustrate a difference in infiltration, not measured rainfall.
const stages = [
  { label:["Evaporation","Evaporación"], x:22,y:60,
    text:["The Sun warms the lake. Some water becomes an invisible gas called water vapor. The arrows show where it goes.",
      "El Sol calienta el lago. Parte del agua se vuelve un gas invisible llamado vapor de agua. Las flechas muestran su camino."] },
  { label:["Condensation","Condensación"], x:53,y:17,
    text:["As moist air cools, water vapor can turn into tiny drops. Clouds are made of little drops or ice crystals.",
      "Al enfriarse el aire húmedo, el vapor puede formar gotitas. Las nubes están hechas de gotitas o cristales de hielo."] },
  { label:["Precipitation","Precipitación"], x:79,y:43,
    text:["Cloud droplets can join and grow heavy enough to fall as rain. Snow and hail are precipitation too.",
      "Las gotitas de las nubes se juntan y al pesar lo suficiente caen como lluvia. La nieve y el granizo también son precipitación."] },
  { label:["Runoff","Escurrimiento"], x:57,y:69,
    text:["Some water soaks into the ground. The rest can flow downhill to streams, lakes and oceans. Water can evaporate again!",
      "Parte del agua se filtra en el suelo. Otra parte baja hacia ríos, lagos y mares. ¡El agua puede evaporarse otra vez!"] },
];

function Landscape({ high, grass }: { high:boolean; grass:boolean }) {
  return <svg viewBox="0 0 640 432" aria-hidden="true">
    <defs>
      <clipPath id="nlw-bank"><path d="M314 328Q430 332 640 281V432H356Q443 370 314 328Z"/></clipPath>
      <radialGradient id="nlw-light"><stop stopColor="#fff9bf" stopOpacity=".72"/><stop offset="1" stopColor="#fffcb6" stopOpacity="0"/></radialGradient>
      <linearGradient id="nlw-road" x2="0" y2="1"><stop stopColor="#8995a5"/><stop offset="1" stopColor="#273549"/></linearGradient>
    </defs>
    <image href={lake} width="640" height="432" preserveAspectRatio="none"/>
    {high?<circle cx="99" cy="109" r="95" fill="url(#nlw-light)"/>:<rect width="640" height="432" fill="#072651" opacity=".38"/>}
    <g clipPath="url(#nlw-bank)">
      <image href={earth} x="310" y="-34" width="340" height="475" preserveAspectRatio="none"/>
      <rect x="310" y="271" width="330" height="161" fill="#301708" opacity=".36"/>
    </g>
    <path d="M314 328Q430 332 640 281" fill="none" stroke={grass?"#517520":"#212633"} strokeWidth="6"/>
    {!grass&&<g>
      <path d="M306 326Q420 294 640 218V283Q430 332 306 326Z" fill="url(#nlw-road)"/>
      <path d="M309 326Q420 308 640 251" stroke="#ffdd76" strokeWidth="4" strokeDasharray="18 11" fill="none"/>
    </g>}
    <g fill="none" strokeLinecap="round" style={{filter:"drop-shadow(0 1px 2px #062d46)"}}>
      <path d="M579 252Q435 298 305 315" stroke="#027bc4" strokeWidth={grass?12:22}/>
      <path d="M579 252Q435 298 305 315" stroke="#b6ffff" strokeWidth="5" strokeDasharray="20 24" className="nlw-flow"/>
      <path d="M324 298L295 317L328 328" stroke="#86faff" strokeWidth="6" strokeLinejoin="round"/>
      {(grass?[438,494,550,597]:[550]).map(x=><g key={x} transform={`translate(${x} ${x===597?304:324})`} stroke="#5ad7ff" strokeWidth="6">
        <path className="nlw-sink" d="M0 0v50" strokeDasharray="9 14"/>
        <path d="M-9 40L0 51L9 40" strokeLinejoin="round"/>
      </g>)}
      <path d="M590 396Q468 391 372 414" stroke="#49cfed" strokeWidth="7" strokeDasharray="20 14" className="nlw-flow"/>
      <path d="M384 400L364 416L392 425" strokeLinejoin="round" strokeWidth="6" stroke="#7beefc"/>
      <path stroke="#fff" strokeWidth="5" d="M158 91q62-28 126-9m-16-17 18 18-24 6"/>
    </g>
    {(high?[55,108,185]:[108]).map((x,i)=><g key={x} transform={`translate(${x} 334)`} style={{filter:"drop-shadow(0 2px 3px #0d4661)"}}>
      <path className="nlw-up" style={{animationDelay:-i*.33+"s"}} d="M0 0C11-38-15-75 0-106M-16-95L0-109L11-88" fill="none" stroke="#fff" strokeWidth="7" strokeLinejoin="round" strokeLinecap="round"/>
    </g>)}
    <g style={{filter:"drop-shadow(0 1px 2px #002458)"}}>
      {Array.from({length:23},(_,i)=><path key={i} className="nlw-rain" style={{animationDelay:-(i*7%13)/14+"s"}}
        d={`M${393+i*8} ${145+i*19%68}l-6 15`} stroke="#aaf5ff" strokeWidth="4" strokeLinecap="round"/>)}
    </g>
  </svg>;
}

export default function Water({es}:{es:boolean}) {
  const t=(en:string,mx:string)=>es?mx:en;
  const lang=es?1:0;
  const [stage,setStage]=useState(0);
  const [high,setHigh]=useState(true);
  const [grass,setGrass]=useState(true);
  const [paused,setPaused]=useState(false);
  const soak=grass?7:1;
  return <div className="nl-water nl-nature" data-paused={paused} data-hot={high}>
    <div className="nln-body">
      <div className="nln-view">
        <div className="nln-scene">
          <Landscape high={high} grass={grass}/>
          {stages.map((s,i)=><button type="button" key={i} className="nln-point" aria-label={s.label[lang]}
            style={{left:s.x+"%",top:s.y+"%"}} aria-pressed={i===stage} onClick={()=>setStage(i)}><span>{i+1}</span></button>)}
        </div>
        <div className="nlw-menu">
          {stages.map((s,i)=><button type="button" key={i} data-water-stage={i} onClick={()=>setStage(i)} aria-pressed={i===stage}>
            <span>{i+1}</span> {s.label[lang]}
          </button>)}
        </div>
        <div className="nln-note" role="status"><p>{stages[stage].text[lang]}</p></div>
      </div>
      <div className="nln-controls">
        <h3 className="nln-heading">{t("Test the cycle","Experimenta con el agua")}</h3>
        <div className="nln-label">{t("Sunlight","Luz solar")}</div>
        <div className="nln-choices">
          {[false,true].map(bright=><button type="button" data-heat={bright?"high":"low"} key={String(bright)} aria-pressed={bright===high} onClick={()=>{setHigh(bright);setStage(0);}}>
            {bright?t("Strong","Intensa"):t("Gentle","Suave")}</button>)}
        </div>
        <p>{high?t("Warmer water evaporates faster. Look for more arrows above the lake.","El agua más caliente se evapora más rápido. Hay más flechas sobre el lago."):
          t("Cooler water still evaporates, but more slowly.","El agua más fría también se evapora, pero más despacio.")}</p>
        <div className="nln-label">{t("Where do 10 drops land?","¿Dónde caen 10 gotas?")}</div>
        <div className="nln-choices">
          {[true,false].map(field=><button type="button" key={String(field)} data-surface={field?"grass":"paving"} aria-pressed={field===grass}
            onClick={()=>{setGrass(field);setStage(3);}}>{field?t("Grass","Pasto"):t("Pavement","Pavimento")}</button>)}
        </div>
        <div className="nlw-gauge" role="status">
          <svg viewBox="0 0 330 40" aria-hidden="true">
            {Array.from({length:10},(_,i)=><g key={i} transform={`translate(${16+i*33} 2)`}>
              <path fill={i<soak?"#007567":"#075dbd"} d="M0 0Q-13 16-13 22A13 13 0 0 0 13 22Q13 16 0 0"/>
              <path d={i<soak?"M0 12v16m-6-6 6 6 6-6":"M-8 21H7m-6-6 6 6-6 6"} stroke="white" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
            </g>)}
          </svg>
          <div><strong>↓ {soak} {t(soak===1?"soaks in":"soak in","al suelo")}</strong><strong>→ {10-soak} {t("run off","al lago")}</strong></div>
        </div>
        <small>{t("These counts are examples. How much soaks in depends on the ground and how wet it already is.",
          "Las cantidades son ejemplos. La filtración depende del tipo de suelo y de qué tan húmedo esté.")}</small>
        <button type="button" className="nlw-pause" onClick={()=>setPaused(!paused)}>{paused?t("Resume motion","Reanudar movimiento"):t("Pause motion","Pausar movimiento")}</button>
      </div>
    </div>
  </div>;
}
