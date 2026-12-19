// City saves contain choices only. Replaying the ledger recomputes every outcome.
export const works = [
  [
    "Farm~Granja",
    4,
    "+4 food each year, only +2 in drought.~+4 de comida cada año, solo +2 en sequía.",
  ],
  [
    "Aqueduct~Acueducto",
    5,
    "+4 water every year, even during drought.~+4 de agua cada año, incluso en sequía.",
  ],
  [
    "Housing~Vivienda",
    4,
    "Space for 3 more families. Growth needs food and water.~Espacio para 3 familias más. Crecer requiere agua y comida.",
  ],
  [
    "Wind park~Parque eólico",
    5,
    "Power for 4 more homes. Storms reduce total output by 2.~Energía para 4 casas más. Las tormentas reducen el total en 2.",
  ],
  [
    "School~Escuela",
    6,
    "+1 knowledge each year. At 3, each farm produces an extra unit.~+1 de conocimiento por año. Al llegar a 3, cada granja produce una unidad extra.",
  ],
  [
    "Market~Mercado",
    5,
    "Trade 2 surplus food for 3 coins per market. Roads close in storms.~Cambia 2 de comida sobrante por 3 monedas por mercado. Las tormentas cierran caminos.",
  ],
  [
    "Restore forest~Reforestar",
    3,
    "+3 trees. Eight trees protect the town from flood losses.~+3 árboles. Ocho árboles evitan pérdidas por inundaciones.",
  ],
  [
    "Levee~Dique",
    6,
    "Prevents flood damage even with few trees.~Evita daños por inundación incluso con pocos árboles.",
  ],
  [
    "Food delivery~Entrega de comida",
    2,
    "+8 food this year only.~+8 de comida solo este año.",
  ],
  [
    "Water delivery~Entrega de agua",
    2,
    "+8 water this year only.~+8 de agua solo este año.",
  ],
  [
    "Save money~Ahorrar",
    0,
    "Keep this year’s taxes for later.~Reserva los impuestos para después.",
  ],
] as const;
export const regions = [
  "River valley~Valle del río",
  "Dry highlands~Altiplano seco",
  "Storm coast~Costa de tormentas",
];
export const events = [
  "Clear~Despejado",
  "Drought~Sequía",
  "Flood~Inundación",
  "Storm~Tormenta",
  "Harvest festival~Fiesta de cosecha",
];
const patterns = [
  [0, 0, 1, 2, 4, 0, 3, 1, 0, 2, 0, 4],
  [1, 0, 1, 4, 1, 0, 1, 3, 0, 1, 1, 0],
  [3, 2, 0, 3, 4, 2, 0, 1, 2, 3, 2, 0],
];
export const weather = (region: number, year: number) =>
  patterns[region][year % 12];
export const initialCity = {
  year: 0,
  pop: 4,
  homes: 4,
  food: 10,
  water: 10,
  coins: 12,
  trees: 8,
  knowledge: 0,
  trust: 70,
  power: 4,
  counts: Array<number>(11).fill(0),
  tax: 1,
  trade: 0,
  loss: 0,
  deficit: 0,
};
export type Town = typeof initialCity;
export type Campaign = { region: number; turns: number[] };
export const fresh = (): Campaign => ({ region: 0, turns: [] });
export function evolve(t: Town, region: number, move: number) {
  const action = move % 11,
    tax = Math.floor(move / 11);
  if (
    !Number.isInteger(move) ||
    move < 0 ||
    tax > 2 ||
    !works[action] ||
    t.year >= 12 ||
    t.coins < works[action][1] ||
    (action === 7 && t.counts[7])
  )
    return;
  const c = [...t.counts];
  c[action]++;
  const event = weather(region, t.year),
    dry = event === 1,
    storm = event === 3;
  const trees = Math.max(
    0,
    Math.min(
      18,
      t.trees + (action === 6 ? 3 : [0, 2, 5].includes(action) ? -1 : 0),
    ),
  );
  const loss = event === 2 && trees < 8 && !c[7] ? 4 : 0;
  const homes = 4 + 3 * c[2],
    power = 4 + 4 * c[3] - (storm ? 2 : 0);
  const knowledge = t.knowledge + c[4];
  const harvest =
    (dry ? 2 : 4) +
    c[0] * ((dry ? 2 : 4) + Number(knowledge >= 3)) +
    (action === 8 ? 8 : 0) +
    (event === 4 ? 3 : 0);
  const supply = (dry ? 1 : 4) + 4 * c[1] + (action === 9 ? 8 : 0);
  const grain = t.food + harvest - loss - t.pop,
    water = t.water + supply - loss - t.pop;
  const deficit =
    Math.max(0, -grain) + Math.max(0, -water) + Math.max(0, t.pop - power);
  const trade = storm
    ? 0
    : Math.max(0, Math.min(c[5], Math.floor((grain - 4) / 2)));
  const coins = t.coins - works[action][1] + tax * t.pop + trade * 3;
  const food = Math.max(0, Math.min(30, grain - 2 * trade));
  const trust = Math.max(
    0,
    Math.min(
      100,
      t.trust +
        (tax === 2 ? -6 : tax === 0 ? 6 : 2) +
        Math.min(2, c[4]) -
        2 * deficit -
        loss,
    ),
  );
  const pop =
    grain < 0 || water < 0 || trust < 25
      ? Math.max(2, t.pop - 1)
      : Math.min(
          homes,
          t.pop +
            Number(food >= 3 && water >= 3 && power > t.pop && trust >= 50),
        );
  return {
    year: t.year + 1,
    pop,
    homes,
    food,
    water: Math.max(0, Math.min(30, water)),
    coins,
    trees,
    knowledge,
    trust,
    power,
    counts: c,
    tax,
    trade,
    loss,
    deficit,
  };
}
export function replay(c: Campaign) {
  const log = [initialCity];
  for (const move of c.turns) {
    const next = evolve(log[log.length - 1], c.region, move);
    if (!next) break;
    log.push(next);
  }
  return log;
}
export function restoreCity(raw: unknown): Campaign | undefined {
  const c = raw as Campaign;
  if (
    !c ||
    ![0, 1, 2].includes(c.region) ||
    !Array.isArray(c.turns) ||
    c.turns.length > 12 ||
    replay(c).length !== c.turns.length + 1
  )
    return;
  return { region: c.region, turns: [...c.turns] };
}
export const goals = (t: Town) => [
  t.pop >= 7,
  t.food >= 5 && t.water >= 5,
  t.knowledge >= 5,
  t.trees >= 8,
  t.trust >= 65,
  t.power >= t.pop,
];
