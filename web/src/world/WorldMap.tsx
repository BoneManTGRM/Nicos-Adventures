import {suggest,dayNumber} from "../labs/dailyMissions";
import { WorldIcon } from "./WorldIcon";
import { useArcadeFavorites } from "./ArcadeFavorites";
import { destinationArt } from "./destinationAtlas";
import keyArt from "../assets/atlas/starlight.webp";
import "./discovery.css";
import "./home-guide.css";
import { DestinationDirectory } from "./DestinationDirectory";
import "./star-bridge-map.css";
import "./destination-atlas.css";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { mergeAnimalLibrary } from "../FeatureArt";
import type { StarBridgeEvent } from "../game/goldenAdventure";
import { hasDinosaurValleyAccess } from "../game/starBridgeRepair";
import { optionLabel } from "../i18n/options";
import { RobotStage } from "../RobotStage";
import type { LocalProfile, SectionId } from "../types";
import { tr, ui } from "../i18n/core";
import { NicoVideoCard } from "./NicoVideoCard";
import { nextAdventure } from "./journey";
import { TlalmanalcoEntry } from "./TlalmanalcoEntry";
import { AppleHollowEntry } from "./AppleHollowEntry";
import { MoonpawEntry } from "./MoonpawEntry";
import { MascarasEntry } from "./MascarasEntry";
import { SkullwingEntry } from "./SkullwingEntry";
import { LumaLagoonEntry } from "./LumaLagoonEntry";
import { TimberlineEntry, safariTitle } from "./TimberlineEntry";
import { StarfallEntry } from "./StarfallEntry";
import { StarBridgeMap } from "./StarBridgeMap";

const DinoPreview = lazy(() => import("./DinoPreview"));
const BrokenStarBridge = lazy(() => import("./BrokenStarBridge").then((module) => ({
  default: module.BrokenStarBridge,
})));
const LivingWorldAtlas = lazy(() => import("./LivingWorldAtlas").then((module) => ({
  default: module.LivingWorldAtlas,
})));

const picks = [
  ["apple-hollow", "Apple Hollow", AppleHollowEntry, "Valle Manzana"],
  ["moonpaw", "Moonpaw: Star Breaker", MoonpawEntry, "Moonpaw · Rompeastros"],
  ["tlalmanalco", "Tlalmanalco", TlalmanalcoEntry],
  ["luma-lagoon", "Luma Lagoon", LumaLagoonEntry, "Laguna Luma"],
  ["starfall-anglers", "Starfall Anglers", StarfallEntry],
  ["mascaras", "Máscaras del Volcán", MascarasEntry],
  ["skullwing", "Skullwing", SkullwingEntry],
  ["timberline-hunt", safariTitle.en, TimberlineEntry, safariTitle["es-MX"]],
] as const;

function GameShelf({profile, allGames}: {profile:LocalProfile; allGames:()=>void}) {
  const es=profile.language==="es-MX";
  const reel=useRef<HTMLDivElement>(null);
  const {favorites,toggle}=useArcadeFavorites(profile.id);
  const [ends,setEnds]=useState({start:true,end:false});
  useEffect(()=>{
    const row=reel.current!;
    function update() {
      const start=row.scrollLeft<2,end=row.scrollLeft+row.clientWidth>=row.scrollWidth-2;
      setEnds(prev=>prev.start===start&&prev.end===end?prev:{start,end});
    }
    const observer=new ResizeObserver(update);
    observer.observe(row);
    row.addEventListener('scroll',update);
    return ()=>{observer.disconnect();row.removeEventListener('scroll',update);};
  },[]);
  function page(direction:number) {
    const row=reel.current!;
    const width=(row.children[1] as HTMLElement).offsetLeft-(row.children[0] as HTMLElement).offsetLeft;
    row.scrollBy({left:direction*width*Math.max(1,Math.round(row.clientWidth/width)),behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }
  return <section className="world-game-shelf" aria-labelledby="game-shelf-title">
    <div className="shelf-heading">
      <h2 id="game-shelf-title"><WorldIcon name="game"/>{es?"Juegos destacados":"Featured games"}</h2>
      <button type="button" onClick={allGames} className="shelf-all" aria-label={es?"Todos los juegos. Abrir destino: Sala de juegos":"All games. Open destination: Game Arcade"}>{es?"Todos los juegos":"All games"}</button>
      <button type="button" className="shelf-turn prev" disabled={ends.start} onClick={()=>page(-1)} aria-label={es?"Juegos anteriores":"Previous games"}><WorldIcon name="next"/></button>
      <button type="button" className="shelf-turn" disabled={ends.end} onClick={()=>page(1)} aria-label={es?"Más juegos":"Next games"}><WorldIcon name="next"/></button>
    </div>
    <div ref={reel} className="shelf-track">
      {picks.map(([id,name,Entry,spanish])=>{
        const liked=favorites.includes(id);
        const title=es && spanish ? spanish : name;
        return <div className="game-box" key={id}>
          <Entry es={es}/>
          <button type="button" className="save-game" onClick={()=>toggle(id)} aria-pressed={liked} aria-label={es?`Favorito · ${title}`:`Favorite · ${title}`}><WorldIcon name="heart"/></button>
          <span className="shelf-play"><WorldIcon name="play"/></span>
        </div>;
      })}
    </div>
  </section>;
}

export function WorldMap({
  profile,
  open,
  beginStarBridge,
  advanceStarBridge,
  onCreate, initialBridgeOpen = false,
}: {
  profile: LocalProfile;
  open: (id: SectionId) => void;
  beginStarBridge: () => void;
  advanceStarBridge: (event: StarBridgeEvent) => void;
  onCreate?: () => void; initialBridgeOpen?: boolean;
}) {
  const mission = suggest(profile.dailyMissions??{},dayNumber(),profile.id).reason;
  const language = profile.language;
  const es = language === "es-MX";
  const next = nextAdventure(profile.adventures.starBridge.step, language);
  const [bridgeOpen, setBridgeOpen] = useState(initialBridgeOpen);
  const discovered = mergeAnimalLibrary(profile.animals).filter((animal) => animal.discovered).length;
  const dinosaurValleyAvailable = hasDinosaurValleyAccess(profile);
  const [preview,setPreview] = useState(false);
  const visit = (id:SectionId) => {
    if (id==="dinosaur-valley"&&!dinosaurValleyAvailable) setPreview(true);
    else open(id);
  };
  function travel(){
    setPreview(false);
    if(next.action==="begin")beginStarBridge();
    else if(next.action==="bridge"){
      window.scrollTo(0,0);
      setBridgeOpen(true);
    }else open(next.action==="home"?"robot-home":"robo-lab");
  }
  useEffect(() => {
    const anchor = window.location.hash;
    if (!["#destinations", "#star-bridge", "#nico-tv"].includes(anchor)) return;
    const frame = requestAnimationFrame(() => document.getElementById(anchor.slice(1))?.scrollIntoView({ block: "start" }));
    return () => cancelAnimationFrame(frame);
  }, []);
  if (bridgeOpen) {
    return (
      <Suspense fallback={<div className="fw-empty" role="status">{language === "es-MX" ? "Preparando el Puente Estelar…" : "Preparing the Star Bridge…"}</div>}>
        <BrokenStarBridge
          state={profile.adventures.starBridge}
          robot={profile.robot}
          language={language}
          advance={advanceStarBridge}
          close={() => setBridgeOpen(false)}
          visitValley={() => open("dinosaur-valley")}
        />
      </Suspense>
    );
  }
  return (
    <div className="fw-grid fw-grid--map">
      <nav className="nw-start" aria-label={es?"Elige una actividad":"Choose an activity"}>
        <div className="nw-paths">
          <button type="button" onClick={()=>open("game-arcade")}>
            <img alt="" src={destinationArt("game-arcade")}/><strong>{es?"Juegos":"Games"}</strong>
          </button>
          <button type="button" data-testid="world-labs" onClick={()=>open("nico-labs")}>
            <img alt="" src={destinationArt("nico-labs")}/><strong>Nico Labs</strong>
            {(mission==="complete"||mission==="resume")&&<b className="nw-mark" aria-hidden="true">{mission==="complete"?"✓":"▶"}</b>}
            <span className="sr-only">{mission==="complete" ? (es?"¡Misión de hoy cumplida!":"Today’s mission complete!")
              : mission==="resume" ? (es?"Continúa tu misión":"Continue your mission")
              : mission==="practiced" ? (es?"Práctica registrada":"Practice logged")
              : (es?"Tu misión de hoy está lista":"Today’s mission is ready")}</span>
          </button>
          <button type="button" onClick={()=>open("story-castle")}>
            <img alt="" src={destinationArt("story-castle")}/><strong>{es?"Cuentos":"Stories"}</strong>
          </button>
          <button type="button" data-testid="world-create" onClick={event=>{event.currentTarget.focus({preventScroll:true});if(onCreate)onCreate();else open('art-studio');}}>
            <img alt="" src={destinationArt("art-studio")}/><strong>{es?"Crear":"Create"}</strong>
          </button>
        </div>
        <div className="nw-links">
          <a href="#destinations"><WorldIcon name="explore"/>{es?"Lugares":"All places"}</a>
          <button type="button" data-testid="world-explore" onClick={()=>{const target=document.getElementById('world-atlas-title');target?.scrollIntoView({block:'start',behavior:'auto'});target?.focus({preventScroll:true});}}><WorldIcon name="map"/>{es?'Mapa':'World map'}</button>
          <a href="#nico-tv"><WorldIcon name="tv"/>Nico TV</a>
        </div>
      </nav>
      <section className="world-welcome quest" aria-labelledby="quest-title">
        <img className="quest-art" alt="" src={keyArt} width="2172" height="724" fetchPriority="high"/>
        <div className="quest-copy">
          <a className="quest-status" href="#star-bridge"><WorldIcon name="star"/>{dinosaurValleyAvailable?(es?"Misión cumplida":"Quest complete"):es?"Misión principal":"Main quest"}</a>
          <h2 id="quest-title">{es?"El Puente":dinosaurValleyAvailable?"The shining":"The Broken"} <em>{es?(dinosaurValleyAvailable?"Estelar":"Estelar Roto"):"Star Bridge"}</em></h2>
          <p>{dinosaurValleyAvailable?(es?"¡Lo lograste! Ya puedes explorar el Valle de Dinosaurios.":"You lit the way! Dinosaur Valley is open."):(es?"Ayuda a BoltBot a iluminar el camino al Valle de Dinosaurios.":"Help BoltBot light the way to Dinosaur Valley.")}</p>
          <div className="quest-buttons">
            <button type="button" data-testid="continue-world" data-next-objective={profile.adventures.starBridge.step} onClick={travel}><WorldIcon name="play"/>{next.label}</button>
          </div>
        </div>
      </section>
      <GameShelf profile={profile} allGames={()=>open('game-arcade')}/>
      <DestinationDirectory profile={profile} open={visit} valleyUnlocked={dinosaurValleyAvailable} />
      <Suspense fallback={<div className="fw-empty" role="status">{language === "es-MX" ? "Despertando el Mundo de Nico…" : "Waking up Nico's World…"}</div>}>
        <LivingWorldAtlas language={language} dinosaurValleyAvailable={dinosaurValleyAvailable} open={visit} />
      </Suspense>
      <StarBridgeMap
        state={profile.adventures.starBridge}
        language={language}
        begin={beginStarBridge}
        openRoboLab={() => open("robo-lab")}
        openBridge={() => setBridgeOpen(true)}
        openDinosaurValley={() => open("dinosaur-valley")}
      />
      {preview&&<Suspense fallback={<div role="status">{es?"Abriendo…":"Opening…"}</div>}>
        <DinoPreview es={es} go={travel} action={next.label} close={()=>setPreview(false)}/>
      </Suspense>}
      <NicoVideoCard language={language} />
      <article className="fw-hero-card" aria-label={language === "es-MX" ? "Equipo de aventura" : "Adventure team"}>
        <RobotStage
          robot={{...profile.robot,personality:optionLabel(profile.robot.personality,language)}}
          ariaLabel={tr(ui.robotPreview, language)}
          statusLabel={tr(ui.ready, language)}
          levelLabel={tr(ui.levelShort, language)}
        />
        <div className="fw-stat-row" aria-label={language === "es-MX" ? "Progreso del jugador" : "Player progress"}>
          <span aria-label={`${profile.stars} ${tr(ui.stars, language)}`}>⭐ {profile.stars}</span>
          <span aria-label={`${profile.robots.length} ${tr(ui.robots, language)}`}>🤖 {profile.robots.length}</span>
          <span aria-label={`${discovered} ${tr(ui.animals, language)}`}>🐾 {discovered}</span>
          <span aria-label={`${profile.monsters.length} ${tr(ui.monsters, language)}`}>👾 {profile.monsters.length}</span>
        </div>
      </article>

    </div>
  );
}
