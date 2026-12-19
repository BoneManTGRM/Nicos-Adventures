import { cancelNarration } from "./nico/speechCoordinator";
import { learningLabEnabled } from "./learning/enabled";
const NicoLabs = lazy(() => import("./labs/NicoLabs"));
const LearningLab = lazy(() => import("./learning/LearningLab"));
import { lazy, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { SectionId } from "./types";
import { focusNavigationHeading } from "./app/navigationFocus";
import type { StarBridgeEvent } from "./game/goldenAdventure";
import { JourneyNavigation, type JourneyMenuKind } from "./world/JourneyNavigation";
import { nextAdventure } from "./world/journey";
import { tr, ui } from "./i18n/core";
import { useAppStore } from "./app/AppStoreContext";
import { applyStarBridgeEvent } from "./game/goldenAdventureProfile";
import { hasDinosaurValleyAccess } from "./game/starBridgeRepair";
const JourneyMenu = lazy(() => import("./world/JourneyMenu").then(module => ({ default: module.JourneyMenu })));
const ArtStudio = lazy(() => import("./world/ArtStudio").then(module => ({ default: module.ArtStudio })));
import { Badges } from "./world/Badges";
import { AppHeader, BottomNavigation, PageTitle } from "./world/common";
import { DinosaurValley } from "./world/DinosaurValley";
const Museum = lazy(() => import("./world/Museum").then(module => ({ default: module.Museum })));
const MonsterLab = lazy(() => import("./world/MonsterWorld").then(module => ({ default: module.MonsterLab })));
const MonsterHabitats = lazy(() => import("./world/MonsterWorld").then(module => ({ default: module.MonsterHabitats })));
const PetWorkshop = lazy(() => import("./world/PetWorkshop").then(module => ({ default: module.PetWorkshop })));
const RoboLab = lazy(() => import("./world/RoboLab").then(module => ({ default: module.RoboLab })));
const Settings = lazy(() => import("./world/Settings").then(module => ({ default: module.Settings })));
import { StoryCastle } from "./world/StoryCastle";
const WorldMap = lazy(() => import("./world/WorldMap").then(module => ({ default: module.WorldMap })));
import { VisitorCounter } from "./world/VisitorCounter";
import { WORLD_SECTIONS } from "./world/catalogs";
import "./styles.css";
import "./world/connected-world.css";
import "./full-world.css";
import "./feature-parity.css";
import "./world/system-parity.css";
import "./world/progression.css";
import "./world/creative-memory.css";
import "./world/robot-home-polish.css";
import "./world/story-mobile-fixes.css";
import "./world/local-media-art.css";
import "./world/site-polish.css";
import "./world/connected-polish.css";
import "./world/atlas-arrival.css";
const Arcade = lazy(() => import("./world/Arcade").then(module => ({ default: module.Arcade })));
const RobotHome = lazy(() => import("./world/RobotHome").then(module => ({ default: module.RobotHome })));
const CousinsAdventure = lazy(() => import("./world/CousinsAdventure").then((module) => ({ default: module.CousinsAdventure })));
const BeccaCorner = lazy(() => import("./world/BeccaCorner").then((module) => ({ default: module.BeccaCorner })));
const AnimalForest = lazy(() => import("./world/AnimalForest").then((module) => ({ default: module.AnimalForest })));
if (typeof window !== "undefined" && "scrollRestoration" in window.history) window.history.scrollRestoration = "manual";
type Announcement = { id: number; message: string };
const gameLinks = ["arcade", "friends-map", "number-dash", "monster-garage", "rainbow-kingdom", "monster-rift"];
function linkedSection(): SectionId | null {
 const play = new URLSearchParams(window.location.search).get("play");
 if (play === "nico-labs") return "nico-labs";
 if (play === "story-castle") return "story-castle";
 if (play === "becca-corner") return "becca-corner";
 if (play === "animal-forest") return "animal-forest";
 if (play === "word-rescue" && learningLabEnabled) return "learning-lab";
 return gameLinks.includes(play ?? "") ? "game-arcade" : null;
}
export default function FullApp() {
 const { store, profile:active, setStore, updateProfile, commitProfile } = useAppStore();
 const profile=useMemo(()=>{
  const owner=active.playerName.slice(0,14)||"Explorer";
  const names=[owner+"'s BoltBot","BoltBot de "+owner];
  const name=names[Number(active.language==="es-MX")];
  const local=(robot:typeof active.robot)=>names.includes(robot.name)&&robot.name!==name?{...robot,name}:robot;
  return {...active,robot:local(active.robot),robots:active.robots.map(local)};
 },[active]);
 useEffect(() => { cancelNarration(); return cancelNarration; }, [profile.id, profile.language, profile.selectedSection]);
 const [menu, setMenu] = useState<JourneyMenuKind>(null);
 const [bridgeRequested,setBridgeRequested] = useState(false);
 const [creationIntent,setCreationIntent] = useState<{kind:'art'|'story';id:string}|null>(null);
 const [announcement, setAnnouncement] = useState<Announcement>({ id: 0, message: "" });
 const pendingTitleFocus = useRef<"keyboard" | "pointer" | null>(null);
 const lastNavigationInput = useRef<"keyboard" | "pointer">("pointer");
 const announce = (message: string) => setAnnouncement(current => ({ id: current.id + 1, message }));
 useEffect(() => {
  // A workshop can be in the browser history even after leaving Labs for the map.
  const restoreLabs = () => {
   if (linkedSection()==="nico-labs" && profile.selectedSection!=="nico-labs")
    commitProfile(current=>({...current,selectedSection:"nico-labs"}));
   else if (!linkedSection() && profile.selectedSection==="nico-labs" && history.state?.afterLabs) {
    const destination=WORLD_SECTIONS.find(s=>s.id===history.state.afterLabs)?.id;
    if (destination && (destination!=="dinosaur-valley"||hasDinosaurValleyAccess(profile)))
     commitProfile(current=>({...current,selectedSection:destination}));
   }
  };
  window.addEventListener("popstate",restoreLabs);
  return ()=>window.removeEventListener("popstate",restoreLabs);
 }, [profile,commitProfile]);
 useEffect(() => {
  const followMapLink = () => {
   if (["#destinations", "#star-bridge", "#nico-tv"].includes(window.location.hash) && profile.selectedSection !== "world-map") {
    commitProfile(current => ({ ...current, selectedSection: "world-map" }));
   }
  };
  followMapLink();
  window.addEventListener("hashchange", followMapLink);
  return () => window.removeEventListener("hashchange", followMapLink);
 }, [profile.selectedSection, commitProfile]);
 useEffect(() => {
  const section = linkedSection();
  if (section === "nico-labs") {
   // Count a direct visit in the destination passport, including on a fresh profile.
   commitProfile(current => ({
    ...current, selectedSection: section,
    sectionVisits: { ...current.sectionVisits, [section]: current.sectionVisits[section] || 1 },
   }));
  } else if (section && profile.selectedSection !== section) commitProfile(current => ({ ...current, selectedSection: section }));
 // The link is interpreted once on arrival; later navigation follows the player's choice.
 }, []);
 useEffect(() => {
  const section = WORLD_SECTIONS.find(item => item.id === profile.selectedSection) ?? WORLD_SECTIONS[0];
  document.documentElement.lang = profile.language;
  const url = new URL(window.location.href);
  if (url.searchParams.has("lang") && url.searchParams.get("lang") !== profile.language) {
    url.searchParams.set("lang", profile.language);
    window.history.replaceState(window.history.state, "", url);
  }
  document.title = `${tr(section.name, profile.language)} · ${profile.language === "es-MX" ? "El Mundo de Nico" : "Nico's World"}`;
 }, [profile.language, profile.selectedSection]);
 useEffect(() => {
  const rememberKeyboard = () => { lastNavigationInput.current = "keyboard"; };
  const rememberPointer = () => { lastNavigationInput.current = "pointer"; };
  window.addEventListener("keydown", rememberKeyboard, true); window.addEventListener("pointerdown", rememberPointer, true);
  return () => { window.removeEventListener("keydown", rememberKeyboard, true); window.removeEventListener("pointerdown", rememberPointer, true); };
 }, []);
 useLayoutEffect(() => {
  window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  const activation = pendingTitleFocus.current;
  if (!activation) return;
  let firstFrame = 0, secondFrame = 0;
  const focusTitle = focusNavigationHeading;
  const scheduleFocus = () => { firstFrame = window.requestAnimationFrame(() => { secondFrame = window.requestAnimationFrame(focusTitle); }); };
  scheduleFocus();
  if (activation === "pointer") { pendingTitleFocus.current = null; return () => { window.cancelAnimationFrame(firstFrame); window.cancelAnimationFrame(secondFrame); }; }
  const focusAfterKeyUp = () => { scheduleFocus(); pendingTitleFocus.current = null; };
  window.addEventListener("keyup", focusAfterKeyUp, { once: true });
  return () => { window.removeEventListener("keyup", focusAfterKeyUp); window.cancelAnimationFrame(firstFrame); window.cancelAnimationFrame(secondFrame); };
 }, [profile.selectedSection]);
 const presentSection = () => {
  if (["#destinations", "#star-bridge", "#nico-tv"].includes(window.location.hash)) {
   const url = new URL(window.location.href); url.hash = ""; window.history.replaceState(window.history.state, "", url);
  }
  pendingTitleFocus.current = lastNavigationInput.current;
  lastNavigationInput.current = "pointer";
  window.scrollTo({ top: 0, left: 0, behavior: "auto" });
 };
 const open = (sectionId: SectionId) => {
  const linked = linkedSection();
  if (linked && (sectionId !== linked || profile.selectedSection === sectionId)) {
   const url = new URL(window.location.href);
   if (url.searchParams.get("play") === "number-dash") url.searchParams.delete("mode");
   if (linked === "nico-labs") {url.searchParams.delete("lab");url.searchParams.delete("lesson");url.searchParams.delete("topic");url.searchParams.delete("coach");}
   url.searchParams.delete("play"); window.history.replaceState(linked==="nico-labs"?{afterLabs:sectionId}:null, "", url);
  }
  setBridgeRequested(false); setCreationIntent(null); setMenu(null);
  if (sectionId === "dinosaur-valley" && !hasDinosaurValleyAccess(profile)) { announce(profile.language === "es-MX" ? "Completa El Puente Estelar Roto para desbloquear el Valle de Dinosaurios." : "Complete The Broken Star Bridge to unlock Dinosaur Valley."); return; }
  const section = WORLD_SECTIONS.find(item => item.id === sectionId) ?? WORLD_SECTIONS[0]; presentSection();
  commitProfile(current => ({ ...current, selectedSection: sectionId, sectionVisits: { ...current.sectionVisits, [sectionId]: Number(current.sectionVisits[sectionId] ?? 0) + 1 } }));
  announce(`${tr(ui.openDestination, profile.language)}: ${tr(section.name, profile.language)}`);
 };
 const beginStarBridge = () => {
  const sectionId: SectionId = "robo-lab"; presentSection();
  commitProfile(current => { const next = applyStarBridgeEvent(current, { type: "REVEAL_BRIDGE" }); return { ...next, selectedSection: sectionId, sectionVisits: { ...next.sectionVisits, [sectionId]: Number(next.sectionVisits[sectionId] ?? 0) + 1 } }; });
  announce(profile.language === "es-MX" ? "Aventura iniciada: prepara a BoltBot en el Laboratorio de Robots" : "Adventure started: prepare BoltBot in Robo Lab");
 };
 const advanceStarBridge = (event: StarBridgeEvent) => {
  commitProfile(current => applyStarBridgeEvent(current, event));
  const messages: Partial<Record<StarBridgeEvent["type"], { en: string; "es-MX": string }>> = {
   INSPECT_BRIDGE: { en: "Bridge fault inspected.", "es-MX": "Falla del puente inspeccionada." },
   INSTALL_STAR_CORE: { en: "Star Core installed.", "es-MX": "Núcleo Estelar instalado." },
   COMPLETE_ADVENTURE: { en: "Star Bridge restored! Dinosaur Valley unlocked.", "es-MX": "¡Puente Estelar restaurado! Valle de Dinosaurios desbloqueado." },
  };
  const message = messages[event.type]; if (message) announce(message[profile.language]);
 };
 const continueAdventure = () => {
  const next = nextAdventure(profile.adventures.starBridge.step,profile.language);
  if(next.action==='begin') beginStarBridge();
  else if(next.action==='bridge') {open('world-map');setBridgeRequested(true);}
  else open(next.action==='home'?'robot-home':'robo-lab');
 };
 const openCreation = (kind:'art'|'story',id:string) => {
  open(kind==='art'?'art-studio':'story-castle');setCreationIntent({kind,id});
 };
 const page = (() => {
  const props = { profile, update: updateProfile, announce };
  switch (profile.selectedSection) {
   case "nico-labs": return <NicoLabs key={profile.id + "/" + profile.sectionVisits["nico-labs"]} es={profile.language === "es-MX"} />;
   case "learning-lab": return learningLabEnabled ? <LearningLab key={profile.id} /> : <WorldMap profile={profile} open={open} beginStarBridge={beginStarBridge} advanceStarBridge={advanceStarBridge} />;
   case "world-map": return <WorldMap key={profile.sectionVisits["world-map"]} profile={profile} open={open} beginStarBridge={beginStarBridge} advanceStarBridge={advanceStarBridge} onCreate={()=>setMenu('create')} initialBridgeOpen={bridgeRequested} />;
   case "robo-lab": return <RoboLab {...props} open={open} />;
   case "animal-forest": return <Suspense fallback={<div className="fw-empty" role="status">{profile.language === "es-MX" ? "Preparando la expedición animal…" : "Preparing the wildlife expedition…"}</div>}><AnimalForest key={profile.id} {...props} /></Suspense>;
   case "becca-corner": return <Suspense fallback={<div className="fw-empty" role="status">{profile.language === "es-MX" ? "Abriendo el taller mágico…" : "Opening the magic workshop…"}</div>}><BeccaCorner key={profile.id} profileId={profile.id} language={profile.language} /></Suspense>;
   case "cousins-adventure": return <Suspense fallback={<div className="fw-empty" role="status">{profile.language === "es-MX" ? "Abriendo el mapa de aventuras…" : "Opening the adventure map…"}</div>}><CousinsAdventure language={profile.language} /></Suspense>;
   case "monster-lab": return <MonsterLab {...props} />;
   case "monster-habitats": return <MonsterHabitats {...props} openLab={() => open("monster-lab")} />;
   case "art-studio": return <ArtStudio {...props} initialArtworkId={creationIntent?.kind==='art'?creationIntent.id:undefined} openHome={()=>open('robot-home')} />;
   case "story-castle": return <StoryCastle {...props} initialStoryId={creationIntent?.kind==='story'?creationIntent.id:undefined} openHome={()=>open('robot-home')} />;
   case "game-arcade": return <Arcade key={profile.sectionVisits["game-arcade"]} {...props} />;
   case "dinosaur-valley": return <DinosaurValley {...props} />;
   case "pet-workshop": return <PetWorkshop {...props} />;
   case "robot-home": return <RobotHome {...props} open={open} beginStarBridge={beginStarBridge} continueAdventure={continueAdventure} openArtwork={id=>openCreation('art',id)} openStory={id=>openCreation('story',id)} />;
   case "memory-book": return <Museum profile={profile} openCreation={openCreation} />;
   case "badge-book": return <Badges profile={profile} open={open} continueAdventure={continueAdventure} />;
   case "parent-settings": return <Settings store={store} profile={profile} setStore={setStore} update={updateProfile} announce={announce} />;
   default: return <WorldMap profile={profile} open={open} beginStarBridge={beginStarBridge} advanceStarBridge={advanceStarBridge} onCreate={()=>setMenu('create')} initialBridgeOpen={bridgeRequested} />;
  }
 })();
 const playLayout = ['robot-home', 'game-arcade', 'robo-lab'].includes(profile.selectedSection);
 return <div className="fw-app" data-active-section={profile.selectedSection} data-play-layout={playLayout}>
  <a className="fw-skip-link" href="#main-content">{tr(ui.skipToContent, profile.language)}</a>
  <AppHeader profile={profile} open={open} update={updateProfile} announce={announce} />
  {playLayout && <JourneyNavigation compact profile={profile} open={open} showMenu={setMenu} />}
  <div className="sr-only" aria-live="polite" aria-atomic="true" key={announcement.id}>{announcement.message}</div>
  <main id="main-content" data-section-id={profile.selectedSection}><PageTitle sectionId={profile.selectedSection} language={profile.language} /><Suspense fallback={<div className="fw-empty" role="status">{profile.language === 'es-MX' ? 'Preparando tu aventura…' : 'Preparing your adventure…'}</div>}>{page}</Suspense></main>
  <footer className="fw-site-footer"><VisitorCounter language={profile.language}/><div className="fw-site-footer__promise"><strong>{profile.language === "es-MX" ? "Hecho para mentes curiosas" : "Made for curious minds"}</strong><span>{profile.language === "es-MX" ? "Amable · Creativo · Privado por diseño" : "Kind · Creative · Private by design"}</span></div></footer>
  <BottomNavigation profile={profile} open={open} showMenu={setMenu} />
  {menu && <Suspense fallback={<p role="status">{profile.language==='es-MX'?'Abriendo menú…':'Opening menu…'}</p>}><JourneyMenu kind={menu} language={profile.language} open={open} close={()=>setMenu(null)} /></Suspense>}
 </div>;
}
