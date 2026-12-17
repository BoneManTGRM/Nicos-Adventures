import { describe, expect, it } from "vitest";
import { addMeteors, addTwins, createHelpers, stepHelpers } from "./helpers";
import { createBoard, resizeBoard, serve } from "./physics";

describe("Comet companions",()=>{
  it.each([.48,1,1.24])("splits for 16 active seconds and leaves the main game alone at %s speed",pace=>{
    const board=createBoard(1);
    board.shield=true;
    board.pierce=3;
    serve(board);
    const {bricks,...main}=board;
    const original=structuredClone(main);
    const state=createHelpers();
    addTwins(state,board);
    expect(state.balls).toHaveLength(2);
    expect(state.balls[0]).toMatchObject({x:board.ball.x,y:board.ball.y});
    expect(state.balls[0].vx).toBe(-state.balls[1].vx);
    const hits=[];
    for (let i=0;i<319;i++) hits.push(...stepHelpers(state,board,.05,pace));
    expect(state.twinSeconds).toBeCloseTo(.05);
    hits.push(...stepHelpers(state,board,.05,pace));
    expect(state.twinSeconds).toBe(0);
    expect(state.balls).toHaveLength(0);
    expect(hits.length).toBeGreaterThan(0);
    expect(new Set(hits).size).toBe(hits.length);
    expect(bricks.filter(b=>!b.alive)).toHaveLength(hits.length);
    expect(bricks.filter(b=>b.crystal && b.alive)).toHaveLength(3);
    expect(board).toMatchObject(original);
  });

  it("replaces existing helpers and keeps them on screen after rotation",()=>{
    const board=createBoard(2,680);
    const state=createHelpers();
    addTwins(state,board);
    stepHelpers(state,board,.05,1);
    addTwins(state,board);
    resizeBoard(board,500);
    stepHelpers(state,board,.05,1);
    expect(state.balls).toHaveLength(2);
    expect(state.twinSeconds).toBeCloseTo(15.95);
    expect(state.balls.every(b=>b.y>=180 && b.y<=480)).toBe(true);
  });

  it("staggers nine impacts and never counts an earlier hit twice",()=>{
    const board=createBoard(24);
    const state=createHelpers();
    addMeteors(state,board);
    addMeteors(state,board);
    expect(state.meteors).toHaveLength(9);
    expect(stepHelpers(state,board,.3,1)).toEqual([]);
    const cleared=state.meteors[1].target!;
    cleared.alive=false;
    expect(stepHelpers(state,board,.1,1)).toHaveLength(1);
    const later=stepHelpers(state,board,2,1);
    expect(later).toHaveLength(7);
    expect(later).not.toContain(cleared);
    expect(state.meteors).toHaveLength(0);
    expect(board.bricks.filter(b=>!b.alive)).toHaveLength(9);
    for (const b of board.bricks) b.alive=b.crystal;
    addMeteors(state,board);
    expect(stepHelpers(state,board,.5,1)).toEqual([]);
    expect(board.bricks.filter(b=>b.alive)).toHaveLength(3);
    for (const b of board.bricks) b.alive=true;
    expect(stepHelpers(state,board,2,1)).toHaveLength(6);
  });
});
