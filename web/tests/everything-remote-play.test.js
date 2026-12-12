import {describe,expect,it} from 'vitest';
import {
  charge,directMate,input,newCourt,owner,perfect,range,relative,tickCourt,timeMachine
} from '../games/everything-remote/play.js';

const dt=1/120, still={x:0,z:0};
function advance(s,frames,{move=still,fx,history}={}){
  for(let i=0;i<frames;i++){
    tickCourt(s,dt,move,fx);
    history?.remember(s,dt);
  }
}
function release(s,frames){
  input(s,'shoot');
  advance(s,frames);
  input(s,'up');
}
function spot(x,z){
  const s=newCourt();
  Object.assign(owner(s),{x,z});
  advance(s,60);
  return s;
}

describe('The Everything Remote · basketball controls',()=>{
  it.each([[1,0],[-1,0],[0,1],[0,-1],[.6,.8],[-.6,.8],[.6,-.8],[-.6,-.8]])(
    'moves immediately along (%s, %s), reverses and stops on the chosen spot',(x,z)=>{
      const s=newCourt(),p=owner(s),start={...p};
      const speed=4.45*dt;
      advance(s,1,{move:{x,z}});
      expect(p.x-start.x).toBeCloseTo(speed*x);
      expect(p.z-start.z).toBeCloseTo(speed*z);
      advance(s,24,{move:{x,z}});
      advance(s,1,{move:{x:-x,z:-z}});
      expect(p.x-start.x).toBeCloseTo(24*speed*x);
      expect(p.z-start.z).toBeCloseTo(24*speed*z);
      const {x:left,z:depth}=p;
      advance(s,60);
      expect(p).toMatchObject({x:left,z:depth});
      expect(p.stride).toBeGreaterThan(0);
    });

  it('prevents players overlapping even when one is pinned against the boundary',()=>{
    const s=newCourt(),[p,mate]=s.players;
    Object.assign(p,{x:0,z:0});
    Object.assign(mate,{x:0,z:1});
    let closest=Infinity;
    for(let i=0;i<220;i++){
      tickCourt(s,dt,{x:0,z:1});
      closest=Math.min(closest,Math.hypot(p.x-mate.x,p.z-mate.z));
    }
    expect(closest).toBeGreaterThanOrEqual(.89-1e-6);
    expect(p.z).toBeLessThanOrEqual(6.4);
    expect(mate.z).toBeLessThanOrEqual(6.53);
  });

  it('crosses under the hands and completes a full spin on command',()=>{
    const s=newCourt(),p=owner(s),first=p.hand;
    input(s,'cross');
    advance(s,26);
    expect(Math.abs(relative(p,s.ball).x)).toBeLessThan(.02);
    expect(s.ball.y).toBeCloseTo(.12,2);
    advance(s,28);
    expect(p.hand).toBe(-first);
    expect(Math.sign(relative(p,s.ball).x)).toBe(p.hand);
    const initial=p.yaw;
    input(s,'spin');
    advance(s,37);
    expect(Math.abs(p.yaw-initial)).toBeCloseTo(Math.PI,1);
    advance(s,39);
    expect(Math.abs(p.yaw-initial)).toBeCloseTo(Math.PI*2);
    expect(s).toMatchObject({phase:'dribble',attempts:0,combo:3});
  });

  it.each(['cross','spin'])('does not give a medal for an interrupted %s',move=>{
    const s=spot(0,-1.6);
    input(s,move);
    advance(s,3);
    release(s,8);
    advance(s,540);
    expect(s).toMatchObject({score:2,style:0});
  });

  it('has the teammate step clear of a dunk landing under the hoop',()=>{
    const s=spot(0,-4);
    const [p,mate]=s.players;
    Object.assign(mate,{x:0,z:-5.1});
    input(s,'shoot');
    advance(s,200);
    expect(s.score).toBe(2);
    expect(Math.hypot(p.x-mate.x,p.z-mate.z)).toBeGreaterThan(.89);
  });

  it('waves while moving, then raises and lowers a fake without shooting',()=>{
    const s=newCourt(),p=owner(s),start=p.x;
    input(s,'wave');
    advance(s,30,{move:{x:1,z:0}});
    expect(s.phase).toBe('wave');
    expect(p.wave).toBeGreaterThan(0);
    expect(p.x).toBeGreaterThan(start);
    advance(s,140);
    expect(p.wave).toBe(0);
    expect(s.phase).toBe('dribble');
    input(s,'fake');
    advance(s,35);
    expect(s.phase).toBe('fake');
    expect(s.ball.y).toBeGreaterThan(1.45);
    advance(s,40);
    expect(s.ball.y).toBeLessThan(1.1);
    expect(s).toMatchObject({phase:'dribble',attempts:0,active:0,score:0});
  });

  it('lets you run both players, pass while cutting, then steer the receiver',()=>{
    const s=newCourt(),[p,mate]=s.players;
    const start={...mate};
    directMate(s,{x:-4,z:-1});
    advance(s,45,{move:{x:.3,z:.2}});
    expect(p.x).toBeGreaterThan(-.5);
    expect(mate.x).toBeLessThan(start.x-1);
    input(s,'pass');
    const caught=mate.x;
    advance(s,130);
    expect(owner(s)).toBe(mate);
    expect(s.target).toBeNull();
    expect(mate.x).toBe(caught);
    advance(s,20,{move:{x:1,z:0}});
    expect(mate.x).toBeGreaterThan(caught);
  });

  it.each([1/30,.05,.1])('keeps a tapped route through %s second frames',frame=>{
    const s=newCourt(),mate=s.players[1];
    directMate(s,{x:-1.6,z:-.85});
    for(let i=0;i<1.4/frame;i++){
      let left=frame;
      while(left>0){
        const step=Math.min(dt,left);
        tickCourt(s,step,still);
        left-=step;
      }
    }
    expect(mate.x).toBeCloseTo(-1.6,1);
    expect(mate.z).toBeCloseTo(-.85,1);
    expect(s.target).toBeNull();
  });

  it('routes the teammate around a stationary ball handler and restores a cut on rewind',()=>{
    const s=newCourt(),history=timeMachine(),[p,mate]=s.players;
    Object.assign(p,{x:0,z:0});Object.assign(mate,{x:3,z:0});
    directMate(s,{x:-3,z:0});
    advance(s,60,{history});
    const prior=structuredClone(s),index=history.size;
    for(let i=0;i<230;i++){
      advance(s,1,{history});
      expect(Math.hypot(p.x-mate.x,p.z-mate.z)).toBeGreaterThan(.889);
    }
    expect(s.target).toBeNull();
    expect(mate.x).toBeCloseTo(-3,1);
    while(history.size>=index)history.rewind(s,dt);
    expect(s).toEqual(prior);
    directMate(s,{x:4,z:3});
    advance(s,280);
    expect(s.players[1].x).toBeCloseTo(4,1);
    expect(s.players[1].z).toBeCloseTo(3,1);
  });

  it('keeps control with the passer until the catch, then credits the assist on a basket',()=>{
    const s=newCourt(),events=[],fx=id=>events.push(id);
    const [passer,receiver]=s.players;
    input(s,'pass',fx);
    advance(s,40,{fx});
    expect(s.phase).toBe('delivery');
    expect(owner(s)).toBe(passer);
    expect(s.ball.y).toBeGreaterThan(1.2);
    input(s,'shoot',fx);
    advance(s,60,{fx});
    expect(owner(s)).toBe(receiver);
    expect(events.filter(id=>id==='pass'||id==='catch')).toEqual(['pass','catch']);
    expect(s.attempts).toBe(0);
    const start=receiver.x;
    advance(s,8,{move:{x:-1,z:0}});
    expect(receiver.x).toBeLessThan(start);
    release(s,6);
    advance(s,600);
    expect(s).toMatchObject({active:1,goals:1,style:4,score:2});
    input(s,'pass');
    advance(s,120);
    expect(owner(s)).toBe(passer);
  });
});

describe('The Everything Remote · shooting and scoring',()=>{
  it('dunks within reach, scores once at the rim and lands',()=>{
    const s=spot(0,-4.5),events=[],fx=id=>events.push(id);
    input(s,'shoot',fx);
    input(s,'up',fx);
    advance(s,60,{fx});
    expect(s.phase).toBe('dunk');
    expect(owner(s).air).toBeGreaterThan(1);
    expect(s.score).toBe(0);
    advance(s,8,{fx});
    expect(range(s.ball)).toBeLessThan(.05);
    expect(s).toMatchObject({message:'dunk',score:2,attempts:1,goals:1,style:8});
    advance(s,420,{fx});
    expect(events.filter(id=>id==='score')).toHaveLength(1);
    expect(owner(s).air).toBe(0);
    expect(s.phase).toBe('dribble');
  });

  it('keeps the landing with the dunker when Get and Pass are pressed in the air',()=>{
    const s=spot(0,-4.5);
    input(s,'shoot');
    advance(s,65);
    expect(s.landing).toBe(true);
    input(s,'pass');
    input(s,'pass');
    advance(s,60);
    expect(s.landing).toBe(false);
    expect(s.active).toBe(0);
    if(s.phase==='loose')input(s,'pass');
    advance(s,60);
    input(s,'pass');
    advance(s,180);
    expect(s.active).toBe(1);
    for(const p of s.players)expect(p.air).toBe(0);
  });

  it('assists a close quick tap while a distant three needs a timed release',()=>{
    const near=spot(0,-1.6),far=spot(0,2);
    for(const s of [near,far]){
      release(s,8);
      input(s,'up');
      advance(s,600);
      expect(s.attempts).toBe(1);
    }
    expect(near).toMatchObject({score:2,mark:'on',goals:1});
    expect(far).toMatchObject({score:0,mark:'short',goals:0});
  });

  it.each([[-2,-5,2],[4,-4,2],[0,.74,2],[0,.75,3],[-5,1,3],[6.35,6.2,3]])(
    'scores from (%s, %s) on both rising and falling sweet spots',(x,z,points)=>{
      for(const hold of [78,152]){
        const s=spot(x,z);
        input(s,'shoot');
        advance(s,hold);
        expect(Math.abs(charge(s)-.68)).toBeLessThan(perfect(range(owner(s))));
        input(s,'up');
        advance(s,40);
        expect(s.phase).toBe('flight');
        expect(s.ball.vy).toBeGreaterThan(0);
        advance(s,580);
        expect(s).toMatchObject({mark:'on',goals:1,attempts:1,streak:1,score:points,phase:'dribble'});
      }
    });

  it('misses an early release, breaks a streak and returns the ball',()=>{
    const s=newCourt();
    release(s,78);
    advance(s,600);
    expect(s.streak).toBe(1);
    release(s,30);
    advance(s,600);
    expect(s).toMatchObject({score:2,goals:1,attempts:2,streak:0,mark:'short',phase:'dribble'});
  });
});

describe('The Everything Remote · game clock and rewind',()=>{
  it('leaves free play open and starts a timed minute only after play begins',()=>{
    const free=newCourt(),timed=newCourt(true),events=[],fx=id=>events.push(id);
    advance(timed,360);
    expect(timed.remaining).toBe(60);
    for(const s of [free,timed]){
      advance(s,120,{move:{x:-1,z:0},fx});
      if(s.timed)expect(s.remaining).toBeCloseTo(59);
      advance(s,60*120,{fx});
    }
    expect(free.phase).toBe('dribble');
    expect(timed).toMatchObject({remaining:0,phase:'over'});
    const finished=structuredClone(timed);
    input(timed,'shoot',fx);
    advance(timed,120,{move:{x:1,z:0},fx});
    expect(timed).toEqual(finished);
    expect(events.filter(id=>id==='whistle')).toHaveLength(1);
  });

  it('counts a basket released before the buzzer but rejects an unreleased shot',()=>{
    const shot=newCourt(true),held=newCourt(true);
    shot.remaining=held.remaining=.75;
    release(shot,78);
    input(held,'shoot');
    advance(shot,480);
    advance(held,480);
    input(held,'up');
    expect(shot).toMatchObject({phase:'over',score:2,goals:1});
    expect(held).toMatchObject({phase:'over',score:0,attempts:0});
  });

  it('erases the score and landing from a rewound dunk so a pass can replace it',()=>{
    const s=spot(0,-4.5),history=timeMachine();
    advance(s,16,{history});
    const before=structuredClone(s),index=history.size;
    input(s,'shoot');
    advance(s,68,{history});
    expect(s.score).toBe(2);
    for(let i=0;i<90&&history.size>=index;i++)history.rewind(s,dt);
    expect(s).toEqual(before);
    advance(s,1);
    expect(owner(s).air).toBe(0);
    input(s,'pass');
    advance(s,120,{history});
    expect(s).toMatchObject({phase:'dribble',active:1,score:0,attempts:0});
    for(let i=0;i<90&&history.size>=index;i++)history.rewind(s,dt);
    expect(s.active).toBe(0);
    expect(s.score).toBe(0);
  });

  it('keeps a bounded six seconds of play and restores the clock and ball together',()=>{
    const s=newCourt(true),history=timeMachine();
    advance(s,120,{move:{x:-1,z:0},history});
    advance(s,4,{history});
    const oldest=structuredClone(s);
    advance(s,716,{history});
    expect(history.size).toBe(180);
    for(let i=0;i<361;i++)history.rewind(s,dt);
    expect(history.size).toBe(0);
    expect(s).toEqual(oldest);
    expect(history.rewind(s,dt)).toBe(false);
  });
});
