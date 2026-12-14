import {expect,test} from "vitest";
import {shelf} from "./readingShelf";
import cues from "./narration/timing.json";

test("all illustrated stories have two complete, timed performances in each language",()=>{
 const tracks=import.meta.glob("./narration/*.mp3");
 const art=import.meta.glob("../assets/atlas/nl-story-*.webp");
 expect(Object.keys(tracks)).toHaveLength(shelf.length*4);
 expect(Object.keys(art)).toHaveLength(shelf.length);
 for(const [i,story] of shelf.entries()){
   expect(art["../assets/atlas/nl-story-"+(i+1)+".webp"]).toBeDefined();
   for(const voice of ["","alternate-"])for(const language of ["en","es-MX"]){
     const id=voice+language+"-"+(i+1)+".mp3";
     expect(tracks["./narration/nl-voice-"+id]).toBeDefined();
     const starts=cues[id as keyof typeof cues];
     expect(starts).toHaveLength(story.lines.length);
     expect(starts[0]).toBe(0);
     expect(starts.every((v,n)=>n===0 || v>starts[n-1])).toBe(true);
   }
 }
});
