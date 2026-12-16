export interface Brick {
  x: number; y: number; w: number; h: number;
  color: number; crystal: boolean; alive: boolean;
}

export interface Board {
  bricks: Brick[];
  ball: { x: number; y: number; vx: number; vy: number; r: number };
  paddle: { x: number; y: number; w: number; h: number };
  speed: number;
  docked: boolean;
  returnsSinceCrystal: number;
}

// Seven columns. Each star is a crystal, each dot a gap.
const layouts = [
  ["...o...", ".ooooo.", "*oo*oo*"],
  [".oo.oo.", "oo.*.oo", "ooooooo", ".*...*."],
  ["..ooo..", ".o*.*o.", "oo...oo", "..o*o.."],
  ["*.....*", "oo...oo", ".oo.oo.", "..ooo..", "...*..."],
  [".....o*", "....ooo", "..o*ooo", ".ooooo.", "*ooo..."],
  [".oo.oo.", "o*ooo*o", "ooooooo", ".ooooo.", "..o*o.."],
  ["..o.o..", ".oo*oo.", "oo.o.oo", "oo...oo", ".*...*."],
  ["...*...", "..ooo..", "ooooooo", ".o...o.", "o*o.o*o"],
  [".ooooo.", "oo...oo", "*..o..*", "oo...oo", ".oo*oo."],
  ["oo...oo", ".oo.oo.", "..o*o..", ".oo.oo.", "o*o.o*o"],
  ["o..o..o", "o*ooo*o", ".ooooo.", "oo.o.oo", "o..*..o"],
  ["o..*..o", "oo.o.oo", "ooooooo", ".oo.oo.", "o*o.o*o"],
];

const width = 420, height = 500;
const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));

export function createBoard(level: number): Board {
  const index = clamp(Math.trunc(level) - 1, 0, layouts.length - 1);
  const bricks: Brick[] = [];
  layouts[index].forEach((line, row) => {
    [...line].forEach((tile, col) => {
      if (tile !== ".") bricks.push({
        x: 10 + col * 58, y: 38 + row * 29, w: 52, h: 23,
        color: (index + row) % 6, crystal: tile === "*", alive: true,
      });
    });
  });
  const board = {
    bricks, speed: 270 + index * 7, docked: true, returnsSinceCrystal: 0,
    paddle: { x: width / 2, y: 450, w: 112 - 2 * index, h: 14 },
    ball: { x: width / 2, y: 0, vx: 0, vy: 0, r: 8 },
  };
  dock(board);
  return board;
}

export function dock(board: Board) {
  const { ball, paddle } = board;
  board.docked = true;
  ball.vx = ball.vy = 0;
  ball.y = paddle.y - paddle.h / 2 - ball.r;
  movePaddle(board, paddle.x);
}

export function movePaddle(board: Board, x: number) {
  const { paddle } = board;
  paddle.x = clamp(x, paddle.w / 2, width - paddle.w / 2);
  if (board.docked) board.ball.x = paddle.x;
}

// Aim through the nearest crystal, even if there's a brick to clear first.
export function aim({ bricks, ball, speed }: Board) {
  let dx = 0, dy = -1, best = Infinity;
  for (const b of bricks) {
    if (!b.alive || !b.crystal) continue;
    const x = b.x + b.w / 2 - ball.x, y = b.y + b.h / 2 - ball.y;
    const distance = Math.hypot(x, y);
    if (distance < best) {
      best = distance;
      dx = x;
      dy = y;
    }
  }
  const scale = speed / Math.hypot(dx, dy);
  return { vx: dx * scale, vy: dy * scale };
}

export function serve(board: Board) {
  if (!board.docked) return;
  Object.assign(board.ball, aim(board));
  board.docked = false;
}

function rebound(board: Board) {
  const { ball, paddle, speed } = board;
  const offset = clamp((ball.x - paddle.x) / (paddle.w / 2), -1, 1);
  // Center catches reward accuracy. Help on every third return prevents long rallies.
  board.returnsSinceCrystal++;
  if (Math.abs(offset) <= 0.32 || board.returnsSinceCrystal % 3 === 0) {
    Object.assign(ball, aim(board));
  } else {
    const angle = offset * Math.PI / 3;
    ball.vx = speed * Math.sin(angle);
    ball.vy = -speed * Math.cos(angle);
  }
}

export function step(board: Board, seconds: number): Brick | "bounce" | "miss" | null {
  if (board.docked || seconds <= 0) return null;
  const { ball, paddle, bricks } = board;
  const r = ball.r, catchY = paddle.y - paddle.h / 2 - r;
  // Limit catch-up after a hidden tab and subdivide slow frames to avoid tunneling.
  const elapsed = Math.min(seconds, 0.15);
  const count = Math.ceil(elapsed * board.speed / (r / 3));
  const dt = elapsed / count;
  let bounced = false;
  for (let i = 0; i < count; i++) {
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;
    if (ball.x < r || ball.x > width - r) {
      ball.x = clamp(ball.x, r, width - r);
      ball.vx *= -1;
      bounced = true;
    }
    if (ball.y < r) {
      ball.y = r;
      ball.vy = Math.abs(ball.vy);
      bounced = true;
    }
    if (ball.y > height + r) {
      dock(board);
      return "miss";
    }
    if (ball.vy > 0 && ball.y >= catchY && ball.y <= paddle.y &&
        Math.abs(ball.x - paddle.x) <= paddle.w / 2 + r) {
      ball.y = catchY;
      rebound(board);
      bounced = true;
    }
    for (const b of bricks) {
      if (!b.alive) continue;
      const dx = ball.x - clamp(ball.x, b.x, b.x + b.w);
      const dy = ball.y - clamp(ball.y, b.y, b.y + b.h);
      if (dx * dx + dy * dy > r * r) continue;
      b.alive = false;
      if (b.crystal) board.returnsSinceCrystal = 0;
      if (Math.abs(dx) > Math.abs(dy)) ball.vx *= -1;
      else ball.vy *= -1;
      // Return only one hit per frame so the game can pause on every crystal.
      return b;
    }
  }
  return bounced ? "bounce" : null;
}
