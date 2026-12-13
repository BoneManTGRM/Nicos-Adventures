import { WorldIcon } from "./WorldIcon";
import { openNicoWorld } from "../nico/NicoWorldExperience";
import { JourneyNavigation, type JourneyMenuKind } from "./JourneyNavigation";
import type { ReactNode } from "react";
import type { Language, LocalProfile, SectionId } from "../types";
import { fieldLabel, tr, ui } from "../i18n/core";
import { optionLabel } from "../i18n/display";
import { destinationArt } from "./destinationAtlas";
import { WORLD_SECTIONS } from "./catalogs";

export type UpdateProfile = (profile: LocalProfile) => void;
export type Announce = (message: string) => void;

export const makeId = (prefix: string): string => `${prefix}-${globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2)}`;

export function AppHeader({
  profile,
  open,
  update,
  announce,
}: {
  profile: LocalProfile;
  open: (id: SectionId) => void;
  update: UpdateProfile;
  announce: Announce;
}) {
  const language = profile.language;
  const switchLanguage = () => {
    const nextLanguage: Language = language === "en" ? "es-MX" : "en";
    update({ ...profile, language: nextLanguage });
    announce(tr(ui.changedLanguage, nextLanguage));
  };

  const es = language === "es-MX";
  const current = profile.selectedSection;
  return (
    <header className="fw-topbar">
      <button type="button" className="fw-brand" onClick={() => open("world-map")} aria-label={tr(WORLD_SECTIONS[0].name, language)}>
        <img src="/orbit.svg" width="50" height="50" alt=""/>
        <strong>{es ? "El Mundo de " : "Nico’s "}<b>{es ? "Nico" : "World"}</b></strong>
      </button>
      <nav className="world-links" aria-label={es ? "Accesos rápidos" : "Quick links"}>
        <button type="button" aria-current={current==="world-map"?"page":undefined} onClick={()=>open("world-map")}><WorldIcon name="explore"/>{es?"Descubre":"Discover"}</button>
        <button type="button" aria-current={current==="game-arcade"?"page":undefined} onClick={()=>open("game-arcade")}><WorldIcon name="game"/>{es?"Juegos":"Arcade"}</button>
        <button type="button" onClick={()=>{window.dispatchEvent(new Event("blur"));openNicoWorld("ask");}}><WorldIcon name="club"/>{es?"Casa Club":"Clubhouse"}</button>
      </nav>
      <div className="world-account">
        <button type="button" className="fw-profile-pill world-profile" onClick={()=>open("parent-settings")} aria-label={`${tr(ui.profile, language)}: ${profile.playerName}. ${tr(ui.openDestination,language)}: ${es ? "Adultos y ajustes" : "Parent & Settings"}`}>
         <i aria-hidden="true"/><span>{profile.playerName}</span>
        </button>
        <button type="button" className="fw-profile-pill world-score" onClick={()=>open("badge-book")} aria-label={`${profile.stars} ${tr(ui.stars, language)}`}><WorldIcon name="star"/>{profile.stars}</button>
        <button className="world-lang" lang={es ? "en" : "es-MX"} title={es ? "Switch to English" : "Cambiar a español de México"} type="button" onClick={switchLanguage} aria-label={es ? "Switch to English" : "Cambiar a español de México"}>
          <WorldIcon name="language"/>{es ? "EN" : "ES"}
        </button>
      </div>
    </header>
  );
}

export function PageTitle({ sectionId, language }: { sectionId: SectionId; language: Language }) {
  const section = WORLD_SECTIONS.find((item) => item.id === sectionId) ?? WORLD_SECTIONS[0];
  const illustrated = section.id !== "world-map" && !(["robo-lab", "robot-home", "game-arcade"] as SectionId[]).includes(section.id);
  return (
    <header className={`fw-page-header${illustrated ? " atlas-arrival" : ""}`} data-section-id={section.id}>
      {illustrated && section.id !== "world-map" ? <img className="atlas-arrival__art" src={destinationArt(section.id)} alt="" decoding="async" /> : <span aria-hidden="true">{section.emoji}</span>}
      <div>
        <small>{tr(ui.destination, language)}</small>
        <h1 id="page-title" tabIndex={-1}>{tr(section.name, language)}</h1>
        <p>{tr(section.description, language)}</p>
      </div>
    </header>
  );
}

export function BottomNavigation({profile,open,showMenu}:{profile:LocalProfile;open:(id:SectionId)=>void;showMenu?:(kind:JourneyMenuKind)=>void}) {
  return <JourneyNavigation profile={profile} open={open} showMenu={showMenu} />;
}

export function LocalizedSelect({
  field,
  values,
  value,
  language,
  onChange,
}: {
  field: string;
  values: string[];
  value: string;
  language: Language;
  onChange: (value: string) => void;
}) {
  return (
    <label>
      {fieldLabel(field, language)}
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {values.map((item) => <option value={item} key={item}>{optionLabel(item, language)}</option>)}
      </select>
    </label>
  );
}

export function EmptyState({ emoji, children }: { emoji: string; children: ReactNode }) {
  return (
    <div className="fw-empty fw-empty--polished" role="status">
      <span aria-hidden="true">{emoji}</span>
      <p>{children}</p>
    </div>
  );
}
