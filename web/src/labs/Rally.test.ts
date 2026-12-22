import {it,expect} from "vitest";
import {drive,startMotion,obstacle} from "./rallyRoad";
import {question} from "./Rally";
import {units} from "./islandBank";
import lessons from "./elSpeak.json";
import words from "./echoCues.json";

it("has distinct answers and recorded prompts at every level",()=>{
 const audio={...words,...lessons};
 for(let b=0;b<units.length;b++)for(let s=0;s<60;s++)for(let i=0;i<12;i++){
  const q=question(b,s,i);
  if(!q.key.trim()||!q.choices.includes(q.key)||new Set(q.choices).size!==3||
     (q.kind===1?!q.line.includes("___"):!Object.hasOwn(audio,q.word)))throw Error([b,s,i,q.word].join("/"))
 }
});
it("finishes every stretch at either speed without requiring perfect steering",()=>{
 for(const easy of [true,false])for(let s=0;s<36;s++){
  const m=startMotion();let count=0;
  while(!drive(m,1/60,s,easy,()=>{})&&count<1200)count++;
  expect(m.last).toBe(8);expect(count<1200).toBe(true)
 }
});
it("rewards collecting a star, jumping a rock and taking turbo",()=>{
 function pass(i:number,jump=0){
  const item=obstacle(0,i),m={...startMotion(),jump,distance:item.pos-.01,x:item.lane,lane:item.lane,last:i-1};
  drive(m,.02,0,true,()=>{});return m
 }
 expect(pass(0).stars).toBe(1);expect(pass(3).hit).toBe(.5);expect(pass(3,.4).stars).toBe(2);expect(pass(5).boost).toBe(2)
});

import {topicQuestion} from "./Rally";
import {topics} from "./wordTrips";
it("gives every topic three rounds using all four words and both examples",()=>{
 for(let i=0;i<topics.length;i++){
  const seen=new Set<string>();
  for(let at=0;at<12;at++){
   const q=topicQuestion(i,17,at);
   expect(Math.floor(q.id/4)).toBe(i);
   expect(new Set(q.options).size).toBe(3);
   expect(q.options.includes(q.key)).toBe(true);
   if(q.stage===1)expect(q.mask.includes("___")).toBe(true);
   if(q.stage<2)seen.add(q.en);
  }
  expect(seen.size).toBe(8);
 }
});
