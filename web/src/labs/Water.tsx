import { useState } from "react";
import { Cloud, Sun } from "./NatureArt";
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
      <linearGradient id="nlwsky" x2="0" y2="1">
        <stop stopColor={high?"#39b7fe":"#7faacc"}/><stop offset="1" stopColor="#ecffed"/>
      </linearGradient>
      <linearGradient id="nlwlake" x2=".2" y2="1">
        <stop stopColor="#58eadc"/><stop offset="1" stopColor="#075dbd"/>
      </linearGradient>
      <path id="nlwpine" d="M-24 0L-10-20H-19L-8-37H-14L0-68L14-37H8L19-20H10L24 0Z"/>
    </defs>
    <rect width="640" height="432" fill="url(#nlwsky)"/>
    <Sun x={90} y={86} bright={high}/>
    <Cloud x={-12} y={182} scale={.59}/>
    <Cloud x={298} y={100} scale={.54}/>
    <Cloud x={467} y={87} scale={1.08}/>
    <path d="M0 271L42 247L67 267L139 229L195 262L265 218L377 298H0" fill="#669cca"/>
    <path d="M113 310L215 221L242 226L319 130L395 230L445 198L527 296L704 126V320Z" fill="#5a80b8"/>
    <path d="M319 130L302 216L347 170L399 235L372 243L440 283L227 313L245 237Z" fill="#37578c"/>
    <path d="M258 206L319 130L379 209L337 186L340 209L310 181L279 215L285 194Z" fill="#f8fcff"/>
    <path d="M319 130L379 209L337 186L340 209L310 181Z" fill="#c3eaff"/>
    <path d="M0 242Q77 275 169 275Q226 272 304 250Q393 228 537 273L640 182V324H0Z" fill="#228c84"/>
    {Array.from({length:10},(_,i)=><g key={i} transform={`translate(${194+i*18} ${281-i*4}) scale(${.36+(i*13%5)/15})`}>
      <use href="#nlwpine" fill="#106466"/>
    </g>)}
    <path d="M0 254Q131 314 288 277L433 235L640 201V328H0Z" fill="#50b963"/>
    <path d="M0 300H640V432H0Z" fill="url(#nlwlake)"/>
    <path d="M0 302H306M31 323H89M121 325H217M74 345H155M106 370H212M51 389H95M179 398H281M38 370H68" stroke="#a6ffed" strokeWidth="6" strokeLinecap="round"/>
    <path d="M642 180Q588 236 442 257Q335 280 266 321Q198 343 312 369Q424 389 298 432H642Z" fill="#874729"/>
    <path d="M640 338Q539 385 398 374Q479 366 500 350Q529 336 640 327Z" fill="#a65d39"/>
    <path d="M646 184Q584 240 428 258Q368 261 266 320Q409 316 496 303Q590 290 646 264V184Z" fill={grass?"#9bdb47":"#677989"}/>
    <path d="M640 264Q578 302 256 326L254 337Q577 316 640 284" fill={grass?"#4d9031":"#465366"}/>
    {grass?<g stroke="#40802d" strokeWidth="4" fill="none">{[0,1,2,3,4,5,6].map(i=>
      <path key={i} d="M-8-7L0 0L5-11" transform={`translate(${374+i*42} ${301-i*7})`}/>)}</g>
      :<path d="M300 311Q510 280 640 226" stroke="#fff79d" strokeWidth="6" strokeDasharray="30 20" fill="none"/>}
    <g transform="translate(610 212)">
      <path d="M0-24V6" stroke="#6e493d" strokeWidth="9"/>
      <use href="#nlwpine" y="-5" fill="#065b52"/>
      <use href="#nlwpine" y="-10" transform="scale(.79)" fill="#10956b"/>
    </g>
    <g fill="none" strokeLinecap="round">
      <path d="M539 246Q383 289 252 323" stroke="#078cea" strokeWidth={grass?13:26}/>
      <path d="M539 246Q383 289 252 323" stroke="#b6ffff" strokeWidth="6" strokeDasharray="20 24" className="nlw-flow"/>
      <path d="M276 303L244 324L283 334" stroke="#075dbd" strokeWidth="8" strokeLinejoin="round"/>
      {(grass?[438,494,550,597]:[550]).map(x=><g key={x} transform={`translate(${x} ${x===597?307:324})`} stroke="#5ad7ff" strokeWidth="7">
        <path className="nlw-sink" d="M0 0v50" strokeDasharray="9 14"/>
        <path d="M-9 40L0 51L9 40" strokeLinejoin="round"/>
      </g>)}
      <path d="M566 396Q463 390 353 416" stroke="#49cfed" strokeWidth="8" strokeDasharray="24 17"/>
      <path d="M373 399L350 416L379 426" strokeLinejoin="round" strokeWidth="8" stroke="#7beefc"/>
      <path d="M19 369Q35 357 51 369Q67 381 83 369M193 352Q207 341 221 352Q237 362 251 352" strokeWidth="5" stroke="white"/>
      <path d="M174 176Q188 158 202 173Q212 155 225 161 M195 139Q203 129 212 139Q220 125 229 131" stroke="#174d77" strokeWidth="5"/>
      <path stroke="#fff" strokeWidth="6" d="M158 91q32-15 69 0m-14-15 16 16-23 5"/>
    </g>
    {(high?[54,93,181]:[93]).map((x,i)=><g key={x} transform={`translate(${x} 328)`}>
      <path className="nlw-up" style={{animationDelay:-i*.33+"s"}} d="M0 0C11-38-15-75 0-106M-16-95L0-109L11-88" fill="none" stroke="#fff" strokeWidth="8" strokeLinejoin="round" strokeLinecap="round"/>
    </g>)}
    {Array.from({length:14},(_,i)=><path key={i} className="nlw-rain" style={{animationDelay:-(i*7%13)/14+"s"}}
      d={`M${404+i*13} ${133+i*19%59}l-6 15`} stroke="#005db4" strokeWidth="6" strokeLinecap="round" />)}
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
