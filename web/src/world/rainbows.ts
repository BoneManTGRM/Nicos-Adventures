export const places = [
  [
    "Cherrywood~Bosque Cereza",
    "A gust scattered the seven colors. Becca races to the treehouse while Lua follows a trail of red petals.~Una ráfaga dispersó los siete colores. Becca corre a la casa del árbol y Lua sigue los pétalos rojos.",
    16,
    24,
  ],
  [
    "Citrus Mill~Molino Naranja",
    "The mill has stopped. Bake a sunrise tart to wake the wind and turn the sails.~El molino se detuvo. Prepara una tarta de amanecer para despertar al viento y mover las aspas.",
    28,
    47,
  ],
  [
    "Honey Hill~Colina de Miel",
    "Lua finds a bottle of sleeping sunlight. Mix a golden potion and rebuild the observatory.~Lua encuentra un frasco de luz dormida. Mezcla una poción dorada y reconstruye el observatorio.",
    22,
    77,
  ],
  [
    "Emerald Cave~Cueva Esmeralda",
    "A baby dragon guards the green spark. Find a way through the cave and earn her trust.~Una dragoncita cuida la chispa verde. Cruza la cueva y gana su confianza.",
    77,
    77,
  ],
  [
    "Sapphire Falls~Cascadas Zafiro",
    "A blue star fell into the lagoon. Guide the boat past the reefs and share a picnic with the turtles.~Una estrella azul cayó en la laguna. Esquiva los arrecifes y comparte una merienda con las tortugas.",
    75,
    47,
  ],
  [
    "Moon Harp~Arpa Lunar",
    "The moon has forgotten her song. Copy the melody and give the night its indigo glow.~La luna olvidó su canción. Repite la melodía y devuélvele al cielo su brillo índigo.",
    84,
    23,
  ],
  [
    "Violet Palace~Palacio Violeta",
    "The last light waits at the top of the tower. Help the sisters build a home for every friend.~La última luz espera arriba de la torre. Ayuda a las hermanas a construir un hogar para todos.",
    50,
    14,
  ],
] as const;
export const games = [
  "Rainbow race~Carrera arcoíris",
  "Crystal maze~Laberinto de cristal",
  "Unicorn academy~Academia de unicornios",
  "Magic bakery~Panadería mágica",
  "Potion lab~Pociones",
  "Castle builder~Construye el castillo",
  "Musical meadow~Prado musical",
  "Dragon rescue~Rescate del dragón",
  "Fashion studio~Estudio de moda",
  "Treasure trail~Ruta del tesoro",
];
export const levels = [
  0, 2, 8, 3, 6, 9, 4, 5, 2, 1, 7, 4, 9, 3, 0, 6, 1, 8, 5, 7, 6,
];
export const paints = [
  "#ff5476",
  "#ff9f43",
  "#ffdb46",
  "#50e492",
  "#48caff",
  "#666afe",
  "#ce83ff",
  "#f088d7",
  "#6ff6e6",
  "#fff7fa",
];
export function progress(ids: number[]) {
  const complete = places.map((_, i) =>
    [0, 1, 2].every((k) => ids.includes(i * 3 + k)),
  );
  const colors = complete.filter(Boolean).length;
  return {
    complete,
    colors,
    pets: ids.length * 2 + colors + Number(colors === 7),
    breeds: 2 + ids.length + colors,
    items: 2 + ids.length * 4 + colors * 2,
    stage: colors === 7 ? 3 : colors >= 4 ? 2 : colors >= 1 ? 1 : 0,
  };
}
export function restore(raw: string | null) {
  let data;
  try {
    data = JSON.parse(raw || "{}");
  } catch {
    data = null;
  }
  const valid = (v: unknown, max: number): v is number =>
    typeof v === "number" && Number.isInteger(v) && v >= 0 && v < max;
  const done: number[] = Array.from(
    new Set<number>(
      Array.isArray(data?.done)
        ? data.done.filter((v: unknown) => valid(v, 21))
        : [],
    ),
  );
  const p = progress(done);
  const pick = (v: unknown, n: number) => (valid(v, n) ? v : 0);
  return {
    done,
    breed: pick(data?.breed, p.breeds),
    pet: pick(data?.pet, p.pets),
    item: pick(data?.item, p.items),
    home: Array.from({ length: 5 }, (_, i) => pick(data?.home?.[i], 6)),
    daily: pick(data?.daily, 1000000),
  };
}
export function dayId(now: Date) {
  return Math.floor(
    Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000,
  );
}
export const mazes = [
  ["...#.", ".#.#.", ".#...", "###.#", "....."],
  [".#...", "...#.", "...#.", "...#.", "##..."],
  ["....#", "###.#", "....#", ".####", "....."],
  [".#...", "...#.", "####.", ".....", ".##.."],
];
export function move(board: string[], at: number, delta: number) {
  const to = at + delta;
  if (
    ![-5, -1, 1, 5].includes(delta) ||
    to < 0 ||
    to > 24 ||
    Math.abs((at % 5) - (to % 5)) > 1 ||
    board[Math.floor(to / 5)][to % 5] === "#"
  )
    return at;
  return to;
}

export function nextStep(board: string[], start: number, end: number) {
  const queue = [[start, 0]],
    seen = new Set([start]);
  for (const [cell, first] of queue) {
    if (cell === end) return first;
    for (const delta of [-5, -1, 1, 5]) {
      const to = move(board, cell, delta);
      if (!seen.has(to)) {
        seen.add(to);
        queue.push([to, first || delta]);
      }
    }
  }
  return 0;
}
