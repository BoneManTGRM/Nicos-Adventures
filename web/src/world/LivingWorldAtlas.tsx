import type { CSSProperties } from "react";
import { tr, type Localized } from "../i18n/core";
import type { Language, SectionId } from "../types";
import { WORLD_SECTIONS } from "./catalogs";
import { IllustratedWorldMap } from "./IllustratedWorldMap";
import { isWorldAtlasLandmarkLocked, WORLD_ATLAS_LANDMARKS } from "./livingWorldAtlas";
import "./living-world-atlas.css";

const copy = {
  title: { en: "A whole world is waking up", "es-MX": "Todo un mundo está despertando" },
  scene: { en: "Living illustrated map of Nico's World", "es-MX": "Mapa ilustrado viviente del Mundo de Nico" },
  instructions: { en: "Choose a landmark below. No dragging or time limit.", "es-MX": "Elige un lugar abajo. No necesitas arrastrar ni tienes límite de tiempo." },
  landmarks: { en: "Featured world landmarks", "es-MX": "Lugares destacados del mundo" },
  openRoute: { en: "Star Bridge restored", "es-MX": "Puente Estelar restaurado" },
  route: { en: "Repair the Star Bridge", "es-MX": "Repara el Puente Estelar" },
  lockedRoute: { en: "Repair the Star Bridge to open this route", "es-MX": "Repara el Puente Estelar para abrir esta ruta" },
  visit: { en: "Visit", "es-MX": "Visitar" },
} satisfies Record<string, Localized>;

type Landmark = typeof WORLD_ATLAS_LANDMARKS[number]["id"];

const landmarks = WORLD_ATLAS_LANDMARKS.map((landmark) => ({
  ...landmark,
  section: WORLD_SECTIONS.find(({ id }) => id === landmark.id)!,
}));

const symbols = {
  "robo-lab": <><rect x="3" y="7" width="18" height="14" rx="4" /><path d="M12 7V3M10 3h4M8 12v2m8-2v2m-6 3h4M2 13H1m22 0h-1" /></>,
  "animal-forest": <g fill="currentColor" stroke="none"><ellipse cx="4" cy="10" rx="2.2" ry="3" /><ellipse cx="9" cy="6" rx="2.2" ry="3.2" /><ellipse cx="15" cy="6" rx="2.2" ry="3.2" /><ellipse cx="20" cy="10" rx="2.2" ry="3" /><path d="M4 18q0-2 4-6a5.4 5.4 0 0 1 8 0q4 4 4 6 0 4-5 3l-3-1-3 1q-5 1-5-3Z" /></g>,
  "monster-lab": <><path d="M5 11Q1 9 2 3l6 4a10 10 0 0 1 8 0l6-4q1 6-3 8c5 14-19 14-14 0Z" /><circle cx="12" cy="12" r="3" /><path d="M10 17h4" /></>,
  "story-castle": <path d="M2 21V6h2v2h3V6h1v6h8V6h1v2h3V6h2v15h-8v-3a2 2 0 0 0-4 0v3Zm10-9V2l4 2-4 1" />,
  "dinosaur-valley": <path d="M3 16q7 2 7-6V7q0-4 4-4h5q3 0 3 3v4h-6v4q0 5-6 5H8q-4 0-5-3ZM8 19v2m6-3v3m3-15h.3m-3.3 7h5" />,
  "memory-book": <path d="m2 8 10-6 10 6H2Zm3 4v5m5-5v5m4-5v5m5-5v5M3 21h18" />,
  lock: <><rect x="4" y="10" width="16" height="11" rx="3" /><path d="M7 10V7a5 5 0 0 1 10 0v3m-5 4v3" /></>,
  bridge: <path d="m12 2 2.6 6.6L22 9l-5.5 4.8 1.8 7.2-6.3-4-6.3 4 1.8-7.2L2 9l7.4-.4L12 2Z" />,
};

function SymbolIcon({ name }: { name: Landmark | "lock" | "bridge" }) {
  return <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">{symbols[name]}</svg>;
}

export function LivingWorldAtlas({
  language,
  dinosaurValleyAvailable,
  open,
}: {
  language: Language;
  dinosaurValleyAvailable: boolean;
  open: (id: SectionId) => void;
}) {
  return (
    <section
      className="world-atlas"
      data-valley-status={dinosaurValleyAvailable ? "open" : "locked"}
      data-world-renderer="illustrated-2d"
      aria-labelledby="world-atlas-title"
    >
      <header className="world-atlas__intro">
        <h2 id="world-atlas-title" tabIndex={-1}>{tr(copy.title, language)}</h2>
        <a className="world-atlas__route-status" href="#star-bridge">
          <SymbolIcon name="bridge" />
          {tr(dinosaurValleyAvailable ? copy.openRoute : copy.route, language)}
        </a>
      </header>
      <div className="world-atlas__chart">
        <IllustratedWorldMap
          alt={tr(copy.scene, language)}
          description={tr(copy.instructions, language)}
          dinosaurValleyAvailable={dinosaurValleyAvailable}
        />
        <nav className="world-atlas__landmarks" aria-label={tr(copy.landmarks, language)}>
          {landmarks.map(({ id, position: [x, y], accent, section }) => {
            const locked = isWorldAtlasLandmarkLocked(id, dinosaurValleyAvailable);
            const name = tr(section.name, language);
            const description = tr(locked ? copy.lockedRoute : section.description, language);
            const symbol = locked ? "lock" : id;
            return (
              <button
                type="button"
                className={`world-atlas__landmark${locked ? " is-locked" : ""}`}
                style={{ "--landmark-accent": accent, "--pin-x": x + "%", "--pin-y": y + "%" } as CSSProperties}
                key={id}
                aria-haspopup={locked?"dialog":undefined}
                onClick={() => open(id)}
                aria-label={`${locked?(language==="es-MX"?"Vista previa":"Preview"):tr(copy.visit, language)} ${name}. ${description}`}
              >
                {/* Pin and legend row share a single hit target in the tab order. */}
                <span className="world-atlas__overlay" aria-hidden="true">
                  <span className="world-atlas__pin"><SymbolIcon name={symbol} /></span>
                </span>
                <span className="world-atlas__icon"><SymbolIcon name={symbol} /></span>
                <span className="world-atlas__place">
                  <strong>{name}</strong>
                  {locked && <small>{language==="es-MX"?"Juega con sombras":"Play shadow game"}</small>}
                </span>
              </button>
            );
          })}
        </nav>
      </div>
    </section>
  );
}
