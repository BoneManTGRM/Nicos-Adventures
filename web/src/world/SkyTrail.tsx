import { useEffect, useRef, useState } from "react";
import { gate, length, readScores, stars } from "./skyTrail";
import meadow from "../assets/atlas/bc-meadow.webp";
import sky from "../assets/atlas/bc-sky.webp";
import reef from "../assets/atlas/bc-reef.webp";
import aurora from "../assets/atlas/bc-aurora.webp";
import prance from "../assets/atlas/bc-prance.webp";
import float from "../assets/atlas/bc-float.webp";
import turn from "../assets/atlas/bc-turn.webp";
import rest from "../assets/atlas/bc-rest.webp";
import "./skyTrail.css";
export const jewelPoses = { prance, float, turn, rest };
const scenes = [meadow, sky, reef, aurora];
type Phase = "map" | "ride" | "pause" | "hit" | "miss" | "finish";
function treasure(n: number, es: boolean) {
  return (
    <span
      role="img"
      aria-label={
        (es
          ? ["Corazón", "Estrella", "Concha", "Corona"]
          : ["Heart", "Star", "Shell", "Crown"])[n]
      }
      className="bc-gem"
      style={{
        backgroundPosition:
          (n % 2) * 100 + "% " + Math.floor(n / 2) * 100 + "%",
      }}
    />
  );
}
export function SkyTrail({
  es,
  profile,
  name,
}: {
  es: boolean;
  profile: string;
  name: string;
}) {
  const storage = "becca-flight-v1/" + profile;
  const [scores, setScores] = useState(() => {
    try {
      return readScores(localStorage.getItem(storage));
    } catch {
      return readScores(null);
    }
  });
  const [error, setError] = useState(false);
  const [realm, world] = useState(0),
    [mode, game] = useState(0),
    [phase, set] = useState<Phase>("map");
  const [beat, step] = useState(0),
    [seed, shuffle] = useState(0),
    [misses, count] = useState(0),
    [lane, steer] = useState(1);
  const [gentle, slow] = useState(
    () =>
      typeof window !== "undefined" &&
      !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches,
  );
  const [sound, music] = useState(false);
  const audio = useRef<AudioContext | null>(null),
    root = useRef<HTMLElement>(null);
  const index = realm * 3 + mode;
  const names = es
    ? [
        "Prado arcoíris",
        "Palacio del cielo",
        "Arrecife de cristal",
        "Aurora lunar",
      ]
    : ["Rainbow Meadow", "Sky Palace", "Crystal Reef", "Moonlit Aurora"];
  const modes = es
    ? ["Vuelo mágico", "Patrones", "Matemáticas"]
    : ["Magic flight", "Patterns", "Math"];
  const g = gate(realm, mode, beat, seed);
  const active = phase !== "map" && phase !== "finish";
  function chime(note: number) {
    try {
      const ctx = audio.current ?? (audio.current = new AudioContext());
      if (ctx.state === "suspended") void ctx.resume().catch(() => {});
      const tone = ctx.createOscillator(),
        gain = ctx.createGain();
      tone.frequency.value =
        523.25 * Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16][note % 8] / 12);
      gain.gain.value = 0.08;
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.6);
      tone.connect(gain).connect(ctx.destination);
      tone.start();
      tone.stop(ctx.currentTime + 0.65);
    } catch {
      music(false);
    }
  }
  useEffect(
    () => () => {
      void audio.current?.close().catch(() => {});
    },
    [],
  );
  function start() {
    showCard(null);
    step(0);
    count(0);
    steer(1);
    shuffle((n) => n + 1);
    set("ride");
    requestAnimationFrame(() =>
      root.current?.scrollIntoView({ block: "center" }),
    );
    root.current?.focus({ preventScroll: true });
    if (sound) chime(0);
  }
  function resolve(i: number) {
    if (phase !== "ride") return;
    steer(i);
    if (i !== g.lane) {
      count((n) => n + 1);
      set("miss");
      return;
    }
    if (sound) chime(beat);
    if (beat === length - 1) {
      const next = [...scores];
      next[index] = Math.max(next[index], stars(misses));
      setScores(next);
      try {
        localStorage.setItem(storage, JSON.stringify(next));
        setError(false);
      } catch {
        setError(true);
      }
      set("finish");
    } else set("hit");
  }
  // Only flight moves against a clock. Suppress the clock for a relaxed ride.
  const auto = mode === 0 && !gentle;
  const duration = 3200 - realm * 350;
  const latest = useRef(() => {});
  latest.current = () => resolve(lane);
  useEffect(() => {
    if (phase === "ride" && auto) {
      const id = window.setTimeout(() => latest.current(), duration);
      return () => clearTimeout(id);
    }
    if (phase === "hit") {
      const id = window.setTimeout(() => {
        step((n) => n + 1);
        set(document.hidden ? "pause" : "ride");
      }, 600);
      return () => clearTimeout(id);
    }
  }, [phase, auto, duration, beat]);
  useEffect(() => {
    function hide() {
      if (document.hidden) set((p) => (p === "ride" ? "pause" : p));
    }
    document.addEventListener("visibilitychange", hide);
    return () => document.removeEventListener("visibilitychange", hide);
  }, []);
  function choose(i: number) {
    if (auto) steer(i);
    else resolve(i);
  }
  const best = scores.reduce((a, b) => a + b, 0);
  const friends = es
    ? [
        "Nube, la conejita",
        "Sol, el grifo",
        "Perla, la tortuga",
        "Luna, la zorrita",
      ]
    : [
        "Cloud the bunny",
        "Sunny the griffin",
        "Pearl the turtle",
        "Luna the fox",
      ];
  const earned = friends.map((_, i) =>
    scores.slice(3 * i, 3 * i + 3).some(Boolean),
  );
  const [card, showCard] = useState<number | null>(null);
  function picture(i: number) {
    return (
      <span
        role="img"
        aria-label={friends[i]}
        className="bc-picture"
        style={{
          backgroundPosition:
            (i % 2) * 100 + "% " + Math.floor(i / 2) * 100 + "%",
        }}
      />
    );
  }
  const message =
    mode === 0
      ? es
        ? "Toca la fila del tesoro"
        : "Tap the treasure’s lane"
      : mode === 1
        ? es
          ? "¿Qué sigue?"
          : "What comes next?"
        : g.prompt + " = ?";
  return (
    <section
      id="sky-trail"
      tabIndex={-1}
      ref={root}
      className="bc-flight"
      aria-label={es ? "Sendero mágico" : "Magic trail"}
      onKeyDown={(e) => {
        if (phase !== "ride") return;
        if (["1", "2", "3"].includes(e.key)) choose(Number(e.key) - 1);
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault();
          steer(
            Math.min(2, Math.max(0, lane + (e.key === "ArrowDown" ? 1 : -1))),
          );
        }
        if (e.key === "Enter" && e.target === root.current && !auto)
          choose(lane);
      }}
    >
      <div className="bc-top">
        <div>
          <small>
            {es ? "AVENTURAS DE" : "ADVENTURES OF"} {name.toUpperCase()}
          </small>
          <h2>{names[realm]}</h2>
        </div>
        <button
          aria-pressed={sound}
          onClick={() => {
            if (!sound) chime(3);
            music(!sound);
          }}
        >
          ♫ {sound ? (es ? "Sí" : "On") : es ? "No" : "Off"}
        </button>
      </div>
      {phase === "map" && (
        <>
          <div className="bc-worlds">
            {names.map((n, i) => (
              <button
                key={i}
                aria-pressed={realm === i}
                onClick={() => world(i)}
              >
                <img alt="" src={scenes[i]} />
                {n}
                <small>
                  ★ {scores.slice(i * 3, i * 3 + 3).reduce((a, b) => a + b, 0)}
                  /9
                </small>
              </button>
            ))}
          </div>
          <div className="bc-modes">
            {modes.map((m, i) => (
              <button key={m} aria-pressed={mode === i} onClick={() => game(i)}>
                {m}
                <small>{"★".repeat(scores[realm * 3 + i])}</small>
              </button>
            ))}
          </div>
        </>
      )}
      {active && (
        <div className="bc-prompt">
          <strong>{message}</strong>
          {mode === 1 && (
            <div>
              {g.prompt.split("").map((n, i) => (
                <span key={i}>{treasure(Number(n), es)}</span>
              ))}{" "}
              ?
            </div>
          )}
          <small>
            {beat} / {length}
          </small>
        </div>
      )}
      <div
        className={"bc-land bc-" + phase}
        style={{ backgroundImage: "url(" + scenes[realm] + ")" }}
      >
        <div className="bc-sparks" aria-hidden="true">
          {Array.from({ length: 14 }, (_, i) => (
            <i
              key={i}
              style={{
                left: ((i * 29) % 100) + "%",
                top: ((i * 47) % 98) + "%",
                animationDelay: -i * 0.37 + "s",
              }}
            >
              ✦
            </i>
          ))}
        </div>
        <div
          className="bc-rider"
          style={{ top: (active ? ((lane + 0.5) * 100) / 3 : 50) + "%" }}
        >
          <img
            alt={name}
            src={active ? float : phase === "finish" ? turn : prance}
          />
        </div>
        {active &&
          [0, 1, 2].map((i) => (
            <button
              key={i}
              type="button"
              disabled={phase !== "ride"}
              className="bc-lane"
              data-selected={lane === i}
              aria-label={
                (es
                  ? ["Arriba", "Centro", "Abajo"]
                  : ["Top", "Middle", "Bottom"])[i] +
                (g.choices[i] < 0
                  ? ""
                  : " · " +
                    (mode === 2
                      ? g.choices[i]
                      : (es
                          ? ["Corazón", "Estrella", "Concha", "Corona"]
                          : ["Heart", "Star", "Shell", "Crown"])[g.choices[i]]))
              }
              onClick={() => choose(i)}
            >
              {g.choices[i] >= 0 && (
                <span
                  className={auto && phase === "ride" ? "bc-moving" : ""}
                  style={{ animationDuration: duration + "ms" }}
                >
                  {mode === 2 ? (
                    <b>{g.choices[i]}</b>
                  ) : (
                    treasure(g.choices[i], es)
                  )}
                </span>
              )}
            </button>
          ))}
        {phase === "pause" && (
          <button className="bc-main bc-resume" onClick={() => set("ride")}>
            {es ? "Continuar" : "Resume"}
          </button>
        )}
        {phase === "hit" && (
          <strong className="bc-burst">✦ {beat + 1} ✦</strong>
        )}
        {phase === "finish" && (
          <strong className="bc-burst">{"★".repeat(stars(misses))}</strong>
        )}
      </div>
      <div className="bc-bottom">
        {phase === "map" && (
          <>
            <p>
              {
                [
                  es
                    ? "Guía a tu unicornio hacia ocho tesoros."
                    : "Steer your unicorn to eight treasures.",
                  es
                    ? "Completa ocho secuencias de joyas."
                    : "Complete eight jewel patterns.",
                  es
                    ? "Vuela hacia la respuesta correcta."
                    : "Fly to the correct answer.",
                ][mode]
              }
            </p>
            {mode === 0 && (
              <label>
                <input
                  type="checkbox"
                  checked={gentle}
                  onChange={(e) => slow(e.target.checked)}
                />
                {es ? "Sin reloj" : "Untimed"}
              </label>
            )}
            <button className="bc-main" onClick={start}>
              {es ? "¡A volar!" : "Take flight"} →
            </button>
            <small>
              ★ {best}/36 · {es ? "Tus mejores vuelos" : "Your best flights"}
            </small>
          </>
        )}
        {active && (
          <>
            <div role="status">
              {phase === "hit"
                ? es
                  ? "¡Brillante!"
                  : "Brilliant!"
                : phase === "miss"
                  ? mode === 2
                    ? g.hint
                    : mode === 1
                      ? (es ? "Se repite cada " : "It repeats every ") + g.hint
                      : es
                        ? "Sigue el brillo."
                        : "Follow the glow."
                  : phase === "pause"
                    ? es
                      ? "En pausa"
                      : "Paused"
                    : auto
                      ? es
                        ? "Cambia de fila antes de que llegue la joya."
                        : "Switch lanes before the jewel reaches you."
                      : es
                        ? "Toca una fila o usa 1, 2, 3."
                        : "Tap a lane or press 1, 2, 3."}
            </div>
            {phase === "miss" && (
              <button className="bc-main" onClick={() => set("ride")}>
                {es ? "Otra vez" : "Try again"}
              </button>
            )}
            {phase === "ride" && (
              <button onClick={() => set("pause")}>
                {es ? "Pausa" : "Pause"}
              </button>
            )}
            <button onClick={() => set("map")}>{es ? "Mapa" : "Map"}</button>
          </>
        )}
        {phase === "finish" && (
          <>
            <h3 role="status">
              {es ? "¡Ocho tesoros!" : "Eight treasures!"} · ★ {best}/36
            </h3>
            <p>
              {misses === 0
                ? es
                  ? "¡Vuelo perfecto!"
                  : "Perfect flight!"
                : es
                  ? "¡Lo lograste! Vuelve a volar para ganar tres estrellas."
                  : "You did it! Fly again for three stars."}
            </p>
            <button onClick={start}>{es ? "Repetir" : "Replay"}</button>
            <button
              className="bc-main"
              onClick={() => {
                world((realm + 1) % 4);
                set("map");
              }}
            >
              {es ? "Otro mundo" : "Next world"} →
            </button>
          </>
        )}
        {phase === "finish" && (
          <div className="bc-prize">
            {picture(realm)}
            <strong>{friends[realm]}</strong>
          </div>
        )}
        {error && (
          <p>
            {es
              ? "No se pudo guardar en este dispositivo."
              : "Couldn’t save on this device."}
          </p>
        )}
      </div>
      {phase === "map" && (
        <div className="bc-album">
          <h3>
            {es ? "Álbum de amigos" : "Friendship album"} ·{" "}
            {earned.filter(Boolean).length}/4
          </h3>
          <p>
            {es
              ? "Completa un vuelo en cada mundo para encontrar a sus amigos."
              : "Finish a ride in each world to meet its friend."}
          </p>
          <div>
            {friends.map((friend, i) => (
              <button
                key={i}
                aria-pressed={card === i}
                onClick={() => {
                  if (earned[i]) showCard(card === i ? null : i);
                  else {
                    showCard(null);
                    world(i);
                    root.current?.scrollIntoView({ block: "start" });
                  }
                }}
              >
                {earned[i] ? picture(i) : treasure(i, es)}
                {earned[i] ? friend : names[i]}
              </button>
            ))}
          </div>
          {card !== null && (
            <figure>
              {picture(card)}
              <figcaption>
                {friends[card]} · {names[card]}
              </figcaption>
            </figure>
          )}
        </div>
      )}
    </section>
  );
}
