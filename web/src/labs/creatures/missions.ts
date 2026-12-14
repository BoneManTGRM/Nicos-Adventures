import type { Pair } from "./species";

// The mission index is the best helper's species ID. Choices are also species IDs.
export const missions: readonly {
  title: Pair;
  task: Pair;
  win: Pair;
  choices: readonly [number, number, number];
}[] = [
  {
    title: ["Waterfall selfie", "Foto en la cascada"],
    task: [
      "Nico needs a flying camera that can pause in midair, then back up to fit the whole waterfall. Who can help?",
      "Nico necesita una cámara que vuele, se detenga en el aire y retroceda para captar toda la cascada. ¿Quién ayuda?",
    ],
    win: [
      "A hummingbird can stay in one spot by beating its wings in a figure eight. It can fly backward too!",
      "El colibrí mueve las alas en forma de ocho para quedarse en el mismo lugar. ¡También vuela hacia atrás!",
    ],
    choices: [0, 4, 7],
  },
  {
    title: ["The invisible tent", "La tienda invisible"],
    task: [
      "Shy deer spot Nico’s square tent. Who could help disguise its straight edges among the leaves?",
      "Los venados huyen al ver la tienda de Nico. ¿Quién puede ocultar sus bordes rectos entre las hojas?",
    ],
    win: [
      "Copy the uneven edge of a leaf-tailed gecko’s tail. Matching shapes as well as colors helps a disguise work.",
      "Copia el borde irregular de la cola del geco. Imitar tanto la forma como el color de las hojas mejora el camuflaje.",
    ],
    choices: [5, 10, 1],
  },
  {
    title: ["Blackout in the cave", "Apagón en la cueva"],
    task: [
      "The cave lights go out! Who can guide a tiny drone around rocks by listening for sounds that bounce back?",
      "¡Se apaga la luz de la cueva! ¿Quién puede guiar un dron entre las rocas al oír los sonidos que rebotan?",
    ],
    win: [
      "Many bats send out calls. The echoes that bounce off rocks tell the bats where to turn, even in the dark.",
      "Muchos murciélagos emiten sonidos. Los ecos que rebotan en las rocas les indican dónde girar hasta en la oscuridad.",
    ],
    choices: [11, 2, 3],
  },
  {
    title: ["Xochimilco dive", "Buceo en Xochimilco"],
    task: [
      "A baby fish is lost among the roots. Who can search underwater while breathing through feathery gills?",
      "Un pececito se perdió entre las raíces. ¿Quién puede buscarlo bajo el agua y respirar por branquias con penachos?",
    ],
    win: [
      "An axolotl keeps its feathery gills even as a grown-up. It can get oxygen from water while it explores.",
      "El ajolote conserva sus branquias incluso de adulto. Mientras explora, puede obtener oxígeno del agua.",
    ],
    choices: [8, 9, 3],
  },
  {
    title: ["The slippery pearl", "La perla resbalosa"],
    task: [
      "A pearl rolls under a reef. Whose arms could inspire a soft tool that reaches in and grips it?",
      "Una perla rueda bajo un arrecife. ¿Qué brazos podemos copiar para hacer una pinza suave que la sujete?",
    ],
    win: [
      "An octopus bends its arms into gaps. Rows of suckers help it hold on, like little suction cups on a tool.",
      "El pulpo dobla sus brazos para entrar en grietas. Sus filas de ventosas nos dan una idea para sujetar la perla.",
    ],
    choices: [4, 0, 10],
  },
  {
    title: ["Reef signal", "Señal del arrecife"],
    task: [
      "Nico’s swimming robot needs a short pulse of electricity to send a signal. Whose power could inspire it?",
      "El robot nadador de Nico necesita un pulso eléctrico corto para enviar una señal. ¿Qué poder le sirve de modelo?",
    ],
    win: [
      "An electric ray makes pulses in special organs. Nico’s robot sends signals, but the ray uses jolts to catch fish.",
      "La raya produce pulsos en órganos especiales. El robot envía señales y la raya usa sus descargas para atrapar peces.",
    ],
    choices: [7, 5, 1],
  },
  {
    title: ["The frog concert", "Concierto de ranas"],
    task: [
      "Nico wants to record frogs from the air. Whose wings would make the least noise over the pond?",
      "Nico quiere grabar a las ranas desde el aire. ¿Qué alas harían menos ruido al volar sobre el estanque?",
    ],
    win: [
      "Tiny fringes on a barn owl’s feathers soften the sound of moving air. Now the frogs can be the stars!",
      "Los flecos de las plumas de la lechuza reducen el ruido del aire. ¡Así se escucha mejor el concierto!",
    ],
    choices: [9, 11, 6],
  },
  {
    title: ["Snowy tracks", "Huellas en la nieve"],
    task: [
      "Follow the trail of a lost cub across deep, soft snow. Who can hop along on wide, furry feet?",
      "Sigue las huellas de un osito perdido en la nieve profunda. ¿Quién puede saltar con patas anchas y peludas?",
    ],
    win: [
      "A snowshoe hare’s big feet spread its weight over more snow. Stiff hairs along the edges make each step wider.",
      "Las patas de la liebre reparten su peso sobre más nieve. Los pelos duros de los bordes ensanchan cada pisada.",
    ],
    choices: [7, 8, 4],
  },
  {
    title: ["Cliff crossing", "Cruce del risco"],
    task: [
      "A young goat is stuck on a rocky ledge. Who can show it how to balance by spreading the toes of each hoof?",
      "Un cabrito quedó en un risco. ¿Quién le enseña a mantener el equilibrio separando los dedos de sus pezuñas?",
    ],
    win: [
      "Each mountain goat hoof has two toes that can spread apart. Soft pads underneath help the goat grip the rock.",
      "Cada pezuña de la cabra de montaña tiene dos dedos que se separan. Las almohadillas la ayudan a agarrarse a la roca.",
    ],
    choices: [3, 8, 5],
  },
  {
    title: ["A squeak in the sand", "Chillido en la arena"],
    task: [
      "A desert mouse squeaks underground. Who could use huge ears to find its tunnel without digging?",
      "Un ratoncito chilla bajo la arena. ¿Quién podría usar sus enormes orejas para encontrar el túnel sin cavar?",
    ],
    win: [
      "A fennec fox’s ears pick up sounds under the sand. Those same ears help it lose heat in a cool breeze.",
      "Las orejas del fénec captan sonidos bajo la arena. Esas mismas orejas lo ayudan a liberar calor con la brisa fresca.",
    ],
    choices: [1, 9, 0],
  },
  {
    title: ["A cup of cloud", "Una taza de nube"],
    task: [
      "No rain at camp, but fog rolls over the dunes. Who could show Nico how to catch water for a seedling?",
      "No llueve en el campamento, pero hay niebla en las dunas. ¿Quién le enseña a Nico a juntar agua para una plantita?",
    ],
    win: [
      "Some Namib beetles catch drops of fog on their backs. A sloping roof could guide drops into a cup for the plant.",
      "Algunos escarabajos del Namib atrapan gotas de niebla en el lomo. Un techo inclinado podría llevarlas a una taza.",
    ],
    choices: [10, 2, 6],
  },
  {
    title: ["Dune detectives", "Detectives de dunas"],
    task: [
      "Nico spots a sideways trail up a steep dune. Who could follow it without wings or feet?",
      "Nico ve un rastro que sube de lado por una duna empinada. ¿Quién podría seguirlo sin alas ni patas?",
    ],
    win: [
      "A sidewinder travels sideways. On steep dunes it keeps more of its body on the sand so it slips less.",
      "Este crótalo avanza de lado. En las dunas empinadas apoya una mayor parte del cuerpo en la arena y resbala menos.",
    ],
    choices: [6, 2, 11],
  },
];
