import { describe, expect, it } from "vitest";
import { aim, beginFreePlay, createBoard, dock, movePaddle, playSeconds, resizeBoard, serve, step } from "./physics";

describe("Comet brick breaker", () => {
  it("keeps a docked ball on the paddle, including when a power-up widens it", () => {
    const board = createBoard(1);
    board.paddle.w = 150;
    movePaddle(board, -50);
    expect(board.ball.x).toBe(75);
    movePaddle(board, 500);
    expect(board.ball.x).toBe(465);
    expect(step(board, 0.1)).toBeNull();
    const guide = aim(board);
    serve(board);
    expect(board.ball).toMatchObject(guide);
    movePaddle(board, 210);
    serve(board);
    expect(board.ball.x).toBe(465);
    dock(board);
    expect(board.ball).toMatchObject({ x: 210, vx: 0, vy: 0 });
  });

  it("catches near the edge, steers the ball and preserves speed", () => {
    const board = createBoard(3);
    serve(board);
    Object.assign(board.ball, { x: 320, y: 448, vx: 0, vy: board.speed });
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
    expect(board.bricks.length).toBeGreaterThanOrEqual(50);
    serve(board);
    let first;
    for (let frame=0; frame<90 && !first; frame++) first=step(board,1/60);
    expect(first).toMatchObject({crystal:true});
    expect(board.blast.length).toBeGreaterThan(0);
    expect(board.blast.every(b=>!b.crystal && !b.alive && b.x+b.w/2===270)).toBe(true);
    expect(board.bricks.filter(b=>b.crystal && b.alive)).toHaveLength(2);
    for (let frame=0; frame<60*10 && !board.docked; frame++) step(board,1/60);
    expect(board.docked).toBe(true);
  });

  it("chains bursts once per neighbor, leaving every quiz crystal intact", () => {
    const board = createBoard(18);
    const blasts = board.bricks.filter(b => b.burst);
    const target = blasts.find(b=>b.x+b.w/2===270)!;
    serve(board);
    Object.assign(board.ball, {
      x:target.x+target.w/2, y:target.y+target.h+board.ball.r+1, vx:0, vy:-board.speed,
    });
    expect(step(board,1/60)).toBe(target);
    expect(board.blast).not.toContain(target);
    expect(board.blast).toContain(blasts.at(-3));
    expect(board.blast).toContain(blasts.at(-1));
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
    Object.assign(board.ball,{y:448,vy:board.speed});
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

  it.each([0.72, 1, 1.24])("counts only active time and phases through cages at pace %s", pace => {
    const board = createBoard(1);
    const pod = board.bricks.find(b => b.crystal && b.x + b.w / 2 === 270)!;
    board.freePlay = playSeconds;
    step(board, 0.05);
    expect(board.freePlay).toBe(90);
    serve(board);
    const approach = {x:270, y:pod.y + pod.h + board.ball.r + 1, vx:0, vy:-board.speed};
    Object.assign(board.ball, approach);
    expect(step(board, 0.05 * pace, 0.05)).toBeNull();
    expect(board.freePlay).toBeCloseTo(89.95);
    expect(pod.alive).toBe(true);
    board.freePlay = 0.05;
    Object.assign(board.ball, approach);
    expect(step(board, 0.05 * pace, 0.05)).toBeNull();
    expect(board.freePlay).toBe(0);
    expect(pod.alive).toBe(true);
    Object.assign(board.ball, approach);
    expect(step(board, 0.05 * pace, 0.05)).toBe(pod);
  });

  it("saves drops through the last protected frame and keeps the earned shield for later", () => {
    const board = createBoard(1);
    board.freePlay = 0.1;
    board.shield = true;
    serve(board);
    const drop = {x:12, y:476, vx:0, vy:board.speed};
    Object.assign(board.ball, drop);
    expect(step(board, 0.05)).toBe("save");
    expect(board.ball.vy).toBeLessThan(0);
    expect(board.freePlay).toBeCloseTo(0.05);
    Object.assign(board.ball, {...drop, y:464});
    expect(step(board, 0.05)).toBe("save");
    expect(board.freePlay).toBe(0);
    expect(board.shield).toBe(true);
    Object.assign(board.ball, drop);
    expect(step(board, 0.05)).toBe("bounce");
    expect(board.shield).toBe(false);
  });

  it.each([false,true])("starts a sparse or bonus wave from the paddle with targets for powers (endless %s)", endless=>{
    const board=createBoard(21);
    const normal=board.bricks.filter(b=>!b.crystal);
    const cages=board.bricks.filter(b=>b.crystal);
    for (const b of normal.slice(endless?32:1)) b.alive=false;
    cages[0].alive=cages[1].alive=false;
    cages[2].alive=!endless;
    serve(board);
    board.ball.y=124;
    beginFreePlay(board,endless);
    expect(board.ball.y).toBeGreaterThan(400);
    expect(board.ball.vy).toBeLessThan(0);
    expect(normal.every(b=>b.alive)).toBe(true);
    expect(cages.map(b=>b.alive)).toEqual([false,false,!endless]);
    expect(board.freePlay).toBe(endless?Infinity:playSeconds);
  });

  it.each([playSeconds, Infinity])("refills only regular bricks when clear of the wall during %s seconds of play", duration => {
    const board = createBoard(1);
    board.freePlay = duration;
    serve(board);
    const pods = board.bricks.filter(b => b.crystal);
    for (const b of board.bricks) b.alive = duration !== Infinity && b.crystal && b !== pods[0];
    const remaining = pods.filter(b => b.alive);
    Object.assign(board.ball, {x:270, y:120, vx:0, vy:board.speed});
    step(board, 0.05);
    expect(board.bricks.filter(b => b.alive)).toEqual(remaining);
    board.ball.y = 200;
    step(board, 0.05);
    expect(board.bricks.every(b => b.crystal || b.alive)).toBe(true);
    expect(pods.filter(b => b.alive)).toEqual(remaining);
    if (duration === Infinity) expect(board.freePlay).toBe(Infinity);
  });

  it("uses pierce only for direct non-crystal hits, then restores normal rebounds", () => {
    const board=createBoard(1);
    board.pierce=2;
    serve(board);
    const hit = (b:typeof board.bricks[number]) => {
      Object.assign(board.ball,{x:b.x+b.w/2,y:b.y+b.h+board.ball.r+1,vx:0,vy:-board.speed});
      expect(step(board,1/60)).toBe(b);
    };
    hit(board.bricks.find(b=>b.crystal && b.x+b.w/2===270)!);
    expect(board.pierce).toBe(2);
    expect(board.ball.vy).toBeGreaterThan(0);
    hit(board.bricks.find(b=>b.burst)!);
    expect(board.blast.length).toBeGreaterThan(0);
    expect(board.pierce).toBe(1);
    expect(board.ball.vy).toBeLessThan(0);
    const middle=board.bricks.filter(b=>b.alive && b.x+b.w/2===229);
    hit(middle.at(-1)!);
    expect(board.pierce).toBe(0);
    expect(board.ball.vy).toBeLessThan(0);
    hit(middle.at(-2)!);
    expect(board.ball.vy).toBeGreaterThan(0);
  });

  it("keeps the same field and relative ball position on rotation", () => {
    const board=createBoard(1);
    const start={...board.ball};
    resizeBoard(board,680);
    expect(board.height).toBe(680);
    expect(board.paddle.y).toBe(643);
    expect(board.ball.y).toBe(start.y+180);
    serve(board);
    board.ball.y=350;
    resizeBoard(board,500);
    expect(board.ball.y).toBeGreaterThan(188);
    expect(board.ball.y).toBeLessThan(350);
    resizeBoard(board,680);
    expect(board.ball.y).toBeCloseTo(350);
    board.ball.y=100;
    resizeBoard(board,500);
    expect(board.ball.y).toBe(100);
    Object.assign(board.ball,{x:15,y:465,vx:0,vy:board.speed});
    resizeBoard(board,680);
    expect(board.ball.y).toBe(645);
    board.shield=true;
    expect(step(board,0.03)).toBeNull();
    expect(step(board,0.1)).toBe("bounce");
    expect(board.shield).toBe(false);
    expect(board.ball.vy).toBeLessThan(0);
  });

  it("has 24 distinct walls, each with three double-height pods and no overlapping tiles",()=>{
    const patterns = new Set<string>();
    for (let level = 1; level <= 24; level++) {
      const {bricks}=createBoard(level);
      patterns.add(bricks.map(b => [b.x,b.y].join(",")).join("|"));
      expect(bricks.length).toBeGreaterThanOrEqual(50);
      expect(bricks.filter(b=>b.crystal)).toHaveLength(3);
      expect(bricks.some(b=>b.burst)).toBe(true);
      expect(bricks[0]).toMatchObject({y:38,crystal:false,burst:false});
      expect(bricks.every(b=>b.y>=38 && b.y+b.h<=180 && b.x>=0 && b.x+b.w<=540)).toBe(true);
      expect(bricks.every(b=>b.w===39 && b.h===(b.crystal?34:16))).toBe(true);
      for(const a of bricks) {
        expect(bricks.some(b=>a!==b && a.x<b.x+b.w && b.x<a.x+a.w && a.y<b.y+b.h && b.y<a.y+a.h)).toBe(false);
      }
    }
    expect(patterns.size).toBe(24);
  });

  it.each([30,60,120])("plays between rescues and clears every short and tall field at %i fps", fps => {
    for (const height of [500,680]) for (let level = 1; level <= 24; level++) {
      const board = createBoard(level,height);
      serve(board);
      let crystals = 0, previous = 0, hits = 0;
      for (let frame = 0; frame < fps * (2 * playSeconds + 40) && crystals < 3; frame++) {
        movePaddle(board, board.ball.x);
        const hit = step(board, 1 / fps);
        if (hit === "miss" || hit === "save") throw new Error("Missed catch on level "+level);
        if (!hit || hit === "bounce") continue;
        if (!hit.crystal) { hits++; continue; }
        if (crystals) {
          expect(frame - previous).toBeGreaterThanOrEqual(fps * playSeconds);
          expect(hits).toBeGreaterThan(0);
        }
        previous = frame;
        hits = 0;
        crystals++;
        board.freePlay = playSeconds;
      }
      expect(crystals, "level "+level).toBe(3);
      expect(board.bricks.some(b => b.alive && b.crystal)).toBe(false);
    }
  });
});

it("locks extra cages without a safety net until the queued math question is solved",()=>{
  const board=createBoard(4);
  serve(board);
  const remaining=board.bricks.find(b=>b.crystal && b.alive)!;
  board.rescuePending=true;
  for (const b of board.bricks) if (!b.crystal) b.alive=false;
  Object.assign(board.ball,{x:remaining.x+remaining.w/2,y:remaining.y+remaining.h+board.ball.r+1,vx:0,vy:-board.speed});
  expect(step(board,1/60)).toBeNull();
  expect(remaining.alive).toBe(true);
  expect(board.freePlay).toBe(0);
  Object.assign(board.ball,{x:20,y:board.height-10,vx:0,vy:board.speed});
  expect(step(board,0.12)).toBe("miss");
  beginFreePlay(board,false);
  expect(board.rescuePending).toBe(false);
  expect(board.freePlay).toBe(90);
  serve(board);
  Object.assign(board.ball,{x:20,y:board.height-10,vx:0,vy:board.speed});
  expect(step(board,0.12)).toBe("save");
});
