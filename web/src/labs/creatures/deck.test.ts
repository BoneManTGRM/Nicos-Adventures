import {missions} from "./missions";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  arcana, cardNumber, earn, finishes, forMix, fresh, keyFor, nameFor,
  persist, putCard, readDeck, safeName, type Deck,
} from "./deck";
import { species } from "./species";

const blank = (): Deck => ({ stars: [], cards: [] });
const recipe = { ears: 0, wings: 2, feet: 0, mood: 0, color: 0 };
const wild = species.map((_, i) => fresh(i));

describe("Creature field guide", () => {
  it("keeps the illustrated animals and power challenges in card-number order", () => {
    expect(species.map(s => s.name)).toEqual([
      "Solumi", "Musgato", "Veluma", "Coraluz", "Inkora", "Voltala",
      "Nivaro", "Brinumi", "Rocarlo", "Dunalí", "Rocíno", "Arenix",
    ]);
    expect(arcana.length * 3).toBe(species.length);
    for (const s of species) {
      expect(s.source.trim()).not.toBe("");
      expect(new URL(s.url).protocol).toBe("https:");
      expect(s.options).toHaveLength(3);
      expect([0, 1, 2]).toContain(s.correct);
      for (const pair of [s.animal, s.power, s.fact, s.trade, s.question, ...s.options, s.explain]) {
        expect(pair).toHaveLength(2);
        expect(pair.every(line => line.trim().length > 0), s.name).toBe(true);
      }
      for (const language of [0, 1]) {
        const choices = s.options.map(pair => pair[language]);
        expect(new Set(choices).size, s.name).toBe(3);
        expect(s.animal[language].length).toBeLessThanOrEqual(18);
        expect(s.power[language].length).toBeLessThanOrEqual(19);
        expect(Math.max(s.fact[language].length, s.trade[language].length)).toBeLessThanOrEqual(100);
        expect(choices.every(option => option.length <= 32)).toBe(true);
      }
    }
    for (const language of [0, 1]) {
      for (const field of ["animal", "power", "question"] as const) {
        expect(new Set(species.map(s => s[field][language])).size).toBe(species.length);
      }
    }
    expect(new Set(species.map(s => s.correct))).toEqual(new Set([0, 1, 2]));
  });

  it("offers a valid bilingual foil palette for every starting card", () => {
    expect(finishes).toHaveLength(4);
    for (const [en, es, ...colors] of finishes) {
      expect(en.trim() && es.trim()).toBeTruthy();
      for (const color of colors) expect(color).toMatch(/^#[0-9a-f]{6}$/i);
    }
    wild.forEach((card, id) => {
      expect(cardNumber(card)).toBe("#" + String(id + 1).padStart(3, "0"));
      expect(finishes[card.foil]).toBeDefined();
      expect(nameFor(card)).toBe(species[id].name);
    });
  });

  it("gives all 1,280 recipes unique keys and consecutive numbers apart from the 12 wild cards", () => {
    const keys = new Set(wild.map(keyFor));
    const numbers = new Set(wild.map(cardNumber));
    const four = [0, 1, 2, 3];
    const names = new Set<string>();
    let index = 0;
    for (const color of [...four, 4]) for (const mood of four) for (const feet of four) {
      for (const wings of four) for (const ears of four) {
        const card = forMix({ ears, wings, feet, mood, color });
        const key = keyFor(card);
        const number = cardNumber(card);
        expect(number).toBe("M" + String(++index).padStart(4, "0"));
        expect(species[card.id], number).toBeDefined();
        expect(finishes[card.foil], number).toBeDefined();
        expect(nameFor(card).trim(), number).not.toBe("");
        names.add(nameFor(card));
        keys.add(key);
        numbers.add(number);
      }
    }
    expect(names.size).toBe(5);
    expect(keys.size).toBe(1292);
    expect(numbers.size).toBe(1292);
  });

  it("uses nicknames when present, limits Unicode names and removes direction overrides", () => {
    expect(nameFor({ ...wild[0], name: "   " })).toBe(species[0].name);
    expect(nameFor({ ...forMix(recipe), name: "  Luz  " })).toBe("Luz");
    expect(safeName("A\n\u0000\u202eB\u2066C\u2069")).toBe("ABC");
    expect(safeName("Á".repeat(13) + "🦇🦎")).toBe("Á".repeat(13) + "🦇");
  });
});

describe("Card album", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("moves updated cards to the front without earning stars or duplicating a recipe", () => {
    const mix = forMix(recipe);
    const original = putCard(putCard(blank(), mix), fresh(mix.id));
    const edited = { ...mix, id: 5, foil: 2, name: "Chispa" };
    const deck = putCard(original, edited);
    expect(deck).toEqual({ cards: [edited, fresh(mix.id)], stars: [] });
    expect(original.cards[1]).toEqual(mix);
    expect(cardNumber(edited)).toBe(cardNumber(mix));
  });

  it("awards one star per species even across wild cards, remixes and repeated wins", () => {
    const mix = forMix(recipe);
    const second = forMix({ ...recipe, mood: 3 });
    const deck = earn(earn(earn(blank(), mix), second), fresh(mix.id));
    expect(deck.stars).toEqual([mix.id]);
    expect(deck.cards).toHaveLength(3);
    const complete = wild.reduce(earn, deck);
    expect(new Set(complete.stars)).toEqual(new Set(wild.map(c => c.id)));
    expect(complete.stars).toHaveLength(12);
    expect(complete.cards).toHaveLength(14);
  });

  it("preserves order, stars, finishes and edits on reload without changing unrelated storage", () => {
    const store = new Map([["nico-labs/creature-cards/v0", "old"]]);
    vi.stubGlobal("localStorage", { getItem: store.get.bind(store), setItem: store.set.bind(store) });
    expect(readDeck()).toEqual(blank());
    const deck = putCard(earn(blank(), wild[4]), { ...forMix(recipe), id: 11, name: "Río", foil: 3 });
    expect(persist(deck)).toBe(true);
    expect(readDeck()).toEqual(deck);
    expect(store.get("nico-labs/creature-cards/v0")).toBe("old");
    expect(persist(blank())).toBe(true);
    expect(readDeck()).toEqual(blank());
  });

  it("ignores invalid cards and stars while keeping valid entries, including cards without a recipe", () => {
    const card = fresh(4);
    const bad = fresh(5);
    const data = {
      stars: [4, 4, -1, 12, "5", 2.5, null, 0],
      cards: [
        null, "card", {}, { ...card, id: 12 }, { ...card, id: -1 }, { ...card, id: "2" },
        { ...bad, foil: 4 }, { ...bad, foil: 1.5 }, { ...bad, name: null },
        { ...card, recipe: null }, { ...card, recipe: {} },
        { ...card, recipe: { ...recipe, feet: 4 } }, { ...card, recipe: { ...recipe, color: 5 } },
        { ...card, recipe: { ...recipe, ears: -1 } }, { ...card, recipe: { ...recipe, mood: 1.1 } },
        { ...card, recipe: { ...recipe, wings: "1" } },
        { ...card, name: "Luz\u202e" }, forMix(recipe), forMix(recipe),
      ],
    };
    vi.stubGlobal("localStorage", { getItem: () => JSON.stringify(data) });
    expect(readDeck()).toEqual({ stars: [4, 0], cards: [{ ...card, name: "Luz" }, forMix(recipe)] });
  });

  it("handles missing, obsolete, broken or inaccessible storage without crashing", () => {
    for (const raw of [null, "{", "null", "[]", '{"cards":[]}', '{"stars":[],"cards":{}}']) {
      vi.stubGlobal("localStorage", { getItem: () => raw });
      expect(readDeck()).toEqual(blank());
    }
    const blocked = () => { throw Error("storage blocked"); };
    vi.stubGlobal("localStorage", { getItem: blocked, setItem: blocked });
    expect(readDeck()).toEqual(blank());
    expect(persist(earn(blank(), wild[1]))).toBe(false);
  });
});


it("offers three different helpers per mission and keeps the matching card's gem",()=>{
  expect(missions).toHaveLength(species.length);
  const store=new Map<string,string>();
  vi.stubGlobal("localStorage",{getItem:store.get.bind(store),setItem:store.set.bind(store)});
  try {
    for(const [i,m] of missions.entries()){
      expect(m.choices).toContain(i);
      expect(new Set(m.choices).size).toBe(3);
      m.choices.forEach(n=>expect(species[n]).toBeDefined());
      for(const text of [m.title,m.task,m.win])expect(text.every(t=>t.trim()!=="")).toBe(true);
      persist({...blank(),gems:[i,i,-1,12]});
      expect(earn(readDeck(),fresh(i)).gems).toEqual([i]);
    }
  } finally {vi.unstubAllGlobals();}
});
