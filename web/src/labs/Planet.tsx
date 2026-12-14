import { useEffect, useRef, useState } from "react";
import { createRenderer, materials, type World } from "./planetRender";
import { makeSurface, type Surface } from "./planetSurface";
import "./planet.css";

const first:World = {
  seed:713,spin:0,drift:0,sea:61,clouds:23,material:0,rings:1,moons:2,
  flat:false,dusk:false,contrast:72,vortex:96,
};

const paths = {
  globe:"M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2c6 6 6 14 0 20-6-6-6-14 0-20",
  map:"M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17m6 3V5",
  save:"M12 2v13m-5-5 5 5 5-5M3 15v6h18v-6",
  play:"M6 3v18l15-9z",
  pause:"M6 4h3v16H6zm9 0h3v16h-3z",
  swap:"M3 8h18l-5-5M21 16H3l5 5",
};
function Icon({name}:{name:keyof typeof paths}) {
  return <svg viewBox="0 0 24 24" fill={name==="play" || name==="pause" ? "currentColor" : "none"}
    stroke="currentColor" strokeWidth={2.1} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]}/></svg>;
}

function useRenderer(seed:number) {
  const [result,setResult]=useState<{seed:number; draw:ReturnType<typeof createRenderer>}>();
  useEffect(()=>{
    let worker:Worker | undefined;
    let active=true;
    const finish=(surface:Surface)=>{
      if(!active) return;
      worker?.terminate();
      setResult({seed,draw:createRenderer(surface)});
    };
    const fallback=()=>{ if(active) finish(makeSurface(seed)); };
    try {
      worker=new Worker(new URL("./planet.worker.ts",import.meta.url),{type:"module"});
      worker.onmessage=(event:MessageEvent<Surface>)=>finish(event.data);
      worker.onerror=event=>{ event.preventDefault(); fallback(); };
      worker.postMessage(seed);
    } catch { fallback(); }
    return ()=>{active=false; worker?.terminate();};
  },[seed]);
  return result?.seed===seed? result.draw:undefined;
}

const wrap=(n:number)=>n-Math.floor(n);

export default function Planet({es}:{es:boolean}) {
  const t=(en:string,mx:string)=>es?mx:en;
  const [world,setWorld]=useState<World>(first);
  const [playing,setPlaying]=useState(false);
  const [moving,setMoving]=useState(false);
  const [previous,setPrevious]=useState(85);
  const [saving,setSaving]=useState(false);
  const [failed,setFailed]=useState(false);
  const canvas=useRef<HTMLCanvasElement>(null);
  const previews=useRef<Array<HTMLCanvasElement|null>>([]);
  const drag=useRef<{x:number; spin:number; moved:boolean} | null>(null);
  const adjust=useRef(0);
  const view=useRef(world);
  const draw=useRenderer(world.seed);
  const change=(patch:Partial<World>)=>setWorld(old=>({...old,...patch}));
  const active=materials[world.material], gas=active.type==="gas", lava=active.type==="lava";
  const fluid=lava?"Lava":t("Water","Agua");
  const land=t("Land","Tierra");

  useEffect(()=>()=>window.clearTimeout(adjust.current),[]);
  useEffect(()=>{
    if(!draw)return;
    previews.current.forEach((item,material)=>{
      if(item)draw(item,{...first,rings:0,material,clouds:7},item.width,true);
    });
  },[draw]);

  const preview=(patch:Partial<World>)=>{
    setMoving(true);
    window.clearTimeout(adjust.current);
    adjust.current=window.setTimeout(()=>setMoving(false),160);
    change(patch);
  };

  // A single draw loop coalesces slider and touch input. Animation is
  // opt-in, stops while offscreen, and uses a smaller live preview.
  useEffect(()=>{
    const dest=canvas.current;
    if(!dest || !draw) return;
    let frame=0,last=0,visible=true;
    const update=(now:number)=>{
      if(playing && last && now-last<50){ frame=requestAnimationFrame(update);return; }
      const dt=last ? Math.min(now-last,125) : 0;
      last=now;
      if(playing){
        view.current.spin=wrap(view.current.spin+dt/30000);
        view.current.drift=wrap(view.current.drift-dt/116000);
      }
      draw(dest,view.current,(playing||moving) ? (world.flat ? 512 : 448) : (dest.clientWidth>460?1120:832));
      if(playing&&visible) frame=requestAnimationFrame(update);
    };
    view.current={...world,spin:view.current.spin,drift:view.current.drift};
    if(!playing) view.current.spin=world.spin;
    frame=requestAnimationFrame(update);
    const observer=playing && typeof IntersectionObserver!=="undefined" ? new IntersectionObserver(entries=>{
      const next=entries[0].isIntersecting;
      if(visible===next) return;
      visible=next;
      cancelAnimationFrame(frame);
      if(visible){last=0;frame=requestAnimationFrame(update);}
    }):null;
    observer?.observe(dest);
    return ()=>{cancelAnimationFrame(frame);observer?.disconnect();};
  },[world,playing,moving,draw]);

  const stop=()=>{
    if(playing) {change({spin:view.current.spin,drift:view.current.drift});setPlaying(false);}
  };
  const turn=(amount:number)=>{
    stop();
    change({spin:wrap(view.current.spin+amount)});
  };
  const download=()=>{
    if(!draw||saving) return;
    const photo=document.createElement("canvas");
    setSaving(true);setFailed(false);
    draw(photo,view.current,1600);
    photo.toBlob(blob=>{
      setSaving(false);
      if(!blob){setFailed(true);return;}
      const link=document.createElement("a");
      link.download=world.flat?t("My-map.png","Mi-mapa.png"):t("My-planet.png","Mi-planeta.png");
      link.href=URL.createObjectURL(blob);
      link.click();
      window.setTimeout(()=>URL.revokeObjectURL(link.href),45000);
    },"image/png");
  };

  const fact=world.flat
    ? gas?t("Follow the bands all the way around. The two edges meet on the globe.", "Sigue las franjas. Los dos bordes se unen en el globo.")
      :t("The map hides clouds. Raise the level, then switch back to compare the coasts.","El mapa oculta las nubes. Sube el nivel y vuelve al globo para comparar las costas.")
    : gas?t("This is a gas giant. Spin to find the big oval storm. Can you make it fade?","Es un gigante gaseoso. Gira hasta ver la tormenta ovalada. ¿Puedes hacer que desaparezca?")
    : world.dusk && !lava?t("The bright dots are imaginary cities. Spin to see them cross into daylight.","Los puntos brillantes son ciudades imaginarias. Gira para ver cómo amanece.")
    : lava?t("On this made-up world, glowing lava fills the low places. Try it at night!","En este mundo imaginario, la lava llena las zonas bajas. ¡Prueba de noche!")
    : world.sea===100?t("All the land is underwater. Lower the sea to find it.","Toda la tierra está bajo el agua. Baja el nivel del mar para encontrarla.")
    : world.sea===0?t("A dry planet! Add water. Which valleys fill up first?","¡Un planeta seco! Agrega agua. ¿Qué valles se llenan primero?")
    : t("Raise the sea. Can you turn a mountain into an island?","Sube el nivel del mar. ¿Puedes convertir una montaña en isla?");
  const slider=(key:"sea"|"clouds"|"contrast"|"vortex",name:string)=>
    <label className="np-slider">{name}<b>{world[key]}%</b>
      <input type="range" min={0} max={100} data-planet-control={key}
        aria-label={name} aria-valuetext={world[key]+"%"} value={world[key]}
        onChange={e=>preview({[key]:Number(e.target.value)})}/>
    </label>;
  const compareTo=previous===world.sea?(previous>50?25:85):previous;
  const modes=[t("Globe","Globo"),t("Map","Mapa")];
  const ringNames=[t("None","Sin aros"),t("Gold","Oro"),t("Blue","Azul"),t("Pink","Rosa")];
  return <div className="nl-planet">
    <div className="nl-planet-view">
      <div className="np-switch">
        {modes.map((mode,n)=><button type="button" key={n} aria-pressed={world.flat===!!n} data-planet-view={n?"map":"globe"}
          onClick={()=>{stop();change({flat:!!n});}}><Icon name={n?"map":"globe"}/>{mode}</button>)}
        <button type="button" className="np-save" onClick={download} disabled={!draw||saving}>
          <Icon name="save"/>{saving?"…":t("Save","Guardar")}</button>
      </div>
      <button type="button" className="nl-planet-sky" data-flat={world.flat}
        aria-label={t("Drag to turn. Tap or use arrow keys to spin.","Arrastra para girar. Toca o usa las flechas para dar una vuelta.")}
        onPointerDown={e=>{
          if(!e.isPrimary)return;
          stop();
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current={x:e.clientX,spin:view.current.spin,moved:false};
        }}
        onPointerMove={e=>{
          if(!e.isPrimary||!drag.current||!e.buttons)return;
          const dx=e.clientX-drag.current.x;
          if(Math.abs(dx)>4)drag.current.moved=true;
          if(drag.current.moved)preview({spin:wrap(drag.current.spin+dx/e.currentTarget.clientWidth*(world.flat?1:.65))});
        }}
        onPointerCancel={()=>{drag.current=null;}}
        onClick={e=>{if(!drag.current?.moved||!e.detail)turn(.125);drag.current=null;}}
        onKeyDown={e=>{
          if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();turn(e.key==="ArrowLeft"?-.0625:.0625);}
        }}>
        <canvas ref={canvas} width="832" height="624" aria-hidden="true"/>
        {!draw&&<span className="np-loading">{t("Building your world…","Creando tu planeta…")}</span>}
        {draw&&<span className="np-drag">↔ {t("Drag","Arrastra")}</span>}
        {world.flat&&draw&&<span className="np-equator">{t("Equator","Ecuador")}</span>}
      </button>
      {failed&&<div role="alert">{t("Couldn’t save. Please try again.","No se pudo guardar. Vuelve a intentar.")}</div>}
      <div className="np-tools">
        <button type="button" aria-pressed={playing} data-planet-action="spin" disabled={!draw}
          onClick={()=>playing?stop():setPlaying(true)}><Icon name={playing?"pause":"play"}/>
          {playing?t("Pause","Pausa"):t("Spin","Girar")}</button>
        <button type="button" data-planet-action="new" disabled={!draw} onClick={()=>{
          setPlaying(false);view.current={...world,spin:0,drift:0};change({seed:world.seed+1,spin:0,drift:0});
        }}><Icon name="swap"/>{t("New map","Otro mapa")}</button>
      </div>
      <div className="nl-planet-tip" aria-live="polite">{fact}</div>
    </div>
    <div className="nl-planet-panel">
      <div className="np-style">{t("World","Mundo")} <b>{t(active.en,active.es)}</b></div>
      <div className="np-worlds">
        {materials.map(({en,es:mx},i)=><button type="button" key={en} className="nl-planet-swatch"
          aria-label={t(en,mx)} title={t(en,mx)} aria-pressed={world.material===i}
          onClick={()=>change({material:i})}>
          <canvas aria-hidden="true" width="112" height="112" ref={item=>{previews.current[i]=item;}}/>
        </button>)}
      </div>
      {gas?<>{slider("contrast",t("Cloud bands","Franjas de nubes"))}{slider("vortex",t("Storm","Tormenta"))}</>:<>
        {slider("sea",fluid)}
        <div className="np-level">
          <span>{land} {100-world.sea}%</span>
          <button type="button" data-planet-action="compare" onClick={()=>{
            stop();
            setPrevious(world.sea);change({sea:compareTo});
          }}><Icon name="swap"/>{t("Compare","Comparar")} {compareTo}%</button>
        </div>
        {!world.flat&&slider("clouds",t("Clouds","Nubes"))}
      </>}
      {!world.flat&&<>
        <div className="nl-planet-row">{t("Light","Luz")}
          <div>{[t("Day","Día"),t("Night","Noche")].map((label,i)=><button key={i} type="button"
            aria-pressed={world.dusk===!!i} data-planet-light={i?"night":"day"} onClick={()=>change({dusk:!!i})}>{label}</button>)}</div>
        </div>
        <div className="nl-planet-row">{t("Moons","Lunas")}
          <div>{[0,1,2,3].map(n=><button type="button" key={n}
            aria-label={n+" "+(n===1?t("moon","luna"):t("moons","lunas"))}
            aria-pressed={world.moons===n} onClick={()=>change({moons:n})}>{n}</button>)}</div>
        </div>
        <div className="nl-planet-row">{t("Rings","Anillos")}
          <div>{ringNames.map((name,i)=><button type="button" key={i}
            aria-label={name} title={name} data-planet-ring={i}
            aria-pressed={world.rings===i} onClick={()=>change({rings:i})}>
            {i?<span className="np-band" aria-hidden="true"/>:"×"}</button>)}</div>
        </div>
      </>}
    </div>
  </div>;
}
