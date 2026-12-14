import {test,expect} from "vitest";
import {slides,boundView,moveLens,sourceRect} from "./microscopeSlides";
import {photoCredits} from "../assets/microscope/photoCredits";

test("all slides have photo credits and three centerable bilingual structures",()=>{
 expect(slides).toHaveLength(4);
 expect(photoCredits).toHaveLength(slides.length);
 for(const [index,s] of slides.entries()){
  const credit=photoCredits[index];
  expect(credit.source).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
  expect(credit.terms).toMatch(/^https:\/\/creativecommons\.org\/licenses\/by(-sa)?\/4\.0\//);
  expect(credit.author.length).toBeGreaterThan(0);
  expect(s.parts).toHaveLength(3);
  for(const p of s.parts){
   expect(p.name).toHaveLength(2);
   expect(p.note).toHaveLength(2);
   const v=boundView({x:p.x,y:p.y,zoom:3});
   expect(v.x).toBe(p.x);
   expect(v.y).toBe(p.y);
  }
 }
});
test("pan stops at the edge even when zooming out",()=>{
 expect(boundView({x:-500,y:1800,zoom:6})).toEqual({x:80,y:880,zoom:6});
 expect(boundView({x:80,y:880,zoom:1})).toEqual({x:480,y:480,zoom:1});
});
test("pinching and dragging keep the same detail under the fingertips",()=>{
 const start={x:480,y:480,zoom:1};
 const from={x:.3,y:.7},to={x:.4,y:.65};
 const moved=moveLens(start,from,to,2);
 expect(moved.zoom).toBe(2);
 expect(moved.x+(to.x-.5)*960/moved.zoom).toBeCloseTo(960*from.x);
 expect(moved.y+(to.y-.5)*960/moved.zoom).toBeCloseTo(960*from.y);
 expect(moveLens(moved,to,from,.5)).toEqual(start);
 expect(moveLens(start,from,to,100).zoom).toBe(6);
});
test("export uses the same centered crop for landscape and portrait photos",()=>{
 const full={x:480,y:480,zoom:1};
 expect(sourceRect(2592,1944,full)).toEqual({x:324,y:0,span:1944});
 expect(sourceRect(1697,1817,full)).toEqual({x:0,y:60,span:1697});
 expect(sourceRect(2880,1920,{x:880,y:80,zoom:6})).toEqual({x:2080,y:0,span:320});
});
