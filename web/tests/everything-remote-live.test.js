import {describe,expect,it} from 'vitest';
import {advance,command,films,fps,frameOf,hold,inZone,number,performanceAt,total} from '../games/everything-remote/performances.js';

describe('The Everything Remote · real performances',()=>{
  it.each(Array.from({length:total},(_,i)=>i))('reaches both edges of timing challenge %i',i=>{
    const r=performanceAt(i);
    const [target,tolerance]=r.film.marks[r.mark];
    expect(number(r)).toBe(i);
    for(const sign of [-1,1]){
      hold(r,target+sign*tolerance);
      expect(inZone(r)).toBe(true);
      advance(r,.09);
      expect(frameOf(r)).toBe(target+sign*tolerance);
      command(r,sign<0?'left':'right');
      expect(inZone(r)).toBe(false);
    }
  });

  it.each([24,30,60,120])('returns to the same performance frame at %i Hz',hz=>{
    for(const film of films){
      const r=performanceAt(films.indexOf(film)*2);
      command(r,'fast');
      for(let i=0;i<hz;i++)advance(r,1/hz);
      expect(frameOf(r)).toBe(2*fps);
      command(r,'back');command(r,'back');
      for(let i=0;i<hz;i++)advance(r,1/hz);
      expect(frameOf(r)).toBe(0);
      command(r,'slow');advance(r,1);
      expect(frameOf(r)).toBe(6);
    }
  });

  it('steps only within the shot, then continues under the center key until release',()=>{
    const r=performanceAt(0,true);
    command(r,'left');expect(frameOf(r)).toBe(0);
    command(r,'up');command(r,'right');expect(frameOf(r)).toBe(7);
    command(r,'trigger');advance(r,.5);command(r,'pause');advance(r,2);
    expect(frameOf(r)).toBe(19);
    command(r,'trigger');
    expect(advance(r,6)).toBe('stopped');
    expect(frameOf(r)).toBe(r.film.frames-1);
    command(r,'right');expect(frameOf(r)).toBe(r.film.frames-1);
    command(r,'trigger');expect(frameOf(r)).toBe(0);
    advance(r,.25);command(r,'jump');
    expect(frameOf(r)).toBe(0);
  });

  it('preserves deliberate holds, cuts, zoom and reversed playback on a recorded move',()=>{
    const r=performanceAt(2,true);
    expect(command(r,'copy')).toBe('empty');
    command(r,'record');advance(r,.4);
    hold(r,47);command(r,'grow');advance(r,.2);
    hold(r,21);advance(r,.3);
    expect(command(r,'record')).toBe('saved');
    expect(command(r,'copy')).toBe('loop');
    advance(r,.2);expect(frameOf(r)).toBe(0);
    advance(r,.5);expect(frameOf(r)).toBe(47);expect(r.size).toBeGreaterThan(1);
    command(r,'back');advance(r,.5);expect(frameOf(r)).toBe(0);
    command(r,'grow');command(r,'grow');
    const zoom=r.size;
    advance(r,.7);expect(r.size).toBe(zoom);
    command(r,'right');expect(r.loop).toBeNull();
    command(r,'reset');expect(command(r,'copy')).toBe('loop');
  });

  it('auto-stops at six seconds and protects the previous take from accidental taps',()=>{
    const r=performanceAt(4);
    command(r,'record');
    for(let i=0;i<359;i++)advance(r,1/60);
    expect(advance(r,1/60)).toBe('saved');
    const previous=r.tape;
    expect(r.rec).toBeNull();
    command(r,'record');
    expect(command(r,'record')).toBe('short');
    expect(r.tape).toBe(previous);
  });
});
