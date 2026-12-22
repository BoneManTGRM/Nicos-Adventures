import {it,expect} from "vitest";
import {topics,cards,choices,firstNew,matches} from "./wordTrips";
import cues from "./tripCues.json";

it("keeps the six original topics and two bilingual examples per word",()=>{
 expect(topics[5][0]).toBe("Jump");
 expect(topics.length).toBe(36);
 expect(cards.length).toBe(4*topics.length);
 expect(new Set(cards.map(c=>c.word)).size).toBe(cards.length);
 const lines=new Set<string>();
 cards.forEach((card,i)=>{
  const options=choices(i);
  expect(new Set(options).size).toBe(3);
  expect(card.examples.length).toBe(2);
  if(i>=firstNew)expect(Object.hasOwn(cues,card.word)).toBe(true);
  card.examples.forEach(([en,mx],j)=>{
   lines.add(en);
   expect(Boolean(mx.trim())).toBe(true);
   const heard=options.filter(w=>new RegExp("\\b"+w+"\\b","i").test(en));
   expect(heard.join()).toBe(card.word);
   if(j===1||i>=firstNew)expect(Object.hasOwn(cues,en)).toBe(true);
  });
 });
 expect(lines.size).toBe(288);
});
it("finds cards by topic or translation without accents",()=>{
 expect(matches(20,"linea")).toBe(true);
 expect(matches(24,"TENNIS")).toBe(true);
 expect(matches(24,"raqueta")).toBe(true);
});
