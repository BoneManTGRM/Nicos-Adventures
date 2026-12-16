// The first worksheet and its questions live in lessons.ts and bank.ts.
// Science references for the cloud clues, model, storm guidance and layers:
// https://www.noaa.gov/jetstream/clouds/ten-basic-clouds
// https://www.noaa.gov/jetstream/clouds/how-clouds-form
// https://www.weather.gov/safety/lightning-tips
// https://science.nasa.gov/svs/carruthers-atmospheric-layers-animation/
export const clouds = [
  {
    title: "From invisible water to a cloud~Del agua invisible a la nube",
    steps: [
      "Explain how rising air can make a cloud.~Explica cómo se puede formar una nube al subir el aire.",
      "Open Make a cloud. The air already holds water vapor. Can you see it yet?~Abre Crea una nube. El aire ya contiene vapor de agua. ¿Lo ves?",
      "Lift the moist air. What happens to its temperature? Keep going until tiny drops appear.~Haz subir el aire húmedo. ¿Qué pasa con su temperatura? Sigue hasta que aparezcan gotitas.",
      "Draw the three stages. Circle the first one with drops of liquid water.~Dibuja las tres etapas. Encierra la primera en la que haya gotas de agua líquida.",
      "Water vapor is an invisible gas. Rising air expands and cools. When it cools enough, some vapor turns into tiny drops on specks like dust. This is condensation. In stage three we see many drops together as a cloud.~El vapor de agua es un gas invisible. El aire que sube se expande y se enfría. Al enfriarse lo suficiente, parte del vapor forma gotitas sobre partículas como las de polvo. Eso es la condensación. En la tercera etapa vemos muchas gotitas juntas como una nube."
    ],
    questions: [
      "What form of water is in the air at the start of the model?~¿En qué forma está el agua en el aire al inicio del modelo?|Invisible vapor~Vapor invisible|Raindrops~Gotas de lluvia|Hailstones~Granizos",
      "What happens to the air as you lift it in this model?~¿Qué le pasa al aire al subir en este modelo?|It cools~Se enfría|It warms up~Se calienta|It stays at the same temperature~Mantiene la misma temperatura",
      "What makes this cloud visible at the last step?~¿Qué hace visible esta nube en el último paso?|Many tiny water drops~Muchas gotitas de agua|Water vapor alone~Solo vapor de agua|A single big drop~Una sola gota grande",
      "What do we call the change from vapor to liquid water?~¿Cómo se llama el cambio de vapor a agua líquida?|Condensation~Condensación|Evaporation~Evaporación|Freezing~Congelación",
      "Moist air flows up a mountain and cools enough. What might form around tiny dust specks?~El aire húmedo sube por una montaña y se enfría lo suficiente. ¿Qué puede formarse alrededor de las partículas de polvo?|Cloud droplets~Gotitas de nube|Bubbles of hot air~Burbujas de aire caliente|More dry dust~Más polvo seco"
    ],
    why: [
      "Water can be a gas. Even clear air can carry water vapor that our eyes cannot see.~El agua puede ser un gas. Incluso el aire transparente puede contener vapor de agua que no vemos.",
      "Higher up, the air around our sample presses less on it. The rising air spreads out and cools.~Más arriba, el aire de alrededor ejerce menos presión. El aire que sube se expande y se enfría.",
      "Each tiny drop scatters light. Enough drops together make a patch we can see.~Cada gotita dispersa la luz. Cuando se juntan muchas, vemos una mancha en el cielo.",
      "Condensation makes liquid drops from vapor. Evaporation goes the other way.~La condensación convierte el vapor en gotas líquidas. La evaporación hace lo contrario.",
      "A mountain can lift moist air just as you did. Water vapor can condense on tiny specks.~La montaña puede elevar el aire húmedo como tú lo hiciste. El vapor de agua puede condensarse sobre partículas diminutas."
    ]
  },
  {
    title: "Two heights, two shapes~Dos alturas, dos formas",
    steps: [
      "Sort clouds by height and by shape.~Agrupa las nubes por altura y por forma.",
      "In Clouds, compare Stratus and Stratocumulus. Both are low. Which has big rounded rolls?~En Nubes, compara los estratos y los estratocúmulos. Ambos son bajos. ¿Cuáles tienen grandes bultos redondeados?",
      "Now compare Altostratus and Altocumulus. Which looks like a middle-level sheet? Which has patches?~Ahora compara los altoestratos y los altocúmulos. ¿Cuáles parecen una capa a media altura? ¿Cuáles forman grupos de bolitas?",
      "Draw two rows, middle above low. Put a smooth sheet and a bumpy cloud in each row. Add names.~Dibuja dos filas. Arriba van las nubes medias y abajo las bajas. Dibuja en cada fila una capa lisa y una nube con bultos. Escribe sus nombres.",
      "Low clouds include smooth stratus and lumpy stratocumulus. One level up, altostratus can form a gray sheet and altocumulus can form rows of patches. The two names beginning with alto belong to the middle group.~Entre las nubes bajas están los estratos lisos y los estratocúmulos con bultos. Más arriba, los altoestratos pueden formar una capa gris y los altocúmulos, filas de bolitas. Los dos nombres que empiezan con alto corresponden al nivel medio."
    ],
    questions: [
      "Which low clouds can look like a blanket with big rolls?~¿Qué nubes bajas parecen una cobija con grandes ondulaciones?|Stratocumulus~Estratocúmulos|Cirrus~Cirros|Altostratus~Altoestratos",
      "Which clouds can form rows of rounded patches at middle height?~¿Qué nubes pueden formar filas de bolitas a media altura?|Altocumulus~Altocúmulos|Stratus~Estratos|Cirrus~Cirros",
      "A gray sheet covers the sky at middle height. Which name fits?~Una capa gris cubre el cielo a media altura. ¿Qué nombre le queda?|Altostratus~Altoestratos|Altocumulus~Altocúmulos|Cumulus~Cúmulos",
      "What do altostratus and altocumulus have in common?~¿Qué tienen en común los altoestratos y los altocúmulos?|Their usual height group~Su nivel habitual|A smooth surface every time~Siempre son lisos|A base on the ground~Su base toca el suelo",
      "Two smooth layers are stacked in a drawing. Which order fits from the ground up?~En un dibujo hay dos capas lisas, una sobre otra. ¿En qué orden van de abajo hacia arriba?|Stratus then altostratus~Estratos y luego altoestratos|Altostratus then stratus~Altoestratos y luego estratos|Stratus then altocumulus~Estratos y luego altocúmulos"
    ],
    why: [
      "Stratocumulus has rounded lumps or rolls in a low layer. Stratus usually looks smoother.~Los estratocúmulos tienen bultos u ondas en una capa baja. Los estratos suelen verse más lisos.",
      "The rounded patches in a group of altocumulus can line up like a row of sheep.~Las bolitas de los altocúmulos pueden alinearse como una fila de borreguitos.",
      "A broad sheet is the shape clue. The middle height helps pick altostratus over low stratus.~La capa extendida es la pista de la forma. La altura media distingue a los altoestratos de los estratos bajos.",
      "Both belong in the middle row. One can look smooth and the other bumpy.~Ambos van en la fila del nivel medio. Unos pueden verse lisos y los otros con bultos.",
      "The shapes match, so use the second clue. Label the lower sheet stratus and the middle one altostratus.~Como las formas se parecen, usa la segunda pista. La capa baja es de estratos y la de en medio, de altoestratos."
    ]
  },
  {
    title: "A ring around the Moon~Un aro alrededor de la Luna",
    steps: [
      "Identify three patterns in high clouds made mostly of ice.~Identifica tres formas de nubes altas compuestas sobre todo de hielo.",
      "Compare Cirrus and Cirrocumulus. Trace a feather in one picture and tiny ripples in the other.~Compara los cirros y los cirrocúmulos. Sigue con el dedo una pluma en una imagen y pequeñas ondas en la otra.",
      "Choose Cirrostratus. Imagine moonlight passing through this thin veil. Ice crystals can bend the light. What might you see?~Elige Cirroestratos. Imagina la luz de la Luna al pasar por este velo fino. Los cristales de hielo pueden desviar la luz. ¿Qué podrías ver?",
      "Draw the Moon with a halo. Add two small sketches of the other high clouds and label all three types.~Dibuja la Luna con un halo. Añade dos dibujos pequeños de las otras nubes altas y nombra los tres tipos.",
      "Cirrus makes wisps, cirrocumulus makes tiny ripples and cirrostratus spreads like a thin veil. Moonlight bending through many ice crystals can form a bright ring called a halo. A halo is a clue about ice in the air.~Los cirros forman hebras, los cirrocúmulos parecen ondas pequeñas y los cirroestratos se extienden como un velo. La luz de la Luna se desvía al pasar por muchos cristales de hielo y puede formar un aro brillante llamado halo. El halo es una pista de que hay hielo en el aire."
    ],
    questions: [
      "What are the feathery strands of cirrus made of?~¿De qué están hechas las hebras de los cirros?|Ice crystals~Cristales de hielo|Warm rain~Lluvia tibia|Invisible vapor alone~Solo vapor invisible",
      "Which high clouds can look like tiny white ripples?~¿Qué nubes altas parecen pequeñas ondas blancas?|Cirrocumulus~Cirrocúmulos|Stratus~Estratos|Cumulonimbus~Cumulonimbos",
      "Which high clouds spread like a thin veil across the sky?~¿Qué nubes altas cubren el cielo como un velo fino?|Cirrostratus~Cirroestratos|Cumulus~Cúmulos|Stratocumulus~Estratocúmulos",
      "What do we call the ring we see when moonlight bends through ice crystals?~¿Cómo se llama el aro que vemos cuando el hielo desvía la luz de la Luna?|A halo~Un halo|An eclipse~Un eclipse|A shadow~Una sombra",
      "How can ice crystals in a thin cloud make a lunar halo?~¿Cómo pueden los cristales de hielo de una nube fina formar un halo lunar?|They bend moonlight~Desvían la luz de la Luna|They make their own light~Producen su propia luz|They block all the light~Bloquean toda la luz"
    ],
    why: [
      "It is very cold where cirrus forms. Many tiny ice crystals make up each wispy strand.~Hace mucho frío donde se forman los cirros. Cada hebra contiene muchos cristales diminutos de hielo.",
      "The little white pieces of cirrocumulus can line up like ripples on a pond.~Los trocitos blancos de los cirrocúmulos pueden alinearse como las ondas de un estanque.",
      "Cirrostratus can stretch across much of the sky while still letting moonlight through.~Los cirroestratos pueden cubrir gran parte del cielo y dejar pasar la luz de la Luna.",
      "A halo is a ring of light. The ice that makes it is in Earth’s air, much closer to us than the Moon.~Un halo es un aro de luz. El hielo que lo forma está en el aire de la Tierra, mucho más cerca que la Luna.",
      "As moonlight passes through the ice, it changes direction. Light from many crystals reaches your eyes in a ring.~Al pasar por el hielo, la luz cambia de dirección. La luz de muchos cristales llega a tus ojos en forma de aro."
    ]
  },
  {
    title: "A rainy sheet or a storm tower?~¿Capa de lluvia o torre de tormenta?",
    steps: [
      "Use cloud shape and weather clues to tell two rain clouds apart.~Usa la forma de la nube y las pistas del tiempo para distinguir dos nubes de lluvia.",
      "In Clouds, find Nimbostratus. Trace its width. Imagine steady rain over the whole town.~En Nubes, busca los nimboestratos. Sigue su contorno de lado a lado. Imagina lluvia continua en todo el pueblo.",
      "Now choose Cumulonimbus. Trace its height. Which cloud fits a sudden downpour with thunder?~Ahora elige Cumulonimbos. Sigue la nube de abajo hacia arriba. ¿Cuál corresponde a un aguacero con truenos?",
      "Draw both clouds. Add rain to each and a lightning bolt to the storm cloud. Tell a friend what to do if you hear thunder.~Dibuja las dos nubes. Añade lluvia a ambas y un rayo a la de tormenta. Dile a alguien qué hacer si oyes truenos.",
      "Nimbostratus can bring steady rain or snow over a wide area. Cumulonimbus towers can bring downpours, lightning and hail. If you hear thunder, go inside a sturdy building right away. Stay away from windows.~Los nimboestratos pueden dejar lluvia o nieve continua en una zona amplia. Las torres de cumulonimbos pueden traer aguaceros, rayos y granizo. Si oyes truenos, entra de inmediato a un edificio sólido. Aléjate de las ventanas."
    ],
    questions: [
      "Which cloud often brings steady rain from a thick gray sheet?~¿Qué nube suele traer lluvia continua desde una capa gris y gruesa?|Nimbostratus~Nimboestratos|Cirrus~Cirros|Cirrocumulus~Cirrocúmulos",
      "Which cloud grows like a tall thunderstorm tower?~¿Qué nube crece como una torre de tormenta eléctrica?|Cumulonimbus~Cumulonimbos|Stratus~Estratos|Cirrostratus~Cirroestratos",
      "Which two types can both bring rain to the ground?~¿Qué dos tipos de nubes pueden dejar lluvia en el suelo?|Nimbostratus and cumulonimbus~Nimboestratos y cumulonimbos|Cirrus and cirrostratus~Cirros y cirroestratos|Cirrus and cirrocumulus~Cirros y cirrocúmulos",
      "Which clue points to a thunderstorm even if you cannot see the cloud?~¿Qué pista indica una tormenta eléctrica aunque no veas la nube?|A rumble of thunder~Un trueno|A wet sidewalk~Una banqueta mojada|A cool breeze~Una brisa fresca",
      "You hear thunder at recess. What should you do right away?~Oyes un trueno en el recreo. ¿Qué debes hacer de inmediato?|Go inside the school building~Entrar al edificio de la escuela|Wait outside for rain~Esperar afuera a que llueva|Stay under a tree~Quedarte bajo un árbol"
    ],
    why: [
      "A wide nimbostratus cloud can keep rain falling over many neighborhoods at once.~Un manto de nimboestratos puede dejar lluvia continua en varias colonias a la vez.",
      "A cumulonimbus cloud can start low and grow high enough for its top to spread out like an anvil.~Un cumulonimbo puede empezar abajo y crecer tanto que su parte superior se extiende como un yunque.",
      "Both can produce rain. A broad sheet and a tall tower give you different clues about the kind of rain.~Ambos pueden producir lluvia. La capa amplia y la torre alta dan pistas distintas sobre el tipo de lluvia.",
      "Lightning heats the air so fast that it expands suddenly. We hear that as thunder.~El rayo calienta el aire tan rápido que se expande de golpe. Eso es lo que oímos como un trueno.",
      "If you can hear thunder, lightning is close enough to be dangerous. Go inside at once, even before it rains.~Si oyes truenos, los rayos están lo bastante cerca como para ser peligrosos. Entra de inmediato aunque aún no llueva."
    ]
  }
] as const;

// Use question IDs from the original rows, even when practice changes the order.
export const cloudReasons = [
  [
    "Small cumulus clouds often have round tops with spaces of blue sky between them.~Los cúmulos pequeños suelen tener la parte superior redondeada y espacios de cielo azul entre ellos.",
    "A low layer of stratus can stretch from one side of the sky to the other.~Una capa baja de estratos puede extenderse de un lado del cielo al otro.",
    "Cirrus forms high up. Thin strands can look like the soft edges of a feather.~Los cirros se forman en lo alto. Sus hilos finos pueden parecerse a los bordes suaves de una pluma.",
    "Trace the outline of a cumulus cloud. The top has bumps and the bottom is often nearly straight.~Sigue el contorno de un cúmulo. Arriba hay bultos y la base suele ser casi recta.",
    "Both can be white. Cirrus has wispy strands high up, while cumulus often has a rounded top and a low base.~Ambos pueden ser blancos. Los cirros forman hebras en lo alto y los cúmulos suelen tener la cima redondeada y la base baja."
  ],
  ...clouds.map(unit => unit.why)
] as const;

// Challenge lessons 6 and 7 follow the layers from the ground up.
export const cloudChallenges = [
  {
    topic: "space",
    title: "The air around us~El aire que nos rodea",
    steps: [
      "Locate the air we breathe, our weather and the ozone layer.~Ubica el aire que respiramos, las nubes de lluvia y la capa de ozono.",
      "Open Atmosphere and tap Troposphere. Imagine taking a breath at school. Which layer are you in? Where would you put a rain cloud?~Abre Atmósfera y toca Troposfera. Imagina que respiras en la escuela. ¿En qué capa estás? ¿Dónde pondrías una nube de lluvia?",
      "Choose Stratosphere. Which gas there absorbs much of the Sun’s harmful ultraviolet light?~Elige Estratosfera. ¿Qué gas absorbe ahí gran parte de los rayos ultravioleta dañinos del Sol?",
      "Draw the first two layers above Earth. Add your school, a rain cloud and the ozone layer. Explain your choices.~Dibuja las dos primeras capas sobre la Tierra. Agrega tu escuela, una nube de lluvia y la capa de ozono. Explica tus decisiones.",
      "The atmosphere is a mixture of gases around Earth. Dry air near the ground is mostly nitrogen and oxygen, with a little carbon dioxide and other gases. We live in the troposphere, where most weather happens. The ozone layer is higher up in the stratosphere.~La atmósfera es una mezcla de gases que rodea la Tierra. El aire seco cerca del suelo contiene sobre todo nitrógeno y oxígeno, con un poco de dióxido de carbono y otros gases. Vivimos en la troposfera, donde se forman casi todas las nubes y tormentas. La capa de ozono está más arriba, en la estratosfera."
    ],
    questions: [
      "What is Earth’s atmosphere?~¿Qué es la atmósfera de la Tierra?|A mix of gases around Earth~Una mezcla de gases que rodea la Tierra|A layer of solid ice~Una capa de hielo sólido|Only the clouds we see~Solo las nubes que vemos",
      "Which layer starts at the ground?~¿Qué capa empieza en el suelo?|Troposphere~Troposfera|Stratosphere~Estratosfera|Exosphere~Exosfera",
      "Where do most clouds and storms form?~¿Dónde se forma la mayoría de las nubes y las tormentas?|Troposphere~Troposfera|Mesosphere~Mesosfera|Thermosphere~Termosfera",
      "How does ozone in the stratosphere help us?~¿Cómo nos ayuda el ozono de la estratosfera?|It absorbs much of the harmful UV light~Absorbe gran parte de los rayos UV dañinos|It stops every ray of sunlight~Detiene toda la luz del Sol|It stores rainwater~Almacena agua de lluvia",
      "A balloon rises from school to the ozone layer. Which two layers does it visit in order?~Un globo sube desde la escuela hasta la capa de ozono. ¿Qué dos capas recorre en orden?|Troposphere then stratosphere~Troposfera y luego estratosfera|Stratosphere then troposphere~Estratosfera y luego troposfera|Troposphere then exosphere~Troposfera y luego exosfera"
    ],
    why: [
      "Even on a cloudless day, air surrounds us. It contains gases such as nitrogen and the oxygen our bodies use.~Incluso en un día sin nubes, nos rodea el aire. Contiene gases como el nitrógeno y el oxígeno que usa nuestro cuerpo.",
      "Start at your shoes and follow the air upward. The first layer is the troposphere.~Empieza en tus zapatos y sigue el aire hacia arriba. La primera capa es la troposfera.",
      "Almost all the water vapor in our atmosphere is in the troposphere. It supplies water for rain clouds.~Casi todo el vapor de agua de la atmósfera está en la troposfera. De ahí viene el agua de las nubes de lluvia.",
      "UV means ultraviolet. Ozone absorbs much of this invisible light before it reaches us. Some still gets through.~UV significa ultravioleta. El ozono absorbe gran parte de esta luz invisible antes de que nos llegue. Una parte sí pasa.",
      "The balloon starts in the troposphere and rises into the stratosphere to reach the ozone layer.~El globo empieza en la troposfera y sube a la estratosfera para llegar a la capa de ozono."
    ]
  },
  {
    topic: "space",
    title: "Beyond the clouds~Más allá de las nubes",
    steps: [
      "Explore the three outer layers as air fades into space.~Recorre las tres capas exteriores hasta llegar al espacio.",
      "In Atmosphere, tap Mesosphere. Find out what makes the bright streak we call a shooting star.~En Atmósfera, toca Mesosfera. Descubre qué produce la raya brillante que llamamos estrella fugaz.",
      "Compare Thermosphere and Exosphere. Where can you find glowing curtains of light? Where are gas particles farthest apart?~Compara la termosfera y la exosfera. ¿Dónde puedes encontrar cortinas de luz? ¿Dónde están más separadas las partículas de gas?",
      "Draw the top three layers in order. Put a meteor, an aurora and a few widely spaced dots in the matching layers.~Dibuja las tres capas de arriba en orden. Coloca un meteoro, una aurora y unos puntos muy separados en las capas correspondientes.",
      "Many small space rocks burn up in the mesosphere and make bright streaks called meteors. In the thermosphere, fast particles can make gases glow in an aurora. In the exosphere, gas particles are very far apart. The atmosphere fades into space without a sharp edge.~Muchas piedritas del espacio se desintegran en la mesosfera y dejan rastros de luz llamados meteoros. En la termosfera, partículas veloces pueden hacer brillar los gases y formar auroras. En la exosfera las partículas de gas están muy separadas. La atmósfera se pierde poco a poco en el espacio."
    ],
    questions: [
      "Where do many small space rocks burn up?~¿Dónde se desintegran muchas piedritas que vienen del espacio?|Mesosphere~Mesosfera|Troposphere~Troposfera|Stratosphere~Estratosfera",
      "Which light comes from a bit of space rock racing through the air?~¿Qué luz produce una piedrita del espacio al cruzar el aire a gran velocidad?|A meteor~Un meteoro|A lunar halo~Un halo lunar|Lightning~Un relámpago",
      "What can make a glowing aurora in the thermosphere?~¿Qué puede formar una aurora brillante en la termosfera?|Fast particles hitting gases~Partículas veloces que chocan con gases|Drops turning into rain~Gotas que forman lluvia|Moonlight passing through ice~Luz de la Luna que pasa por el hielo",
      "How would you draw gas particles in the exosphere?~¿Cómo dibujarías las partículas de gas en la exosfera?|A few dots far apart~Pocos puntos muy separados|A solid wall of dots~Una pared sólida de puntos|No particles anywhere~Ni una sola partícula",
      "A rocket leaves the stratosphere and keeps climbing. Which order comes next?~Un cohete sale de la estratosfera y sigue subiendo. ¿En qué orden vienen las demás capas?|Mesosphere → thermosphere → exosphere~Mesosfera → termosfera → exosfera|Thermosphere → mesosphere → exosphere~Termosfera → mesosfera → exosfera|Exosphere → thermosphere → mesosphere~Exosfera → termosfera → mesosfera"
    ],
    why: [
      "Even in the mesosphere, there is enough air for a speeding space rock to heat up and break apart.~Incluso en la mesosfera hay suficiente aire para que una piedrita que viaja a gran velocidad se caliente y se desintegre.",
      "A meteor is the streak of light we nickname a shooting star. Real stars are much farther away.~Un meteoro es la raya de luz que llamamos estrella fugaz. Las verdaderas estrellas están mucho más lejos.",
      "When fast particles bump into gases high above Earth, the gases can give off colorful light.~Cuando las partículas veloces chocan con gases muy por encima de la Tierra, estos pueden emitir luz de colores.",
      "The outermost layer still has gas. Its particles are so spread out that they hardly ever collide.~La capa más externa aún contiene gas. Sus partículas están tan separadas que casi nunca chocan.",
      "Trace upward from the ozone layer. Pass the meteor, then the aurora, and finish in the thin outer layer.~Sube desde la capa de ozono. Pasa por el meteoro, luego por la aurora y termina en la capa exterior con muy poco aire."
    ]
  }
] as const;
