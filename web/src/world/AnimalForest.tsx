import { lazy, Suspense, useLayoutEffect, useMemo, useRef, useState } from "react";
import { mergeAnimalLibrary } from "../FeatureArt";
import type { AnimalRecord, Language, LocalProfile } from "../types";
import { localizeAnimalCompat } from "../i18n/animalsCompat";
import { tr, ui } from "../i18n/core";
import type { Announce, UpdateProfile } from "./common";
import { EmptyState } from "./common";
import { completeOnce, fieldMissionId, hasCompleted } from "./progression";
import { LocalWildlifeArt, type WildlifeMotion } from "./LocalWildlifeArt";
import { wildlifePose } from "./wildlifeMotion";
import { WorldIcon } from "./WorldIcon";
import { animalForestArtStyle } from "./animalForestArt";
import { ANIMAL_HABITAT_TRAILS } from "./animalForestTrail";
import { inHabitat, searchKey, safariText, habitatTitle } from "./safari";
import "./animal-forest-premium.css";
import "./forest-guide.css";
import "./wildlife-motion.css";

const AnimalGeneratorGame = lazy(() =>
  import("./AnimalGeneratorGame").then((module) => ({ default: module.AnimalGeneratorGame })),
);

const AnimalForestTrail = lazy(() =>
  import("./AnimalForestTrail").then((module) => ({
    default: module.AnimalForestTrail,
  })),
);

type FieldMission = {
  id: string;
  emoji: string;
  title: { en: string; "es-MX": string };
  current: number;
  target: number;
  reward: number;
};

function WildlifePortrait({
  animal,
  displayName,
  language,
  frame,
}: {
  animal: AnimalRecord;
  displayName: string;
  language: Language;
  frame: number;
}) {
  return (
    <figure className="real-animal-photo">
      <LocalWildlifeArt animal={animal} displayName={displayName} language={language} frame={frame} />
      <figcaption>
        {displayName} · {language === "es-MX" ? "ilustración privada local" : "private local illustration"}
      </figcaption>
    </figure>
  );
}

export function AnimalForest({
  profile,
  update,
  announce,
}: {
  profile: LocalProfile;
  update: UpdateProfile;
  announce: Announce;
}) {
  const language = profile.language;
  const es = language === "es-MX";
  const [panel, setPanel] = useState<"safari" | "guide" | "quiz" | "missions">("safari");
  const [filter, setFilter] = useState<"all" | "new" | "favorites">("all");
  const [quizStarted, setQuizStarted] = useState(false);
  const [opened, setOpened] = useState(false);
  const tabs = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const root = tabs.current?.closest<HTMLElement>("#root");
    if (!root) return;
    const top = root.querySelector<HTMLElement>(".fw-topbar");
    const bottom = root.querySelector<HTMLElement>(".fw-bottom-nav");
    function measure() {
      if (!root) return;
      const fixed = bottom?.offsetHeight && getComputedStyle(bottom).position === "fixed";
      root.style.setProperty("--forest-top", (top?.offsetHeight || 0) + "px");
      root.style.setProperty(
        "--forest-bottom",
        fixed && bottom ? Math.max(0, innerHeight - bottom.getBoundingClientRect().top + 6) + "px" : "0px",
      );
    }
    measure();
    const observer = new ResizeObserver(measure);
    if (top) observer.observe(top);
    if (bottom) observer.observe(bottom);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
      root.style.removeProperty("--forest-top");
      root.style.removeProperty("--forest-bottom");
      root.scrollTop = 0;
    };
  }, []);
  const animals = useMemo(() => mergeAnimalLibrary(profile.animals), [profile.animals]);
  const [habitat, setHabitat] = useState("All");
  const [query, setQuery] = useState("");
  const [spotlightId, setSpotlightId] = useState(animals[0]?.id ?? "");
  const [wildlifeMotion, setWildlifeMotion] = useState<WildlifeMotion>("idle");
  const spotlightRef = useRef<HTMLDialogElement>(null);
  const habitats = ["All", ...ANIMAL_HABITAT_TRAILS.map((item) => item.id)];
  const stamps = habitats.slice(1).filter((item) => hasCompleted(profile, fieldMissionId("trail-" + item)));
  const choose = (value: string) => {
    setHabitat(value);
    setFilter("all");
    setQuery("");
    if (panel === "safari") tabs.current?.closest("#root")?.scrollTo(0, 0);
  };
  const switchPanel = (next: typeof panel) => {
    if (next === "quiz") setQuizStarted(true);
    setPanel(next);
    tabs.current?.closest("#root")?.scrollTo(0, 0);
  };
  const discoveredAnimals = useMemo(() => animals.filter((animal) => animal.discovered), [animals]);
  const fieldMissions = useMemo<FieldMission[]>(
    () => [
      {
        id: "three-animals",
        emoji: "🔭",
        title: { en: "Discover 3 animals", "es-MX": "Descubre 3 animales" },
        current: discoveredAnimals.length,
        target: 3,
        reward: 2,
      },
      {
        id: "three-habitats",
        emoji: "🗺️",
        title: { en: "Explore 3 habitats", "es-MX": "Explora 3 hábitats" },
        current: new Set(discoveredAnimals.map((animal) => animal.habitat)).size,
        target: 3,
        reward: 2,
      },
      {
        id: "three-favorites",
        emoji: "⭐",
        title: { en: "Choose 3 favorites", "es-MX": "Elige 3 favoritos" },
        current: animals.filter((animal) => animal.favorite).length,
        target: 3,
        reward: 1,
      },
      {
        id: "ten-animals",
        emoji: "🏅",
        title: { en: "Build a 10-animal field guide", "es-MX": "Crea una guía de 10 animales" },
        current: discoveredAnimals.length,
        target: 10,
        reward: 3,
      },
    ],
    [animals, discoveredAnimals],
  );
  const shown = useMemo(
    () =>
      animals.filter((animal) => {
        const localized = localizeAnimalCompat(animal, language);
        const term = searchKey(query);
        const matchesFilter = filter === "all" || (filter === "new" ? !animal.discovered : animal.favorite);
        const words = [
          animal.name,
          localized.name,
          animal.habitat,
          localized.habitat,
          localized.group,
          localized.region,
        ].join(" ");
        return matchesFilter && inHabitat(animal, habitat) && (!term || searchKey(words).includes(term));
      }),
    [animals, habitat, language, query, filter],
  );
  // Keep long collections inexpensive. Only cards on screen animate.
  useLayoutEffect(() => {
    const root = tabs.current?.closest("#root");
    if (!root || !window.IntersectionObserver || opened || panel === "missions" || panel === "quiz") return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) entry.target.toggleAttribute("data-in-view", entry.isIntersecting);
      },
      { root },
    );
    const cards = root.querySelectorAll(".animal-card-v2");
    cards.forEach((card) => observer.observe(card));
    return () => {
      observer.disconnect();
      cards.forEach((card) => card.removeAttribute("data-in-view"));
    };
  }, [shown, panel, opened]);
  const spotlightSource = animals.find((animal) => animal.id === spotlightId) ?? shown[0] ?? animals[0];
  const spotlightAnimal = spotlightSource ? localizeAnimalCompat(spotlightSource, language) : null;
  const pose = wildlifePose(spotlightId);
  const swims = pose === "swim" || pose === "float";
  const discoveredHabitats = new Set(discoveredAnimals.map((animal) => animal.habitat)).size;
  const favoriteCount = animals.filter((animal) => animal.favorite).length;

  const openSpotlight = (animalId: string) => {
    setSpotlightId(animalId);
    setWildlifeMotion("idle");
    setOpened(true);
    spotlightRef.current?.showModal();
    if (spotlightRef.current) spotlightRef.current.scrollTop = 0;
  };

  const cycleSpotlight = (direction: -1 | 1) => {
    const collection = shown.length ? shown : animals;
    const index = Math.max(
      0,
      collection.findIndex((animal) => animal.id === spotlightSource?.id),
    );
    const next = collection[(index + direction + collection.length) % collection.length];
    if (next) {
      setSpotlightId(next.id);
      setWildlifeMotion("idle");
      if (spotlightRef.current) spotlightRef.current.scrollTop = 0;
    }
  };

  const find = (animalId: string, stamp?: string) => {
    const animal = animals.find((item) => item.id === animalId);
    if (!animal) return;
    let next = profile;
    if (!animal.discovered)
      next = {
        ...profile,
        animals: animals.map((item) => (item.id === animalId ? { ...item, discovered: true } : item)),
        stars: profile.stars + 1,
      };
    if (stamp) next = completeOnce(next, fieldMissionId("trail-" + stamp), 2).profile;
    if (next !== profile) update(next);
    const gained = next.stars - profile.stars;
    announce(
      localizeAnimalCompat(animal, language).name +
        " · " +
        tr(ui.inGuide, language) +
        (gained ? " +" + gained + " ★" : ""),
    );
  };
  const discover = (animalId: string) => {
    const animal = animals.find((item) => item.id === animalId);
    if (!animal || animal.discovered) return;
    find(animalId);
  };
  const toggleFavorite = (animalId: string) => {
    const animal = animals.find((item) => item.id === animalId);
    if (!animal) return;
    const updated = animals.map((item) =>
      item.id === animalId ? { ...item, favorite: !item.favorite } : item,
    );
    update({ ...profile, animals: updated });
    const localized = localizeAnimalCompat(animal, language);
    announce(
      `${localized.name}: ${animal.favorite ? tr(ui.removeFavorite, language) : tr(ui.favorite, language)}`,
    );
  };

  const claimMission = (mission: FieldMission) => {
    const missionId = fieldMissionId(mission.id);
    if (mission.current < mission.target || hasCompleted(profile, missionId)) return;
    const completion = completeOnce(profile, missionId, mission.reward);
    update(completion.profile);
    announce(
      language === "es-MX"
        ? `Misión completada: ${mission.title[language]}. Ganaste ${mission.reward} estrellas.`
        : `Mission completed: ${mission.title[language]}. You earned ${mission.reward} stars.`,
    );
  };

  const playWildlifeMotion = (motion: WildlifeMotion) => {
    setWildlifeMotion(motion);
    if (motion === wildlifeMotion) {
      // Replay without unmounting the artwork or clearing its canvas.
      spotlightRef.current
        ?.querySelector("canvas")
        ?.getAnimations()
        .forEach((animation) => {
          animation.currentTime = 0;
          animation.play();
        });
    }
    const labels: Record<WildlifeMotion, { en: string; "es-MX": string }> = {
      idle: { en: "ready", "es-MX": "lista" },
      walk: swims ? { en: "swimming", "es-MX": "nadando" } : { en: "exploring", "es-MX": "explorando" },
      leap: swims
        ? { en: "diving", "es-MX": "buceando" }
        : pose === "hang"
          ? { en: "swinging", "es-MX": "balanceándose" }
          : { en: "leaping", "es-MX": "saltando" },
      celebrate: { en: "celebrating", "es-MX": "celebrando" },
      sleep: { en: "resting", "es-MX": "descansando" },
    };
    if (spotlightAnimal) announce(`${spotlightAnimal.name}: ${labels[motion][language]}`);
  };

  const readyCount = fieldMissions.filter(
    (m) => m.current >= m.target && !hasCompleted(profile, fieldMissionId(m.id)),
  ).length;
  const viewGuide = panel === "guide";
  return (
    <div className="af-world">
      <nav ref={tabs} className="af-tabs" aria-label={es ? "Actividades del bosque" : "Forest activities"}>
        {(
          [
            ["safari", "explore", "Safari"],
            ["guide", "map", es ? "Guía" : "Guide"],
            ["quiz", "game", es ? "Trivia" : "Quiz"],
            ["missions", "star", es ? "Misiones" : "Missions"],
          ] as const
        ).map(([id, icon, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={panel === id}
            onClick={() => switchPanel(id)}
            data-forest-tab={id}
          >
            <WorldIcon name={icon} />
            {label}
            {id === "missions" && readyCount > 0 && <b>{readyCount}</b>}
          </button>
        ))}
      </nav>
      <div hidden={panel === "quiz" || panel === "missions"} className="af-expedition">
        <Suspense
          fallback={
            <div className="fw-empty" role="status">
              {es ? "Preparando la ruta…" : "Getting the trail ready…"}
            </div>
          }
        >
          <AnimalForestTrail
            language={language}
            habitat={habitat}
            habitats={habitats}
            discovered={discoveredAnimals.length}
            total={animals.length}
            select={choose}
            animals={animals}
            stamps={stamps}
            onFind={find}
            guide={viewGuide}
          />
        </Suspense>
        <section className="af-collection" aria-labelledby="animal-guide-heading-title">
          <header>
            <h2 id="animal-guide-heading-title">{es ? "Colección de campo" : "Wildlife Collection"}</h2>
            <strong>
              {discoveredAnimals.length}/{animals.length}
            </strong>
          </header>
          <progress
            className="af-discoveries"
            max={animals.length}
            value={discoveredAnimals.length}
            aria-label={es ? "Animales descubiertos" : "Animals discovered"}
          />
          <div className="af-tools">
            <label className="sr-only" htmlFor="animal-search">
              {tr(ui.searchAnimals, language)}
            </label>
            <input
              id="animal-search"
              type="search"
              value={query}
              placeholder={tr(ui.searchAnimals, language) + "…"}
              onChange={(e) => setQuery(e.target.value)}
            />
            <div className="af-filters">
              {(
                [
                  ["all", es ? "Todos" : "All"],
                  ["new", es ? "Por descubrir" : "Unseen"],
                  ["favorites", es ? "Favoritos" : "Favorites"],
                ] as const
              ).map(([id, label]) => (
                <button type="button" key={id} aria-pressed={filter === id} onClick={() => setFilter(id)}>
                  {id === "favorites" && <WorldIcon name="heart" />}
                  {label}
                </button>
              ))}
            </div>
          </div>
          {!shown.length ? (
            <EmptyState emoji="🔎">
              {filter === "favorites" && !favoriteCount
                ? es
                  ? "Toca un corazón para guardar un favorito."
                  : "Tap a heart to save a favorite."
                : tr(ui.noAnimalResults, language)}
              <button type="button" className="af-reset" onClick={() => choose("All")}>
                {es ? "Ver todos" : "Show all animals"}
              </button>
            </EmptyState>
          ) : (
            <div className="fw-card-grid animal-field-guide-grid">
              {shown.map((sourceAnimal) => {
                const animal = localizeAnimalCompat(sourceAnimal, language);
                const index = animals.indexOf(sourceAnimal);
                return (
                  <article
                    key={sourceAnimal.id}
                    data-id={sourceAnimal.id}
                    data-biome={sourceAnimal.habitat}
                    className={
                      "fw-creature-card animal-card-v2" + (sourceAnimal.discovered ? " is-discovered" : "")
                    }
                  >
                    <WildlifePortrait
                      animal={sourceAnimal}
                      displayName={animal.name}
                      frame={index % 4}
                      language={language}
                    />
                    <div className="af-name">
                      <small>
                        {sourceAnimal.habitat === "Arctic"
                          ? habitatTitle("Arctic", language)
                          : animal.habitat}
                        <WorldIcon name="next" />
                      </small>
                      <h3>{animal.name}</h3>
                      <span>{safariText(sourceAnimal.id, language, true)}</span>
                    </div>
                    <div className="fw-action-row">
                      <button
                        type="button"
                        className="animal-open-spotlight"
                        aria-haspopup="dialog"
                        aria-label={(es ? "Abrir escena" : "Open scene") + " · " + animal.name}
                        onClick={() => openSpotlight(sourceAnimal.id)}
                      >
                        <span>{sourceAnimal.discovered ? "✓" : String(index + 1).padStart(2, "0")}</span>
                      </button>
                      <button
                        type="button"
                        className="af-heart"
                        onClick={() => toggleFavorite(sourceAnimal.id)}
                        aria-pressed={sourceAnimal.favorite}
                        aria-label={
                          tr(sourceAnimal.favorite ? ui.removeFavorite : ui.favorite, language) +
                          " · " +
                          animal.name
                        }
                      >
                        <WorldIcon name="heart" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
      <dialog
        ref={spotlightRef}
        className="af-dialog"
        aria-labelledby="animal-field-station-title"
        onClose={() => setOpened(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        <button
          type="button"
          className="af-close"
          aria-label={es ? "Cerrar" : "Close"}
          onClick={() => spotlightRef.current?.close()}
        >
          ×
        </button>
        {opened && spotlightSource && spotlightAnimal && (
          <section className="animal-field-station" aria-labelledby="animal-field-station-title">
            <div
              className="animal-field-station__art"
              onAnimationEnd={(event) => {
                if (event.target instanceof HTMLCanvasElement) setWildlifeMotion("idle");
              }}
            >
              <LocalWildlifeArt
                key={spotlightSource.id}
                animal={spotlightSource}
                displayName={spotlightAnimal.name}
                language={language}
                spotlight
                motion={wildlifeMotion}
              />
              <span className="animal-field-station__status">
                {spotlightSource.discovered
                  ? language === "es-MX"
                    ? "✓ EN TU GUÍA"
                    : "✓ IN YOUR GUIDE"
                  : language === "es-MX"
                    ? "NUEVO AVISTAMIENTO"
                    : "NEW SIGHTING"}
              </span>
            </div>
            <div className="animal-field-station__copy">
              <small>{language === "es-MX" ? "ESTACIÓN DE OBSERVACIÓN" : "WILDLIFE SPOTLIGHT"}</small>
              <h2 id="animal-field-station-title">{spotlightAnimal.name}</h2>
              <div className="animal-field-station__meta">
                <span>
                  🌿{" "}
                  {spotlightSource.habitat === "Arctic"
                    ? habitatTitle("Arctic", language)
                    : spotlightAnimal.habitat}
                </span>
                {spotlightAnimal.group && <span>🐾 {spotlightAnimal.group}</span>}
                {spotlightAnimal.region && <span>🗺️ {spotlightAnimal.region}</span>}
              </div>
              <p>{spotlightAnimal.fact}</p>
              {spotlightAnimal.adaptation && (
                <div className="animal-field-station__adaptation">
                  <strong>💡 {tr(ui.adaptation, language)}</strong>
                  <span>{spotlightAnimal.adaptation}</span>
                </div>
              )}
              <div
                className="animal-field-station__movements"
                role="group"
                aria-label={language === "es-MX" ? "Movimientos del animal" : "Animal movements"}
              >
                {(
                  [
                    [
                      "walk",
                      swims ? "🌊" : "🐾",
                      swims ? (es ? "Nadar" : "Swim") : es ? "Explorar" : "Explore",
                    ],
                    [
                      "leap",
                      "✨",
                      swims
                        ? es
                          ? "Bucear"
                          : "Dive"
                        : pose === "hang"
                          ? es
                            ? "Mecer"
                            : "Swing"
                          : es
                            ? "Saltar"
                            : "Leap",
                    ],
                    ["celebrate", "🎉", language === "es-MX" ? "Celebrar" : "Celebrate"],
                    ["sleep", "🌙", language === "es-MX" ? "Descansar" : "Rest"],
                  ] as Array<[WildlifeMotion, string, string]>
                ).map(([value, icon, label]) => (
                  <button
                    type="button"
                    className={wildlifeMotion === value ? "active" : ""}
                    aria-pressed={wildlifeMotion === value}
                    onClick={() => playWildlifeMotion(value)}
                    key={value}
                  >
                    <span aria-hidden="true">{icon}</span>
                    {label}
                  </button>
                ))}
              </div>
              <div className="animal-field-station__actions">
                <button
                  type="button"
                  onClick={() => cycleSpotlight(-1)}
                  aria-label={language === "es-MX" ? "Animal anterior" : "Previous animal"}
                >
                  ←
                </button>
                <button
                  type="button"
                  className="animal-field-station__discover"
                  onClick={() => {
                    discover(spotlightSource.id);
                    spotlightRef.current?.close();
                  }}
                  disabled={spotlightSource.discovered}
                >
                  {spotlightSource.discovered
                    ? `✅ ${tr(ui.inGuide, language)}`
                    : `＋ ${tr(ui.discover, language)} · 1 ★`}
                </button>
                <button
                  type="button"
                  onClick={() => toggleFavorite(spotlightSource.id)}
                  aria-pressed={spotlightSource.favorite}
                  aria-label={`${spotlightSource.favorite ? tr(ui.removeFavorite, language) : tr(ui.favorite, language)}: ${spotlightAnimal.name}`}
                >
                  <WorldIcon name="heart" />
                </button>
                <button
                  type="button"
                  onClick={() => cycleSpotlight(1)}
                  aria-label={language === "es-MX" ? "Siguiente animal" : "Next animal"}
                >
                  →
                </button>
              </div>
            </div>
          </section>
        )}
      </dialog>
      <div hidden={panel !== "missions"} className="af-missions">
        <section
          className="animal-field-dashboard"
          aria-label={language === "es-MX" ? "Resumen de la guía de campo" : "Field guide summary"}
        >
          <div>
            <span>🔭</span>
            <strong>
              {discoveredAnimals.length}/{animals.length}
            </strong>
            <small>{language === "es-MX" ? "Animales" : "Animals"}</small>
          </div>
          <div>
            <span>🗺️</span>
            <strong>
              {discoveredHabitats}/{new Set(animals.map((animal) => animal.habitat)).size}
            </strong>
            <small>{language === "es-MX" ? "Hábitats" : "Habitats"}</small>
          </div>
          <div>
            <span>⭐</span>
            <strong>{favoriteCount}</strong>
            <small>{language === "es-MX" ? "Favoritos" : "Favorites"}</small>
          </div>
          <div>
            <span>✨</span>
            <strong>{profile.stars}</strong>
            <small>{language === "es-MX" ? "Estrellas" : "Stars"}</small>
          </div>
        </section>

        <section className="field-mission-panel" aria-labelledby="field-missions-heading">
          <header>
            <div>
              <small>{language === "es-MX" ? "Progreso de exploración" : "Exploration progress"}</small>
              <h2 id="field-missions-heading">
                {language === "es-MX" ? "Misiones de campo" : "Field missions"}
              </h2>
            </div>
            <strong>
              {discoveredAnimals.length}/{animals.length}
            </strong>
          </header>
          <div className="field-mission-grid">
            {fieldMissions.map((mission) => {
              const completed = hasCompleted(profile, fieldMissionId(mission.id));
              const ready = mission.current >= mission.target;
              return (
                <article
                  className={`${completed ? "completed" : ready ? "ready" : ""}`.trim()}
                  key={mission.id}
                >
                  <span aria-hidden="true">{mission.emoji}</span>
                  <div>
                    <h3>{mission.title[language]}</h3>
                    <progress max={mission.target} value={Math.min(mission.target, mission.current)}>
                      {mission.current}/{mission.target}
                    </progress>
                    <small>
                      {Math.min(mission.current, mission.target)}/{mission.target} · ⭐ {mission.reward}
                    </small>
                  </div>
                  <button type="button" onClick={() => claimMission(mission)} disabled={!ready || completed}>
                    {completed
                      ? language === "es-MX"
                        ? "Completada"
                        : "Completed"
                      : ready
                        ? language === "es-MX"
                          ? "Reclamar"
                          : "Claim"
                        : language === "es-MX"
                          ? "En progreso"
                          : "In progress"}
                  </button>
                </article>
              );
            })}
          </div>
        </section>

        <section className="af-passport">
          <h2>
            {es ? "Pasaporte de rutas" : "Trail passport"} · {stamps.length}/{ANIMAL_HABITAT_TRAILS.length}
          </h2>
          <p>
            {es
              ? "Encuentra cuatro animales por ruta y gana dos estrellas por cada sello nuevo."
              : "Find four animals on a trail. Each new stamp earns two stars."}
          </p>
          <div>
            {ANIMAL_HABITAT_TRAILS.map((item) => (
              <button
                key={item.id}
                data-stamped={stamps.includes(item.id)}
                onClick={() => {
                  choose(item.id);
                  switchPanel("safari");
                }}
                type="button"
              >
                <span aria-hidden="true" style={animalForestArtStyle(item.id)} />
                {habitatTitle(item.id, language)}
                {stamps.includes(item.id) ? " ✓" : ""}
              </button>
            ))}
          </div>
        </section>
      </div>
      <div hidden={panel !== "quiz"} className="af-quiz">
        {quizStarted && (
          <Suspense
            fallback={
              <div className="fw-empty" role="status">
                {language === "es-MX"
                  ? "Preparando el generador de animales…"
                  : "Preparing the animal generator…"}
              </div>
            }
          >
            <AnimalGeneratorGame
              animals={animals}
              language={language}
              onGenerated={discover}
              announce={announce}
            />
          </Suspense>
        )}
      </div>
    </div>
  );
}
