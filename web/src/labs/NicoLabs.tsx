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
import moon from "../assets/atlas/nl-moon.webp";
import clock from "../assets/atlas/nl-clock.webp";
import fractions from "../assets/atlas/nl-fractions.webp";
import reading from "../assets/atlas/nl-reading.webp";
import plants from "../assets/atlas/nl-plants.webp";
import water from "../assets/atlas/nl-water.webp";
import numbers from "../assets/atlas/nl-numbers.webp";
import measure from "../assets/atlas/nl-measure.webp";
import calendar from "../assets/atlas/nl-calendar.webp";
import graphs from "../assets/atlas/nl-graphs.webp";
import sentences from "../assets/atlas/nl-sentences.webp";
import map from "../assets/atlas/nl-map.webp";
import "./labs.css";
const Classroom = lazy(() => import("./Classroom"));

const topics = {
  all: ["All", "Todos"], time: ["Time", "Tiempo"], math: ["Math", "Mate"],
  science: ["Science", "Ciencias"], words: ["Words", "Lengua"], create: ["Create", "Crear"],
} as const;
type Topic = keyof typeof topics;


const workshops = [
  {
    id: "moon", topic: "time", art: moon, Panel: lazy(() => import("./Moon")),
    title: ["Moon Phases", "Fases de la Luna"],
    hint: ["Find tonight’s Moon on a chart.", "Busca la Luna de hoy en la tabla."],
    together: ["Draw the Moon for today and for a week from today. Which date shows more of the bright side?", "Dibujen la Luna de hoy y la de dentro de una semana. ¿En qué fecha se ve más de la parte iluminada?"],
  },
  {
    id: "clock", topic: "time", art: clock, Panel: lazy(() => import("./Clock")),
    title: ["Tell Time", "Lee la hora"],
    hint: ["Move the hands and count minutes.", "Mueve las manecillas y cuenta minutos."],
    together: ["Show the time school starts. Move the long hand forward 20 minutes and ask your partner to read the new time.", "Marquen la hora de entrada a la escuela. Adelanten 20 minutos la manecilla larga y pídanle a su compañero que lea la hora."],
  },
  {
    id: "fractions", topic: "math", art: fractions, Panel: lazy(() => import("./Fractions")),
    title: ["Pizza Fractions", "Fracciones con pizza"],
    hint: ["Can two slices equal a half?", "¿Dos rebanadas pueden ser la mitad?"],
    together: ["One of you makes a half. The other shows the same amount with smaller slices.", "Uno representa la mitad. El otro muestra la misma cantidad con rebanadas más pequeñas."],
  },
  {
    id: "reading", topic: "words", art: reading, Panel: lazy(() => import("./Reading")),
    title: ["Reading Corner", "Rincón de lectura"],
    hint: ["Listen to six illustrated stories.", "Escucha seis cuentos ilustrados."],
    together: ["Read a story out loud. Ask your partner to point to the words that helped them answer a question.", "Lean un cuento en voz alta. Pídanle a su compañero que señale las palabras que le ayudaron a responder."],
  },
  {
    id: "plants", topic: "science", art: plants, Panel: lazy(() => import("./Plants")),
    title: ["Bean Garden", "Huerto de frijol"],
    hint: ["Grow a plant from a seed.", "Cultiva una planta desde la semilla."],
    together: ["Keep the soil the same. Change just the light. What would you measure to see how the plant changes?", "Dejen la tierra igual. Cambien solo la luz. ¿Qué medirían para saber cómo cambia la planta?"],
  },
  {
    id: "water", topic: "science", art: water, Panel: lazy(() => import("./Water")),
    title: ["Water Cycle", "Ciclo del agua"],
    hint: ["Follow a drop from lake to sky.", "Sigue una gota del lago al cielo."],
    together: ["One of you is a raindrop. The other draws a path from a cloud back to a cloud. Tell the story of each stop.", "Uno es una gota de lluvia. El otro dibuja el camino de una nube a otra. Cuenten qué pasa en cada parada."],
  },
  {
    id: "numbers", topic: "math", art: numbers, Panel: lazy(() => import("./Numbers")),
    title: ["Number Blocks", "Bloques y números"],
    hint: ["Build hundreds or make equal rows.", "Forma centenas o filas iguales."],
    together: ["Build 99 and add one. Explain what happens to the ones and then the tens.", "Formen 99 y sumen uno. Expliquen qué pasa con las unidades y luego con las decenas."],
  },
  {
    id: "measure", topic: "math", art: measure, Panel: lazy(() => import("./Measure")),
    title: ["Measure It", "A medir"],
    hint: ["Estimate, then use the ruler.", "Calcula y comprueba con una regla."],
    together: ["Guess the length of a pencil. Line it up with zero on a real ruler. Whose estimate was closer?", "Calculen cuánto mide un lápiz. Alinéenlo con el cero de una regla real. ¿Quién se acercó más?"],
  },
  {
    id: "calendar", topic: "time", art: calendar, Panel: lazy(() => import("./Calendar")),
    title: ["Calendar Lab", "Calendario"],
    hint: ["Count days across a month.", "Cuenta los días de un mes a otro."],
    together: ["Choose a date close to the end of a month. What day will it be two weeks later?", "Elijan una fecha cerca del fin de mes. ¿Qué día será dos semanas después?"],
  },
  {
    id: "graphs", topic: "math", art: graphs, Panel: lazy(() => import("./Graphs")),
    title: ["Class Graphs", "Gráficas de clase"],
    hint: ["Turn votes into a picture.", "Convierte votos en dibujos."],
    together: ["Ask five people the same question. Count each vote once and explain which choice got the most votes.", "Hagan la misma pregunta a cinco personas. Cuenten cada voto una vez y expliquen qué opción recibió más votos."],
  },
  {
    id: "sentences", topic: "words", art: sentences, Panel: lazy(() => import("./Sentences")),
    title: ["Sentence Builder", "Crea oraciones"],
    hint: ["Choose who, what and where.", "Elige quién, qué hace y dónde."],
    together: ["One person makes a sentence about today. The other changes it to yesterday. Which word tells you when?", "Uno inventa una oración sobre hoy. El otro la cambia a ayer. ¿Qué palabra indica cuándo pasó?"],
  },
  {
    id: "map", topic: "science", art: map, Panel: lazy(() => import("./MapLab")),
    title: ["Map Explorer", "Explora el mapa"],
    hint: ["Trace routes across three maps.", "Traza rutas en tres mapas."],
    together: ["Give a friend directions without naming the destination. Compare your routes. Could you use fewer steps?", "Den indicaciones sin decir el destino. Comparen sus rutas. ¿Podrían usar menos pasos?"],
  },
  {
    id: "planet", topic: "science", art: planet, Panel: lazy(() => import("./Planet")),
    title: ["Planet Maker", "Crea planetas"],
    hint: ["Shape six worlds, from lava to ice.", "Crea seis mundos de lava, hielo y más."],
    together: ["Pick an island. How high can you raise the sea before it disappears?",
      "Elijan una isla. ¿Cuánto puede subir el mar antes de que desaparezca?"],
  },
  {
    id: "creature", topic: "create", art: creature, Panel: lazy(() => import("./Creature")),
    title: ["Creature Lab", "Crea criaturas"],
    hint: ["Mix ears, wings and feet.", "Combina orejas, alas y patas."],
    together: ["One of you picks the ears and wings. The other picks the feet and gives your creature a voice.",
      "Uno elige las orejas y las alas. El otro elige las patas e inventa la voz de la criatura."],
  },
  {
    id: "drawbot", topic: "create", art: drawbot, Panel: lazy(() => import("./DrawBot")),
    title: ["Draw Bot", "Robot artista"],
    hint: ["Code a neon spiral.", "Programa una espiral de neón."],
    together: ["Pick a design and take turns changing just one block. Can you guess which lines will move?",
      "Elijan un diseño y túrnense para cambiar un solo bloque. ¿Qué líneas se van a mover?"],
  },
  {
    id: "camera", topic: "create", art: camera, Panel: lazy(() => import("./Camera")),
    title: ["Superpower Camera", "Cámara de poderes"],
    hint: ["Hold a dragon or grow wings.", "Sostén un dragón o ponte alas."],
    together: ["Hold out your hand for a photo. Have your partner put a tiny dragon there. What could it breathe besides fire?",
      "Extiende la mano para una foto. Pídele a tu compañero que ponga un dragoncito ahí. ¿Qué podría lanzar además de fuego?"],
  },
  {
    id: "sound", topic: "create", art: sound, Panel: lazy(() => import("./Sound")),
    title: ["Beat Maker", "Crea ritmos"],
    hint: ["Mix drums and piano.", "Mezcla batería y piano."],
    together: ["One of you plays the drums. The other adds a melody. Can you clap along?",
      "Uno toca la batería y el otro agrega una melodía. ¿Pueden seguir el ritmo con las palmas?"],
  },
  {
    id: "gravity", topic: "science", art: gravity, Panel: lazy(() => import("./Gravity")),
    title: ["Gravity Lab", "Gravedad"],
    hint: ["Try a jump on 14 worlds.", "Salta en 14 mundos."],
    together: ["Choose a world each. Where will you jump higher? Watch in slow motion, then try the same jump on Pluto.",
      "Elijan un mundo cada uno. ¿Dónde saltarán más alto? Véanlo en cámara lenta y luego prueben el mismo salto en Plutón."],
  },
  {
    id: "light", topic: "science", art: light, Panel: lazy(() => import("./Light")),
    title: ["Light Mixer", "Mezcla luces"],
    hint: ["Make a bottle glow.", "Haz brillar una botella."],
    together: ["One of you names a color. The other mixes it with light. Swap roles and try white.",
      "Uno dice un color y el otro lo crea con luz. Cambien de turno e intenten hacer blanco."],
  },
  {
    id: "stars", topic: "create", art: stars, Panel: lazy(() => import("./Stars")),
    title: ["Star Painter", "Pinta estrellas"],
    hint: ["Draw a constellation.", "Dibuja una constelación."],
    together: ["Take turns adding stars to the same picture. What do you see in the sky?",
      "Túrnense para agregar estrellas al mismo dibujo. ¿Qué ven en el cielo?"],
  },
] as const;

type Workshop = typeof workshops[number];
export type LabId = Workshop["id"];
function linkedWorkshop() {
  if (typeof window === "undefined") return null;
  const query = new URLSearchParams(window.location.search);
  if (query.get("play") !== "nico-labs") return null;
  return workshops.find(item => item.id === query.get("lab")) ?? null;
}

export default function NicoLabs({ es }: { es: boolean }) {
  const lang = es ? 1 : 0;
  const [active, setActive] = useState<Workshop | null>(linkedWorkshop);
  const [topic, setTopic] = useState<Topic>("all");
  const [teaching, setTeaching] = useState(false);
  const visible = workshops.filter(item => topic === "all" || topic === item.topic);
  const heading = useRef<HTMLHeadingElement>(null);
  const lastCard = useRef<string | null>(null);
  function show(next: Workshop | null) {
    const url = new URL(window.location.href);
    url.searchParams.set("play", "nico-labs");
    if (next) url.searchParams.set("lab", next.id);
    else url.searchParams.delete("lab");
    window.history.replaceState(window.history.state, "", url);
    if (active) lastCard.current = "lab-" + active.id;
    setTeaching(false);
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
    <section className="nl-directory">
    <div className="nl-subjects" role="group" aria-label={es ? "Materias" : "Subjects"}>
      {(Object.keys(topics) as Topic[]).map(id =>
        <button type="button" key={id} data-topic={id} aria-pressed={topic === id}
          onClick={() => setTopic(id)}>{topics[id][lang]}</button>)}
    </div>
    <div className="nl-directory-info">
      <span role="status">{visible.length} {es ? "talleres" : "workshops"}</span>
      <span>{es ? "En cada taller, abre Clase para imprimir." : "Open Class in any workshop to print."}</span>
    </div>
    <section className="nl-grid" aria-label={es ? "Talleres" : "Workshops"}>
      {visible.map(item => (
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
    </section>
  );

  return (
    <section className="nl-workshop" aria-labelledby="nl-title">
      <div className="nl-top">
        <button type="button" className="nl-back" onClick={() => show(null)}>
          <WorldIcon name="next" /> Nico Labs
        </button>
        <h2 id="nl-title" ref={heading} tabIndex={-1}>{active.title[lang]}</h2>
        <button type="button" className="nl-class-open" aria-expanded={teaching} onClick={() => setTeaching(!teaching)}>
          <svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"><path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/></svg>
          {es ? "Clase" : "Class"}
        </button>
      </div>
      {teaching && <Suspense fallback={<p role="status">{es ? "Preparando…" : "Getting ready…"}</p>}>
        <Classroom id={active.id} title={active.title[lang]} es={es} />
      </Suspense>}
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
