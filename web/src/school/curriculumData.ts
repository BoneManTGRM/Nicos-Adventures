import { workshops, type LabId } from "../labs/workshops";
import { cambridgeEvidence, companionTask, type CambridgeEvidence } from "./cambridgeEvidence";
import { sepExpanded, sepSources, sepEvidence } from "./sepExpanded";
import { challengeFor, lessonCount, lessonTitle, stepsFor, type LessonRef } from "./course";

type Pair = readonly [string, string];
type Grade = 1 | 2 | 3 | 4 | 5 | 6;
type SepSkill = { grade: Grade; phase: 3 | 4 | 5; page: number; prompt: Pair; url: string };

// These are our own short classroom tasks for the cited skill. A page refers to
// the relevant grade column of the SEP programme, never to the whole lesson.
function sep(grade: Grade, page: number, en: string, es: string): SepSkill {
  const phase = grade < 3 ? 3 : grade < 5 ? 4 : 5;
  return { grade, phase, page, prompt: [en, es], url: sepSources[phase] + "#page=" + page };
}

const aloud = sep(2, 24, "Read the passage to a partner. Reread a line that was hard to follow.",
  "Lee el texto a otra persona. Vuelve a leer una línea que le costó entender.");
const moon = sep(3, 47, "Model how the Moon orbits Earth. Show how our view of its sunlit half changes.",
  "Modela la órbita de la Luna alrededor de la Tierra. Muestra cómo cambia nuestra vista de su mitad iluminada.");
const water = sep(4, 46, "Label a change of state and explain what happens as water warms or cools.",
  "Nombra un cambio de estado y explica qué ocurre cuando el agua se calienta o se enfría.");
const bars = sep(4, 51, "Compare two bars. How many more votes did one choice get?",
  "Compara dos barras. ¿Cuántos votos más recibió una opción?");
const route = sep(3, 32, "Use your sketch to give directions. Ask a partner to trace the route.",
  "Usa tu croquis para dar indicaciones. Pide a otra persona que trace el recorrido.");
const clock = sep(3, 51, "Show the same time on a clock face and a digital display. Explain the minutes.",
  "Muestra la misma hora en un reloj de manecillas y uno digital. Explica los minutos.");
const calendar = sep(2, 47, "Mark the dates on a calendar, then name the months before and after.",
  "Marca las fechas en el calendario y nombra los meses anterior y posterior.");
const symmetry = sep(3, 50, "Draw a shape on a dot grid. Test for symmetry by folding the paper.",
  "Traza una figura en una retícula de puntos. Dobla el papel para comprobar si es simétrica.");

// Only add a grade after checking the specific activity against the cited
// column. An omitted lesson remains searchable and carries no SEP grade.
const matches: Partial<Record<LabId, Partial<Record<number, SepSkill>>>> = {
  money: {
    1: sep(1, 45, "Show a two-digit purchase with counters. Remove the cost and count the change.",
      "Usa fichas para una compra con cantidades de dos cifras. Quita el costo y cuenta el cambio."),
    2: sep(2, 45, "Add the prices mentally. Check your total using another strategy.",
      "Suma los precios mentalmente. Comprueba el total con otra estrategia."),
    3: sep(2, 45, "Write two different sums for the same price.", "Escribe dos sumas distintas para el mismo precio."),
    4: sep(4, 48, "Represent a dollar as a grid of 100 cents. Shade the amount and write the decimal.",
      "Representa un dólar con una cuadrícula de 100 centavos. Colorea la cantidad y escribe el decimal."),
    5: sep(4, 49, "Use a number line to check the change by adding amounts to the nearest cent.",
      "Usa una recta numérica para comprobar el cambio sumando cantidades hasta los centavos."),
  },
  numbers: {
    1: sep(2, 45, "Exchange ten ones for a ten. Explain why the total stays the same.",
      "Cambia diez unidades por una decena. Explica por qué el total sigue igual."),
    2: sep(2, 45, "Compare 305 and 350 using < or >. Explain the zero in each number.",
      "Compara 305 y 350 con < o >. Explica el cero en cada número."),
    3: sep(2, 45, "Mark each forward jump on a number line and label the new total.",
      "Marca cada salto hacia adelante en la recta numérica y anota el nuevo total."),
    4: sep(3, 49, "Connect the block exchange to the regrouping in a written subtraction.",
      "Relaciona el cambio de bloques con la reagrupación en una resta escrita."),
    5: sep(2, 46, "Write a multiplication for each array using factors up to ten.",
      "Escribe una multiplicación para cada arreglo con factores de hasta diez."),
  },
  measure: {
    1: sep(3, 51, "Measure both strips in centimetres before introducing millimetres.",
      "Mide las dos tiras en centímetros antes de introducir los milímetros."),
    2: sep(3, 51, "Estimate the length in centimetres. Check your estimate with a ruler.",
      "Estima la longitud en centímetros. Comprueba tu estimación con una regla."),
    3: sep(1, 47, "Align the crayons at one end. Identify the longest before using units.",
      "Alinea las crayolas por un extremo. Identifica la más larga antes de usar unidades."),
    4: sep(1, 47, "Transfer the bus length to a strip. Compare it directly to the parking space.",
      "Copia el largo del autobús en una tira y compárala con el espacio disponible."),
    5: sep(2, 47, "Measure with clips laid end to end. Record the length in clips.",
      "Mide con clips colocados sin dejar huecos. Registra la longitud en clips."),
  },
  graphs: {
    1: bars,
    2: sep(3, 51, "Use the pictogram key to recover the vote count for each option.",
      "Usa la clave del pictograma para recuperar los votos de cada opción."),
    3: sep(2, 48, "Correct the vote table. Count the votes again and explain the total.",
      "Corrige la tabla de votos. Vuelve a contar los votos y explica el total."),
    4: sep(1, 48, "Record every vote in a table. Use it to answer a class question.",
      "Registra cada voto en una tabla. Úsala para responder una pregunta del grupo."),
    5: bars,
  },
  fractions: {
    1: sep(3, 48, "Show halves, fourths and eighths on equal wholes. Mark the whole in each model.",
      "Muestra medios, cuartos y octavos en enteros iguales. Señala el entero en cada modelo."),
    2: sep(3, 49, "Show which sum of eighths completes one pizza.",
      "Muestra qué suma de octavos completa una pizza."),
    3: sep(4, 49, "Compare one third and one fifth with a sign. Justify it using equal wholes.",
      "Compara un tercio y un quinto con un signo. Justifícalo con enteros iguales."),
    4: sep(4, 48, "Label each equal share as a third. Show that the shares cover the whole.",
      "Marca cada parte igual como un tercio. Muestra que las partes cubren el entero."),
    5: sep(3, 49, "Model adding and subtracting eighths. Label the new fraction at each step.",
      "Representa sumas y restas de octavos. Anota la nueva fracción en cada paso."),
  },
  calendar: {
    1: calendar,
    2: sep(1, 47, "Circle consecutive Fridays and count the days in the repeating cycle.",
      "Encierra viernes consecutivos y cuenta los días del ciclo que se repite."),
    3: sep(1, 47, "Order the rehearsals and concert. Describe what comes before and after.",
      "Ordena los ensayos y el concierto. Describe qué va antes y qué va después."),
    4: calendar, 5: calendar,
  },
  clock: {
    1: clock, 2: clock,
    3: sep(3, 51, "Show quarter hours on the dial. Compare two durations.",
      "Muestra cuartos de hora en la carátula. Compara dos duraciones."),
    4: clock,
    5: sep(4, 51, "Express the interval across midnight in minutes, then in hours and minutes.",
      "Expresa el intervalo que cruza la medianoche en minutos y luego en horas y minutos."),
  },
  map: {
    1: route,
    2: sep(4, 31, "Use a map reference to guide a partner to the hidden location.",
      "Usa una referencia del mapa para guiar a otra persona al lugar oculto."),
    3: route, 5: route,
  },
  body: {
    2: sep(4, 42, "Trace the food route and describe the work of each digestive organ along it.",
      "Traza el recorrido del alimento y describe la función de cada órgano digestivo en el trayecto."),
    4: sep(3, 42, "Show how the bones and a joint support one movement.",
      "Muestra cómo los huesos y una articulación permiten un movimiento."),
    5: sep(3, 42, "Model how muscles and bones work together to hold a pose.",
      "Representa cómo trabajan juntos los músculos y huesos para mantener una postura."),
  },
  periodic: { 4: water },
  water: { 1: water, 2: water, 3: water, 4: water },
  science: {
    2: sep(1, 43, "Draw what happens to the cart during a push and a pull. Focus on motion.",
      "Dibuja qué pasa al empujar y jalar el carrito. Concéntrate en el movimiento."),
    3: water,
    4: sep(2, 43, "Compare how light behaves on a shiny surface and on paper before measuring angles.",
      "Compara la luz sobre una superficie brillante y sobre papel antes de medir ángulos."),
  },
  moon: {
    1: moon, 3: moon, 4: moon,
    5: sep(2, 44, "Sketch the Moon on a calendar over a month. Look for a pattern without requiring phase names.",
      "Dibuja la Luna en un calendario durante un mes. Busca un patrón sin exigir nombres de fases."),
  },
  planet: {
    5: sep(3, 47, "Use a globe to explain why one place alternates between day and night.",
      "Usa un globo terráqueo para explicar por qué en un lugar se alternan el día y la noche."),
  },
  plants: {
    1: sep(1, 41, "Draw two plants. Compare their roots and leaves.", "Dibuja dos plantas. Compara sus raíces y hojas."),
    3: sep(4, 44, "Show how a plant gets water, minerals, light and carbon dioxide.",
      "Muestra cómo obtiene una planta agua, minerales, luz y dióxido de carbono."),
    4: sep(1, 41, "Compare drawings of a flowering plant and one bearing fruit.",
      "Compara dibujos de una planta con flores y otra con frutos."),
    5: sep(1, 41, "Sort the plants by the presence of roots, leaves or flowers.",
      "Clasifica las plantas según la presencia de raíces, hojas o flores."),
  },
  microscope: {
    4: sep(2, 41, "Compare two magnified wing regions and sketch a difference in texture.",
      "Compara dos zonas del ala con aumento y dibuja una diferencia en la textura."),
  },
  history: {
    2: sep(4, 44, "Classify the animal by diet. Explain the evidence for your choice.",
      "Clasifica al animal por su alimentación. Explica qué evidencia apoya tu decisión."),
  },
  fluency: { 1: aloud, 2: aloud, 3: aloud, 4: aloud, 5: aloud },
  reading: {
    1: sep(2, 24, "Listen to the story and discuss another way to solve the problem.",
      "Escucha el cuento y comenta otra forma de resolver el problema."),
    2: sep(1, 25, "Retell the events in order and name the characters involved.",
      "Cuenta los hechos en orden y nombra a los personajes que participaron."),
    3: sep(1, 25, "Name the characters and identify who tells the story.",
      "Nombra a los personajes e identifica quién narra el cuento."),
    4: sep(3, 36, "Link two events in the story with “because”.",
      "Conecta dos sucesos del cuento con «porque»."),
    5: sep(2, 24, "Reread the passage and discuss what the character’s actions suggest.",
      "Relee el pasaje y comenta lo que sugieren las acciones del personaje."),
  },
  writing: {
    1: sep(3, 36, "Write an ending that resolves the opening conflict.",
      "Escribe un desenlace que resuelva el conflicto inicial."),
    2: sep(1, 26, "Trace each letter. Name a familiar word that begins with its sound.",
      "Traza cada letra. Di una palabra conocida que empiece con su sonido."),
    4: sep(2, 26, "Add punctuation to the bubbles. Read them aloud to check the meaning.",
      "Agrega signos de puntuación a los globos. Léelos en voz alta para comprobar el sentido."),
    5: sep(3, 24, "Write three events in order. Revise the sequence with a partner.",
      "Escribe tres sucesos en orden. Revisa la secuencia en pareja."),
  },
  sentences: {
    1: sep(4, 24, "Retell the action in the present and the past. Underline the changed verbs.",
      "Cuenta la acción en presente y en pasado. Subraya los verbos que cambiaron."),
    2: sep(3, 24, "Describe a place and underline the phrases that tell where the action occurs.",
      "Describe un lugar y subraya las frases que indican dónde sucede la acción."),
    4: sep(4, 24, "Tell two events in the past and explain how you signalled the order.",
      "Narra dos sucesos en pasado y explica cómo indicaste el orden."),
  },
  creature: {
    2: sep(1, 34, "Create a character from a story. Use shapes and gestures to show a feeling.",
      "Crea un personaje de un cuento. Usa formas y gestos para mostrar una emoción."),
    3: symmetry,
    4: sep(3, 28, "Write step-by-step instructions. Check that every step has an action verb.",
      "Escribe instrucciones paso a paso. Revisa que cada paso tenga un verbo de acción."),
  },
  camera: { 2: symmetry },
  stars: { 3: symmetry },
  sound: {
    2: sep(1, 43, "Record high and low notes in a table. Compare pitch at the same volume.",
      "Registra notas agudas y graves en una tabla. Compara el tono al mismo volumen."),
  },
};

// The public Cambridge outlines support subject and strand links only.
// No stage, objective number or equivalence to a Mexican grade is inferred.
export const subjects = {
  mathematics: ["Mathematics", "Matemáticas"],
  science: ["Science", "Ciencias"],
  humanities: ["Humanities", "Humanidades"],
  english: ["English", "Inglés"],
  "english-as-a-second-language": ["English as a Second Language", "Inglés como segunda lengua"],
  computing: ["Computing", "Computación"],
  music: ["Music", "Música"],
  "art-and-design": ["Art & Design", "Arte y diseño"],
} as const;
type Subject = keyof typeof subjects;
function topic(subject: Subject, en: string, es: string) {
  return {
    subject, label: [en, es] as Pair,
    url: "https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-primary/curriculum/" + subject + "/",
  };
}
const number = topic("mathematics", "Number", "Números");
const geometry = topic("mathematics", "Geometry and measure", "Geometría y medida");
const data = topic("mathematics", "Statistics and probability", "Estadística y probabilidad");
const life = topic("science", "Biology", "Biología");
const matter = topic("science", "Chemistry", "Química");
const physics = topic("science", "Physics", "Física");
const space = topic("science", "Earth and space", "Tierra y espacio");
const models = topic("science", "Scientific enquiry and models", "Indagación y modelos científicos");
const places = topic("humanities", "Places", "Lugares");
const past = topic("humanities", "Past", "Pasado");
const reading = topic("english", "Reading in English", "Lectura en inglés");
const writing = topic("english", "Writing in English", "Escritura en inglés");
const listening = topic("english-as-a-second-language", "Listening", "Comprensión auditiva");
const programming = topic("computing", "Programming", "Programación");
const visual = topic("art-and-design", "Visual communication", "Comunicación visual");
const music = topic("music", "Listening and composing", "Escucha y composición");

type Topic = ReturnType<typeof topic>;
const five = (t: Topic): Topic[] => [t, t, t, t, t];
// One slot per lesson. For instance, the mirror lesson in Camera is geometry.
const topics: Record<LabId, Topic[]> = {
  numbers: five(number), fractions: five(number), money: five(number), graphs: five(data),
  measure: five(geometry), clock: five(geometry), calendar: five(geometry),
  body: five(life), plants: five(life), moon: five(space), water: [space, models, matter, matter, space],
  microscope: [models, life, life, life, models], science: [physics, physics, space, physics, physics],
  clouds: [models, space, models, space, space],
  blackhole: five(space), periodic: [matter, matter, matter, matter, physics],
  gravity: [physics, physics, physics, models, space], planet: [space, models, places, space, space],
  map: [places, places, places, geometry, places], globe: five(places), history: [past, life, past, past, past],
  reading: five(reading), fluency: five(reading), writing: five(writing), sentences: five(writing),
  english: five(listening), drawbot: five(programming), sound: five(music),
  camera: [visual, geometry, geometry, visual, number], creature: [life, visual, geometry, writing, number],
  light: [physics, physics, physics, physics, topic("computing", "Managing data", "Manejo de datos")], stars: [visual, geometry, geometry, visual, geometry],
};
// Enrichment remains a property of the lab topic, independent of the task's grade.
type Bridge = {area:Pair;criterion:Pair};
const bridges:Partial<Record<LabId,Partial<Record<number,Bridge>>>>=sepEvidence;

export function stageList(e:CambridgeEvidence):readonly number[] {
  return e.stages ?? (e.stage ? [e.stage] : []);
}
export function stageText(e:CambridgeEvidence):string {
  const stages=stageList(e);
  if(stages.length>1&&stages.every((n,i)=>n===stages[0]+i))return stages[0]+"–"+stages.at(-1);
  return stages.join(", ");
}

const challengeTopics = {number, geometry, data, life, matter, physics, space, models, places, past,
  reading, writing, listening, programming, visual, music};
const extraLinks: Partial<Record<LabId, Partial<Record<number, readonly [Grade, number, string, string]>>>> = sepExpanded;
export function connection({lab, lesson = 1}: LessonRef) {
  const extra = challengeFor({lab,lesson});
  const base = extra ? challengeTopics[extra.topic] : topics[lab][lesson - 1];
  const spec = extraLinks[lab]?.[lesson];
  const linked = spec ? sep(...spec) : matches[lab]?.[lesson];
  return {
    sep: linked,
    supplement: companionTask(lab, lesson),
    bridge: bridges[lab]?.[lesson],
    cambridge: {...base, evidence: cambridgeEvidence(lab,lesson,base)},
    extension: !!bridges[lab]?.[lesson],
  };
}

const normalize = (text: string) => text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
function entry(lab: LabId, lesson: number, workshop: Pair) {
  const ref = {lab, lesson};
  const {sep, cambridge, bridge, extension, supplement} = connection(ref);
  const title = [lessonTitle(ref, false), lessonTitle(ref, true)];
  const steps = [stepsFor(ref, false), stepsFor(ref, true)];
  const objective = steps.map(s => s[0]);
  const evidence = steps.map(s => s[3]);
  const skill = cambridge.evidence;
  const index = normalize([...workshop, ...title, ...objective, ...evidence, ...subjects[cambridge.subject],
    ...cambridge.label, ...(sep?.prompt ?? []), ...(bridge?.area ?? []), ...(bridge?.criterion ?? []), ...(supplement?.goal ?? []), ...(supplement?.task ?? []), supplement?.code ?? "", supplement?.syllabus ?? "", ...skill.goal, ...skill.task, ...skill.section, skill.code ?? "", skill.syllabus].join(" "));
  return {lab, lesson, workshop, title, objective, evidence, sep, cambridge, bridge, extension, supplement, index};
}

export function catalogue() {
  return workshops.flatMap(w => Array.from({length: lessonCount(w.id)}, (_, i) => entry(w.id, i + 1, w.title)));
}

export function filterLessons(rows: ReturnType<typeof catalogue>, query: string, subject: string, level: string, stage = "", challengesOnly = false) {
  const words = normalize(query.trim()).split(/\s+/);
  return rows.filter(({lesson, sep, cambridge, extension, index}) => {
    if (challengesOnly && lesson < 6) return false;
    const skill = cambridge.evidence;
    if (stage === "coded" && !skill.code) return false;
    const stages=stageList(skill);
    if (stage === "strand" && stages.length) return false;
    if (stage === "sample" && (skill.code || !stages.length)) return false;
    if (stage === "band" && stages.length<2) return false;
    if (stage.startsWith("stage") && !stages.includes(Number(stage.slice(5)))) return false;
    if (subject && subject !== cambridge.subject) return false;
    if (level === "extension" && !extension) return false;
    if (level === "pending" && sep) return false;
    if (level === "mapped" && !sep) return false;
    if (level.startsWith("phase") && level !== "phase" + sep?.phase) return false;
    if (level.startsWith("grade") && level !== "grade" + sep?.grade) return false;
    return words.every(word => index.includes(word));
  });
}
