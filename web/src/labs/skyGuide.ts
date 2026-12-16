// Typical levels overlap. Use the WMO's visual clues instead of fixed cloud heights.
// https://cloudatlas.wmo.int/en/some-useful-concepts-levels.html
// https://www.noaa.gov/jetstream/clouds/how-clouds-form
export const clouds = [
  {
    id: "cumulus", name: ["Cumulus", "Cúmulos"], height: ["Low base", "Base baja"],
    clue: ["Look for separate white puffs with round tops and flat bottoms.",
      "Busca bolitas blancas separadas, con la parte de arriba redonda y la base plana."],
    story: ["Warm air rises and cools. The flat bottom marks where tiny water drops start to form. Small puffs often mean fair weather.",
      "El aire cálido sube y se enfría. La base plana marca dónde empiezan a formarse gotitas de agua. Los cúmulos pequeños suelen indicar buen tiempo."],
  },
  {
    id: "stratus", name: ["Stratus", "Estratos"], height: ["Low", "Bajas"],
    clue: ["A smooth gray blanket hangs low enough to hide a mountaintop.",
      "Una cobija gris y lisa cuelga tan bajo que puede tapar la cima de un volcán."],
    story: ["It can bring a fine drizzle. A cloud like this touching the ground is fog.",
      "A veces cae una llovizna fina. Una nube así en contacto con el suelo es niebla."],
  },
  {
    id: "cirrus", name: ["Cirrus", "Cirros"], height: ["High", "Altas"],
    clue: ["Look for thin white feathers with long, wispy tails.", "Busca plumas blancas con colas de hilos finos."],
    story: ["It’s so cold up there that these clouds are made of ice crystals. Winds stretch the falling crystals into streaks.",
      "Allá arriba hace tanto frío que estas nubes son de cristales de hielo. Al caer los cristales, el viento los estira en franjas."],
  },
  {
    id: "stratocumulus", name: ["Stratocumulus", "Estratocúmulos"], height: ["Low", "Bajas"],
    clue: ["Big gray rolls fit together like pieces of a bumpy blanket.", "Grandes rollos grises se unen como las piezas de una cobija con bultos."],
    story: ["Unlike smooth stratus, these clouds have rounded bumps. You can sometimes spot blue sky between them.",
      "Los estratos se ven lisos. Aquí hay bultos redondos y a veces se asoma el cielo azul entre ellos."],
  },
  {
    id: "altocumulus", name: ["Altocumulus", "Altocúmulos"], height: ["Middle", "Medias"],
    clue: ["Groups of little cotton balls have white tops and gray shadows.", "Grupos de bolitas de algodón tienen bordes blancos y sombras grises."],
    story: ["These patches look smaller than low cloud rolls. The tiny ripples of cirrocumulus look even smaller and usually have no gray shading.",
      "Estas bolitas se ven más pequeñas que los rollos bajos. Las ondas de los cirrocúmulos se ven aún más pequeñas y casi nunca tienen sombras."],
  },
  {
    id: "altostratus", name: ["Altostratus", "Altoestratos"], height: ["Middle", "Medias"],
    clue: ["A blue-gray sheet makes the Sun look like a blurry spot in this picture.", "En el dibujo, una capa gris azulada hace que el Sol se vea borroso."],
    story: ["This layer can cover most of the sky. As it thickens, it can become a rain cloud. Never look straight at the Sun.",
      "Esta capa puede cubrir casi todo el cielo. Al engrosarse puede volverse una nube de lluvia. Nunca mires directamente al Sol."],
  },
  {
    id: "cirrocumulus", name: ["Cirrocumulus", "Cirrocúmulos"], height: ["High", "Altas"],
    clue: ["Tiny white ripples make a pattern like fish scales.", "Onditas blancas forman un dibujo como las escamas de un pez."],
    story: ["Waves in the air can line up little cloud patches. These are much finer than the gray and white clumps of altocumulus.",
      "Las ondas en el aire pueden acomodar nubecitas en filas. Se ven mucho más finas que las bolitas grises y blancas de los altocúmulos."],
  },
  {
    id: "cirrostratus", name: ["Cirrostratus", "Cirroestratos"], height: ["High", "Altas"],
    clue: ["A thin, milky veil covers the night sky. Can you find a ring around the Moon?", "Un velo blanco y delgado cubre el cielo nocturno. ¿Ves un anillo alrededor de la Luna?"],
    story: ["Light bends as it passes through ice crystals. Sometimes that makes a ring called a halo around the Sun or Moon. Never look straight at the Sun.",
      "La luz cambia de dirección al pasar por cristales de hielo. A veces forma un anillo llamado halo alrededor del Sol o la Luna. Nunca mires directamente al Sol."],
  },
  {
    id: "nimbostratus", name: ["Nimbostratus", "Nimboestratos"], height: ["Several levels", "Varios niveles"],
    clue: ["A thick, dark sheet covers the sky. Rain falls across a wide area.", "Una capa gruesa y oscura cubre el cielo. Llueve sobre una zona amplia."],
    story: ["These clouds often spread from the middle sky down low. They can bring hours of steady rain or snow.",
      "Estas nubes suelen extenderse desde la parte media del cielo hacia abajo. Pueden dejar lluvia o nieve constante durante horas."],
  },
  {
    id: "cumulonimbus", name: ["Cumulonimbus", "Cumulonimbos"], height: ["Low to high", "De abajo arriba"],
    clue: ["A huge tower rises from a dark base. Its top spreads out like an anvil.", "Una torre enorme sube desde una base oscura. La cima se abre como un yunque."],
    story: ["Fast-rising air builds a thunderstorm cloud. It can bring heavy rain, lightning and hail. If you hear thunder, go inside a sturdy building right away.",
      "El aire que sube muy rápido forma una nube de tormenta. Puede traer lluvia fuerte, rayos y granizo. Si oyes truenos, entra de inmediato a un edificio seguro."],
  },
] as const;
export type CloudKind = typeof clouds[number]["id"];

// A simplified cross section. Boundaries change with latitude, season and solar activity.
// https://science.nasa.gov/earth/earth-atmosphere/earths-atmosphere-a-multi-layered-cake/
export const layers = [
  {name:["Troposphere","Troposfera"], km:"0–12",
    headline:["Our home in the air","Nuestro hogar en el aire"],
    fact:["You live in the lowest layer. It holds most of the air and almost all the water vapor. That’s why nearly all clouds and weather are here.",
      "Vives en la capa más baja. Aquí están la mayor parte del aire y casi todo el vapor de agua. Por eso aquí se forman casi todas las nubes y tormentas."]},
  {name:["Stratosphere","Estratosfera"], km:"12–50",
    headline:["A shield of ozone","Un escudo de ozono"],
    fact:["Weather balloons can climb this high. A gas called ozone absorbs much of the Sun’s harmful ultraviolet light and warms this layer.",
      "Los globos meteorológicos pueden llegar hasta aquí. Un gas llamado ozono absorbe gran parte de los rayos ultravioleta dañinos del Sol y calienta esta capa."]},
  {name:["Mesosphere","Mesosfera"], km:"50–80",
    headline:["A shooting star!","¡Una estrella fugaz!"],
    fact:["A speck of space rock rushes into the air and heats up. The bright streak it makes is a meteor. Most burn up here, high above our clouds.",
      "Una piedrita del espacio entra muy rápido en el aire y se calienta. El rastro brillante que deja es un meteoro. La mayoría se desintegra aquí, muy por encima de las nubes."]},
  {name:["Thermosphere","Termosfera"], km:"80–700",
    headline:["Curtains of light","Cortinas de luz"],
    fact:["Near the poles, fast particles bump into gases and make them glow. That light is an aurora. The International Space Station travels through this very thin air.",
      "Cerca de los polos, partículas veloces chocan con los gases y los hacen brillar. Esa luz es una aurora. La Estación Espacial Internacional viaja por esta capa con muy poco aire."]},
  {name:["Exosphere","Exosfera"], km:"700–10 000",
    headline:["Where air fades into space","Donde el aire se pierde en el espacio"],
    fact:["The outermost layer has so few particles that they hardly ever bump into each other. Some satellites orbit here. There’s no sharp edge where the air ends.",
      "En la capa más externa hay tan pocas partículas que casi nunca chocan entre sí. Algunos satélites giran aquí. No hay una línea exacta donde termina el aire."]},
] as const;
