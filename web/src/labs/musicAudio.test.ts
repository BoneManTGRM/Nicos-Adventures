import {voices,percussion,drums} from "./soundBank";
import {expect,it} from "vitest";
import {echoSeconds,pitches,renderNotes,wave} from "./musicAudio";

it("spans an octave and gives echoes the complete round trip",()=>{
  expect(pitches[5]).toBe(440);
  expect(pitches[7]/pitches[0]).toBeCloseTo(2,8);
  expect(echoSeconds(100,false)).toBeCloseTo(200/343);
  expect(echoSeconds(100,true)).toBeCloseTo(200/1500);
});
it("keeps each voice periodic, finite and below clipping with chords",()=>{
  for(const voice of voices.keys()){
    expect(wave(1,voice)).toBeCloseTo(wave(1+2*Math.PI,voice),8);
    const audio=renderNotes([[220,330,440],[440],[880]],.25,voice,1);
    expect(audio.every(x=>Number.isFinite(x)&&Math.abs(x)<1)).toBe(true);
    expect(audio.some(x=>Math.abs(x)>.05)).toBe(true);
  }
});
it("offers distinct percussion with repeatable playback",()=>{
  const hits=drums.map((_,i)=>percussion(i));
  expect(new Set(hits.map(hit=>hit.slice(0,128).join(","))).size).toBe(drums.length);
  hits.forEach((hit,i)=>{
    expect(hit.every(x=>Number.isFinite(x)&&Math.abs(x)<1)).toBe(true);
    expect(hit.some(x=>Math.abs(x)>.04)).toBe(true);
    const repeat=percussion(i); expect(hit.every((x,j)=>x===repeat[j])).toBe(true);
  });
});
