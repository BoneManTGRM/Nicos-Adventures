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
    Object.assign(board.ball, { x: 10, y: 50, vx: -board.speed, vy: 0 });
    expect(step(board, 0.1)).toBe("bounce");
    expect(board.ball.vx).toBeGreaterThan(0);
    board.ball.x = top.x - 15;
    expect(step(board, 0.12)).toBe(top);
    expect(board.ball.vx).toBeLessThan(0);
    expect(top.alive).toBe(false);
    expect(step(board, 0.12)).toBeNull();
  });

  it("lets a player clear all three crystals in each formation by following the ball", () => {
    const patterns = new Set<string>();
    for (let level = 1; level <= 12; level++) {
      const board = createBoard(level);
      patterns.add(board.bricks.map(b => [b.x, b.y, b.crystal].join(",")).join("|"));
      expect(board.bricks.filter(b => b.crystal)).toHaveLength(3);
      serve(board);
      let crystals = 0;
      for (let frame = 0; frame < 30 * 45 && crystals < 3; frame++) {
        movePaddle(board, board.ball.x);
        const hit = step(board, 1 / 30);
        if (hit === "miss") throw new Error(`Missed catch on level ${level}`);
        if (hit && hit !== "bounce" && hit.crystal) crystals++;
      }
      expect(crystals).toBe(3);
      expect(board.bricks.some(b => b.alive && b.crystal)).toBe(false);
    }
    expect(patterns.size).toBe(12);
  });
});
