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

import {nitro,result} from "./rallyRoad";
import {combine,prizes} from "./duel";
it("lets a player take the lead and recharge nitro",()=>{
 const m=startMotion(2);
 expect(nitro(m)).toBe(true);
 expect(nitro(m)).toBe(false);
 for(let i=0;i<3;i++){
  const obj=obstacle(3,i,2);
  m.x=m.lane=obj.lane;m.distance=obj.pos-.01;
  drive(m,.01,3,true,()=>{})
 }
 expect(m.charge).toBe(3);expect(m.stars).toBe(4);expect(result(m).crowns).toBe(1)
});
it("requires a jump in the correct lane for rings",()=>{
 const ring=obstacle(1,1,1);
 function attempt(jump:number){
  const m=startMotion(1);m.last=0;m.jump=jump;m.x=m.lane=ring.lane;m.distance=ring.pos-.01;
  drive(m,.02,1,true,()=>{});return result(m)
 }
 expect(attempt(0).rings).toBe(0);expect(attempt(.35).rings).toBe(1);
 const earned=combine(attempt(.35),{wins:1,chain:3,rings:0,crowns:1});
 expect(prizes(earned,12,en=>en).every(p=>p.open)).toBe(true);
 expect(prizes(earned,11,en=>en)[4].open).toBe(false)
});
it("races a moving opponent and freezes the outcome at the finish",()=>{
 for(const easy of [true,false]){
  const m=startMotion();
  nitro(m);
  while(!drive(m,.02,0,easy,()=>{})){}
  expect(result(m).wins).toBe(1);
  const distance=m.rival;
  drive(m,.02,0,easy,()=>{});expect(m.rival).toBe(distance)
 }
});
it("shows the sprint crown only after the car overtakes the rival",()=>{
 const m=startMotion();
 expect(result(m).crowns).toBe(0);
 m.distance=6;
 expect(result(m).crowns).toBe(1);
 m.rival=8;
 expect(result(m).crowns).toBe(0)
});

import {jumpOrSpin} from "./rallyRoad";
it("launches every lane and grants just one spin per ramp",()=>{
 for(const lane of [-1,0,1]){
  const m=startMotion();m.distance=33.99;m.last=1;m.lane=m.x=lane;
  drive(m,.02,0,true,()=>{});
  expect(m.air>0).toBe(true);
  expect(jumpOrSpin(m)).toBe(true);
  expect(jumpOrSpin(m)).toBe(false);
  expect(m.stars).toBe(4);
  expect(m.tricks).toBe(1);
  for(let i=0;i<200;i++)drive(m,.02,0,true,()=>{});
  expect(m.spin).toBe(0);expect(m.magnet).toBe(0)
 }
});
it("magnet catches distant stars but leaves ring jumps to the player",()=>{
 const m=startMotion(1);m.magnet=3;m.x=m.lane=1;m.distance=11.99;
 drive(m,.02,0,true,()=>{});expect(m.stars).toBe(1);
 m.distance=22.99;drive(m,.02,0,true,()=>{});expect(m.rings).toBe(0);
 m.distance=44.99;m.last=2;m.x=m.lane=-1;
 drive(m,.02,0,true,()=>{});expect(m.hit).toBe(0)
});
