import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import type { AnimalRecord, Language } from "../types";
import { localizeAnimalCompat } from "../i18n/animalsCompat";
import wildlife from "../assets/art/wildlife-premium-clean-atlas.webp";
import { PREMIUM_WILDLIFE_REPLACEMENTS, WILDLIFE_IDS } from "./wildlifeAtlas";
import { wildlifeMask } from "./wildlifeMasks";
import { animalForestArtStyle } from "./animalForestArt";
import { habitatTrail, type AnimalHabitat } from "./animalForestTrail";
import { habitatTitle, scenes, shuffledTrail, safariText } from "./safari";
import { WorldIcon } from "./WorldIcon";
import { HabitatAir } from "./HabitatAir";
import { wildlifePose } from "./wildlifeMotion";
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
type Species = (typeof WILDLIFE_IDS)[number];
// Painted terrain differs from trail to trail. Place each animal by its
// horizontal center, baseline and size (in percent of the scene).
const placement: Record<Species, [number, number, number]> = {
  toucan: [18, 54, 27],
  sloth: [81, 53, 32],
  jaguar: [35, 99, 37],
  "poison-dart-frog": [75, 98, 23],
  capybara: [30, 99, 36],
  "blue-whale": [28, 57, 41],
  "manta-ray": [75, 55, 32],
  "sea-turtle": [36, 97, 31],
  "giant-pacific-octopus": [77, 99, 29],
  giraffe: [16, 64, 34],
  "african-elephant": [80, 68, 37],
  lion: [40, 100, 34],
  meerkat: [67, 99, 22],
  "arctic-fox": [20, 60, 30],
  "polar-bear": [80, 88, 37],
  walrus: [23, 100, 34],
  "emperor-penguin": [50, 94, 24],
  camel: [19, 66, 34],
  roadrunner: [81, 65, 29],
  "fennec-fox": [43, 100, 33],
  "gila-monster": [79, 99, 29],
  "great-horned-owl": [17, 52, 26],
  "flying-squirrel": [74, 54, 30],
  "red-panda": [31, 98, 36],
  beaver: [73, 99, 26],
  flamingo: [22, 64, 32],
  axolotl: [41, 98, 31],
  platypus: [76, 99, 27],
  "mountain-goat": [17, 59, 29],
  "andean-condor": [81, 52, 28],
  "snow-leopard": [39, 100, 36],
  yak: [76, 99, 32],
};
function targetStyle(item: Species, habitat: AnimalHabitat): CSSProperties {
  const [x, y, width] =
    habitat === "Rainforest" && item === "jaguar"
      ? [75, 98, 30]
      : habitat === "Wetlands" && item === "capybara"
        ? [78, 62, 33]
        : placement[item];
  return { left: x + "%", bottom: 100 - y + "%", "--size": width } as CSSProperties;
}
function animalStyle(id: (typeof WILDLIFE_IDS)[number]): CSSProperties {
  const index = WILDLIFE_IDS.indexOf(id);
  const source = PREMIUM_WILDLIFE_REPLACEMENTS[id as keyof typeof PREMIUM_WILDLIFE_REPLACEMENTS];
  return source
    ? { backgroundImage: 'url("' + source + '")', backgroundSize: "contain", backgroundPosition: "center" }
    : {
        backgroundImage: 'url("' + wildlife + '")',
        backgroundSize: "800% 400%",
        ...wildlifeMask(id),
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
  const clue = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    if (round.result || round.hint || round.mistakes.length) {
      clue.current?.scrollIntoView({ block: "nearest" });
    }
  }, [round]);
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
        <HabitatAir habitat={active} />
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
            data-pose={wildlifePose(item)}
            style={targetStyle(item, active)}
            data-answer={
              round.result && item === id ? "correct" : round.mistakes.includes(item) ? "wrong" : undefined
            }
            aria-label={name(item)}
            aria-disabled={!!round.result || round.mistakes.includes(item)}
            onClick={() => guess(item)}
          >
            <span aria-hidden="true">
              <i style={animalStyle(item)} />
            </span>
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
      <figcaption className="safari-clue" ref={clue}>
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
  const strip = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const row = strip.current;
    const selected = row?.querySelector('[aria-pressed="true"]');
    if (!guide || !row || !selected) return;
    const observer = new ResizeObserver(() => {
      if (row.scrollWidth <= row.clientWidth) return;
      const box = selected.getBoundingClientRect();
      row.scrollLeft += box.left + box.width / 2 - row.getBoundingClientRect().left - row.clientWidth / 2;
    });
    observer.observe(row);
    observer.observe(selected);
    return () => observer.disconnect();
  }, [guide, habitat]);
  return (
    <section
      className="animal-forest-trail"
      data-habitat={habitat}
      data-guide={guide || undefined}
      data-habitat-renderer="premium-2d"
      aria-labelledby="animal-forest-trail-title"
    >
      <h2 className="sr-only" id="animal-forest-trail-title">
        {es ? "Elige un sendero de hábitat viviente" : "Choose a living habitat trail"}
      </h2>
      <div hidden={guide}>
        <Safari {...props} key={active} active={active} />
      </div>
      {!guide && (
        <div className="af-trail-title">
          <strong>{es ? "Elige otra ruta" : "Choose a trail"}</strong>
          <span>
            {stamps.length}/{habitats.length - 1} {es ? "sellos" : "stamps"}
          </span>
        </div>
      )}
      <p className="sr-only">
        {es ? "Elige un hábitat abajo" : "Choose a habitat below"}. {es ? "Guía de campo" : "Field guide"} ·{" "}
        {discovered}/{total}
      </p>
      <nav
        ref={strip}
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
