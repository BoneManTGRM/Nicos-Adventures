import type { LabId } from "../labs/workshops";
import type { CambridgeEvidence } from "./cambridgeEvidence";

// The code describes the skill practised in the English-language follow-up.
// Spanish is instructional support. A translated performance can't be used to
// assess the English objective. Pages are 1-based PDF viewer positions.
type Pair = readonly [string, string];
type Exercise = readonly [code: string, page: number, goal: Pair, task: Pair];

const reading: Exercise[] = [
  ["1Ri.11", 22,
    ["Use a story event to explain an unstated idea.", "Usa un hecho del cuento para explicar una idea que se deduce."],
    ["Read Milo’s story in English. Why might the rock be safer for his show? Point to the earlier event that supports your idea.",
      "Lee en inglés el cuento de Milo. ¿Por qué la roca podría ser más segura para su función? Señala el hecho anterior que apoya tu idea."]],
  ["1Rs.01", 21,
    ["Explain the order of events.", "Explica en qué orden suceden los hechos."],
    ["Mix up three sketches of Paz’s trip. Use the English story to put them in order. Tell a partner what came just before the ears appeared.",
      "Mezcla tres dibujos del viaje de Paz. Ordénalos con el cuento en inglés. Cuenta qué ocurrió justo antes de que se vieran las orejas."]],
  ["1Ri.07", 22,
    ["Identify the characters and describe what happens to each.", "Identifica a los personajes y cuenta qué le pasa a cada uno."],
    ["Draw Pip beside the open book and the mouse inside it. Give each a caption in English. Who reads and who wants to travel?",
      "Dibuja a Pip junto al libro abierto y al ratón dentro de él. Escribe una frase en inglés para cada uno. ¿Quién lee y quién quiere viajar?"]],
  ["2Ri.07", 30,
    ["Retell the story using the events that matter most.", "Vuelve a contar el cuento con los hechos más importantes."],
    ["Retell Rita’s story in English in three beats. Include what made the music, what stopped it and how she brought it back.",
      "Cuenta en inglés la historia de Rita en tres momentos. Explica qué producía la música, por qué se detuvo y cómo Rita la hizo volver."]],
  ["3Ri.12", 38,
    ["Infer what a character wants from its actions.", "Deduce qué quiere un personaje a partir de lo que hace."],
    ["Read the ant’s journey in English. Offer two possible goals. Find an action that makes one goal more likely and explain why.",
      "Lee en inglés el viaje de la hormiga. Propón dos posibles metas. Busca una acción que haga más probable una de ellas y explica por qué."]],
  ["4Ri.11", 47,
    ["Distinguish an inference from the clues behind it.", "Distingue una deducción de las pistas que la sustentan."],
    ["Read the English jump story. What can the shell tell you about Nube’s second jump? Cite a clue and name one cause the story cannot prove.",
      "Lee en inglés el cuento del salto. ¿Qué puedes deducir del segundo salto de Nube gracias a la concha? Da una pista y una causa que el cuento no comprueba."]],
  ["3Ri.17", 39,
    ["Find a theme shared by two stories.", "Encuentra un tema que compartan dos cuentos."],
    ["Read Milo’s and Rita’s stories in English. Give both the same headline. Defend it with one action from each story.",
      "Lee en inglés los cuentos de Milo y Rita. Ponles un mismo título y justifícalo con una acción de cada cuento."]],
];

const fluency: Exercise[] = [
  ["1SLp.03", 24,
    ["Use the end of a sentence to guide a pause.", "Usa el final de la oración para decidir dónde hacer una pausa."],
    ["Mark two full stops in the English story about the cat. Read aloud. Ask a partner to tap where each sentence ends without looking.",
      "En el cuento del gato en inglés, marca el punto de dos oraciones. Lee en voz alta. Pide a alguien que dé un toque al oír cada final sin mirar el texto."]],
  ["1SLp.01", 24,
    ["Reread short lines in smooth, expressive groups.", "Vuelve a leer frases breves con fluidez y expresión."],
    ["Read the English line about the socks twice. Keep the words describing the socks together. Ask which reading made the gift easier to picture.",
      "Lee dos veces la línea en inglés sobre los calcetines. Agrupa las palabras que los describen. Pregunta qué lectura ayudó a imaginar mejor el regalo."]],
  ["2Rg.02", 28,
    ["Explain how a question mark changes the way a line is read.", "Explica cómo el signo de interrogación cambia la lectura de una frase."],
    ["Find a question and a statement in Pip’s English passage. Circle the final marks. Read both aloud and explain which calls for an answer.",
      "Busca una pregunta y una afirmación en el texto en inglés de Pip. Encierra los signos finales. Lee ambas y explica cuál pide una respuesta."]],
  ["3SLp.01", 40,
    ["Use the sound and meaning of words to guide expression.", "Usa el sonido y el significado de las palabras para dar expresión a la lectura."],
    ["Read the English lines about Rita’s two leaves. Let your voice show the contrast. Ask a listener to identify the louder tap and the word that helped.",
      "Lee en inglés las frases sobre las dos hojas de Rita. Muestra el contraste con la voz. Pide a alguien que identifique el golpe más fuerte y la palabra que le dio la pista."]],
  ["2SLp.01", 32,
    ["Read a familiar story smoothly and convey a change in feeling.", "Lee con fluidez un cuento conocido y transmite un cambio de emoción."],
    ["Rehearse the missing bridge story in English. Read it aloud so your listener can hear the surprise and then the calm of Sol’s plan.",
      "Ensaya en inglés el cuento del puente perdido. Lee en voz alta para que se note primero la sorpresa y luego la calma del plan de Sol."]],
  ["3SLp.03", 40,
    ["Group words by sentence structure and punctuation.", "Agrupa las palabras según la estructura y la puntuación."],
    ["Mark the breaks in the cat’s English story. Read aloud. Which punctuation signals quiet? Where does the wording show it is the sea’s turn?",
      "Marca las pausas del cuento del gato en inglés. Léelo en voz alta. ¿Qué signo indica que se pide silencio? ¿Qué palabras dan el turno al mar?"]],
  ["4SLp.01", 49,
    ["Adjust speed and volume to highlight a key contrast.", "Ajusta el ritmo y el volumen para destacar un contraste importante."],
    ["Read Nube’s English jump report like a commentator. Slow down and stress the one change. Ask a listener to describe what stayed fixed.",
      "Lee en inglés el reporte del salto de Nube como cronista deportivo. Baja el ritmo y destaca el único cambio. Pide a alguien que diga qué se mantuvo igual."]],
];

const writing: Exercise[] = [
  ["1Wc.02", 22,
    ["Rehearse the story aloud before writing.", "Ensaya el cuento en voz alta antes de escribirlo."],
    ["Tell a partner the problem and your planned rescue in English. Ask them to predict the ending. Write it and compare the two versions.",
      "Cuenta en inglés el problema y tu plan de rescate. Pide a alguien que prediga el final. Escribe el tuyo y compara las versiones."]],
  ["1Wp.02", 23,
    ["Form a letter in both lower and upper case.", "Traza una letra en minúscula y mayúscula."],
    ["Write b, B, d and D on paper. Label the ball and drum in English. Show how the tall stroke helps distinguish the two small letters.",
      "Escribe b, B, d y D en papel. Pon el nombre en inglés a la pelota y al tambor. Muestra cómo el trazo alto distingue las dos minúsculas."]],
  ["1Ww.06", 19,
    ["Spell a familiar word from memory and check it.", "Escribe de memoria una palabra conocida y revísala."],
    ["Hide the English word tiles. Write ‘robot’ from memory. Mark both places where the vowel repeats. Uncover the word to check the positions.",
      "Oculta las fichas en inglés. Escribe de memoria «robot». Señala las dos letras o y luego destapa la palabra para revisar sus posiciones."]],
  ["3Wg.01", 36,
    ["Choose end punctuation to fit a sentence’s purpose.", "Elige el signo final según la intención de la oración."],
    ["Write three English captions for the cat. Make one a fact, one a question and one a warning. Swap the end marks and explain what no longer fits.",
      "Escribe tres frases en inglés para el gato. Da un dato, haz una pregunta y lanza una advertencia. Intercambia los signos finales y explica qué dejó de funcionar."]],
  ["2Ws.01", 29,
    ["Build a story with a clear beginning, middle and ending.", "Crea un cuento con inicio, desarrollo y final claros."],
    ["Write the magic crayon story in English on three cards. Shuffle them. Ask a reader to rebuild the story and point out the clues to the order.",
      "Escribe en inglés el cuento de los crayones mágicos en tres tarjetas. Mézclalas. Pide a alguien que reconstruya el cuento y señale las pistas del orden."]],
  ["4Wc.05", 47,
    ["Try different ways to end the same story.", "Prueba distintos finales para un mismo cuento."],
    ["Keep the kite trapped in the same tree. Write two endings in English. Underline the action in each that resolves the problem.",
      "Deja la cometa atrapada en el mismo árbol. Escribe dos finales en inglés. Subraya en cada uno la acción que resuelve el problema."]],
  ["4Wg.04", 45,
    ["Use punctuation with speech marks to clarify dialogue.", "Combina las comillas con otros signos para aclarar un diálogo."],
    ["Write the exchange at the door in English. Mark each speaker’s words with quotation marks. Check where the question mark and final punctuation belong.",
      "Escribe en inglés el diálogo junto a la puerta. Pon entre comillas lo que dice cada persona. Revisa dónde van el signo de interrogación y la puntuación final."]],
];

const sentences: Exercise[] = [
  ["2Wg.07", 28,
    ["Select the verb ending that fits the subject and time.", "Elige la terminación verbal que corresponde al sujeto y al tiempo."],
    ["Write about one cat jumping today, two cats today and two yesterday. In English, compare ‘jumps’, ‘jump’ and ‘jumped’. What triggered each change?",
      "Escribe en inglés sobre un gato que salta hoy, dos que saltan hoy y dos que saltaron ayer. Compara «jumps», «jump» y «jumped». ¿Qué provocó cada cambio?"]],
  ["3Wg.08", 36,
    ["Use prepositions to place an action precisely.", "Usa preposiciones para situar una acción con precisión."],
    ["Write where the frog dances in English. Compare ‘in the forest’ and ‘on the Moon’. Change the scene again and choose a fitting preposition.",
      "Escribe en inglés dónde baila la rana. Compara «in the forest» y «on the Moon». Cambia otra vez el lugar y elige una preposición adecuada."]],
  ["1Wg.04", 20,
    ["Write a complete sentence about one action.", "Escribe una oración completa sobre una acción."],
    ["Write two short English sentences about the same robot in the snow. Change only the action word. Have a partner act out both versions.",
      "Escribe dos oraciones breves en inglés sobre el mismo robot en la nieve. Cambia solo el verbo. Pide a alguien que represente ambas versiones."]],
  ["3Wg.07", 36,
    ["Form an irregular past verb in context.", "Usa un verbo irregular en pasado dentro de una oración."],
    ["Write a two-line review of yesterday’s fox concert in English. Use the past of ‘sing’ and ‘dance’. Explain which word changed its vowel.",
      "Escribe dos líneas en inglés sobre el concierto de los zorros de ayer. Usa el pasado de «sing» y «dance». Explica qué verbo cambió de vocal."]],
  ["4Wg.06", 45,
    ["Match the verb form to a past, present or future event.", "Relaciona la forma verbal con un hecho pasado, presente o futuro."],
    ["Write an English postcard from the Moon. Tell what two robots did yesterday, do today and will do tomorrow. Mark each verb group.",
      "Escribe una postal en inglés desde la Luna. Cuenta qué hicieron dos robots ayer, qué hacen hoy y qué harán mañana. Marca los verbos de cada momento."]],
  ["3Wg.05", 36,
    ["Connect actions with a word that fixes their order.", "Une acciones con una palabra que indique su orden."],
    ["Join the robot’s reading and dancing in one English sentence with ‘before’. Swap it for ‘after’. Ask someone to act out the new order.",
      "Une en una oración en inglés la lectura y el baile del robot con «before». Cámbialo por «after». Pide a alguien que represente el nuevo orden."]],
  ["2Wg.09", 28,
    ["Choose a clear pronoun and check its verb.", "Elige un pronombre claro y revisa que concuerde con el verbo."],
    ["Describe the fox taking a bow in English, then both animals. Name the performers first. Compare ‘it bows’ and ‘they bow’.",
      "Describe en inglés cómo hace una reverencia el zorro y luego cómo la hacen los dos animales. Nombra primero a quienes actúan. Compara «it bows» y «they bow»."]],
];

const recipe: Exercise = ["2Wg.04", 28,
  ["Write instructions that someone else can carry out.", "Escribe instrucciones que otra persona pueda seguir."],
  ["Write short instructions in English for building your creature. Hide the model. Compare your partner’s creature with yours and improve one instruction.",
    "Escribe instrucciones breves en inglés para armar tu criatura. Oculta el modelo. Compara la criatura de tu pareja con la tuya y mejora una instrucción."]];

const listening: Exercise[] = [
  ["1Ld.05", 19,
    ["Pick out a detail in a short talk with visual support.", "Reconoce un detalle de un relato breve con apoyo visual."],
    ["Show a picture of sand and a rock. Play Milo’s English sentences without the text. Ask the listener to point to his first stage, then his last.",
      "Muestra un dibujo de arena y una roca. Reproduce las frases de Milo en inglés sin el texto. Pide que señalen primero su escenario inicial y luego el último."]],
  ["1Ld.01", 19,
    ["Recognise a short word from spoken letter names.", "Reconoce una palabra corta al oír el nombre de sus letras."],
    ["Show snow and sock pictures. Spell ‘s-n-o-w’ slowly in English. Ask the listener to point to the matching picture. Repeat with the other word.",
      "Muestra dibujos de nieve y un calcetín. Deletrea «s-n-o-w» despacio en inglés. Pide que señalen el dibujo correcto. Repite con la otra palabra."]],
  ["1Ld.03", 19,
    ["Use pictures to answer a simple spoken question.", "Usa imágenes para responder una pregunta oral sencilla."],
    ["Show the Moon and mouse pictures. Ask in English, ‘Which one has ears?’ and ‘Which one is in the sky?’ Let the listener point before naming either.",
      "Muestra dibujos de la Luna y un ratón. Pregunta en inglés «Which one has ears?» y «Which one is in the sky?». Deja que señalen antes de nombrarlos."]],
  ["1Ld.04", 19,
    ["Use context and a picture to work out a spoken word.", "Usa el contexto y una imagen para deducir una palabra que escuchas."],
    ["Show the ant beside a tree and a berry. Say in English, ‘The ant eats the red berry.’ Ask a partner to point to ‘berry’ and explain which clue helped.",
      "Muestra a la hormiga junto a un árbol y un fruto rojo. Di en inglés «The ant eats the red berry». Pide que señalen «berry» y expliquen qué pista ayudó."]],
  ["1Ld.02", 19,
    ["Follow a short direction with support.", "Sigue una instrucción breve con ayuda."],
    ["Place a paper shell on a line. Model moving a counter to it. Say in English, ‘Move past the shell.’ Check where the counter stops.",
      "Coloca una concha de papel sobre una línea. Muestra cómo acercar una ficha. Di en inglés «Move past the shell». Revisa dónde se detiene la ficha."]],
  ["2Ld.01", 22,
    ["Follow two familiar spoken directions with minimal help.", "Sigue dos instrucciones orales conocidas con ayuda mínima."],
    ["Show a tree, a berry and a leaf. Say in English, ‘Start at the tree. Go to the berry, then to the leaf.’ Ask for arrows without pointing or showing text.",
      "Muestra un árbol, un fruto y una hoja. Di en inglés «Start at the tree. Go to the berry, then to the leaf». Pide que tracen flechas sin señalar ni mostrar texto."]],
  ["2Ld.04", 22,
    ["Recover details from a short talk with minimal help.", "Recupera detalles de un relato oral breve con ayuda mínima."],
    ["Play Milo’s four English lines without text or gestures. Ask what took the stage away and where he sang next. Let the listener draw the two answers.",
      "Reproduce las cuatro frases en inglés de Milo sin texto ni gestos. Pregunta qué se llevó el escenario y dónde cantó después. Acepta dibujos como respuestas."]],
];

// Separate language activities for the six history lessons whose Humanities
// source only gives a stage band. Their codes never count as Humanities codes.
const history: Partial<Record<number, Exercise>> = {
  1: ["2Rs.01", 29,
    ["Talk through the order of events in a short text.", "Comenta el orden de los hechos de un texto breve."],
    ["Read “The pyramids were built long after Triceratops lived. Much later people flew to the Moon.” Explain the order in English. Which words helped?",
      "Lee «The pyramids were built long after Triceratops lived. Much later people flew to the Moon.» Explica el orden en inglés. ¿Qué palabras te ayudaron?"]],
  3: ["2Ri.13", 30,
    ["Find answers to simple questions in a short text.", "Busca respuestas a preguntas sencillas en un texto breve."],
    ["Read “Farmers grew beans on chinampas. They took the beans to market by canoe.” In English, where did the beans grow and how did they travel?",
      "Lee «Farmers grew beans on chinampas. They took the beans to market by canoe.» Contesta en inglés. ¿Dónde crecieron los frijoles y cómo los llevaron?"]],
  4: ["2Ws.02", 29,
    ["Group sentences that share an idea.", "Agrupa las oraciones que tratan una misma idea."],
    ["Write two English sentences about weaving and two about printing. Mix them up, group them by tool and give each group a heading.",
      "Escribe en inglés dos oraciones sobre el tejido y dos sobre la imprenta. Mézclalas, agrúpalas por herramienta y ponle un título a cada grupo."]],
  5: ["3Ri.14", 38,
    ["Scan for details that answer a question.", "Localiza datos que respondan una pregunta."],
    ["Scan “Orville flew for 12 seconds in 1903. In 1969, two astronauts walked on the Moon.” How long was the flight? Underline the number and unit.",
      "Busca en «Orville flew for 12 seconds in 1903. In 1969, two astronauts walked on the Moon.» ¿Cuánto duró el vuelo? Subraya el número y la unidad."]],
  6: ["3Ri.13", 38,
    ["Tell a factual statement from an opinion.", "Distingue un dato de una opinión."],
    ["Read “Canoes carried food on canals. Travelling by canoe was the most fun.” Label a fact and an opinion in English. Which words give a clue?",
      "Lee «Canoes carried food on canals. Travelling by canoe was the most fun.» Marca en inglés un hecho y una opinión. ¿Qué palabras te dan una pista?"]],
  7: ["3Wc.02", 38,
    ["Plan key ideas before drafting.", "Planea las ideas principales antes de redactar."],
    ["Plan an English museum label for the bell. Jot down the main idea, the event in 1810 and the outcome in 1821. Use the notes to write your label.",
      "Planea una ficha de museo en inglés para la campana. Anota la idea principal, el suceso de 1810 y el resultado de 1821. Usa tus notas para redactarla."]],
};

const firstLanguage: Partial<Record<LabId, Exercise[]>> = {reading, fluency, writing, sentences};
const host = "https://resources.pastpapersacademy.com/resources/curriculum/cambridge/";

export function languageEvidence(lab: LabId, lesson: number, subject: string): CambridgeEvidence | undefined {
  const esl = subject === "english-as-a-second-language";
  const exercise = esl
    ? (lab === "english" ? listening[lesson - 1] : undefined)
    : subject === "english"
      ? lab === "history" ? history[lesson] : (lab === "creature" && lesson === 4 ? recipe : firstLanguage[lab]?.[lesson - 1])
      : undefined;
  if (!exercise) return;
  const [code, page, goal, task] = exercise;
  const syllabus = esl ? "0057" : "0058";
  const version = esl ? "v3.0" : "v2.1";
  const filename = esl ? "0057-English-as-a-Second-Language" : "0058-English";
  return {
    syllabus, stage: Number(code[0]), code, goal, task,
    source: host + filename + "-Curriculum-Framework.pdf#page=" + page,
    section: [
      `Framework ${syllabus} ${version} · PDF p. ${page} · Copy hosted by Past Papers Academy`,
      `Marco curricular ${syllabus} ${version} · PDF pág. ${page} · Copia en Past Papers Academy`,
    ],
  };
}
