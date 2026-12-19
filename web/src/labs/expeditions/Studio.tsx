import { decode, destination } from "./discovery";
import { Tutor } from "./Tutor";
import { City } from "./City";
import { fresh } from "./city";
import { Sync } from "./Sync";
import { Space } from "./Space";
import { useState, useRef, useLayoutEffect } from "react";
import { useAppStore } from "../../app/AppStoreContext";
import { local, lessonTitle } from "../../school/course";
import { useDay } from "../usePractice";
import { Listen, useReader } from "../WordTools";
import { workshops, type LabId } from "../workshops";
import { models, groups, type Model } from "./models";
import { routes } from "./missions";
import { World } from "./World";
import { Plate, Panorama } from "./Art";
import { Bench } from "./Bench";
import {
  achieved,
  blank,
  mastered,
  priority,
  start,
  type Journal,
} from "./progress";
import "./studio.css";

type Props = {
  es: boolean;
  close: () => void;
  visit: (lab: LabId, n: number) => void;
};
const find = (id: string) => models.find((s) => s.id === id)!;

const labels = [
  "Projects~Proyectos",
  "Missions~Misiones",
  "Skill map~Mapa",
  "Museum~Museo",
  "Family & teachers~Familia y docentes",
  "Living world~Mundo vivo",
  "Space~Espacio",
  "Civilization~Civilización",
  "Ask Nico~Pregúntale a Nico",
  "Sync~Sincronizar",
];
export default function Studio(props: Props) {
  const { profile } = useAppStore();
  return <Journey {...props} key={profile.id} />;
}
function Journey({ es, close, visit }: Props) {
  const { profile, commitProfile, saveState } = useAppStore();
  const book = profile.expeditions ?? blank(),
    records = book.records,
    day = useDay(),
    reader = useReader(es);
  const read = () => decode(new URLSearchParams(location.search).get("studio"));
  const [{ tab, selected, route }, navigate] = useState(read),
    [expanded, expand] = useState(false),
    [filter, filterBy] = useState(-1),
    [input, write] = useState(""),
    [hint, H] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    heading.current?.focus({ preventScroll: true });
    heading.current?.parentElement?.scrollIntoView({ block: "start" });
  }, [tab, selected, route]);
  const save = (patch: Partial<Journal>) =>
    commitProfile((p) => ({
      ...p,
      expeditions: { ...blank(), ...p.expeditions, ...patch },
    }));
  const t = (str: string) => local(str, es);
  const ordered = priority(models, book, day, profile.dailyMissions);
  const active = find(selected),
    mission = routes[route],
    next = ordered[0],
    won = models.filter((s) => achieved(records[s.id])),
    stars = models.filter((s) => mastered(records[s.id]));
  const entry = (id: string) => records[id] ?? start();
  const status = (id: string) => {
    const e = entry(id);
    return e.gap
      ? t("Repair~Corregir")
      : e.level && e.due <= day
        ? t("Review today~Repasar hoy")
        : mastered(e)
          ? t("★ Mastered~★ Dominado")
          : achieved(e)
            ? t("✓ Built~✓ Creado")
            : e.trials.length
              ? t("Continue~Continuar")
              : id === book.assignment
                ? t("Assigned~Asignado")
                : t("Explore~Explorar");
  };
  useLayoutEffect(() => {
    const follow = () => {
      navigate(read());
      expand(false);
      write("");
      H(false);
    };
    window.addEventListener("popstate", follow);
    return () => window.removeEventListener("popstate", follow);
  }, []);
  function move(i: number, n: number, id: string, replace = false) {
    const url = new URL(location.href);
    url.searchParams.set("studio", destination(i, n, id));
    if (url.href !== location.href) {
      if (replace) history.replaceState(history.state, "", url);
      else history.pushState(history.state, "", url);
    }
    navigate({ tab: i, route: n, selected: id });
    expand(false);
  }
  function select(id: string) {
    move(tab, route, id, !id);
  }
  function go(i: number, n = -1) {
    move(i, n, "");
    write("");
    H(false);
  }
  const other =
    mission &&
    [mission[2], mission[3]].find(
      (id) => id !== selected && !achieved(records[id]),
    );
  const card = (s: Model) => (
    <button className="xp-card" key={s.id} onClick={() => select(s.id)}>
      <Plate project={s.id} />
      <span>
        <strong>{t(s.title)}</strong>
        <small>
          {status(s.id)}{" "}
          {"★".repeat(
            [1, 2].filter((bit) => bit & (entry(s.id).medals ?? 0)).length,
          )}{" "}
          →
        </small>
      </span>
    </button>
  );
  const code = "route" + String.fromCharCode(97 + route);
  const solved = book.missions.includes(code);
  const focus = active || next;
  const foundation = (s: Model) => {
    const item = Object.entries(profile.dailyMissions?.checks || {}).find(
      ([k, v]) => k.startsWith(s.lab + ":") && v?.rounds && !v.streak,
    );
    return item ? Number(item[0].split(":")[1]) : 1;
  };
  const weekly = ordered.slice(0, 5);
  const stages = routes.map((r,i) => [
    book.missions.includes("route"+String.fromCharCode(97+i)),
    achieved(records[r[2]]), achieved(records[r[3]])
  ]);
  const journey = stages.findIndex(parts => parts.includes(false));
  const finished = stages.filter(parts => parts.every(Boolean)).length;
  const featured = journey < 0 ? 0 : journey;
  const strip = (i:number) => <div className="fg-steps">
    {[t("Story~Historia"), t(find(routes[i][2]).title), t(find(routes[i][3]).title)].map((name,k)=>
      <span key={k} data-won={stages[i][k]}>{stages[i][k] ? "✓" : k+1} · {name}</span>)}
  </div>;
  return (
    <div className={"xp xp-gallery" + (active ? " xp-working" : "")}>
      <div className="xp-head">
        <button
          onClick={active ? () => select("") : mission ? () => go(1) : close}
        >
          ←{" "}
          {active
            ? mission
              ? t(mission[1])
              : t(labels[tab])
            : mission
              ? t(labels[1])
              : "Nico Labs"}
        </button>
        <h2 tabIndex={-1} ref={heading}>
          {t("Expedition Studio~Estudio de expediciones")}
        </h2>
        <span>
          ◆ {won.length}/{models.length} · ★ {stars.length}
        </span>
      </div>
      {!active && tab === 0 && <Panorama kind="explorer" />}
      <nav
        className={expanded ? "xp-open" : ""}
        aria-label={t("Destinations~Destinos")}
      >
        {labels.map((l, i) => (
          <button key={i} aria-pressed={i === tab} onClick={() => go(i)}>
            {t(l)}
          </button>
        ))}
        <button
          className="xp-more"
          aria-expanded={expanded}
          onClick={() => expand(!expanded)}
        >
          {expanded ? t("Less −~Menos −") : t("More +~Más +")}
        </button>
      </nav>
      {saveState.status === "error" && (
        <p role="alert">
          {t(
            "Device storage unavailable. Keep this tab open.~No se pudo guardar. Mantén abierta esta pestaña.",
          )}
        </p>
      )}
      {active ? (
        <>
          <Bench
            key={selected}
            s={active}
            e={entry(selected)}
            save={(e) => save({ records: { ...records, [selected]: e } })}
            day={day}
            es={es}
            related={() => visit(active.lab, foundation(active))}
          />
          <section>
            {achieved(records[selected]) && (
              <button
                className="xp-forward"
                onClick={() =>
                  other
                    ? select(other)
                    : mission
                      ? select("")
                      : go(
                          1,
                          routes.findIndex(
                            (r) => r[2] === selected || r[3] === selected,
                          ),
                        )
                }
              >
                {other
                  ? t(find(other).title)
                  : mission
                    ? t(mission[1])
                    : t("Try a story mission~Prueba una misión")}{" "}
                →
              </button>
            )}
            <Listen
              es={es}
              reader={reader}
              lines={[t(active.brief), t(active.why), t(active.project)]}
            />
            <button onClick={() => select("")}>
              ← {mission ? t(mission[1]) : t(labels[tab])}
            </button>
          </section>
        </>
      ) : tab === 7 ? (
        <City
          es={es}
          c={book.city ?? fresh()}
          save={(city) => save({ city })}
          open={select}
        />
      ) : tab === 8 ? (
        <Tutor
          key={String(es)}
          es={es}
          book={book}
          next={next}
          open={select}
          visit={visit}
        />
      ) : tab === 9 ? (
        <Sync es={es} />
      ) : tab === 6 ? (
        <Space es={es} visit={visit} />
      ) : tab === 5 ? (
        <World es={es} built={won.length} visit={visit} />
      ) : tab === 0 ? (
        <>
          <div className="xp-feature">
            <div>
              <small>
                {t("YOUR NEXT CHALLENGE~TU SIGUIENTE RETO")} · {status(next.id)}
              </small>
              <h2>{t(next.title)}</h2>
              <p>{t(next.brief)}</p>
              <button className="xp-primary" onClick={() => select(next.id)}>
                {t("Open workbench →~Abrir taller →")}
              </button>
            </div>
            <Plate project={next.id} />
          </div>
          <div className="xp-ports">
            {[5, 6, 7, 8, 2, 3].map((id, i) => (
              <button key={id} onClick={() => go(id)}>
                <span
                  aria-hidden="true"
                  style={{
                    backgroundPosition:
                      (i % 3) * 50 + "% " + (i > 2 ? 100 : 0) + "%",
                  }}
                />
                {t(labels[id])}
              </button>
            ))}
          </div>
          <button className="fg-route" onClick={()=>go(1,featured)}>
            <Plate mission={featured}/>
            <div>
              <small>{t("Story trail~Ruta de historias")} · {finished}/{routes.length}</small>
              <h3>{t(routes[featured][1])} →</h3>
              {strip(featured)}
            </div>
          </button>
          <div className="xp-filters">
            <h3>{t("Project library~Proyectos")}</h3>
            <select
              aria-label={t("Subject~Materia")}
              value={filter}
              onChange={(ev) => filterBy(+ev.target.value)}
            >
              <option value={-1}>{t("All subjects~Todas")}</option>
              {groups.map((g, i) => (
                <option key={i} value={i}>
                  {t(g)}
                </option>
              ))}
            </select>
          </div>
          {groups.map(
            (g, i) =>
              (filter === -1 || filter === i) && (
                <div key={i}>
                  <h3>{t(g)}</h3>
                  <div className="xp-cards">
                    {models.filter((s) => s.group === i).map(card)}
                  </div>
                </div>
              ),
          )}
        </>
      ) : tab === 1 ? (
        mission ? (
          <section className="xp-brief">
            {route === 0 ? (
              <Panorama kind="volcano" />
            ) : (
              <Plate mission={route} />
            )}
            <h2>{t(mission[1])}</h2>
            {strip(route)}
            <p>{t(mission[4])}</p>
            <Listen es={es} reader={reader} lines={[t(mission[4])]} />
            {solved ? (
              <p>✓ {mission[5]}</p>
            ) : (
              <form
                onSubmit={(ev) => {
                  ev.preventDefault();
                  if (input.trim() && Number(input) === mission[5])
                    save({ missions: [...book.missions, code] });
                  else H(true);
                }}
              >
                <label>
                  {t("Your answer~Tu respuesta")}
                  <input
                    inputMode="numeric"
                    value={input}
                    onChange={(ev) => write(ev.target.value)}
                  />
                </label>
                <button className="xp-primary">{t("Check~Comprobar")}</button>
                {hint && <p role="status">{t(mission[6])}</p>}
              </form>
            )}
            <h3>{t("Test both designs~Prueba ambos diseños")}</h3>
            <div className="xp-cards">
              {[mission[2], mission[3]].map((id) => card(find(id)))}
            </div>
            <p>{t(mission[7])}</p>
            {solved &&
            [mission[2], mission[3]].every((id) => achieved(records[id])) ? (
              <div className="xp-hint">
                🏅{" "}
                {t(
                  "Mission complete! Explain your solution to someone.~¡Misión cumplida! Explica tu solución a alguien.",
                )}{" "}
                <button onClick={() => go(1, (route + 1) % routes.length)}>
                  {t("Next mission~Siguiente misión")}
                </button>
              </div>
            ) : (
              <p>
                {t(
                  "Solve the story and earn both inventions to finish.~Resuelve la historia y consigue ambos inventos para terminar.",
                )}
              </p>
            )}
          </section>
        ) : (
          <div className="xp-cards">
            {routes.map(([, name, l, r], i) => (
              <button className="xp-route" key={name} onClick={() => go(1, i)}>
                <Plate mission={i} />
                <strong>{t(name)}</strong>
                <small>
                  {t(find(l).title)} + {t(find(r).title)}
                </small>
                <progress
                  max={3}
                  value={
                    Number(
                      book.missions.includes(
                        "route" + String.fromCharCode(97 + i),
                      ),
                    ) +
                    Number(achieved(records[l])) +
                    Number(achieved(records[r]))
                  }
                />
              </button>
            ))}
          </div>
        )
      ) : tab === 2 ? (
        <section>
          <h2>{t("From ideas to inventions~De ideas a inventos")}</h2>
          <p>
            {t(
              "Start with a lesson or jump into a design. A related missed check can move a project up your list.~Abre una lección o prueba un diseño. Una dificultad relacionada puede adelantar un proyecto.",
            )}
          </p>
          {ordered.map((s) => (
            <div key={s.id} className="xp-link">
              <button onClick={() => visit(s.lab, foundation(s))}>
                {lessonTitle({ lab: s.lab, lesson: foundation(s) }, es)}
              </button>
              →
              <button onClick={() => select(s.id)}>
                {t(s.title)} · {status(s.id)}
              </button>
              →
              <button
                onClick={() =>
                  go(
                    1,
                    routes.findIndex((r) => r[2] === s.id || r[3] === s.id),
                  )
                }
              >
                {routes.find((r) => r[2] === s.id || r[3] === s.id)?.[0]}{" "}
                {t("Mission~Misión")}
              </button>
            </div>
          ))}
          <h3>{t("Reading academy~Academia de lectura")}</h3>
          {(
            ["reading", "fluency", "english", "sentences", "writing"] as const
          ).map((id) => {
            const checks = profile.dailyMissions?.checks;
            const lessons = Array.from({ length: 7 }, (_, i) => i + 1);
            const n =
              lessons.find((i) => {
                const p = checks?.[`${id}:${i}`];
                return p && (p.run || p.due <= day || !p.streak);
              }) ??
              lessons.find((i) => !checks?.[`${id}:${i}`]) ??
              7;
            return (
              <button key={id} onClick={() => visit(id, n)}>
                {workshops.find((w) => w.id === id)!.title[+es]} ·{" "}
                {lessonTitle({ lab: id, lesson: n }, es)} →
              </button>
            );
          })}
          <h3>{t("Explore all workshops~Explora todos los talleres")}</h3>
          {workshops.map((w) => (
            <button key={w.id} onClick={() => visit(w.id, 1)}>
              {w.title[+es]}
            </button>
          ))}
        </section>
      ) : tab === 3 ? (
        <section>
          <Plate mission={15} />
          <h2>{t("My invention museum~Mi museo de inventos")}</h2>
          <p>
            {t(
              "Collect a design by meeting its target and passing a check. Earn a star after two successful delayed reviews.~Consigue un diseño al cumplir la meta y acertar. Gana una estrella tras dos repasos espaciados correctos.",
            )}
          </p>
          <div className="xp-cards">{won.map(card)}</div>
          {!won.length && (
            <button onClick={() => select(focus.id)}>
              {t("Start building~Empieza a crear")}
            </button>
          )}
          {models
            .filter((s) => entry(s.id).note)
            .map((s) => (
              <article key={s.id}>
                <h3>{t(s.title)}</h3>
                <p>{entry(s.id).note}</p>
              </article>
            ))}
        </section>
      ) : (
        <>
          <section>
            <h2>{t("Weekly plan~Plan semanal")}</h2>
            <p>
              {t(
                "Five suggested sessions, updated as you learn. Assign a project on this profile or print the plan.~Cinco sesiones sugeridas que se ajustan a tu avance. Asigna un proyecto en este perfil o imprime el plan.",
              )}
            </p>
            <label>
              {t("Local assignment~Tarea local")}{" "}
              <select
                value={book.assignment}
                onChange={(ev) => save({ assignment: ev.target.value })}
              >
                <option value="">{t("Automatic~Automática")}</option>
                {models.map((s) => (
                  <option key={s.id} value={s.id}>
                    {t(s.title)}
                  </option>
                ))}
              </select>
            </label>
            <button className="xp-primary" onClick={() => window.print()}>
              {t(
                "Print report & worksheets~Imprimir informe y hojas de trabajo",
              )}
            </button>
            <ol>
              {weekly.map((s) => (
                <li key={s.id}>
                  <strong>{t(s.title)}</strong> · {status(s.id)}
                  <p>{t(s.project)}</p>
                  <div className="xp-paper">
                    {t(s.brief)}
                    <p>
                      {t(
                        "Prediction / Result / Explanation~Predicción / Resultado / Explicación",
                      )}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
          <section>
            <h2>{t("Learning evidence~Evidencia de aprendizaje")}</h2>
            <p>
              {t(
                "Each bar is a check, oldest first. Green grows with successful spaced reviews. Coral marks a mistake. Recall counts first attempts when due. A dash means no evidence yet.~Cada barra es una prueba, de antigua a reciente. El verde crece con repasos espaciados correctos. Coral marca errores. Retención cuenta primeros intentos al vencer el plazo. Una raya indica falta de datos.",
              )}
            </p>
            <div className="xp-scroll">
              <table>
                <thead>
                  <tr>
                    {[
                      "Project~Proyecto",
                      "Checks~Pruebas",
                      "Recall~Retención",
                      "Next review~Próximo repaso",
                    ].map((x) => (
                      <th key={x}>{t(x)}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {ordered.map((s) => {
                    const e = entry(s.id);
                    return (
                      <tr key={s.id}>
                        <td>
                          <button onClick={() => select(s.id)}>
                            {t(s.title)}
                          </button>
                          <small>{status(s.id)}</small>
                        </td>
                        <td>
                          <div className="xp-bars">
                            {e.history.map((v, i) => (
                              <i
                                key={i}
                                style={{
                                  height: 6 + 7 * v,
                                  background: v ? "#087b71" : "#c84534",
                                }}
                              >
                                {v}
                              </i>
                            ))}
                          </div>
                          {e.attempts || "—"}
                        </td>
                        <td>
                          {e.reviews ? e.remembered + "/" + e.reviews : "—"}
                        </td>
                        <td>
                          {e.gap
                            ? t("Now~Ahora")
                            : e.level
                              ? new Date(e.due * 86400000).toLocaleDateString(
                                  es ? "es-MX" : "en",
                                  { timeZone: "UTC" },
                                )
                              : "—"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {ordered
              .filter((s) => entry(s.id).gap)
              .map((s) => (
                <p key={s.id}>
                  <b>{t(s.title)}</b> · {t(s.why)}
                </p>
              ))}
            <p>
              {t(
                "This device · For classroom groups, use Nico’s Classroom.~Este dispositivo · Para grupos usa el Aula de Nico.",
              )}
            </p>
            <a href={"/school/?lang=" + (es ? "es-MX" : "en")}>
              {t("Nico’s Classroom~Aula de Nico")} →
            </a>
          </section>
        </>
      )}
    </div>
  );
}
