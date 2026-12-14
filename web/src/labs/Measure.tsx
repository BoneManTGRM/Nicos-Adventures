import { useState, type PointerEvent } from "react";
import "./measure.css";

const objects = [
  { names:["Pencil", "Lápiz"], lengths:[80, 63, 90, 76] },
  { names:["Clip", "Clip"], lengths:[40, 35, 30, 42] },
  { names:["Crayon", "Crayón"], lengths:[70, 82, 60, 54] },
  { names:["Toy bus", "Camión"], lengths:[100, 95, 80, 87] },
];

// Each illustration's bounds begin at x=0 and end at x=w in the ruler coordinate system.
function Tool({item, w}: {item:number; w:number}) {
  const ink = "#142750";
  if (item === 1) {
    const path = `M${w-51} 1H42a14 14 0 0 1 0-28H${w-44}a38 38 0 0 1 0 76H49a43 43 0 0 1 0-86H${w-56}`;
    return <g fill="none" strokeLinecap="round" transform="translate(0,-6)">
      <path d={path} stroke={ink} strokeWidth="12"/>
      <path d={path} stroke="#5982aa" strokeWidth="8"/>
      <path d={path} stroke="#caffff" strokeWidth="4" transform="translate(0,-2)"/>
      <path d={`M52 47H${w-58} M52 -39H${w-76}`} stroke="#fff" strokeWidth="3"/>
      <path d={`M${w-55} -34v-6`} stroke="#66aada" strokeWidth="5"/>
    </g>;
  }
  if (item === 2) return <g stroke={ink} strokeWidth="5" strokeLinejoin="round">
    <path d={`M3 -32H${w-59}L${w-3}-7V7L${w-59} 32H3Z`} fill="#ed5361"/>
    <path d={`M3 8H${w-59}L${w-5} 2V6L${w-60} 28H3Z`} stroke="none" fill="#be3059"/>
    <rect x="24" y="-35" width={w-92} height="70" rx="5" fill="#ffa6b2"/>
    <path d={`M40-32V32 M49-32V32 M${w-90}-32V32 M${w-81}-32V32`}/>
    <path d={`M57 19H${w-98} M57 26H${w-98}`} stroke="#ea7d8d" strokeWidth="9"/>
    <path d={`M61-22H${w-98}`} stroke="#ffedec" strokeWidth="7" strokeLinecap="round"/>
    <g transform={`translate(${w/2-20} 0)`}>
      <ellipse rx="54" ry="22" fill={ink}/>
      <path d="M-32 4Q-21-19-13 0T5 0T28-1" strokeLinecap="round" fill="none" stroke="#ffef9b"/>
    </g>
  </g>;
  if (item === 3) return <g transform={`scale(${w/500} 1)`} stroke={ink} strokeWidth="5" strokeLinejoin="round">
    <path d="M4 35V-42Q4-60 25-60H365Q390-60 397-47L422-6H475Q496-6 496 13V35Z" fill="#ffbc2c"/>
    <path d="M16 13H485V30H16Z" fill="#f78a23" stroke="none"/>
    <path d="M10-5H306" strokeWidth="9"/>
    <path d="M326 32V-43H380L408-3H370V32" fill="#6cc4ed"/>
    {[0,1,2,3].map(i=><g key={i} transform={`translate(${24+i*73} -45)`}>
      <rect width="58" height="30" fill="#68cafa" rx="5"/>
      <path d="M17 24L28 6H43L31 24Z" fill="#dafcff" stroke="none"/>
    </g>)}
    <rect x="6" y="2" width="15" height="25" rx="4" fill="#fd4d5f"/>
    <rect x="470" y="6" width="20" height="14" rx="4" fill="#fff9c5" strokeWidth="3"/>
    {[95,418].map(x=><g key={x} transform={`translate(${x} 35)`}>
      <circle r="27" fill="#394460"/><circle r="15" fill="#a9c2db"/><circle r="4" fill={ink}/>
    </g>)}
  </g>;
  return <g stroke={ink} strokeWidth="5" strokeLinejoin="round">
    <path d={`M50-30H${w-72}L${w-3} 0L${w-72} 30H50Z`} fill="#ffe0a6"/>
    <path d={`M65-30H${w-72}Q${w-92}-20 ${w-72}-10V10Q${w-92} 20 ${w-72} 30H65Z`} fill="#ffbc1c"/>
    <path d={`M66 10H${w-76}L${w-82} 17L${w-78} 27H66Z`} fill="#e88519" stroke="none"/>
    <path d={`M70-20H${w-88}`} stroke="#fff39c" strokeWidth="10"/>
    <path d={`M${w-26}-10L${w-5} 0L${w-26} 10Z`} fill={ink}/>
    <path d="M48-30H22Q3-30 3-11V11Q3 30 22 30H48Z" fill="#fb7886"/>
    <path d="M13-10Q15-22 28-20" stroke="#ffbdbf" fill="none" strokeLinecap="round"/>
    <rect x="46" y="-33" width="40" height="66" rx="5" fill="#94c3de"/>
    <path d="M50-20H82" stroke="#fff"/><path d="M57-27V27M75-27V27" stroke="#507497" strokeWidth="4"/>
  </g>;
}

const bounded = (n:number) => Math.max(0,Math.min(100,n));
const pitch = 5.8;
const xAt = (mm:number) => 50 + mm*pitch;
const read = (n:number, mm:boolean) => mm ? n+" mm" : n/10+" cm";

export default function Measure({es}: {es:boolean}) {
  const [item,setItem] = useState(0);
  const [round,setRound] = useState(0);
  const [mm,setMm] = useState(false);
  const [estimate,setEstimate] = useState(false);
  const [marker,setMarker] = useState(30);
  const [checked,setChecked] = useState(false);
  const t = (en:string,mx:string) => es ? mx : en;
  const target = objects[item].lengths[round];
  const step = mm || target%10 || marker%10 ? 1 : 10;
  const correct = marker===target;
  const hidden = estimate && !checked;
  const pick = (i:number,nextRound:number) => {
    setItem(i);
    setRound(nextRound);
    setChecked(false);
    setMarker(objects[i].lengths[nextRound] === 30 ? 50 : 30);
  };
  const move = (n:number) => { setChecked(false); setMarker(bounded(n)); };
  function slide(ev:PointerEvent<SVGSVGElement>) {
    const rect = ev.currentTarget.getBoundingClientRect();
    const raw = ((ev.clientX - rect.left) / rect.width * 680 - 50) / pitch;
    move(Math.round(raw/step)*step);
  }
  const x = xAt(marker);
  const tip = estimate
    ? t("Guess the length. Use the 1 cm block as a clue.", "Estima la longitud. Usa el bloque de 1 cm como pista.")
    : t("Slide the arrow to the right end of the object.", "Lleva la flecha al extremo derecho del objeto.");
  const result = correct
    ? t("That’s it! ", "¡Exacto! ") + read(target,false)+" = "+read(target,true)
    : estimate ? t("Your guess was off by ", "Tu estimación se desvía por ")+read(Math.abs(target-marker),mm)+". "+
       t("It measures ", "Mide ")+read(target,mm)+"."
    : marker<target ? t("A little short. Move the arrow right.", "Falta un poco. Mueve la flecha a la derecha.")
      : t("Too long. Move the arrow left.", "Te pasaste. Mueve la flecha a la izquierda.");
  return <div className="nl-measure">
    <div className="nm-layout">
      <div className="nm-work">
        <div className="nm-toolbar">
          <div>{[false,true].map(b=><button key={+b} type="button" data-estimate={b} aria-pressed={estimate===b}
            onClick={()=>{setEstimate(b);setChecked(false);}}>
            {b?t("Estimate","Estimar"):t("Measure","Medir")}
          </button>)}</div>
          <div>{[false,true].map(b=><button key={+b} type="button" data-unit={b?"mm":"cm"}
            aria-pressed={mm===b} onClick={()=>setMm(b)}>{b?"mm":"cm"}</button>)}</div>
        </div>
        <div className="nm-board">
          <svg className="nm-ruler" viewBox="0 0 680 350" role="slider" tabIndex={0}
            aria-valuemin={0} aria-valuemax={mm?100:10} aria-valuenow={mm?marker:marker/10}
            aria-valuetext={read(marker,mm)}
            aria-label={objects[item].names[+es]+" · "+t("Move the arrow","Mueve la flecha")}
            onPointerDown={ev=>{ if (ev.isPrimary && ev.button===0) { ev.currentTarget.setPointerCapture(ev.pointerId); slide(ev); } }}
            onPointerMove={ev=>{ if(ev.currentTarget.hasPointerCapture(ev.pointerId)) slide(ev); }}
            onKeyDown={ev=>{
              const next:Record<string,number>={ArrowLeft:marker-step,ArrowDown:marker-step,ArrowRight:marker+step,ArrowUp:marker+step,Home:0,End:100,PageUp:marker+10,PageDown:marker-10};
              if(Object.hasOwn(next,ev.key)){ev.preventDefault();move(next[ev.key]);}
            }}>
            <rect width="680" height="350" fill="#dff3fd"/>
            {Array.from({length:21},(_,i)=><path key={i} stroke="#bfdfe9" d={`M${21+i*32} 0V350`} opacity={hidden?0:.55}/>)}
            {Array.from({length:11},(_,i)=><path key={i} stroke="#bfdfe9" d={`M0 ${i*32}H680`} opacity={hidden?0:.55}/>)}
            <rect x="50" y="101" width={target*pitch} height="50" rx="25" fill="#122940" opacity=".13"/>
            <g transform="translate(50 108)"><Tool item={item} w={target*pitch}/></g>
            <path d="M50 24V195" stroke="#146369" strokeWidth="5" strokeLinecap="round"/>
            {hidden ? <g>
              <rect x="50" y="204" width={pitch*10} height="48" rx="6" fill="#ffd14c" stroke="#162642" strokeWidth="4"/>
              <text x="79" y="292" fill="#162642" fontSize="32" textAnchor="middle">1 cm</text>
            </g>: <g>
              <rect x="22" y="195" width="636" height="126" fill="#ce7919" rx="18" stroke="#162642" strokeWidth="6"/>
              <rect x="22" y="187" width="636" height="121" fill="#ffdb64" rx="17" stroke="#162642" strokeWidth="5"/>
              <path d="M30 197H650" stroke="#fff7bf" strokeWidth="10"/>
              {Array.from({length:101},(_,n)=>
                <path key={n} d={`M${xAt(n)} 188v${n%10===0 ? 52 : n%5===0 ? 36 : 20}`}
                  stroke="#162642" strokeWidth={n%10===0 ? 4 : 2}/>)}
              {Array.from({length:11},(_,n)=>
                <text key={n} x={xAt(n*10)} y="278" textAnchor="middle" fill="#162642" fontSize={mm?28:35}>{mm?n*10:n}</text>)}
            </g>}
            {checked && estimate && <path d={`M${xAt(target)} 52V232`} stroke="#057855" strokeWidth="7" strokeDasharray="10 5"/>}
            <g transform={`translate(${x})`}>
              <path d="M0 48V225" stroke="#fff" strokeWidth="9"/>
              <path d="M0 48V225" stroke={checked&&correct?"#057855":"#cc1764"} strokeWidth="5" strokeDasharray="11 5"/>
              <path d="M-28 18H28V43L0 67L-28 43Z" fill={checked&&correct?"#057855":"#cc1764"} stroke="#fff" strokeWidth="5" strokeLinejoin="round"/>
              <path d="M-12 32L0 43L12 32" stroke="white" strokeWidth="6" strokeLinecap="round" fill="none"/>
            </g>
          </svg>
          <div className="nm-reading">
            <button type="button" data-move="less" disabled={!marker} aria-label={t("Shorter","Menos")+" "+read(step,mm)} onClick={()=>move(marker-step)}>−</button>
            <output>{read(marker,mm)}</output>
            <button type="button" data-move="more" disabled={marker===100} aria-label={t("Longer","Más")+" "+read(step,mm)} onClick={()=>move(marker+step)}>+</button>
          </div>
        </div>
      </div>
      <div className="nm-panel">
        <div className="nm-pick">
          {objects.map(({names},id)=><button type="button" key={id} data-object={id} aria-pressed={item===id} onClick={()=>pick(id,round)}>
            <svg aria-hidden="true" viewBox="0 0 300 135"><g transform="translate(15 67)"><Tool item={id} w={270}/></g></svg>{names[+es]}
          </button>)}
        </div>
        <div className="nm-note" role="status" data-correct={checked&&correct}>{checked?result:tip}</div>
        <div className="nm-actions">
          <button type="button" data-measure="check" onClick={()=>setChecked(true)}>{t("Check","Revisar")}</button>
          <button type="button" data-measure="next" onClick={()=>pick(item,(round+1)%objects[item].lengths.length)}>{t("New length","Otro tamaño")} →</button>
        </div>
        <p>{t("10 small spaces make 1 cm. Each is 1 mm. The ruler is a model, so use it for these drawings only.",
          "10 espacios pequeños forman 1 cm. Cada uno mide 1 mm. Usa esta regla solo para los dibujos de aquí.")}</p>
      </div>
    </div>
  </div>;
}
