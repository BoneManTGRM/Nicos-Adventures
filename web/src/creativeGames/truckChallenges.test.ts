import {describe,expect,it} from 'vitest';
import {makeDrive,stepDrive} from './carPhysics';
import {STARTER_BUILD,STARTER_PARTS,finishDrive,normalizeDrive,normalizeGames} from './save';
import {RING_GATES,routeTrials,tickRings} from './truckChallenges';
import {startGarageAttempt} from './garageExperience';
import {tickSmash,COURSE_SMASH} from './smashObjects';

describe('ground and air choices',()=>{
  for(const track of [0,1,2])for(const boost of [false,true]){
    it('starter can collect six rings and reach the finish on route '+track+' boost '+boost,()=>{
      const r=makeDrive(STARTER_BUILD,1,track,false,555),tapped=new Set<number>();
      for(let frame=0;frame<120*75&&!r.ended;frame++){
        const next=RING_GATES.find(o=>r.x<o.x&&!tapped.has(o.id));
        const jump=!!next&&next.x-r.x<r.vx*.56&&r.contacts>0&&r.vy>=-100;
        if(jump&&next)tapped.add(next.id);
        stepDrive(r,{gas:true,brake:false,tool:false,boost,jump});
      }
      expect(r.reason).toBe(4);
      expect(r.survival!.rings).toEqual(RING_GATES.map(o=>o.id));
      expect(r.smash!.cleared.some(id=>r.survival!.rings.includes(id))).toBe(false);
      const paid=finishDrive({...normalizeGames(null).garage,sequence:1},r);
      for(const trial of routeTrials(track))expect(paid.goals).toContain(trial.id);
      expect(finishDrive(paid,r)).toBe(paid);
      expect(normalizeGames({garage:paid}).garage.goals).toEqual(paid.goals);
    });
  }
  it('preserves the first safe dodge and eight smash rewards with the starter',()=>{
    const r=makeDrive(STARTER_BUILD,1,0,false,17);
    for(let i=0;i<120*25&&!r.sky?.active;i++)stepDrive(r,{gas:true,brake:false,tool:false});
    const warning=r.sky!.active!;
    expect(warning.safeAction).toBe('brake');
    for(let i=0;i<Math.ceil((warning.warning!+1.6)*120);i++)stepDrive(r,{gas:false,brake:true,tool:false});
    expect(r.sky!.hits).toBe(0);
    expect(r.sky!.dodged).toBe(1);
    expect(r.smash!.cleared).toEqual([1,2,3,4,5,6,7,8]);
    expect(r.smash!.bolts).toBe(31);
  });
  it('an early jump retires the ground obstacle even if the rear wheels land on it',()=>{
    const r=makeDrive(STARTER_BUILD,1,0,false,555);
    for(let i=0;i<120*6&&r.x<650;i++){
      const jump=r.x<450&&450-r.x<r.vx*.82&&r.contacts>0;
      stepDrive(r,{gas:true,brake:false,tool:false,jump});
    }
    expect(r.survival!.rings).toEqual([1]);
    expect(r.smash!.cleared).toEqual([]);
    expect(r.smash!.bolts).toBe(0);
  });
  it('a collected ring cannot be farmed on reload or recovery',()=>{
    const r=makeDrive(STARTER_BUILD);
    Object.assign(r,{x:451,y:158,air:.5});
    tickRings(r,449,()=>330);
    expect(r.survival!.reward).toBe(8);
    r.survival!.rings.push(1,99,2);
    const loaded=normalizeDrive(JSON.parse(JSON.stringify(r)),STARTER_PARTS)!;
    expect(loaded.survival!.rings).toEqual([1]);
    tickRings(loaded,449,()=>330);
    expect(loaded.survival!.reward).toBe(8);
    const next=startGarageAttempt({...normalizeGames(null).garage,sequence:1},{track:0,previous:loaded,recovery:true});
    Object.assign(next.run,{x:451,y:158,air:.5});
    tickRings(next.run,449,()=>330);
    expect(next.run.survival!.reward).toBe(0);
    for(const pass of [loaded,next.run]){
      Object.assign(pass,{x:450,y:280,vx:-280});
      tickSmash(pass,455,60,()=>330);
      expect(pass.smash!.bolts).toBe(0);
      expect(pass.smash!.cleared).toEqual([]);
    }
    expect(next.garage.bolts).toBe(8);
  });
  it('practice, reverse, ground contact, an airborne miss and a broken gate give no ring payout',()=>{
    const r=makeDrive(STARTER_BUILD);
    Object.assign(r,{x:451,y:158,air:0});
    tickRings(r,449,()=>330);
    r.air=.5;tickRings(r,454,()=>330);
    r.y=94;tickRings(r,449,()=>330);
    r.y=158;r.smash!.cleared=[1];tickRings(r,449,()=>330);
    expect(r.survival!.rings).toEqual([]);
    r.smash!.cleared=[];r.practice=true;tickRings(r,449,()=>330);
    expect(r.survival!.rings).toEqual([1]);
    expect(r.survival!.reward).toBe(0);
    expect(finishDrive({...normalizeGames(null).garage,sequence:1},r).goals).toEqual([]);
  });
  it('cannot trigger a second jump while airborne',()=>{
    const r=makeDrive(STARTER_BUILD),idle={gas:false,brake:false,tool:false};
    for(let i=0;i<100;i++)stepDrive(r,idle);
    stepDrive(r,{...idle,jump:true});
    for(let i=0;i<25;i++)stepDrive(r,idle);
    expect(r.air).toBeGreaterThan(.1);
    const v=r.vy;stepDrive(r,{...idle,jump:true});expect(r.vy).toBeGreaterThan(v);
  });
  it('wide trucks cannot contact a hidden obstacle past the finish line',()=>{
    const r=makeDrive(STARTER_BUILD);
    Object.assign(r,{x:12089,y:280,vx:480});
    tickSmash(r,12084,94,()=>330,COURSE_SMASH[17]);
    expect(r.smash!.cleared).toEqual([]);
  });
});
