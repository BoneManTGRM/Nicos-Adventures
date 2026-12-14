import { describe, expect, it } from "vitest";
import { books, readingScore } from "./fluencyBooks";
import { cards, choices, topics, playRange } from "./english/lexicon";
import { shelf } from "./readingShelf";
import storyTiming from "./narration/timing.json";

describe("Partner reading", () => {
  it("counts each marked word once, through the last word reached", () => {
    expect(readingScore(10, [1, 1, 5, 9, 10, -1], 15)).toEqual({missed:3, right:7, accuracy:70, rate:28});
    expect(readingScore(70, [4], 60)).toEqual({missed:1, right:69, accuracy:99, rate:69});
    expect(readingScore(3, [0, 1, 2], 12)).toEqual({missed:3, right:0, accuracy:0, rate:0});
  });
  it("does not invent a pace for a missing or subsecond sample", () => {
    expect(readingScore(0, [], 60).accuracy).toBeNull();
    expect(readingScore(0, [], 60).rate).toBeNull();
    expect(readingScore(90, [], .2).rate).toBeNull();
  });
  it("has two progressively longer passages per level and two checks in each language", () => {
    expect(books).toHaveLength(6);
    for (const lang of [0,1]) {
      const counts = books.map(b=>b.passage[lang].split(" ").length);
      for (const [i,book] of books.entries()) {
        expect(book.passage[lang]).not.toMatch(/\s{2}|^ | $/);
        if (i>1) expect(counts[i]).toBeGreaterThan(Math.max(...counts.slice(0, i-i%2)));
        expect(book.quiz).toHaveLength(2);
        for (const [ask,a,b,c,key] of book.quiz) {
          expect(ask[lang]).toContain("?");
          expect(new Set([a[lang], b[lang], c[lang]]).size).toBe(3);
          expect([a[lang],b[lang],c[lang]][key]).toBeTruthy();
        }
      }
    }
  });
});

describe("English listening and speaking", () => {
  it("has one unique target in each recorded sentence and exactly one correct choice", () => {
    expect(cards).toHaveLength(24);
    expect(new Set(cards.map(c=>c.word)).size).toBe(24);
    expect(topics.length * 4).toBe(cards.length);
    for(const [i,c] of cards.entries()){
      const sentence=shelf[Math.floor(i/4)].lines[i%4][0];
      expect(sentence.toLowerCase().match(/[a-z]+/g)).toContain(c.word);
      expect(choices(i)).toContain(c.word);
      expect(new Set(choices(i)).size).toBe(3);
      expect(c.prompt.every(Boolean) && c.tip.every(Boolean)).toBe(true);
    }
  });
  it("keeps the 24 word clips disjoint and the story cues in order", () => {
    let end=0;
    for(const card of cards) {
      const [start,stop]=playRange(card.word);
      expect(start).toBeGreaterThanOrEqual(end);
      expect(stop-start).toBeGreaterThan(.4);
      end=stop;
    }
    const timing:Record<string,number[]>=storyTiming;
    for(const i of topics.keys()){
      const cues=timing["en-"+(i+1)+".mp3"];
      expect(cues).toHaveLength(4);
      expect(cues.every((v,i)=>i===0?v===0:v>cues[i-1])).toBe(true);
    }
  });
});
