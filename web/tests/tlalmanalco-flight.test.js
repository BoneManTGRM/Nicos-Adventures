import {describe,expect,it} from 'vitest';
import {newFlight,tickFlight} from '../games/tlalmanalco/flight.js';
import {altitude} from '../games/tlalmanalco/highlands.js';

const axis=d=>Math.abs(d)>.52?Math.sign(d):0;
function fly(course,rate,boost,sideways=false){
  const f=newFlight(course),events=[];
  while(!f.done&&f.time<40){
    const g=f.gates[f.index];
    const right=g?axis(g.x-f.x):0;
    const forward=g&&!sideways?axis(g.y-f.y):0;
    const event=tickFlight(f,1/rate,{right,forward,boost});
    if(event)events.push(event);
  }
  return {f,events};
}

describe('Tlalmanalco balloon flight',()=>{
  it('lets a young pilot win the tour with left and right alone, while ace needs altitude control',()=>{
    const {f}=fly('tour',10,false,true);
    expect(f).toMatchObject({won:true,passed:8,target:5});
    const ace=fly('ace',60,false,true).f;
    expect(ace).toMatchObject({won:false,target:9});
    expect(ace.passed).toBeLessThan(ace.target);
  });

  it('makes every gate reachable with ordinary digital input, even when boosting',()=>{
    for(const course of ['tour','ace'])for(const boost of [false,true])for(const rate of [8,30,60,120]){
      const {f,events}=fly(course,rate,boost);
      const count=course==='tour'?8:12;
      expect(events).toEqual([...Array(count).fill('ring'),'win']);
      expect(f.x).toBeCloseTo(0);
      expect(f).toMatchObject({y:25.5,z:-132,done:true,won:true,perfect:true,
        index:count,passed:count,progress:1,speed:0,boosting:false});
      expect(f.bonus>0).toBe(boost);
      expect(f.score).toBe(100*count+25*f.centers+f.bonus);
      expect(f.gates.every((g,i)=>g.hit&&g.at>(f.gates[i-1]?.at??0)&&g.at<f.time)).toBe(true);
    }
  });

  it('scores the crossing itself and gives more points near the center',()=>{
    for(const [factor,event,points] of [[0,'ring',125],[.8,'ring',100],[1.01,'miss',0]]){
      const f=newFlight(),gate=f.gates[0];
      f.x=f.radius*factor;
      const crossing=(f.z-gate.z)/f.speed;
      expect(tickFlight(f,crossing-.01)).toBe(null);
      expect(gate.hit).toBe(null);
      expect(tickFlight(f,.2)).toBe(event);
      expect(gate.at).toBeCloseTo(crossing);
      expect(f.score).toBe(points);
      expect(tickFlight(f,.05)).toBe(null);
      expect(f.index).toBe(1);
      expect(f.score).toBe(points);
    }
  });

  it('interpolates at gate planes across a long frame and never wins by idling',()=>{
    for(const course of ['tour','ace']){
      const stalled=newFlight(course),steady=newFlight(course);
      expect(tickFlight(stalled,60,{boost:true})).toBe('lose');
      while(!steady.done)tickFlight(steady,1/60,{boost:true});
      expect(steady.gates.map(g=>g.hit)).toEqual(stalled.gates.map(g=>g.hit));
      expect(steady.time).toBeCloseTo(stalled.time);
      expect(steady.score).toBe(stalled.score);
      expect(steady.bonus).toBe(0);
      expect(steady.passed).toBeLessThan(steady.target);
    }
  });

  it('keeps the basket clear of the bell tower and forest at either steering extreme',()=>{
    for(const direction of [-1,1]){
      const f=newFlight('ace');
      let church=Infinity,clearance=Infinity,x=0;
      while(!f.done){
        tickFlight(f,1/60,{right:direction,forward:-1,boost:true});
        clearance=Math.min(clearance,f.y-altitude(f.z-2));
        x=Math.max(x,Math.abs(f.x));
        if(f.z<=-10&&f.z>=-23)church=Math.min(church,f.y);
      }
      expect(clearance).toBeGreaterThan(11);
      expect(church).toBeGreaterThan(12.5);
      expect(x).toBe(10);
    }
  });

  it('allows a slower start, a burst of speed and a switch back to cruise',()=>{
    const f=newFlight();
    const cruise=f.speed;
    tickFlight(f,.5,{right:.5,forward:.4});
    expect(f.drive).toBeCloseTo(.5,1);
    expect(f.lift).toBeCloseTo(.4,1);
    tickFlight(f,.5,{boost:true});
    expect(f.drive).toBeLessThan(.01);
    expect(f.lift).toBeLessThan(.01);
    expect(f.speed).toBeGreaterThan(cruise);
    expect(f.boosting).toBe(true);
    tickFlight(f,.5);
    expect(f.speed).toBe(cruise);
    expect(f.boosting).toBe(false);
  });

  it('restarts without carrying over earlier gates or mutating completed runs',()=>{
    const {f}=fly('ace',60,true);
    const result=structuredClone(f);
    expect(tickFlight(f,1,{right:1})).toBe(null);
    expect(f).toEqual(result);
    const retry=newFlight(f.course);
    expect(retry).toMatchObject({index:0,passed:0,time:0,score:0,done:false});
    expect(retry.gates.every(g=>g.hit===null&&g.at===null)).toBe(true);
    expect(f.gates.every(g=>g.hit===true)).toBe(true);
  });
});
