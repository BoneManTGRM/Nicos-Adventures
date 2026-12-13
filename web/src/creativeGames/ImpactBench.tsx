import {useEffect,useRef,useState} from 'react';
import {COURSE_SMASH,type SmashKind} from './smashObjects';
import {garageArtUrl,waitForProps} from './garageArtwork';
import {obstacleArt,debris} from './smashArt';
import {tile} from './obstacleAtlas';
import {TruckAudio} from './truckAudio';
import {useReducedMotion} from './controls';

const names:Record<SmashKind,[string,string]>={
  crate:['Timber crate','Caja de madera'], fence:['Barricade','Barrera'],
  barrel:['Steel drum','Barril de acero'], tires:['Off-road tires','Llantas'],
  scrap:['Crushed cars','Autos aplastados'], ice:['Glacier ice','Hielo glaciar'],
};
const objects=COURSE_SMASH.slice(0,6);

// A standalone material preview. No Drive instance, input bindings or rewards.
export default function ImpactBench({es,muted}:{es:boolean;muted:boolean}){
  const [choice,select]=useState({index:-1,take:0});
  const canvas=useRef<HTMLCanvasElement>(null),audio=useRef<TruckAudio|null>(null);
  const reduced=useReducedMotion(),o=objects[choice.index];
  const tryImpact=(index:number)=>{
    if(!muted){
      audio.current??=new TruckAudio();
      audio.current.unlock();
    }
    select(prev=>({index,take:prev.take+1}));
  };
  useEffect(()=>()=>audio.current?.close(),[]);
  useEffect(()=>{
    const c=canvas.current?.getContext('2d');
    if(!o||!c)return;
    canvas.current?.parentElement?.scrollIntoView({block:"nearest",behavior:"instant"});
    let stopped=false,frame=0,start=0,played=false;
    const show=(now:number)=>{
      if(stopped)return;
      if(!start)start=now;
      const age=(now-start)/1000;
      c.clearRect(0,0,740,300);c.save();
      c.translate(370,268);
      const zoom=205/o.height;
      c.scale(zoom,zoom);
      if(age>=.58&&!played){
        played=true;
        if(!muted)audio.current?.impact(o.kind);
      }
      if(reduced.current||age<.58||age>=1.36)obstacleArt(c,o);
      else {
        const t=age-.58;
        c.globalAlpha=Math.min(1,Math.max(0,(.78-t)*4));
        debris(c,o,1,t,()=>0);
      }
      c.restore();
      if(age<1.36)frame=requestAnimationFrame(show);
    };
    void Promise.resolve(waitForProps()).then(()=>{if(!stopped)frame=requestAnimationFrame(show);});
    return()=>{stopped=true;cancelAnimationFrame(frame);};
  },[choice,o,muted,reduced]);
  return <div className="mg-bench">
    <div className="mg-bench-line">
      <strong>{es?'Prueba de choque':'Crash test'}</strong>
      {o?<button type="button" onClick={()=>select({index:-1,take:0})}>{es?'Cerrar':'Close'} ×</button>:
        <span>{es?'Toca un obstáculo':'Tap an obstacle'}</span>}
    </div>
    <div className="mg-props">
      {objects.map((obj,index)=>{
        const i=tile[obj.kind];
        return <button type="button" key={obj.id} aria-pressed={choice.index===index}
          aria-label={names[obj.kind][es?1:0]} onClick={()=>tryImpact(index)}>
          <i style={{aspectRatio:2*obj.width/obj.height,
            backgroundImage:'url('+garageArtUrl('breakables')+')',
            backgroundPosition:(i%4)*100/3+'% '+Math.floor(i/4)*100+'%'}}/>
        </button>;
      })}
    </div>
    {o&&<div className="mg-impact">
      <canvas ref={canvas} width="740" height="300" aria-hidden="true"/>
      <div>
        <span role="status">{names[o.kind][es?1:0]} · +{o.reward} ⬡ {es?'en pista':'on track'}</span>
        <button type="button" onClick={()=>tryImpact(choice.index)}>{es?'Repetir':'Replay'}</button>
      </div>
    </div>}
  </div>;
}
