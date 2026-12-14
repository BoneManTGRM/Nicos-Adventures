type Pair = [string, string];
type Check = [Pair, Pair, Pair, Pair, 0|1|2];
type Book = { title:Pair; passage:Pair; quiz:[Check,Check] };

// Original paired texts. Within each level a reader can make a second attempt
// with unfamiliar material. Compare the same text and language when tracking pace.
export const books: Book[] = [
  {
    title:["One more sound","Un sonido más"],
    passage:[
      "A cat sat on the sand. He sang a soft song. A big wave came in. Hush! The cat held up one paw. He sang a bit. Then he let the sea sing a bit. It was a song for two.",
      "Un gato se sentó en la arena. Cantó una canción suave. Vino una ola grande. ¡Shhh! El gato levantó una pata. Cantó un poco. Luego dejó que el mar cantara otro poco. Era una canción para dos."
    ],
    quiz:[
      [["What did the cat lift?","¿Qué levantó el gato?"],["His tail","La cola"],["A paw","Una pata"],["A shell","Una concha"],1],
      [["Who sang with the cat?","¿Quién cantó con el gato?"],["A bird","Un ave"],["A mouse","Un ratón"],["The sea","El mar"],2],
    ],
  },{
    title:["A warm gift","Un regalo calientito"],
    passage:[
      "A little fox ran in the snow. She had two red socks in her bag. She saw a cold bird on a log. The fox put one sock on the log. The bird made a warm bed in it.",
      "Una zorra corría por la nieve. Llevaba dos calcetines rojos en su bolsa. Vio un ave con frío sobre un tronco. La zorra puso un calcetín en el tronco. El ave se hizo una cama calientita adentro."
    ],
    quiz:[
      [["How many socks did the fox bring?","¿Cuántos calcetines llevó la zorra?"],["Two","Dos"],["Three","Tres"],["One","Uno"],0],
      [["What became a bed?","¿Qué se convirtió en una cama?"],["A bag","Una bolsa"],["A sock","Un calcetín"],["A leaf","Una hoja"],1],
    ],
  },{
    title:["A letter home","Una carta a casa"],
    passage:[
      "Pip found a note in a book on the Moon. It said, “What does my home look like from up there?” Pip looked up. He saw a blue ball with white swirls. He drew the ball and put the picture in an envelope. Now he had a problem. How could he send a letter all the way to Earth? A little rocket had just landed nearby.",
      "Pip encontró una nota en un libro en la Luna. Decía «¿Cómo se ve mi hogar desde allá arriba?». Pip miró al cielo. Vio una bola azul con remolinos blancos. Dibujó la bola y guardó el dibujo en un sobre. Ahora tenía un problema. ¿Cómo podía enviar una carta hasta la Tierra? Un pequeño cohete acababa de aterrizar cerca de él."
    ],
    quiz:[
      [["Where did Pip find the note?","¿Dónde encontró Pip la nota?"],["In a bag","En una bolsa"],["In a rocket","En un cohete"],["In a book","En un libro"],2],
      [["What could carry the letter home?","¿Qué podría llevar la carta a casa?"],["The rocket","El cohete"],["A pencil","Un lápiz"],["A cloud","Una nube"],0],
    ],
  },{
    title:["The loudest leaf","La hoja más ruidosa"],
    passage:[
      "Rita heard a loud tap and a soft tap. Rain was falling on two leaves. Which leaf made the loud tap? She held a big stone over the small leaf. Only the loud tap was left. Then she held the stone over the big leaf. The soft tap came back. Rita put the stone down and danced to both sounds until the rain stopped.",
      "Rita oyó un sonido fuerte y otro suave. La lluvia caía sobre dos hojas. ¿Cuál hacía el sonido fuerte? Tapó la hoja pequeña con una piedra grande. Solo quedó el sonido fuerte. Luego tapó la hoja grande con la piedra. Volvió el sonido suave. Rita dejó la piedra en el suelo y bailó al ritmo de los dos sonidos hasta que paró la lluvia."
    ],
    quiz:[
      [["What did Rita use to block the rain?","¿Qué usó Rita para tapar la lluvia?"],["A cup","Una taza"],["A stone","Una piedra"],["A stick","Un palo"],1],
      [["Which leaf made the loud tap?","¿Qué hoja hacía el sonido fuerte?"],["The big leaf","La hoja grande"],["The small leaf","La hoja pequeña"],["Neither","Ninguna"],0],
    ],
  },{
    title:["The missing bridge","El puente que faltaba"],
    passage:[
      "Sol carried a map of the woods in her pocket. Every morning she walked to the stream and crossed a bridge made from an old branch. One morning the branch was gone. A storm had carried it away. Sol could jump across the stream, but the ants behind her could not. She looked closely at the map. A little farther up the stream, the two banks were almost touching. Sol led the ants there. She set a flat piece of bark across the narrow gap. The ants walked safely over it. Before going home, Sol drew a tiny new bridge on her map.",
      "Sol llevaba un mapa del bosque en el bolsillo. Cada mañana caminaba hasta el arroyo y cruzaba un puente hecho con una rama vieja. Un día la rama ya no estaba. Una tormenta se la había llevado. Sol podía saltar al otro lado del arroyo, pero las hormigas que venían detrás de ella no podían. Miró bien el mapa. Un poco más arriba, las dos orillas casi se tocaban. Sol guio a las hormigas hasta allí. Puso un trozo plano de corteza sobre el paso angosto. Las hormigas cruzaron sin peligro. Antes de volver a casa, Sol dibujó un puente nuevo en su mapa."
    ],
    quiz:[
      [["What took the old bridge away?","¿Qué se llevó el puente viejo?"],["The ants","Las hormigas"],["A fox","Una zorra"],["A storm","Una tormenta"],2],
      [["Why move upstream?","¿Para qué fueron río arriba?"],["To swim","Para nadar"],["The gap was smaller","El paso era más angosto"],["To find the map","Para buscar el mapa"],1],
    ],
  },{
    title:["A fair jump","Un salto justo"],
    passage:[
      "Nube wanted to know if swinging his arms would help him jump farther. He drew a line in the dry sand. He jumped with his hands on his hips and marked the spot where his feet landed. Then he took a running start, swung his arms and jumped again. This time he went much farther! His friend wondered if the run had helped, too. They decided to try again. Now Nube started both jumps with his feet still on the line. He only changed what he did with his arms. The second pair of footprints was closer together, but the arm swing still helped.",
      "Nube quería saber si mover los brazos le ayudaba a saltar más lejos. Trazó una línea en la arena seca. Saltó con las manos en la cintura y marcó el lugar donde cayeron sus pies. Después tomó vuelo, movió los brazos y volvió a saltar. ¡Esta vez llegó mucho más lejos! Su amiga se preguntó si la carrera también le había ayudado. Decidieron repetir la prueba. Ahora Nube empezó ambos saltos con los pies quietos sobre la línea. Solo cambió lo que hizo con sus brazos. Las dos nuevas marcas quedaron más cerca una de otra, pero mover los brazos sí ayudó."
    ],
    quiz:[
      [["Where did Nube draw a line?","¿Dónde trazó Nube la línea?"],["In dry sand","En arena seca"],["On a wall","En una pared"],["In snow","En la nieve"],0],
      [["How did Nube make the test fair?","¿Cómo hizo Nube una prueba más justa?"],["He moved the line","Movió la línea"],["He ran faster","Corrió más rápido"],["He changed only his arm movement","Solo cambió el movimiento de los brazos"],2],
    ],
  },
];

export function readingScore(wordCount:number, errors:number[], seconds:number){
  const missed = new Set(errors.filter(i=>Number.isInteger(i)&&i>=0&&i<wordCount)).size;
  const right = wordCount - missed;
  return {
    missed,right,
    accuracy:wordCount>0 ? Math.round(100*right/wordCount) : null,
    rate:seconds>=1 && wordCount>0 ? Math.round(60*right/seconds) : null,
  };
}
