import { describe, expect, it } from 'vitest';
import { flowers, start, walkable } from '../games/tlalmanalco/layout.js';
import { all, findRoute, newPlayer, restore, step } from '../games/tlalmanalco/play.js';

const idle = {right:0,forward:0,pan:0};
const tick=(p,input=idle,onPick=()=>{})=>step(p,1/60,input,onPick);

describe('Tlalmanalco',()=>{
  it('keeps Mariposa on the bridge and lets her cross into town',()=>{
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
