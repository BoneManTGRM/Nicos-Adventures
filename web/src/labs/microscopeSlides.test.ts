import {test,expect} from "vitest";
import {slides,boundView} from "./microscopeSlides";

test("every labeled structure can be centered on each illustrated slide",()=>{
 for(const s of slides){
  expect(s.parts).toHaveLength(3);
  for(const p of s.parts){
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
