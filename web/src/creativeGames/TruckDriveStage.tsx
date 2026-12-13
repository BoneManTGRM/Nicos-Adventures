import {useEffect,useRef,useState} from 'react';
import type {Language} from '../types';
import type {Drive} from './save';
import {carStats,has,stepDrive} from './carPhysics';
import {truckFrame} from './truckMotion';
import {truckCamera} from './truckCamera';
import {drawTrack,clearWheelArtCache,wheelArtCacheSize} from './carArt';
import {drawSkyObjects} from './skyArt';
import SkyAlert from './SkyAlert';
import {TruckAudio} from './truckAudio';
import {COURSE_SMASH} from './smashObjects';
import {courseSection} from './survival';
import {HoldButton,clearHeld,useHeldControls,useReducedMotion} from './controls';
import {landingFeedback,nextRampDistance,runHint,wheelsRemaining} from './garageExperience';
import {recordFrame} from './truckRenderQuality';
import './truck-upgrade.css';
import {RING_GATES,routeScores,routeTrials} from './truckChallenges';

type Props={muted:boolean;onMute:()=>void;onRecover:(r:Drive)=>void;initial:Drive;language:Language;best:number;onSample:(r:Drive)=>void;onCheckpoint:(r:Drive)=>void;onEnd:(r:Drive)=>void;onReturn:(r:Drive)=>void;onRetry:(r:Drive)=>void};
const copy=(run:Drive)=>structuredClone(run);
function jumpWindow(r:Drive) {
  if(!r.contacts||r.vx<75||r.t-(r.survival?.jumpAt??-100)<1||r.sky?.active)return false;
  return RING_GATES.some(o=>!r.smash?.cleared.includes(o.id)&&!r.survival?.rings.includes(o.id)
    &&o.x-r.x>r.vx*.36&&o.x-r.x<r.vx*.82);
}
const snapshot=(r:Drive)=>({scores:routeScores(r),ready:jumpWindow(r),ringAge:r.t-(r.survival?.ringAt??-100),health:Math.ceil(r.survival?.health??100),shield:r.survival?.shield??false,protection:Math.max(0,Math.ceil((r.survival?.protectedUntil??0)-r.t)),combo:r.survival?.combo??0,comboAwards:r.survival?.comboAwards??0,near:r.survival?.nearMisses.length??0,stunts:r.survival?.stunts.length??0,checkpoint:r.survival?.checkpoint??0,stuck:r.survival?.stuck??0,reason:r.reason,reward:r.practice?0:(r.smash?.bolts??0)+(r.survival?.reward??0),smashIds:r.smash?.cleared.join(',')??'',smashBolts:r.smash?.bolts??0,elapsed:r.t,distance:Math.floor(r.distance),jump:Math.floor(r.bestJump),broken:r.broken.length,ended:r.ended,charge:Math.floor(r.boostCharge??100),boosting:r.boostActive===true,x:r.x,air:r.air,hint:runHint(r),wheels:wheelsRemaining(r),sky:r.sky?structuredClone(r.sky):null});

/** Rendering and ephemeral feedback never own the reward ledger or save data. */
export default function TruckDriveStage(props:Props) {
  const {initial,language}=props,es=language==='es-MX';
  const canvas=useRef<HTMLCanvasElement>(null),run=useRef(copy(initial)),callbacks=useRef(props);
  callbacks.current=props;
  const recordToBeat=useRef(props.best),reduced=useReducedMotion(),pausedRef=useRef(false),endedSent=useRef(false);
  const history=useRef<Drive[]>([]),replay=useRef(-1),audio=useRef<TruckAudio|null>(null);
  const metrics=useRef({frames:0,slow:0,total:0,max:0,low:false}),resetFrameClock=useRef(true);
  const [paused,setPaused]=useState(false),[replaying,setReplaying]=useState(false),[view,setView]=useState(()=>snapshot(initial));
  const [landing,setLanding]=useState<{meters:number;until:number}|null>(null);
  const jumpPending=useRef(false);
  const requestJump=()=>{
    if(!pausedRef.current&&!run.current.ended&&replay.current<0)jumpPending.current=true;
  };
  const pause=()=>{jumpPending.current=false;resetFrameClock.current=true;clearHeld(held);pausedRef.current=true;setPaused(true);setView(snapshot(run.current));callbacks.current.onCheckpoint(copy(run.current));};
  const held=useHeldControls({ArrowRight:'gas',KeyD:'gas',ArrowLeft:'brake',KeyA:'brake',Space:'tool',ShiftLeft:'boost',ShiftRight:'boost',KeyB:'boost'},pause);
  const togglePause=()=>{jumpPending.current=false;resetFrameClock.current=true;pausedRef.current=!pausedRef.current;clearHeld(held);setPaused(pausedRef.current);setView(snapshot(run.current));callbacks.current.onCheckpoint(copy(run.current));};
  const returnToGarage=()=>{clearHeld(held);callbacks.current.onReturn(copy(run.current));};
  const retry=()=>{clearHeld(held);callbacks.current.onRetry(copy(run.current));};
  useEffect(()=>{
    const el=canvas.current,c=el?.getContext('2d',{alpha:false});if(!el||!c)return;
    audio.current=new TruckAudio();audio.current.muted=callbacks.current.muted;
    const jumpKey=(e:KeyboardEvent)=>{
      if((e.code==='ArrowUp'||e.code==='KeyJ')&&!e.altKey&&!e.ctrlKey&&!e.metaKey){
        e.preventDefault();if(!e.repeat)requestJump();
      }
    };
    window.addEventListener('keydown',jumpKey);
    const unlock=()=>audio.current?.unlock();window.addEventListener('pointerdown',unlock);window.addEventListener('keydown',unlock);
    let raf=0,last=0,accumulator=0,ui=0,save=0,sample=0;
    const previous={x:initial.x,y:initial.y,a:initial.a,t:initial.t};
    const draw=(now:number)=>{
      const reset=resetFrameClock.current;resetFrameClock.current=false;
      if(reset){
        accumulator=0;
        const r=run.current;
        previous.x=r.x;previous.y=r.y;previous.a=r.a;previous.t=r.t;
      }
      const raw=!reset&&last?Math.max(0,(now-last)/1000):0,delta=Math.min(raw,.08);last=now;
      if(raw>0&&!pausedRef.current)recordFrame(metrics.current,raw);
      if(audio.current)audio.current.muted=callbacks.current.muted;
      const low=metrics.current.low;
      const w=el.clientWidth||800,h=el.clientHeight||360;
      // Limit supersampling on big screens without dropping below CSS resolution.
      const dpr=Math.min(low||reduced.current?1:2,Math.max(1,Math.sqrt(620000/(w*h))),window.devicePixelRatio||1);
      // Keep the ground visible on a short landscape phone as well as portrait.
      const baseScale=Math.min(Math.max(.83,Math.min(1.28,w/740)),h/387);
      // Fit the first obstacle and its ring on narrow screens before rolling out.
      const roll=Math.min(1,Math.max(0,(run.current.x-90)/155));
      const openScale=Math.min(baseScale,w/516);
      const scale=reduced.current?openScale:openScale+(baseScale-openScale)*roll*roll*(3-2*roll);
      if(el.width!==Math.round(w*dpr)||el.height!==Math.round(h*dpr)){el.width=Math.round(w*dpr);el.height=Math.round(h*dpr);}
      c.setTransform(dpr*scale,0,0,dpr*scale,0,0);
      if(replay.current>=0){
        replay.current+=delta*8;
        const index=Math.min(history.current.length-1,Math.floor(replay.current));
        const frame=history.current[index]??run.current;
        const next=history.current[index+1];
        const replayFrame=next?truckFrame(frame,next,replay.current-index):frame;
        drawTrack(c,replayFrame,w/scale,h/scale,recordToBeat.current,true);
        drawSkyObjects(c,replayFrame,w/scale,h/scale,true,scale);
        if(index===history.current.length-1){replay.current=-1;setReplaying(false);}
      }else{
        const ringsBefore=run.current.survival?.rings.length??0;
        const skyPhaseBefore=run.current.sky?.active?.phase,smashBefore=run.current.smash?.cleared.length??0,shieldBefore=run.current.survival?.shield,healthBefore=run.current.survival?.health??100;
        if(!pausedRef.current){
          accumulator+=delta;let steps=0;
          while(accumulator>=1/120&&steps++<10){
            const r=run.current;
            previous.x=r.x;previous.y=r.y;previous.a=r.a;previous.t=r.t;
            const before={air:r.air,broken:[...r.broken],landings:r.landings,x:r.x,launchX:r.launchX,a:r.a,ended:r.ended};
            stepDrive(r,{gas:!!held.current.gas,brake:!!held.current.brake,tool:!!held.current.tool,boost:!!held.current.boost,jump:jumpPending.current});
            jumpPending.current=false;
            const meters=landingFeedback(before,r);
            if(meters!==null){setLanding({meters,until:r.t+2});audio.current?.play('landing');}
            accumulator-=1/120;
          }
          sample+=delta;
          if(sample>.08&&!run.current.ended){sample=0;history.current.push(copy(run.current));if(history.current.length>150)history.current.shift();}
        }
        const live=run.current;
        audio.current?.drive(live.vx,!!held.current.gas||!!held.current.boost,!!live.boostActive,!pausedRef.current&&!live.ended);
        if((live.survival?.rings.length??0)>ringsBefore)audio.current?.play('shield');
        if((live.smash?.cleared.length??0)>smashBefore){
          const object=COURSE_SMASH.find(o=>o.id===live.smash?.last);
          if(object)audio.current?.impact(object.kind);
        }
        if(skyPhaseBefore!==run.current.sky?.active?.phase&&run.current.sky?.active?.phase==='warning')audio.current?.play('warning');
        if(shieldBefore&&!run.current.survival?.shield)audio.current?.play('shield');
        if((run.current.survival?.health??100)<healthBefore)audio.current?.play('damage');
        // Show safety-critical phase changes on their simulation frame, not the next 10 Hz HUD sample.
        if(skyPhaseBefore!==run.current.sky?.active?.phase)setView(snapshot(run.current));
        const visible=run.current.ended||pausedRef.current?run.current:truckFrame(previous,run.current,accumulator*120);
        drawTrack(c,visible,w/scale,h/scale,recordToBeat.current,reduced.current||low);
        drawSkyObjects(c,visible,w/scale,h/scale,reduced.current||low,scale);
        if(run.current.boostActive&&!run.current.ended&&!reduced.current&&!low){
          const r=visible,cam=truckCamera(r,w/scale,h/scale),camera=cam.x,cy=cam.y,rear=-carStats(r.build).width-8;
          c.save();c.translate(r.x-camera,r.y-cy);c.rotate(r.a);
          c.beginPath();c.moveTo(rear,-3);c.lineTo(rear-43-Math.sin(r.t*28)*7,8);c.lineTo(rear,19);c.closePath();c.fillStyle='#ffb361bb';c.fill();
          c.beginPath();c.moveTo(rear,2);c.lineTo(rear-26,8);c.lineTo(rear,14);c.closePath();c.fillStyle='#fff0bb';c.fill();c.restore();
        }
        ui+=delta;save+=delta;
        if(ui>.1){ui=0;callbacks.current.onSample(run.current);setView(snapshot(run.current));}
        if(save>1.5){save=0;if(!run.current.ended)callbacks.current.onCheckpoint(copy(run.current));}
        if(run.current.ended&&!endedSent.current){
          endedSent.current=true;clearHeld(held);history.current.push(copy(run.current));if(history.current.length>150)history.current.shift();
          callbacks.current.onSample(run.current);callbacks.current.onEnd(copy(run.current));setView(snapshot(run.current));
        }
      }
      raf=requestAnimationFrame(draw);
    };
    raf=requestAnimationFrame(draw);
    return()=>{cancelAnimationFrame(raf);window.removeEventListener('keydown',jumpKey);clearWheelArtCache();window.removeEventListener('pointerdown',unlock);window.removeEventListener('keydown',unlock);audio.current?.close();audio.current=null;if(!run.current.ended)callbacks.current.onCheckpoint(copy(run.current));};
  },[initial.id]);
  const section=courseSection(view.distance),ramp=nextRampDistance(view.x),newBest=!initial.practice&&view.distance>recordToBeat.current;
  const tools=has(initial.build,61)||has(initial.build,62)||has(initial.build,70);
  const starCount=routeTrials(initial.track).filter((trial,i)=>view.scores[i]>=trial.target).length;
  return <div data-rings={view.scores[1]} data-art-cache={wheelArtCacheSize()} data-colliders={COURSE_SMASH.length-(run.current.smash?.cleared.length??0)} data-fragments={run.current.t-(run.current.smash?.impactAt??-100)<.75?8:0} data-sounds={audio.current?.activeCount??0} data-effects={metrics.current.low?'low':'full'} data-run-seed={run.current.sky?.seed} data-health={view.health} data-reward={view.reward} data-checkpoint={view.checkpoint} data-frame-count={metrics.current.frames} data-slow-frames={metrics.current.slow} data-frame-total={metrics.current.total} data-frame-max={metrics.current.max} data-hazards={run.current.sky?.active?1:0} data-debris={run.current.debris.length} data-history={history.current.length} data-smash-ids={view.smashIds} data-smash-bolts={view.smashBolts} data-active-seconds={view.elapsed} className="cg-drive cg-drive-v2" data-boosting={view.boosting} data-sky-id={view.sky?.active?.id??0} data-sky-duration={view.sky?.active?.warning??1.6} data-sky-safe={view.sky?.active?.safeAction??'brake'} data-sky-kind={view.sky?.active?.kind??-1} data-sky-target={view.sky?.active?.targetX??view.sky?.active?.x??0} data-sky-phase={view.sky?.active?.phase??'none'} data-sky-count={view.sky?.spawnCount??0} data-sky-hits={view.sky?.hits??0} data-sky-dodged={view.sky?.dodged??0}>
    <div className="cg-drive-hud">
      <div><small>{es?'DISTANCIA':'DISTANCE'}</small><strong data-testid="garage-distance">{view.distance}<span> m</span></strong></div>
      <div className="mg-ring-score"><small>{es?'AROS':'RINGS'}</small><strong>{view.scores[1]}<span> /{RING_GATES.length}</span></strong></div>
      <div className="cg-health"><small>{es?'SALUD':'HEALTH'} {view.shield?'◇':''}</small><strong>{view.health}<span> /100</span></strong><meter min={0} max={100} value={view.health} aria-label={es?'Salud del camión':'Truck health'}/></div>
      <div><small>{es?'PREMIOS':'REWARDS'}</small><strong>{view.reward}<span> ⬡</span></strong></div>
      <button type="button" onClick={togglePause} data-testid="garage-pause" disabled={view.ended||replaying}>{paused?(es?'Continuar':'Resume'):(es?'Pausa':'Pause')}</button>
    </div>
    <div className="cg-track-wrap">
      <div className="mg-route-progress" aria-hidden="true"><i style={{width:Math.min(100,view.distance/(initial.practice?100:10))+'%'}}/></div>
      <canvas ref={canvas} className="cg-track" role="img" aria-label={es?'Tu auto en una pista con rampas y objetos que caen después de 300 metros. Los controles están debajo.':'Your car on a ramp course with falling objects after 300 meters. Controls are below.'}/>
      {!view.ended&&!paused&&!replaying&&<SkyAlert sky={view.sky} spanish={es}/>}
      {!view.ended&&!paused&&<div className="cg-track-chips" aria-hidden="true"><span>{(es?['ROMPE Y MANEJA','ESQUIVA EL CIELO','RETO DE SALTOS']:['SMASH & DRIVE','SKY DODGE','STUNT GAUNTLET'])[section]} · {section+1}/3</span>
        {view.protection>0?<span>{es?'PROTECCIÓN':'PROTECTION'} {view.protection}s</span>:view.combo>=2?<span>{es?'COMBO':'COMBO'} ×{view.combo} · +{view.comboAwards}/10 ⬡</span>:newBest&&recordToBeat.current>0?<span className="cg-best-chip">{es?'NUEVO RÉCORD':'NEW PERSONAL BEST'}</span>:<span>{es?'RUEDAS':'WHEELS'} {view.wheels.remaining}/{view.wheels.total}</span>}
        {landing&&landing.until>run.current.t?<span className="cg-landing-chip">{es?'BUEN ATERRIZAJE':'NICE LANDING'} · {landing.meters} m</span>:ramp<26&&view.air<.18?<span>{es?'RAMPA EN':'RAMP IN'} {ramp} m</span>:null}
      </div>}
      {!paused&&!view.ended&&!replaying&&!view.sky?.active&&<div className="mg-rally-tags" aria-hidden="true">
        <span>{'★'.repeat(starCount)}<i>{'☆'.repeat(3-starCount)}</i></span>
        {view.ringAge>=0&&view.ringAge<1.12?<strong>{es?'¡ARO!':'RING!'} {initial.practice?'✓':'+8 ⬡'}</strong>:
          view.ready?<strong>{es?'¡SALTA!':'JUMP NOW'} ↑</strong>:
          view.distance<4?<strong>{es?'Mantén ACELERAR':'Hold GAS'} →</strong>:null}
      </div>}
      {replaying&&<button type="button" className="cg-replay-stop" onClick={()=>{replay.current=-1;setReplaying(false);}}>{es?'Repetición · Cerrar':'Replay · Close'}</button>}
      {paused&&!view.ended&&<div className="cg-pause-card">
        <strong>{es?'Tu aventura está en pausa':'Your adventure is paused'}</strong>
        <p>{es?'Toca SALTAR o pulsa ↑ cuando se ilumine el botón. Cruza el aro en el aire o rompe el obstáculo en el suelo.':'Tap JUMP or press ↑ when the button lights up. Fly through the ring or stay low to smash the obstacle.'}</p>
        <p>{routeTrials(initial.track).map((trial,i)=><span key={trial.id}>{i>0?' · ':''}{view.scores[i]>=trial.target?'★ ':'☆ '}{trial[language]}</span>)}</p>
        <p>{es?'Turbo: mantén el botón o Mayús para acelerar. Se recarga mientras manejas sin turbo.':'Turbo: hold the button or Shift to accelerate. Recharges while you drive without turbo.'}</p>
        <p>{es?'Después de 300 m pueden caer objetos. La flecha marca un punto fijo: frena o acelera para esquivarlo. La práctica no tiene objetos.':'After 300 m, objects may fall. The arrow marks a fixed target: brake or accelerate to dodge. Practice has no falling objects.'}</p>
        <button type="button" className="cg-primary" onClick={togglePause}>{es?'Seguir manejando':'Keep driving'}</button>
        <button type="button" onClick={returnToGarage}>{es?'Cobrar y editar auto':'Bank rewards & edit car'}</button>
      </div>}
      {view.ended&&!replaying&&<div className="cg-crash-card" role="status">
        <span>{view.reason===4?(es?'¡RETO COMPLETADO!':'COURSE CLEARED!'):newBest?(es?'NUEVO RÉCORD':'NEW PERSONAL BEST'):(es?'OTRA IDEA PARA PROBAR':'ANOTHER IDEA TO TRY')}</span>
        <h3>{view.distance} m</h3>
        <p className="mg-summary">{'★'.repeat(starCount)}{'☆'.repeat(3-starCount)} · {view.scores[0]} {es?'rotos':'smashed'} · {view.scores[1]} {es?'aros':'rings'} · {es?'Salto':'Jump'} {view.jump} m</p>
        <p>{es?'Tu piloto está a salvo. Conservas todas tus piezas y premios.':'Your driver is safe. Every part and earned reward is yours to keep.'}</p>
        <p className="cg-damage-note">{view.hint[language]} · {view.reward} ⬡ · {view.near} {es?'esquivas cercanas':'near misses'} · {view.stunts} {es?'saltos turbo':'turbo landings'}</p>
        <div>
          <button type="button" className="cg-primary" data-testid="garage-race-again" onClick={retry}>{es?'Reconstruir y correr':'Rebuild & race again'}</button>
          {view.reason!==4&&<button type="button" data-testid="garage-recover" onClick={()=>{clearHeld(held);callbacks.current.onRecover(copy(run.current));}}>{es?'Volver al punto de control':'Restart at checkpoint'}</button>}
          <button type="button" onClick={returnToGarage}>{es?'Reconstruir gratis':'Rebuild for free'}</button>
          <button type="button" disabled={history.current.length<2} onClick={()=>{replay.current=0;setReplaying(true);}}>{es?'Ver repetición':'Watch replay'}</button>
        </div>
      </div>}
    </div>
    <div className="cg-controls">
      <HoldButton held={held} action="brake" label={es?'Frenar o retroceder':'Brake or reverse'} disabled={paused||view.ended||replaying}><span>{es?'FRENO':'BRAKE'}</span></HoldButton>
      <button type="button" className="cg-pedal mg-jump" data-control="jump" data-ready={view.ready}
        disabled={paused||view.ended||replaying} onPointerDown={e=>{if(e.button===0){e.preventDefault();requestJump();}}}
        onClick={e=>{if(e.detail===0)requestJump();}}>
        <svg width="22" height="19" viewBox="0 0 24 20" aria-hidden="true"><path d="M2 11 12 2l10 9M2 18l10-9 10 9" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round"/></svg>
        <span>{es?'SALTAR':'JUMP'}</span>
      </button>
      <HoldButton held={held} action="boost" label={es?'Turbo: mantener para acelerar':'Turbo: hold to accelerate'} className="cg-turbo" disabled={paused||view.ended||replaying}>
        <span>TURBO <b data-testid="garage-turbo-charge">{view.charge}%</b><i aria-hidden="true" style={{width:`${view.charge}%`}}/></span>
      </HoldButton>
      <HoldButton held={held} action="gas" label={es?'Acelerar':'Accelerate'} className="cg-gas" disabled={paused||view.ended||replaying}><span>{es?'ACELERAR':'GAS'}</span></HoldButton>
    </div>
    <div className="cg-drive-support">
      <button type="button" data-testid="garage-mute" aria-label={es?'Silenciar efectos':'Mute effects'} aria-pressed={props.muted} onClick={props.onMute}>{props.muted?'♫ ×':'♫'}</button>
      {(paused||view.stuck>2)&&!view.ended&&<button type="button" data-testid="garage-recover" onClick={()=>{clearHeld(held);callbacks.current.onRecover(copy(run.current));}}>{es?'Recuperar':'Recover'}</button>}
      <span data-testid="garage-drive-condition">{view.hint[language]}</span>
      {tools&&<HoldButton held={held} action="tool" label={es?'Usar herramienta':'Use tool'} disabled={paused||view.ended||replaying}>{es?'Herramienta':'Tool'}</HoldButton>}
      <button type="button" className="cg-return" onClick={returnToGarage}>{es?'Guardar y volver':'Bank & return'}</button>
    </div>
    <p className="cg-help">{initial.practice?(es?'Práctica: sin premios, cambios de récord ni objetos que caen.':'Practice: no rewards, record changes, or falling objects.'):(es?'↑ para saltar · ← → para manejar · Mayús para turbo. Después de 300 m, observa la flecha del cielo.':'↑ jump · ← → pedals · Shift for turbo. Watch for falling objects after 300 m.')} {view.broken>0?(es?`${view.broken} piezas desprendidas.`:`${view.broken} detached pieces.`):''}</p>
  </div>;
}
