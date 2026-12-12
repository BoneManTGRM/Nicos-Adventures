import {describe,expect,it} from 'vitest';
import {choreography} from '../games/everything-remote/choreography.js';
import {copy,jogWheel,jump,place,pose,rate,record,scene,tick,tracks,wave} from '../games/everything-remote/director.js';
import {mateo} from '../games/everything-remote/mateo.js';
import {sofia} from '../games/everything-remote/sofia.js';

const picture=a=>choreography(a,pose(a));
const at=(a,t)=>picture({...a,time:t});
const turnAt=(a,n)=>{
  const [,,phase,period]=tracks[a.id];
  return ((n+.5)*Math.PI-phase)*period/(2*Math.PI);
};

describe.each(['skater','roller'])('Everything Remote · %s photographs',id=>{
  const turn=id==='skater'?'turn':'bank';
  const frames=id==='skater'?mateo:sofia;

  it('passes through one steady frontal pose at either end of the route, including negative time',()=>{
    const a=scene().cast[id];
    for(let n=-3;n<4;n++){
      const time=turnAt(a,n);
      const seq=[-.36,-.1,-.001,.001,.1,.36].map(dt=>at(a,time+dt));
      expect(seq.map(f=>f.key)).toEqual([turn,'front','front','front','front',turn]);
      expect(seq[0].dir).toBe(-seq.at(-1).dir);
      expect(seq[2].dir).toBe(seq[3].dir);
    }
  });
  it('banks into a reflected turn after a drag without flickering at the boundary',()=>{
    const a=scene().cast[id];
    const [,,start,period]=tracks[id];
    const peakSpeed=(Math.PI-start)*period/(2*Math.PI);
    a.time=peakSpeed;
    place(a,.075,pose(a).y);
    const approach=at(a,peakSpeed-.28),after=at(a,peakSpeed+.28);
    expect(approach.key).toBe(turn);
    expect(approach.dir).toBe(-after.dir);
    expect(at(a,peakSpeed-.04).key).toBe('front');
    expect(at(a,peakSpeed+.04).key).toBe('front');
  });
  it('uses each of the nine action photographs and registers its planted wheels',()=>{
    const s=scene(),a=s.cast[id];s.target=id;
    const framesSeen=new Set();
    function check(t){
      const {key,pivot,contacts}=at(a,t);
      framesSeen.add(key);
      expect(pivot).toBeGreaterThan(0);
      expect(pivot).toBeLessThan(1);
      expect(contacts.every(x=>x>=0&&x<=1)).toBe(true);
      if(!['trick','launch','rise'].includes(key))expect(contacts.length).toBeGreaterThan(0);
    }
    for(let i=0;i<180;i++)check(i*tracks[id][3]/180);
    jump(s);
    for(let i=0;i<40;i++)check(i/20);
    wave(a);check(.4);
    expect([...framesSeen].sort()).toEqual([...Object.keys(frames),'trick','glide'].sort());
  });
  it.each([1,-1])('holds takeoff heading through a reversal and absorbs landing at rate %i',dir=>{
    const s=scene(),a=s.cast[id];s.target=id;
    a.rate=dir;a.time=turnAt(a,1)-.8*dir;
    const start=pose(a);
    jump(s);
    const seq=[0,.19,.44,.8,.95,1.36,1.59].map(sec=>at(a,a.time+sec*dir));
    const launch=id==='skater'?'launch':'rise';
    expect(seq.map(f=>f.key)).toEqual(['crouch',launch,'trick','trick','trick',launch,'land']);
    expect(seq.every(f=>f.dir===start.dir)).toBe(true);
    const jog=jogWheel(s);
    jog(.75*dir);const high=picture(a);
    jog(-1);jog(.75*dir);
    expect(picture(a)).toEqual(high);
  });
  it('preserves a reverse jump through a turn when the other skater performs the take',()=>{
    const s=scene(),a=s.cast[id];s.target=id;
    a.time=turnAt(a,0)+.52;rate(s,'back');
    const heading=pose(a).dir;
    jump(s);record(s);
    for(let i=0;i<120;i++)tick(s,1/60);
    record(s);
    s.target=id==='skater'?'roller':'skater';
    expect(copy(s)).toBe(true);
    const performer=s.cast[s.target];
    for(const part of [.28,.24,.45,.58]){
      tick(s,part);
      expect(picture(performer).dir).toBe(heading);
    }
    expect(picture(performer).key).toBe('land');
    rate(s,'back');tick(s,.6);
    expect(picture(performer).key).toBe('trick');
    expect(picture(performer).dir).toBe(heading);
  });
  it('holds a copied gesture through a pause, then scrubs back to the same frame',()=>{
    const s=scene(),a=s.cast[id];s.target=id;
    wave(a);record(s);tick(s,.5);
    rate(s,'pause');tick(s,.5);rate(s,'play');
    for(let i=0;i<60;i++)tick(s,1/30);
    record(s);
    expect(copy(s)).toBe(true);
    tick(s,.6);const held=picture(a);
    expect(held.key).toBe('wave');
    tick(s,.33);
    expect(picture(a)).toEqual(held);
    tick(s,1.5);expect(picture(a).key).not.toBe('wave');
    rate(s,'back');tick(s,1.5);
    expect(picture(a)).toEqual(held);
  });
});
