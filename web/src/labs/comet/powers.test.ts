import { describe, expect, it, vi } from "vitest";
import { strike } from "./comboHits";
import { beginFreePlay, createBoard, movePaddle, playSeconds, serve, step, width } from "./physics";
import {
  activePowers, allPowers, available, createPowers, grant, moveDrop, powerText,
  releaseDrop, suggestions, tickPowers,
} from "./powers";

describe("Comet power-ups",()=>{
  it("offers four distinct, useful choices and explains the full set in both languages",()=>{
    const board=createBoard(1);
    expect(allPowers).toHaveLength(15);
    for (const id of allPowers) {
      const en=powerText(id,false), es=powerText(id,true);
      expect([en.name,en.hint,es.name,es.hint].every(s=>s.trim())).toBe(true);
      expect(en.hint).not.toBe(es.hint);
    }
    expect(available(board,3)).not.toContain("heart");
    expect(available(board,2)).toEqual(allPowers);
    const first=available(board,3);
    board.shield=true;
    const guarded=available(board,2);
    expect(guarded).not.toContain("shield");
    board.paddle.w=200;
    board.freePlay=Infinity;
    const bonus=available(board,1);
    for (const id of ["heart","time","shield","wide"]) expect(bonus).not.toContain(id);
    for (const pool of [first,guarded,bonus]) {
      for (let level=1;level<=24;level++) for (const rescue of [1,2]) {
        const picks=suggestions(pool,level,rescue);
        expect(new Set(picks).size).toBe(4);
        expect(picks.every(id=>pool.includes(id))).toBe(true);
      }
    }
  });

  it("applies charges, time, hearts and extra reach to the current board only",()=>{
    const state=createPowers(), board=createBoard(1);
    board.freePlay=playSeconds;
    movePaddle(board,width);
    for (const id of ["wide","shield","fire","fire","time","nova","chain","row","cross"] as const)
      expect(grant(state,board,id)).toBe(0);
    expect(grant(state,board,"heart")).toBe(1);
    expect(board).toMatchObject({shield:true,pierce:6,freePlay:playSeconds+12});
    expect(board.paddle.w).toBe(128);
    expect(board.paddle.x+board.paddle.w/2).toBe(width);
    expect(board.ball.x).toBe(board.paddle.x);
    expect(state.hits).toMatchObject({nova:3,chain:3,row:2,cross:1});
    expect(activePowers(state,board)).toContainEqual({id:"fire",label:"×6"});
    expect(activePowers(createPowers(),createBoard(1))).toEqual([]);
  });

  it("expires timed effects in active seconds, independent of ball speed",()=>{
    const state=createPowers(), board=createBoard(1);
    const {r,y}=board.ball;
    for (const id of ["magnet","giant","slow","double","twins","meteor"] as const) grant(state,board,id);
    expect(board.ball.r).toBeGreaterThan(r);
    expect(state.helpers.balls).toHaveLength(2);
    expect(state.helpers.meteors).toHaveLength(9);
    expect(tickPowers(state,board,0,1.24).speed).toBeLessThan(1.24);
    expect(state.timers).toEqual({magnet:18,giant:15,slow:12,double:15});
    for (let i=0;i<241;i++) tickPowers(state,board,.05,1.24);
    expect(tickPowers(state,board,0,1.24).speed).toBe(1.24);
    expect(state.timers.double).toBeCloseTo(2.95);
    for (let i=0;i<120;i++) tickPowers(state,board,.05,.72);
    expect(board.ball).toMatchObject({r,y});
    expect(activePowers(state,board)).toEqual([]);
  });

  it("lets a prize fall past the paddle or pulls it in exactly once with a magnet",()=>{
    const board=createBoard(1,680), brick=board.bricks[0];
    movePaddle(board,width);
    for (const magnet of [false,true]) {
      const state=createPowers();
      board.freePlay=3;
      releaseDrop(state,board,3,brick);
      expect(state.drop).toBeNull();
      board.freePlay=playSeconds;
      if (magnet) grant(state,board,"magnet");
      releaseDrop(state,board,3,brick);
      const id=state.drop!.id, caught=[];
      for (let i=0;i<80;i++) {
        const prize=moveDrop(state,board,.05);
        if (prize) caught.push(prize);
      }
      expect(caught).toEqual(magnet?[id]:[]);
      expect(state.drop).toBeNull();
      releaseDrop(state,board,3,brick);
      expect(state.drop).toBeNull();
    }
  });

  it("draws once per eligible power before recycling prizes on an empty wall",()=>{
    const state=createPowers(), board=createBoard(3);
    board.freePlay=Infinity;
    const pool=available(board,3), seen=new Set();
    for (let i=0;i<pool.length;i++) {
      state.wait=-3;
      releaseDrop(state,board,3);
      seen.add(state.drop!.id);
      state.drop=null;
    }
    expect(seen).toEqual(new Set(pool));
    state.bag=["time","heart","shield","fire"];
    state.wait=-3;
    releaseDrop(state,board,3);
    expect(state.drop?.id).toBe("fire");
  });

  it("keeps all three rescues reachable with helpers, stacked blasts and repeated catches",()=>{
    const random=vi.spyOn(Math,"random").mockReturnValue(0);
    try {
      for (const level of [1,7,13,24]) {
        const board=createBoard(level,level%2?500:680), state=createPowers();
        const dt=.05;
        let rescues=0, catches=0;
        serve(board);
        for (let frame=0;frame<(2*playSeconds+90)/dt && rescues<3;frame++) {
          movePaddle(board,board.freePlay && state.drop ? state.drop.x : board.ball.x);
          const prize=moveDrop(state,board,dt);
          if (prize) { grant(state,board,prize); catches++; }
          const {speed}=tickPowers(state,board,dt,1);
          const event=step(board,dt*speed,dt);
          if (event==="miss") throw new Error("Lost the ball on level "+level);
          const hit=event && typeof event==="object" ? event : undefined;
          if (hit?.crystal) {
            expect(board.freePlay).toBe(0);
            rescues++;
            beginFreePlay(board,rescues===3);
            grant(state,board,rescues===1?"twins":"meteor");
          } else {
            if (hit) strike(state.hits,board,hit);
            releaseDrop(state,board,3,hit);
          }
        }
        expect(rescues).toBe(3);
        expect(catches).toBeGreaterThan(10);
      }
    } finally { random.mockRestore(); }
  });
});
