// Only the name and power belong to the fantasy creature. The rest describes
// its real animal inspiration. Answer positions are zero-based in both languages.
export type Pair = readonly [string, string];
export type Species = {
  name: string;
  animal: Pair;
  power: Pair;
  fact: Pair;
  trade: Pair;
  question: Pair;
  options: readonly [Pair, Pair, Pair];
  correct: number;
  explain: Pair;
  source: string;
  url: string;
};

export const species: readonly Species[] = [
  {
    name: "Solumi",
    animal: ["Hummingbird", "Colibrí"],
    power: ["Solar Hover", "Vuelo solar"],
    fact: [
      "A hummingbird sweeps its wings in a figure eight to hover in one spot.",
      "El colibrí dibuja un ocho con las alas para quedarse en el aire en un solo lugar.",
    ],
    trade: [
      "It can even fly backward to pull its bill out of a flower.",
      "Hasta puede volar hacia atrás para sacar el pico de una flor.",
    ],
    question: [
      "A flower has no place to land. How can a hummingbird sip its nectar?",
      "En una flor no hay dónde posarse. ¿Cómo puede el colibrí tomar su néctar?",
    ],
    options: [
      ["Fold both wings", "Doblar las dos alas"],
      ["Hover by the flower", "Flotar en el aire junto a ella"],
      ["Glide right past it", "Pasar de largo planeando"],
    ],
    correct: 1,
    explain: [
      "Its wings keep moving while its beak stays in the flower. Trace a sideways 8 with your finger!",
      "Mueve las alas mientras deja el pico en la flor. ¡Traza un 8 acostado con el dedo!",
    ],
    source: "Arizona State University",
    url: "https://askabiologist.asu.edu/life-hummingbird",
  },
  {
    name: "Musgato",
    animal: ["Leaf-tailed gecko", "Geco cola de hoja"],
    power: ["Forest Cloak", "Manto del bosque"],
    fact: [
      "Some geckos have a flat tail that looks like a dry leaf. This disguise is called camouflage.",
      "La cola plana de algunos gecos parece una hoja seca. Este disfraz se llama camuflaje.",
    ],
    trade: [
      "Even the gaps in the edge of the tail can look like bites taken out of a leaf.",
      "Hasta los huecos del borde de la cola parecen mordidas en una hoja.",
    ],
    question: [
      "Where would a bird have the most trouble spotting a brown, leaf-shaped tail?",
      "¿Dónde le costaría más a un ave ver una cola café con forma de hoja?",
    ],
    options: [
      ["On a smooth white rock", "En una roca blanca y lisa"],
      ["On a bright red flower", "En una flor roja brillante"],
      ["In a pile of dry leaves", "Entre hojas secas"],
    ],
    correct: 2,
    explain: [
      "Both the color and the outline match the leaves. The bird may see a leaf instead of a tail!",
      "El color y la forma se parecen a los de las hojas. ¡El ave podría confundir la cola con una hoja!",
    ],
    source: "Smithsonian’s National Zoo",
    url: "https://nationalzoo.si.edu/animals/phantastic-leaf-tailed-gecko",
  },
  {
    name: "Veluma",
    animal: ["Bat", "Murciélago"],
    power: ["Moon Echo", "Eco lunar"],
    fact: [
      "Many bats make high calls and listen for echoes to find bugs. This is echolocation.",
      "Muchos murciélagos lanzan sonidos agudos y ubican insectos por el eco. Es la ecolocalización.",
    ],
    trade: [
      "Most of those calls are too high for our ears. A bat can speed them up as it nears a bug.",
      "Son sonidos tan agudos que casi nunca los oímos. Cerca del insecto se repiten más rápido.",
    ],
    question: [
      "A bat hears two echoes from one call. Which moth sent back the first echo?",
      "Un murciélago oye dos ecos de un solo sonido. ¿Qué polilla devolvió el primer eco?",
    ],
    options: [
      ["The closer moth", "La más cercana"],
      ["The farther moth", "La más lejana"],
      ["The brighter moth", "La más brillante"],
    ],
    correct: 0,
    explain: [
      "Sound travels to the moth and back. A shorter trip takes less time, even in the dark.",
      "El sonido va hasta la polilla y vuelve. Un viaje más corto tarda menos, incluso a oscuras.",
    ],
    source: "National Park Service",
    url: "https://www.nps.gov/subjects/bats/echolocation.htm",
  },
  {
    name: "Coraluz",
    animal: ["Axolotl", "Ajolote"],
    power: ["Bubble Bloom", "Flor de burbujas"],
    fact: [
      "The feathery tufts outside an axolotl’s head are gills. They take oxygen from water.",
      "Los penachos a los lados de la cabeza del ajolote son branquias. Toman oxígeno del agua.",
    ],
    trade: [
      "This Mexican salamander keeps its gills as it grows up. It has lungs too!",
      "Esta salamandra mexicana conserva sus branquias al crecer. ¡También tiene pulmones!",
    ],
    question: [
      "An axolotl rests underwater. Which part can take in oxygen as water flows over it?",
      "Un ajolote descansa bajo el agua. ¿Qué parte toma oxígeno al pasar el agua sobre ella?",
    ],
    options: [
      ["Its eyes", "Los ojos"],
      ["Its lungs", "Los pulmones"],
      ["Its feathery gills", "Las branquias con penachos"],
    ],
    correct: 2,
    explain: [
      "Water carries oxygen you cannot see. The gills pick it up. The lungs use air.",
      "El agua lleva oxígeno que no se ve. Las branquias lo captan. Los pulmones usan aire.",
    ],
    source: "San Diego Zoo",
    url: "https://animals.sandiegozoo.org/animals/axolotl",
  },
  {
    name: "Inkora",
    animal: ["Octopus", "Pulpo"],
    power: ["Tidal Grip", "Abrazo de marea"],
    fact: [
      "An octopus has rows of suckers on its arms. They grip food and even taste what they touch.",
      "El pulpo tiene filas de ventosas en los brazos. Sujetan su comida y saborean lo que tocan.",
    ],
    trade: [
      "Imagine tasting lunch with your hands. An octopus can do that with all eight arms!",
      "Imagina saborear la comida con las manos. ¡El pulpo lo hace con sus ocho brazos!",
    ],
    question: [
      "A crab hides in a dark crack. How could an octopus tell a crab from a pebble there?",
      "Un cangrejo se esconde en una grieta oscura. ¿Cómo lo distinguiría un pulpo de una piedrita?",
    ],
    options: [
      ["Taste it with a sucker", "Probarlo con una ventosa"],
      ["Squirt ink over it", "Cubrirlo de tinta"],
      ["Change skin color", "Cambiar de color"],
    ],
    correct: 0,
    explain: [
      "One arm can reach inside, taste the crab with its suckers and hold on. No light needed!",
      "Puede meter un brazo, saborear al cangrejo con las ventosas y sujetarlo. ¡No necesita luz!",
    ],
    source: "Monterey Bay Aquarium",
    url: "https://www.montereybayaquarium.org/animals-the-ocean/animals-a-to-z/cephalopods",
  },
  {
    name: "Voltala",
    animal: ["Electric ray", "Raya eléctrica"],
    power: ["Reef Spark", "Chispa de coral"],
    fact: [
      "Special organs in an electric ray make a jolt of electricity that can stun a nearby fish.",
      "La raya eléctrica tiene órganos que producen una descarga capaz de aturdir a un pez cercano.",
    ],
    trade: [
      "A Pacific electric ray can rest under sand by day and hunt above the seafloor at night.",
      "La raya eléctrica del Pacífico puede descansar bajo la arena de día y cazar de noche.",
    ],
    question: [
      "A ray waits for a fish to swim close. How does a jolt help it catch the fish?",
      "Una raya espera a que se acerque un pez. ¿Cómo le ayuda una descarga a atraparlo?",
    ],
    options: [
      ["It lights up the sea", "Ilumina el mar"],
      ["It stuns the fish briefly", "Aturde al pez por un momento"],
      ["It hides the ray in sand", "Esconde a la raya en la arena"],
    ],
    correct: 1,
    explain: [
      "A stunned fish has trouble swimming away. That gives the ray time to catch it.",
      "A un pez aturdido le cuesta nadar para escapar. Así la raya tiene tiempo de atraparlo.",
    ],
    source: "Monterey Bay Aquarium",
    url: "https://www.montereybayaquarium.org/animals-the-ocean/animals-a-to-z/pacific-electric-ray",
  },
  {
    name: "Nivaro",
    animal: ["Barn owl", "Lechuza"],
    power: ["Whisper Wing", "Ala de susurro"],
    fact: [
      "Tiny fringes on a barn owl’s feathers soften the sound of air passing over its wings.",
      "Los flecos de las plumas de la lechuza reducen el ruido del aire al pasar por sus alas.",
    ],
    trade: [
      "Its big wings help it fly slowly. That makes it even harder to hear coming.",
      "Sus alas grandes le permiten volar despacio. Así es aún más difícil oírla llegar.",
    ],
    question: [
      "A mouse hears danger before it sees it. Which flight gives the mouse the least warning?",
      "Un ratón oye el peligro antes de verlo. ¿Qué vuelo sería más difícil de detectar?",
    ],
    options: [
      ["A noisy flap", "Un aleteo ruidoso"],
      ["A slow, quiet glide", "Un planeo lento y silencioso"],
      ["A dive with a loud call", "Una bajada con un grito"],
    ],
    correct: 1,
    explain: [
      "The owl’s soft wing sounds give the mouse fewer clues that a hunter is near.",
      "Si las alas apenas suenan, el ratón tiene menos pistas de que se acerca una lechuza.",
    ],
    source: "Audubon",
    url: "https://www.audubon.org/news/how-do-barn-owls-fly-so-silently",
  },
  {
    name: "Brinumi",
    animal: ["Snowshoe hare", "Liebre americana"],
    power: ["Frost Hop", "Salto de escarcha"],
    fact: [
      "A snowshoe hare’s wide back feet spread its weight over more snow, so it sinks less.",
      "Las patas traseras anchas de la liebre reparten su peso sobre más nieve y se hunde menos.",
    ],
    trade: [
      "Stiff hairs along the edges of its feet make each snowy step even wider.",
      "Los pelos rígidos de las orillas de sus patas hacen que cada pisada sea aún más ancha.",
    ],
    question: [
      "Two toy robots weigh the same. Which feet will help a robot sink least in soft snow?",
      "Dos robots de juguete pesan lo mismo. ¿Con qué pies se hundirá menos un robot en la nieve?",
    ],
    options: [
      ["Wide, flat feet", "Pies anchos y planos"],
      ["Thin, pointed feet", "Pies delgados y puntiagudos"],
      ["Tiny round feet", "Pies pequeños y redondos"],
    ],
    correct: 0,
    explain: [
      "Wide feet share the push across more snow. Each little patch has less weight to hold.",
      "Los pies anchos reparten el peso sobre más nieve. A cada parte le toca sostener menos.",
    ],
    source: "National Park Service",
    url: "https://www.nps.gov/articles/snowshoe-hare.htm",
  },
  {
    name: "Rocarlo",
    animal: ["Mountain goat", "Cabra de montaña"],
    power: ["Summit Lock", "Agarre de cumbre"],
    fact: [
      "A mountain goat’s hoof splits into two toes. Soft pads underneath grip uneven rocks.",
      "Cada pezuña de la cabra de montaña tiene dos dedos. Sus almohadillas se agarran a las rocas.",
    ],
    trade: [
      "The two toes can spread apart to help the goat balance on a narrow ledge.",
      "Los dos dedos pueden separarse para ayudar a la cabra a mantener el equilibrio.",
    ],
    question: [
      "Your climbing robot slips on bumpy rock. What could you copy from a mountain goat?",
      "Tu robot se resbala al trepar por una roca irregular. ¿Qué copiarías de una cabra de montaña?",
    ],
    options: [
      ["A smooth metal foot", "Un pie liso de metal"],
      ["One hard, round wheel", "Una rueda dura y redonda"],
      ["Two toes with soft pads", "Dos dedos con almohadillas"],
    ],
    correct: 2,
    explain: [
      "The toes can spread and the pads bend around bumps. More of the foot can grip the rock.",
      "Los dedos se separan y las almohadillas se adaptan a los bultos. Así el pie se agarra mejor.",
    ],
    source: "National Park Service",
    url: "https://www.nps.gov/articles/mountain-goats.htm",
  },
  {
    name: "Dunalí",
    animal: ["Fennec fox", "Zorro fénec"],
    power: ["Desert Breeze", "Brisa del desierto"],
    fact: [
      "A fennec fox can lose extra body heat through its huge ears when the air is cooler.",
      "El zorro fénec puede liberar calor por sus enormes orejas cuando el aire está más fresco.",
    ],
    trade: [
      "Those same ears help it hear small animals moving under the sand.",
      "Con esas mismas orejas oye a los animalitos que se mueven bajo la arena.",
    ],
    question: [
      "A warm fox runs into a cool breeze. Which ears expose the most skin to cool air?",
      "Un zorro acalorado siente una brisa fresca. ¿Qué orejas exponen más piel al aire?",
    ],
    options: [
      ["Big, wide ears", "Grandes y anchas"],
      ["Tiny, round ears", "Chiquitas y redondas"],
      ["Ears tucked into fur", "Escondidas entre el pelo"],
    ],
    correct: 0,
    explain: [
      "More skin touches the cool air. That gives heat more places to pass from the fox to the air.",
      "Más piel de la oreja toca el aire fresco. Así el calor tiene más espacio para salir.",
    ],
    source: "San Diego Zoo",
    url: "https://animals.sandiegozoo.org/animals/fennec-fox",
  },
  {
    name: "Rocíno",
    animal: ["Namib beetle", "Escarabajo namibio"],
    power: ["Mist Catcher", "Atrapaniebla"],
    fact: [
      "Some Namib beetles collect tiny drops of water from fog on their backs and drink them.",
      "En el desierto del Namib, unos escarabajos juntan gotas de niebla en el lomo y se las beben.",
    ],
    trade: [
      "A beetle can find a drink on a sand dune even when it has not rained.",
      "Un escarabajo puede beber en una duna de arena aunque no haya llovido.",
    ],
    question: [
      "Drops gather on a beetle’s back. Which pose lets gravity carry them to its mouth?",
      "Se juntan gotas en el lomo del escarabajo. ¿En qué posición las lleva la gravedad a su boca?",
    ],
    options: [
      ["Head high, back low", "Cabeza alta y lomo bajo"],
      ["Belly facing the sky", "Panza hacia el cielo"],
      ["Head low, back high", "Cabeza baja y lomo alto"],
    ],
    correct: 2,
    explain: [
      "Gravity pulls water downhill. With its head down, the beetle turns its back into a slide!",
      "La gravedad lleva el agua cuesta abajo. ¡Al bajar la cabeza, el lomo se vuelve una resbaladilla!",
    ],
    source: "Frontiers in Zoology",
    url: "https://link.springer.com/article/10.1186/1742-9994-7-23",
  },
  {
    name: "Arenix",
    animal: ["Sidewinder", "Crótalo cornudo"],
    power: ["Dune Drift", "Danza de arena"],
    fact: [
      "A sidewinder moves sideways. On steeper dunes it presses more of its body against the sand.",
      "Este crótalo avanza de lado. En dunas más empinadas apoya más cuerpo en la arena.",
    ],
    trade: [
      "Scientists used this trick to help a robot snake climb sand dunes too.",
      "Los científicos usaron este truco para que una serpiente robot también pudiera subir dunas.",
    ],
    question: [
      "Your robot snake starts to slip on a steeper dune. What should you try first?",
      "Tu serpiente robot empieza a resbalar en una duna más empinada. ¿Qué probarías primero?",
    ],
    options: [
      ["Touch only with the tip", "Apoyar solo la punta"],
      ["Rest more body on the sand", "Apoyar más cuerpo en la arena"],
      ["Lift the whole body", "Levantar todo el cuerpo"],
    ],
    correct: 1,
    explain: [
      "More of the snake touches the sand at once. That spreads its weight and helps it slip less.",
      "Más cuerpo toca la arena al mismo tiempo. Así se reparte el peso y la serpiente resbala menos.",
    ],
    source: "Carnegie Mellon University",
    url: "https://publications.ri.cmu.edu/sidewinding-with-minimal-slip-snake-and-robot-ascent-of-sandy-slopes",
  },
];
