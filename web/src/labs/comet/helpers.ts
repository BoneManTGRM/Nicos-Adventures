import type { Board, Brick } from "./physics";

type Flyer = { x:number; y:number; vx:number; vy:number };
type Meteor = Flyer & { target?:Brick; age:number };
export type Helpers = { balls:Flyer[]; meteors:Meteor[]; twinSeconds:number; height:number };

const width=540, wallBottom=180, floorInset=20;
const radius=6, flight=.34;
export function createHelpers():Helpers {
  return {balls:[], meteors:[], twinSeconds:0, height:0};
}

export function addTwins(state:Helpers, board:Board) {
  state.height=board.height;
  state.twinSeconds=16;
  state.balls=[-1,1].map(side=>({
    x:board.ball.x, y:board.ball.y, vx:side*board.speed*.6, vy:-board.speed*.8,
  }));
}

export function addMeteors(state:Helpers, board:Board) {
  // Sweep in from both sides, starting on the main comet's side.
  const side=board.ball.x<width/2 ? 1 : -1;
  state.meteors=Array.from({length:9},(_,i)=>{
    const lane=width/2+side*((i*5)%9-4)*width/9;
    return {age:-i*.17,x:lane,y:-12,vx:0,vy:0};
  });
}

// Aim as each star launches so later stars can hit a newly refilled wall.
function launch(star:Meteor, state:Helpers, board:Board) {
  let best=Infinity;
  for (const b of board.bricks) {
    if (!b.alive || b.crystal || state.meteors.some(other=>other.target===b)) continue;
    const distance=Math.abs(b.x+b.w/2-star.x);
    if (distance<=best) {
      best=distance;
      star.target=b;
    }
  }
  const b=star.target;
  const end=b ? b.x+b.w/2 : star.x;
  star.x=end+(end<width/2 ? 66 : -66);
  star.vx=(end-star.x)/flight;
  star.vy=((b ? b.y+b.h/2 : wallBottom)-star.y)/flight;
}

function clear(b:Brick, hits:Brick[]) {
  if (!b.alive || b.crystal) return;
  b.alive=false;
  hits.push(b);
}

function fly(ball:Flyer, board:Board, elapsed:number, hits:Brick[]) {
  // Sidekicks have their own floor. Missing one never costs a heart.
  const floor=board.height-floorInset;
  const steps=Math.ceil(elapsed*board.speed/(radius/2));
  const slice=elapsed/steps;
  for (let i=0;i<steps;i++) {
    ball.x+=ball.vx*slice;
    ball.y+=ball.vy*slice;
    if (ball.x<radius || ball.x>width-radius) {
      ball.x=Math.max(radius,Math.min(width-radius,ball.x));
      ball.vx=ball.x===radius ? Math.abs(ball.vx) : -Math.abs(ball.vx);
    }
    if (ball.y<radius || ball.y>floor) {
      ball.y=Math.max(radius,Math.min(floor,ball.y));
      ball.vy=ball.y===radius ? Math.abs(ball.vy) : -Math.abs(ball.vy);
    }
    if (ball.y>wallBottom+radius) continue;
    for (const b of board.bricks) {
      if (!b.alive || b.crystal) continue;
      const dx=ball.x-Math.max(b.x,Math.min(ball.x,b.x+b.w));
      const dy=ball.y-Math.max(b.y,Math.min(ball.y,b.y+b.h));
      if (dx*dx+dy*dy>radius*radius || dx*ball.vx+dy*ball.vy>=0) continue;
      clear(b,hits);
      if (Math.abs(dx)>Math.abs(dy)) ball.vx*=-1;
      else ball.vy*=-1;
      break;
    }
  }
}

export function stepHelpers(state:Helpers, board:Board, dt:number, pace:number):Brick[] {
  const hits:Brick[]=[];
  if (dt<=0) return hits;
  if (state.twinSeconds>0) {
    const seconds=Math.min(state.twinSeconds,dt);
    for (const ball of state.balls) {
      if (board.height!==state.height && ball.y>wallBottom) {
        const fixed=wallBottom+floorInset;
        ball.y=wallBottom+(ball.y-wallBottom)*(board.height-fixed)/(state.height-fixed);
      }
      fly(ball,board,seconds*pace,hits);
    }
    state.height=board.height;
    state.twinSeconds-=seconds;
    if (state.twinSeconds<1e-9) {
      state.twinSeconds=0;
      state.balls.length=0;
    }
  }
  for (let i=state.meteors.length-1;i>=0;i--) {
    const star=state.meteors[i];
    const before=Math.max(star.age,0);
    star.age+=dt*pace;
    if (star.age<=0) continue;
    if (before===0) launch(star,state,board);
    if (star.age>=flight) {
      if (star.target) clear(star.target,hits);
      state.meteors.splice(i,1);
    } else {
      star.x+=star.vx*(star.age-before);
      star.y+=star.vy*(star.age-before);
    }
  }
  return hits;
}

export function drawHelpers(c:CanvasRenderingContext2D, state:Helpers, t:number, reduce:boolean) {
  function draw(f:Flyer, color:string, star:boolean) {
    c.save();
    c.translate(f.x,f.y);
    c.rotate(Math.atan2(f.vy,f.vx));
    if (!reduce) {
      const length=star ? 55 : 28;
      const tail=c.createLinearGradient(-length,0,0,0);
      tail.addColorStop(0,color+"00");
      tail.addColorStop(.72,color);
      tail.addColorStop(1,"#fffac5");
      c.fillStyle=tail;
      c.beginPath();
      c.moveTo(-length,0);
      c.lineTo(0,6);
      c.lineTo(0,-6);
      c.fill();
    }
    c.lineJoin="round";
    c.lineWidth=2;
    c.strokeStyle="#261543";
    c.fillStyle=color;
    if (star) {
      if (!reduce) c.rotate(t*7);
      c.beginPath();
      for (let i=0;i<10;i++) {
        const r=i%2 ? 5 : 11;
        c.lineTo(Math.cos(i*Math.PI/5)*r,Math.sin(i*Math.PI/5)*r);
      }
      c.closePath();
      c.stroke();
      c.fill();
    } else {
      for (const side of [-1,1]) {
        const wing=side*(reduce ? 12 : 12+2*Math.sin(t*17));
        c.beginPath();
        c.moveTo(4,0);
        c.quadraticCurveTo(1,wing,-10,wing);
        c.lineTo(-7,wing*.56);
        c.lineTo(-10,wing*.6);
        c.lineTo(-4,0);
        c.stroke();
        c.fill();
      }
      c.beginPath();
      c.arc(0,0,radius+1,0,2*Math.PI);
      c.stroke();
      c.fill();
    }
    c.shadowBlur=9;
    c.shadowColor=color;
    c.fillStyle=star ? "#fff5a0" : "white";
    c.beginPath();
    c.arc(0,0,star ? 4.5 : 3.5,0,Math.PI*2);
    c.fill();
    c.restore();
  }
  state.balls.forEach((f,i)=>draw(f,i ? "#ca8aff" : "#46f6ff",false));
  for (const f of state.meteors) if (f.age>0) draw(f,"#ff9138",true);
}
