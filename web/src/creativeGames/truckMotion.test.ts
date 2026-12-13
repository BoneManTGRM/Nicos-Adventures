import {describe,expect,it} from 'vitest';
import {makeDrive} from './carPhysics';
import {STARTER_BUILD} from './save';
import {standMotion,truckFrame} from './truckMotion';

describe('garage animation',()=>{
  it('blends position, time and pitch without changing either recorded state',()=>{
    const before={x:30,y:80,a:Math.PI-.1,t:8};
    const after={...makeDrive(STARTER_BUILD),x:60,y:50,a:-Math.PI+.1,t:9,broken:[0]};
    const saved=structuredClone(after);
    const pose=truckFrame(before,after,.5);
    expect(pose).toMatchObject({x:45,y:65,t:8.5,broken:[0]});
    expect(pose.a).toBeCloseTo(Math.PI);
    expect(before.x).toBe(30);
    expect(after).toEqual(saved);
    expect(truckFrame(before,after,-.2)).toMatchObject(before);
    expect(truckFrame(before,after,1.2)).toEqual(after);
  });

  it('winds up the wheels and tips the cab, then eases back to rest',()=>{
    const peak=standMotion('rev',.775,1,1,false);
    expect(peak.rev).toBeCloseTo(1);
    expect(peak.pitch).toBeLessThan(0);
    expect(standMotion('rev',0,1,1,false).rev).toBe(0);
    expect(standMotion('rev',1.7,1,1,false).pitch).toBeCloseTo(0);
  });

  it('rebounds with the selected spring and damper, respecting reduced motion',()=>{
    const first=standMotion('bounce',.1,1,1,false);
    expect(first.compression).toBeGreaterThan(0);
    expect(standMotion('bounce',.3,1,1,false).compression).toBeLessThan(0);
    expect(standMotion('bounce',.1,1,1.5,false).compression).toBeLessThan(first.compression);
    expect(standMotion('bounce',.1,.75,1,false).compression).toBeGreaterThan(first.compression);
    expect(standMotion('bounce',1.7,1,1,false).compression).toBeCloseTo(0);
    for(const test of ['rev','bounce'] as const){
      const pose=standMotion(test,.14,1,1,true);
      expect(pose).toEqual({rev:0,compression:0,pitch:0});
    }
  });
});
