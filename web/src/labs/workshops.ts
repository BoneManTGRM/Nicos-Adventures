import {lazy} from "react";
import planet from "../assets/atlas/nl-nico-planet.webp";
import creature from "../assets/atlas/nl-nico-creature.webp";
import camera from "../assets/atlas/nl-nico-camera.webp";
import sound from "../assets/atlas/nl-nico-sound.webp";
import gravity from "../assets/atlas/nl-nico-gravity.webp";
import drawbot from "../assets/atlas/nl-nico-drawbot.webp";
import light from "../assets/atlas/nl-nico-light.webp";
import stars from "../assets/atlas/nl-nico-stars.webp";
import moon from "../assets/atlas/nl-nico-moon.webp";
import clock from "../assets/atlas/nl-nico-clock.webp";
import fractions from "../assets/atlas/nl-nico-fractions.webp";
import reading from "../assets/atlas/nl-nico-reading.webp";
import plants from "../assets/atlas/nl-nico-plants.webp";
import water from "../assets/atlas/nl-nico-water.webp";
import numbers from "../assets/atlas/nl-nico-numbers.webp";
import measure from "../assets/atlas/nl-nico-measure.webp";
import calendar from "../assets/atlas/nl-nico-calendar.webp";
import graphs from "../assets/atlas/nl-nico-graphs.webp";
import sentences from "../assets/atlas/nl-nico-sentences.webp";
import map from "../assets/atlas/nl-nico-map.webp";
import body from "../assets/atlas/nl-nico-body.webp";
import globe from "../assets/atlas/nl-nico-globe.webp";
import science from "../assets/atlas/nl-nico-science.webp";
import microscope from "../assets/atlas/nl-nico-microscope.webp";
import fluency from "../assets/atlas/nl-nico-fluency.webp";
import english from "../assets/atlas/nl-nico-english.webp";
import money from "../assets/atlas/nl-nico-money.webp";
import writing from "../assets/atlas/nl-nico-writing.webp";
import history from "../assets/atlas/nl-nico-history.webp";

import clouds from "../assets/atlas/nl-nico-clouds.webp";
import blackhole from "../assets/atlas/nl-nico-blackhole.webp";
import periodic from "../assets/atlas/nl-nico-periodic.webp";

export const workshops = [
  {
    id: "periodic", topic: "science", art: periodic, Panel: lazy(() => import("./Periodic")),
    title: ["Periodic Table", "Tabla periódica"],
    hint: ["Solve picture clues and build atoms.", "Resuelve pistas y arma átomos."],
    together: ["Find hydrogen and oxygen. How many atoms are in one water molecule?", "Busca hidrógeno y oxígeno. ¿Cuántos átomos hay en una molécula de agua?"],
  },
  {
    id: "blackhole", topic: "science", art: blackhole, Panel: lazy(() => import("./BlackHole")),
    title: ["Black Hole Simulator", "Simulador de agujeros negros"],
    hint: ["Launch a star, bend light and race two clocks.", "Lanza una estrella, desvía la luz y compara dos relojes."],
    together: ["Take turns choosing a launch speed. Can the other person predict where the star will go?",
      "Túrnense para elegir la velocidad de salida. ¿Puede la otra persona predecir adónde irá la estrella?"],
  },
  {
    id: "clouds", topic: "science", art: clouds, Panel: lazy(() => import("./Clouds")),
    title: ["Clouds & Atmosphere", "Nubes y atmósfera"],
    hint: ["Make a cloud and explore five layers of sky.", "Crea una nube y explora cinco capas del cielo."],
    together: ["Describe a cloud without saying its name. Can your partner find it in the guide?",
      "Describe una nube sin decir su nombre. ¿Puede tu compañero encontrarla en la guía?"],
  },
  {
    id: "body", topic: "science", art: body, Panel: lazy(() => import("./Body")),
    title: ["Human Body 3D", "El cuerpo en 3D"],
    hint: ["Turn the body and look inside.", "Gira el cuerpo y mira por dentro."],
    together: ["Find your heartbeat. What else is working while you rest?", "Busca tu pulso. ¿Qué más funciona mientras descansas?"],
  },
  {
    id: "globe", topic: "world", art: globe, Panel: lazy(() => import("./Globe")),
    title: ["World Explorer", "Explora el mundo"],
    hint: ["Spin Earth and find a capital.", "Gira la Tierra y busca una capital."],
    together: ["Choose a flag and give a friend clues to find its country.", "Elige una bandera y da pistas para encontrar su país."],
  },
  {
    id: "science", topic: "science", art: science, Panel: lazy(() => import("./Science")),
    title: ["Science Lab", "Laboratorio de ciencias"],
    hint: ["Build a circuit or balance a lever.", "Arma un circuito o equilibra una palanca."],
    together: ["Predict one change. Try it and explain the result to a partner.", "Predice un cambio. Haz la prueba y explica el resultado."],
  },
  {
    id: "microscope", topic: "science", art: microscope, Panel: lazy(() => import("./Microscope")),
    title: ["Microscope", "Microscopio"],
    hint: ["Explore four real microscope photos.", "Explora cuatro fotos reales al microscopio."],
    together: ["Sketch a detail without naming the object. Can someone identify it?", "Dibuja un detalle sin decir el nombre del objeto. ¿Alguien lo reconoce?"],
  },
  {
    id: "fluency", topic: "words", art: fluency, Panel: lazy(() => import("./Fluency")),
    title: ["Reading Fluency", "Fluidez lectora"],
    hint: ["Read aloud with a partner.", "Lee en voz alta con un compañero."],
    together: ["Trade reader and listener roles. Tell each other what the story means.", "Túrnense para leer y escuchar. Expliquen de qué trata la historia."],
  },
  {
    id: "english", topic: "words", art: english, Panel: lazy(() => import("./English")),
    title: ["English Lab", "Laboratorio de inglés"],
    hint: ["Listen and practice speaking.", "Escucha y practica tu pronunciación."],
    together: ["Take turns saying a word and pointing to a matching picture.", "Túrnense para decir una palabra y señalar la imagen que corresponde."],
  },
  {
    id: "money", topic: "math", art: money, Panel: lazy(() => import("./Money")),
    title: ["Money Lab", "Laboratorio de dinero"],
    hint: ["Shop with pesos and dollars.", "Compra con pesos y dólares."],
    together: ["Take turns being the shopper and the cashier. Check the change together.", "Túrnense para comprar y cobrar. Revisen el cambio juntos."],
  },
  {
    id: "writing", topic: "words", art: writing, Panel: lazy(() => import("./Writing")),
    title: ["Writing Workshop", "Taller de escritura"],
    hint: ["Trace letters and create a book.", "Traza letras e inventa un cuento."],
    together: ["Write the beginning of a story. Ask your partner to invent an ending.", "Escribe el principio de un cuento. Pide a tu compañero que invente el final."],
  },
  {
    id: "history", topic: "world", art: history, Panel: lazy(() => import("./History")),
    title: ["Time Machine", "Máquina del tiempo"],
    hint: ["Travel from dinosaurs to space.", "Viaja de los dinosaurios al espacio."],
    together: ["Pick two events. Tell a friend what changed between them.", "Elige dos sucesos. Explica qué cambió entre los dos."],
  },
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
    id: "map", topic: "world", art: map, Panel: lazy(() => import("./MapLab")),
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
    hint: ["Make power cards inspired by real animals.", "Crea cartas con poderes de animales reales."],
    together: ["Invent a creature in Mix lab. Can your partner find the real animal that inspired its power?",
      "Inventen una criatura en Mezclar. ¿Puede tu compañero encontrar al animal real que inspiró su poder?"],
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

export type Workshop = typeof workshops[number];
export type LabId = Workshop["id"];
