type TextPair = readonly [string, string];
type Find = readonly [x:number, y:number, name:TextPair, discovery:TextPair];
type Visit = {
  // A null year means deep time. Avoid projecting a rounded fossil age onto a single calendar year.
  year: number|null;
  date: TextPair;
  title: TextPair;
  place: TextPair;
  description: TextPair;
  story: TextPair;
  finds: readonly [Find,Find];
  ask: TextPair;
  choices: readonly [TextPair,TextPair,TextPair];
  correct: 0|1|2;
  reason: TextPair;
};

// These are illustrated moments. Dates before 1810 are approximate snapshots.
export const historyTrail:readonly Visit[] = [
  // https://www.nhm.ac.uk/discover/dino-directory/triceratops.html
  {
    year:null,
    date:["About 67 million years ago","Hace unos 67 millones de años"],
    title:["Triceratops","Triceratops"],
    place:["Western North America","Oeste de Norteamérica"],
    description:["A large and a small three-horned dinosaur among ferns by a river.","Dos dinosaurios de tres cuernos entre helechos junto a un río."],
    story:["A Triceratops lowers its head to eat. People will not appear for millions of years. How do we know what this dinosaur ate? Fossils give us clues.",
      "Un triceratops baja la cabeza para comer. Faltan millones de años para que aparezcan los humanos. ¿Cómo sabemos qué comía este dinosaurio? Los fósiles nos dan pistas."],
    finds:[
      [50,63,["A beak","Un pico"],["Its beak could snip off plants. Rows of teeth farther back cut up each bite.","Con el pico podía cortar plantas. Más atrás, varias filas de dientes trituraban cada bocado."]],
      [26,27,["A bony frill","Una gola de hueso"],["See the fan behind its head? This bony shield was part of its skull. A skull can become a fossil.","¿Ves el abanico detrás de su cabeza? Ese escudo de hueso era parte del cráneo. Un cráneo puede convertirse en fósil."]],
    ],
    ask:["Which fossil tells us the most about how it ate?","¿Qué fósil nos dice más sobre cómo comía?"],
    choices:[["A leg bone","Un hueso de la pata"],["A jaw with teeth","Una mandíbula con dientes"],["A footprint","Una huella"]],
    correct:1,
    reason:["Teeth show us how an animal cut up its food. A track tells us more about how it moved.","Los dientes nos muestran cómo cortaba la comida. Una huella nos dice más sobre cómo se movía."],
  },
  // https://egymonuments.gov.eg/archaeological-sites/giza-plateau/
  {
    year:-2550,date:["Around 2550 BCE","Hacia 2550 a. C."],
    title:["Pyramids of Giza","Pirámides de Guiza"],
    place:["Giza, Egypt","Guiza, Egipto"],
    description:["Workers pull a stone on a wooden sled near a pyramid.","Unos trabajadores jalan una piedra en un trineo cerca de una pirámide."],
    story:["In ancient Egypt, teams cut and moved huge stones to build pyramids for kings. One team needed another to bring food, ropes and tools.",
      "En el antiguo Egipto, varios equipos cortaban y movían piedras enormes para construir pirámides para los reyes. Otros llevaban comida, cuerdas y herramientas."],
    finds:[
      [61,80,["Wooden sled","Trineo de madera"],["Ancient Egyptians sometimes pulled heavy loads on sleds. Find the runners under this block.","Los antiguos egipcios a veces jalaban cargas pesadas en trineos. Busca los patines debajo del bloque."]],
      [71,24,["Stone pyramid","Pirámide de piedra"],["Look at the wide base and the tiny tip. The pyramids at Giza were built as royal tombs.","Observa la base ancha y la punta pequeña. Las pirámides de Guiza se construyeron como tumbas para los reyes."]],
    ],
    ask:["What job would the long ropes help the team do?","¿Para qué le servirían al equipo las cuerdas largas?"],
    choices:[["Pull a stone together","Jalar juntos una piedra"],["Read the time","Leer la hora"],["Cook a meal","Cocinar"]],
    correct:0,
    reason:["Several people could pull on the same rope to move a heavy load.","Varias personas podían jalar la misma cuerda para mover una carga pesada."],
  },
  // https://whc.unesco.org/en/list/64/ and the National Museum of the American Indian backstrap loom collection
  {
    year:750,date:["Around 750 CE","Hacia 750 d. C."],
    title:["Maya Tikal","La ciudad maya de Tikal"],
    place:["Petén, Guatemala","Petén, Guatemala"],
    description:["A Maya weaver works near a tall temple surrounded by forest.","Una tejedora maya trabaja cerca de un templo alto rodeado de selva."],
    story:["In the Maya city of Tikal, builders raised tall temples. Weavers passed threads over and under each other to make cloth. Many Maya families still weave today.",
      "En la ciudad maya de Tikal se levantaban templos altos. Para hacer telas, las tejedoras cruzaban hilos por arriba y por abajo. Muchas familias mayas todavía tejen."],
    finds:[
      [55,76,["Backstrap loom","Telar de cintura"],["The weaver ties one end to a tree. A strap goes around her back. Leaning back pulls the threads tight.","La tejedora ata un extremo a un árbol. Una faja rodea su espalda. Al inclinarse hacia atrás, tensa los hilos."]],
      [67,26,["Temple stairs","Escaleras del templo"],["Look for the stairs on the pyramid. The steps lead up to a temple above the trees.","Busca la escalera de la pirámide. Los escalones suben hasta un templo sobre las copas de los árboles."]],
    ],
    ask:["Which object could a weaver use to make a colorful belt?","¿Qué usaría una tejedora para hacer una faja de colores?"],
    choices:[["A sled","Un trineo"],["A canoe","Una canoa"],["A loom","Un telar"]],
    correct:2,
    reason:["A loom holds threads in place so a weaver can make patterns in cloth.","El telar mantiene los hilos en su lugar para que la tejedora forme dibujos en la tela."],
  },
  // https://loc.gov/exhibits/bibles/the-gutenberg-bible.html and UNESCO Memory of the World, Jikji (1377)
  {
    year:1450,date:["Around 1450","Hacia 1450"],
    title:["The printing press","La imprenta"],
    place:["Mainz, Germany","Maguncia, Alemania"],
    description:["A printer selects tiny metal letters beside a large wooden press.","Un impresor elige letras de metal junto a una gran prensa de madera."],
    story:["In Europe, Johannes Gutenberg developed a way to print many pages with reusable metal letters. Printers in Korea had used movable metal letters even earlier.",
      "En Europa, Johannes Gutenberg desarrolló una forma de imprimir muchas páginas con letras de metal que se podían volver a usar. En Corea ya se usaban letras móviles de metal desde antes."],
    finds:[
      [26,86,["Movable type","Letras móviles"],["Each little piece carries a raised letter. Arrange the pieces in rows to make words. Rearrange them to make a new page.","Cada pieza lleva una letra en relieve. Al formar filas se arman palabras. Al cambiar el orden se crea otra página."]],
      [77,36,["A giant screw","Un tornillo gigante"],["The screw pushes down a flat board. Pressure transfers ink from the raised letters to the paper.","El tornillo empuja una tabla hacia abajo. La presión pasa la tinta de las letras al papel."]],
    ],
    ask:["How could the printer make a second copy of a page?","¿Cómo podía el impresor hacer otra copia de la misma página?"],
    choices:[["Mix up all the letters","Revolver todas las letras"],["Ink the same letters again","Volver a poner tinta en las mismas letras"],["Remove every letter","Quitar todas las letras"]],
    correct:1,
    reason:["Keeping the letters in the same order let the printer copy the page again on a fresh sheet.","Al conservar el orden de las letras podía imprimir otra copia en una hoja nueva."],
  },
  // https://lugares.inah.gob.mx/es/pagina-de-elemento/1763
  {
    year:1500,date:["Around 1500","Hacia 1500"],
    title:["Tenochtitlan","Tenochtitlan"],
    place:["Valley of Mexico","Valle de México"],
    description:["A canoe carries vegetables between garden plots and the island city.","Una canoa lleva verduras entre parcelas y la ciudad en la isla."],
    story:["The Mexica built their capital on an island in a lake. Canoes traveled along canals. Raised roads linked the city to the shore. Mexico City stands here today.",
      "Los mexicas construyeron su capital en una isla de un lago. Las canoas recorrían canales. Las calzadas unían la ciudad con la orilla. Hoy aquí está la Ciudad de México."],
    finds:[
      [31,72,["Canoe","Canoa"],["The boat is full of food. A paddler could take a whole load to market along the water.","La canoa va llena de alimentos. Con un remo se podía llevar toda la carga al mercado por el agua."]],
      [81,62,["Chinampas","Chinampas"],["Farmers built long plots in the shallow lake with mud and plant matter. Water in the canals helped crops grow.","En la parte poco profunda del lago, los agricultores formaban parcelas largas con lodo y plantas. El agua de los canales ayudaba a los cultivos."]],
    ],
    ask:["You have vegetables to deliver down a canal. What do you take?","Tienes que llevar verduras por un canal. ¿En qué las transportas?"],
    choices:[["A canoe","Una canoa"],["A printing press","Una imprenta"],["A loom","Un telar"]],
    correct:0,
    reason:["Canoes carried goods on the water. People could walk along the raised roads.","Las canoas llevaban productos por el agua. La gente podía caminar por las calzadas."],
  },
  // https://www.oaxaca.gob.mx/sego/ccx-aniversario-del-inicio-de-independencia-de-mexico/
  {
    year:1810,date:["September 16, 1810","16 de septiembre de 1810"],
    title:["Grito de Dolores","El Grito de Dolores"],
    place:["Dolores, Guanajuato","Dolores, Guanajuato"],
    description:["Neighbors gather near a church with a bell tower as the sun rises.","Al amanecer, la gente se reúne cerca de una iglesia con un campanario."],
    story:["Early that morning, Miguel Hidalgo called people together in Dolores. His call helped start the struggle for Mexico’s independence. Mexico became independent in 1821.",
      "Esa madrugada, Miguel Hidalgo reunió a la gente en Dolores. Su llamado ayudó a iniciar la lucha por la Independencia de México. México logró su independencia en 1821."],
    finds:[
      [72,27,["Church bell","Campana"],["A bell could call many neighbors at once. Imagine hearing it from the far side of town.","Una campana podía llamar a muchos vecinos a la vez. Imagina escucharla desde el otro lado del pueblo."]],
      [35,68,["The gathering","La reunión"],["People could share what they heard with others. Many people helped the movement spread to more towns.","La gente podía contarles a otras personas lo que escuchó. Muchas personas ayudaron a que el movimiento llegara a más pueblos."]],
    ],
    ask:["What began in 1810?","¿Qué comenzó en 1810?"],
    choices:[["The first Moon walk","La primera caminata lunar"],["The building of Tikal","La construcción de Tikal"],["Mexico’s struggle for independence","La lucha por la Independencia de México"]],
    correct:2,
    reason:["The call came in 1810. Count on 11 years to reach 1821, the year Mexico gained independence.","El llamado fue en 1810. Suma 11 años para llegar a 1821, cuando México logró su independencia."],
  },
  // https://www.nps.gov/places/000/first-flight-landing.htm
  {
    year:1903,date:["December 17, 1903","17 de diciembre de 1903"],
    title:["The Wright Flyer","El avión de los Wright"],
    place:["North Carolina, USA","Carolina del Norte, EE. UU."],
    description:["A pilot lies on the lower wing of a flying machine above sandy dunes.","Un piloto va acostado en el ala inferior de un avión sobre dunas de arena."],
    story:["Orville and Wilbur Wright tested a plane with an engine. On the first flight that morning, Orville flew for 12 seconds. He went about 37 meters.",
      "Orville y Wilbur Wright probaron un avión con motor. En el primer vuelo de esa mañana, Orville voló durante 12 segundos. Recorrió unos 37 metros."],
    finds:[
      [29,28,["Two wings","Dos alas"],["One wing sits above the other. As the plane moves, air flowing around the wings helps lift it.","Un ala está encima de la otra. Al avanzar el avión, el aire que pasa alrededor de las alas ayuda a elevarlo."]],
      [56,45,["The pilot","El piloto"],["Look closely. Orville lay flat on the lower wing and used the controls to guide the plane.","Fíjate bien. Orville iba acostado sobre el ala inferior y usaba los controles para dirigir el avión."]],
    ],
    ask:["How long did the first flight that morning last?","¿Cuánto duró el primer vuelo de esa mañana?"],
    choices:[["12 hours","12 horas"],["12 seconds","12 segundos"],["12 minutes","12 minutos"]],
    correct:1,
    reason:["Try counting 12 seconds aloud. That was enough time to travel about 37 meters.","Intenta contar 12 segundos en voz alta. En ese tiempo recorrió unos 37 metros."],
  },
  // https://www.nasa.gov/wp-content/uploads/static/history/alsj/a11/a11ov.html
  {
    year:1969,date:["July 1969","Julio de 1969"],
    title:["Apollo 11","Apolo 11"],
    place:["Sea of Tranquility, Moon","Mar de la Tranquilidad, Luna"],
    description:["An astronaut examines the dusty lunar surface near a bootprint and a landing craft.","Un astronauta examina el polvo lunar cerca de una huella y un módulo lunar."],
    story:["Neil Armstrong and Buzz Aldrin walked on the Moon. Michael Collins flew around it in another spacecraft. All three returned to Earth.",
      "Neil Armstrong y Buzz Aldrin caminaron en la Luna. Michael Collins dio vueltas a su alrededor en otra nave. Los tres volvieron a la Tierra."],
    finds:[
      [62,79,["Bootprint","Huella de bota"],["The Moon has no rain or wind like Earth’s to wash away or cover these tracks. They can last a very long time.","En la Luna no hay lluvia ni viento como en la Tierra que borren o cubran esas huellas. Pueden durar muchísimo tiempo."]],
      [81,32,["Lunar lander","Módulo lunar"],["The lander was called Eagle. Its upper half lifted off to take the two astronauts back to Collins.","El módulo se llamaba Eagle, que significa águila. La parte de arriba despegó para reunir a los dos astronautas con Collins."]],
    ],
    ask:["Why could a bootprint stay in the dust for so long?","¿Por qué puede durar tanto una huella en el polvo lunar?"],
    choices:[["No rain washes it away","No hay lluvia que la borre"],["The dust is sticky glue","El polvo es pegamento"],["The astronauts draw it every day","Los astronautas la dibujan a diario"]],
    correct:0,
    reason:["On Earth, rain can erase a track in sand. On the Moon there is no rain to do that.","En la Tierra, la lluvia puede borrar una huella en la arena. En la Luna no llueve."],
  },
];

export function historyDistance(a:number,b:number,es:boolean) {
  const first=historyTrail[Math.min(a,b)], last=historyTrail[Math.max(a,b)];
  if (first===last) return es?"El mismo momento":"Same moment";
  if(first.year===null||last.year===null)return es?"Unos 67 millones de años":"About 67 million years";
  // BCE 1 is followed directly by CE 1.
  const gap=last.year-first.year-(first.year<0 && last.year>0 ? 1 : 0);
  const rounded=first.year<1810;
  const value=gap.toLocaleString(es?"es-MX":"en-US");
  return es?(rounded?"Unos ":"")+value+" años":(rounded?"About ":"")+value+" years";
}

export function firstReversal(order:readonly number[]) {
  return order.findIndex((item,i)=>i>0 && order[i-1]>item);
}

// Deterministic, distinct four-scene packs. Every scene appears in the first two rounds.
export const timePacks=[
  [7,0,4,1],[5,3,6,2],[6,2,0,7],[4,1,5,2],[3,7,2,4],[1,6,0,5],
] as const;
