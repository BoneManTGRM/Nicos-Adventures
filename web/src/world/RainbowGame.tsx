import { useEffect, useRef, useState } from "react";
import { levels, games, mazes, move, nextStep, paints } from "./rainbows";
import { Pony } from "./RainbowPony";
const seqs = [
  [0, 1, 2],
  [2, 1, 3, 0],
  [0, 2, 4, 3, 1],
  [3, 1, 0, 2, 4, 2],
];
const notes = ["Do", "Re", "Mi", "Fa", "Sol"];
export function RainbowGame({
  id,
  es,
  breed,
  item,
  wings,
  colors,
  win,
}: {
  id: number;
  es: boolean;
  breed: number;
  item: number;
  wings: boolean;
  colors: number;
  win: () => void;
}) {
  const k = levels[id],
    t = (v: string) => v.split("~")[+es],
    variant = levels.slice(0, id).filter((v) => v === k).length;
  const [p, set] = useState<number[]>([]),
    [pos, go] = useState(0),
    [msg, say] = useState(""),
    [lit, light] = useState(-1);
  const audio = useRef<AudioContext | null>(null),
    timers = useRef<number[]>([]);
  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout);
      void audio.current?.close().catch(() => {});
    },
    [],
  );
  useEffect(() => say(""), [es]);
  const hint = (v: string) => say(t(v));
  const reset = () => {
    set([]);
    go(0);
    say("");
    light(-1);
    timers.current.forEach(clearTimeout);
  };
  const board = mazes[variant + (k === 9 ? 2 : 0)];
  const sum = p.reduce((a, b) => a + b, 0);
  const word = t(variant ? "GOLD~ORO" : "STAR~LUNA"),
    letters = [...word].reverse();
  const n = variant ? 8 : 4,
    amount = variant ? 3 : 2;
  const song = seqs[variant];
  function note(i: number) {
    light(i);
    try {
      const ctx = audio.current ?? (audio.current = new AudioContext());
      if (ctx.state === "suspended") void ctx.resume().catch(() => {});
      const o = ctx.createOscillator(),
        gain = ctx.createGain();
      o.frequency.value = [523, 587, 659, 698, 784][i];
      gain.gain.value = 0.1;
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
      o.connect(gain).connect(ctx.destination);
      o.start();
      o.stop(ctx.currentTime + 0.65);
    } catch {
      /* The keys also light up. */
    }
    timers.current.push(window.setTimeout(() => light(-1), 380));
  }
  const play = () => {
    reset();
    go(1);
    note(song[0]);
    song
      .slice(1)
      .forEach((v, i) =>
        timers.current.push(window.setTimeout(() => note(v), 650 * (i + 1))),
      );
    timers.current.push(window.setTimeout(() => go(0), 650 * song.length));
  };
  const path = [0, 1, 0, 1, 1, 0, 0, 1, 0, 1].map((x, i) =>
    variant ? (x + i) % 2 : x,
  );
  const blockGoal = variant ? 13 : 8;
  const dragon = variant
    ? ([
        [
          "Two friends want the last apple.~Dos amigos quieren la última manzana.",
          "Take it.~Llévatela.",
          "Offer to split it.~Propón compartirla.",
          1,
        ],
        [
          "A friend wants quiet.~Un amigo quiere silencio.",
          "Give them space.~Dale espacio.",
          "Sing louder.~Canta más fuerte.",
          0,
        ],
        [
          "Lua drops the blocks.~Lua tira los bloques.",
          "Laugh at her.~Búrlate.",
          "Help her rebuild.~Ayúdale a reconstruir.",
          1,
        ],
      ] as const)
    : ([
        [
          "The dragon is hiding. What first?~La dragona se esconde. ¿Qué haces primero?",
          "Wait quietly nearby.~Espera cerca en silencio.",
          "Pull her out.~Jálala.",
          0,
        ],
        [
          "She looks upset.~Se ve triste.",
          "Tell her to stop crying.~Dile que no llore.",
          "Ask what happened.~Pregúntale qué pasó.",
          1,
        ],
        [
          "She lost her favorite stone.~Perdió su piedra favorita.",
          "Offer to search together.~Ofrece buscarla juntas.",
          "Change the subject.~Cambia de tema.",
          0,
        ],
      ] as const);
  const recipe = variant ? [1, 2] : [0, 2];
  const fashion = variant ? [4, 5, 6] : [0, 1, 2];
  const tones = ["Red~Rojo", "Yellow~Amarillo", "Blue~Azul"];
  return (
    <div className="rr-game">
      <h3>{t(games[k])}</h3>
      {k === 0 && (
        <>
          <p>
            {t(
              "Race to the flag. Follow the arrows to steer. Try for ten in a row!~Llega a la bandera. Sigue las flechas. ¡Intenta diez seguidas!",
            )}
          </p>
          <div className="rr-race">
            <div
              style={{
                left: p.length * 7 + "%",
                bottom: p.at(-1) ? "30%" : "2%",
              }}
            >
              <Pony run breed={breed} item={item} wings={wings} />
            </div>
          </div>
          <h3>
            {path
              .slice(p.length, p.length + 4)
              .map((i) => (i ? "↑" : "↓"))
              .join("  ")}{" "}
            · {p.length}/10
          </h3>
          {[1, 0].map((i) => (
            <button
              key={i}
              onClick={() => {
                if (i !== path[p.length])
                  return hint(
                    "Follow the first arrow.~Sigue la primera flecha.",
                  );
                say("");
                if (p.length === 9) win();
                else set([...p, i]);
              }}
            >
              {i ? "↑" : "↓"}
            </button>
          ))}
        </>
      )}
      {(k === 1 || k === 9) && (
        <>
          <p>
            {k === 9
              ? t(
                  "Find the chest at the southeast corner. North is up.~Encuentra el cofre al sureste. El norte está arriba.",
                )
              : t(
                  "Collect the crystal before entering the gate.~Junta el cristal antes de cruzar el portal.",
                )}
          </p>
          <div className="rr-board">
            {Array.from({ length: 25 }, (_, i) => (
              <span
                key={i}
                className={
                  board[Math.floor(i / 5)][i % 5] === "#" ? "rr-rock" : ""
                }
              >
                {i === pos
                  ? "🦄"
                  : i === 24
                    ? k === 1
                      ? "🚪"
                      : "🎁"
                    : i === 12 && !p.length && k === 1
                      ? "💎"
                      : ""}
              </span>
            ))}
          </div>
          {[-5, -1, 1, 5].map((v, i) => (
            <button
              key={v}
              onClick={() => {
                let next = move(board, pos, v);
                if (next === pos)
                  return hint(
                    "Rock ahead. Try another path.~Hay una roca. Prueba otra ruta.",
                  );
                go(next);
                say("");
                if (next === 12) set([1]);
                if (next === 24) {
                  if (k === 9 || p.length) win();
                  else
                    hint("Find the crystal first.~Busca el cristal primero.");
                }
              }}
            >
              {["↑ N", "← " + (es ? "O" : "W"), "→ E", "↓ S"][i]}
            </button>
          ))}
        </>
      )}
      {k === 2 && (
        <>
          <p>
            {t(
              variant
                ? "Spell the metal that shines in the crown.~Forma el nombre del metal dorado de la corona."
                : "Spell the name of the shining shape.~Forma el nombre del astro que cambia de fase.",
            )}
          </p>
          <h3>
            {variant ? "👑" : es ? "🌙" : "⭐"}{" "}
            {word.slice(0, p.length) + "＿".repeat(word.length - p.length)}
          </h3>
          {letters.map((v, i) => (
            <button
              key={i}
              disabled={p.includes(i)}
              onClick={() => {
                if (word[p.length] !== v)
                  return say(t("Look for ~Busca ") + word[p.length]);
                say("");
                if (p.length === word.length - 1) win();
                else set([...p, i]);
              }}
            >
              {v}
            </button>
          ))}
        </>
      )}
      {k === 3 && (
        <>
          <p>
            {t(
              "Glaze exactly this fraction of the tart.~Cubre esta fracción de la tarta.",
            )}{" "}
            {amount}/{n}
          </p>
          <div
            className="rr-pie"
            style={{
              background:
                "repeating-conic-gradient(transparent 0deg " +
                (360 / n - 2) +
                "deg,#854524 " +
                (360 / n - 2) +
                "deg " +
                360 / n +
                "deg),conic-gradient(#ff67aa " +
                (100 * p.length) / n +
                "%,#ffda88 0)",
            }}
          />
          <button disabled={!p.length} onClick={() => set(p.slice(1))}>
            − 1/{n}
          </button>{" "}
          {p.length}/{n}{" "}
          <button disabled={p.length === n} onClick={() => set([...p, 1])}>
            + 1/{n}
          </button>
          <button
            onClick={() =>
              p.length === amount
                ? win()
                : hint(
                    p.length > amount
                      ? "Remove a slice.~Quita una rebanada."
                      : "Cover another slice.~Cubre otra rebanada.",
                  )
            }
          >
            {t("Serve~Servir")}
          </button>
        </>
      )}
      {k === 4 && (
        <>
          <p>
            {t(
              variant
                ? "Mix two paint colors to make green.~Mezcla dos pinturas para crear verde."
                : "Mix two paint colors to make purple.~Mezcla dos pinturas para crear morado.",
            )}
          </p>
          <div
            className="rr-flask"
            style={{
              background:
                p.length === 2
                  ? p[0] === p[1]
                    ? paints[p[0] * 2]
                    : ["", "#f90", "#a55be3", "#22c177"][sum]
                  : p.length
                    ? paints[p[0] * 2]
                    : "transparent",
            }}
          >
            ✦
          </div>
          {tones.map((v, i) => (
            <button
              key={i}
              disabled={p.length === 2}
              onClick={() => set([...p, i])}
            >
              {t(v)}
            </button>
          ))}
          <button
            disabled={p.length !== 2}
            onClick={() =>
              recipe.every((i) => p.includes(i))
                ? win()
                : hint(
                    "Reset and try a different pair.~Reinicia e intenta otra pareja.",
                  )
            }
          >
            {t("Bottle it~Embotellar")}
          </button>
        </>
      )}
      {k === 5 && (
        <>
          <p>
            {t(
              "Build a tower exactly this tall with up to four blocks.~Construye una torre de esta altura con hasta cuatro bloques.",
            )}{" "}
            {sum}/{blockGoal}
          </p>
          <div className="rr-blocks">
            {p.map((v, i) => (
              <b key={i} style={{ height: v * 12, background: paints[v] }}>
                {v}
              </b>
            ))}
          </div>
          {[2, 3, 5].map((v) => (
            <button
              key={v}
              disabled={p.length >= 4 || sum + v > blockGoal}
              onClick={() => {
                set([...p, v]);
                if (sum + v === blockGoal) win();
              }}
            >
              +{v}
            </button>
          ))}
          <button disabled={!p.length} onClick={() => set(p.slice(0, -1))}>
            ↶
          </button>
        </>
      )}
      {k === 6 && (
        <>
          <p>
            {t(
              "Listen, watch the keys, then play the same tune.~Escucha, mira las teclas y repite la melodía.",
            )}
          </p>
          <button onClick={play}>♫ {t("Listen~Escuchar")}</button>
          <p>
            {p.map((i) => notes[i]).join(" · ")} {p.length}/{song.length}
          </p>
          {notes.map((v, i) => (
            <button
              key={v}
              className="rr-note"
              style={{
                background: paints[i],
                outline: lit === i ? "4px solid white" : "",
              }}
              disabled={pos === 1}
              onClick={() => {
                note(i);
                if (i !== song[p.length])
                  return say(
                    t("Next note ~Siguiente nota ") + notes[song[p.length]],
                  );
                say("");
                if (p.length === song.length - 1) win();
                else set([...p, i]);
              }}
            >
              {v}
            </button>
          ))}
        </>
      )}
      {k === 7 && (
        <>
          <h3>🐲 {t(dragon[pos][0])}</h3>
          {[0, 1].map((i) => (
            <button
              key={i}
              onClick={() => {
                if (i !== dragon[pos][3])
                  return hint(
                    "What would help your friend feel heard?~¿Qué ayudaría a tu amiga a sentirse escuchada?",
                  );
                say("");
                if (pos === 2) win();
                else go(pos + 1);
              }}
            >
              {t(i === 0 ? dragon[pos][1] : dragon[pos][2])}
            </button>
          ))}
        </>
      )}
      {k === 8 && (
        <>
          <p>
            {t(
              variant
                ? "Design a cool palette. Pick blue, indigo and violet in order.~Diseña una paleta fría. Elige azul, índigo y violeta en orden."
                : "Design a warm palette. Pick red, orange and yellow in order.~Diseña una paleta cálida. Elige rojo, naranja y amarillo en orden.",
            )}
          </p>
          <div className="rr-ribbon">
            {p.map((i) => (
              <span key={i} style={{ background: paints[i] }}>
                ✦
              </span>
            ))}
          </div>
          {[3, 0, 5, 2, 6, 1, 4].map((i) => (
            <button
              key={i}
              style={{ background: paints[i] }}
              disabled={p.includes(i)}
              onClick={() => {
                if (i !== fashion[p.length])
                  return hint(
                    "Try a neighboring color.~Prueba un color vecino.",
                  );
                say("");
                set([...p, i]);
              }}
            >
              {t(
                [
                  "Red~Rojo",
                  "Orange~Naranja",
                  "Yellow~Amarillo",
                  "Green~Verde",
                  "Blue~Azul",
                  "Indigo~Índigo",
                  "Violet~Violeta",
                ][i],
              )}
            </button>
          ))}
          <button disabled={p.length !== 3} onClick={win}>
            {t("Finish ribbon~Terminar listón")}
          </button>
        </>
      )}
      {colors >= 1 && (k === 1 || k === 9) && (
        <button
          onClick={() => {
            const step = nextStep(board, pos, k === 1 && !p.length ? 12 : 24);
            say("✦ " + ["↑", "←", "→", "↓"][[-5, -1, 1, 5].indexOf(step)]);
          }}
        >
          ✦ {t("Guiding star~Estrella guía")}
        </button>
      )}
      {colors >= 4 && k === 6 && (
        <button onClick={() => note(song[p.length])}>
          ✧ {t("Echo next note~Eco de la siguiente nota")}
        </button>
      )}
      {wings && (k === 1 || k === 9) && (
        <button
          onClick={() => {
            if (k === 1 && !p.length) {
              go(12);
              set([1]);
              say("");
            } else win();
          }}
        >
          🪽 {t("Fly over rocks~Volar sobre las rocas")}
        </button>
      )}
      <p role="status">{msg}</p>
      <button onClick={reset}>↻ {t("Reset~Reiniciar")}</button>
    </div>
  );
}
