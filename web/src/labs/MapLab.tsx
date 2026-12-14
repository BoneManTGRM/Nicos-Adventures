import { useState } from "react";
import "./mapLab.css";

const directions = [
  ["north","North","Norte",0,-1,"↑"], ["west","West","Oeste",-1,0,"←"],
  ["east","East","Este",1,0,"→"], ["south","South","Sur",0,1,"↓"],
] as const;
const places = [
  [8,"Library","Biblioteca","library"], [0,"Woods","Bosque","forest"],
  [14,"Lighthouse","Faro","light"], [23,"Market","Mercado","market"],
  [10,"Lake","Lago","lake"], [4,"Mountains","Montañas","mountain"],
  [16,"School","Escuela","school"],
] as const;
const start = 16; // B4. North is at the top of the map.
const square = (n:number) => "ABCDE"[n%5]+(1+Math.floor(n/5));
const x = (n:number) => 80+n%5*100;
const y = (n:number) => 80+Math.floor(n/5)*100;
function neighbor(n:number,d:number) {
  const col = n%5+directions[d][3], row = Math.floor(n/5)+directions[d][4];
  return col<0 || row<0 || row>=5 || col>=5 ? -1 : row*5+col;
}

function Pine({at}:{at:string}) {
  return <g transform={at}>
    <ellipse cy="18" rx="16" ry="6" fill="#499374" opacity=".6"/>
    <path stroke="#784737" strokeWidth="6" d="M0 0v18"/>
    <path fill="#057760" d="M0-31 17 8H-17Z"/><path fill="#21b382" d="M0-31V8H-17Z"/>
    <path fill="#80e090" d="M0-31V-8H-11Z"/>
  </g>;
}
function Landmark({kind}:{kind:string}) {
  if (kind==="forest") return <><Pine at="translate(-18 -4)"/><Pine at="translate(17 -9)"/><Pine at="translate(0 13) scale(1.22)"/></>;
  if (kind==="mountain") return <>
    <path fill="#7c769f" d="M-42 23-23-17 6 23M-26 24 6-36 42 24Z"/>
    <path fill="#564c7c" d="M6-36V24H42Z"/><path fill="white" d="M-9-8 6-36 22-9 12-13 6-5 0-13Z"/>
  </>;
  if (kind==="lake" || kind==="light") return <>
    <path fill="#36bce4" stroke="#d6fcf6" strokeWidth="4" d="M-39 16C-50-16-23-27 13-14S51 14 29 30 0 20-19 28Q-34 29-39 16Z"/>
    <path stroke="white" strokeWidth="3" d="M-32 9h14M15 20h13M-16 16H4"/>
    {kind==="lake" ? <><Pine at="translate(-20 -17) scale(.72)"/><path fill="#fc7833" d="M-5 0H30L22 10H2Z"/><path fill="white" d="M10-23V-2H29Z"/></> :
      <><path fill="white" stroke="#314778" strokeWidth="3" d="M-8-25H8L16 20H-16Z"/><path fill="#ec4c40" d="M-10-16H10L12-5H-12ZM-14 5H14L16 19H-16ZM0-42 15-30H-15Z"/><path stroke="#203c60" fill="#ffdc41" strokeWidth="3" d="M-9-30H9V-19H-9Z"/></>}
  </>;
  const roof = kind==="library" ? "#5153b1" : kind==="market" ? "#009b88" : "#f25334";
  return <>
    <ellipse cy="27" rx="38" ry="9" fill="#4a8c78" opacity=".6"/>
    <path fill="#fff3c5" stroke="#925334" strokeWidth="2" d="M-30-9H30V26H-30Z"/>
    <path fill={roof} d="M-38-8-27-28H27L38-8V-3H-38Z"/>
    <path fill="#455788" d="M-7 27V6A7 7 0 0 1 7 6V27Z"/>
    <path fill="#45c4e9" stroke="#345580" strokeWidth="2" d="M-24 5h10v10H-24ZM14 5h10v10H14Z"/>
    {kind==="market"?<path stroke="white" strokeWidth="7" d="M-21-27-27-3M-8-27-10-3M8-27 10-3M21-27 27-3"/>:
    kind==="library"?<path fill="#fff" d="M0-22Q-6-27-17-26V-11Q-9-12 0-8 9-12 17-11V-26Q6-27 0-22ZM-1-22H1V-10H-1Z" fillRule="evenodd"/>:
    <><path fill="#ffda65" d="M0-39 22-11H-22Z"/><circle cy="-21" r="8" fill="white" stroke="#383d72" strokeWidth="2"/><path d="M0-26V-21L4-18" fill="none" stroke="#383d72" strokeWidth="2"/></>}
  </>;
}

export default function MapLab({es}:{es:boolean}) {
  const t=(en:string,mx:string)=>es?mx:en;
  const [route,setRoute]=useState([start]);
  const [goal,setGoal]=useState(8);
  const [distance,setDistance]=useState(10);
  const [hint,setHint]=useState(false);
  const current=route[route.length-1];
  const steps=route.length-1;
  const dx=goal%5-current%5, dy=Math.floor(goal/5)-Math.floor(current/5);
  const name=(index:number)=>{
    const place=places.find(p=>p[0]===index);
    return square(index)+(place?" · "+place[es?2:1]:"");
  };
  const choose=(index:number)=>{setGoal(index);setHint(false);};
  const move=(d:number)=>{
    const next=neighbor(current,d);
    if (next!==-1 && steps<100) setRoute([...route,next]);
  };
  const remaining=[dx && Math.abs(dx)+" "+directions[dx>0?2:1][es?2:1],dy && Math.abs(dy)+" "+directions[dy>0?3:0][es?2:1]].filter(Boolean);
  return <div className="nl-map">
    <div className="nmap-view">
      <div className="nmap-here" role="status">
        <strong className="nmap-location">{name(current)}</strong>
        <span>{steps} {t(steps===1?"step":"steps",steps===1?"paso":"pasos")} · {steps*distance} m</span>
      </div>
      <div className="nmap-town">
        <svg viewBox="0 0 540 540" aria-hidden="true">
          <rect width="540" height="540" rx="24" fill="#183455"/>
          {"ABCDE".split("").map((l,i)=><g key={l} textAnchor="middle" fill="white" fontSize="22" fontWeight="900">
            <text x={80+100*i} y="23">{l}</text><text x="15" y={88+i*100}>{i+1}</text></g>)}
          <rect x="28" y="28" width="504" height="504" rx="15" fill="#ffebb9"/>
          {Array.from({length:25},(_,i)=>{
            const place=places.find(p=>p[0]===i);
            return <g key={i} transform={"translate("+x(i)+" "+y(i)+")"}>
              <rect x="-46" y="-46" width="92" height="92" rx="12" fill={place?"#a4e8a5":i%2?"#8ed492":"#7ecf86"}/>
              {place?<Landmark kind={place[3]}/>:<>
                <path d="M-27 25l2 5 5-7M15-23l4 4 1-6" stroke="#54b777" fill="none" strokeWidth="4"/>
                {i%3!==1?<Pine at="translate(-24 -22) scale(.55)"/>:<path fill="#fff7b4" d="M21 22l5 3 5-3-2 6 2 5-5-2-5 2 2-5Z"/>}
              </>}
              {i===goal && <rect x="-44" y="-44" width="88" height="88" rx="12" stroke="#a12c60" fill="none" strokeWidth="7" strokeDasharray="13 5"/>}
            </g>;
          })}
          <polyline points={route.map(i=>x(i)+","+y(i)).join(" ")} stroke="#234783" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
          <polyline points={route.map(i=>x(i)+","+y(i)).join(" ")} stroke="#b3f9ff" strokeWidth="4" strokeDasharray="7 8" fill="none"/>
          <g transform={"translate("+x(current)+" "+y(current)+")"}>
            <path fill="#1954f1" stroke="white" strokeWidth="4" d="M0 12C-5 4-23-9-23-23A23 23 0 0 1 23-23C23-9 5 4 0 12Z"/>
            <circle r="10" cy="-23" fill="white"/>
          </g>
        </svg>
        <div className="nmap-cells" role="group" aria-label={t("Pick a destination","Elige un destino")}>
          {Array.from({length:25},(_,i)=><button type="button" key={i} aria-pressed={i===goal} aria-label={name(i)} onClick={()=>choose(i)}/>)}
        </div>
      </div>
      <p>{t("Blue pin = you. Tap any square to mark a destination.","El pin azul indica tu posición. Toca una casilla para marcar un destino.")}</p>
    </div>
    <div className="nmap-panel">
      <label>{t("Destination","Destino")}
        <select value={goal} onChange={e=>choose(Number(e.target.value))}>
          {!places.some(p=>p[0]===goal)&&<option value={goal}>{name(goal)}</option>}
          {places.map(([i])=><option value={i} key={i}>{name(i)}</option>)}
        </select>
      </label>
      <div className="nmap-pad" onKeyDown={e=>{
        const i=["ArrowUp","ArrowLeft","ArrowRight","ArrowDown"].indexOf(e.key);
        if(i>=0){e.preventDefault();move(i);}
      }}>
        {directions.map(([d,en,mx,,,arrow],i)=><button type="button" data-move={d} key={d}
          onClick={()=>move(i)} disabled={neighbor(current,i)<0||steps>=100}>
          <span aria-hidden="true">{arrow}</span>{t(en,mx)}</button>)}
        <svg viewBox="-42 -42 84 84" aria-hidden="true"><circle r="38" fill="white" stroke="#183455" strokeWidth="3"/><path fill="#c53255" d="M0-34-11 0H11Z"/><path fill="#183455" d="M0 34-11 0H11Z"/><circle r="5" fill="#ffda6a"/></svg>
      </div>
      <div className="nmap-actions">
        <button type="button" disabled={!steps} onClick={()=>setRoute(route.slice(0,-1))}>{t("Undo","Deshacer")}</button>
        <button type="button" onClick={()=>{setRoute([start]);setHint(false);}}>{t("Restart","Reiniciar")}</button>
      </div>
      <label>{t("One step","Un paso")}<select value={distance} onChange={e=>setDistance(Number(e.target.value))}>
        {[5,10,20,50,100].map(v=><option value={v} key={v}>{v} m</option>)}
      </select></label>
      <div className="nmap-guide">
        {current===goal?<b>{t("You reached ","Llegaste a ")}{name(goal)}!</b>:
        steps===100?<b>{t("Path full. Undo or restart.","Ruta llena. Deshaz un paso o reinicia.")}</b>:
        <button type="button" data-hint aria-pressed={hint} onClick={()=>setHint(!hint)}>
          {hint?remaining.join(" + "):t("Show a short route","Ver una ruta corta")}</button>}
      </div>
    </div>
  </div>;
}
