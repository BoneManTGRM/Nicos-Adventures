export interface Brick {
  x: number; y: number; w: number; h: number;
  color: number; crystal: boolean; alive: boolean;
  burst?: boolean;
}

export interface Board {
  height: number;
  bricks: Brick[];
  ball: { x: number; y: number; vx: number; vy: number; r: number };
  paddle: { x: number; y: number; w: number; h: number };
  speed: number;
  docked: boolean;
  returnsSinceCrystal: number;
  /** Active safety-net time. Unlimited only once all three friends are rescued. */
  freePlay: number;
  rescuePending: boolean;
  shield: boolean;
  pierce: number;
  /** Extra bricks cleared by this step, excluding its direct hit. */
  blast: Brick[];
}

// The first row provides a ledge for the lookout. Each * pod occupies two
// rows, with : reserving the lower cell. A ! chains into nearby bricks.
const layouts = [
  // Comet Caverns
  [
    "..o.......o..",
    ".ooo.....ooo.",
    "ooooo...ooooo",
    "ooooooooooooo",
    "oo.ooo.ooo.oo",
    ".............",
    "oo*oo!*o!o*oo",
    "o.:.o.:.o.:.o",
  ], [
    "......o......",
    ".....ooo.....",
    "...ooooooo...",
    ".oooo...oooo.",
    "oo!ooo*ooo!oo",
    "o.....:.....o",
    ".oo*ooooo*oo.",
    "ooo:oo.oo:ooo",
  ], [
    ".oo.......oo.",
    "oooo.....oooo",
    "oo!ooo.ooo!oo",
    ".ooooo.ooooo.",
    "...ooo*ooo...",
    "oo....:....oo",
    "oo*o.....o*oo",
    ".o:ooo!ooo:o.",
  ], [
    "...o.....o...",
    "..ooo...ooo..",
    ".ooo*ooo*ooo.",
    "oooo:ooo:oooo",
    "ooo!.ooo.!ooo",
    ".o....*....o.",
    "..oo..:..oo..",
    ".ooooo!ooooo.",
  ], [
    ".........oo..",
    "......oooooo.",
    "....ooo!ooooo",
    "..ooo......oo",
    "ooo!o.oo*oo.o",
    "o.....o.:.o..",
    ".o*oo.o.o.o*o",
    "oo:oooo.ooo:o",
  ], [
    ".o....o....o.",
    ".oo..ooo..oo.",
    ".ooo!ooo!ooo.",
    "..oo..*..oo..",
    "...ooo:ooo...",
    "oo.........oo",
    "ooo*o!!!o*ooo",
    ".oo:ooooo:oo.",
  ],
  // Pearl Reef
  [
    "....oo.......",
    "...oooo....oo",
    "..ooooooo.ooo",
    "oo!o.ooooo!oo",
    "oooooo*oo.ooo",
    ".oooo.:....oo",
    "..o*oo...o*o.",
    ".oo:ooo.oo:o.",
  ], [
    "........o....",
    "..o....oooo..",
    ".ooo..ooo!oo.",
    "ooo!ooo...ooo",
    "oo...o*oooooo",
    "....oo:..ooo.",
    "oo*oo...o*o..",
    "oo:oooooo:ooo",
  ], [
    ".....ooo.....",
    "...ooooooo...",
    "..oo!ooo!oo..",
    ".ooooooooooo.",
    ".o.o.ooo.o.o.",
    ".*.o..*..o.*.",
    ".:.o..:..o.:.",
    ".o.oo.o.oo.o.",
  ], [
    "......o......",
    ".o..ooooo..o.",
    "ooooo.o.ooooo",
    ".o!oo.o.oo!o.",
    "..ooo.*.ooo..",
    "...ooo:ooo...",
    "oo*o.....o*oo",
    "oo:oo!!!oo:oo",
  ], [
    "...oo......o.",
    "..oooo..o.ooo",
    ".oo..oo...o!o",
    "o.o*o!o....o.",
    "..o:oo..ooo..",
    "o..oo..oo.oo.",
    "oo.*.o.oo*oo.",
    "ooo:ooo.o:o.o",
  ], [
    "o..o.....o..o",
    "oooo.ooo.oooo",
    ".oo.ooooo.oo.",
    "..oo!o*o!oo..",
    ".ooooo:ooooo.",
    "oo.oo...oo.oo",
    ".o*o.ooo.o*o.",
    "oo:o.....o:oo",
  ],
  // Glow Grove
  [
    "...o.....o...",
    "..ooo...ooo..",
    ".o!ooo.ooo!o.",
    "oooooo.oooooo",
    ".ooooo*ooooo.",
    "...o..:..o...",
    ".oo*o.o.o*oo.",
    "ooo:oo!oo:ooo",
  ], [
    "....ooooo....",
    "...ooooooo...",
    "..!oo.oo.oo..",
    ".oooo*ooooo!.",
    "ooooo:ooooooo",
    ".....ooo.....",
    ".o*o.o!o.o*o.",
    "oo:ooooooo:oo",
  ], [
    ".o.........o.",
    "ooo...o...ooo",
    "oooo.o*o.oooo",
    "oo!ooo:ooo!oo",
    ".ooo.ooo.ooo.",
    "..oo..o..oo..",
    ".oo*o.o.o*oo.",
    ".oo:o...o:oo.",
  ], [
    "o..o..o..o..o",
    "ooooooooooooo",
    "oo.oo.o.oo.oo",
    ".!.*..o..*.!.",
    ".oo:..!..:oo.",
    "..oo.ooo.oo..",
    "...oo.*.oo...",
    "oooooo:oooooo",
  ], [
    "...oo...oo...",
    "..oooo.oooo..",
    "..oo!o*o!oo..",
    "ooo.oo:oo.ooo",
    "oo*oo.o.oo*oo",
    ".o:o.ooo.o:o.",
    ".....o!o.....",
    ".ooo.ooo.ooo.",
  ], [
    "......o......",
    "....ooooo....",
    "..ooo!o!ooo..",
    ".ooooo*ooooo.",
    "oooooo:oooooo",
    "o..o.ooo.o..o",
    "oo*..ooo..*oo",
    ".o:oo!!!oo:o.",
  ],
  // Ember Peak
  [
    "....o...o....",
    "...ooo.ooo...",
    "..oo!o*o!oo..",
    ".oooo.:.oooo.",
    "oooo..o..oooo",
    "o..oo.o.oo..o",
    ".o*ooooooo*o.",
    "oo:oo!!!oo:oo",
  ], [
    "o.....o....oo",
    "oo.oo.oo..ooo",
    "ooo.o..o..!o.",
    ".o..oo.*.oo..",
    "..o..!.:.o.oo",
    "o*oo...o...!o",
    ".:ooo.ooo.o*o",
    "oo.oooo.ooo:o",
  ], [
    "...o.....o...",
    "..ooo...ooo..",
    ".o!ooo.ooo!o.",
    "ooo*ooooo*ooo",
    "oo.:.o*o.:.oo",
    ".....o:o.....",
    "o!oo.ooo.oo!o",
    "ooooo...ooooo",
  ], [
    "...oo....oo..",
    "..oooo..oooo.",
    ".oo!ooooo!ooo",
    "oo....o....oo",
    "o.o*o.o.o*o.o",
    "o.o:o.*.o:o.o",
    "o.ooo.:.ooo.o",
    "ooo..o!o..ooo",
  ], [
    "....o.....o..",
    "...o!o...ooo.",
    "..o.o...oo!oo",
    ".ooo...oo*oo.",
    "o!o...ooo:o.o",
    "oo...ooo...oo",
    ".o*oooo..o*o.",
    "oo:ooooooo:oo",
  ], [
    "..o...o...o..",
    ".ooo.ooo.ooo.",
    "oo!ooo*ooo!oo",
    ".oooo.:.oooo.",
    "oo..ooooo..oo",
    "o.*oo...oo*.o",
    ".o:oo!!!oo:o.",
    "ooo..ooo..ooo",
  ],
];

export const width = 540;
export const playSeconds = 90;
const pitchX = 41, pitchY = 18, gap = 2;
const left = (width - 13 * pitchX + gap) / 2;
const top = 38, wallBottom = top + 8 * pitchY - gap;
const bands = [
  [0,1,2,2,3,3,2,3],
  [0,3,4,4,5,3,4,1],
  [0,1,3,1,1,2,5,3],
  [0,5,2,2,1,4,3,2],
];
const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));

export function createBoard(level: number, height = 500): Board {
  const index = clamp(Math.trunc(level) - 1, 0, layouts.length - 1);
  const bricks: Brick[] = [];
  layouts[index].forEach((line, row) => {
    [...line].forEach((tile, col) => {
      if (tile === "." || tile === ":") return;
      const crystal = tile === "*";
      bricks.push({
        x: left + col * pitchX, y: top + row * pitchY,
        w: pitchX - gap, h: (crystal ? 2 : 1) * pitchY - gap,
        color: bands[Math.floor(index / 6)][row], crystal, burst: tile === "!", alive: true,
      });
    });
  });
  const board: Board = {
    bricks, height, speed: 270 + index * 4, docked: true, returnsSinceCrystal: 0,
    paddle: { x: width / 2, y: height - 37, w: 100 - Math.round(index * 20 / (layouts.length - 1)), h: 12 },
    ball: { x: width / 2, y: 0, vx: 0, vy: 0, r: 8 },
    freePlay: 0, rescuePending: false, shield: false, pierce: 0, blast: [],
  };
  dock(board);
  return board;
}

// Resize the open part of the field without moving the wall, spending a life,
// or bringing an already missed ball back above the paddle.
export function resizeBoard(board: Board, height: number) {
  const { ball, paddle } = board;
  const wall = wallBottom + ball.r;
  const catchY = paddle.y - paddle.h / 2 - ball.r;
  const delta = height - board.height;
  board.height = height;
  paddle.y += delta;
  if (board.docked || ball.y >= catchY) ball.y += delta;
  else if (ball.y > wall) ball.y += delta * (ball.y - wall) / (catchY - wall);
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

// In free play, aim across the field at a live brick so centered catches
// still send the player moving. Otherwise guide them to the nearest rescue.
export function aim({ bricks, ball, speed, freePlay, rescuePending, returnsSinceCrystal }: Board) {
  const huntCage = freePlay === 0 && !rescuePending;
  const offset = freePlay > 0 ? (ball.x < width / 2 ? 1 : -1) * (115 + 45 * (returnsSinceCrystal % 3)) : 0;
  let dx = 0, dy = -1, best = Infinity;
  for (const b of bricks) {
    if (!b.alive || b.crystal !== huntCage) continue;
    const x = b.x + b.w / 2 - ball.x, y = b.y + b.h / 2 - ball.y;
    const distance = Math.hypot(x - offset, y);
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

// Give big power-ups fresh targets if a previous rally nearly cleared the
// wall. Relaunch from the paddle so bricks never appear around the ball.
export function beginFreePlay(board: Board, endless: boolean) {
  board.rescuePending = false;
  board.freePlay = endless ? Infinity : playSeconds;
  const ordinary = board.bricks.filter(b => !b.crystal);
  if (!endless && ordinary.filter(b => b.alive).length >= ordinary.length / 3) return;
  for (const b of ordinary) b.alive = true;
  dock(board);
  serve(board);
}

function rebound(board: Board) {
  const { ball, paddle, speed } = board;
  const offset = clamp((ball.x - paddle.x) / (paddle.w / 2), -1, 1);
  // Center catches reward accuracy. Help on every third return prevents long rallies.
  board.returnsSinceCrystal++;
  if (Math.abs(offset) <= 0.32 || (!board.freePlay && board.returnsSinceCrystal % 3 === 0)) {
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
    // Striking a pod opens an escape route straight up through the wall.
    if (source.crystal) {
      if (b.x!==source.x || b.y>=source.y) continue;
    } else if (Math.abs(b.x-source.x) > pitchX || Math.abs(b.y-source.y) > pitchY) continue;
    b.alive = false;
    board.blast.push(b);
    if (b.burst) burst(board, b);
  }
}

export function step(board: Board, seconds: number, activeSeconds = seconds) {
  if (board.blast.length) board.blast = [];
  if (board.docked || seconds <= 0) return null;
  // A waiting question locks other cages, but does not activate the floor.
  // Refill ordinary bricks after a cleared wall only from below the wall.
  if ((board.freePlay || board.rescuePending) && board.ball.y > wallBottom + board.ball.r && !board.bricks.some(b => b.alive && !b.crystal)) {
    for (const b of board.bricks) if (!b.crystal) b.alive = true;
  }
  if (!board.freePlay) return moveBall(board, seconds);
  // Count active time independently of the ball speed. Keep the full final
  // frame protected even when it ends on a brick hit or a missed catch.
  const remaining = Math.max(0, board.freePlay - clamp(activeSeconds, 0, 0.15));
  const hit = moveBall(board, seconds, remaining === 0);
  board.freePlay = remaining;
  return hit;
}

function moveBall(board: Board, seconds: number, expiring = false): Brick | "bounce" | "save" | "miss" | null {
  const { ball, paddle, bricks, height } = board;
  const r = ball.r, catchY = paddle.y - paddle.h / 2 - r;
  // Save a drop already past the paddle when protection ends.
  const netY = expiring ? catchY : height - 20;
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
    if ((board.freePlay || board.shield) && ball.vy > 0 && ball.y >= netY) {
      ball.y = Math.min(ball.y, height - 20);
      Object.assign(ball, aim(board));
      if (board.freePlay) return "save";
      board.shield = false;
      return "bounce";
    }
    if (ball.y > height + r) {
      dock(board);
      return "miss";
    }
    for (const b of bricks) {
      if (!b.alive || ((board.freePlay || board.rescuePending) && b.crystal)) continue;
      const dx = ball.x - clamp(ball.x, b.x, b.x + b.w);
      const dy = ball.y - clamp(ball.y, b.y, b.y + b.h);
      if (dx * dx + dy * dy > r * r) continue;
      // Adjacent corners can overlap a ball. Ignore contacts it's already leaving.
      if ((dx === 0 && dy === 0) || dx * ball.vx + dy * ball.vy > 0) continue;
      b.alive = false;
      if (b.burst || b.crystal) burst(board, b);
      if (b.crystal) board.returnsSinceCrystal = 0;
      if (!b.crystal && board.pierce > 0) board.pierce--;
      else if (Math.abs(dx) > Math.abs(dy)) ball.vx *= -1;
      else ball.vy *= -1;
      // Report at most one direct hit per frame, before any further contacts.
      return b;
    }
  }
  return bounced ? "bounce" : null;
}
