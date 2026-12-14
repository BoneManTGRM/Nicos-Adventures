import {expect,test} from "vitest";
import {maps,coordinate,neighbor,shortest,stopsReached} from "./mapRoutes";
test("the classroom handout retains its grid and compass",()=>{
 const town=maps[0];
 expect([coordinate(town.start),coordinate(town.goal)]).toEqual(["B4","D2"]);
 expect(coordinate(neighbor(town.start,0))).toBe("B3");
 expect(shortest(town.start,town.goal).map(coordinate)).toEqual(["C4","D4","D3","D2"]);
 expect(neighbor(4,1)).toBe(-1);
 expect(neighbor(5,3)).toBe(-1);
});
test("routes and field trips count actual moves in order",()=>{
 for(const scene of maps){
   expect(scene.places).toHaveLength(25);
   const path=[scene.start];
   for(const stop of scene.trip)path.push(...shortest(path[path.length-1],stop));
   expect(stopsReached(path,scene.trip)).toBe(3);
   expect(stopsReached(path.slice(0,-1),scene.trip)).toBe(2);
 }
 for(let from=0;from<25;from++)for(let to=0;to<25;to++){
   const route=shortest(from,to);
   expect(route.length).toBe(Math.abs(from%5-to%5)+Math.abs(Math.floor(from/5)-Math.floor(to/5)));
   let p=from;
   for(const next of route){
     expect([0,1,2,3].some(d=>neighbor(p,d)===next)).toBe(true);
     p=next;
   }
   expect(p).toBe(to);
 }
});
