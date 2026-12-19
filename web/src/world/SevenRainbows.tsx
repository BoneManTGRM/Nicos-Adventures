import { useState, useRef, useEffect } from "react";
import {
  places,
  progress,
  restore,
  levels,
  games,
  paints,
  dayId,
} from "./rainbows";
import { RainbowGame } from "./RainbowGame";
import { Pony, charms } from "./RainbowPony";
import "./seven.css";
const breeds =
  "Prism~Prisma|Cherry~Cereza|Ember~Brasa|Autumn~Otoño|Ruby~Rubí|Sunny~Sol|Honey~Miel|Dune~Duna|Lime~Lima|Jade~Jade|Mint~Menta|Foam~Espuma|Pearl~Perla|Sapphire~Zafiro|Midnight~Medianoche|Cloud~Nube|Thunder~Trueno|Frost~Escarcha|Butterfly~Mariposa|Indigo~Índigo|Galaxy~Galaxia|Lavender~Lavanda|Orchid~Orquídea|Candy~Dulce|Rose~Rosa|Obsidian~Obsidiana|Dawn~Alba|Crescent~Luna|Crystal~Cristal|Aurora~Aurora".split(
    "|",
  );
const pets =
  "Bunny~Conejo|Red panda~Panda rojo|Fawn~Cervatillo|Hummingbird~Colibrí|Ladybug~Catarina|Kitten~Gatito|Hamster~Hámster|Hedgehog~Erizo|Corgi~Corgi|Chipmunk~Ardilla|Chick~Pollito|Lion~León|Owl~Búho|Butterfly~Mariposa|Duckling~Patito|Dragon~Dragón|Frog~Rana|Crocodile~Cocodrilo|Chameleon~Camaleón|Parrot~Loro|Dolphin~Delfín|Otter~Nutria|Turtle~Tortuga|Orca~Orca|Axolotl~Ajolote|Griffin~Grifo|Arctic fox~Zorro ártico|Snow leopard~Leopardo de las nieves|Penguin~Pingüino|Polar bear~Oso polar|Pegasus~Pegaso|Phoenix~Fénix|Lamb~Cordero|Panda~Panda|Koala~Koala|Lynx~Lince|Puffin~Frailecillo|Mouse~Ratón|Raccoon~Mapache|Seal~Foca|Alpaca~Alpaca|Bee~Abeja|Fox~Zorro|Bluebird~Azulejo|Octopus~Pulpo|Tiger~Tigre|Snail~Caracol|Bat~Murciélago|Elephant~Elefante|Pink dragon~Dragón rosa".split(
    "|",
  );
const styles = [
  "Foal~Potrilla",
  "Young unicorn~Unicornio joven",
  "Royal unicorn~Unicornio real",
  "Legendary wings~Alas legendarias",
];
const decorations = [
  ["🏰", "🏯", "🕌", "🏡", "🏛️", "🛕"],
  ["🌲", "🌸", "🌴", "🌳", "🌵", "🍄"],
  ["🌻", "🌷", "🌹", "🪻", "🪷", "🌼"],
  ["🌙", "🌈", "☀️", "🪐", "🌠", "☁️"],
  ["⛲", "🦋", "🗿", "🪷", "🦢", "🎠"],
];
const tabs = [
  "Kingdoms~Reinos",
  "Unicorn~Unicornio",
  "Friends~Amigos",
  "Castle~Castillo",
];
function tile(i: number, kind: "pet" | "breed" | "story") {
  const cols = kind === "story" ? 2 : 5,
    rows = kind === "story" ? 4 : kind === "pet" ? 5 : 3;
  return (
    <span
      aria-hidden="true"
      className={"rr-tile rr-" + kind + (i >= cols * rows ? "2" : "")}
      style={{
        backgroundPosition:
          ((i % cols) * 100) / (cols - 1) +
          "% " +
          ((Math.floor(i / cols) % rows) * 100) / (rows - 1) +
          "%",
      }}
    />
  );
}
export function SevenRainbows({
  profile,
  es,
  name,
}: {
  profile: string;
  es: boolean;
  name: string;
}) {
  const t = (text: string) => text.split("~")[+es];
  const key = "becca-seven-v1/" + profile;
  const [book, update] = useState(() => {
    try {
      return restore(localStorage.getItem(key));
    } catch {
      return restore(null);
    }
  });
  const [page, show] = useState(0),
    [area, choose] = useState(-1),
    [quest, play] = useState(-1),
    [won, celebrate] = useState(false),
    [error, fail] = useState(false);
  const [reaction, feel] = useState(0),
    [weather, sky] = useState(0),
    [now, clock] = useState(() => new Date());
  const node = useRef<HTMLElement>(null);
  useEffect(() => {
    const id = setInterval(() => clock(new Date()), 60000);
    return () => clearInterval(id);
  }, []);
  const day = dayId(now),
    daily = day % levels.length;
  const p = progress(book.done);
  const next = p.complete.indexOf(false);
  const night =
    weather === 0 ? now.getHours() >= 19 || now.getHours() < 6 : weather === 2;
  function save(patch: Partial<typeof book>) {
    const value = { ...book, ...patch };
    update(value);
    try {
      localStorage.setItem(key, JSON.stringify(value));
      fail(false);
    } catch {
      fail(true);
    }
  }
  function focus() {
    requestAnimationFrame(() => {
      node.current?.focus({ preventScroll: true });
      node.current?.scrollIntoView({ block: "start" });
    });
  }
  function enter(i: number, q = -1) {
    choose(i);
    play(q);
    celebrate(false);
    show(0);
    focus();
  }
  function win() {
    save({
      done: [...new Set([...book.done, quest])],
      daily: quest === daily ? day : book.daily,
    });
    celebrate(true);
    focus();
  }
  const rider = (
    <Pony
      breed={book.breed}
      item={book.item}
      run={reaction === 1}
      wings={p.stage === 3}
    />
  );
  const companion = (
    <div
      className={"rr-paddock rr-weather" + weather + (night ? " rr-night" : "")}
    >
      <button
        className="rr-pat"
        data-stage={p.stage}
        data-magic={reaction === 3}
        onClick={() => feel((reaction + 1) % 4)}
        aria-label={t("Play with your unicorn~Juega con tu unicornio")}
      >
        {rider}
      </button>
      {p.pets > 0 && tile(book.pet, "pet")}
      <span aria-live="polite">
        {
          [name, t("Let’s race!~¡A correr!"), "♥ ♥ ♥", t("Magic!~¡Magia!")][
            reaction
          ]
        }
      </span>
    </div>
  );
  return (
    <section id="rainbows" ref={node} tabIndex={-1} className="rr">
      <div className="rr-title">
        <h2>{t("The Seven Lost Rainbows~Los siete arcoíris perdidos")}</h2>
        <b>{p.colors}/7</b>
      </div>
      <div className="rr-progress">
        {places.map((r, i) => (
          <i
            key={i}
            style={{ background: p.complete[i] ? paints[i] : undefined }}
          />
        ))}
      </div>
      <div className="rr-nav">
        {tabs.map((v, i) => (
          <button
            key={i}
            aria-pressed={page === i}
            onClick={() => {
              enter(-1);
              show(i);
            }}
          >
            {t(v)}
          </button>
        ))}
      </div>
      {error && (
        <p role="alert">
          {t(
            "Device storage unavailable. Keep this tab open.~No se pudo guardar. Mantén abierta la pestaña.",
          )}
        </p>
      )}
      {page === 0 && area < 0 && (
        <>
          {p.colors === 7 && (
            <>
              {tile(7, "story")}
              <h3>
                {t(
                  "The sky shines again. Your unicorn has wings!~El cielo vuelve a brillar. ¡Tu unicornio tiene alas!",
                )}
              </h3>
            </>
          )}
          <div className="rr-map">
            {places.map(([title, , x, y], i) => (
              <button
                className="rr-pin"
                key={i}
                aria-label={t(title)}
                style={{ left: x + "%", top: y + "%", background: paints[i] }}
                onClick={() => enter(i)}
              >
                {p.complete[i] ? "✓" : i + 1}
              </button>
            ))}
          </div>
          <div className="rr-actions">
            <button
              className="rr-gold"
              onClick={() => enter(Math.max(0, next))}
            >
              {next < 0 ? t("Play again~Volver a jugar") : t(places[next][0])} →
            </button>
            <button onClick={() => enter(Math.floor(daily / 3), daily)}>
              {book.daily === day ? "✓ " : ""}
              {t("Daily quest~Reto diario")}
            </button>
          </div>
          <p>
            {t(
              "Tap an island. Complete three quests to bring back its color.~Toca una isla. Completa tres retos para devolverle su color.",
            )}
          </p>
        </>
      )}
      {page === 0 && area >= 0 && (
        <>
          <button onClick={() => enter(quest >= 0 ? area : -1)}>
            ← {quest >= 0 ? t(places[area][0]) : t("Map~Mapa")}
          </button>
          {quest < 0 ? (
            <>
              {tile(area, "story")}
              <h3>{t(places[area][0])}</h3>
              <p>{t(places[area][1])}</p>
              {[0, 1, 2].map((i) => {
                const id = area * 3 + i;
                return (
                  <button
                    className="rr-challenge"
                    key={id}
                    onClick={() => enter(area, id)}
                  >
                    {book.done.includes(id) ? "✓" : i + 1} ·{" "}
                    {t(games[levels[id]])} →
                  </button>
                );
              })}
            </>
          ) : won ? (
            <div role="status">
              {tile(p.colors === 7 ? 7 : area, "story")}
              <h3>
                {p.complete[area]
                  ? t("Color restored!~¡Color recuperado!")
                  : t("Quest complete!~¡Reto cumplido!")}
              </h3>
              <p>
                {p.breeds}/30 {t("unicorns~unicornios")} · {p.pets}/50{" "}
                {t("friends~amigos")} · {p.items}/100 {t("charms~amuletos")}
              </p>
              {p.pets > 0 && (
                <button onClick={() => show(2)}>
                  {tile(p.pets - 1, "pet")}
                  {t(pets[p.pets - 1])}
                </button>
              )}
              <button
                className="rr-gold"
                onClick={() => enter(p.complete[area] ? next : area)}
              >
                {t("Continue~Continuar")} →
              </button>
            </div>
          ) : (
            <RainbowGame
              id={quest}
              es={es}
              breed={book.breed}
              item={book.item}
              wings={p.stage === 3}
              key={quest + (levels[quest] === 2 ? String(es) : "")}
              colors={p.colors}
              win={win}
            />
          )}
        </>
      )}
      {page === 1 && (
        <>
          <h3>
            {t(styles[p.stage])} · {t(breeds[book.breed])}
          </h3>
          {companion}
          <div className="rr-actions">
            {[
              "Local time~Hora local",
              "Sun~Sol",
              "Night~Noche",
              "Snow~Nieve",
              "Rain~Lluvia",
            ].map((s, i) => (
              <button
                key={s}
                aria-pressed={weather === i}
                onClick={() => sky(i)}
              >
                {t(s)}
              </button>
            ))}
          </div>
          <p>
            {t(
              "Tap your unicorn to play. Restore 1, 4 and 7 colors to grow.~Toca a tu unicornio para jugar. Recupera 1, 4 y 7 colores para crecer.",
            )}
          </p>
          <h3>{t("Magic powers~Poderes mágicos")}</h3>
          <p>
            {p.colors >= 1 ? "⭐" : "🔒"} 1 ·{" "}
            {t("Guiding star in mazes~Estrella guía en laberintos")}
            <br />
            {p.colors >= 4 ? "🎵" : "🔒"} 4 ·{" "}
            {t("Echo in the meadow~Eco en el prado")}
            <br />
            {p.colors === 7 ? "🪽" : "🔒"} 7 ·{" "}
            {t("Fly over rocks~Volar sobre las rocas")}
          </p>
          <div className="rr-growth">
            {styles.map((s, i) => (
              <div key={s} data-locked={p.stage < i}>
                <span />
                {p.stage >= i ? "✓ " : [0, 1, 4, 7][i] + " · "}
                {t(s)}
              </div>
            ))}
          </div>
          <h3>
            {t("Breeds~Razas")} · {p.breeds}/30
          </h3>
          <div className="rr-grid">
            {breeds.slice(0, p.breeds).map((s, i) => (
              <button
                key={s}
                aria-pressed={book.breed === i}
                onClick={() => save({ breed: i })}
              >
                {tile(i, "breed")}
                {t(s)}
              </button>
            ))}
          </div>
          <h3>
            {t("Pendant collection~Colección de dijes")} · {p.items}/100
          </h3>
          <div className="rr-jewels">
            {Array.from({ length: p.items }, (_, i) => (
              <button
                key={i}
                aria-label={t("Charm~Dije") + " " + (i + 1)}
                aria-pressed={book.item === i}
                onClick={() => save({ item: i })}
                style={{ background: paints[Math.floor(i / 10)] }}
              >
                {charms[i % 10]}
              </button>
            ))}
          </div>
        </>
      )}
      {page === 2 && (
        <>
          <h3>
            {t("Choose your travel buddy~Elige a tu acompañante")} · {p.pets}/50
          </h3>
          {p.pets ? (
            companion
          ) : (
            <button onClick={() => enter(0)}>
              {t(
                "Finish one quest to meet two friends~Completa un reto para conocer a dos amigos",
              )}{" "}
              →
            </button>
          )}
          <div className="rr-grid">
            {pets.slice(0, p.pets).map((s, i) => (
              <button
                key={s}
                aria-pressed={book.pet === i}
                onClick={() => save({ pet: i })}
              >
                {tile(i, "pet")}
                {t(s)}
              </button>
            ))}
          </div>
        </>
      )}
      {page === 3 && (
        <>
          <h3>{t("Decorate your castle~Decora tu castillo")}</h3>
          <div
            style={{
              backgroundPosition:
                (book.home[0] % 2) * 100 +
                "% " +
                Math.floor(book.home[0] / 2) * 50 +
                "%",
            }}
            className={"rr-home" + (night ? " rr-night" : "")}
          >
            {book.home.map((v, i) => (
              <button
                key={i}
                aria-label={t(
                  [
                    "Change castle~Cambiar castillo",
                    "Trees~Árboles",
                    "Flowers~Flores",
                    "Sky~Cielo",
                    "Fountain~Fuente",
                  ][i],
                )}
                onClick={() =>
                  save({
                    home: book.home.map((n, k) => (k === i ? (n + 1) % 6 : n)),
                  })
                }
              >
                {i === 0 ? "" : decorations[i][v]}
              </button>
            ))}
            {rider}
          </div>
          <p>
            {t(
              "Tap the castle, trees, flowers, sky or fountain to change them. Your design saves automatically.~Toca el castillo, los árboles, las flores, el cielo o la fuente para cambiarlos. Tu diseño se guarda automáticamente.",
            )}
          </p>
          <button onClick={() => sky(night ? 1 : 2)}>
            {night ? t("Sunrise~Amanecer") : t("Sunset~Atardecer")}
          </button>
          <h3>{t("Trophy room~Sala de trofeos")}</h3>
          {places.map(([name], i) => (
            <p key={i}>
              {p.complete[i] ? "🏆" : "◇"} {t(name)} ·{" "}
              {book.done.filter((n) => Math.floor(n / 3) === i).length}/3
            </p>
          ))}
        </>
      )}
    </section>
  );
}
