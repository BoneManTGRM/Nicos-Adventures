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
    hint: ["Teach a robot to draw.", "Enséñale a dibujar a un robot."],
    together: ["Try a step and a right turn at 90°. What shape will you get if you repeat them four times?",
      "Prueben un paso y un giro de 90° a la derecha. ¿Qué figura sale al repetirlos cuatro veces?"],
  },
  {
    id: "camera", art: camera, Panel: lazy(() => import("./Camera")),
    title: ["Superpower Camera", "Cámara de poderes"],
    hint: ["Put lightning in your hand.", "Pon un rayo en tu mano."],
    together: ["Strike a superhero pose for a photo. Let the other person add a surprise power.",
      "Posa como superhéroe para una foto. Deja que la otra persona te ponga un poder sorpresa."],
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
    hint: ["Drop a tennis ball on the Moon.", "Suelta una pelota en la Luna."],
    together: ["Take a guess together. Will a tennis ball fall faster on Earth or on the Moon? Try again from a different height.",
      "Adivinen juntos. ¿Cae más rápido una pelota en la Tierra o en la Luna? Prueben desde otra altura."],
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

export default function NicoLabs({ es }: { es: boolean }) {
  const lang = es ? 1 : 0;
  const [active, setActive] = useState<typeof workshops[number] | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const lastCard = useRef<string | null>(null);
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
          onClick={event => { lastCard.current = event.currentTarget.id; setActive(item); }}>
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
        <button type="button" className="nl-back" onClick={() => setActive(null)}>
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
