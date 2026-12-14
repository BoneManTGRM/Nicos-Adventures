import {expect, test} from "vitest";
import {beam,defaults,experiment,hit,labs,lever,precipitation,targets,voltage} from "./scienceModel";
test("a gap keeps the bulb off even when the voltage doubles",()=>{
 const s={...defaults,cells:2,closed:false};
 expect(voltage(s)).toBe(3);
 expect(experiment("circuit",s,false).result).toBe("Off");
 expect(experiment("circuit",{...s,closed:true},false).result).toBe("Brighter");
});
test("flipping an end reverses the force and changing the gap alone does not",()=>{
 const get=(flip:boolean,gap:number)=>experiment("magnets",{...defaults,flip,gap},false).result;
 expect(get(true,1)).toEqual(get(true,3));
 expect(get(false,2)).not.toEqual(get(true,2));
});
test("weather model has dry, frozen, mixed, and liquid states",()=>{
 expect([-7,0,2,6].map(degrees=>precipitation({...defaults,degrees}))).toEqual(["snow","mix","mix","rain"]);
 expect(precipitation({...defaults,degrees:-8,wet:false})).toBe("clear");
});
test("all targets can be lit, on a common arc",()=>{
 for (const target of targets){
  expect(hit({...defaults,angle:target,target})).toBe(true);
  expect(Math.hypot(...beam(target))).toBeCloseTo(255);
 }
});
test("a block at twice the distance balances two blocks",()=>{
 expect(lever(defaults)).toBe(1);
 expect(lever({...defaults,right:4})).toBe(0);
 expect(lever({...defaults,right:4,left:1})).toBe(-1);
 for(const lab of labs){
  expect(experiment(lab,defaults,true).question).not.toBe(experiment(lab,defaults,false).question);
 }
});
