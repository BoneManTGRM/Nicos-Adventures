import {useEffect,useId,useRef,useState} from "react";
import {atoms,modelSites,molecules,substances,limits,phase,metals,flotation,type Atom,type Substance} from "./elementExperimentModel";
import "./elementExperiments.css";

type Props={es:boolean;number:number;select:(n:number)=>void};
const symbols=Object.keys(atoms) as Atom[];
const tabs=["molecule","states","float"] as const;
const icons=[
 "M9 12 4 17m11-5 5 5 M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM7 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0Zm16 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z",
 "M9 13V5a3 3 0 0 1 6 0v8a5 5 0 1 1-6 0ZM12 8v10M18 5h3m-3 4h2m-2 4h3",
 "M5 12V4h14v8M2 14q2.5-3 5 0t5 0t5 0t5 0M2 20q2.5-3 5 0t5 0t5 0t5 0",
];
const names=[["Molecules","Moléculas"],["States","Estados"],["Float","Flotar"]];
const lang=(es:boolean)=>(en:string,mx:string)=>es?mx:en;

export default function ElementExperiments(props:Props){
  const {es,number:n}=props,t=lang(es);
  const [tab,setTab]=useState(metals.some(m=>m.n===n)?2:substances.some(s=>s.n.length===1&&s.n[0]===n)&&![1,7,8].includes(n)?1:0);
  const Experiment=[Builder,States,FloatLab][tab];
  return <section className="nl-elements-lab" aria-label={t("Virtual experiments","Experimentos virtuales")}>
    <div className="ex-tabs" role="group" aria-label={t("Choose a model","Elige un modelo")}>
      {tabs.map((key,i)=><button type="button" key={key} aria-pressed={tab===i} data-experiment={key} onClick={()=>setTab(i)}>
        <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icons[i]}/></svg>
        {names[i][+es]}
      </button>)}
    </div>
    <Experiment {...props}/>
    <small>{t("Virtual models. Sizes, colors and motion are simplified.","Modelos virtuales. Los tamaños, colores y movimientos están simplificados.")}</small>
  </section>;
}

function ElementLinks({es,select,links}:Props & {links:{n:number;name:string[]}[]}){
  return <div className="ex-links">
    <span>{es?"Ver en la tabla":"See in table"}</span>
    {links.map(o=><button key={o.n} type="button" onClick={()=>select(o.n)} data-see-element={o.n}>
      {o.name[+es]} <span aria-hidden="true">›</span>
    </button>)}
  </div>;
}

function Builder(props:Props){
  const {es,number:n}=props,t=lang(es),id=useId();
  const [index,setIndex]=useState(n===6?1:n===7?3:0);
  const [placed,setPlaced]=useState(1);
  const [wrong,setWrong]=useState<Atom|null>(null);
  const m=molecules[index],points=modelSites(m),done=placed===m.sites.length;
  function reset(i:number){setIndex(i);setPlaced(1);setWrong(null);}
  function add(a:Atom){
    if(done)return;
    if(a===m.sites[placed]){setPlaced(placed+1);setWrong(null);}
    else setWrong(a);
  }
  return <div className="ex-grid">
    <div className="ex-scene">
      <div className="ex-choice">
        {molecules.map((o,i)=><button type="button" key={o.formula} data-formula={o.formula} aria-pressed={i===index} onClick={()=>reset(i)}>{o.formula}</button>)}
      </div>
      <div className="ex-display">
        <div className="ex-head"><strong>{m.title[+es]}</strong><b>{m.formula}</b></div>
        <svg className="ex-graphic" viewBox="0 0 360 205" role="img" aria-label={m.formula+" · "+m.sites.slice(0,placed).join(" + ")}>
          <defs>
            {symbols.map(k=><radialGradient key={k} id={id+k} cx=".3" cy=".22" r=".79">
              <stop stopColor={atoms[k].light}/><stop offset=".45" stopColor={atoms[k].mid}/><stop offset="1" stopColor={atoms[k].dark}/>
            </radialGradient>)}
            <linearGradient id={id+"bar"} x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stopColor="#fff"/><stop offset="1" stopColor="#679dc4"/></linearGradient>
          </defs>
          <g fill="none" stroke="#5daac7" opacity=".4">
            <ellipse cx="180" cy="97" rx="161" ry="67" transform="rotate(-13 180 97)" strokeDasharray="3 6"/>
            <ellipse cx="180" cy="97" rx="161" ry="67" transform="rotate(13 180 97)"/>
          </g>
          {points.slice(1).map(([x,y],i)=>{
            const [cx,cy]=points[0],angle=Math.atan2(y-cy,x-cx)*180/Math.PI;
            return <g key={i} transform={`translate(${cx} ${cy}) rotate(${angle})`}>
              {Array.from({length:m.bonds},(_,k)=>{
                const dy=(k-(m.bonds-1)/2)*13;
                return <rect key={k} width={Math.hypot(x-cx,y-cy)} y={dy-4.5} height={9}
                  fill={i+1<placed?"url(#"+id+"bar)":"#5684aa"}/>;
              })}
            </g>;
          })}
          {points.map(([x,y],i)=>{
            const key=m.sites[i],r=key==="H"?30:40,filled=i<placed;
            return <g key={m.formula+i} transform={`translate(${x} ${y})`}>
              <circle r={r+5} fill={filled?atoms[key].mid:"#a5e4ff"} opacity=".12"/>
              <circle className={filled?"ex-pop":""} key={String(filled)} r={r} fill={filled?"url(#"+id+key+")":"#142e51"}
                stroke={filled?atoms[key].light:"#a5e4ff"} strokeWidth={filled?1:2.5} strokeDasharray={filled?undefined:"5 5"}/>
              {filled&&<ellipse cx={-r*.32} cy={-r*.58} rx={r*.23} ry={r*.105} fill="white" opacity=".7" transform="rotate(-22)"/>}
              <text textAnchor="middle" y="10" fill={!filled?"#c2e7ff":key==="H"?"#183357":"white"} fontSize="31" fontWeight="900">{filled?key:"?"}</text>
            </g>;
          })}
        </svg>
        <div className="ex-status" role="status">
          <b>{placed}/{m.sites.length} {t("atoms","átomos")}</b>
          <span>{done?t("✓ Complete","✓ Completo"):m.sites.slice(0,placed).join(" + ")}</span>
        </div>
      </div>
    </div>
    <div className="ex-controls">
      <h3>{done?t("You built ","Armaste ")+m.formula:t("Which atom comes next?","¿Qué átomo sigue?")}</h3>
      <div className="ex-atoms">
        {symbols.map(k=><button key={k} type="button" disabled={done} data-add-atom={k} onClick={()=>add(k)} aria-invalid={wrong===k}>
          <b style={{background:`radial-gradient(circle at 30% 20%, ${atoms[k].light}, ${atoms[k].mid} 42%, ${atoms[k].dark})`,color:k==="H"?"#142f54":"white"}}>{k}</b>
          {atoms[k].name[+es]}
        </button>)}
      </div>
      <div role="status" className={"ex-fact"+(wrong?" ex-hint":"")}>
        {done?m.fact[+es]:wrong? t("Read the formula. Which atom do you still need?","Lee la fórmula. ¿Qué átomo falta todavía?"):
          t("Tap to add one atom. A small number tells you how many atoms of the preceding element are needed.","Toca para agregar un átomo. El número pequeño indica cuántos átomos del elemento anterior se necesitan.")}
      </div>
      <div className="ex-choice">
        <button type="button" disabled={placed===1&&!wrong} onClick={()=>{setWrong(null);setPlaced(Math.max(1,placed-1));}}>{t("Undo","Deshacer")}</button>
        <button type="button" className="ex-next" onClick={()=>reset((index+1)%molecules.length)}>{t("Next model","Otro modelo")} ›</button>
      </div>
      <ElementLinks {...props} links={[...new Set(m.sites)].map(k=>atoms[k])}/>
    </div>
  </div>;
}

const labels={
  solid:["Solid","Sólido"],liquid:["Liquid","Líquido"],gas:["Gas","Gas"],
  fusion:["Solid + liquid","Sólido + líquido"],boiling:["Liquid + gas","Líquido + gas"],
};
const explanations={
  solid:["Particles jiggle in fixed places. The solid keeps its shape.","Las partículas vibran en su sitio. El sólido mantiene su forma."],
  fusion:["At the melting point, solid and liquid can be together.","En el punto de fusión pueden estar juntos el sólido y el líquido."],
  liquid:["Particles stay close but slide past each other. A liquid can flow.","Las partículas siguen cerca, pero se deslizan entre sí. Un líquido puede fluir."],
  boiling:["At the boiling point, liquid and gas can be together.","En el punto de ebullición pueden estar juntos el líquido y el gas."],
  gas:["Particles spread out and move in all directions.","Las partículas se separan y se mueven en todas direcciones."],
};
type Phase=keyof typeof labels;
const degrees=(temp:number)=>(temp/10)+" °C";
const questions=["gas","solid","liquid"] as const;

function States(props:Props){
  const {es,number:n}=props,t=lang(es);
  const [index,setIndex]=useState(Math.max(0,substances.findIndex(s=>s.n.includes(n))));
  const subject=substances[index], {min,middle,max}=limits(subject);
  const [temp,setTemp]=useState(middle);
  const [trial,setTrial]=useState(0);
  const [answer,setAnswer]=useState<Phase|null>(null);
  const state=phase(subject,temp),target=[max,min,middle][trial];
  const [paused,setPaused]=useState(()=>typeof matchMedia!=="undefined"&&matchMedia("(prefers-reduced-motion:reduce)").matches);
  function change(i:number){setIndex(i);setTemp(limits(substances[i]).middle);setAnswer(null);setTrial(0);}
  function move(value:number){setTemp(value);setAnswer(null);}
  return <div className="ex-grid">
    <div className="ex-scene">
      <div className="ex-choice">
        {substances.map((o,i)=><button type="button" key={o.symbol} aria-pressed={index===i} data-substance={o.symbol} onClick={()=>change(i)}>{o.symbol}</button>)}
      </div>
      <div className="ex-display">
        <div className="ex-head"><strong>{subject.name[+es]}</strong><b>{degrees(temp)}</b></div>
        <ParticleView subject={subject} state={state} speed={.65+.7*(temp-min)/(max-min)} paused={paused} es={es}/>
        <div className="ex-status">
          <b role="status" data-state={state}>{labels[state][+es]}</b>
          <button type="button" onClick={()=>setPaused(!paused)} data-particles-play aria-pressed={!paused}>
            <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d={paused?"M2 1v14l13-7Z":"M3 1h4v14H3ZM10 1h4v14h-4Z"}/></svg>
            {paused?t("Play","Animar"):t("Pause","Pausa")}
          </button>
        </div>
      </div>
      <label className="ex-range">
        <input type="range" min={min} max={max} step={subject.step} value={temp} onChange={e=>move(+e.target.value)}
          aria-label={t("Temperature in degrees Celsius","Temperatura en grados Celsius")} aria-valuetext={degrees(temp)} data-temperature/>
        <span>{degrees(min)}</span><span>{degrees(max)}</span>
      </label>
      <div className="ex-choice ex-number">
        <button type="button" onClick={()=>move(subject.melt)} data-transition="melt">{t("Melts","Fusión")} <b>{degrees(subject.melt)}</b></button>
        <button type="button" onClick={()=>move(subject.boil)} data-transition="boil">{t("Boils","Ebullición")} <b>{degrees(subject.boil)}</b></button>
      </div>
    </div>
    <div className="ex-controls">
      <div className="ex-fact" role="status">
        {explanations[state][+es]}
        <small>{t("At sea-level pressure. Temperatures are rounded.","A la presión del nivel del mar. Temperaturas redondeadas.")}</small>
      </div>
      <h3>{t("What state at ","¿En qué estado a ")+degrees(target)+"?"}</h3>
      {!answer?<div className="ex-choice ex-predict">
        {(["solid","liquid","gas"] as const).map(key=><button type="button" key={key} data-predict-state={key}
          onClick={()=>{setAnswer(key);setTemp(target);}}>{labels[key][+es]}</button>)}
      </div>:<div role="status" className="ex-result">
        <strong>{(answer===questions[trial]?t("You got it! ","¡Acertaste! "):t("Look again. ","Mira otra vez. "))+labels[state][+es]+" · "+degrees(temp)}</strong>
        <button type="button" className="ex-next" onClick={()=>{setTrial((trial+1)%3);setAnswer(null);}}>{t("New prediction","Otra predicción")} ›</button>
      </div>}
      <p>{t("Move the temperature slider. Can you find all three states?","Mueve la temperatura. ¿Puedes encontrar los tres estados?")}</p>
      <ElementLinks {...props} links={index===0?[atoms.H,atoms.O]:[{n:subject.n[0],name:subject.name}]}/>
    </div>
  </div>;
}

type Particle={x:number;y:number;solid:boolean;gas:boolean;vx:number;vy:number};
function ParticleView({subject,state,speed,paused,es}:{subject:Substance;state:Phase;speed:number;paused:boolean;es:boolean}){
  const id=useId(), water=subject.symbol==="H₂O", pair=["O₂","N₂","H₂"].includes(subject.symbol);
  const group=useRef<SVGGElement>(null);
  const saved=useRef<{state:Phase;subject:Substance;points:Particle[];elapsed:number}|null>(null);
  const [visible,setVisible]=useState(true);
  useEffect(()=>{
    if(!group.current||typeof IntersectionObserver==="undefined")return;
    const observer=new IntersectionObserver(([e])=>setVisible(e.isIntersecting));
    observer.observe(group.current);
    return ()=>observer.disconnect();
  },[]);
  // The count stays constant in the particle magnifier. In mixed phases
  // groups occupy disjoint regions. Positions use the same units as the SVG.
  useEffect(()=>{
    const particles=Array.from(group.current!.children);
    const solidCount=state==="solid"?24:state==="fusion"?12:0;
    const gasCount=state==="gas"?24:state==="boiling"?8:0;
    const liquidCount=24-solidCount-gasCount;
    const cols=state==="fusion"?4:8,rows=Math.ceil(liquidCount/cols);
    const left=state==="fusion"?191:42;
    const top=181-rows*27;
    const cache=saved.current;
    const resume=cache?.state===state&&cache.subject===subject;
    const points=resume?cache.points:particles.map((_,i)=>{
      const solid=i<solidCount,gas=i>=24-gasCount;
      const j=solid?i:gas?i-(24-gasCount):i-solidCount;
      const count=solid?solidCount/4:gas?8:cols;
      const x=solid?(solidCount===12?59:92)+(j%count)*33+(Math.floor(j/count)%2)*12:
          gas?40+(j%8)*39+8*Math.sin(j*4):left+(j%cols)*(cols===8?39:40)+7*Math.sin(j*3.8);
      const y=solid?161-Math.floor(j/count)*31:gas?(gasCount===8?59+29*Math.cos(j*3.7):42+Math.floor(j/8)*51+15*Math.cos(j*4.7)):
          164-Math.floor(j/cols)*28+6*Math.cos(j*2.27);
      const velocity=gas?98:solid?0:26,angle=i*2.4+.32;
      return {x,y,solid,gas,vx:velocity*Math.cos(angle),vy:velocity*Math.sin(angle)};
    });
    let handle=0,elapsed=resume?cache.elapsed:0,last=0;
    function draw(now:number){
      if(!paused&&visible)handle=requestAnimationFrame(draw);
      if(last&&now-last<35)return;
      const dt=last?Math.min(.06,(now-last)*speed/1000):0;
      last=now;elapsed+=dt;
      points.forEach((p,i)=>{
        if(p.solid){
          particles[i].setAttribute("transform",`translate(${p.x+1.45*Math.sin(elapsed*14+i)} ${p.y+1.55*Math.cos(elapsed*18+i)}) rotate(${i*60})`);
          return;
        }
        p.x+=dt*p.vx;p.y+=dt*p.vy;
        for(let j=0;dt>0&&j<i;j++){
          const q=points[j];
          if(q.solid||q.gas!==p.gas)continue;
          const dx=q.x-p.x,dy=q.y-p.y,r=Math.hypot(dx,dy);
          if(r>=23||r<.01)continue;
          const nx=dx/r,ny=dy/r;
          const approach=(p.vx-q.vx)*nx+(p.vy-q.vy)*ny;
          if(approach>0){
            p.vx-=nx*approach;p.vy-=ny*approach;
            q.vx+=nx*approach;q.vy+=ny*approach;
          }
          p.x-=nx*(23-r)*.5;p.y-=ny*(23-r)*.5;
          q.x+=nx*(23-r)*.5;q.y+=ny*(23-r)*.5;
        }
        const minX=p.gas?28:left-9,minY=p.gas?25:top,maxY=p.gas&&liquidCount?101:172;
        if(p.x<minX||p.x>332){p.x=Math.min(332,Math.max(minX,p.x));p.vx*=-1;}
        if(p.y<minY||p.y>maxY){p.y=Math.min(maxY,Math.max(minY,p.y));p.vy*=-1;}
        particles[i].setAttribute("transform",`translate(${p.x} ${p.y}) rotate(${i*42+elapsed*(p.gas?70:27)})`);
      });
    }
    draw(0);
    return ()=>{
      saved.current={state,subject,points,elapsed};
      cancelAnimationFrame(handle);
    };
  },[state,paused,subject,speed,visible]);
  return <svg className="ex-graphic" viewBox="0 0 360 199" role="img" aria-label={subject.symbol+" · "+labels[state][+es]}>
    <defs>
      <radialGradient id={id+"dot"} cx=".27" cy=".24" r=".82">
        <stop stopColor="#fff"/><stop offset=".45" stopColor={water?"#ff657c":subject.color}/>
        <stop offset="1" stopColor={water?"#a51f48":"#284885"}/>
      </radialGradient>
      <g id={id+"particle"}>
        {water&&<><circle cx="-7.9" cy="6.1" r="5" fill="white"/><circle cx="7.9" cy="6.1" r="5" fill="white"/></>}
        {pair?<><circle cx="-5" r="6" fill={"url(#"+id+"dot)"} stroke={subject.color}/><circle cx="5" r="6" fill={"url(#"+id+"dot)"} stroke={subject.color}/></>:<circle cy={water?-1:0} r={water?8:10.5} fill={"url(#"+id+"dot)"} stroke={water?"#ffb9c7":subject.color} strokeWidth=".8"/>}
      </g>
    </defs>
    <rect x="11" y="9" width="338" height="179" rx="18" stroke="#7dddfd" fill="#081933" fillOpacity=".49" strokeOpacity=".48"/>
    <g ref={group}>{Array.from({length:24},(_,i)=><use key={i} href={"#"+id+"particle"}/>)}</g>
  </svg>;
}

function FloatLab(props:Props){
  const {es,number:n}=props,t=lang(es);
  const [index,setIndex]=useState(Math.max(0,metals.findIndex(m=>m.n===n)));
  const [volume,setVolume]=useState(6);
  const [prediction,setPrediction]=useState<{guess:boolean;volume:number}|null>(null);
  const metal=metals[index],tested=prediction!==null;
  const {density,floats,fraction}=flotation(metal.density,volume);
  const id=useId();
  function outcome(value:boolean){return value?t("Floats","Flota"):t("Sinks","Se hunde");}
  return <div className="ex-grid">
    <div className="ex-scene">
      <div className="ex-choice">
        {metals.map((m,i)=><button type="button" aria-pressed={i===index} key={m.symbol} data-metal={m.symbol} onClick={()=>{setIndex(i);setPrediction(null);}}>{m.symbol}</button>)}
      </div>
      <div className="ex-display">
        <div className="ex-head"><strong>{metal.name[+es]}</strong><b>{metal.density} g {t("each","c/u")}</b></div>
        <svg className="ex-graphic" viewBox="0 0 360 241" role="img" aria-label={t("Two equal masses of ","Dos masas iguales de ")+metal.name[+es]+(tested?". A "+outcome(false)+". B "+outcome(floats):"")}>
          <defs>
            <linearGradient id={id+"water"} x1="0" y1="0" x2="0" y2="1">
              <stop stopColor="#1ba6c6"/><stop offset="1" stopColor="#175394"/>
            </linearGradient>
            <linearGradient id={id+"metal"} x1="0" y1="0" x2=".93" y2="1">
              <stop stopColor={metal.color}/><stop offset=".28" stopColor="#f8f8f8"/>
              <stop offset=".6" stopColor={metal.color}/><stop offset="1" stopColor={metal.color}/>
            </linearGradient>
          </defs>
          <path d="M14 124H346V205Q346 225 326 225H34Q14 225 14 205Z" fill={"url(#"+id+"water)"}/>
          <path d="M14 83V205Q14 225 34 225H326Q346 225 346 205V83" fill="none" stroke="#b5efff" strokeWidth="3" strokeLinecap="round"/>
          <path d="M179 19V219" stroke="#9be8ff" strokeOpacity=".48" strokeDasharray="4 6"/>
          {Array.from({length:15},(_,i)=><circle key={i} cx={23+(i*71)%304} cy={135+(i*51)%81} r={i%3+1.6} fill="none" stroke="#e1faff" opacity=".36"/>)}
          {([1,volume]).map((v,i)=>{
            const side=22*Math.cbrt(v),dx=side*.19,x=(i?264:89)-side*.5-dx*.5;
            const y=!tested?103-side:i&&floats?124-side*(1-fraction):222-side;
            return <g key={i}>
              <text x={i?264:89} y="21" textAnchor="middle" fontSize="18" fill="white" fontWeight="900">{i?"B":"A"} · {v} cm³</text>
              <g className="ex-cube" style={{transform:`translate(${x}px,${y}px)`}}>
                <path d={`M0 0l${dx} ${-dx} h${side} l${-dx} ${dx}Z`} fill={metal.color} stroke="#fff" strokeWidth="1"/>
                <path d={`M${side} 0l${dx} ${-dx} v${side} l${-dx} ${dx}Z`} fill={metal.color} stroke="#101e4277" strokeWidth="1" style={{filter:"brightness(.72)"}}/>
                <rect width={side} height={side} fill={"url(#"+id+"metal)"} stroke="white"/>
                {i===1&&<rect x={side*.13} y={side*.13} width={side*.74} height={side*.74} fill="#daeafa" stroke="#384e6b" strokeWidth="1.3" strokeDasharray="4 3"/>}
                <text x={side*.5} y={side*.5+5.5} fontSize="15" fontWeight="950" fill="#182e4f" textAnchor="middle">{i?"B":"A"}</text>
              </g>
            </g>;
          })}
          <path d="M15 124H345" stroke="#abffff" strokeWidth="2" strokeLinecap="round" opacity=".72"/>
        </svg>
        <div className="ex-status">
          <b>A · {tested?outcome(false):t("Solid","Macizo")}</b><b>B · {tested?outcome(floats):t("Hollow","Hueco")}</b>
        </div>
      </div>
      <label className="ex-range">
        <span>{t("Size of box B","Tamaño de la caja B")}</span><strong>{volume} cm³</strong>
        <input type="range" min={2} max={24} value={volume} data-volume aria-valuetext={volume+" cm³"} onChange={e=>setVolume(+e.target.value)}/>
      </label>
    </div>
    <div className="ex-controls">
      <h3>{tested?t("Same mass, different sizes","Misma masa, distinto tamaño"):t("Will box B float in water?","¿Flotará la caja B en el agua?")}</h3>
      {!tested?<p>{t("Both cubes have the same amount of metal. A is solid. B is a sealed box with air inside. Make your prediction to drop them.","Los dos cubos tienen la misma cantidad de metal. A es macizo. B es una caja cerrada con aire. Elige para soltarlos.")}</p>:
        <div role="status" className="ex-fact">
          <strong data-floats={floats}>{t("Box B","Caja B")} · {outcome(floats)}</strong>
          {floats?t("B is big enough to push aside its own mass in water before it goes under. Shrink it. Can you make it sink?",
           "B puede desplazar su propia masa de agua sin sumergirse por completo. Hazla más pequeña. ¿Se hunde?"):
           t("B is still too dense. Make it bigger with the same metal until its average density is less than water’s.",
           "B aún es demasiado densa. Agrándala con el mismo metal hasta que su densidad media sea menor que la del agua.")}
        </div>}
      {!tested?<div className="ex-choice ex-predict">
        {[true,false].map(value=><button type="button" key={String(value)} data-predict-float={value} onClick={()=>setPrediction({guess:value,volume})}>{outcome(value)}</button>)}
      </div>:<p>{t("Your prediction at ","Tu predicción a ")}{prediction.volume} cm³ · {outcome(prediction.guess)}<br/>
        {t("Result at ","Resultado a ")}{prediction.volume} cm³ · {outcome(flotation(metal.density,prediction.volume).floats)}</p>}
      <dl className="ex-density">
        <dt>{t("Water","Agua")}</dt><dd>1 g/cm³</dd>
        <dt>{t("Solid A","Macizo A")}</dt><dd>{metal.density} g/cm³</dd>
        <dt>{t("Box B","Caja B")}</dt><dd>{Number(density.toFixed(3))} g/cm³</dd>
      </dl>
      <p>{t("Density = mass ÷ volume. We ignore the tiny mass of the air inside.","Densidad = masa ÷ volumen. No contamos la pequeña masa del aire de adentro.")}</p>
      {tested&&<button type="button" className="ex-next" onClick={()=>setPrediction(null)}>{t("Lift and try again","Subir y repetir")} ↺</button>}
      <ElementLinks {...props} links={[metal]}/>
    </div>
  </div>;
}
