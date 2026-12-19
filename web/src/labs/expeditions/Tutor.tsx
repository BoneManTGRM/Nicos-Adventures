import { Panorama } from "./Art";
import { arithmetic } from "./arithmetic";
import { useEffect, useMemo, useState } from "react";
import {
  explanationFor,
  lessonCount,
  lessonTitle,
  local,
  questionsFor,
  stepsFor,
} from "../../school/course";
import { subjects } from "../dailyMissions";
import { Listen, useReader } from "../WordTools";
import { measure, models, type Model } from "./models";
import type { LabId } from "../workshops";
import type { Journal } from "./progress";

const words = (s: string) =>
  new Set(
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .split(/[^a-z0-9]+/)
      .filter(
        (w) =>
          w.length >= 3 &&
          !/^(what|this|how|with|are|why|can|the|and|does|that|when|for|from|who|where|can|which|que|una|unos|con|como|del|los|las|por|para|cuando|donde|cual|hay|puedo|son|explain|tell|about|quiero|saber|dime|explica)$/.test(
            w,
          ),
      ),
  );
type Source = {
  title: string;
  lab: LabId;
  lesson: number;
  id?: string;
  body: string;
  clue: string;
  question: string;
  answers: string[];
  why: string;
};
const names: Record<string, string> = {
  bridge: "bridge bridges beam bending puente puentes viga",
  circuit:
    "voltage electricity electric resistor voltaje circuito electricidad",
  lever: "lever palanca",
  gear: "gears engranes",
  orbit: "orbit orbita",
  classifier: "intelligence inteligencia",
  heart: "heart corazon pulse pulso",
  savings: "interest interes",
  chance: "probability probabilidad",
  tower: "earthquake terremoto sismo",
  wind: "turbine turbina",
  grid: "solar panel",
  selection: "evolution evolucion",
};
export function library(es: boolean) {
  const t = (x: string) => local(x, es);
  const sources: Source[] = models.map((s) => ({
    id: s.id,
    title: t(s.title),
    lab: s.lab,
    lesson: 1,
    body: t(s.why),
    clue: t(s.project),
    question: t("Which rule works here?~¿Qué regla funciona aquí?"),
    answers: [t(s.truth), t(s.myth)],
    why: t(s.why),
  }));
  for (const lab of subjects)
    for (let lesson = 1; lesson <= lessonCount(lab); lesson++) {
      const ref = { lab, lesson },
        steps = stepsFor(ref, es);
      questionsFor(ref).forEach((line, i) => {
        const [question, ...answers] = line.split("|").map(t),
          why = explanationFor(ref, i, es) || steps[0];
        sources.push({
          lab,
          lesson,
          title: lessonTitle(ref, es),
          body: why,
          clue: steps[2] || steps[0],
          question,
          answers,
          why,
        });
      });
    }
  const counts = new Map<string, number>();
  const index = sources.map((s) => {
    const title = words(s.title + " " + (s.id ? names[s.id] || "" : "")),
      terms = words([s.title, s.question, s.body, s.answers[0]].join(" "));
    for (const w of title) terms.add(w);
    for (const w of terms) counts.set(w, 1 + (counts.get(w) || 0));
    return { s, title, terms };
  });
  return (q: string): Source[] => {
    const math = arithmetic(q, es);
    if (math) return [{ ...math, lab: "numbers", lesson: 1 }];
    const query = [...words(q)],
      seen = new Set<string>();
    return index
      .map(({ s, title, terms }) => ({
        s,
        score: query.reduce(
          (n, w) =>
            n +
            (terms.has(w)
              ? (title.has(w) ? 3 : 1) *
                Math.log(1 + index.length / (counts.get(w) || 1))
              : 0),
          0,
        ),
      }))
      .filter((m) => m.score > 0)
      .sort((a, b) => b.score - a.score)
      .filter(({ s }) => {
        if (seen.has(s.title)) return false;
        seen.add(s.title);
        return true;
      })
      .slice(0, 4)
      .map((m) => m.s);
  };
}
// Compare the nearest target with the current controls, without giving away both values.
export function nudge(s: Model, a: number, b: number, es: boolean) {
  const t = (x: string) => local(x, es),
    current = measure(s, a, b);
  let best = Infinity,
    x = a,
    y = b;
  const da = s.a[4] || 1,
    db = s.b[4] || 1;
  for (let i = s.a[1]; i <= s.a[2]; i += da)
    for (let j = s.b[1]; j <= s.b[2]; j += db) {
      const distance = Math.abs(i - a) / da + Math.abs(j - b) / db;
      if (distance < best && s.pass(i, j, measure(s, i, j))) {
        best = distance;
        x = i;
        y = j;
      }
    }
  if (!best)
    return t(
      "Your design meets the target. Can you explain why it works?~Tu diseño cumple la meta. ¿Puedes explicar por qué funciona?",
    );
  const changeA = a !== x,
    sign = Math.sign(changeA ? x - a : y - b),
    dial = changeA ? s.a : s.b;
  const after = measure(
    s,
    changeA ? a + sign * da : a,
    changeA ? b : b + sign * db,
  );
  return (
    (sign > 0 ? t("Increase~Aumenta") : t("Decrease~Reduce")) +
    " " +
    t(dial[0]) +
    " " +
    t(
      "by one step. Keep the other control fixed.~un paso. Mantén fijo el otro control.",
    ) +
    " " +
    (after === current
      ? t(
          "The reading may stay the same. Which limit matters?~La lectura puede quedar igual. ¿Qué límite importa?",
        )
      : t("Will the reading rise or fall?~¿Subirá o bajará el resultado?"))
  );
}
type DeviceAI = {
  availability: (opt: unknown) => Promise<string>;
  create: (
    opt: unknown,
  ) => Promise<{ prompt: (q: string) => Promise<string>; destroy: () => void }>;
};
const device = () =>
  (globalThis as typeof globalThis & { LanguageModel?: DeviceAI })
    .LanguageModel;
const options = (es: boolean) => ({
  expectedInputs: [{ type: "text", languages: [es ? "es" : "en"] }],
  expectedOutputs: [{ type: "text", languages: [es ? "es" : "en"] }],
});
export function Tutor({
  es,
  book,
  next,
  open,
  visit,
}: {
  es: boolean;
  book: Journal;
  next: Model;
  open: (id: string) => void;
  visit: (id: LabId, n: number) => void;
}) {
  const t = (s: string) => local(s, es),
    search = useMemo(() => library(es), [es]),
    reader = useReader(es);
  const [q, Q] = useState(""),
    [query, ask] = useState(""),
    [index, I] = useState(0),
    [guess, G] = useState(-1),
    [ready, ok] = useState(false),
    [extra, set] = useState(""),
    [busy, B] = useState(false);
  const results = useMemo(() => search(query), [query, search]),
    s = results[index],
    trial = book.records[next.id]?.trials.at(-1);
  useEffect(() => {
    let active = true;
    device()
      ?.availability?.(options(es))
      .then((v) => {
        if (active) ok(v === "available");
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [es]);
  function find(text: string) {
    ask(text);
    Q(text);
    I(0);
    G(-1);
    set("");
  }
  async function expand() {
    if (!s || busy || !ready) return;
    B(true);
    try {
      const session = await device()!.create(options(es));
      try {
        const prompt = t(
          "Explain this lesson for a child in two short English sentences using only these facts. End with a question. Do not request personal details.~Explica esta lección a un niño en dos frases cortas en español usando solo estos datos. Termina con una pregunta. No pidas información personal.",
        );
        set(
          (await session.prompt(prompt + "\n" + s.title + "\n" + s.body)).slice(
            0,
            600,
          ),
        );
      } finally {
        session.destroy();
      }
    } catch {
      set(
        t(
          "Use the lesson explanation above.~Usa la explicación de la lección.",
        ),
      );
    } finally {
      B(false);
    }
  }
  return (
    <section className="city-tutor">
      <Panorama kind="library" />
      <h2>{t("Ask Nico~Pregúntale a Nico")}</h2>
      <p>
        {t(
          "Ask about a lesson or experiment. Your question stays on this device.~Pregunta sobre una lección o experimento. Tu pregunta se queda en este dispositivo.",
        )}
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!busy) find(q.trim());
        }}
      >
        <input
          type="search"
          aria-label={t("Question~Pregunta")}
          placeholder={t(
            "Why do bridges bend?~¿Por qué se doblan los puentes?",
          )}
          value={q}
          maxLength={160}
          onChange={(e) => Q(e.target.value)}
        />
        <button disabled={busy || !q.trim()} className="xp-primary">
          {t("Find an explanation~Buscar explicación")}
        </button>
      </form>
      {[
        "Bridges~Puentes",
        "Black hole~Agujero negro",
        "Fractions~Fracciones",
        "Clouds~Nubes",
        "Electricity~Electricidad",
        "18 ÷ 6",
      ].map((x) => (
        <button disabled={busy} key={x} onClick={() => find(t(x))}>
          {t(x)}
        </button>
      ))}
      {query && !s && (
        <p role="status">
          {t(
            "I couldn’t find that topic. Try a subject above.~No encontré ese tema. Prueba uno de los temas de arriba.",
          )}
        </p>
      )}
      {s && (
        <article className="xp-hint">
          <small>{t("Closest lesson~Lección más cercana")}</small>
          <h3>{s.title}</h3>
          <p>{s.body}</p>
          <Listen es={es} reader={reader} lines={[s.title, s.body, s.clue]} />
          {ready && (
            <button disabled={busy} onClick={expand}>
              {busy
                ? "…"
                : t(
                    "Explain another way · device AI~Otra explicación · IA local",
                  )}
            </button>
          )}
          {extra && (
            <p>
              {t(
                "Device AI · check against the lesson~IA local · verifica con la lección",
              )}{" "}
              — {extra}
            </p>
          )}
          <details>
            <summary>{t("Try it yourself~Haz la prueba")}</summary>
            <p>{s.clue}</p>
          </details>
          <h3>{s.question}</h3>
          {s.answers.map((_, i) => {
            const j = (i + s.title.length + 1) % s.answers.length;
            return (
              <button key={j} aria-pressed={guess === j} onClick={() => G(j)}>
                {s.answers[j]}
              </button>
            );
          })}
          {guess >= 0 && (
            <p role="status">
              {guess === 0
                ? "✓ " + s.why
                : t(
                    "Try again. Look for this clue.~Inténtalo otra vez. Busca esta pista.",
                  ) +
                  " " +
                  s.clue}
            </p>
          )}
          <div>
            <button
              className="xp-primary"
              onClick={() => (s.id ? open(s.id) : visit(s.lab, s.lesson))}
            >
              {t("Open activity →~Abrir actividad →")}
            </button>
          </div>
          {results.length > 1 && (
            <small>{t("Related lessons~Lecciones relacionadas")}</small>
          )}
          {results.map(
            (r, i) =>
              i !== index && (
                <button
                  key={i}
                  disabled={busy}
                  onClick={() => {
                    I(i);
                    G(-1);
                    set("");
                  }}
                >
                  {r.title}
                </button>
              ),
          )}
        </article>
      )}
      <h3>
        {t("Your next experiment~Tu próximo experimento")} · {t(next.title)}
      </h3>
      <p>{nudge(next, trial?.a ?? next.a[3], trial?.b ?? next.b[3], es)}</p>
      <button onClick={() => open(next.id)}>{t(next.title)} →</button>
    </section>
  );
}
