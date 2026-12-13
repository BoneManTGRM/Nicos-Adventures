import {useEffect,useRef,useState,type CSSProperties} from 'react';
import {GROUPS,PARTS,PALETTES,ROUTES,copy,type Copy} from './catalog';
import {buyPart,equipPart,finishDrive,normalizeBuild,type Build,type Drive} from './save';
import {carStats,has} from './carPhysics';
import {partArt} from './carArt';
import ImpactBench from './ImpactBench';
import GarageStand from './GarageStand';
import {garageArtUrl,illustratedPart,routeArtwork,waitForPart} from './garageArtwork';
import {useGameSave} from './useGameSave';
import './creative-games.css';
import './truck-upgrade.css';
import TruckDriveStage from './TruckDriveStage';
import './garage-studio.css';
import './truck-rally.css';
import {routeTrials} from './truckChallenges';
import {findGarageParts,startGarageAttempt,GARAGE_PROJECTS,type PartFilter} from './garageExperience';
const clone=<T,>(v:T):T=>structuredClone(v);
function PartPicture({id,paint=0}:{id:number;paint?:number}){
 const ref=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
  const c=ref.current?.getContext('2d');if(!c)return;
  let mounted=true;
  const draw=()=>{
   if(!mounted)return;
   c.clearRect(0,0,260,156);
   const group=Math.floor((id-1)/10);
   const w=group===1?133:group===7?249:190, h=group===1?133:group===7?111:139;
   if(!illustratedPart(c,id,paint,(260-w)/2,(156-h)/2,w,h))partArt(c,id,130,87,1.15,0,paint);
  };
  draw();void waitForPart(id,paint)?.then(draw);
  return()=>{mounted=false;};
 },[id,paint]);
 return <canvas ref={ref} width="260" height="156" aria-hidden="true"/>;
}
export default function MonsterGarage({close}:{close:()=>void}){
 const {profile,games,setGarage,saveState}=useGameSave(),g=games.garage,lang=profile.language,es=lang==='es-MX';
 const [group,setGroup]=useState(1),[selected,setSelected]=useState(()=>g.build.parts[1]),[extra,setExtra]=useState(false),[route,setRoute]=useState(0),[drive,setDrive]=useState<Drive|null>(null),[scene,setScene]=useState(0),[message,setMessage]=useState<Copy|null>(null);
 const token=useRef(0),launching=useRef(false);
 const [query,setQuery]=useState(''),[filter,setFilter]=useState<PartFilter>('all');
 useEffect(()=>{launching.current=false;},[scene]);
 const latest=useRef<Drive|null>(null),part=PARTS[selected-1],owned=g.owned.includes(selected),target=PARTS[g.target-1];
 const previewParts=[...g.build.parts];if(part)previewParts[group===4&&extra?10:group===6&&extra?11:part.group]=selected;
 const preview=normalizeBuild({...g.build,parts:previewParts},PARTS.map(p=>p.id)),stats=carStats(preview);
 const edit=(patch:Partial<Build>)=>setGarage(current=>({...current,build:normalizeBuild({...current.build,...patch},current.owned)}));
 const showDrive=(r:Drive)=>{token.current++;latest.current=r;setDrive(r);setScene(token.current);setMessage(null);window.scrollTo({top:0,behavior:'auto'});};
 const begin=(practice=false,trial=false,previous:Drive|null=null,recovery=false)=>{
  if(launching.current)return;launching.current=true;
  const options={build:previous?.build??(trial?preview:g.build),track:previous?.track??route,practice,trial,previous,recovery};
  const prepared=startGarageAttempt(g,options);
  if(!trial)setGarage(current=>startGarageAttempt(current,{...options,seed:prepared.run.sky?.seed}).garage);
  showDrive(prepared.run);
 };
 const bank=(r:Drive|null=latest.current)=>{if(r&&r.id>0)setGarage(current=>finishDrive(current,r));token.current++;setDrive(null);latest.current=null;};
 const checkpoint=(r:Drive,origin:number)=>{if(token.current!==origin)return;latest.current=r;if(r.id>0)setGarage(current=>r.id===current.sequence&&r.id>current.paidThrough?{...current,resume:r}:current);};
 const back=()=>{bank();close();};

 const [inspecting,inspect]=useState(false),[savedName,setSavedName]=useState('');
 const detail=useRef<HTMLElement>(null);
 const matches=findGarageParts(g,group,query,filter);
 const selectedIndex=matches.findIndex(p=>p.id===selected);
 const previewing=!g.build.parts.includes(selected);
 const jumpTo=(id:string)=>{
  const el=document.getElementById(id);
  el?.scrollIntoView({block:'start'});
  el?.focus({preventScroll:true});
 };
 // On narrow phones, show the actions directly underneath the tapped row.
 useEffect(()=>{
  if(inspecting&&detail.current&&window.matchMedia('(max-width: 760px)').matches){
   detail.current.scrollIntoView({block:'nearest'});
  }
 },[inspecting,selected]);
 const choose=(id:number)=>{
  setSelected(id);setGroup(PARTS[id-1].group);setMessage(null);
  if(PARTS[id-1].group!==group)setExtra(false);
  inspect(true);
 };
 return <section className="cg-shell cg-garage" id="mg-truck" tabIndex={-1} data-testid="monster-garage">
 <header className="cg-topbar">
   <button type="button" onClick={back} aria-label={es?'Volver a la sala de juegos':'Back to Arcade'}>← {es?'Juegos':'Arcade'}</button>
   <h2>{es?'Taller de Nico':'Nico’s Truck Workshop'}</h2>
   <div className="cg-wallet">
     <svg viewBox="0 0 32 34" width="25" height="27" aria-hidden="true">
       <path d="M16 2 29 9.5V25L16 32 3 25V9.5Z" fill="#ab5a1a" stroke="#6c3414" strokeWidth="2"/>
       <path d="M16 1 29 8V22L16 29 3 22V8Z" fill="#ffbd50" stroke="#ffe490" strokeWidth="2"/>
       <path d="M16 8 22 11V19L16 22 10 19V11Z" fill="#573424" stroke="#ffeaa0" strokeWidth="2"/>
     </svg>
     <strong data-testid="garage-bolts">{g.bolts}</strong><small>{es?'tornillos':'bolts'}</small>
   </div>
 </header>
 {saveState.status==='error'&&<p role="alert" className="cg-save-error">{es?'No se pudo guardar en este navegador. No cierres antes de respaldar tu perfil.':'This browser could not save. Back up your profile before closing.'}</p>}
 {drive?<><TruckDriveStage key={scene} initial={drive} language={lang} muted={g.muted} onMute={()=>setGarage(current=>({...current,muted:!current.muted}))} best={g.best[drive.track]} onSample={r=>{if(token.current===scene)latest.current=r;}} onCheckpoint={r=>checkpoint(r,scene)} onEnd={r=>{if(token.current===scene&&r.id>0)setGarage(current=>finishDrive(current,r));}} onReturn={r=>bank(r)} onRetry={r=>begin(r.practice,r.id===0,r)} onRecover={r=>begin(r.practice,r.id===0,r,true)}/>{g.last&&drive.id>0&&g.paidThrough===drive.id&&<div className="cg-receipt" role="status">{es?'Ganaste':'Earned'} <strong>{g.last.bolts+g.last.bonus+g.last.challenge} {es?'tornillos':'bolts'}</strong> · {g.last.bolts} {es?'por distancia':'distance'} + {g.last.bonus} {es?'por récord':'personal best'} + {g.last.challenge} {es?'por retos':'challenges'}</div>}</>:<>
 {g.resume&&<div className="cg-resume"><span>{es?'Tienes un recorrido guardado':'You have a saved drive'} · {Math.floor(g.resume.distance)} m</span><button type="button" className="cg-primary" onClick={()=>{showDrive(clone(g.resume!));}}>{es?'Continuar recorrido':'Resume drive'}</button><button type="button" onClick={()=>setGarage(current=>current.resume?finishDrive(current,current.resume):current)}>{es?'Cobrar y reconstruir':'Bank & rebuild'}</button></div>}
 {g.last&&<div className="cg-receipt" role="status"><strong>+{g.last.bolts+g.last.bonus+g.last.challenge} {es?'tornillos':'bolts'}</strong><span>{g.last.distance} m · {es?'Todas tus piezas siguen contigo.':'Every part is still yours.'}</span></div>}

 <div className="cg-workbench">
  <div className="cg-preview">
    <GarageStand build={preview} language={lang} muted={g.muted}/>
    <div className="cg-preview-caption">
      {previewing&&<span>{es?'Vista previa':'Preview'}</span>}
      <strong>{g.build.name}</strong>
    </div>
    <div className="cg-paint-row">
     {PALETTES.map(([color],i)=><button key={color} type="button" className="cg-swatch" style={{'--swatch':color} as CSSProperties} aria-label={`${es?'Pintura':'Paint'} ${i+1}`} aria-pressed={g.build.paint===i} onClick={()=>edit({paint:i})}/>)}
     <label>
       <span className="mg-pilot" aria-hidden="true" style={{backgroundImage:`url(${garageArtUrl('wheels')})`, backgroundPosition:`${g.build.driver*25}% 100%`}}/>
       <span className="mg-sr">{es?'Piloto':'Driver'}</span>
       <select value={g.build.driver} onChange={e=>edit({driver:Number(e.target.value)})}>
         {['Moss','Nova','Aqua','Ember'].map((name,i)=><option key={name} value={i}>{name}</option>)}
       </select>
     </label>
    </div>
    {previewing&&<div className="cg-preview-warning">
      <span>{es?'Vista previa. Manejarás tu auto guardado.':'Preview only. Driving uses your saved truck.'}</span>
      <button type="button" onClick={()=>{setGroup(1);setSelected(g.build.parts[1]);inspect(false);}}>{es?'Ver mi auto':'Show my car'}</button>
    </div>}
  </div>
  <aside className="cg-build-panel">
    <div className="mg-launch-panel" style={{backgroundImage:`linear-gradient(90deg,#101e2de8,#1219232b),url(${garageArtUrl(routeArtwork[route])})`}}>
      <label className="mg-route">
        <span>{es?'Ruta':'Route'} · {es?'Récord':'Best'} {g.best[route]} m</span>
        <select value={route} onChange={e=>setRoute(Number(e.target.value))}>
          {ROUTES.map((r,i)=><option key={i} value={i}>{r[lang]}</option>)}
        </select>
      </label>
      <button type="button" className="cg-primary cg-launch" data-testid="garage-drive" onClick={()=>begin()}>
        <svg viewBox="0 0 26 24" width="25" height="23" aria-hidden="true">
          <path d="M3 22 7 2M7 3Q11 0 16 3T25 3L22 15Q17 17 13 14T5 15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          <path d="M7 3 13 2 12 8 6 9ZM12 8 18 10 17 16 11 13ZM19 4 25 3 23 9 18 10Z" fill="currentColor"/>
        </svg>
        {es?'Manejar':'Drive'}
      </button>
      <button type="button" className="mg-practice" onClick={()=>begin(true)}>{es?'Pista de práctica':'Practice track'}</button>
    </div>
    <section className="mg-trials" aria-label={es?'Retos de la ruta':'Route challenges'}>
      <strong>{es?'Estrellas de la ruta':'Route stars'}</strong>
      <div>{routeTrials(route).map(trial=>{
        const earned=g.goals.includes(trial.id);
        return <span key={trial.id} data-earned={earned}>
          <b aria-hidden="true">{earned?'★':'☆'}</b>
          <span className="mg-sr">{earned?(es?'Ganada':'Earned'):(es?'Por ganar':'Open')}</span>
          {trial[lang]}
        </span>;
      })}</div>
      <p>{es?'Acelera para romper obstáculos o salta por los aros dorados. Cada aro vale 8 tornillos.':'Hold gas to smash obstacles or jump through gold rings. Each ring earns 8 bolts.'}</p>
      <ImpactBench es={es} muted={g.muted}/>
    </section>
    <div className="mg-tuning" id="mg-tuning" tabIndex={-1}>
      <div className="mg-section-title"><h3>{es?'Ajustes del auto':'Tune your truck'}</h3>
        <button type="button" onClick={()=>jumpTo('mg-truck')}>↑ {es?'Ver auto':'View truck'}</button>
      </div>
      <label>{es?'Nombre del auto':'Car name'}<input maxLength={26} value={g.build.name} onChange={e=>edit({name:e.target.value})}/></label>
      <div className="cg-meter"><span>{es?'Potencia':'Power'}</span><meter min="0" max="650" value={stats.power}/><span>{es?'Peso':'Weight'}</span><meter min="0" max="50" value={stats.mass}/><span>{es?'Agarre':'Grip'}</span><meter min="0" max="1.4" value={stats.grip}/></div><label>{es?'Distancia entre ruedas':'Wheel spacing'}<input aria-label={es?'Distancia entre ruedas':'Wheel spacing'} type="range" min=".75" max="1.35" step=".05" value={g.build.span} onChange={e=>edit({span:Number(e.target.value)})}/></label>
      <label>{es?'Posición del motor: atrás ↔ adelante':'Engine position: rear ↔ front'}<input type="range" min="-.7" max=".7" step=".1" value={g.build.engineX} onChange={e=>edit({engineX:Number(e.target.value)})}/></label>
      <label>{es?'Altura del motor: arriba ↔ abajo':'Engine height: high ↔ low'}<input type="range" min="-.4" max=".5" step=".1" value={g.build.engineY} onChange={e=>edit({engineY:Number(e.target.value)})}/></label>
      <button type="button" onClick={()=>{setGarage(current=>({...current,blueprints:[clone(current.build),...current.blueprints.filter(b=>b.name!==current.build.name)].slice(0,8)}));setSavedName(g.build.name);}}>{es?'Guardar diseño':'Save blueprint'}</button>
      {savedName&&<div role="status" className="mg-save-note">{es?'Diseño guardado':'Blueprint saved'} · {savedName}</div>}
      {g.blueprints.length>0&&<section className="cg-blueprints"><h3>{es?'Mis diseños':'My blueprints'}</h3><div>{g.blueprints.map((b,i)=><button type="button" key={`${b.name}-${i}`} onClick={()=>{edit(b);setSelected(b.parts[1]);setGroup(1);setMessage(null);setSavedName('');inspect(false);}}><span>{String(i+1).padStart(2,'0')}</span><strong>{b.name}</strong><small>{es?'Cargar diseño':'Load build'} →</small></button>)}</div></section>}

    </div>
  </aside>
  <section className="mg-parts" aria-labelledby="mg-parts-title">
   <div className="mg-section-title">
    <h3 id="mg-parts-title">{es?'Piezas':'Parts'} <span>{g.owned.length}/100</span></h3>
    <button type="button" onClick={()=>jumpTo('mg-tuning')}>
      <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
       <path d="M2 5h4m4 0h8M2 15h8m4 0h4"/><circle cx="8" cy="5" r="2.5"/><circle cx="12" cy="15" r="2.5"/>
      </svg>
      {es?'Ajustes':'Tune'}
    </button>
    <button type="button" onClick={()=>jumpTo('mg-goals')}>{es?'Metas':'Goals'} ↓</button>
   </div>
   <div className="cg-categories" role="group" aria-label={es?'Tipos de piezas':'Part categories'}>
    {GROUPS.map((name,i)=><button key={i} type="button" aria-pressed={group===i}
      onClick={()=>{setGroup(i);setSelected(g.build.parts[i]||i*10+1);setExtra(false);setQuery('');setMessage(null);inspect(false);}}>
      {name[lang]}
    </button>)}
   </div>
   <div className="cg-parts-filter">
    <label><span className="mg-sr">{es?'Buscar piezas':'Find parts'}</span>
     <input type="search" data-testid="garage-part-search" value={query} placeholder={es?'Buscar…':'Search…'} onChange={e=>{setQuery(e.target.value);inspect(false);}}/>
    </label>
    <div className="cg-filter-buttons">{(['all','owned','affordable'] as const).map((value,i)=>
      <button type="button" key={value} data-parts-filter={value} aria-pressed={filter===value}
       aria-label={(es?['Todas las piezas','Mis piezas','Puedo desbloquear']:['All parts','My parts','Can unlock'])[i]}
       onClick={()=>{setFilter(value);inspect(false);}}>
        {(es?['Todas','Mías','Comprar']:['All','Owned','Can buy'])[i]}
      </button>)}
    </div>
   </div>
   <div className="cg-shop-layout">
    <div className="cg-part-grid">
     {matches.map(p=><button type="button" className={`cg-part-card ${selected===p.id?'is-selected':''}`} key={p.id}
       data-part-id={p.id} aria-pressed={selected===p.id} onClick={()=>choose(p.id)}>
       <PartPicture id={p.id} paint={g.build.paint}/>
       <strong>{p.name[lang]}</strong>
       <small>{g.owned.includes(p.id)?(g.build.parts.includes(p.id)?(es?'✓ Instalada':'✓ Equipped'):(es?'Tuya':'Owned')):`⬡ ${p.price}`}</small>
     </button>)}
     {matches.length===0&&<p className="cg-empty-parts">{es?'Prueba otra categoría o muestra todas las piezas.':'Try another category or show all parts.'}</p>}
    </div>
    <aside className="cg-part-detail" ref={detail} data-inspecting={inspecting} style={{'--row':Math.floor(selectedIndex/3)+2} as CSSProperties}>
      <PartPicture id={selected} paint={g.build.paint}/>
      <h3>{part.name[lang]}</h3><p>{part.description[lang]}</p>
{(group===4||group===6)&&<label className="cg-inline-check"><input type="checkbox" checked={extra} onChange={e=>setExtra(e.target.checked)}/>{es?'Usar segundo espacio':'Use second slot'}</label>}{owned?<button type="button" className="cg-primary" onClick={()=>{setGarage(current=>equipPart(current,selected,extra));setMessage(copy('Part fitted.','Pieza instalada.'));}}>{es?'Instalar pieza':'Fit this part'}</button>:<><button type="button" className="cg-primary" data-testid="buy-garage-part" disabled={g.bolts<part.price} onClick={()=>{setGarage(current=>buyPart(current,selected));setMessage(copy('This part is yours to keep!','¡La pieza es tuya para siempre!'));}}>{es?'Desbloquear':'Unlock'} · ⬡ {part.price}</button>
      <button type="button" onClick={()=>{setGarage(current=>({...current,target:selected}));setMessage(copy('New target selected.','Nueva meta elegida.'));}}>{es?'Elegir como meta':'Make this my goal'}</button>
      <button type="button" onClick={()=>begin(true,true)}>{es?'Probar gratis':'Free test drive'}</button>
      </>}{[4,5,6,10,11].includes(group)&&g.build.parts[group]!==0&&<button type="button" onClick={()=>{const parts=[...g.build.parts];parts[extra&&group===4?10:extra&&group===6?11:group]=0;edit({parts});}}>{es?'Quitar del auto':'Remove from car'}</button>}
      {selected===69&&!has(g.build,68)&&<p>{es?'Instala el enganche tortuga en el otro espacio de aventura para remolcar.':'Fit the Turtle Tow Hitch in the other adventure slot to tow.'}</p>}

      {message&&<div role="status" className="mg-save-note">{message[lang]}</div>}
      <button type="button" className="mg-see-truck" onClick={()=>jumpTo('mg-truck')}>↑ {es?'Ver auto':'View truck'}</button>
    </aside>
   </div>
  </section>
 </div>
 <div id="mg-goals" tabIndex={-1}>
 {target&&!g.owned.includes(target.id)&&<div className="cg-target"><div><small>{es?'MI PRÓXIMA PIEZA':'MY NEXT PART'}</small><strong>{target.name[lang]}</strong></div><progress value={Math.min(g.bolts,target.price)} max={target.price}/><span>{Math.min(g.bolts,target.price)} / {target.price}</span></div>}
 <section className="cg-next-projects" aria-label={es?'Próximos proyectos':'Next projects'}><h3>{es?'Tu próxima aventura':'Your next adventure'}</h3><p>{es?'Premios permanentes. Gana tornillos probando nuevas ideas, sin límites de tiempo.':'Permanent rewards. Earn bolts by trying new ideas, with no time limits.'}</p><div className="cg-project-cards">{GARAGE_PROJECTS.filter(p=>!g.goals.includes(p.id)).slice(0,3).map(p=><article key={p.id}><strong>{p.title[lang]}</strong><p>{p.task[lang]}</p><span>+{p.reward} {es?'tornillos':'bolts'}</span></article>)}{GARAGE_PROJECTS.every(p=>g.goals.includes(p.id))&&<p>{es?'¡Proyectos completos! Sigue construyendo y mejorando tus récords.':'All projects complete! Keep building and beating your own records.'}</p>}</div></section>
 <details className="cg-projects"><summary>{es?'Proyectos del taller y premios':'Garage projects & rewards'}</summary><p>{es?'Una vez cada uno: 50 m (+20), 150 m (+30), 300 m (+40), salto aterrizado de 8 m (+25), tres aterrizajes (+25), entregar un paquete a 100 m (+30), llegar a 100 m sin perder ruedas (+20).':'Once each: 50 m (+20), 150 m (+30), 300 m (+40), land an 8 m jump (+25), three landings (+25), deliver a parcel at 100 m (+30), reach 100 m without losing a wheel (+20).'}</p><p>{es?'Cada recorrido también da un tornillo por cada 5 metros. Un récord nuevo da 10 más. La práctica no da premios.':'Each drive also earns one bolt per 5 meters. A new personal best adds 10. Practice never pays rewards.'}</p></details>
</div>
 <p className="cg-help">{es?'Progreso local en este perfil. Exporta un respaldo desde Ajustes. Física simplificada de juguete; no es un simulador de ingeniería.':'Progress is local to this profile. Export a backup from Settings. Simplified toy physics, not an engineering simulator.'}</p>
 </>}
 </section>;
}
