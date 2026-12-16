import type { LabId } from "../labs/workshops";
import type { CambridgeEvidence } from "./cambridgeEvidence";

// Cambridge Primary Science 0097 Curriculum Framework, v1 (UCLES, September
// 2020). This public school copy preserves the printed page numbers. The
// objectives refer to these optional tasks, not the difficulty of a workshop.
const framework = "https://www.pea.ae/linkfiles/Science-Curriculum-Framework0097_tcm142-592534.pdf";

function activity(code: string, page: number, goal: CambridgeEvidence["goal"],
  en: string, es: string): CambridgeEvidence {
  return {
    syllabus: "0097", stage: Number(code[0]), code, goal, task: [en, es],
    source: framework + "#page=" + page,
    section: [
      `Science 0097 · Framework v1 (2020) · School copy · p. ${page}`,
      `Ciencias 0097 · Marco curricular v1 (2020) · Copia escolar · pág. ${page}`,
    ],
  };
}

const tasks: Partial<Record<LabId, Partial<Record<number, CambridgeEvidence>>>> = {
  clouds: {
    1: activity("2TWSc.01", 16, [
      "Group cloud pictures by features you can see.",
      "Agrupa imágenes de nubes por sus rasgos visibles.",
    ], "Make two sketches each of cumulus, stratus and cirrus. Mix them up. Can a partner pair them again and name the shape clue for each pair?",
    "Dibuja dos ejemplos de cúmulos, dos de estratos y dos de cirros. Mézclalos. ¿Puede otra persona juntar cada pareja y decir qué rasgo le dio la pista?"),
    2: activity("5ESc.01", 26, [
      "Connect cloud formation to the water cycle.",
      "Relaciona la formación de nubes con el ciclo del agua.",
    ], "Draw water travelling from a lake to a cloud and back as rain. Mark evaporation, condensation and precipitation. Which step made the cloud visible?",
    "Dibuja el viaje del agua de un lago a una nube y su regreso en forma de lluvia. Marca evaporación, condensación y precipitación. ¿En qué paso se hizo visible la nube?"),
    3: activity("4TWSc.02", 21, [
      "Use a simple key to identify two cloud pictures.",
      "Usa una clave sencilla para identificar dos imágenes de nubes.",
    ], "Cover the names of stratus and altocumulus. A low, smooth sheet means stratus. Rounded patches at middle height mean altocumulus. Use these clues to identify each picture.",
    "Tapa los nombres de los estratos y los altocúmulos. Una capa lisa y baja indica estratos. Los grupos redondeados a media altura indican altocúmulos. Usa las pistas para identificar cada dibujo."),
    4: activity("2TWSc.05", 16, [
      "Use the cloud guide to answer a question about a ring of light.",
      "Usa la guía de nubes para responder una pregunta sobre un anillo de luz.",
    ], "Which high cloud can make a halo around the Moon? Find the clue in the guide. Draw the cloud and tell a friend what you found.",
    "¿Qué nube alta puede formar un halo alrededor de la Luna? Busca la pista en la guía. Dibuja la nube y cuéntale a alguien lo que descubriste."),
    5: activity("4TWSp.05", 21, [
      "Identify a risk and explain how to stay safe during a sky study.",
      "Identifica un riesgo y explica cómo protegerte al estudiar el cielo.",
    ], "Imagine you hear thunder during an outdoor cloud count. What makes it dangerous to stay outside? Explain why you would go inside a sturdy building immediately and continue with pictures.",
    "Imagina que oyes un trueno mientras cuentas nubes al aire libre. ¿Qué peligro hay afuera? Explica por qué entrarías de inmediato a un edificio seguro y seguirías con imágenes."),
    6: activity("5ESp.01", 26, [
      "Explain how a mixture of gases surrounds Earth.",
      "Explica cómo una mezcla de gases rodea la Tierra.",
    ], "Draw a ring of air around Earth. Add a magnified view near the ground. Use a key to show nitrogen, oxygen and a small amount of carbon dioxide mixed together.",
    "Dibuja una capa de aire alrededor de la Tierra. Agrega una vista ampliada cerca del suelo. Usa símbolos para mostrar la mezcla de nitrógeno, oxígeno y un poco de dióxido de carbono."),
    7: activity("4TWSm.01", 21, [
      "Explain what an atmosphere model leaves out.",
      "Explica qué omite un modelo de la atmósfera.",
    ], "Sketch the layers as coloured bands. Which information does the order show? Explain why a traveller would never see a painted line between two layers.",
    "Dibuja las capas como franjas de colores. ¿Qué indica el orden? Explica por qué un viajero nunca vería una línea pintada entre dos capas."),
  },
  periodic: {
    5: activity("6Pf.05", 28, [
      "Compare how changing a sealed box’s size or mass affects flotation.",
      "Compara cómo influye el tamaño o la masa de una caja sellada en su flotación.",
    ], "Test aluminium at 2 and 3 cm³. At 3 cm³ switch to iron. Mark each waterline or show where the box sank. Which comparison kept mass constant?",
    "Prueba aluminio con 2 y 3 cm³. Con 3 cm³ cambia a hierro. Marca cada nivel de agua o la caja hundida. ¿En qué comparación se mantuvo la masa?"),
  },
  body: {
    5: activity("4Bs.02", 21, [
      "Explain how a pair of muscles moves bones at a joint.",
      "Explica cómo un par de músculos mueve los huesos en una articulación.",
    ], "Draw a bent and a straight elbow. Add the biceps in front and the triceps behind. In a simple model, which contracts and which relaxes for each move?",
    "Dibuja el codo doblado y extendido. Agrega el bíceps al frente y el tríceps atrás. En un modelo sencillo, ¿cuál se contrae y cuál se relaja en cada movimiento?"),
  },
  science: {
    1: activity("4Pe.01", 23, [
      "Connect a gap in a circuit to the behaviour of the bulb.",
      "Relaciona una interrupción del circuito con lo que pasa en el foco.",
    ], "Draw the virtual switch open and closed. Trace the path from the battery and back. Circle the gap and explain why only one drawing shows a lit bulb.",
    "Dibuja el interruptor virtual abierto y cerrado. Traza el camino de ida y vuelta a la pila. Encierra la separación y explica por qué solo un foco enciende."),
    2: activity("3Pe.02", 20, [
      "Use the words attract and repel to describe two magnets.",
      "Usa las palabras atraer y repeler al describir dos imanes.",
    ], "Keep the cart at the same starting distance. Test S facing N and S facing S. Draw movement arrows, label each pair and explain your labels.",
    "Usa la misma distancia inicial del carrito. Prueba S frente a N y S frente a S. Dibuja flechas de movimiento, rotula cada par y explica tus etiquetas."),
    4: activity("6Ps.01", 28, [
      "Describe the change of direction when a ray hits a flat mirror.",
      "Describe el cambio de dirección de un rayo al llegar a un espejo plano.",
    ], "In the simulator, hit the star at 35°. Sketch both rays and the line perpendicular to the mirror. Measure both angles from that line. Try 70°.",
    "En el simulador, ilumina la estrella a 35°. Traza los rayos y la perpendicular al espejo. Mide los dos ángulos desde esa línea. Prueba con 70°."),
  },
  microscope: {
    1: activity("2TWSc.06", 16, [
      "Record what you see using labelled drawings and a simple table.",
      "Registra lo que ves con dibujos rotulados y una tabla sencilla.",
    ], "Sketch the cloth at 1× and 6×. Mark a loop in each sketch. Fill two rows under the headings Zoom and Detail I can see.",
    "Dibuja la tela a 1× y a 6×. Marca un lazo en cada dibujo. Llena dos filas con los encabezados Aumento y Detalle que veo."),
    2: activity("3TWSm.03", 18, [
      "Use a diagram to show where parts of a plant cell sit.",
      "Muestra en un esquema dónde se encuentran las partes de una célula vegetal.",
    ], "Trace a cell boundary with your eyes. Draw just that cell. Point one label to the wall and one to a green chloroplast inside.",
    "Sigue con la mirada el borde de una célula. Dibuja solo esa célula. Señala con etiquetas la pared y un cloroplasto verde en su interior."),
    3: activity("4TWSm.03", 21, [
      "Use a diagram to explain how gases move through a leaf opening.",
      "Explica con un esquema cómo pasan los gases por una abertura de la hoja.",
    ], "Find a pore between two guard cells. Sketch the pair. Use arrows to show gases moving through the opening in both directions. Explain the arrows.",
    "Ubica un poro entre dos células oclusivas. Dibuja el par. Usa flechas para mostrar el paso de gases por el poro en ambos sentidos. Explica las flechas."),
    4: activity("3TWSc.06", 18, [
      "Record visible patterns in drawings and a table.",
      "Registra patrones visibles en dibujos y en una tabla.",
    ], "Sketch two overlapping wing scales. Make a row for each zoom setting. Record which ridges you can follow and where they disappear.",
    "Dibuja dos escamas del ala que se superponen. Haz una fila por aumento. Anota qué líneas puedes seguir y dónde desaparecen."),
    5: activity("4TWSc.02", 21, [
      "Identify a sample by following a key with visible clues.",
      "Identifica una muestra con una clave basada en pistas visibles.",
    ], "Hide both sample names. Use this key. Fibres in looping threads mean cloth. Ridges on overlapping scales mean wing. Point to the deciding clue in each view.",
    "Tapa ambos nombres. Usa esta clave. Fibras en hilos con lazos indican tela. Líneas en escamas superpuestas indican ala. Señala la pista decisiva en cada vista."),
    6: activity("5TWSc.08", 24, [
      "Organise observations so someone else can check a pattern.",
      "Organiza tus observaciones para que otra persona pueda verificar un patrón.",
    ], "Compare three neighbouring loops. Make a table of where each gap appears and link its row to a numbered sketch. Could a partner locate each gap?",
    "Compara tres lazos vecinos. Anota en una tabla dónde aparece cada hueco y relaciona cada fila con un dibujo numerado. ¿Alguien más podría ubicarlos?"),
  },
  moon: {
    1: activity("6ESs.02", 29, [
      "Describe how the Moon’s visible shape changes over one cycle.",
      "Describe cómo cambia el aspecto de la Luna a lo largo de un ciclo.",
    ], "Use the calendar from one new Moon to the next. Draw dated views about a week apart. Describe when the illuminated portion grows and when it shrinks.",
    "Usa el calendario de una luna nueva a la siguiente. Dibuja vistas con fecha a intervalos de una semana. Describe cuándo crece y disminuye la parte iluminada."),
    2: activity("4TWSm.01", 21, [
      "Explain one limit of a model by comparing it with a real view.",
      "Explica un límite del modelo al compararlo con una vista real.",
    ], "Compare both first-quarter views with a first-quarter photo. Point to the same illuminated fraction. What tilt can a two-position model leave out?",
    "Compara las dos vistas de cuarto creciente con una foto de la misma fase. Muestra la misma fracción iluminada. ¿Qué inclinación podría omitir este modelo?"),
    3: activity("3TWSm.02", 18, [
      "Build and use a physical model of a repeating sequence.",
      "Construye y usa un modelo físico de una secuencia que se repite.",
    ], "Draw the eight phases on paper cards. Form a ring and move a counter one card per tap. Cover one card and use its neighbours to predict the missing phase.",
    "Dibuja las ocho fases en tarjetas. Forma un círculo y mueve una ficha por cada toque. Tapa una tarjeta y usa las vecinas para predecir la fase que falta."),
    4: activity("4TWSa.02", 21, [
      "Find a pattern by comparing what happens after two similar readings.",
      "Encuentra un patrón al comparar lo que sigue a dos lecturas parecidas.",
    ], "Start at each of the two 85% pictures. Write down the next percentage for each. Mark the rising and falling sequences. Repeat with the 15% pair.",
    "Parte de cada imagen del 85 %. Anota el porcentaje siguiente en cada caso. Señala la secuencia que aumenta y la que disminuye. Repite con el par del 15 %."),
  },
  plants: {
    2: activity("5Bp.04", 25, [
      "Describe germination and the roles of water and suitable temperature.",
      "Describe la germinación y la función del agua y de una temperatura adecuada.",
    ], "Compare dry and damp soil in darkness. Sketch the first root. Explain why a real seed needs water and a suitable temperature. Which condition can’t you set here?",
    "Compara tierra seca y húmeda en la oscuridad. Dibuja la primera raíz. Explica por qué la semilla necesita agua y una temperatura adecuada. ¿Qué no puedes ajustar aquí?"),
  },
  light: {
    1: activity("2TWSa.01", 16, [
      "Compare the colour you predicted with the result.",
      "Compara el color que predijiste con el resultado.",
    ], "Predict the colour of full red and green light together. Test it with blue off. Read the colour name and explain whether it matched your guess.",
    "Predice el color al combinar luz roja y verde al máximo. Pruébalo con el azul apagado. Lee el nombre del color y explica si coincidió con tu predicción."),
    2: activity("3TWSa.03", 18, [
      "Answer a question with evidence from a comparison.",
      "Responde una pregunta con datos de una comparación.",
    ], "Can one lamp make cyan in this model? Start from cyan each time. Turn off green in one trial and blue in the other. Use both results in your answer.",
    "¿Un solo foco puede producir cian en este modelo? Parte del cian en cada prueba. Apaga el verde en una y el azul en otra. Usa ambos resultados al responder."),
    3: activity("4TWSp.04", 21, [
      "Identify what to vary and what to hold steady in a fair test.",
      "Identifica qué cambiar y qué mantener fijo en una prueba justa.",
    ], "How does green change the sunset? Keep red at 255 and blue at 0. Test green at 0, 125 and 255. Explain why changing two settings could confuse the result.",
    "¿Cómo cambia el atardecer al variar el verde? Deja el rojo en 255 y el azul en 0. Prueba el verde en 0, 125 y 255. ¿Por qué cambiar dos valores causaría dudas?"),
    4: activity("2TWSa.02", 16, [
      "Recognise an increasing or decreasing pattern in observations.",
      "Reconoce un patrón creciente o decreciente en las observaciones.",
    ], "Set all three lights to 60, then 130, then 200. Put the three grey swatches in order from dark to light. How do the numbers change?",
    "Ajusta las tres luces a 60, luego a 130 y después a 200. Ordena las tres muestras de gris de oscuro a claro. ¿Cómo cambian los números?"),
  },
};

export function scienceEvidence(lab: LabId, lesson: number): CambridgeEvidence | undefined {
  return tasks[lab]?.[lesson];
}
