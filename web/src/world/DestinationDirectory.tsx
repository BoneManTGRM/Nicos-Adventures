import { Fragment, useRef, useState } from "react";
import { tr } from "../i18n/core";
import { learningLabEnabled } from "../learning/enabled";
import type { LocalProfile, SectionId } from "../types";
import { WORLD_SECTIONS } from "./catalogs";
import { atlasGroups, destinationArt, destinationGroup, type AtlasFilter } from "./destinationAtlas";
import "./destination-directory.css";

type VisitFilter = "any" | "visited" | "unvisited";

function searchText(text: string) {
  return text.toLowerCase().normalize("NFD").replace(/\p{M}|['’]/gu, "");
}

const destinations = WORLD_SECTIONS.flatMap(section => {
  if (section.id === "world-map" || (section.id === "learning-lab" && !learningLabEnabled)) return [];
  return [{
    ...section, id: section.id, group: destinationGroup[section.id],
    keywords: searchText([section.name.en, section.name["es-MX"], section.description.en, section.description["es-MX"],
      section.id==="nico-labs" ? "Cambridge English inglés science ciencia math matemáticas música music engineering ingeniería" : "",
      section.id==="game-arcade" ? "play games jugar juegos" : "",
      section.id==="story-castle" ? "read stories books leer libros cuentos" : ""].join(" ")),
  }];
});

// NicoPortalArt mounts the Clubhouse directly into this grid, outside WORLD_SECTIONS.
const clubhouse = searchText("Nico’s Clubhouse Ask Nico questions and make little movies Casa Club de Nico Pregúntale a Nico y crea pequeñas películas");
const total = destinations.length + 1;

export function filterDestinations(profile: LocalProfile, filter: AtlasFilter, visits: VisitFilter, query: string) {
  const terms = searchText(query).trim().split(/\s+/);
  function matches(group: AtlasFilter, stamped: boolean, keywords: string) {
    return (filter === "all" || group === filter)
      && (visits === "any" || (visits === "visited") === stamped)
      && terms.every(term => keywords.includes(term));
  }
  const visited = destinations.filter(place => profile.sectionVisits[place.id]).length + Number(!!profile.nico.clubhouseVisited);
  const visible = destinations.filter(place => matches(place.group, !!profile.sectionVisits[place.id], place.keywords));
  const showClubhouse = matches("home", !!profile.nico.clubhouseVisited, clubhouse);
  return { visible, showClubhouse, visited, count: visible.length + Number(showClubhouse) };
}

const symbols = {
  all: <path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z" />,
  explore: <><circle cx="12" cy="12" r="9.5" /><path d="m16.5 7.5-3 6-6 3 3-6z" /></>,
  create: <path d="M8 14C11 9 18 2 21 3s-6 11-10 13M11 16c0 5-6 6-9 4 3-1 1-7 6-6l3 2Z" />,
  home: <path d="M3 10 12 3l9 7v10H15v-7H9v7H3z" />,
  search: <><circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/></>,
  clear: <path d="M6 6l12 12M6 18 18 6"/>,
  lock: <><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 5v2"/></>,
  passport: <><rect x="4" y="2" width="16" height="20" rx="3"/><path d="m12 5 1.5 3.5L17 10l-3.5 1.5L12 15l-1.5-3.5L7 10l3.5-1.5ZM9 18h6"/></>,
  down: <path d="m6 9 6 6 6-6" />,
};
function Icon({ name }: { name: keyof typeof symbols }) {
  return <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{symbols[name]}</svg>;
}

export function DestinationDirectory({ profile, open, valleyUnlocked }: {
  profile: LocalProfile;
  open: (id: SectionId) => void;
  valleyUnlocked: boolean;
}) {
  const [filter, setFilter] = useState<AtlasFilter>("all");
  const [visits, setVisits] = useState<VisitFilter>("any");
  const [query, setQuery] = useState("");
  const search = useRef<HTMLInputElement>(null);
  const language = profile.language;
  const es = language === "es-MX";
  const { visible, showClubhouse, visited, count } = filterDestinations(profile, filter, visits, query);
  const [details, setDetails] = useState(false);
  const groups = { explore: es?"Juega y explora":"Play & explore", create: es?"Aprende y crea":"Learn & create", home: es?"Mi mundo":"My world" };
  const ordered = Object.keys(groups).flatMap(group => visible.filter(place => place.group===group));
  const showBridge = !valleyUnlocked && query.trim().length > 0 && visible.some(place => place.id === "dinosaur-valley");
  const searchLabel = es ? "Buscar destinos" : "Search destinations";
  function clearSearch() {
    setQuery("");
    search.current?.focus();
  }

  return <>
    <header className="atlas-directory-head" id="destinations">
      <div className="atlas-directory-heading">
        <h2 tabIndex={-1} id="atlas-directory-title">{es ? "Guía de destinos" : "Destination guide"}</h2>
        <div className="atlas-passport" role="img" aria-label={es ? `Pasaporte: ${visited} de ${total} lugares visitados` : `Passport: ${visited} of ${total} places visited`}>
          <Icon name="passport" /> {es ? "Pasaporte" : "Passport"} <b>{visited}/{total}</b>
          <span className="atlas-passport__track">
            {Array.from({ length: total }, (_, index) => <i key={index} className={index < visited ? "filled" : undefined} />)}
          </span>
        </div>
      </div>
      <div className="atlas-directory-tools">
        <div className="atlas-filters" role="group" aria-label={es ? "Filtrar destinos" : "Filter destinations"}>
          {(Object.keys(atlasGroups) as AtlasFilter[]).map(key => <button key={key} type="button" aria-controls="atlas-places"
            aria-pressed={key === filter} onClick={() => setFilter(key)}>
            <Icon name={key} />{tr(atlasGroups[key], language)}
          </button>)}
        </div>
        <div className="atlas-search">
          <Icon name="search" />
          <input ref={search} type="search" autoComplete="off" aria-controls="atlas-places" aria-label={searchLabel}
            placeholder={es ? "Buscar" : "Search"} value={query} onChange={event => setQuery(event.target.value)} />
          {query && <button type="button" aria-label={es ? "Borrar búsqueda" : "Clear search"} onClick={clearSearch}><Icon name="clear" /></button>}
        </div>
        <div className="atlas-visits">
          <select aria-controls="atlas-places" aria-label={es ? "Filtrar por visitas" : "Filter by visits"}
            value={visits} onChange={event => setVisits(event.target.value as VisitFilter)}>
            <option value="any">{es ? "Visitas" : "All visits"}</option>
            <option value="visited">{es ? "Visitados" : "Visited"}</option>
            <option value="unvisited">{es ? "Sin visitar" : "Unvisited"}</option>
          </select>
          <Icon name="down" />
        </div>
      </div>
      <button type="button" className="nw-details" aria-controls="atlas-places" aria-pressed={details} onClick={()=>setDetails(!details)}>
        {details?(es?"Vista compacta":"Compact view"):(es?"Ver descripciones":"Show descriptions")}
      </button>
      {showBridge && <a className="atlas-unlock" href="#star-bridge">
        <Icon name="lock" />{es ? "Ir al Puente Estelar para desbloquear el valle" : "Go to the Star Bridge to unlock Dinosaur Valley"}
      </a>}
    </header>
    <section id="atlas-places" data-compact={!details} className="fw-destination-grid atlas-directory" aria-labelledby="atlas-directory-title" data-clubhouse={showClubhouse} data-count={count}>
      {count === 0 && <div className="atlas-empty">
        <strong>{es ? "No hay destinos con esos filtros." : "No destinations match those filters."}</strong>
        <button type="button" onClick={() => { setFilter("all"); setVisits("any"); clearSearch(); }}>
          {es ? "Ver todos los destinos" : "Show all destinations"}
        </button>
      </div>}
      {ordered.map((place,index) => {
        const locked = place.id === "dinosaur-valley" && !valleyUnlocked;
        const title = tr(place.name, language);
        const description = locked
          ? es ? "Juega con sombras y repara el Puente Estelar para entrar." : "Play the shadow game, then fix the Star Bridge to enter."
          : tr(place.description, language);
        const stamped = !!profile.sectionVisits[place.id];
        return <Fragment key={place.id}>
          {ordered[index-1]?.group!==place.group && <h3 className="nw-group">{groups[place.group]}</h3>}
          <button type="button" className={`fw-destination atlas-place${locked ? " is-locked" : ""}`} data-group={place.group} key={place.id}
          aria-haspopup={locked?"dialog":undefined} onClick={() => open(place.id)} aria-label={`${title}. ${description}${stamped ? es ? " Ya visitado." : " Visited." : ""}`}>
          <span className="atlas-place__picture" aria-hidden="true">
            <img src={destinationArt(place.id)} alt="" loading="lazy" decoding="async" width="380" height="252" />
            {locked ? <span className="atlas-place__stamp"><Icon name="lock" />{es ? "Bloqueado" : "Locked"}</span>
              : stamped && <span className="atlas-place__stamp">{es ? "✓ Visitado" : "✓ Visited"}</span>}
          </span>
          <strong>{title}</strong>
          <small>{description}</small>
          {locked&&<span className="dv-try">{es?"Jugar ahora":"Play now"} →</span>}
        </button></Fragment>;
      })}
      {/* A stable end to the list keeps new results ahead of the portaled Clubhouse. */}
      <span role="status" className="sr-only">{count === 1 ? es ? "1 destino" : "1 destination" : es ? `${count} destinos` : `${count} destinations`}</span>
    </section>
  </>;
}
