// The save schema is shared by the browser and non-React tools.
export type Recipe = Record<"ears"|"wings"|"feet"|"mood"|"color",number>;
export type Card = {id:number; name:string; foil:number; recipe?:Recipe};
export type Deck = {gems?:number[]; stars:number[]; cards:Card[]};
export type Collection = {pictures:number[]; atoms:number[]; symbols:number[];quiz?:number[]};

export type LabProgress = {
  creatures?: Deck;
  stickers?: Collection;
  discoveries?: number[];
};

// Save format bounds. Keep catalog contents out of the app's initial bundle.
export const collectionSizes = { species: 12, pictures: 9, atoms: 20, symbols: 118, discoveries: 5 };
export const legacyLabKeys = {
  creatures: "nico-labs/creature-cards/v1",
  stickers: "nico-labs/element-stickers/v1",
  discoveries: "nico-labs/black-hole/v1",
} satisfies Record<keyof LabProgress, string>;

function numbers(value: unknown, count: number, start = 1): number[] {
  return Array.isArray(value)
    ? [...new Set<number>(value.filter(n => Number.isInteger(n) && n >= start && n < start + count))]
    : [];
}

function fields(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
}

export const safeName = (s: string) =>
  Array.from(s.replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g, "")).slice(0, 14).join("");

export const keyFor = (c: Card) => c.recipe
  ? "M" + [c.recipe.ears, c.recipe.wings, c.recipe.feet, c.recipe.mood, c.recipe.color].join("")
  : "W" + c.id;

const valid = (n: unknown, max: number): n is number =>
  typeof n === "number" && Number.isInteger(n) && n >= 0 && n < max;

export function normalizeDeck(value: unknown): Deck {
  const d = fields(value);
  if (!Array.isArray(d.stars) || !Array.isArray(d.cards)) return { stars: [], cards: [] };
  const stars = numbers(d.stars, collectionSizes.species, 0);
  const gems = numbers(d.gems, collectionSizes.species, 0);
  const cards = new Map<string, Card>();
  for (const raw of d.cards) {
    const { id, name, foil, recipe } = fields(raw);
    if (!valid(id, collectionSizes.species) || !valid(foil, 4) || typeof name !== "string") continue;
    const card: Card = { id, foil, name: safeName(name) };
    if (recipe !== undefined) {
      const { ears, wings, feet, mood, color } = fields(recipe);
      if (!valid(ears, 4) || !valid(wings, 4) || !valid(feet, 4) || !valid(mood, 4) || !valid(color, 5)) continue;
      card.recipe = { ears, wings, feet, mood, color };
    }
    cards.set(keyFor(card), card);
  }
  return { stars, cards: [...cards.values()], ...(gems.length ? { gems } : {}) };
}

export function normalizeStickers(value: unknown): Collection {
  const data = fields(value);
  // Stable challenge IDs are bounded and deduplicated on import.
  const quiz = numbers(data.quiz, 16000).slice(0, 2000);
  return {
    ...(quiz.length ? { quiz } : {}),
    pictures: numbers(data.pictures, collectionSizes.pictures),
    atoms: numbers(data.atoms, collectionSizes.atoms),
    symbols: numbers(data.symbols, collectionSizes.symbols),
  };
}

export function normalizeLabProgress(raw: unknown): LabProgress | undefined {
  const data = fields(raw);
  if (!data.creatures && !data.stickers && !data.discoveries) return;
  const progress: LabProgress = {};
  const deck = normalizeDeck(data.creatures);
  if (deck.cards.length || deck.stars.length || deck.gems?.length) progress.creatures = deck;
  const stickers = normalizeStickers(data.stickers);
  if (stickers.pictures.length || stickers.atoms.length || stickers.symbols.length || stickers.quiz?.length) progress.stickers = stickers;
  const discoveries = numbers(data.discoveries, collectionSizes.discoveries);
  if (discoveries.length) progress.discoveries = discoveries;
  return Object.keys(progress).length ? progress : undefined;
}
