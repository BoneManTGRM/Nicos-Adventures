import type { LabId } from "../labs/workshops";
import type { CambridgeEvidence } from "./cambridgeEvidence";

type Pair = readonly [string, string];
type Reference = Omit<CambridgeEvidence, "task">;

const guide = "https://cambridge-community.org.uk/guide-to/cambridge-primary/";
const brochure = "https://www.cambridgeinternational.org/Images/599345-cambridge-primary-brochure.pdf#page=19";

function activity(ref: Reference, en: string, mx: string): CambridgeEvidence {
  return { ...ref, task: [en, mx] };
}

// The guide distinguishes writing precise instructions (2CT.06), turning them
// into a program (2P.02), and programming repetition (4P.02). The colours
// activity records categories digitally and does not assess hexadecimal maths.
function computing(stage: 2 | 3 | 4, code: string, goal: Pair): Reference {
  return {
    syllabus: "0059", stage, code, goal,
    source: guide + "computing/",
    section: ["Computing · Create an activity", "Computación · Crea una actividad"],
  };
}
const instructions = computing(2, "2CT.06", [
  "Write precise steps so someone else can complete a simple task.",
  "Escribe pasos precisos para que otra persona realice una tarea sencilla.",
]);
const program = computing(2, "2P.02", [
  "Turn a plan on paper into a working program.",
  "Convierte un plan en papel en un programa que funcione.",
]);
const repeat = computing(4, "4P.02", [
  "Build a program that repeats a group of instructions.",
  "Crea un programa que repita un grupo de instrucciones.",
]);
const record = computing(3, "3MD.03", [
  "Record categories and counts in a digital table.",
  "Registra categorías y cantidades en una tabla digital.",
]);

const robot = [
  activity(repeat,
    "Program a square with a repeated step and turn. Show which two blocks repeat and why four repeats close it.",
    "Programa un cuadrado repitiendo un paso y un giro. Señala los dos bloques que se repiten y explica por qué el cuarto giro cierra el dibujo."),
  activity(program,
    "Sketch a line, a gap and another line. Write the moves, turn them into blocks and check where the ink stops.",
    "Dibuja una línea, un espacio y otra línea. Escribe los pasos, conviértelos en bloques y comprueba dónde se corta el trazo."),
  activity(repeat,
    "Repeat a 60° arc and a colour change. Run the program. Identify the repeat count that closes the first circle.",
    "Repite un arco de 60° y un cambio de color. Ejecuta el programa e identifica cuántas repeticiones cierran el primer círculo."),
  activity(repeat,
    "Build two loops with the same turns. Put Grow inside only one loop. Run both and point to the first difference.",
    "Crea dos ciclos con los mismos giros. Pon Crecer solo en uno. Ejecuta ambos y señala la primera diferencia."),
  activity(repeat,
    "Program a staircase with a repeated group of four blocks. Move one turn, test again and explain which version climbs.",
    "Programa una escalera repitiendo cuatro bloques. Mueve un giro, vuelve a probar y explica qué versión sube."),
  activity(instructions,
    "Write the bakery route for someone who cannot see your grid. Include a starting direction. Test the steps and fix one unclear instruction.",
    "Escribe la ruta a la panadería para alguien que no ve tu cuadrícula. Indica hacia dónde mira el robot al inicio. Prueben y aclaren un paso."),
] as const;

// The official scheme illustrates 34MM.01 in Stage 4. Its framework assigns
// the objective to both stages. Each follow-up requires an actual performance.
const ensemble: Reference = {
  syllabus: "0068", code: "34MM.01", stages: [3, 4],
  source: guide + "music/",
  section: ["Music · Curriculum and pedagogy · 34MM.01", "Música · Currículo y enseñanza · 34MM.01"],
  goal: ["Perform together, first in unison and then with separate parts.",
    "Interpreten juntos, primero al unísono y luego con partes distintas."],
};
const music = [
  activity(ensemble,
    "Tap the drum steps together. Play again with one person on odd steps and the other on even steps. Keep the same pulse.",
    "Marquen juntos los golpes de tambor. Repitan con una persona en los pasos impares y otra en los pares. Mantengan el mismo pulso."),
  activity(ensemble,
    "Hum the rising and falling tune together. Repeat with one voice holding the low Do while the other sings the hill. Swap parts.",
    "Tarareen juntos la melodía que sube y baja. Repitan mientras una voz sostiene el do grave y la otra recorre la colina. Cambien de papel."),
  activity(ensemble,
    "Tap steps 1, 2 and 4 together. Now one player starts and the other echoes on 5, 6 and 8. Trade roles without pausing.",
    "Marquen juntos los pasos 1, 2 y 4. Después, una persona empieza y la otra hace eco en 5, 6 y 8. Cambien de papel sin parar."),
  activity(ensemble,
    "Three players sing Do together. Assign one note each from Do, Mi and Sol. Start the chord on one cue, then sing in turn.",
    "Tres personas cantan do juntas. Repartan las notas do, mi y sol. Canten el acorde a una señal y luego canten por turnos."),
  activity(ensemble,
    "Hum Mi–Sol–Mi together. Repeat with one voice humming the Mi notes and another singing Sol on ‘la’. Switch the two sounds.",
    "Tarareen juntos mi–sol–mi. Luego una voz tararea las notas mi y otra canta sol con «la». Intercambien los dos sonidos."),
  activity(ensemble,
    "Play the drum hits together. Repeat while one player taps all eight steps and the other plays only the hits. Land on step 1 together.",
    "Toquen juntos los golpes de tambor. Luego una persona marca los ocho pasos y la otra solo los golpes. Coincidan al volver al paso 1."),
  activity(ensemble,
    "Sing both puppet parts together. Now split the question and answer between two voices. Repeat faster without overlapping.",
    "Canten al unísono las dos partes de los títeres. Después, una voz pregunta y otra responde. Repitan más rápido sin encimarse."),
] as const;

// Art objectives are common to Stages 1–6. These responses to contrasting
// sources need teacher-provided examples and differ from the core lab check.
const art: Reference = {
  syllabus: "0067", code: "E.01", stages: [1, 2, 3, 4, 5, 6],
  source: guide + "art/",
  section: ["Art & Design · Curriculum · E.01", "Arte y diseño · Currículo · E.01"],
  goal: ["Compare examples from different times or cultures and try a visual idea in your own work.",
    "Compara ejemplos de distintas épocas o culturas y prueba una idea visual en tu propia obra."],
};

const visual: Partial<Record<LabId, Partial<Record<number, CambridgeEvidence>>>> = {
  creature: {
    2: activity(art,
      "Compare two portraits from different eras. Sketch how the eyes suggest a feeling in each. Adapt one detail for a creature and describe its mood.",
      "Compara dos retratos de distintas épocas. Dibuja cómo expresa una emoción cada mirada. Adapta un detalle a tu criatura y explica su ánimo."),
  },
  camera: {
    1: activity(art,
      "Compare an old print and a modern photo. Find two clues to depth. Borrow one for the cat scene and explain what looks closer.",
      "Compara un grabado antiguo y una foto actual. Identifica dos pistas de profundidad. Usa una en la escena del gato y explica qué parece más cercano."),
    4: activity(art,
      "Look at a night painting and a recent night photo. Trace how the light fades in each. Adjust the ring to suggest one effect.",
      "Observa una pintura nocturna y una foto reciente de noche. Traza cómo se desvanece la luz en cada una. Ajusta el aro para sugerir un efecto."),
    6: activity(art,
      "Compare an older bird illustration and a modern wildlife photo. Where do wings hide part of the body? Use that clue in your own scene.",
      "Compara una ilustración antigua de un ave y una foto actual. ¿Dónde tapan las alas parte del cuerpo? Usa esa pista en tu escena."),
    7: activity(art,
      "Look at two posters from different decades. Name what caught your eye first in each. Test one of their layout ideas on your flight poster.",
      "Observa dos carteles de distintas décadas. Di qué viste primero en cada uno. Prueba una de sus formas de distribuir los elementos en tu cartel."),
  },
  light: {
    7: activity(art,
      "Compare signs from two countries. Identify a symbol you can read without words. Try its shape and contrast in your own bus sign.",
      "Compara señales de dos países. Identifica un símbolo que entiendas sin palabras. Prueba su forma y contraste en tu señal de autobús."),
  },
  stars: {
    1: activity(art,
      "Compare two sky pictures from different cultures. Describe how each uses lines. Make your own five-star figure and explain one choice.",
      "Compara dos imágenes del cielo de distintas culturas. Describe cómo usan las líneas. Crea una figura de cinco estrellas y explica una decisión."),
    4: activity(art,
      "Compare two textile borders from different traditions. Trace one repeating unit in each. Invent a new sequence of star colours.",
      "Compara dos bordes textiles de distintas tradiciones. Traza una unidad que se repita en cada uno. Inventa una secuencia de colores para tus estrellas."),
  },
};

// This objective explicitly requires the learner's own continent. The relief
// map is an additional classroom resource. A political map alone is insufficient.
const relief: Reference = {
  syllabus: "0065", code: "456PCpf.01", stages: [4, 5, 6],
  source: guide + "humanities/",
  section: ["Humanities · How do landscapes change?", "Humanidades · ¿Cómo cambian los paisajes?"],
  goal: ["Use a relief map of your continent to compare the land in two regions.",
    "Usa un mapa de relieve de tu continente para comparar el terreno de dos regiones."],
};

const globe = [
  activity(relief,
    "Find your country on the relief map. Mark a high area and a low one with tiny flags. Use the key to compare their heights.",
    "Ubica tu país en el mapa de relieve. Marca con banderas una zona alta y otra baja. Usa la leyenda para comparar sus alturas."),
  activity(relief,
    "Pick a region near the equator on your continent. Compare its relief with a region farther from the equator. Point to the map evidence.",
    "Elige una zona de tu continente cercana al ecuador y otra más alejada. Compara sus relieves y señala las pistas del mapa."),
  activity(relief,
    "Trace a border on the political map. Locate it on the relief map. Does the land change at that line? Compare a feature on each side.",
    "Traza una frontera en el mapa político y ubícala en el de relieve. ¿Cambia ahí el terreno? Compara un rasgo de cada lado."),
  activity(relief,
    "Draw a postcard route between two cities on your continent. Mark the highest part it crosses and describe how the land changes along the way.",
    "Traza el viaje de una postal entre dos ciudades de tu continente. Marca la parte más alta que cruza y describe cómo cambia el terreno en el camino."),
  activity(relief,
    "Start on a coast of your continent and move inland. Mark two changes in the landscape and explain how the colour key helped.",
    "Parte de una costa de tu continente y avanza tierra adentro. Señala dos cambios en el paisaje y explica cómo te ayudó la clave de colores."),
  activity(relief,
    "Pick two land borders on your continent. Use the relief map to contrast a stretch on level ground with one through mountains.",
    "Busca dos fronteras terrestres de tu continente. Usa el mapa de relieve para comparar un tramo llano y uno montañoso."),
  activity(relief,
    "Mark two capitals on the relief map. Use the key to compare the surrounding land. Add a symbol to each postcard to show the difference.",
    "Marca dos capitales en el mapa de relieve. Compara sus alrededores con la leyenda. Dibuja un símbolo en cada postal para mostrar la diferencia."),
] as const;

// The brochure supplies examples by stage band without objective IDs.
// Use its PDF viewer page rather than the page numbers of the printed spread.
function example(strand: "Past" | "Places", stages: readonly number[], goal: Pair): Reference {
  return {
    syllabus: "0065", stages, goal, source: brochure,
    section: [
      "Primary brochure · Humanities · " + strand + " · PDF p. 19",
      "Folleto de primaria · Humanidades · " + (strand === "Places" ? "Lugares" : "Pasado") + " · PDF pág. 19",
    ],
  };
}
const invention = example("Past", [1, 2, 3], [
  "Describe a historical invention and the problem it helped people solve.",
  "Describe un invento del pasado y el problema que ayudó a resolver.",
]);
const change = example("Past", [4, 5, 6], [
  "Explain how an invention changed the way people lived or worked.",
  "Explica cómo cambió un invento la vida o el trabajo de las personas.",
]);
const jobs = example("Places", [1, 2, 3], [
  "Identify jobs people do in your community and describe the work.",
  "Identifica oficios de tu comunidad y describe en qué consisten.",
]);

const history: Partial<Record<number, CambridgeEvidence>> = {
  1: activity(invention,
    "Add the 1903 Flyer to your timeline. Label two features and explain what the machine allowed its pilot to do.",
    "Añade el Flyer de 1903 a la línea del tiempo. Señala dos de sus partes y explica qué podía hacer el piloto con esta máquina."),
  3: activity(invention,
    "Sketch a chinampa in the shallow lake. Label the growing surface and explain how this invention helped farmers feed the city.",
    "Dibuja una chinampa en la parte baja del lago. Señala la superficie de cultivo y explica cómo ayudó este invento a alimentar a la ciudad."),
  4: activity(change,
    "Compare copying a page by hand with printing from reusable type. Explain how printing changed who could get a book.",
    "Compara hacer copias a mano y con letras de imprenta reutilizables. Explica cómo la imprenta cambió el acceso a los libros."),
  5: activity(invention,
    "Draw the lunar module and the orbiting spacecraft. Describe what each did and why the crew needed both to return from the surface.",
    "Dibuja el módulo lunar y la nave en órbita. Describe qué hacía cada uno y por qué la tripulación necesitó ambos para volver de la superficie."),
  6: activity(change,
    "Compare a canoe delivery with a motor vehicle delivery. Explain one way a motor changed a seller’s work and name evidence you would check.",
    "Compara una entrega en canoa con otra en un vehículo motorizado. Explica un cambio que produjo el motor en el trabajo de quien vende y cómo lo comprobarías."),
  7: activity(change,
    "Compare a bell with a radio announcement. Who could hear each one? Use a dated source to check one claim about how radio changed local news.",
    "Compara una campana y un aviso por radio. ¿Quién podía escuchar cada uno? Comprueba con una fuente fechada cómo cambió la difusión de noticias locales al llegar la radio."),
};

const routes: Partial<Record<number, CambridgeEvidence>> = {
  1: activity(relief,
    "Draw a route north and then east across two regions of your continent. Label a landform on each leg and compare their heights using the key.",
    "Traza una ruta al norte y luego al este por dos regiones de tu continente. Señala una forma del relieve en cada tramo y compara sus alturas con la clave."),
  2: activity(relief,
    "Add a letter and number grid to a copy of the relief map. Send a partner two square codes. Compare the terrain in the squares they find.",
    "Agrega una cuadrícula de letras y números a una copia del mapa de relieve. Da dos códigos a otra persona. Comparen el terreno de las casillas que encuentre."),
  3: activity(jobs,
    "Plan a three-stop supply route near school. At each stop name a real local job, one task and an item that worker needs.",
    "Planea una entrega con tres paradas cerca de la escuela. En cada una indica un trabajo real de la zona, una tarea y un artículo que se necesita."),
  5: activity(relief,
    "Mark a direct route and a detour on the relief map. Which reaches higher ground? Point out the features along each route that support your answer.",
    "Marca una ruta directa y un desvío en el mapa de relieve. ¿Cuál alcanza mayor altura? Indica qué rasgos de cada trayecto apoyan tu respuesta."),
  6: activity(jobs,
    "Sketch a route from school to two nearby workplaces. Give a clue about the work at each stop. Can a partner identify both jobs?",
    "Dibuja una ruta de la escuela a dos lugares de trabajo cercanos. Da una pista sobre cada actividad. ¿Puede alguien identificar los dos oficios?"),
};

const planet: Partial<Record<number, CambridgeEvidence>> = {
  3: activity(relief,
    "Find a coast on a real globe and on the relief map of your continent. Contrast the shapes and heights of two coastal regions.",
    "Busca una costa en un globo terráqueo y en el mapa de relieve de tu continente. Contrasta las formas y alturas de dos regiones costeras."),
  7: activity(relief,
    "Choose two coastal bends on the relief map. Compare the land behind each. Mark where a courier would have to climb higher and explain why.",
    "Elige dos curvas de la costa en el mapa de relieve. Compara el terreno detrás de cada una. Marca dónde subiría más quien reparte cartas y explica por qué."),
};

export function creativeEvidence(lab: LabId, lesson: number, subject: string): CambridgeEvidence | undefined {
  switch (subject) {
    case "computing":
      if (lab === "drawbot") return robot[lesson - 1];
      if (lab === "light" && lesson === 5) return activity(record,
        "Record four colours in a digital table. Give each a name and separate red, green and blue columns. Count the channels set to FF in each row.",
        "Registra cuatro colores en una tabla digital. Anota el nombre y separa rojo, verde y azul en columnas. Cuenta los canales con FF en cada fila.");
      return undefined;
    case "art-and-design": return visual[lab]?.[lesson];
    case "music": return lab === "sound" ? music[lesson - 1] : undefined;
    case "humanities":
      if (lab === "globe") return globe[lesson - 1];
      if (lab === "history") return history[lesson];
      if (lab === "map") return routes[lesson];
      if (lab === "planet") return planet[lesson];
  }
  return undefined;
}
