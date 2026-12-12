import { describe, expect, it } from 'vitest';
import { Scene } from 'three';
import { newCup, tickCup, cupArt } from '../games/tlalmanalco/cup.js';
import { newPlayer, step } from '../games/tlalmanalco/play.js';
import { walkable, ringHeight } from '../games/tlalmanalco/layout.js';

const dt=1/60;
const idle={right:0,forward:0,pan:0};
const player=()=>({...newPlayer(),x:0,z:46});

describe('Volcano Cup',()=>{
  it('allows a perfect run with regular movement and jumps on every route',()=>{
    for(let start=0;start<8;start++)for(const direction of [.1,.9]){
      const rolls=[start/8,direction];
      const s=newCup(()=>rolls.shift()),p=player(),events=[];
      expect(new Set(s.route.map(({x,z})=>x+','+z)).size).toBe(6);
      s.route.forEach(({x,z},i)=>{
        expect(walkable(x,z)).toBe(true);
        expect(ringHeight(x,z)).toBe(.32);
        const prev=i?s.route[i-1]:p;
        expect(Math.hypot(x-prev.x,z-prev.z)).toBeGreaterThan(i?5:2);
      });
      while(!s.done&&s.elapsed<10){
        if(!s.wave&&s.nextWave-s.elapsed<.1&&!p.jump&&!p.vy)p.vy=6.75;
        step(p,dt,{right:s.target.x-p.x,forward:p.z-s.target.z,pan:0},()=>{});
        const event=tickCup(s,p,dt);
        if(event)events.push(event);
      }
      expect(events).toEqual(['star','star','star','star','star','win']);
      expect(s).toMatchObject({done:true,won:true,perfect:true,stars:6,bestCombo:6,hits:0});
      expect(s.remaining).toBeCloseTo(45-s.elapsed);
      const result=structuredClone(s);
      expect(tickCup(s,p,1)).toBe(null);
      expect(s).toEqual(result);
    }
  });

  it('keeps both the rope sides and open entrances inside the playable mat',()=>{
    const s=newCup(),p=player();
    for(const x of [-9,9])for(const z of [37,55]){
      Object.assign(p,{x,z});
      tickCup(s,p,dt);
      expect(Math.abs(p.x)).toBeLessThan(3.5);
      expect(Math.abs(p.z-46)).toBeLessThan(3.5);
      expect(walkable(p.x,p.z)).toBe(true);
    }
  });

  it('allows early and last-moment jumps, including a landing on the trailing glow',()=>{
    for(const lead of [.6,.3,.05]){
      const s=newCup(()=>0),p={...player(),x:2.4};
      tickCup(s,p,s.nextWave);
      const arrival=s.wave.start+p.x/s.wave.speed;
      while(s.elapsed<arrival+1){
        if(s.elapsed>=arrival-lead&&s.elapsed<arrival&&!p.vy&&!p.jump)p.vy=6.75;
        step(p,dt,idle,()=>{});
        tickCup(s,p,dt);
      }
      expect(p.jump).toBe(0);
      expect(s.hits).toBe(0);
    }
  });

  it('takes a single small time penalty per crossing and resets just the current streak',()=>{
    const s=newCup(()=>0),p=player();
    for(let i=0;i<2;i++)expect(tickCup(s,Object.assign(p,s.target),.4)).toBe('star');
    Object.assign(p,{x:0,z:46});
    expect(tickCup(s,p,1.59)).toBe(null);
    expect(tickCup(s,p,.02)).toBe('hit');
    expect(tickCup(s,p,.2)).toBe(null);
    expect(s.remaining).toBeCloseTo(45-s.elapsed-1.25);
    expect(s).toMatchObject({hits:1,stars:2,combo:0,bestCombo:2});
    for(let i=0;i<4;i++)tickCup(s,Object.assign(p,s.target),.3);
    expect(s).toMatchObject({won:true,perfect:false,stars:6,bestCombo:4});
  });

  it('lets a grounded player run out to a gold corner before the wave arrives',()=>{
    const s=newCup(()=>0),p=player();
    tickCup(s,p,s.nextWave-1);
    for(let i=0;i<150;i++){
      step(p,dt,{right:1,forward:-1,pan:0},()=>{});
      tickCup(s,p,dt);
    }
    expect(s.hits).toBe(0);
    expect(s.wave).toBe(null);
    expect(p.jump).toBe(0);
  });

  it('accelerates the next ring after pickups and preserves time to react',()=>{
    const s=newCup(()=>0),p=player();
    tickCup(s,p,s.nextWave);
    const first=s.wave.speed;
    tickCup(s,Object.assign(p,s.target),.5);
    tickCup(s,Object.assign(p,s.target),.5);
    tickCup(s,p,.9);
    expect(s.wave).toBe(null);
    expect(s.nextWave-s.elapsed).toBeGreaterThan(1);
    tickCup(s,p,s.nextWave-s.elapsed+.01);
    expect(s.wave.speed).toBeGreaterThan(first);
  });

  it('ends a missed round on time regardless of frame rate and restarts cleanly',()=>{
    for(const rate of [10,30,60,120]){
      const s=newCup(),p=player();
      let result;
      for(let i=0;i<rate*46&&!s.done;i++)result=tickCup(s,p,1/rate);
      expect(result).toBe('lose');
      expect(s).toMatchObject({done:true,won:false,stars:0,remaining:0});
      expect(s.elapsed+s.hits*1.25).toBeGreaterThanOrEqual(45);
      expect(s.elapsed).toBeGreaterThan(30);
    }
    expect(newCup()).toMatchObject({elapsed:0,remaining:45,hits:0,done:false,stars:0});
  });

  it('reuses a single effect group and hides it outside a round',()=>{
    for(const reduce of [true,false]){
      const scene=new Scene(),draw=cupArt(scene,reduce),s=newCup(),p=player();
      expect(scene.children[0].visible).toBe(false);
      tickCup(s,Object.assign(p,s.target),dt);
      draw(s,1,dt);
      expect(scene.children[0].visible).toBe(true);
      draw(null,2,dt);
      expect(scene.children).toHaveLength(1);
      expect(scene.children[0].visible).toBe(false);
    }
  });
});
