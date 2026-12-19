import { useState } from "react";
import { local } from "../../school/course";
import {
  works,
  regions,
  weather,
  events,
  goals,
  evolve,
  replay,
  type Campaign,
  type Town,
} from "./city";
const items = (n: number) => Array.from({ length: n }, (_, i) => i);
export function Landscape({ town: w, event }: { town: Town; event: number }) {
  const c = w.counts;
  return (
    <svg viewBox="0 0 600 308" className="city-view" aria-hidden="true">
      <rect
        width="600"
        height="308"
        fill={event === 3 ? "#7587ad" : event === 1 ? "#ffcf89" : "#91dafa"}
      />
      <circle cx="492" cy="55" r="32" fill="#ffeb9e" />
      <path
        d="M0 150 110 28 227 132 315 60 460 123 560 74 600 105V190H0"
        fill="#5a7a94"
      />
      <path d="M76 66 110 28 157 70 121 57 104 68 100 54Z" fill="#eefcff" />
      <path
        d="M0 111 Q150 80 320 126 T600 102V308H0"
        fill={event === 1 ? "#cab577" : "#8ac988"}
      />
      <path
        d="M358 107 Q317 145 373 181 T349 308"
        fill="none"
        stroke="#5b94a9"
        strokeWidth={w.loss ? 91 : 55}
      />
      <path
        d="M358 107 Q317 145 373 181 T349 308"
        fill="none"
        stroke="#56c9e8"
        strokeWidth={w.loss ? 86 : 48}
      />
      {c[7] > 0 && (
        <path
          d="M325 112 Q285 159 342 199 T307 308"
          fill="none"
          stroke="#8b665a"
          strokeWidth="10"
        />
      )}
      {c[1] > 0 && (
        <path
          d="M382 162H140V221"
          fill="none"
          stroke="#236caa"
          strokeWidth="7"
          strokeDasharray="12 2"
        />
      )}
      <path
        d="M-5 211L273 211Q300 213 315 240H610"
        fill="none"
        stroke="#f7dda2"
        strokeWidth="18"
      />
      {items(Math.min(w.pop, 18)).map((i) => (
        <g
          key={i}
          transform={`translate(${28 + (i % 6) * 47},${135 + Math.floor(i / 6) * 33})`}
        >
          <rect width="32" height="24" fill="#fff4d5" />
          <path d="M-4 0L16 -15 36 0Z" fill={i % 2 ? "#aa4942" : "#27658f"} />
          <rect x="6" y="7" width="8" height="17" fill="#62494c" />
          <rect
            x="20"
            y="6"
            width="8"
            height="9"
            fill={i < w.power ? "#ffc75d" : "#224a59"}
          />
        </g>
      ))}
      {items(Math.min(c[3], 5)).map((i) => (
        <g transform={`translate(${205 + i * 32} 76)`} key={i}>
          <path d="M0 0V48" stroke="#44617c" strokeWidth="5" />
          <g style={{ animation: "xp-spin 4s linear infinite" }}>
            {[0, 120, 240].map((k) => (
              <path
                key={k}
                transform={`rotate(${k})`}
                d="M0 0L-5 -13 0 -27 3 -9Z"
                fill="white"
              />
            ))}
          </g>
        </g>
      ))}
      {items(Math.min(6, c[0])).map((i) => (
        <g
          key={i}
          transform={`translate(${15 + (i % 3) * 95},${224 + 40 * Math.floor(i / 3)})`}
        >
          <rect width="88" height="33" rx="4" fill="#a8663b" />
          {items(6).map((j) => (
            <path
              key={j}
              d={`M${j * 13 + 6} 29l9 -25`}
              stroke="#ffe078"
              strokeWidth="6"
            />
          ))}
        </g>
      ))}
      {items(w.trees).map((i) => (
        <g
          key={i}
          transform={`translate(${413 + (i % 6) * 30} ${117 + Math.floor(i / 6) * 29})`}
        >
          <path d="M0 0v23" stroke="#66533e" strokeWidth="5" />
          <path d="M0 -15l-14 31h28Z" fill={i % 2 ? "#166850" : "#25825a"} />
        </g>
      ))}
      {c[4] > 0 && (
        <g transform="translate(441 190)">
          <rect width="58" height="38" fill="#fff3c7" />
          <path d="M0 0L29 -18 58 0Z" fill="#234378" />
          <circle cx="29" r="8" fill="#fff" />
          <path d="M29 -6V0h4" stroke="#224359" fill="none" />
          <rect x="21" y="17" width="16" height="21" fill="#d97540" />
        </g>
      )}
      {c[5] > 0 && (
        <g transform="translate(523 200)">
          <rect width="53" height="28" fill="#fed87f" />
          <path
            d="M-4 0H57"
            stroke="#ad4349"
            strokeWidth="16"
            strokeDasharray="8 5"
          />
        </g>
      )}
      {event === 3 &&
        items(42).map((i) => (
          <path
            key={i}
            d={`M${(i * 137) % 600} ${(i * 47) % 260}l-6 15`}
            stroke="#d1f3ff"
            strokeWidth="2"
          />
        ))}
    </svg>
  );
}
const metrics = [
  ["pop", "Families~Familias"],
  ["homes", "Homes~Casas"],
  ["food", "Food~Comida"],
  ["water", "Water~Agua"],
  ["coins", "Coins~Monedas"],
  ["power", "Power~Energía"],
  ["knowledge", "Learning~Aprendizaje"],
  ["trees", "Trees~Árboles"],
  ["trust", "Trust~Confianza"],
] as const;
export function City({
  es,
  c,
  save,
  open,
}: {
  es: boolean;
  c: Campaign;
  save: (c: Campaign) => void;
  open: (id: string) => void;
}) {
  const t = (s: string) => local(s, es),
    log = replay(c),
    w = log.at(-1)!,
    done = w.year === 12;
  const [tax, setTax] = useState(1),
    [action, pick] = useState(0),
    [region, setRegion] = useState(c.region),
    [reset, confirm] = useState(false);
  const move = action + 11 * tax,
    next = evolve(w, c.region, move),
    event = weather(c.region, Math.max(0, w.year - 1));
  const goalsNow = goals(w);
  return (
    <div className="city">
      <section>
        <h2>
          {t(regions[c.region])} · {w.year}/12
        </h2>
        <p>
          {t(
            "You’re mayor for 12 years. Build one project per year. Keep families supplied while growing your town.~Gobierna 12 años. Construye una obra por año. Atiende a las familias mientras crece el pueblo.",
          )}
        </p>
        <Landscape town={w} event={w.year ? event : 0} />
        <div className="xp-stats" aria-live="polite">
          {metrics.map(([key, l]) => (
            <span key={key}>
              {t(l)}
              <b>
                {w[key]}{" "}
                {next && next[key] !== w[key] && (
                  <small>
                    {next[key] > w[key] ? "+" : ""}
                    {next[key] - w[key]}
                  </small>
                )}
              </b>
            </span>
          ))}
        </div>
        {w.year > 0 && (
          <p>
            {t("Last year~Año anterior")} · {t(events[event])} ·{" "}
            {t(works[c.turns[w.year - 1] % 11][0])} ·{" "}
            {t("Trade income~Ingresos comerciales")} +{w.trade * 3} ·{" "}
            {t("Shortage~Escasez")} {w.deficit} ·{" "}
            {t("Flood loss per resource~Pérdida por recurso")} {w.loss}
          </p>
        )}
        {!done ? (
          <>
            <h3>
              {t("Forecast~Pronóstico")} ·{" "}
              {t(events[weather(c.region, w.year)])}
            </h3>
            <p>
              {t(
                "The small numbers predict the change next year. Compare plans before you commit.~Los números pequeños anticipan el cambio del próximo año. Compara planes antes de decidir.",
              )}
            </p>
            <label>
              {t("Tax per family~Impuesto por familia")}{" "}
              <select value={tax} onChange={(e) => setTax(+e.target.value)}>
                {[0, 1, 2].map((i) => (
                  <option key={i} value={i}>
                    {i} ·{" "}
                    {t(
                      [
                        "Trust +6~Confianza +6",
                        "Trust +2~Confianza +2",
                        "Trust −6~Confianza −6",
                      ][i],
                    )}
                  </option>
                ))}
              </select>
            </label>
            <div className="city-works">
              {works.map(([name, cost], i) => (
                <button
                  key={i}
                  aria-pressed={action === i}
                  disabled={cost > w.coins || (i === 7 && !!w.counts[7])}
                  onClick={() => pick(i)}
                >
                  {t(name)} · {cost}
                </button>
              ))}
            </div>
            <p className="xp-hint">{t(works[action][2])}</p>
            {next ? (
              <p>
                {next.deficit
                  ? t(
                      "Check power, food and water before building.~Revisa energía, alimentos y agua antes de construir.",
                    )
                  : t(
                      "All current families have supplies.~Todas las familias actuales tienen recursos.",
                    )}{" "}
                {next.loss
                  ? t(
                      "Flood warning! Compare trees and a levee.~¡Riesgo de inundación! Compara árboles y un dique.",
                    )
                  : ""}
              </p>
            ) : (
              <p>
                {t(
                  "Pick an affordable project.~Elige una obra que puedas pagar.",
                )}
              </p>
            )}
            <button
              className="xp-primary"
              disabled={!next}
              onClick={() => {
                save({ ...c, turns: [...c.turns, move] });
                pick(10);
              }}
            >
              {t("Advance to year~Avanzar al año")} {w.year + 1}
            </button>
          </>
        ) : (
          <h3 role="status">
            {goalsNow.every(Boolean)
              ? t("★ Thriving civilization!~★ ¡Civilización próspera!")
              : t(
                  "Term complete. Undo a decision and try again.~Fin del mandato. Deshaz una decisión y prueba de nuevo.",
                )}
          </h3>
        )}
        <button
          disabled={!w.year}
          onClick={() => save({ ...c, turns: c.turns.slice(0, -1) })}
        >
          ↶ {t("Undo year~Deshacer año")}
        </button>
        <h3>
          {t("Year 12 targets~Metas del año 12")} ·{" "}
          {goalsNow.filter(Boolean).length}/6
        </h3>
        {[
          "7 families~7 familias",
          "5 food and 5 water~5 de comida y 5 de agua",
          "5 learning~5 de aprendizaje",
          "8 trees~8 árboles",
          "65 trust~65 de confianza",
          "Power for everyone~Energía para todos",
        ].map((x, i) => (
          <div key={x}>
            {goalsNow[i] ? "✅" : "○"} {t(x)}
          </div>
        ))}
        <details>
          <summary>
            {t("Council ledger and rules~Registro y reglas del consejo")}
          </summary>
          <p>
            {t(
              "Each family uses one food, one water and one power per year. The valley supplies four food and water, reduced to two and one in drought. Each farm, market or housing project removes one tree. Floods can destroy four food and water. Growth needs spare power, a home, three of each supply and 50 trust. Storage holds 30 of each. This is a simplified game economy.~Cada familia usa una unidad de comida, agua y energía al año. El valle aporta cuatro de comida y agua, dos y una en sequía. Cada granja, mercado o vivienda quita un árbol. Las inundaciones pueden quitar cuatro de comida y agua. Crecer requiere energía extra, casa, tres de cada suministro y 50 de confianza. Caben 30 de cada suministro. Es una economía simplificada.",
            )}
          </p>
          <div className="xp-scroll">
            <table>
              <thead>
                <tr>
                  <th>{t("Year~Año")}</th>
                  {metrics.map(([k, l]) => (
                    <th key={k}>{t(l)}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {log.map((r) => (
                  <tr key={r.year}>
                    <td>{r.year}</td>
                    {metrics.map(([k]) => (
                      <td key={k}>{r[k]}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
        <h3>{t("Field trips~Visitas al laboratorio")}</h3>
        {["wind", "water", "market", "farm", "forest"].map((id, i) => (
          <button key={id} onClick={() => open(id)}>
            {t(
              [
                "Wind~Viento",
                "Water~Agua",
                "Market~Mercado",
                "Farm~Granja",
                "Forest~Bosque",
              ][i],
            )}{" "}
            →
          </button>
        ))}
        <hr />
        <select
          aria-label={t("Region~Región")}
          value={region}
          onChange={(e) => setRegion(+e.target.value)}
        >
          {regions.map((r, i) => (
            <option key={i} value={i}>
              {t(r)}
            </option>
          ))}
        </select>
        <button
          onClick={() => {
            if (c.turns.length && !reset) {
              confirm(true);
              return;
            }
            save({ region, turns: [] });
            confirm(false);
            pick(0);
            setTax(1);
          }}
        >
          {reset
            ? t("Replace this town?~¿Reemplazar este pueblo?")
            : t("New town~Nuevo pueblo")}
        </button>
        {reset && (
          <button onClick={() => confirm(false)}>{t("Cancel~Cancelar")}</button>
        )}
      </section>
    </div>
  );
}
