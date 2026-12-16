import { aim, type Board, type Brick } from "./physics";

const colors = [
  ["#ffccf5", "#ff699e", "#e12670", "#911b68"],
  ["#ffe3d5", "#ff9a51", "#fc5139", "#b72a57"],
  ["#c4ffff", "#44e9ff", "#209fee", "#284acd"],
  ["#efffdb", "#7bffae", "#12cba7", "#0b738a"],
  ["#fffad5", "#ffdf4f", "#ff9c22", "#ce5359"],
  ["#eff0ff", "#bc8bff", "#833cf7", "#5523b6"],
];
type Particle = {x:number; y:number; vx:number; vy:number; age:number; color:string};

export function painter(canvas: HTMLCanvasElement, reduce: MediaQueryList) {
  const c = canvas.getContext("2d")!;
  c.scale(2, 2);
  const fragments: Particle[] = [];
  const trail: {x:number; y:number}[] = [];

  function box(x:number, y:number, w:number, h:number, r:number, fill:string | CanvasGradient) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fillStyle = fill;
    c.fill();
  }
  function dot(x:number, y:number, r:number, fill:string | CanvasGradient) {
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fillStyle = fill;
    c.fill();
  }
  function gradient(y:number, h:number, palette:string[]) {
    const g = c.createLinearGradient(0, y, 0, y+h);
    palette.forEach((color, i) => g.addColorStop(i/(palette.length-1), color));
    return g;
  }
  function shape(fill:string, ...points:number[]) {
    c.beginPath();
    for (let i=0; i<points.length; i+=2) c.lineTo(points[i], points[i+1]);
    c.closePath();
    c.fillStyle = fill;
    c.fill();
  }
  function brick(b:Brick, t:number) {
    const [ice, light, mid, dark] = colors[b.crystal ? 5 : b.color];
    const {w,h} = b;
    c.save();
    c.translate(b.x,b.y);
    box(-1,0,w+2,h+3,6,"#050d3c");
    box(0,0,w,h,5,dark);
    box(0,0,w,h-3,5,gradient(0,h,[ice,light,mid,mid]));
    box(2,1,w-4,8,4,"#ffffff2b");
    box(5,1,w-10,1.5,1,ice);
    box(4,3,5,2.5,2,"#ffffffc9");
    shape("#ffffff22",w-15,3,w-8,3,w-20,h-4,w-27,h-4);
    if (b.crystal) {
      c.translate(w/2,h/2);
      c.shadowColor = "#ffcc26";
      c.shadowBlur = 9 + Math.sin(t*4)*4;
      shape("#fff7bb",0,-15,14,-2,0,14,-14,-2);
      c.shadowBlur = 0;
      shape("#ffcc31",0,-13,12,-2,0,12,-12,-2);
      shape("#ff8619",-12,-2,12,-2,0,12);
      shape("#fff69a",0,-13,0,-2,-12,-2);
      shape("#ffbd13",0,-2,0,12,-12,-2);
      shape("#fffef0",0,-8,6,-2,0,6,-6,-2);
    }
    c.restore();
  }
  function paddle({x,y,w,h}:Board["paddle"]) {
    c.save();
    c.translate(x, y);
    const l = w/2, a = h/2;
    c.shadowBlur = 11;
    c.shadowColor = "#2fdcff";
    box(-l,-a,w,h+3,9,"#193493");
    c.shadowBlur = 0;
    box(-l,-a,w,h,7,gradient(-a,h,["white","#5ffcff","#168fff","#3751cc"]));
    box(11-l,1-a,w-22,h-3,6,gradient(-a,h,["white","#fffef1","#adceff"]));
    for (const dir of [-1,1]) {
      c.save();
      c.scale(dir,1);
      box(l-14,-a-1,14,h+2,6,gradient(-a,h,["#fff7b8","#ffc729","#fb6740","#d43a63"]));
      for (let n=0; n<2; n++) {
        const x=7+n*7;
        shape("#436ad3",x,-4,x+4,-4,x+7,0,x+4,4,x,4,x+3,0);
      }
      c.restore();
    }
    c.restore();
  }
  function burst(b:Brick) {
    if (reduce.matches) return;
    for(let i=0;i<(b.crystal ? 26 : 12);i++) {
      const a = Math.random()*Math.PI*2;
      const speed = 45+Math.random()*108;
      fragments.push({ x:b.x+b.w/2, y:b.y+b.h/2, vx:Math.cos(a)*speed, vy:Math.sin(a)*speed,
        color:colors[b.crystal?4:b.color][i%3], age:0 });
    }
  }
  function draw(board:Board, now:number, elapsed:number) {
    const t=reduce.matches?0:now;
    c.clearRect(0,0,420,500);
    for (const b of board.bricks) if (b.alive) brick(b,t);
    for (let i=fragments.length-1;i>=0;i--) {
      const p=fragments[i];
      p.age += elapsed;
      if (p.age>=0.52) { fragments.splice(i,1); continue; }
      p.x+=p.vx*elapsed;
      p.vy+=250*elapsed;
      p.y+=p.vy*elapsed;
      c.save();
      c.globalAlpha = 1-p.age/0.52;
      c.translate(p.x,p.y);
      c.rotate(p.age*6);
      box(-3,-4,6,8,1,p.color);
      c.restore();
    }
    const {ball:b}=board;
    if (board.docked) {
      trail.length=0;
      const guide=aim(board);
      for (let i=1;i<7;i++) {
        const progress=i*12/board.speed;
        dot(b.x+guide.vx*progress,b.y+guide.vy*progress,2.8-i*0.22,"#fff4b9bf");
      }
    } else if (!reduce.matches && elapsed>0) {
      trail.unshift({x:b.x,y:b.y});
      if(trail.length>10) trail.pop();
      trail.forEach((p,i)=>dot(p.x,p.y,(10-i)*0.74,"#ffc13c5c"));
    }
    paddle(board.paddle);
    c.save();
    c.shadowColor="#ffbf27";
    c.shadowBlur=14;
    dot(b.x,b.y,b.r+1,"#ffa10d");
    dot(b.x,b.y-0.5,b.r,gradient(b.y-b.r,b.r*2,["white","#fff7b5","#ffcf21"]));
    c.restore();
  }
  function reset() { fragments.length=trail.length=0; }
  return { draw, burst, reset };
}
