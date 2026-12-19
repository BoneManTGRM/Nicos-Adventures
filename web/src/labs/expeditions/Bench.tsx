import { FieldGuide } from "./FieldGuide";
import { targets } from "./discovery";
import { Plate } from "./Art";
import { useState } from "react";
import { local } from "../../school/course";
import { answer, achieved, type Entry } from "./progress";
import { measure, type Model } from "./models";
import { nudge } from "./Tutor";
import { Scene, Rover } from "./Scene";

export function challenge(s: Model, n: number) {
  // Generate a new comparison using a single changed variable.
  const [, , maxA, , stepA = 1] = s.a,
    [, , maxB, , stepB = 1] = s.b;
  const row = (n * 7 + 3) % ((maxA - s.a[1]) / stepA + 1),
    col = (n * 5 + 1) % ((maxB - s.b[1]) / stepB + 1);
  const a = s.a[1] + row * stepA,
    b = s.b[1] + col * stepB;
  const x = n % 2 ? a : a === maxA ? a - stepA : a + stepA,
    y = n % 2 ? (b === maxB ? b - stepB : b + stepB) : b;
  return { a, b, x, y, d: Math.sign(measure(s, x, y) - measure(s, a, b)) };
}
export function Bench({
  s,
  e,
  day,
  save,
  es,
  related,
}: {
  s: Model;
  e: Entry;
  day: number;
  save: (e: Entry) => void;
  es: boolean;
  related: () => void;
}) {
  const t = (str: string) => local(str, es);
  const last = e.trials.at(-1);
  const [a, A] = useState(last?.a ?? s.a[3]),
    [b, B] = useState(last?.b ?? s.b[3]);
  const [predict, P] = useState<number>(),
    [ran, R] = useState(false),
    [feedback, F] = useState(""),
    [test, T] = useState(false);
  const [stage, setStage] = useState(0);
  const [guide, showGuide] = useState(false);
  const levels = targets(s);
  const task = levels[stage - 1];
  const [reference, setReference] = useState<{
    a: number;
    b: number;
    result: number;
  }>();
  const base = reference ??
    last ?? { a: s.a[3], b: s.b[3], result: measure(s, s.a[3], s.b[3]) };
  const baseline = base.result;
  const changed = Number(a !== base.a) + Number(b !== base.b);
  const amplitude = Math.max(
    Math.abs(baseline),
    Math.abs(measure(s, a, b)),
    0.01,
  );
  const medals = e.medals ?? 0;
  function mode(n: number) {
    reset();
    setStage(n);
    setReference(undefined);
    const level = levels[n - 1];
    A(
      level
        ? level.fixed === "a"
          ? level.value
          : s.a[3]
        : (last?.a ?? s.a[3]),
    );
    B(
      level
        ? level.fixed === "b"
          ? level.value
          : s.b[3]
        : (last?.b ?? s.b[3]),
    );
  }

  const result = measure(s, a, b),
    unit = t(s.unit),
    goal = s.pass(a, b, result);
  const choices = es
    ? ["Menor", "Igual", "Mayor"]
    : ["Lower", "Same", "Higher"];
  const q = challenge(s, e.attempts);
  const reset = () => {
    setReference(undefined);
    P(undefined);
    R(false);
    F("");
    T(false);
  };
  const teach = e.attempts === 0 || (e.gap && e.attempts % 2 === 0);
  const success = achieved(e);
  const direction = (k: number) => choices[k + 1];
  const control = (d: Model["a"], v: number, change: (n: number) => void) => (
    <label>
      {t(d[0])}
      <strong>{v}</strong>
      <input
        type="range"
        disabled={!!task && d === s[task.fixed]}
        min={d[1]}
        max={d[2]}
        step={d[4] || 1}
        value={v}
        onChange={(ev) => {
          change(+ev.target.value);
          reset();
          if (!ran) setReference(reference);
        }}
      />
    </label>
  );
  const run = () => {
    if (predict === undefined) return;
    const trial = { a, b, result, goal, prediction: predict, day };
    const trials = [...e.trials, trial];
    // Preserve at least one successful build among the last twelve designs.
    if (trials.length > 12)
      trials.splice(
        trials[0].goal && !trials.slice(1).some((t) => t.goal) ? 1 : 0,
        1,
      );
    setReference(base);
    const match = task && result === task.target;
    save({
      ...e,
      trials,
      medals: match ? medals | (1 << (stage - 1)) : medals,
    });
    R(true);
    T(!task);
    F(
      (Math.sign(result - baseline) === predict
        ? t("Prediction matched!~¡Acertaste!")
        : t("Surprise!~¡Sorpresa!")) +
        " " +
        baseline +
        " → " +
        result +
        " " +
        unit +
        " · " +
        direction(Math.sign(result - baseline)) +
        (task
          ? match
            ? t(" · ★ Precision medal!~ · ¡Medalla de precisión!")
            : t(" · Distance to target ~ · Distancia a la meta ") +
              Number(Math.abs(result - task.target).toFixed(2))
          : ""),
    );
  };
  const check = (ok: boolean) => {
    save(answer(e, day, ok));
    T(false);
    F(
      (ok
        ? t("Good explanation!~¡Buena explicación!")
        : t("Try a different example.~Prueba con otro ejemplo.")) +
        " " +
        (teach
          ? t(s.truth)
          : measure(s, q.a, q.b) + " → " + measure(s, q.x, q.y) + " " + unit) +
        ". " +
        t(s.why),
    );
  };
  if (guide) return <FieldGuide s={s} es={es} back={() => showGuide(false)} apply={(base, point) => {
    mode(0);
    A(point.a);
    B(point.b);
    setReference({a:base.a,b:base.b,result:base.y});
    showGuide(false);
    document.querySelector(".xp-head")?.scrollIntoView({block:"start"});
  }}/>;
  return (
    <>
      <div className="xp-split">
        <section>
          <div className="atlas-bench">
            <Plate project={s.id} />
            <h2>{t(s.title)}</h2>
          </div>
          <div className="xp-modes">
            {[
              t("Design~Diseño"),
              t("Puzzle 1~Reto 1"),
              t("Puzzle 2~Reto 2"),
            ].map((x, i) => (
              <button
                key={x}
                aria-pressed={stage === i}
                onClick={() => mode(i)}
              >
                {i > 0 && (medals & (1 << (i - 1))) !== 0 ? "★ " : ""}
                {x}
              </button>
            ))}
          </div>
          <button className="fg-launch" onClick={() => {showGuide(true); document.querySelector(".xp-head")?.scrollIntoView({block:"start"});}}>
            <span className="fg-portrait" aria-hidden="true"/>
            {t("Investigate with Nico~Investiga con Nico")} →
          </button>
          <p>
            {task ? (
              <>
                {t("Hit exactly ~Consigue exactamente ")}
                <strong>
                  {task.target} {unit}
                </strong>{" "}
                · {t(s[task.fixed][0])} = {task.value} ({t("locked~fijo")})
              </>
            ) : (
              t(s.brief)
            )}
          </p>
          <Scene {...{ s, a, b }} />
          <div className="xp-readout">
            {ran ? result : baseline} {unit}{" "}
            <small>
              {ran
                ? (task ? result === task.target : goal)
                  ? t("✓ Target met~✓ Meta lograda")
                  : t("Adjust & retry~Ajusta y repite")
                : t("Reference~Referencia")}
            </small>
          </div>
          {control(s.a, a, A)}
          {control(s.b, b, B)}
          <details>
            <summary>{t("Nico, give me a hint~Nico, dame una pista")}</summary>
            <p>
              {task ? (
                <>
                  {t(s.why)} {t("Move ~Cambia ")}
                  {t(s[task.free][0])}{" "}
                  {t(
                    "one step and compare the gap.~un paso y compara la diferencia.",
                  )}
                </>
              ) : (
                nudge(s, a, b, es)
              )}
            </p>
          </details>
          <small>
            {t(
              "Illustrative model · diagrams are not to scale. Compare rounded values.~Modelo educativo · dibujos sin escala. Compara valores redondeados.",
            )}
          </small>
        </section>
        <section>
          <h3>{t("Predict & test~Predice y prueba")}</h3>
          <p>
            {t(
              "Change one control. How will the result compare with the reference?~Cambia un control. ¿Cómo será el resultado frente a la referencia?",
            )}
          </p>
          <small>
            {t("Reference~Referencia")} · {t(s.a[0])} {base.a} · {t(s.b[0])}{" "}
            {base.b} → {baseline} {unit}
          </small>
          <div className="xp-row">
            {choices.map((x, i) => (
              <button
                key={i}
                disabled={ran}
                aria-pressed={predict === i - 1}
                onClick={() => P(i - 1)}
              >
                {x}
              </button>
            ))}
          </div>
          <button
            className="xp-primary"
            disabled={predict === undefined && !ran}
            onClick={ran ? reset : run}
          >
            {ran
              ? t("New trial~Otro ensayo")
              : t("▶ Run experiment~▶ Probar diseño")}
          </button>
          <div role="status">
            {feedback && <p className="xp-hint">{feedback}</p>}
          </div>
          {ran && (
            <div className="xp-compare">
              {[base, { a, b, result }].map((r, i) => (
                <div key={i}>
                  <Scene s={s} a={r.a} b={r.b} />
                  <small>
                    {i ? t("Now~Ahora") : t("Before~Antes")} · {t(s.a[0])} {r.a}{" "}
                    · {t(s.b[0])} {r.b}
                  </small>
                  <div className="xp-bar">
                    <span
                      style={{
                        width: (Math.abs(r.result) / amplitude) * 100 + "%",
                        background:
                          r.result < 0 ? "#bb402d" : i ? "#00806d" : "#3662ae",
                      }}
                    />
                  </div>
                  <strong>
                    {r.result} {unit}
                  </strong>
                </div>
              ))}
              <p>
                {changed === 2
                  ? t(
                      "Two things changed. Keep one still to find out which made the difference.~Cambiaste dos cosas. Deja una fija para descubrir cuál hizo la diferencia.",
                    )
                  : changed === 0
                    ? t(
                        "Same setup, same result. Try moving one slider.~Mismo diseño, mismo resultado. Mueve un control.",
                      )
                    : t(
                        "Fair test! You changed only ~¡Prueba justa! Solo cambiaste ",
                      ) +
                      t(a === base.a ? s.b[0] : s.a[0]) +
                      "."}
              </p>
              {task && result === task.target && (
                <button onClick={() => mode(stage === 1 ? 2 : 0)}>
                  {stage === 1
                    ? t("Next puzzle~Siguiente reto")
                    : t("Back to design~Volver al diseño")}{" "}
                  →
                </button>
              )}
            </div>
          )}
          {s.id === "classifier" && ran && (
            <p>
              {[5, 8, 10, 14]
                .map(
                  (n) =>
                    n +
                    " cm → " +
                    (n < result ? t("small~chica") : t("large~grande")),
                )
                .join(" · ")}
            </p>
          )}
          {s.id === "robot" && (
            <pre>
              for i in range({a}):{"\n"} forward({b})
            </pre>
          )}
          {!task && (last || e.level > 0) && !test && (
            <button
              onClick={() => {
                T(true);
                F("");
              }}
            >
              {e.gap
                ? t("Repair & retry~Corregir y reintentar")
                : e.level && e.due <= day
                  ? t("Review today~Repasar hoy")
                  : t("Knowledge check~Comprobar aprendizaje")}
            </button>
          )}
          {test && (
            <div className="xp-quiz">
              <h3>
                {teach
                  ? t("Teach Nico~Enséñale a Nico")
                  : t("New case~Caso nuevo")}
              </h3>
              {teach ? (
                <>
                  <p>
                    {t(
                      "Which rule should Nico use?~¿Qué regla debe usar Nico?",
                    )}
                  </p>
                  {(s.id.charCodeAt(0) % 2
                    ? [s.truth, s.myth]
                    : [s.myth, s.truth]
                  ).map((x) => (
                    <button key={x} onClick={() => check(x === s.truth)}>
                      {t(x)}
                    </button>
                  ))}
                </>
              ) : (
                <>
                  <p>
                    {t(s.a[0])} {q.a} → {q.x}
                    <br />
                    {t(s.b[0])} {q.b} → {q.y}
                  </p>
                  <p>
                    {t(
                      "How does the output change?~¿Cómo cambia el resultado?",
                    )}
                  </p>
                  {choices.map((x, i) => (
                    <button key={x} onClick={() => check(q.d === i - 1)}>
                      {x}
                    </button>
                  ))}
                </>
              )}
            </div>
          )}
          <details open={e.gap || undefined}>
            <summary>{t("Why does it work?~¿Por qué funciona?")}</summary>
            <p>{t(s.why)}</p>
            <button onClick={related}>
              {t("Explore the foundation →~Explora la base →")}
            </button>
          </details>
          {!task && (
            <p>
              {success
                ? t("✓ Design + check complete~✓ Diseño y prueba completos")
                : t(
                    "Meet the target and answer a check to collect this invention.~Cumple la meta y contesta bien para coleccionar tu invento.",
                  )}
            </p>
          )}
        </section>
      </div>
      {s.id === "robot" && (
        <section>
          <h3>{t("Rover maze~Laberinto")}</h3>
          <Rover es={es} />
        </section>
      )}
      <section>
        <h3>{t("Build together~Construyan juntos")}</h3>
        <p>{t(s.project)}</p>
        <label>
          {t(
            "Field notebook · What changed? Why? No personal details.~Bitácora · ¿Qué cambió? ¿Por qué? Sin datos personales.",
          )}
          <textarea
            value={e.note}
            maxLength={400}
            onChange={(ev) => save({ ...e, note: ev.target.value })}
          />
        </label>
        {last && (
          <>
            <h3>{t("Trial log~Registro de pruebas")}</h3>
            <div className="xp-scroll">
              <table>
                <thead>
                  <tr>
                    <th>{t(s.a[0])}</th>
                    <th>{t(s.b[0])}</th>
                    <th>{t("Prediction~Predicción")}</th>
                    <th>{unit}</th>
                    <th>{t("Compare~Comparar")}</th>
                  </tr>
                </thead>
                <tbody>
                  {[...e.trials].reverse().map((r, i) => (
                    <tr key={i}>
                      <td>{r.a}</td>
                      <td>{r.b}</td>
                      <td>{direction(r.prediction)}</td>
                      <td>
                        {r.result} {r.goal ? "✓" : ""}
                      </td>
                      <td>
                        <button
                          onClick={() => {
                            mode(0);
                            A(r.a);
                            B(r.b);
                            setReference(r);
                            document
                              .querySelector(".xp-modes")
                              ?.scrollIntoView({ block: "center" });
                          }}
                        >
                          {t("Use as reference~Usar de referencia")}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </>
  );
}
