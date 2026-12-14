import {memo, useEffect, useId, useMemo, useRef, useState} from "react";
import {angles, blank, color, inks, labels, limit, paper, partial, samples, saveDrawing, trace, type Block, type Pose, type Program, type Stroke} from "./drawbotEngine";
import "./drawbot.css";
const icons = {
  arc:"M3 20A17 17 0 0 1 20 3m-6 0h6v6", grow:"M3 21 20 4M9 4h11v11M5 5v6M2 8h6", jump:"M3 19Q12-11 21 19M15 16l6 3 1-7",
  redo:"M16 4 21 9l-5 5M21 9H9a5 5 0 1 0 0 10h4", next:"M4 4 16 12 4 20ZM20 4V20", pause:"M8 4V20M16 4V20",
  step: "M4 12h16m-7-7 7 7-7 7",
  left: "M10 4 4 10l6 6M5 10h8q7 0 7 7v3",
  right: "M14 4l6 6-6 6m5-6h-8q-7 0-7 7v3",
  pen: "m4 15 11-11q2-2 4 0l1 1q2 2 0 4L9 20l-6 1zM13 6l5 5M4 15l5 5",
  color: "M3 18a9 9 0 1 1 18 0M7 18a5 5 0 1 1 10 0m-6 0a1 1 0 1 1 2 0",
  save: "M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5",
  undo: "M8 4 3 9l5 5M3 9h12a5 5 0 1 1 0 10h-4",
  clear: "M3 6h18m-12 0V3h6v3M6 6l1 15h10l1-15m-8 5v5m4-5v5",
  run: "m6 4 14 8-14 8z",
  stop: "M5 5h14v14H5z",
};
function Icon({ name }: { name: keyof typeof icons }) {
  return <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" fill={name === "run" || name === "stop" ? "currentColor" : "none"}>
    <path d={icons[name]} />
  </svg>;
}


function Robot({pose, ink}:{pose:Pose;ink:string}) {
  const id=useId().replace(/[^a-z0-9]/gi,"");
  return <g transform={`translate(${pose.x} ${pose.y})`} stroke="#142540" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
    <defs>
      <linearGradient id={id} x1="0" x2=".25" y2="1">
        <stop stopColor="#fff496"/><stop offset=".5" stopColor="#ffcf35"/><stop offset="1" stopColor="#ff8011"/>
      </linearGradient>
    </defs>
    <circle r="13" fill={ink} stroke="white" strokeWidth="3" opacity=".45"/>
    <path d="M16-9 36 0 16 9 20 0Z" transform={`rotate(${pose.heading})`} fill="#ffcb44"/>
    <g transform={pose.down?"scale(.84)":"translate(0 -9) scale(.84)"}>
      <path fill="#ffe4af" d="M-12-32h24v16L0 0l-12-16Z"/>
      <path d="M-8-10H8L0 0Z" fill={ink}/>
      <rect x="-41" y="-59" width="82" height="29" rx="12" fill="#04bfb8"/>
      <path d="M0-64v-10"/>
      <circle cy="-78" r="8" fill={ink}/>
      <circle cx="-2" cy="-80" r="2" stroke="none" fill="white"/>
      <rect x="-34" y="-68" width="68" height="49" rx="18" fill={`url(#${id})`}/>
      <path d="M-26-57q2-6 10-6h10" stroke="white" fill="none"/>
      <rect x="-27" y="-57" width="54" height="31" rx="13" fill="#123458"/>
      <path d="M-22-50q6-9 40-3" stroke="#335b87" fill="none"/>
      <g className="db-eyes" stroke="#67fff2" strokeWidth="6">
        <path d="M-14-46v7m28-7v7" />
      </g>
      <path d="M-5-40q5 7 10 0" stroke="#bcfff6" fill="none"/>
      <path d="M-21-35h4m34 0h4" stroke="#ff909d"/>
    </g>
  </g>;
}

function Mark({s,p,end=s.end}:{s:Stroke;p:Program;end?:Pose}){
  if(!s.draws) return null;
  const {start,radius}=s;
  const ink=color(p,start.ink);
  return radius
    ? <path d={`M${start.x} ${start.y}A${radius} ${radius} 0 0 1 ${end.x} ${end.y}`} stroke={ink}/>
    : <line x1={start.x} y1={start.y} x2={end.x} y2={end.y} stroke={ink}/>;
}
const Finished=memo(function Finished({p,route,length}:{p:Program;route:Stroke[];length:number}){
  return <>{route.slice(0,length).map((s,i)=><Mark key={i} s={s} p={p}/>)}</>;
});

function Art({p,route,frame,small=false}:{p:Program;route:Stroke[];frame:number;small?:boolean}) {
  const id="db"+useId().replace(/[^a-z0-9]/gi,"");
  const done=Math.floor(frame);
  const current=route[done];
  const pose=current?partial(current,frame-done):route.at(-1)?.end??{x:300,y:232,heading:0,ink:0,down:true};
  return <>
    <g strokeWidth={small?Math.max(19,p.width):p.width} strokeLinecap="round" fill="none">
      <g id={id}>
        <Finished p={p} route={route} length={done}/>
        {current && frame>done && <Mark s={current} p={p} end={pose}/>}
      </g>
      {Array.from({length:p.copies-1},(_,i)=>
        <use key={i} href={"#"+id} transform={`rotate(${(i+1)*360/p.copies} 300 232)`}/>)}
    </g>
    {!small&&<Robot pose={pose} ink={color(p,pose.ink)}/>}
  </>;
}

const thumbnails=samples.map(s=>trace(s.program));
const Sample=memo(function Sample({id,lang,selected,choose}:{id:number;lang:number; selected:boolean; choose:()=>void}) {
  const {name,program}=samples[id];
  const route=thumbnails[id];
  return <button type="button" onClick={choose} aria-pressed={selected}>
    <svg aria-hidden="true" viewBox="0 53 600 360" style={{background:paper(program.night)}}>
      <Art p={program} route={route} frame={route.length} small/>
    </svg>{name[lang]}
  </button>;
});

export default function DrawBot({es}:{es:boolean}) {
  const t=(en:string,mx:string)=>es?mx:en;
  const [history,setHistory]=useState([samples[0].program]);
  const [future,setFuture]=useState<Program[]>([]);
  const [selection,select]=useState<number|null>(null);
  const [tool,setTool]=useState(0);
  const [frame,setFrame]=useState<number|null>(null);
  const [running,setRunning]=useState(false);
  const [speed,setSpeed]=useState(1);
  const strip=useRef<HTMLDivElement>(null);
  const p=history.at(-1)!;
  const {blocks, repeat, angle}=p;
  const route=useMemo(()=>trace(p),[p]);
  const end=route.length;
  const shown=frame??end;
  const current=frame===null||!end?-1:Math.min(end-1,Math.floor(shown))%blocks.length;
  useEffect(()=>{
    const row=strip.current;
    if(!row) return;
    const item=row.children[selection??current];
    if(!item) return;
    const offset=item.getBoundingClientRect().left-row.getBoundingClientRect().left;
    if(offset<4||offset+item.clientWidth>row.clientWidth-4) row.scrollLeft+=offset-4;
  },[selection,current,tool]);

  function reset() {setFrame(null);setRunning(false);select(null);}
  function edit(change:Partial<Program>) {
    reset();
    setHistory([...history.slice(-39),{...p,...change}]);
    setFuture([]);
  }
  function insert(block:Block, at=selection===null?blocks.length:selection+1) {
    const list=blocks.slice();
    list.splice(at,0,block);
    edit({blocks:list});
    if(selection!==null) select(at);
    if(selection===null) requestAnimationFrame(()=>{if(strip.current) strip.current.scrollLeft=Math.max(0,(at-3)*48);});
  }
  function move(i:number,to:number) {
    const list=blocks.slice();
    list.splice(to,0,...list.splice(i,1));
    edit({blocks:list});
    select(to);
  }
  useEffect(()=>{
    if(!running) return;
    const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
    let last=performance.now();
    let elapsed=frame??0;
    const duration=Math.max(38,Math.min(340,14000/end))/speed;
    function tick(now:number){
      elapsed+=Math.max(0,Math.min(120,now-last))/duration;
      last=now;
      if(elapsed>=end){setFrame(null);setRunning(false);return;}
      setFrame(reduced?Math.floor(elapsed):elapsed);
      timer=requestAnimationFrame(tick);
    }
    let timer=requestAnimationFrame(tick);
    return ()=>cancelAnimationFrame(timer);
  },[running,end,speed]);

  const title=running?t("Pause","Pausa"):frame===null||frame>=end?t("Run","Dibujar"):t("Resume","Seguir");
  const step=t("One step","Un paso");
  const undo=t("Undo","Deshacer"),redo=t("Redo","Rehacer");
  const cycle=t("Speed","Velocidad");
  return <div className="nl-drawbot">
    <div className="db-paper">
      <svg className="db-sheet" data-running={running} data-night={p.night} viewBox="0 0 600 440" role="img" aria-label={t("Robot drawing","Dibujo del robot")}>
        <Art p={p} route={route} frame={shown}/>
      </svg>
      <div className="db-progress" style={{width: (end?shown/end*100:0)+"%"}}/>
      <div className="db-player">
        <button type="button" data-action="run" disabled={!end} onClick={()=>{
          if(!running&&(frame===null||frame>=end))setFrame(0);
          setRunning(!running);
        }}><Icon name={running?"pause":"run"}/>{title}</button>
        <button type="button" aria-label={step} title={step} data-action="next" disabled={!end} onClick={()=>{
          setRunning(false);setFrame(frame===null?1:frame>=end?1:Math.floor(shown)+1);
        }}><Icon name="next"/></button>
        <button type="button" title={cycle} aria-label={cycle+" "+speed+"×"} onClick={()=>setSpeed(speed===1?2:speed===2?.5:1)}>{speed}×</button>
        <button type="button" data-action="save" disabled={!route.some(s=>s.draws)} onClick={()=>saveDrawing(route,p)}><Icon name="save"/>{t("Save","Guardar")}</button>
      </div>
    </div>
    <div className="db-editor">
      <div className="db-tools">
        {[t("Code","Código"),t("Designs","Diseños"),t("Ink","Tinta")].map((name,i)=>
          <button key={i} type="button" aria-pressed={tool===i} onClick={()=>{setTool(i);select(null)}}>{name}</button>)}
      </div>
      {tool!==2&&<div className="db-designs" data-all={tool===1}>
        {samples.slice(0,tool===1?samples.length:3).map(({program},id)=>
          <Sample key={id} id={id} lang={+es} selected={blocks===program.blocks}
            choose={()=>edit(program)}/>)}
      </div>}
      {tool===0&&<>
        <div className="db-code">
          <div className="db-actions">
            <strong>{t("My strip","Mi tira")} {blocks.length}/{limit}</strong>
            <button type="button" disabled={history.length<2} aria-label={undo} title={undo} data-action="undo" onClick={()=>{
              reset();setHistory(history.slice(0,-1));setFuture([...future,p]);
            }}><Icon name="undo"/></button>
            <button type="button" disabled={!future.length} aria-label={redo} title={redo} data-action="redo" onClick={()=>{
              reset();setHistory([...history,future.at(-1)!]);setFuture(future.slice(0,-1));
            }}><Icon name="redo"/></button>
            <button type="button" data-action="clear" onClick={()=>edit(blank)}><Icon name="clear"/>{t("Clear","Borrar")}</button>
          </div>
          <div className="db-strip" ref={strip}>
            {!blocks.length&&<span>{t("Add a step!","¡Agrega un paso!")}</span>}
            {blocks.map((block,i)=><button type="button" key={i} data-code={block}
              aria-label={`${i+1}. ${labels[block][+es]}`} aria-current={i===current?"step":undefined}
              aria-pressed={selection===i} onClick={()=>select(selection===i?null:i)}>
              <Icon name={block}/>
            </button>)}
          </div>
          {selection!==null&&<div className="db-edit">
            <button type="button" disabled={!selection} aria-label={t("Move left","Mover a la izquierda")} onClick={()=>move(selection,selection-1)}>←</button>
            <button type="button" disabled={selection===blocks.length-1} aria-label={t("Move right","Mover a la derecha")} onClick={()=>move(selection,selection+1)}>→</button>
            <button type="button" disabled={blocks.length>=limit} onClick={()=>insert(blocks[selection])}>{t("Copy","Copiar")}</button>
            <button type="button" onClick={()=>edit({blocks:blocks.filter((_,i)=>i!==selection)})}>{t("Remove","Quitar")}</button>
          </div>}
        </div>
        <div className="db-palette">
          {(Object.keys(labels) as Block[]).map(b=><button type="button" key={b} data-block={b} data-code={b} disabled={blocks.length>=limit}
            onClick={()=>insert(b)}><Icon name={b}/>{labels[b][+es]}</button>)}
        </div>
        <div className="db-dials">
          <label>{t("Repeat","Repetir")} <b>{repeat}×</b>
            <input type="range" min={1} max={24} value={repeat} onChange={e=>edit({repeat:e.target.valueAsNumber})}/>
          </label>
          <label>{t("Turn","Giro")} <b>{angle}°</b>
            <input type="range" min={0} max={angles.length-1} value={angles.indexOf(angle)} aria-valuetext={angle+"°"} onChange={e=>edit({angle:angles[e.target.valueAsNumber]})}/>
          </label>
        </div>
        <p>{selection===null?t("Tap a block in your strip to change it. Jump skips a line. Grow makes each next step longer. Pen lifts or lowers the tip.","Toca un bloque de tu tira para editarlo. Salto avanza sin dibujar. Crecer alarga el paso. Lápiz sube o baja la punta."):t("New blocks go after the selected one. Tap it again to finish.","Los bloques se agregan después del seleccionado. Tócalo de nuevo para terminar.")}</p>
      </>}
      {tool===1&&<p>{t("Choose a picture. Open Code to change its recipe.","Elige un dibujo. Abre Código para cambiar su receta.")}</p>}
      {tool===2&&<div className="db-ink">
        <strong>{t("Colors","Colores")}</strong>
        <div>{[t("Rainbow","Arcoíris"),t("Sunset","Sol"),t("Ocean","Mar"),t("Neon","Neón"),t("Ink","Tinta")].map((name,i)=>
          <button type="button" key={i} aria-label={name} title={name} aria-pressed={p.ink===i} onClick={()=>edit({ink:i,night:i===3})}>
            <span style={{background:`linear-gradient(130deg,${inks[i].join(",")})`}}/>
          </button>)}</div>
        <strong>{t("Spin copies","Copias giradas")}</strong>
        <div>{[1,2,3,4,6,8].map(n=><button type="button" key={n} onClick={()=>edit({copies:n})} aria-pressed={p.copies===n}>{n}×</button>)}</div>
        <label>{t("Pen width","Grosor")} <b>{p.width}</b>
          <input type="range" min={2} max={20} value={p.width} onChange={e=>edit({width:e.target.valueAsNumber})}/>
        </label>
        <p>{t("Try 6 copies with a slim pen. Each copy turns by 60°.","Prueba 6 copias con una punta delgada. Cada copia gira 60°.")}</p>
      </div>}
    </div>
  </div>;
}
