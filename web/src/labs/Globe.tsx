import {useEffect, useRef, useState, type PointerEvent as ReactPointerEvent} from "react";
import {
  clampLat, distance, mexico, places, practiceSet, regionalNames, routePoints, searchPlaces, wrap, type Place, type Point,
} from "./globeModel";
import {
  hitPlace, loadGlobeTexture, paintGlobe, radius, type GlobeTexture, type GlobeView,
} from "./globeSurface";
import creditsURL from "./globeCredits.md?url";
import "./globe.css";

function Flag({place,clue}:{place:Place;clue?:string}){
  const i=places.indexOf(place);
  return <span role={clue?"img":undefined} aria-label={clue} aria-hidden={!clue} className="geo-flag" style={{
    backgroundPosition:((i%16)*100/15)+"% "+(Math.floor(i/16)*100/14)+"%",
  }}/>;
}

const details:Record<string,[string,string]>={
  BO:["Sucre is the constitutional capital. The government works in La Paz.","Sucre es la capital constitucional. El gobierno trabaja en La Paz."],
  ZA:["South Africa has three capitals. Pretoria is the administrative one. The others are Cape Town and Bloemfontein.","Sudáfrica tiene tres capitales. Pretoria es la administrativa. Las otras son Ciudad del Cabo y Bloemfontein."],
  SZ:["Mbabane is the administrative capital. Lobamba is the royal and legislative capital.","Mbabane es la capital administrativa. Lobamba es la capital real y legislativa."],
  LK:["The parliament meets here. Many government offices are in Colombo.","Aquí se reúne el parlamento. Muchas oficinas del gobierno están en Colombo."],
  NR:["Nauru has no official capital. Government offices are in Yaren.","Nauru no tiene capital oficial. Las oficinas de gobierno están en Yaren."],
  IL:["Israel considers Jerusalem its capital. The city's status is disputed.","Israel considera Jerusalén su capital. La situación de la ciudad está en disputa."],
  PS:["Palestinians claim East Jerusalem as their capital. The administration is based in Ramallah.","Los palestinos reclaman Jerusalén Este como su capital. La administración está en Ramala."],
  CH:["Bern is the federal city. Switzerland has no official capital.","Berna es la ciudad federal. Suiza no tiene capital oficial."],
  NL:["Amsterdam is the capital. The government meets in The Hague.","Ámsterdam es la capital. El gobierno se reúne en La Haya."],
  RU:["Russia spans Europe and Asia.","Rusia se extiende por Europa y Asia."],
  TR:["Türkiye spans Europe and Asia.","Turquía se extiende por Europa y Asia."],
  EG:["Most of Egypt is in Africa. The Sinai Peninsula is in Asia.","La mayor parte de Egipto está en África. La península del Sinaí está en Asia."],
};

type CameraCommand={target:Point;nonce:number};
function Earth({es,command,highlight,route,onPick}:{
  es:boolean;command:CameraCommand;route:Point[]|null;highlight:Place|null;onPick:(p:Place)=>void;
}){
  const t=(en:string,mx:string)=>es?mx:en;
  const ref=useRef<HTMLCanvasElement>(null);
  const atlas=useRef<GlobeTexture|null>(null);
  const view=useRef<GlobeView>({lng:mexico.lng,lat:mexico.lat,zoom:1,borders:true,grid:false,route:null,highlight:mexico});
  const [ready,setReady]=useState<"loading"|"ready"|"error">("loading");
  const [zoom,setZoom]=useState(1);
  const [grid,setGrid]=useState(false),[borders,setBorders]=useState(true);
  const render=useRef(0),transition=useRef(0);
  const drag=useRef<{id:number;x:number;y:number;lng:number;lat:number;moved:boolean}|null>(null);

  function draw(fast=false){
    cancelAnimationFrame(render.current);
    render.current=requestAnimationFrame(()=>{
      const c=ref.current,texture=atlas.current;
      if(!c||!texture)return;
      const size=fast?Math.min(370,Math.round(c.clientWidth)):Math.min(910,Math.round(c.clientWidth*Math.max(1.45,Math.min(2,window.devicePixelRatio))));
      if(!size)return;
      if(c.width!==size){c.width=size;c.height=Math.round(size*.81);}
      paintGlobe(c,texture,view.current,fast);
    });
  }

  useEffect(()=>{
    let active=true;
    loadGlobeTexture().then(data=>{
      if(!active)return;
      atlas.current=data;setReady("ready");draw();
    }).catch(()=>{if(active)setReady("error");});
    const resize=new ResizeObserver(()=>draw());resize.observe(ref.current!);
    return ()=>{active=false;resize.disconnect();cancelAnimationFrame(transition.current);cancelAnimationFrame(render.current);atlas.current=null;};
  },[]);
  useEffect(()=>{
    const v=view.current;
    v.route=route;v.grid=grid;v.borders=borders;v.zoom=zoom;v.highlight=highlight;draw();
  },[highlight,grid,borders,zoom,route]);

  function fly(target:Point){
    cancelAnimationFrame(transition.current);
    const v=view.current;const {lng,lat}=v;
    const delta=wrap(target.lng-lng);
    const instant=!atlas.current||matchMedia("(prefers-reduced-motion: reduce)").matches||Math.abs(delta)+Math.abs(target.lat-lat)<2;
    const start=performance.now();
    const tick=(now:number)=>{
      const p=instant?1:Math.min(1,(now-start)/570);
      const f=.5-.5*Math.cos(p*Math.PI);
      v.lng=wrap(lng+delta*f);v.lat=lat+(target.lat-lat)*f;
      draw(p<1);
      if(p<1)transition.current=requestAnimationFrame(tick);
    };
    tick(start);
  }
  useEffect(()=>fly(command.target),[command]);
  useEffect(()=>{
    if(!route)return;
    setZoom(1);
    ref.current?.scrollIntoView({block:"nearest",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
  },[route]);

  function begin(e:ReactPointerEvent<HTMLCanvasElement>){
    if(!e.isPrimary||e.button!==0)return;
    cancelAnimationFrame(transition.current);
    const {lng,lat}=view.current;
    drag.current={id:e.pointerId,x:e.clientX,y:e.clientY,lng,lat,moved:false};
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function move(e:ReactPointerEvent<HTMLCanvasElement>){
    const d=drag.current;if(!d||e.pointerId!==d.id)return;
    const dx=e.clientX-d.x,dy=e.clientY-d.y;
    if(!d.moved&&Math.hypot(dx,dy)<5)return;
    d.moved=true;
    const factor=64/radius(e.currentTarget.clientHeight,zoom);
    view.current.lng=wrap(d.lng-dx*factor);
    view.current.lat=clampLat(d.lat+dy*factor);
    draw(true);
  }
  function end(e:ReactPointerEvent<HTMLCanvasElement>){
    const d=drag.current;if(!d||e.pointerId!==d.id)return;
    drag.current=null;draw();
    if(d.moved||!atlas.current)return;
    const box=e.currentTarget.getBoundingClientRect(),r=radius(box.height,zoom);
    const mark=hitPlace((e.clientX-box.left-box.width/2)/r,(box.top+box.height/2-e.clientY)/r,r,view.current,atlas.current.regions);
    if(mark)onPick(mark);
  }
  return <div className="geo-left">
    <div className="geo-space">
      <canvas ref={ref} tabIndex={0} role="img" data-globe={ready}
        aria-label={t("Earth. Drag or use the arrow keys to turn. Tap land or use the list to pick a place.","Tierra. Arrastra o usa las flechas para girar. Toca tierra o usa la lista para elegir un lugar.")}
        onPointerDown={begin} onPointerMove={move} onPointerUp={end}
        onLostPointerCapture={()=>{drag.current=null;draw();}}
        onKeyDown={e=>{
          const i=["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].indexOf(e.key);
          if(i<0)return;
          e.preventDefault();cancelAnimationFrame(transition.current);
          const v=view.current;v.lng=wrap(v.lng+[-15,15,0,0][i]/zoom);
          v.lat=clampLat(v.lat+[0,0,12,-12][i]/zoom);draw();
        }}/>
      {ready!=="ready"&&<p role="status">{ready==="loading"?t("Opening Earth…","Abriendo la Tierra…"):t("Map unavailable. Use the atlas below.","Mapa no disponible. Usa el atlas.")}</p>}
      <div className="geo-north" aria-hidden="true">N<svg viewBox="0 0 32 38"><path fill="#ff6172" d="M16 0L3 23L16 17Z"/><path fill="#ffb6ae" d="M16 0V17L29 23Z"/><path fill="#fff" d="M16 20L3 26L16 38L29 26Z"/></svg></div>
      <div className="geo-zoom">
        <button type="button" disabled={zoom>=3.5} aria-label={t("Zoom in","Acercar")} onClick={()=>setZoom(Math.min(3.5,zoom+.5))}>+</button>
        <button type="button" disabled={zoom<=1} aria-label={t("Zoom out","Alejar")} onClick={()=>setZoom(Math.max(1,zoom-.5))}>−</button>
      </div>
      <button className="geo-return" type="button" onClick={()=>{setZoom(1);fly(command.target);}} aria-label={t("Center map","Centrar mapa")}>
        <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2">
          <circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4"/>
        </svg>
      </button>
    </div>
    <div className="geo-layer">
      <button type="button" data-geo-layer="borders" aria-pressed={borders} onClick={()=>setBorders(!borders)}>{borders?"✓ ":""}{t("Borders","Fronteras")}</button>
      <button type="button" data-geo-layer="grid" aria-pressed={grid} onClick={()=>setGrid(!grid)}>{grid?"✓ ":""}{t("Equator","Ecuador")}</button>
    </div>
    <p>{route?t("From the green dot to the pin. Turn Earth to see the path curve.","Del punto verde al marcador. Gira la Tierra para ver la curva de la ruta."):grid?t("The red line is the equator. North is up and south is down.","La línea roja es el ecuador. El norte está arriba y el sur abajo."):t("Drag to turn Earth. Tap land to explore it.","Arrastra para girar la Tierra. Toca un lugar para explorarlo.")}</p>
  </div>;
}

function Passport({place,es}:{place:Place;es:boolean}){
  const l=es?1:0;
  const label=place.code==="CH"?["Federal city","Ciudad federal"]:["NR","PS"].includes(place.code)?["Government seat","Sede de gobierno"]:["Capital","Capital"];
  return <article className="geo-passport" aria-live="polite">
    <Flag place={place}/>
    <div>
      <span>{es?regionalNames[place.r]:place.r}</span>
      <h3 data-geo-name={place.code}>{place.n[l]}</h3>
      {place.c[l]&&<div>{label[l]} · <strong data-geo-capital>{place.c[l]}</strong></div>}
    </div>
    {details[place.code]&&<small>{details[place.code][l]}</small>}
  </article>;
}

export default function Globe({es}:{es:boolean}){
  const t=(en:string,mx:string)=>es?mx:en,l=es?1:0;
  const [place,setPlace]=useState(mexico);
  const [command,setCommand]=useState<CameraCommand>({target:mexico,nonce:0});
  const [route,setRoute]=useState<Point[]|null>(null);
  const [find,setFind]=useState(false);
  const [round,setRound]=useState(0);
  const [guess,setGuess]=useState<Place|null>(null);
  const [query,setQuery]=useState("");
  const [start,setStart]=useState(places.find(p=>p.code==="JP")!);
  const [hint,setHint]=useState(false);
  const sorted=searchPlaces("",es);
  const results=query?searchPlaces(query,es).slice(0,6):[];
  const {answer,cards,kind}=practiceSet(round);
  const correct=guess===answer;
  const center=(target:Point)=>setCommand(last=>({target,nonce:last.nonce+1}));
  const pick=(target:Place)=>{
    if(find){
      if(correct)return;
      setGuess(target);if(target===answer)center(target);
    }else{
      if(target===start&&place!==start)setStart(place);
      setRoute(null);setPlace(target);setQuery("");center(target);
    }
  };
  const change=(next:number,mode:boolean)=>{
    setRoute(null);setGuess(null);setHint(false);setRound(next);setFind(mode);setQuery("");
    center(mode&&next%3===2?practiceSet(next).answer:place);
  };
  const clue=t("Look in ","Busca en ")+(es?regionalNames[answer.r]:answer.r)+t(". Starts with ",". Empieza con ")+answer.n[l][0]+".";
  const instruction=kind===0?t("Whose flag is this?","¿De quién es esta bandera?"):
    kind===1?t("Which place has this capital?","¿De qué lugar es esta capital?"):
    t("Which country is gold?","¿Qué país está en dorado?");
  return <div className="nl-globe">
    <div className="geo-modes" role="group" aria-label={t("Atlas mode","Modo del atlas")}>
      <button type="button" data-globe-mode="explore" aria-pressed={!find} onClick={()=>change(round,false)}>{t("Explore","Explorar")}</button>
      <button type="button" data-globe-mode="find" aria-pressed={find} onClick={()=>change(round,true)}>{t("Find it","Encuentra")}</button>
    </div>
    <div className="geo-body">
      <Earth es={es} route={route} command={command} highlight={!find?place:kind===2||correct||hint?answer:null} onPick={pick}/>
      {find?<section className="geo-side">
        {correct?<><Passport es={es} place={answer}/><p className="geo-success" role="status">{t("You found it!","¡Lo encontraste!")}</p></>:
        <>
          <div className="geo-prompt"><h3>{instruction}</h3>
            {kind===0?<Flag place={answer} clue={clue}/>:kind===1?<b>{answer.c[l]}</b>:<b aria-label={clue} role="img">{t("Look for the pin.","Busca el marcador.")}</b>}
          </div>
          <div className="geo-picks">{cards.map(p=><button key={p.code} type="button" data-geo-answer={p.code} onClick={()=>pick(p)}>{kind!==0&&<Flag place={p}/>}{p.n[l]}</button>)}</div>
          {guess&&<p role="status">{guess.n[l]} · {t("Try another place.","Prueba otro lugar.")}</p>}
          {hint?<p role="status">{clue}</p>:
          <button data-geo-hint type="button" onClick={()=>{setHint(true);center(answer);}}>{t("Give me a clue","Dame una pista")}</button>}
        </>}
        <button className="geo-next" type="button" data-geo-next onClick={()=>change(round+1,true)}>{t("Next stop","Siguiente parada")} →</button>
      </section>:<section className="geo-side">
        <Passport place={place} es={es}/>
        <label>{t("Country or territory","País o territorio")}
          <select data-geo-place value={place.code} onChange={e=>pick(places.find(p=>p.code===e.target.value)!)}>
            {sorted.map(p=><option key={p.code} value={p.code}>{p.n[l]}</option>)}
          </select>
        </label>
        <div className="geo-search">
          <input type="search" value={query} data-geo-query autoComplete="off"
            placeholder={t("Search by name or capital","Busca por nombre o capital")}
            aria-label={t("Search by name or capital","Busca por nombre o capital")} onChange={e=>setQuery(e.target.value)}
            onKeyDown={e=>{if(e.key==="Enter"&&results[0])pick(results[0]);if(e.key==="Escape")setQuery("");}}/>
          {query&&<div className="geo-picks">
            {results.length?results.map(p=><button type="button" key={p.code} onClick={()=>pick(p)}><Flag place={p}/>{p.n[l]}</button>):<p>{t("Try a shorter name.","Prueba con menos letras.")}</p>}
          </div>}
        </div>
        {!query&&<><div className="geo-favorites">
          {["MX","CA","BR","JP","EG","AU"].map(code=>{
            const p=places.find(item=>item.code===code)!;
            return <button type="button" key={code} data-geo-jump={code} aria-label={p.n[l]} title={p.n[l]} aria-pressed={place===p} onClick={()=>pick(p)}><Flag place={p}/></button>;
          })}
        </div>
        <div className="geo-distance">
          <label>{t("Measure from","Medir desde")}
            <select data-geo-origin value={start.code} onChange={e=>{setStart(places.find(p=>p.code===e.target.value)!);if(route){setRoute(null);center(place);}}}>
              {sorted.map(p=><option key={p.code} value={p.code}>{p.n[l]}</option>)}
            </select>
          </label>
          <strong>≈ {distance(start,place).toLocaleString(es?"es-MX":"en-US")} km</strong>
          <small>{start.c[l]||start.n[l]} → {place.c[l]||place.n[l]} · {t("Shortest path on a globe","Ruta más corta sobre la esfera")}</small>
          {start!==place&&<button type="button" data-geo-route aria-pressed={!!route} onClick={()=>{
            if(route){setRoute(null);center(place);return;}
            const points=routePoints(start,place);
            setRoute(points);center(points[Math.floor(points.length/2)]);
          }}>{route?t("Hide route","Ocultar ruta"):t("Show route","Mostrar ruta")}</button>}
        </div></>}
      </section>}
    </div>
    <details className="geo-info"><summary>{t("How this map works","Cómo funciona el mapa")}</summary>
      <p>{t("The red pin marks a capital or government seat, or a point in a region without a city listed. Distances follow Earth’s curve. Borders are simplified and some are disputed. Choose tiny islands from the list.","El marcador rojo señala una capital, una sede de gobierno o un punto de la región si no hay ciudad indicada. Las distancias siguen la curva terrestre. Las fronteras están simplificadas y algunas están en disputa. Elige las islas pequeñas en la lista.")}</p>
      <small>Natural Earth · flag-icons © Panayiotis Lipiridis (MIT) · <a href={creditsURL} download="world-atlas-credits.md">{t("Download sources","Descargar fuentes")}</a></small>
    </details>
  </div>;
}
