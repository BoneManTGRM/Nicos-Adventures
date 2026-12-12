import { useState, type CSSProperties } from "react";
import type { AnimalRecord, Language } from "../types";
import { localizeAnimalCompat } from "../i18n/animalsCompat";
import wildlife from "../assets/art/wildlife-premium-clean-atlas.webp";
import { PREMIUM_WILDLIFE_REPLACEMENTS, WILDLIFE_IDS } from "./wildlifeAtlas";
import { animalForestArtStyle } from "./animalForestArt";
import { habitatTrail, type AnimalHabitat } from "./animalForestTrail";
import { habitatTitle, scenes, shuffledTrail, safariText } from "./safari";
import { WorldIcon } from "./WorldIcon";
import "./animal-forest-trail.css";

type Props = {
  language: Language;
  habitat: string;
  habitats: string[];
  discovered: number;
  total: number;
  select: (habitat: string) => void;
  animals?: AnimalRecord[];
  stamps?: string[];
  onFind?: (id: string, stamp?: string) => void;
  guide?: boolean;
};
type Round = {
  order: string[];
  index: number;
  mistakes: string[];
  hint: boolean;
  result?: { stars: number };
};
function animalStyle(id: (typeof WILDLIFE_IDS)[number]): CSSProperties {
  const index = WILDLIFE_IDS.indexOf(id);
  const source = PREMIUM_WILDLIFE_REPLACEMENTS[id as keyof typeof PREMIUM_WILDLIFE_REPLACEMENTS];
  return source
    ? { backgroundImage: 'url("' + source + '")', backgroundSize: "contain", backgroundPosition: "center" }
    : {
        backgroundImage: 'url("' + wildlife + '")',
        backgroundSize: "800% 400%",
        backgroundPosition: ((index % 8) * 100) / 7 + "% " + (Math.floor(index / 8) * 100) / 3 + "%",
      };
}
function Safari({
  animals = [],
  language,
  select,
  stamps = [],
  onFind,
  active,
  habitats,
}: Props & { active: AnimalHabitat }) {
  const es = language === "es-MX";
  const ids = scenes[active];
  const start = (previous?: string): Round => ({
    order: shuffledTrail(ids, new Set(animals.filter((a) => a.discovered).map((a) => a.id)), previous),
    index: 0,
    mistakes: [],
    hint: false,
  });
  const [round, setRound] = useState<Round>(() => start());
  const id = round.order[round.index],
    last = round.index === round.order.length - 1;
  const findAnimal = (item: string) => animals.find((a) => a.id === item);
  const source = findAnimal(id);
  const localized = source && localizeAnimalCompat(source, language);
  const name = (item: string) => {
    const a = findAnimal(item);
    return a ? localizeAnimalCompat(a, language).name : item;
  };
  const title = habitatTitle(active, language);
  // Favor an unvisited trail with fresh animals, then loop in map order.
  const position = habitats.indexOf(active);
  const others = [...habitats.slice(position + 1), ...habitats.slice(1, position)];
  const unvisited = others.filter((item) => !stamps.includes(item));
  const unseenCount = (item: string) =>
    scenes[habitatTrail(item).id].filter((species) => !findAnimal(species)?.discovered).length;
  const next = unvisited.sort((a, b) => unseenCount(b) - unseenCount(a))[0] ?? others[0];
  function guess(guessId: string) {
    if (round.result || round.mistakes.includes(guessId)) return;
    if (guessId !== id) {
      setRound({ ...round, mistakes: [...round.mistakes, guessId] });
      return;
    }
    const stamp = last && !stamps.includes(active);
    setRound({ ...round, result: { stars: (source?.discovered ? 0 : 1) + (stamp ? 2 : 0) } });
    onFind?.(id, stamp ? active : undefined);
  }
  return (
    <figure className="animal-forest-illustration safari-play">
      <div
        className="animal-forest-illustration__art"
        data-habitat-art={active}
        style={animalForestArtStyle(active)}
        role="group"
        aria-label={title}
      >
        <div className="safari-location">
          <span>{title}</span>
          <span className="safari-steps" aria-label={es ? "Progreso" : "Progress"}>
            {round.order.map((item, i) => (
              <i
                key={item}
                className={i < round.index + Number(!!round.result) ? "done" : i === round.index ? "now" : ""}
              />
            ))}
          </span>
        </div>
        {ids.map((item, i) => (
          <button
            key={item}
            type="button"
            className={"safari-target slot-" + i}
            data-species={item}
            data-answer={
              round.result && item === id ? "correct" : round.mistakes.includes(item) ? "wrong" : undefined
            }
            aria-label={name(item)}
            aria-disabled={!!round.result || round.mistakes.includes(item)}
            onClick={() => guess(item)}
          >
            <span style={animalStyle(item)} aria-hidden="true" />
            {round.result && item === id && <b aria-hidden="true">✓</b>}
          </button>
        ))}
        {last && round.result && (
          <div className="safari-stamp">
            <WorldIcon name="star" />
            {es ? "Ruta completa" : "Trail complete"}
          </div>
        )}
      </div>
      <figcaption className="safari-clue">
        {!round.result ? (
          <>
            <div aria-live="polite">
              <small>
                {es ? "TOCA EL ANIMAL" : "TAP THE ANIMAL"} · {round.index + 1}/{round.order.length}
              </small>
              <h3>{safariText(id, language)}</h3>
              {round.mistakes.length > 0 && (
                <p>
                  {name(round.mistakes[round.mistakes.length - 1])} ·{" "}
                  {es ? "¡Intenta otra vez!" : "Try another animal!"}
                </p>
              )}
              {round.hint && (
                <p className="af-tip">
                  {es ? "Busca a" : "Look for"} {name(id)}.
                </p>
              )}
            </div>
            <button
              type="button"
              aria-pressed={round.hint}
              onClick={() => setRound({ ...round, hint: !round.hint })}
            >
              {es ? "Ayuda" : "Hint"}
            </button>
          </>
        ) : (
          <>
            <div aria-live="polite">
              <small>
                {round.result.stars ? "+" + round.result.stars + " ★  " : ""}
                {last ? (es ? "¡RUTA COMPLETA!" : "TRAIL COMPLETE!") : es ? "¡LO ENCONTRASTE!" : "FOUND IT!"}
              </small>
              <h3>{localized?.name}</h3>
              <p>{localized?.fact}</p>
            </div>
            <div className="af-next">
              <button
                type="button"
                onClick={() => {
                  if (last && next && next !== active) select(next);
                  else
                    setRound(
                      last
                        ? start(id)
                        : { ...round, index: round.index + 1, result: undefined, mistakes: [], hint: false },
                    );
                }}
              >
                {last ? (es ? "Otra ruta" : "Next trail") : es ? "Siguiente" : "Next"}{" "}
                <WorldIcon name="next" />
              </button>
              {last && (
                <button type="button" onClick={() => setRound(start(id))}>
                  {es ? "Repetir" : "Replay"}
                </button>
              )}
            </div>
          </>
        )}
      </figcaption>
    </figure>
  );
}
export function AnimalForestTrail(props: Props) {
  const { language, habitat, habitats, discovered, total, select, guide, stamps = [] } = props;
  const es = language === "es-MX";
  const active = habitatTrail(habitat).id;
  return (
    <section
      className="animal-forest-trail"
      data-habitat={habitat}
      data-habitat-renderer="premium-2d"
      aria-labelledby="animal-forest-trail-title"
    >
      <h2 className="sr-only" id="animal-forest-trail-title">
        {es ? "Elige un sendero de hábitat viviente" : "Choose a living habitat trail"}
      </h2>
      <div hidden={guide}>
        <Safari {...props} key={active} active={active} />
      </div>
      <div className="af-trail-title">
        <strong>{guide ? (es ? "Hábitats" : "Habitats") : es ? "Elige otra ruta" : "Choose a trail"}</strong>
        <span>
          {guide
            ? (es ? "Guía de campo" : "Field guide") + " · " + discovered + "/" + total
            : stamps.length + "/" + (habitats.length - 1) + " " + (es ? "sellos" : "stamps")}
        </span>
      </div>
      <p className="sr-only">
        {es ? "Elige un hábitat abajo" : "Choose a habitat below"}. {es ? "Guía de campo" : "Field guide"} ·{" "}
        {discovered}/{total}
      </p>
      <nav
        className="animal-forest-trail__habitats"
        aria-label={es ? "Senderos de hábitat" : "Habitat trails"}
      >
        {habitats.map((item) => {
          const all = item === "All",
            trail = habitatTrail(item);
          return (
            <button
              type="button"
              key={item}
              className="animal-forest-trail__habitat"
              data-habitat={item}
              aria-pressed={item === habitat}
              onClick={() => select(item)}
            >
              <span aria-hidden="true" style={all ? {} : animalForestArtStyle(trail.id)}>
                {all ? <WorldIcon name="explore" /> : null}
              </span>
              <strong>
                {all ? (es ? "Todos los senderos" : "All trails") : habitatTitle(item, language)}
              </strong>
              {stamps.includes(item) && <i aria-label={es ? "Sello" : "Stamp"}>✓</i>}
            </button>
          );
        })}
      </nav>
    </section>
  );
}
