import { stops, trailhead, groundLevel } from '../games/tlalmanalco/highlands.js';
import { describe, expect, it } from 'vitest';
import { flowers, start, walkable, insideNave, nearDoor, bridges, landmarks, ringHeight } from '../games/tlalmanalco/layout.js';
import { all, findRoute, newPlayer, restore, step, visitChurch, travelTo, visitTrail, observe, nearbyAnimal } from '../games/tlalmanalco/play.js';

const idle = {right:0,forward:0,pan:0};
const tick=(p,input=idle,onPick=()=>{})=>step(p,1/60,input,onPick);

describe('Tlalmanalco',()=>{
  it('keeps El Rayo on the bridge and lets him cross into town',()=>{
    const p=newPlayer();
    for(let i=0;i<90;i++) tick(p,{...idle,right:1});
    expect(p.x).toBeLessThan(1.5);
    expect(p.x).toBeGreaterThan(1);
    for(let i=0;i<96;i++) tick(p,{...idle,forward:1});
    expect(p.z).toBeLessThan(14);
    expect(walkable(p.x,p.z)).toBe(true);
  });
  it('reaches every map pin from every other pin without passing through houses or water',()=>{
    for (const from of [start,...flowers]) for (const goal of flowers) {
      if (goal===from)continue;
      const p={...newPlayer(),x:from.x,z:from.z,route:findRoute(from,goal)};
      expect(p.route.length).toBeGreaterThan(0);
      let blocked=false;
      for(let i=0;i<900&&p.route.length;i++){
        tick(p);blocked ||= !walkable(p.x,p.z);
      }
      expect(blocked).toBe(false);
      expect(p.route).toHaveLength(0);
      expect(Math.hypot(p.x-goal.x,p.z-goal.z)).toBeLessThan(1.5);
    }
  });
  it('handles manual takeover and collects each flower only once, including after resume',()=>{
    let p=newPlayer();
    p.route=findRoute(p,flowers[2]);
    tick(p,{...idle,forward:1});
    expect(p.route).toHaveLength(0);
    const found=[];
    for (const f of flowers){
      p=restore(p);
      p.route=findRoute(p,f);
      for(let i=0;i<650;i++) tick(p,idle,index=>found.push(index));
    }
    expect(found).toEqual([0,1,2,3,4]);
    expect(p.collected).toBe(all);
    expect(p.win).toBe(true);
    expect(newPlayer().collected).toBe(0);
  });
  it('discards invalid saved positions and transient actions',()=>{
    expect(restore({collected:3,x:-9,z:9,vy:3,pose:1})).toEqual({...newPlayer(),collected:3});
    expect(restore({collected:99})).toEqual(newPlayer());
  });
});

describe('San Luis church',()=>{
  it('enters and leaves at a walkable location without losing the quest',()=>{
    const p={...newPlayer(),collected:7,minutes:529,route:[flowers[4]]};
    visitChurch(p,false);
    expect(nearDoor(p)).toBe(true);
    expect(walkable(p.x,p.z)).toBe(true);
    visitChurch(p,true);
    expect(p.inside).toBe(true);
    expect(p.route).toEqual([]);
    expect(insideNave(p.x,p.z)).toBe(true);
    const saved=restore(p);
    expect(saved.inside).toBe(true);
    expect(saved.collected).toBe(7);
    expect(saved.minutes).toBe(529);
    visitChurch(saved,false);
    expect(saved.inside).toBe(false);
    expect(nearDoor(saved)).toBe(true);
    expect(saved.collected).toBe(7);
  });
  it('keeps the nave, transept and both side aisles clear and blocks the pews and altar',()=>{
    const p=newPlayer();
    visitChurch(p,true);
    for(let i=0;i<320;i++)tick(p,{...idle,forward:1});
    expect(p.z).toBeLessThan(-9);
    expect(p.z).toBeGreaterThan(-9.37);
    for(const x of [-5.56,0,5.56]){
      for(let z=-9;z<9;z+=.1)expect(insideNave(x,z)).toBe(true);
    }
    for(let x=-5.6;x<5.6;x+=.1)expect(insideNave(x,0)).toBe(true);
    expect(insideNave(3.08,6.7)).toBe(false);
    expect(insideNave(-3.08,6.7)).toBe(false);
    expect(p.collected).toBe(0);
  });
});

describe('the expanded valley',()=>{
  it('keeps each bridge open from bank to bank and prevents walking into the river',()=>{
    expect(bridges).toEqual([-30,0,30]);
    for(const x of bridges){
      for(let i=0;i<=26;i++){
        const z=14+i/2;
        expect(walkable(x,z)).toBe(true);
        if(z>=15&&z<=26){
          expect(walkable(x+1.6,z)).toBe(false);
          expect(walkable(x-1.6,z)).toBe(false);
        }
      }
    }
  });
  it('connects town to every landmark by foot and guides walkers home across the river',()=>{
    for(const place of landmarks){
      for(const [origin,end] of [[start,place],[place,flowers[0]]]){
        const route=findRoute(origin,end);
        expect(route.length).toBeGreaterThan(0);
        const p={...newPlayer(),x:origin.x,z:origin.z,route};
        let blocked=false;
        for(let i=0;i<1800&&p.route.length;i++){
          tick(p);blocked ||= !walkable(p.x,p.z);
        }
        expect(blocked).toBe(false);
        expect(p.route).toHaveLength(0);
        expect(Math.hypot(end.x-p.x,end.z-p.z)).toBeLessThan(1.5);
      }
    }
  });
  it('preserves stamps, time and the flower hunt through travel, church visits and reloads',()=>{
    const p={...newPlayer(),collected:9,minutes:607};
    visitChurch(p,true);
    for(const place of landmarks){
      travelTo(p,place);
      expect(walkable(p.x,p.z)).toBe(true);
      expect(p.inside).toBe(false);
      expect(p.collected).toBe(9);
      expect(p.minutes).toBe(607);
    }
    expect(p.stamps).toBe(15);
    expect(ringHeight(p.x,p.z)).toBe(.32);
    visitChurch(p,true);
    expect(restore(p).stamps).toBe(15);
    expect(restore({collected:9,stamps:256}).stamps).toBe(0);
    expect(restore({collected:9}).collected).toBe(9);
  });
});

describe('mountain trails',()=>{
  it('connects the town, trailhead, lake, cabin and deck without crossing the railings or the pond',()=>{
    const p=newPlayer();
    expect(walkable(-29,-91)).toBe(false);
    expect(walkable(31,-91)).toBe(false);
    expect(walkable(0,-136.72)).toBe(false);
    for(const stop of [trailhead,...stops,flowers[0]]){
      p.route=findRoute(p,stop);
      expect(p.route.length).toBeGreaterThan(0);
      let blocked=false;
      for(let i=0;i<2900&&p.route.length;i++){
        tick(p);blocked ||= !walkable(p.x,p.z);
      }
      expect(blocked).toBe(false);
      expect(p.route).toHaveLength(0);
      expect(Math.hypot(stop.x-p.x,stop.z-p.z)).toBeLessThan(1.5);
    }
    expect(groundLevel(0,-48)).toBe(0);
    expect(groundLevel(0,-76)).toBe(5);
    expect(groundLevel(0,-132)).toBeCloseTo(13.18);
  });
  it('awards each wildlife encounter once and preserves old progress during travel',()=>{
    const p=restore({collected:3,stamps:15,x:0,z:21,minutes:667});
    expect(p.sightings).toBe(0);
    expect(observe(p)).toBe(-1);
    for(const [i,stop] of stops.entries()){
      visitTrail(p,stop);
      expect(nearbyAnimal(p)).toBe(i);
      expect(observe(p)).toBe(i);
      expect(observe(p)).toBe(-1);
      expect(p.sightings).toBe((1<<(i+1))-1);
    }
    p.companion=false;
    visitChurch(p,true);
    expect(nearbyAnimal(p)).toBe(-1);
    travelTo(p,landmarks[1]);
    expect(restore(p)).toMatchObject({sightings:7,companion:false,collected:3,stamps:15,minutes:667});
    expect(restore({...p,sightings:8}).sightings).toBe(0);
    expect(newPlayer().sightings).toBe(0);
  });
});
