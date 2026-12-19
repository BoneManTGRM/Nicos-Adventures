import type { Language, StoryRecord } from "../types";
import { defaultStoryTitle, STORY_OPTIONS, buildStoryPages } from "./storyBook";
import { buildAdventurePages } from "./storyAdventure";

export const surpriseTitles = {
  en: [
    "The Lantern That Sneezed",
    "The Mystery of the Snail’s Hat",
    "The Letter That Learned to Hop",
    "A Footprint Among the Stars",
  ],
  "es-MX": [
    "La linterna que estornudó",
    "El misterio del caracol con sombrero",
    "La carta que aprendió a saltar",
    "Una huella entre las estrellas",
  ],
};
export function storyTitle(title: string, language: Language) {
  const titles = (l: Language) => [
    defaultStoryTitle(l),
    ...surpriseTitles[l],
    l === "en" ? "Untitled Story" : "Cuento sin título",
  ];
  const index = titles(language === "en" ? "es-MX" : "en").indexOf(title);
  return titles(language)[index] ?? title;
}
// Keep the original record intact. Only the built-in templates have parallel text.
export function storyIn(
  story: StoryRecord,
  language: Language,
  choices: readonly number[] = story.adventureChoices ?? [],
): StoryRecord {
  if (story.language === language) return story;
  const character = (name: string) => {
    const match =
      /^(.+)'s BoltBot$/.exec(name) ?? /^BoltBot de (.+)$/.exec(name);
    return !match
      ? name
      : language === "en"
        ? match[1] + "'s BoltBot"
        : "BoltBot de " + match[1];
  };
  const local = {
    ...story,
    hero: character(story.hero),
    companion: story.companion ? character(story.companion) : story.companion,
    language,
    title: storyTitle(story.title, language),
  };
  for (const key of Object.keys(
    STORY_OPTIONS,
  ) as (keyof typeof STORY_OPTIONS)[]) {
    const values = STORY_OPTIONS[key];
    const i = (values[story.language] as readonly string[]).indexOf(
      story[key] ?? "",
    );
    if (i >= 0) local[key] = values[language][i];
  }
  // Never replace pages written or imported outside the story generator.
  if (story.pages?.length) {
    const generated =
      story.adventureVersion === 1
        ? buildAdventurePages(story, choices)
        : buildStoryPages(story);
    if (
      story.pages.length !== generated.length ||
      story.pages.some((page, i) => page !== generated[i])
    )
      return local;
  }
  local.pages =
    local.adventureVersion === 1
      ? buildAdventurePages(local, choices)
      : buildStoryPages(local);
  return local;
}
