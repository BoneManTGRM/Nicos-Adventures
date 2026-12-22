import {it,expect} from "vitest";
import {course,advance,gates} from "./Orbit";
import {topics,cards} from "./wordTrips";
it("uses four distinct targets and three unambiguous English choices",()=>{
 for(let topic=0;topic<topics.length;topic++)for(let seed=0;seed<24;seed++){
  const set=gates(topic,seed);
  expect(new Set(set.map(g=>g.id)).size).toBe(4);
  for(const g of set){
   if(g.options.length!==3||!g.options.includes(g.id)||new Set(g.options.map(i=>cards[i].word)).size!==3)throw Error(cards[g.id].word)
   expect(g.options.filter(i=>cards[i].mx===cards[g.id].mx).length).toBe(1)
  }
 }
});
it("permits every star to be caught at different frame rates without double scoring",()=>{
 for(const fps of [20,30,60,120])for(let seed=0;seed<32;seed++){
  const stars=course(seed);let y=1,total=0;
  for(let tick=0;tick<fps*7;tick++){
   const a=advance(stars,y,stars.find(s=>!s.hit)?.lane??1,1/fps);
   y=a.y;total+=a.earned;
   if(a.done)break
  }
  expect(total).toBe(6)
 }
});
