import type { LabId } from "../labs/workshops";
import { mathEvidence } from "./cambridgeMath";
import { scienceEvidence } from "./cambridgeScience";
import { languageEvidence } from "./cambridgeLanguage";
import { creativeEvidence } from "./cambridgeCreative";

type Pair = readonly [string, string];
type Topic = { subject: string; label: readonly string[]; url: string };
export type CambridgeEvidence = {
  syllabus: string;
  goal: Pair;
  task: Pair;
  source: string;
  section: Pair;
  code?: string;
  stage?: number;
  stages?: readonly number[];
};

// Each entry is an optional teacher-designed follow-up. A stage belongs to the
// cited resource and a code to the indicated skill, never to the whole lab.
type Link = Omit<CambridgeEvidence, "task">;

// PDF page numbers in the publisher's free sample of Primary Science 6.
function science(code: string, page: 4 | 5 | 9, goal: Pair): Link {
  return {
    syllabus: "0097", code, stage: 6, goal,
    source: `https://assets.cambridge.org/97811087/85365/excerpt/9781108785365_excerpt.pdf#page=${page}`,
    section: [`Science 6 · Teacher’s Resource · p. ${page}`, `Ciencias 6 · Guía docente · pág. ${page}`],
  };
}

const follow = (link: Link, en: string, es: string): CambridgeEvidence => ({ ...link, task: [en, es] });

const diagram = science("6TWSm.02", 5, ["Use a model to explain how something works.",
  "Explica cómo funciona algo mediante un modelo."]);
const plan = science("6TWSp.04", 4, ["Design a test by naming the change, the outcome to measure and what stays fixed.",
  "Planea una prueba. Define qué cambiar, qué medir y qué mantener igual."]);
const research = science("6TWSc.07", 5, ["Find evidence in several sources and explain why it answers the question.",
  "Busca evidencia en varias fuentes y explica cómo responde a la pregunta."]);
const accuracy = science("6TWSa.01", 4, ["Measure how closely a prediction matched the result.",
  "Mide qué tanto se acercó una predicción al resultado."]);
const chart = science("6TWSa.05", 9, ["Display the results and explain what the graph tells you.",
  "Representa los resultados y explica qué indica tu gráfica."]);
const results = science("6TWSa.03", 4, ["Explain what the results suggest using a scientific idea.",
  "Explica qué indican los resultados con apoyo de una idea científica."]);

function enquiry(lab: LabId, lesson: number): CambridgeEvidence | undefined {
  switch (lab) {
    case "body":
      if (lesson === 1) return follow(science("6Bs.01", 4, [
        "Trace blood flow and explain what the blood delivers and collects.",
        "Sigue el recorrido de la sangre y explica qué entrega y qué recoge.",
      ]), "Trace one trip from the heart through arteries and capillaries, then back through veins. Add arrows for oxygen delivery and waste collection.",
      "Traza un viaje del corazón por arterias y capilares y el regreso por las venas. Añade flechas para la entrega de oxígeno y la recolección de desechos.");
      if (lesson === 6) return follow(science("6Bs.02", 9, [
        "Explain where oxygen passes from the air into the blood.",
        "Explica dónde pasa el oxígeno del aire a la sangre.",
      ]), "Draw the route of oxygen to the lungs. Change the arrow colour where it enters the blood. Compare with another mammal.",
      "Dibuja la ruta del oxígeno hasta los pulmones. Cambia el color de la flecha donde entra en la sangre. Compara con otro mamífero.");
      return follow(diagram, "Link two structures with arrows. Label what each does and explain why the connection matters.",
        "Conecta dos estructuras con flechas. Señala la función de cada una y explica por qué importa la conexión.");
    case "plants":
      if (lesson === 7 || lesson === 1) return follow(plan, "Plan two sets of beans. Vary one condition, choose a way to compare growth and name two conditions to keep the same.",
        "Planea dos grupos de frijoles. Cambia una condición, elige cómo comparar el crecimiento y nombra dos condiciones que mantendrás iguales.");
      return follow(diagram, "Draw the plant before and after a change. Add one arrow that explains a process hidden from view.",
        "Dibuja la planta antes y después de un cambio. Añade una flecha que explique un proceso que no se ve.");
    case "microscope":
      if (lesson === 7) return follow(results, "Compare the same specimen at two settings. Use a feature visible in both views to explain whether it grew.",
        "Compara la misma muestra con dos aumentos. Usa un rasgo visible en ambas vistas para explicar si creció.");
      break;
    case "water":
      if (lesson === 2 || lesson === 6) return follow(plan, "Compare two surfaces or conditions. Decide how to measure the water left after equal times. Start with equal amounts.",
        "Compara dos superficies o condiciones. Decide cómo medir el agua que queda al cabo del mismo tiempo. Empieza con cantidades iguales.");
      return follow(diagram, "Trace one drop through the scene. Label where water moves, where it changes state and any part you cannot see.",
        "Sigue una gota por la escena. Señala dónde se mueve el agua, dónde cambia de estado y qué parte no puedes ver.");
    case "science":
      if (lesson === 6) return follow(science("6TWSc.08", 4, [
        "Record observations in a form another investigator can read.", "Registra observaciones de modo que otra persona pueda interpretarlas.",
      ]), "Create a key for the magnetic force arrows. Exchange diagrams and explain how a reader can recognise direction and strength.",
      "Crea una clave para las flechas de fuerza magnética. Intercambien diagramas y expliquen cómo reconocer la dirección y la intensidad.");
      if (lesson === 7) return follow(science("6TWSp.03", 4, [
        "Justify a prediction with a scientific principle.", "Justifica una predicción con un principio científico.",
      ]), "Choose a new arrangement for the lever. Predict which side will drop. Explain how distance from the pivot and the load guided you.",
      "Prueba otra distribución en la palanca. Antes de soltarla, predice qué lado bajará. Explica cómo te orientaron la distancia al apoyo y la carga.");
      if (lesson === 3 || lesson === 5) return follow(plan, "Design three runs. Name the one setting that varies, the result you will measure and two settings to hold steady.",
        "Diseña tres pruebas. Nombra el ajuste que cambiarás, el resultado que medirás y dos ajustes que dejarás fijos.");
      break;
    case "gravity":
      if (lesson === 7) return follow(plan, "Design a fair comparison between worlds. Explain why matching the drop heights matters more than finding two identical clock readings.",
        "Diseña una comparación justa entre mundos. Explica por qué igualar las alturas de caída importa más que encontrar dos tiempos idénticos.");
      if (lesson === 6) return follow(results, "Use both pairs of times to evaluate a claim about falling feathers. Explain why the model may differ from an outdoor observation.",
        "Usa los dos pares de tiempos para evaluar una afirmación sobre la caída de plumas. Explica por qué el modelo puede diferir de lo que ocurre al aire libre.");
      if (lesson === 3) return follow(plan, "Plan a drop test. Vary starting height, record fall time and identify which world and other settings must stay fixed.",
        "Planea una prueba de caída. Cambia la altura inicial, registra el tiempo de caída y di qué mundo y otros ajustes dejarás fijos.");
      if (lesson === 4) return follow(results, "Log the simulated time at two playback speeds. Explain what changed for the viewer and what happened in the model.",
        "Registra el tiempo simulado a dos velocidades de reproducción. Explica qué cambió para quien observa y qué ocurrió en el modelo.");
      return follow(chart, "Choose one quantity the model shows. Compare it on three worlds in a labelled bar chart. State one finding and the unit.",
        "Elige una cantidad que muestre el modelo. Compárala en tres mundos con una gráfica de barras rotulada. Indica un hallazgo y la unidad.");
    case "moon":
      if (lesson === 6) return follow(diagram, "Draw a steady Sun and three positions of the Moon. Add a second view showing the illuminated part visible from Earth at each position.",
        "Dibuja el Sol fijo y tres posiciones de la Luna. Añade otra vista de la porción iluminada que se ve desde la Tierra en cada posición.");
      if (lesson === 7) return follow(accuracy, "Predict the bright percentage a week later. Compare your estimate with the calendar reading. Report the difference in percentage points.",
        "Predice el porcentaje iluminado una semana después. Compara tu estimación con el calendario. Expresa la diferencia en puntos porcentuales.");
      if (lesson === 5) return follow(accuracy, "Predict the next full Moon date. Check the calendar, count the days of difference and revise your rule.",
        "Predice la fecha de la siguiente luna llena. Consulta el calendario, cuenta los días de diferencia y ajusta tu regla.");
      break;
    case "planet":
      if (lesson === 4) return follow(diagram, "Draw the oval and cloud bands with a key. Explain what each slider represents and which detail would need a wind measurement.",
        "Dibuja el óvalo y las franjas con una clave. Explica qué representa cada control y qué detalle requeriría medir el viento.");
      if (lesson === 5) return follow(diagram, "Mark the same city before and after sunrise on a rotating globe. Draw sunlight arrows and explain why the lights seem to fade.",
        "Marca la misma ciudad antes y después del amanecer en un globo que gira. Dibuja flechas para la luz del Sol y explica por qué las luces parecen apagarse.");
      return follow(diagram, "Draw the planet from two viewpoints. Label one real feature and one change caused by how you look at it.",
        "Dibuja el planeta desde dos puntos de vista. Señala un rasgo real y un cambio que se deba al ángulo de observación.");
    case "periodic":
      if (lesson === 7) return follow(plan, "Sketch a second trial with a different metal. Keep the mass fixed during that trial. List the volumes you will test and the result to track.",
        "Planea otra prueba con un metal distinto. Conserva la misma masa durante esa prueba. Anota qué volúmenes probarás y qué resultado registrarás.");
      if (lesson === 3) return follow(research, "Choose two elements from one column. Check two reference books for a shared property. Record the page for each clue.",
        "Elige dos elementos de la misma columna. Consulta dos libros para buscar una propiedad común. Anota la página de cada pista.");
      return follow(diagram, "Make a particle sketch with a key. Explain what each mark represents and one detail the sketch leaves out.",
        "Haz un dibujo de partículas con una clave. Explica qué representa cada marca y menciona un detalle que el dibujo omite.");
    case "blackhole":
      if (lesson === 1) return follow(chart, "Plot the model’s horizon radius for three masses. Label both axes with units and explain the pattern in this model.",
        "Grafica el radio del horizonte del modelo para tres masas. Anota las unidades en ambos ejes y explica el patrón del modelo.");
      return follow(diagram, "Sketch what this simulation shows. Label one quantity it represents and one visual choice that should not be read literally.",
        "Dibuja lo que muestra la simulación. Señala una cantidad que representa y una decisión visual que no se deba interpretar al pie de la letra.");
    case "history": return follow(research, "Compare fossil evidence in two illustrated sources. Separate what you can see on a tooth from what you infer about diet.",
      "Compara fósiles en dos fuentes ilustradas. Distingue lo que observas en un diente de lo que deduces sobre la dieta.");
    case "creature":
      if (lesson === 6) return follow(diagram, "Sketch a foot on each surface. Add arrows or labels to show how the shape might help the animal move.",
        "Dibuja una pata sobre cada superficie. Añade flechas o etiquetas para explicar cómo puede ayudar su forma al desplazamiento.");
      return follow(research, "Choose a feature of a real animal. Compare two illustrated sources. Record what both show and which claim still needs evidence.",
        "Elige un rasgo de un animal real. Compara dos fuentes ilustradas. Anota qué muestran ambas y qué afirmación aún requiere evidencia.");
  }
}

export function cambridgeEvidence(lab: LabId, lesson: number, {subject}: Topic): CambridgeEvidence {
  const activity = subject === "mathematics" ? mathEvidence(lab, lesson)
    : subject === "science" ? scienceEvidence(lab, lesson) ?? enquiry(lab, lesson)
    : subject === "english" || subject === "english-as-a-second-language" ? languageEvidence(lab, lesson, subject)
    : creativeEvidence(lab, lesson, subject);
  if (!activity) throw new Error("Missing Cambridge task for " + lab + "/" + lesson);
  return activity;
}

export function companionTask(lab: LabId, lesson: number): CambridgeEvidence | undefined {
  if (lab === "history") return languageEvidence(lab, lesson, "english");
  if (lab === "map" && (lesson === 3 || lesson === 6)) return mathEvidence(lab, lesson);
}
