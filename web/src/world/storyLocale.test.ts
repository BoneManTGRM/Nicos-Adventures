import { it, expect } from "vitest";
import { STORY_OPTIONS, defaultStoryTitle } from "./storyBook";
import { buildAdventurePages } from "./storyAdventure";
import { storyIn, surpriseTitles } from "./storyLocale";
import type { StoryRecord } from "../types";
const base: StoryRecord = {
  id: "1",
  language: "en",
  title: defaultStoryTitle("en"),
  hero: "Ari",
  companion: "Becca",
  specialDetail: "✨ 42",
  adventureVersion: 1,
  place: STORY_OPTIONS.place.en[0],
  ending: STORY_OPTIONS.ending.en[0],
  problem: STORY_OPTIONS.problem.en[0],
};
it("round trips all options and both decisions through all six pages", () => {
  for (let i = 0; i < 8; i++)
    for (const a of [0, 1])
      for (const b of [0, 1]) {
        const book: StoryRecord = {
          ...base,
          adventureChoices: [a, b],
          title: surpriseTitles.en[i] ?? base.title,
        };
        for (const k of Object.keys(
          STORY_OPTIONS,
        ) as (keyof typeof STORY_OPTIONS)[])
          book[k] = STORY_OPTIONS[k].en[i];
        book.pages = buildAdventurePages(book, [a, b]);
        const es = storyIn(book, "es-MX");
        expect(es.pages).toHaveLength(6);
        expect(es.pages?.[3]).toContain("✨ 42");
        expect(es.title).not.toBe(book.title);
        for (const k of Object.keys(
          STORY_OPTIONS,
        ) as (keyof typeof STORY_OPTIONS)[])
          expect(es[k]).toBe(STORY_OPTIONS[k]["es-MX"][i]);
        expect(storyIn(es, "en")).toEqual(book);
      }
});
it("preserves personal titles and independently written pages", () => {
  const book = { ...base, title: "Ari & Mimi", pages: ["My own words"] };
  expect(storyIn(book, "es-MX")).toMatchObject({
    title: book.title,
    pages: book.pages,
  });
});
