import { Portrait } from "./Art";
import { IslandView } from "./Diorama";
import { useState } from "react";
import { local } from "../../school/course";
import { historyTrail } from "../historyTrail";
import type { LabId } from "../workshops";
const scenes = import.meta.glob<string>(
  "../../assets/atlas/nl-history-scene-*.webp",
  { eager: true, import: "default" },
);
type State = {
  turn: number;
  trees: number;
  water: number;
  homes: number;
  energy: number;
  animals: number;
  fund: number;
};
export const initial: State = {
  turn: 0,
  trees: 9,
  water: 20,
  homes: 4,
  energy: 3,
  animals: 8,
  fund: 6,
};
export function season(w: State, action: number) {
  const turn = w.turn + 1,
    storm = turn % 4 === 0,
    dry = turn % 3 === 0;
  const trees = Math.min(
    18,
    Math.max(
      0,
      w.trees + (action === 0 ? 3 : action === 2 ? -1 : 0) - (dry ? 1 : 0),
    ),
  );
  const homes = w.homes + Number(action === 2),
    energy = w.energy + 2 * Number(action === 1);
  const water = Math.max(
    0,
    Math.min(
      40,
      w.water +
        (dry ? 1 : 6) +
        (action === 3 ? 8 : 0) -
        homes -
        (storm && trees < 10 ? 5 : 0),
    ),
  );
  const animals =
    water === 0
      ? 0
      : Math.max(0, Math.min(trees, w.animals + (trees >= w.animals ? 1 : -1)));
  const fund =
    w.fund -
    (action === 4 ? 0 : 2) +
    (water > 0 ? Math.floor(Math.min(homes, energy) / 2) : 0);
  return { turn, trees, water, animals, fund, homes, energy };
}
export function World({
  es,
  built,
  visit,
}: {
  es: boolean;
  built: number;
  visit: (id: LabId, n: number) => void;
}) {
  const t = (x: string) => local(x, es);
  const [history, set] = useState([initial]),
    [era, time] = useState(0),
    [guess, guessAt] = useState(-1);
  const w = history.at(-1)!,
    stop = historyTrail[era],
    l = +es;
  const event = (n: number) =>
    [
      n % 3 === 0 ? t("Drought~Sequía") : "",
      n % 4 === 0 ? t("Storm~Tormenta") : "",
    ]
      .filter(Boolean)
      .join(" + ") || t("Rain~Lluvia");
  const victory =
    w.homes >= 6 && w.energy >= w.homes && w.animals >= 10 && w.water > 0;
  return (
    <>
      <section>
        <h2 className="nico-heading"><Portrait index={6}/>{t("Living island~Isla viva")}</h2>
        <p>
          {t(
            "Eight seasons. House six families, supply every home with power, keep water in the tank and support ten animals. Try different paths together.~Ocho estaciones. Aloja seis familias, dales energía, conserva agua en el tanque y mantén diez animales. Prueben distintos caminos en equipo.",
          )}
        </p>
        <IslandView w={w} built={built} />

        <p>
          ★{" "}
          {t(
            "One star for each collected design~Una estrella por cada diseño conseguido",
          )}{" "}
          · {built}
        </p>
        <div className="xp-stats">
          {(
            ["homes", "energy", "trees", "animals", "water", "fund"] as const
          ).map((k, i) => (
            <span key={k}>
              {t(
                [
                  "Homes~Casas",
                  "Power~Energía",
                  "Trees~Árboles",
                  "Animals~Animales",
                  "Water~Agua",
                  "Coins~Monedas",
                ][i],
              )}{" "}
              <b>{w[k]}</b>
            </span>
          ))}
        </div>
        <div aria-live="polite">
          <p>
            {w.turn < 8
              ? t("Next season~Siguiente estación") +
                " " +
                (w.turn + 1) +
                "/8 · " +
                event(w.turn + 1)
              : victory
                ? t("★ All four goals met!~★ ¡Cumpliste las cuatro metas!")
                : t(
                    "Compare your results. What would you change?~Compara tus resultados. ¿Qué cambiarías?",
                  )}
          </p>
        </div>
        {[
          "Plant trees~Plantar",
          "Add power~Añadir energía",
          "Build a house~Construir casa",
          "Store water~Almacenar agua",
          "Wait~Esperar",
        ].map((v, i) => (
          <button
            key={i}
            disabled={w.turn >= 8 || (w.fund < 2 && i < 4)}
            onClick={() => set([...history, season(w, i)])}
          >
            {t(v)} · {i === 4 ? 0 : 2}
          </button>
        ))}
        <button
          disabled={history.length === 1}
          onClick={() => set(history.slice(0, -1))}
        >
          ↶ {t("Undo~Deshacer")}
        </button>
        <button onClick={() => set([initial])}>{t("Restart~Reiniciar")}</button>
        <details>
          <summary>{t("Model rules~Reglas del modelo")}</summary>
          <p>
            {t(
              "Plant 3 trees, add 2 power, trade 1 tree for a house, or store 8 water. Each home consumes 1 water. Rain adds 6. Every third season drought adds only 1 and removes a tree. Every fourth season a storm costs 5 water below 10 trees. Each pair of powered homes earns a coin if water remains. Each animal needs a tree. Without water the animals leave.~Planta 3 árboles, agrega 2 de energía, cambia un árbol por una casa o guarda 8 de agua. Cada hogar consume 1 de agua. La lluvia aporta 6. Cada tercera estación la sequía aporta solo 1 y quita un árbol. Cada cuarta estación la tormenta cuesta 5 de agua si hay menos de 10 árboles. Cada par de casas con energía gana una moneda si queda agua. Cada animal requiere un árbol. Sin agua se van.",
            )}
          </p>
        </details>
      </section>
      <section>
        <h2 className="nico-heading"><Portrait index={14}/>{t("Time machine~Máquina del tiempo")}</h2>
        <label>
          {stop.date[l]} · {stop.title[l]}
          <input
            type="range"
            min="0"
            max={historyTrail.length - 1}
            value={era}
            onChange={(ev) => {
              time(+ev.target.value);
              guessAt(-1);
            }}
          />
        </label>
        <img
          style={{ width: "100%", maxHeight: 310, objectFit: "contain" }}
          alt={stop.place[l]}
          src={scenes["../../assets/atlas/nl-history-scene-" + era + ".webp"]}
        />
        <p>{stop.story[l]}</p>
        <h3>{stop.ask[l]}</h3>
        {stop.choices.map((c, i) => (
          <button aria-pressed={guess === i} key={i} onClick={() => guessAt(i)}>
            {c[l]}
          </button>
        ))}
        <p role="status">
          {guess >= 0 &&
            (guess === stop.correct
              ? "✓ " + stop.reason[l]
              : t("Read the clues again.~Vuelve a leer las pistas."))}
        </p>
        <button onClick={() => visit("history", 1)}>
          {t("Explore history →~Explorar historia →")}
        </button>
      </section>
    </>
  );
}
