import {useEffect,useRef,useState} from 'react';
import type {Language} from '../types';
import type {Build} from './save';
import {carStats,has,makeDrive} from './carPhysics';
import {standMotion} from './truckMotion';
import {drawCar} from './carArt';
import {garageArtUrl,waitForPart} from './garageArtwork';
import {useReducedMotion} from './controls';
import {TruckAudio} from './truckAudio';

type StandTest = 'rev'|'bounce';
export default function GarageStand({build,language,muted}:{build:Build;language:Language;muted:boolean}){
  const canvas=useRef<HTMLCanvasElement>(null),reduced=useReducedMotion();
  const wakeStand=useRef<()=>void>(()=>{});
  const test=useRef<{kind:StandTest;start:number}|null>(null), lights=useRef(false);
  const audio=useRef<TruckAudio|null>(null);
  const [active,setActive]=useState<StandTest|null>(null),[lit,setLit]=useState(false);
  const es=language==='es-MX', key=JSON.stringify(build);
  useEffect(()=>{
    const el=canvas.current,ctx=el?.getContext('2d');if(!el||!ctx)return;
    const run=makeDrive(build,0,0,true,1), stats=carStats(build);
    run.x=0;run.y=0;
    const trailer=has(build,68)&&has(build,69);
    const headroom=Math.max(76,15+stats.width*.82,has(build,65)?96:0);
    const ground=stats.clearance+stats.radius-stats.comY;
    const width=stats.width*2.55+(trailer?145:32);
    const height=stats.clearance+stats.radius+headroom;
    const tireShadow=ctx.createRadialGradient(0,0,0,0,0,1);
    tireShadow.addColorStop(0,'#030b17e8');tireShadow.addColorStop(.62,'#00101e88');tireShadow.addColorStop(1,'#00101e00');
    let frame=0,visible=true,rotation=0,last=0;
    const paint=(now:number)=>{
      frame=0;
      if(!visible||document.hidden){last=0;return;}
      const w=el.clientWidth||360,h=el.clientHeight||250,dpr=Math.min(2,window.devicePixelRatio||1);
      if(el.width!==Math.round(w*dpr)||el.height!==Math.round(h*dpr)){el.width=Math.round(w*dpr);el.height=Math.round(h*dpr);}
      ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
      const timer=test.current, age=timer?(now-timer.start)/1000:0;
      if(timer && age>=1.65){test.current=null;setActive(null);}
      const {rev,compression,pitch}=standMotion(timer?.kind,age,stats.spring,stats.damping,reduced.current);
      const dt=last?Math.min(.05,(now-last)/1000):0;last=now;
      rotation+=dt*rev*26;
      const scale=Math.min(w/width,h*.77/height,4);
      const center=w*(trailer ? .62 : .50)+stats.comX*scale, floor=h*.88;
      ctx.save();ctx.translate(center,floor);
      ctx.scale(scale,scale);
      // Anchor every tire, including the optional middle axle, on the shop floor.
      for(let i=-1;i<stats.wheelCount;i++){
        const axle=i===0?-1:i===1?1:0;
        ctx.save();
        ctx.translate(axle*stats.wheelbase-stats.comX,0);
        ctx.scale(i<0?stats.width*1.55:stats.radius*1.18,i<0?11:5);
        ctx.fillStyle=tireShadow;
        ctx.fillRect(-1,-1,2,2);
        ctx.restore();
      }
      ctx.translate(0,-ground);
      run.t=reduced.current?0:now/1000;
      drawCar(ctx,run,true,{compression,pitch,wheelAngle:rotation,lights:lights.current});
      if(rev>.05){
        for(let i=0;i<5;i++){
          const p=(age*1.65+i/5)%1, size=3+p*7;
          ctx.fillStyle='rgba(216,231,231,'+((1-p)*rev*.24)+')';ctx.beginPath();
          ctx.arc(-stats.width*1.05-p*30,-16-p*20+Math.sin(i*3)*3,size,0,2*Math.PI);ctx.fill();
        }
      }
      ctx.restore();
      if(test.current)frame=requestAnimationFrame(paint);else last=0;
    };
    const wake=()=>{if(visible && !document.hidden && !frame)frame=requestAnimationFrame(paint);};
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;wake();});observer.observe(el);
    // Stop the frame loop when the test ends. Repaint when a new part
    // finishes loading, when lights change, or when the phone rotates.
    const resize=new ResizeObserver(wake);resize.observe(el);
    wakeStand.current=wake;
    Promise.all(build.parts.filter(Boolean).map(id=>waitForPart(id,build.paint))).then(wake);
    document.addEventListener('visibilitychange',wake);wake();
    return()=>{
      visible=false;cancelAnimationFrame(frame);observer.disconnect();resize.disconnect();
      document.removeEventListener('visibilitychange',wake);
    };
  },[key]);
  useEffect(()=>()=>audio.current?.close(),[]);
  function start(kind:StandTest){
    test.current={kind,start:performance.now()};setActive(kind);wakeStand.current();
    if(kind==='rev'&&!muted){audio.current??=new TruckAudio();audio.current.rev();}
  }
  return <>
    <div className="mg-bay" style={{backgroundImage:`url("${garageArtUrl('workshop')}")`}}>
      <canvas ref={canvas} className="cg-garage-art" role="img" aria-label={build.name}/>
    </div>
    <div className="mg-stand-controls" role="group" aria-label={es?'Banco de pruebas':'Test stand'}>
      <button type="button" onClick={()=>start('rev')} className={active==='rev'?'is-running':''}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18a10 10 0 1 1 18 0ZM12 5v3M5 9l2 2M17 11l2-2m-7 6 5-5"/><circle cx="12" cy="15" r="1.4"/></svg>
        {es?'Acelerar':'Rev engine'}
      </button>
      <button type="button" onClick={()=>start('bounce')} className={active==='bounce'?'is-running':''}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h14M5 21h14M9 3v3l9 2-12 3 12 3-12 3 9 1v3"/></svg>
        {es?'Probar resortes':'Test springs'}
      </button>
      <button type="button" aria-pressed={lit} onClick={()=>{lights.current=!lights.current;setLit(lights.current);wakeStand.current();}}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5c-9 0-9 14 0 14h3V5Zm7 1h5m-5 6h6m-6 6h5"/></svg>
        {es?'Faros':'Headlights'}
      </button>
    </div>
    <span className="mg-sr" role="status">{active==='rev'?(es?'Motor acelerando':'Engine revving'):active==='bounce'?(es?'Probando la suspensión':'Testing suspension'):''}</span>
  </>;
}
