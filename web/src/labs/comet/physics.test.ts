import { describe, expect, it } from "vitest";
import { aim, createBoard, dock, movePaddle, serve, step } from "./physics";

describe("Comet brick breaker", () => {
  it("keeps a docked ball on the paddle, including when a power-up widens it", () => {
    const board = createBoard(1);
    board.paddle.w = 150;
    movePaddle(board, -50);
    expect(board.ball.x).toBe(75);
    movePaddle(board, 500);
    expect(board.ball.x).toBe(345);
    expect(step(board, 0.1)).toBeNull();
    const guide = aim(board);
    serve(board);
    expect(board.ball).toMatchObject(guide);
    movePaddle(board, 210);
    serve(board);
    expect(board.ball.x).toBe(345);
    dock(board);
    expect(board.ball).toMatchObject({ x: 210, vx: 0, vy: 0 });
  });

  it("catches near the edge, steers the ball and preserves speed", () => {
    const board = createBoard(3);
    serve(board);
    Object.assign(board.ball, { x: 268, y: 434, vx: 0, vy: board.speed });
    expect(step(board, 1 / 60)).toBe("bounce");
    expect(board.ball.vx).toBeGreaterThan(0);
    expect(board.ball.vy).toBeLessThan(0);
    expect(Math.hypot(board.ball.vx, board.ball.vy)).toBeCloseTo(board.speed);
  });

  it("counts a miss only once and waits for the next serve", () => {
    const board = createBoard(5);
    serve(board);
    Object.assign(board.ball, { x: 20, y: 480, vx: 0, vy: board.speed });
    expect(step(board, 0.12)).toBe("miss");
    expect(board.docked).toBe(true);
    expect(step(board, 0.12)).toBeNull();
    expect(board.ball.x).toBe(board.paddle.x);
  });

  it("detects brick sides and walls on slow frames", () => {
    const board = createBoard(1);
    const top = board.bricks[0];
    serve(board);
    Object.assign(board.ball, { x: 10, y: top.y + top.h / 2, vx: -board.speed, vy: 0 });
    expect(step(board, 0.1)).toBe("bounce");
    expect(board.ball.vx).toBeGreaterThan(0);
    board.ball.x = top.x - 15;
    expect(step(board, 0.12)).toBe(top);
    expect(board.ball.vx).toBeLessThan(0);
    expect(top.alive).toBe(false);
    expect(step(board, 0.12)).toBeNull();
  });

  it("starts with a crystal and asks the player to steer to keep the rally going", () => {
    const board = createBoard(1);
    expect(board.bricks.length).toBeGreaterThanOrEqual(20);
    serve(board);
    let first;
    for (let frame=0; frame<90 && !first; frame++) first=step(board,1/60);
    expect(first).toMatchObject({crystal:true});
    for (let frame=0; frame<60*10 && !board.docked; frame++) step(board,1/60);
    expect(board.docked).toBe(true);
  });

  it("chains bursts once per neighbor, leaving every quiz crystal intact", () => {
    const board = createBoard(18);
    const blasts = board.bricks.filter(b => b.burst);
    const target = blasts[1];
    serve(board);
    Object.assign(board.ball, {
      x:target.x+target.w/2, y:target.y+target.h+board.ball.r+1, vx:0, vy:-board.speed,
    });
    expect(step(board,1/60)).toBe(target);
    expect(board.blast).not.toContain(target);
    expect(board.blast).toContain(blasts[0]);
    expect(board.blast).toContain(blasts[2]);
    expect(board.blast.length).toBeGreaterThan(2);
    expect(new Set(board.blast).size).toBe(board.blast.length);
    expect(board.blast.every(b=>!b.alive && !b.crystal)).toBe(true);
    expect(board.bricks.filter(b=>b.crystal && b.alive)).toHaveLength(3);
    step(board,1/60);
    expect(board.blast).toEqual([]);
  });

  it("saves one dropped ball with the shield and never spends it on a paddle catch", () => {
    const board=createBoard(1);
    board.shield=true;
    serve(board);
    Object.assign(board.ball,{y:434,vy:board.speed});
    expect(step(board,1/30)).toBe("bounce");
    expect(board.shield).toBe(true);
    const drop={x:12,y:476,vx:0,vy:board.speed};
    Object.assign(board.ball,drop);
    expect(step(board,1/30)).toBe("bounce");
    expect(board.ball.vy).toBeLessThan(0);
    expect(board.shield).toBe(false);
    expect(board.docked).toBe(false);
    Object.assign(board.ball,drop);
    expect(step(board,0.15)).toBe("miss");
  });

  it("uses pierce only for direct non-crystal hits, then restores normal rebounds", () => {
    const board=createBoard(1);
    board.pierce=2;
    serve(board);
    const hit = (b:typeof board.bricks[number]) => {
      Object.assign(board.ball,{x:b.x+b.w/2,y:b.y+b.h+board.ball.r+1,vx:0,vy:-board.speed});
      expect(step(board,1/60)).toBe(b);
    };
    hit(board.bricks.find(b=>b.crystal && b.x===184)!);
    expect(board.pierce).toBe(2);
    expect(board.ball.vy).toBeGreaterThan(0);
    hit(board.bricks.find(b=>b.burst)!);
    expect(board.blast.length).toBeGreaterThan(0);
    expect(board.pierce).toBe(1);
    expect(board.ball.vy).toBeLessThan(0);
    const middle=board.bricks.filter(b=>b.alive && b.x===184);
    hit(middle[2]);
    expect(board.pierce).toBe(0);
    expect(board.ball.vy).toBeLessThan(0);
    hit(middle[1]);
    expect(board.ball.vy).toBeGreaterThan(0);
  });

  it.each([30,60,120])("clears each of 24 unique formations by tracking the ball at %i fps", fps => {
    const patterns = new Set<string>();
    for (let level = 1; level <= 24; level++) {
      const board = createBoard(level);
      patterns.add(board.bricks.map(b => [b.x,b.y].join(",")).join("|"));
      expect(board.bricks.filter(b=>b.crystal)).toHaveLength(3);
      expect(board.bricks.some(b=>b.burst)).toBe(true);
      expect(board.bricks.every(b=>b.y>=22 && b.y+b.h<=177 && b.x>=0 && b.x+b.w<=420)).toBe(true);
      serve(board);
      let crystals = 0;
      for (let frame = 0; frame < fps * 30 && crystals < 3; frame++) {
        movePaddle(board, board.ball.x);
        const hit = step(board, 1 / fps);
        if (hit === "miss") throw new Error("Missed catch on level "+level);
        if (hit && hit !== "bounce" && hit.crystal) crystals++;
      }
      expect(crystals, "level "+level).toBe(3);
      expect(board.bricks.some(b => b.alive && b.crystal)).toBe(false);
    }
    expect(patterns.size).toBe(24);
  });
});
