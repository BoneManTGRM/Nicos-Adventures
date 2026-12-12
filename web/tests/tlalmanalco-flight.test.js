import {describe,expect,it} from 'vitest';
import {current,dragFlight,flightAim,flightPad,newFlight,placeFlight,targetRing,tickFlight} from '../games/tlalmanalco/flight.js';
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
  it('maps the round pad to a position on contact, independent of hold time and frame rate',()=>{
    for(const course of ['tour','ace'])for(const hz of [8,60,120]){
      const f=newFlight(course);
      placeFlight(f,-.5,.5);
      expect(f.x).toBe(-5);
      expect(f.y-current(f.z)).toBeCloseTo(2.5);
      for(let i=0;i<hz;i++){
        tickFlight(f,1/hz,{boost:i>hz/2});
        expect(f.x).toBe(-5);
        expect(f.y-current(f.z)).toBeCloseTo(2.5);
      }
      placeFlight(f,.5,0);
      expect(f.x).toBe(5);
      expect(f.y).toBeCloseTo(current(f.z));
      placeFlight(f,0,0);
      expect(f.x).toBe(0);
    }
  });

  it('holds the same pad point across ring changes and the rising terrain',()=>{
    for(const course of ['tour','ace']){
      const f=newFlight(course);
      placeFlight(f,.62,-.84);
      expect(f.y).toBeGreaterThanOrEqual(11.5);
      while(f.index<f.gates.length){
        expect(flightPad(f).x).toBeCloseTo(.62);
        expect(flightPad(f).y).toBeCloseTo(-.84);
        expect(f.y).toBeCloseTo(Math.max(11.5,current(f.z)-2.52));
        tickFlight(f,.1);
      }
      expect(flightPad(f)).toBeNull();
      const glide=structuredClone(f);
      placeFlight(f,-1,1);
      expect(f).toEqual(glide);
    }
  });

  it('lets the thumb take over from a ring tap, drag or keys without leftover movement',()=>{
    const f=newFlight();
    targetRing(f,0);
    placeFlight(f,.31,.42);
    tickFlight(f,.2);
    expect(f.seeking).toBe(false);
    expect(f.x).toBeCloseTo(3.1);
    dragFlight(f,-20,0,390);
    placeFlight(f,.31,.42);
    expect(f.x).toBeCloseTo(3.1);
    tickFlight(f,.5,{right:-1});
    placeFlight(f,.31,.42);
    tickFlight(f,.2);
    expect(f.x).toBeCloseTo(3.1);
    targetRing(f,0);
    tickFlight(f,.5);
    expect(f.x).toBe(0);
    expect(f.padHeight).toBeNull();
  });

  it('maps the visible star back to the center of every ring, even on a small phone',()=>{
    for(const course of ['tour','ace']){
      const f=newFlight(course);
      const radius=40;
      for(let i=0;i<f.gates.length;i++){
        const {starX,starY}=flightPad(f);
        expect(Math.hypot(starX,starY)*radius).toBeLessThan(57);
        placeFlight(f,Math.round(starX*radius)/radius,Math.round(starY*radius)/radius);
        const {dx,dy}=flightAim(f);
        expect(Math.hypot(dx,dy)).toBeLessThan(.15);
        while(f.index===i)tickFlight(f,.12,{boost:true});
        expect(f.gates[i].center).toBe(true);
      }
    }
  });

  it('aims relative to the rising current on Ace and stops guiding on the final glide',()=>{
    const f=newFlight('ace');
    expect(flightAim(f).dy).toBeCloseTo(2.2);
    tickFlight(f,(f.z-f.gates.at(-2).z)/f.speed+.01);
    const last=f.gates.at(-1);
    expect(last.y-f.y).toBeGreaterThan(6);
    expect(flightAim(f).dy).toBeCloseTo(.7);
    tickFlight(f,(f.z-last.z)/f.speed);
    expect(f.done).toBe(false);
    expect(flightAim(f)).toBeNull();
  });

  it('predicts a released stick while accelerating or braking without advancing play',()=>{
    for(const boost of [false,true])for(const launch of [true,false]){
      const f=newFlight('ace'),g=f.gates[0];
      if(!launch)tickFlight(f,(f.z-g.z)/(f.speed*(boost?1.5:1))-.35,{boost});
      tickFlight(f,.3,{right:1,forward:launch?-1:1,boost});
      const coast={boost:!boost};
      tickFlight(f,.01,coast);
      const before=structuredClone(f);
      const {dx,dy}=flightAim(f);
      expect(f).toEqual(before);
      tickFlight(before,4,coast);
      const crossing=before.gates[0].at;
      while(f.time+1/60<crossing)tickFlight(f,1/60,coast);
      tickFlight(f,crossing-f.time,coast);
      expect(dx).toBeCloseTo(g.x-f.x,5);
      expect(dy).toBeCloseTo(g.y-f.y,5);
    }
  });

  it('flies the Tour through every ring height and leaves sideways steering to the pilot',()=>{
    const up=newFlight(),down=newFlight();
    expect(flightAim(up)).toEqual({dx:0,dy:0});
    for(const gate of up.gates){
      const dt=(up.z-gate.z)/up.speed;
      expect(flightAim(up).dy).toBe(0);
      tickFlight(up,dt,{forward:1,right:.01});
      tickFlight(down,dt,{forward:-1,right:.01});
      expect(up.y).toBeCloseTo(gate.y);
      expect(up.x).toBeCloseTo(8.7*.01*up.time);
      expect(down).toEqual(up);
    }
  });

  it('stops and reverses on the first frame, with no drift after release',()=>{
    for(const course of ['tour','ace'])for(const rate of [8,30,60,120]){
      const f=newFlight(course);
      tickFlight(f,.45,{right:1,forward:1});
      const x=f.x,y=f.y-current(f.z);
      tickFlight(f,1/rate,{right:-1,forward:-1});
      expect(f.x).toBeLessThan(x);
      if(course==='ace')expect(f.y-current(f.z)).toBeLessThan(y);
      const hold=flightAim(f);
      tickFlight(f,.4,{boost:true});
      expect(flightAim(f).dx).toBe(hold.dx);
      expect(flightAim(f).dy).toBeCloseTo(hold.dy);
    }
  });

  it('uses the displacement of a quick swipe and holds the new lane while the thumb is still',()=>{
    const f=newFlight();
    dragFlight(f,28,45,390);
    expect(f.x).toBeCloseTo(28/390*20);
    expect(f.y).toBe(11.5);
    const lane=f.x;
    tickFlight(f,.4);
    expect(f.x).toBe(lane);
    dragFlight(f,-36,0,390);
    const left=f.x;
    tickFlight(f,.4);
    expect(f.x).toBe(left);
    dragFlight(f,30,0,390);
    expect(f.x).toBeCloseTo(22/390*20);
    const ace=newFlight('ace');
    dragFlight(ace,600,-600,390);
    expect(ace.x).toBe(10);
    expect(ace.y).toBe(16.5);
    dragFlight(ace,-10,10,390);
    expect(ace.x).toBeLessThan(10);
    expect(ace.y).toBeLessThan(16.5);
  });

  it('steers toward a single tapped ring without awarding points before the crossing',()=>{
    const f=newFlight();
    for(let i=0;i<f.gates.length;i++){
      targetRing(f,i);
      tickFlight(f,1,{boost:true});
      expect(f.x).toBeCloseTo(f.gates[i].x);
      expect(f.passed).toBe(i);
      while(f.index===i)tickFlight(f,.05,{boost:true});
      expect(f.seeking).toBe(false);
      targetRing(f,i);
      expect(f.seeking).toBe(false);
    }
    tickFlight(f,5);
    expect(f).toMatchObject({won:true,passed:8,centers:8});
    const before=structuredClone(f);
    dragFlight(f,50,-15,320);
    expect(f).toEqual(before);
  });

  it('allows immediate manual override and keeps Ace fully manual',()=>{
    const f=newFlight();
    targetRing(f,0);
    dragFlight(f,-40,0,390);
    expect(f.seeking).toBe(false);
    targetRing(f,0);
    const x=f.x;
    tickFlight(f,.05,{right:-1});
    expect(f.x).toBeLessThan(x);
    expect(f.seeking).toBe(false);
    const ace=newFlight('ace');
    targetRing(ace,0);
    expect(ace.seeking).toBe(false);
  });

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

  it('can win by following one direction at a time and releasing on green',()=>{
    for(const course of ['tour','ace'])for(const boost of [false,true]){
      const f=newFlight(course);
      let keys={};
      // Check the dial every 150 ms with another 150 ms to react. Only
      // use the dominant axis, as shown by the arrow beside the dial.
      while(!f.done&&f.time<35){
        const aim=flightAim(f);
        tickFlight(f,.15,{...keys,boost});
        keys={};
        if(!aim||Math.hypot(aim.dx,aim.dy)<=f.radius)continue;
        if(Math.abs(aim.dx)>=Math.abs(aim.dy))keys.right=Math.sign(aim.dx);
        else keys.forward=Math.sign(aim.dy);
      }
      expect(f.won).toBe(true);
      if(course==='tour'||!boost)expect(f.perfect).toBe(true);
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

  it('responds immediately and eases into and out of boost',()=>{
    const f=newFlight('ace');
    const cruise=f.speed;
    tickFlight(f,.5,{right:.5,forward:.4});
    expect(f.drive).toBeCloseTo(.5,1);
    expect(f.lift).toBeCloseTo(.4,1);
    tickFlight(f,.01,{boost:true});
    expect(f.speed).toBeGreaterThan(cruise);
    expect(f.speed).toBeLessThan(cruise*1.1);
    tickFlight(f,.22,{boost:true});
    expect(f.speed).toBeCloseTo(cruise*1.45,2);
    tickFlight(f,.27,{boost:true});
    expect(f.drive).toBeLessThan(.01);
    expect(f.lift).toBeLessThan(.01);
    expect(f.speed).toBeCloseTo(cruise*1.5,1);
    expect(f.boosting).toBe(true);
    tickFlight(f,.23);
    expect(f.speed).toBeCloseTo(cruise*1.05,2);
    tickFlight(f,.27);
    expect(f.speed).toBeCloseTo(cruise,1);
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
