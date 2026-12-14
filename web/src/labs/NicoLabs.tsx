import { lazy, Suspense, useLayoutEffect, useRef, useState } from "react";
import { WorldIcon } from "../world/WorldIcon";
import planet from "../assets/atlas/nl-planet.webp";
import creature from "../assets/atlas/nl-creature.webp";
import camera from "../assets/atlas/nl-camera.webp";
import sound from "../assets/atlas/nl-sound.webp";
import gravity from "../assets/atlas/nl-gravity.webp";
import drawbot from "../assets/atlas/nl-drawbot.webp";
import light from "../assets/atlas/nl-light.webp";
import stars from "../assets/atlas/nl-stars.webp";
import "./labs.css";

const workshops = [
  {
    id: "planet", art: planet, Panel: lazy(() => import("./Planet")),
    title: ["Planet Maker", "Crea planetas"],
    hint: ["Move the oceans and add moons.", "Mueve los océanos y agrega lunas."],
    together: ["Pick an island. How high can you raise the sea before it disappears?",
      "Elijan una isla. ¿Cuánto puede subir el mar antes de que desaparezca?"],
  },
  {
    id: "creature", art: creature, Panel: lazy(() => import("./Creature")),
    title: ["Creature Lab", "Crea criaturas"],
    hint: ["Mix ears, wings and feet.", "Combina orejas, alas y patas."],
    together: ["One of you picks the ears and wings. The other picks the feet and gives your creature a voice.",
      "Uno elige las orejas y las alas. El otro elige las patas e inventa la voz de la criatura."],
  },
  {
    id: "drawbot", art: drawbot, Panel: lazy(() => import("./DrawBot")),
    title: ["Draw Bot", "Robot artista"],
    hint: ["Code a neon spiral.", "Programa una espiral de neón."],
    together: ["Pick a design and take turns changing just one block. Can you guess which lines will move?",
      "Elijan un diseño y túrnense para cambiar un solo bloque. ¿Qué líneas se van a mover?"],
  },
  {
    id: "camera", art: camera, Panel: lazy(() => import("./Camera")),
    title: ["Superpower Camera", "Cámara de poderes"],
    hint: ["Hold a dragon or grow wings.", "Sostén un dragón o ponte alas."],
    together: ["Hold out your hand for a photo. Have your partner put a tiny dragon there. What could it breathe besides fire?",
      "Extiende la mano para una foto. Pídele a tu compañero que ponga un dragoncito ahí. ¿Qué podría lanzar además de fuego?"],
  },
  {
    id: "sound", art: sound, Panel: lazy(() => import("./Sound")),
    title: ["Beat Maker", "Crea ritmos"],
    hint: ["Mix drums and piano.", "Mezcla batería y piano."],
    together: ["One of you plays the drums. The other adds a melody. Can you clap along?",
      "Uno toca la batería y el otro agrega una melodía. ¿Pueden seguir el ritmo con las palmas?"],
  },
  {
    id: "gravity", art: gravity, Panel: lazy(() => import("./Gravity")),
    title: ["Gravity Lab", "Gravedad"],
    hint: ["Try a jump on 14 worlds.", "Salta en 14 mundos."],
    together: ["Choose a world each. Where will you jump higher? Watch in slow motion, then try the same jump on Pluto.",
      "Elijan un mundo cada uno. ¿Dónde saltarán más alto? Véanlo en cámara lenta y luego prueben el mismo salto en Plutón."],
  },
  {
    id: "light", art: light, Panel: lazy(() => import("./Light")),
    title: ["Light Mixer", "Mezcla luces"],
    hint: ["Make a bottle glow.", "Haz brillar una botella."],
    together: ["One of you names a color. The other mixes it with light. Swap roles and try white.",
      "Uno dice un color y el otro lo crea con luz. Cambien de turno e intenten hacer blanco."],
  },
  {
    id: "stars", art: stars, Panel: lazy(() => import("./Stars")),
    title: ["Star Painter", "Pinta estrellas"],
    hint: ["Draw a constellation.", "Dibuja una constelación."],
    together: ["Take turns adding stars to the same picture. What do you see in the sky?",
      "Túrnense para agregar estrellas al mismo dibujo. ¿Qué ven en el cielo?"],
  },
] as const;

type Workshop = typeof workshops[number];
function linkedWorkshop() {
  if (typeof window === "undefined") return null;
  const query = new URLSearchParams(window.location.search);
  if (query.get("play") !== "nico-labs") return null;
  return workshops.find(item => item.id === query.get("lab")) ?? null;
}

export default function NicoLabs({ es }: { es: boolean }) {
  const lang = es ? 1 : 0;
  const [active, setActive] = useState<Workshop | null>(linkedWorkshop);
  const heading = useRef<HTMLHeadingElement>(null);
  const lastCard = useRef<string | null>(null);
  function show(next: Workshop | null) {
    const url = new URL(window.location.href);
    url.searchParams.set("play", "nico-labs");
    if (next) url.searchParams.set("lab", next.id);
    else url.searchParams.delete("lab");
    window.history.replaceState(window.history.state, "", url);
    if (active) lastCard.current = "lab-" + active.id;
    setActive(next);
  }
  useLayoutEffect(() => {
    if (active) {
      window.scrollTo(0, 0);
      heading.current?.focus({ preventScroll: true });
    } else if (lastCard.current) {
      const previous = document.getElementById(lastCard.current);
      previous?.focus({ preventScroll: true });
      previous?.scrollIntoView({ block: "center" });
    }
  }, [active]);

  if (!active) return (
    <section className="nl-grid" aria-label={es ? "Talleres" : "Workshops"}>
      {workshops.map(item => (
        <button type="button" key={item.id} id={`lab-${item.id}`} className="nl-door"
          onClick={() => show(item)}>
          <img src={item.art} alt="" width="508" height="310" />
          <span className="nl-door-label">
            <strong>{item.title[lang]}</strong>
            <span>{item.hint[lang]}</span>
            <WorldIcon name="next" />
          </span>
        </button>
      ))}
    </section>
  );

  return (
    <section className="nl-workshop" aria-labelledby="nl-title">
      <div className="nl-top">
        <button type="button" className="nl-back" onClick={() => show(null)}>
          <WorldIcon name="next" /> Nico Labs
        </button>
        <h2 id="nl-title" ref={heading} tabIndex={-1}>{active.title[lang]}</h2>
      </div>
      <div className="nl-desk">
        <Suspense fallback={<p role="status">{es ? "Abriendo el taller…" : "Opening the workshop…"}</p>}>
          <active.Panel es={es} />
        </Suspense>
      </div>
      <aside className="nl-pair">
        <WorldIcon name="create" />
        <div><strong>{es ? "Para hacer juntos" : "Try it together"}</strong>
        <p>{active.together[lang]}</p></div>
      </aside>
    </section>
  );
}
