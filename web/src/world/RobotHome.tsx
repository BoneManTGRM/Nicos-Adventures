import {localizedPoster,posterSubjects} from "./posterSubjects";
import { storyTitle } from "./storyLocale";
import "./home-creations.css";
import { nextAdventure } from "./journey";
import { lazy, Suspense, useMemo, useState } from "react";
import type { ArtworkRecord, LocalProfile, PetRecord, Robot, SectionId } from "../types";
import { optionLabel } from "../i18n/display";
import { ROOM_DECORATIONS } from "./catalogs";
import type { Announce, UpdateProfile } from "./common";
import { EmptyState } from "./common";
import { completeOnce, hasCompleted } from "./progression";
import { roomGoalId } from "./creativeProgression";
import { PetArt } from "./PetArt";
import { awardHomecoming } from "../game/goldenAdventureProfile";
import { LivingHome } from "./LivingHome";
import { DASH_UPGRADES, upgradeRobot } from './companionEvolution';
import './companion-evolution.css';
import { RoomIcon } from './RoomIcon';
import { HomeDecoration } from './HomeDecoration';
import './room.css';

const HomeTheater = lazy(() => import("./HomeTheater").then(module => ({ default: module.HomeTheater })));

type RoomGoal = { id: "robot-team" | "pet-companion" | "art-display" | "decorator"; emoji: string; title: { en: string; "es-MX": string }; ready: boolean; reward: number };
export const ROOM_DECORATION_VISUALS: Record<string, { icon: string; className: string }> = {
  "Animal Photo Wall": { icon: "🐾", className: "animal-wall" },
  "Charging Dock": { icon: "⚡", className: "charging-dock" },
  "Trophy Shelf": { icon: "🏆", className: "trophy-shelf" },
  "Mecha Banner": { icon: "⚙️", className: "mecha-banner" },
  "Star Window": { icon: "🌌", className: "star-window" },
  "Monster Plush": { icon: "👾", className: "monster-plush" },
  "Dino Fossil Case": { icon: "🦴", className: "dino-fossil" },
  "Art Gallery": { icon: "🎨", className: "art-gallery" },
};
export function RobotHome({ profile, update, announce, open, beginStarBridge, continueAdventure, openArtwork, openStory }: { profile: LocalProfile; update: UpdateProfile; announce: Announce; open?: (id: SectionId) => void; beginStarBridge?: () => void; continueAdventure?: () => void; openArtwork?: (id:string)=>void; openStory?: (id:string)=>void }) {
  const language = profile.language;
  const es = language === 'es-MX';
  const stagesCleared = Array.from({ length: 12 }, (_, index) => profile.completedMissions.includes(`arcade:signal-run:${index}`)).filter(Boolean).length;

  const next = nextAdventure(profile.adventures.starBridge.step,language);
  const [theater, setTheater] = useState(false);
  const activePet = profile.pets.find(pet => pet.id === profile.activePetId) ?? profile.pets[0];
  const gallery=useMemo(()=>{if(!profile.artwork.length)return [];const subjects=posterSubjects(profile);return profile.artwork.map(a=>localizedPoster(a,profile,subjects))},[profile]);
  const displayedArtwork = gallery.find(artwork => artwork.id === profile.displayedArtworkId) ?? gallery.at(-1) ?? null;
  const roomGoals = useMemo<RoomGoal[]>(() => [
    ...(profile.robots.length >= 2 || hasCompleted(profile, roomGoalId("robot-team")) ? [{ id: "robot-team" as const, emoji: "🤖", title: { en: "Build a two-robot team", "es-MX": "Forma un equipo de dos robots" }, ready: profile.robots.length >= 2, reward: 1 }] : []),
    { id: "pet-companion", emoji: "🐾", title: { en: "Choose an active pet companion", "es-MX": "Elige una mascota compañera" }, ready: Boolean(activePet), reward: 1 },
    { id: "art-display", emoji: "🖼️", title: { en: "Display artwork at home", "es-MX": "Exhibe una obra en casa" }, ready: Boolean(displayedArtwork), reward: 1 },
    { id: "decorator", emoji: "✨", title: { en: "Place four room decorations", "es-MX": "Coloca cuatro decoraciones" }, ready: profile.decorations.length >= 4, reward: 2 },
  ], [activePet, displayedArtwork, profile.decorations.length, profile.robots.length, profile.completedMissions]);
  const chooseRobot = (robot: Robot) => { update({ ...profile, robot, activeRobotId: robot.id }); announce(language === "es-MX" ? `${robot.name} está activo en la Casa Robot.` : `${robot.name} is active in Robot Home.`); };
  const choosePet = (pet: PetRecord) => { update({ ...profile, activePetId: pet.id }); announce(language === "es-MX" ? `${pet.name} es la mascota compañera.` : `${pet.name} is the companion pet.`); };
  const displayArtwork = (artwork: ArtworkRecord) => { update({ ...profile, displayedArtworkId: artwork.id }); announce(language === "es-MX" ? `${artwork.title} está en exhibición.` : `${artwork.title} is on display.`); };
  const toggleDecoration = (item: string) => {
    const selected = profile.decorations.includes(item);
    const decorations = selected ? profile.decorations.filter(value => value !== item) : [...profile.decorations, item];
    update({ ...profile, decorations });
    announce(language === "es-MX" ? `${optionLabel(item, language)} ${selected ? "quitada" : "agregada"}.` : `${item} ${selected ? "removed" : "added"}.`);
  };
  const claimGoal = (goal: RoomGoal) => {
    const missionId = roomGoalId(goal.id);
    if (!goal.ready || hasCompleted(profile, missionId)) return;
    const completion = completeOnce(profile, missionId, goal.reward); update(completion.profile);
    announce(language === "es-MX" ? `Meta de la Casa Robot completada: ${goal.title[language]}. Ganaste ${goal.reward} estrellas.` : `Robot Home goal completed: ${goal.title[language]}. You earned ${goal.reward} stars.`);
  };
  return <div className="robot-home-system">
    <section className="world-continue"><strong><RoomIcon name="home" />{es ? 'Casa Robot' : 'Robot Home'}</strong>
      {profile.adventures.starBridge.step === 'complete' ? <>
        {!profile.completedMissions.includes('homecoming:star-bridge') && <button onClick={() => update(awardHomecoming(profile))}>{language === 'es-MX' ? 'Traer mi recuerdo a casa' : 'Bring my keepsake home'}</button>}
        <button onClick={() => open?.('story-castle')}>{language === 'es-MX' ? 'Crear otra historia' : 'Make another story'}</button>
      </> : <button onClick={() => continueAdventure ? continueAdventure() : next.action==='begin' ? beginStarBridge?.() : open?.(next.action==='bridge'?'world-map':'robo-lab')}>{next.label}</button>}
    </section>
    <LivingHome profile={profile} update={update} announce={announce} />
    <section className="robot-home-controls" aria-labelledby="robot-home-decor-heading">
      <header>
        <div><h2 id="robot-home-decor-heading">{es ? "Decorar la habitación" : "Decorate the room"}</h2>
        <p>{es ? 'Agrega un objeto y tócalo en tu habitación para moverlo.' : 'Add an item, then tap it in your room to move it.'}</p></div>
        <button type="button" className="room-return" onClick={() => {
          const room = document.querySelector<HTMLElement>('.living-home__room');
          room?.focus({ preventScroll: true });
          room?.scrollIntoView({ block: 'center' });
        }}>{es ? 'Ver habitación' : 'View room'}</button>
      </header>
      <div className="robot-home-decoration-grid">{ROOM_DECORATIONS.map(item => {
        const active = profile.decorations.includes(item);
        return <button type="button" className={active ? "active" : ""} aria-pressed={active} key={item} onClick={() => toggleDecoration(item)}>
          <HomeDecoration item={item} /><span aria-hidden="true">{active ? "✓ " : "＋ "}</span>{optionLabel(item, language)}
        </button>;
      })}</div>
    </section>
    <section className="evolution-panel" aria-label={language === 'es-MX' ? 'Mejoras de BoltBot' : 'BoltBot upgrades'}>
      <h2>⚡ {language === 'es-MX' ? 'Mejora a BoltBot' : 'Upgrade BoltBot'}</h2>
      <p>{language === 'es-MX' ? 'Supera etapas en Carrera de números para mejorar a tu robot activo.' : 'Clear Number Dash stages to upgrade your active robot.'}</p>
      {open && stagesCleared < 3 && <button type="button" className="room-arcade" onClick={() => open('game-arcade')}>{es ? 'Ir a la sala de juegos' : 'Visit the arcade'}</button>}
      <div className="evolution-panel__choices">{DASH_UPGRADES.map(item => {
        const unlocked = stagesCleared >= item.checkpoints;
        const installed = profile.robot.upgrades?.includes(item.id);
        return <div key={item.id}><strong>{language === 'es-MX' ? item.es : item.en}</strong><button type="button" disabled={!unlocked || installed} onClick={() => { update(upgradeRobot(profile, profile.robot.id, item.id)); announce(language === 'es-MX' ? '¡Mejora instalada!' : 'Upgrade installed!'); }}>{installed ? (language === 'es-MX' ? 'Instalada' : 'Installed') : unlocked ? (language === 'es-MX' ? 'Instalar' : 'Install') : `${stagesCleared}/${item.checkpoints} ${es ? (item.checkpoints === 1 ? 'etapa' : 'etapas') : (item.checkpoints === 1 ? 'stage' : 'stages')}`}</button></div>;
      })}</div>
    </section>
    <section className="home-creation-shelf" aria-labelledby="home-creations-title">
      <h2 id="home-creations-title">{language==='es-MX'?'Hecho por ti':'Made by you'}</h2>
      <div>{displayedArtwork&&openArtwork&&<button type="button" data-testid="home-edit-art" onClick={()=>openArtwork(displayedArtwork.id)}><span aria-hidden="true">🖼️</span><strong>{displayedArtwork.title}</strong><small>{language==='es-MX'?'Ver y editar mi obra':'View and edit my artwork'}</small></button>}
      {profile.stories.slice(-3).reverse().map(story=>openStory&&<button type="button" data-testid="home-read-story" key={story.id} onClick={()=>openStory(story.id)}><span aria-hidden="true">📖</span><strong>{storyTitle(story.title,language)}</strong><small>{language==='es-MX'?'Abrir mi cuento':'Open my story'}</small></button>)}
      {!profile.stories.length&&open&&<button type="button" onClick={()=>open('story-castle')}><span aria-hidden="true">📚</span><strong>{language==='es-MX'?'Inventar mi primer cuento':'Make my first story'}</strong></button>}
      </div>
    </section>
    <details open={theater} onToggle={e => setTheater(e.currentTarget.open)} className="robot-home-controls"><summary>📺 {language === 'es-MX' ? 'Televisión de casa · Mis películas' : 'Home TV · My movies'}</summary>{theater && <Suspense fallback={<p role="status">{language === 'es-MX' ? 'Preparando el escenario…' : 'Preparing the stage…'}</p>}><HomeTheater profile={profile} update={update} /></Suspense>}</details>
    <section className="robot-home-controls" aria-labelledby="robot-home-team-heading">
      <header><div><small>{language === "es-MX" ? "Equipo local" : "Local team"}</small><h2 id="robot-home-team-heading">{language === "es-MX" ? "Quién vive aquí" : "Who lives here"}</h2></div></header>
      <div className="robot-home-control-grid">
        <article><h3>{language === "es-MX" ? "Robot activo" : "Active robot"}</h3><div className="robot-home-choice-list">{profile.robots.map(robot => <button type="button" className={profile.activeRobotId === robot.id ? "active" : ""} aria-pressed={profile.activeRobotId === robot.id} key={robot.id} onClick={() => chooseRobot(robot)}>🤖 {robot.name}</button>)}</div></article>
        <article><h3>{language === "es-MX" ? "Mascota compañera" : "Companion pet"}</h3>{!profile.pets.length ? <div><EmptyState emoji="🐾">{language === "es-MX" ? "Construye una mascota en el taller." : "Build a pet in the workshop."}</EmptyState>{open&&<button type="button" data-testid="home-create-pet" onClick={()=>open('pet-workshop')}>{language==='es-MX'?'Ir al taller de mascotas':'Go to the pet workshop'} →</button>}</div> : <div className="robot-home-choice-list">{profile.pets.map(pet => <button type="button" className={`pet-collection-button ${activePet?.id === pet.id ? "active" : ""}`} aria-pressed={activePet?.id === pet.id} key={pet.id} onClick={() => choosePet(pet)}><PetArt pet={pet} language={language} decorative /><span>{pet.name}</span></button>)}</div>}</article>
        <article><h3>{language === "es-MX" ? "Arte en exhibición" : "Artwork on display"}</h3>{!profile.artwork.length ? <div><EmptyState emoji="🎨">{language === "es-MX" ? "Crea una obra en el Estudio de arte." : "Create artwork in Art Studio."}</EmptyState>{open&&<button type="button" data-testid="home-create-art" onClick={()=>open('art-studio')}>{language==='es-MX'?'Crear arte para mi habitación':'Make art for my room'} →</button>}</div> : <div className="robot-home-choice-list">{gallery.map(artwork => <button type="button" className={displayedArtwork?.id === artwork.id ? "active" : ""} aria-pressed={displayedArtwork?.id === artwork.id} key={artwork.id} onClick={() => displayArtwork(artwork)}>🖼️ {artwork.title}</button>)}</div>}</article>
      </div>
    </section>
    <section className="room-goal-panel" aria-labelledby="room-goals-heading"><header><div><small>{language === "es-MX" ? "Recompensas únicas" : "One-time rewards"}</small><h2 id="room-goals-heading">{language === "es-MX" ? "Metas de la Casa Robot" : "Robot Home goals"}</h2></div></header><div className="room-goal-grid">{roomGoals.map(goal => {
      const completed = hasCompleted(profile, roomGoalId(goal.id));
      return <article className={`${goal.ready ? "ready" : ""} ${completed ? "completed" : ""}`.trim()} key={goal.id}><span aria-hidden="true">{goal.emoji}</span><div><h3>{goal.title[language]}</h3><small>⭐ {goal.reward}</small></div><button type="button" disabled={!goal.ready || completed} onClick={() => claimGoal(goal)}>{completed ? (language === "es-MX" ? "Completada" : "Completed") : goal.ready ? (language === "es-MX" ? "Reclamar" : "Claim") : (language === "es-MX" ? "En progreso" : "In progress")}</button></article>;
    })}</div></section>
  </div>;
}
