import {it,expect} from "vitest";
import {localVoices,readingChunks,spokenText} from "./Narration";
it("keeps effects and remote voices out of the default reading choice",()=>{
  const voice=(name:string,lang="en-US",localService=true)=>({name,lang,localService,voiceURI:name,default:false});
  const voices=[voice("Albert"),voice("Samantha"),voice("Ava (Enhanced)"),voice("Cloud Premium","en-US",false),voice("Paulina","es-MX")];
  expect(localVoices(voices,"en").map(v=>v.name)).toEqual(["Ava (Enhanced)","Samantha","Albert"]);
  expect(localVoices(voices,"es-MX").map(v=>v.name)).toEqual(["Paulina"]);
});
it("keeps decimal readings together and preserves page tracking",()=>{
  expect(readingChunks([{text:"It rose 3.05 m. Why?",page:2}])).toEqual([{text:"It rose 3.05 m.",page:2},{text:"Why?",page:2}]);
  expect(spokenText("3.05 · 85 km/h","en")).toBe("3 point 0 5, 85 kilometers per hour");
  expect(spokenText("20 °C · 70%","es-MX")).toBe("20 grados Celsius, 70 por ciento");
});
