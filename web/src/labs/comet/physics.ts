export interface Brick {
  x: number; y: number; w: number; h: number;
  color: number; crystal: boolean; alive: boolean;
  burst?: boolean;
}

export interface Board {
  bricks: Brick[];
  ball: { x: number; y: number; vx: number; vy: number; r: number };
  paddle: { x: number; y: number; w: number; h: number };
  speed: number;
  docked: boolean;
  returnsSinceCrystal: number;
  shield: boolean;
  pierce: number;
  /** Extra bricks cleared by this step, excluding its direct hit. */
  blast: Brick[];
}

// Seven columns. * marks a math crystal, ! a burst, . an empty space.
const layouts = [
  // Sky: wings, star, constellation, crescent, comet, crown.
  ["...o...", ".ooooo.", "ooooooo", "o*o.o*o", "o!.*.!o"],
  ["...*...", "..ooo..", "oo!o!oo", ".ooooo.", ".*...*."],
  ["o.*..oo", ".ooo.!.", "..!oo.*", "oo.o.o.", ".*.oo.."],
  ["..oooo.", ".o*...o", "o!o....", "ooo...*", ".o*ooo."],
  ["oo...o*", ".o!.ooo", "o.o!ooo", ".o.*oo.", "*..oo.."],
  ["*..o..*", "oo.o.oo", "o!o*o!o", ".oo.oo.", ".!.o.!."],
  // Reef: fish, wave, jellyfish, shell, bubbles, crab.
  ["..ooo.o", ".o*ooo*", "oo!ooo.", ".oo*ooo", "..ooo.o"],
  [".oo..oo", "oo*.oo*", "o..o!..", ".oo*..o", "oo..ooo"],
  ["..ooo..", ".o!o!o.", "ooooooo", ".o.o.o.", ".*.*.*."],
  [".o.o.o.", "oo!o!oo", "o*ooo*o", ".ooooo.", "..o*o.."],
  ["o*o..o.", "o.o.o!o", "ooo..*.", "...o.oo", ".!o*o.o"],
  ["oo...oo", "*..!..*", ".ooooo.", "oo.o.oo", "o..*..o"],
  // Grove: leaves, mushroom, butterfly, vines, flower, tree.
  ["oo...oo", "o*o.o*o", ".!ooo!.", "..ooo..", "...*..."],
  ["..ooo..", ".o*o*o.", "o!ooo!o", "..ooo..", "..o*o.."],
  ["oo...oo", "o*o.o*o", ".oo!oo.", "oo.*.oo", ".oo.oo."],
  ["ooooooo", "o.o.o.o", "*.!.o.*", "..o.!..", "....*.."],
  ["..o*o..", ".o.o.o.", "o!ooo!o", ".*.o.*.", "..ooo.."],
  ["...*...", "..ooo..", ".o!!!o.", "ooo.ooo", "*..o..*"],
  // Peaks: volcano, falling embers, twin peaks, lava flow, meteor, sun.
  ["..o.o..", ".o.*.o.", "..o!o..", ".ooooo.", "o*ooo*o"],
  ["o..*.oo", ".o..o!.", "..!..o.", ".*.oo.*", "o.o..o."],
  [".*...*.", "ooo.ooo", "o!ooo!o", "o.o*o.o", ".o...o."],
  ["o.*.ooo", "o.o.!..", "o!!oo.o", "....o.o", "o*ooo.*"],
  ["*o..o.*", ".oo..o.", "o.!oo..", "..ooo..", "..o*o.."],
  ["o..*..o", ".oo!oo.", "*o!o!o*", ".ooooo.", "o..o..o"],
];

const width = 420, height = 500;
const pitchX = 58, pitchY = 29;
const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));

export function createBoard(level: number): Board {
  const index = clamp(Math.trunc(level) - 1, 0, layouts.length - 1);
  const bricks: Brick[] = [];
  layouts[index].forEach((line, row) => {
    [...line].forEach((tile, col) => {
      if (tile !== ".") bricks.push({
        x: 10 + col * pitchX, y: 22 + row * pitchY, w: 52, h: 23,
        color: (index + row) % 6, crystal: tile === "*", burst: tile === "!", alive: true,
      });
    });
  });
  const board: Board = {
    bricks, speed: 270 + index * 4, docked: true, returnsSinceCrystal: 0,
    paddle: { x: width / 2, y: 450, w: 112 - index, h: 14 },
    ball: { x: width / 2, y: 0, vx: 0, vy: 0, r: 8 },
    shield: false, pierce: 0, blast: [],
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
    if (distance < best && distance > 0) {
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

// Spread through adjoining bursts once per tile. Only a direct hit can start a quiz.
function burst(board: Board, source: Brick) {
  for (const b of board.bricks) {
    if (!b.alive || b.crystal) continue;
    if (Math.abs(b.x-source.x) > pitchX || Math.abs(b.y-source.y) > pitchY) continue;
    b.alive = false;
    board.blast.push(b);
    if (b.burst) burst(board, b);
  }
}

export function step(board: Board, seconds: number): Brick | "bounce" | "miss" | null {
  if (board.blast.length) board.blast = [];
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
      ball.vx = ball.x === r ? Math.abs(ball.vx) : -Math.abs(ball.vx);
      bounced = true;
    }
    if (ball.y < r) {
      ball.y = r;
      ball.vy = Math.abs(ball.vy);
      bounced = true;
    }
    if (ball.vy > 0 && ball.y >= catchY && ball.y <= paddle.y &&
        Math.abs(ball.x - paddle.x) <= paddle.w / 2 + r) {
      ball.y = catchY;
      rebound(board);
      bounced = true;
    }
    if (board.shield && ball.vy > 0 && ball.y >= height - 20) {
      board.shield = false;
      ball.y = height - 20;
      Object.assign(ball, aim(board));
      return "bounce";
    }
    if (ball.y > height + r) {
      dock(board);
      return "miss";
    }
    for (const b of bricks) {
      if (!b.alive) continue;
      const dx = ball.x - clamp(ball.x, b.x, b.x + b.w);
      const dy = ball.y - clamp(ball.y, b.y, b.y + b.h);
      if (dx * dx + dy * dy > r * r) continue;
      // Adjacent corners can overlap a ball. Ignore contacts it's already leaving.
      if (dx * ball.vx + dy * ball.vy > 0) continue;
      b.alive = false;
      if (b.burst) burst(board, b);
      if (b.crystal) board.returnsSinceCrystal = 0;
      if (!b.crystal && board.pierce > 0) board.pierce--;
      else if (Math.abs(dx) > Math.abs(dy)) ball.vx *= -1;
      else ball.vy *= -1;
      // Return only one direct hit per frame so the game can pause on every crystal.
      return b;
    }
  }
  return bounced ? "bounce" : null;
}
