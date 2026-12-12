import type { AnimalRecord, Language } from "../types";
import type { AnimalHabitat } from "./animalForestTrail";
import { optionLabel } from "../i18n/display";
import { WILDLIFE_IDS } from "./wildlifeAtlas";

// Position each species in a part of the illustration that suits its movement.
type WildlifeId = (typeof WILDLIFE_IDS)[number];
export const scenes: Record<AnimalHabitat, readonly WildlifeId[]> = {
  Jungle: ["toucan", "sloth", "jaguar", "poison-dart-frog"],
  Rainforest: ["sloth", "toucan", "capybara", "jaguar"],
  Ocean: ["blue-whale", "manta-ray", "sea-turtle", "giant-pacific-octopus"],
  Savanna: ["giraffe", "african-elephant", "lion", "meerkat"],
  Arctic: ["arctic-fox", "polar-bear", "walrus", "emperor-penguin"],
  Desert: ["camel", "roadrunner", "fennec-fox", "gila-monster"],
  Forest: ["great-horned-owl", "flying-squirrel", "red-panda", "beaver"],
  Wetlands: ["flamingo", "capybara", "axolotl", "platypus"],
  Mountains: ["mountain-goat", "andean-condor", "snow-leopard", "yak"],
};
export function habitatTitle(habitat: string, lang: Language) {
  if (habitat === "Arctic") return lang === "en" ? "Polar seas" : "Mares polares";
  return optionLabel(habitat, lang);
}
export function inHabitat(animal: AnimalRecord, habitat: string) {
  return (
    habitat === "All" ||
    animal.habitat === habitat ||
    scenes[habitat as AnimalHabitat]?.some((id) => id === animal.id)
  );
}
export const searchKey = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
export function shuffledTrail(ids: readonly string[], discovered: ReadonlySet<string>, previous?: string) {
  const deck = [...ids];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  const order = deck.sort((a, b) => Number(discovered.has(a)) - Number(discovered.has(b)));
  if (order[0] === previous && order.length > 1) order.push(order.shift()!);
  return order;
}
type Details = [string, string, string, string];
const clues: Record<WildlifeId, Details> = {
  jaguar: [
    "I wear black rosettes and swim across rivers. Find me!",
    "Llevo manchas en forma de flores y cruzo ríos a nado. ¡Búscame!",
    "A cat that loves water",
    "Un felino nadador",
  ],
  toucan: [
    "Which bird has a huge colorful beak that is surprisingly light?",
    "¿Qué ave tiene un pico enorme y colorido que pesa muy poco?",
    "A featherlight bill",
    "Un pico muy ligero",
  ],
  sloth: [
    "I eat and sleep hanging upside down. Can you spot me?",
    "Como y duermo colgado de cabeza. ¿Me ves?",
    "Life upside down",
    "La vida de cabeza",
  ],
  "poison-dart-frog": [
    "My bright blue skin warns predators to stay away. Who am I?",
    "Mi piel azul les avisa a los depredadores que se alejen. ¿Quién soy?",
    "A warning in blue",
    "Una alerta azul",
  ],
  "blue-whale": [
    "Find the biggest animal on Earth. I breathe air through blowholes.",
    "Busca al animal más grande del mundo. Respiro por la parte de arriba de mi cabeza.",
    "Earth’s biggest animal",
    "El gigante del planeta",
  ],
  "giant-pacific-octopus": [
    "I have three hearts and eight arms. Can you find me?",
    "Tengo tres corazones y ocho brazos. ¿Me encuentras?",
    "Three beating hearts",
    "Tres corazones",
  ],
  "sea-turtle": [
    "My flippers help me swim, but I lay my eggs on the beach.",
    "Nado con aletas, pero pongo mis huevos en la playa.",
    "A journey back home",
    "Regreso a la playa",
  ],
  "manta-ray": [
    "I glide like a kite with wide fins that look like wings.",
    "Planeo como un papalote con aletas que parecen alas.",
    "Wings under water",
    "Alas bajo el agua",
  ],
  lion: [
    "My mane frames my face. Find the big cat in the grass.",
    "Mi melena rodea mi cara. Busca al gran felino entre el pasto.",
    "A family called a pride",
    "Una manada de felinos",
  ],
  "african-elephant": [
    "Which animal uses a long trunk to drink and take a shower?",
    "¿Qué animal usa una trompa larga para beber y bañarse?",
    "Rumbles from far away",
    "Mensajes que retumban",
  ],
  giraffe: [
    "I can reach leaves high in the trees with my long neck.",
    "Alcanzo las hojas más altas de los árboles con mi largo cuello.",
    "Seven neck bones",
    "Siete huesos en el cuello",
  ],
  meerkat: [
    "I stand on my hind legs to keep watch for my group.",
    "Me paro en las patas traseras para vigilar a mi grupo.",
    "The lookout",
    "El centinela",
  ],
  "polar-bear": [
    "I have big paws for swimming and black skin under pale fur.",
    "Tengo patas enormes para nadar y piel negra bajo mi pelaje claro.",
    "Black skin, white coat",
    "Piel negra, pelo blanco",
  ],
  "arctic-fox": [
    "I curl my fluffy tail around my nose to stay warm in the snow.",
    "Me cubro la nariz con mi cola esponjosa para no pasar frío en la nieve.",
    "Ears tuned to snow",
    "Oídos bajo la nieve",
  ],
  "emperor-penguin": [
    "I am a bird from Antarctica. I swim instead of flying.",
    "Soy un ave de la Antártida. Nado en vez de volar.",
    "An egg on two feet",
    "Un huevo sobre los pies",
  ],
  walrus: [
    "Find two long tusks and a whiskery face by the water.",
    "Busca dos colmillos largos y una cara con bigotes junto al agua.",
    "Whiskers that find clams",
    "Bigotes para buscar almejas",
  ],
  "fennec-fox": [
    "My enormous ears help me stay cool in the desert.",
    "Mis orejas enormes me ayudan a refrescarme en el desierto.",
    "Built-in cooling",
    "Orejas que refrescan",
  ],
  camel: [
    "Which desert traveler stores fat in a hump?",
    "¿Qué viajero del desierto guarda grasa en su joroba?",
    "Fuel for the desert",
    "Energía para el desierto",
  ],
  roadrunner: [
    "Look for a speedy bird with a long tail and a crest on its head.",
    "Busca un ave veloz de cola larga con un copete en la cabeza.",
    "A sprinter with feathers",
    "Un corredor con plumas",
  ],
  "gila-monster": [
    "Find the black and orange lizard with bumpy scales.",
    "Busca al lagarto negro y naranja con escamas abultadas.",
    "A feast that lasts",
    "Un festín duradero",
  ],
  "red-panda": [
    "My fur is rusty red and my ringed tail doubles as a blanket.",
    "Mi pelaje es rojizo y mi cola rayada me sirve de cobija.",
    "A tail for a blanket",
    "Una cola de cobija",
  ],
  "flying-squirrel": [
    "I glide from tree to tree by stretching out my four legs.",
    "Planeo de árbol en árbol al estirar mis cuatro patas.",
    "A furry glider",
    "Un planeador peludo",
  ],
  "great-horned-owl": [
    "I have feather tufts on my head and fly quietly at night.",
    "Tengo mechones de plumas en la cabeza y vuelo en silencio de noche.",
    "A silent night flight",
    "Vuelo nocturno silencioso",
  ],
  beaver: [
    "I use my strong front teeth to cut wood and build dams.",
    "Corto madera con mis dientes delanteros para construir presas.",
    "A river engineer",
    "Ingeniero del río",
  ],
  axolotl: [
    "I can regrow a leg. Look for feathery gills on my head.",
    "Puedo regenerar una pata. Busca branquias como plumas en mi cabeza.",
    "A talent for regrowth",
    "Patas que vuelven a crecer",
  ],
  capybara: [
    "I am the largest rodent in the world. Look for my round brown body.",
    "Soy el roedor más grande del mundo. Busca mi cuerpo redondo y café.",
    "The biggest rodent",
    "El roedor más grande",
  ],
  flamingo: [
    "My food turns my feathers pink. Look for my long legs.",
    "Mi comida pinta mis plumas de rosa. Busca mis patas largas.",
    "Pink from its food",
    "El rosa viene de la comida",
  ],
  platypus: [
    "My bill looks like a duck’s, but I have fur. Can you find me?",
    "Mi pico parece de pato, pero tengo pelo. ¿Me ves?",
    "An egg-laying mammal",
    "Mamífero que pone huevos",
  ],
  "snow-leopard": [
    "Which spotted cat balances on steep rocks with a long, thick tail?",
    "¿Qué felino manchado mantiene el equilibrio en las rocas con su cola larga y gruesa?",
    "A balancing act",
    "Equilibrio en las alturas",
  ],
  "mountain-goat": [
    "My white coat keeps me warm. My split hooves grip steep cliffs.",
    "Mi pelo blanco me abriga. Mis pezuñas partidas se agarran a las rocas.",
    "A cliff climber",
    "Un experto en escalar",
  ],
  "andean-condor": [
    "My wide wings carry me high above the Andes.",
    "Mis enormes alas me llevan por encima de los Andes.",
    "Riding the wind",
    "Un viaje en el viento",
  ],
  yak: [
    "I have curved horns and long, shaggy hair that hangs below my belly.",
    "Tengo cuernos curvos y pelo largo que cuelga bajo mi panza.",
    "A coat for the cold",
    "Un abrigo para el frío",
  ],
};
export function safariText(id: string, lang: Language, short = false) {
  return clues[id as WildlifeId][(lang === "en" ? 0 : 1) + (short ? 2 : 0)];
}
