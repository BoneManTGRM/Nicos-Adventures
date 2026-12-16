import { aim, type Board, type Brick } from "./physics";

// Bright face, bevel and shaded edge of each jewel.
const jewels = {
  rose:   ["#ff93ce","#fc4795","#a51264"],
  amber:  ["#fff48b","#ffb121","#be471d"],
  coral:  ["#ffbd84","#ff6945","#bc284f"],
  cobalt: ["#8bccff","#3489fa","#3028b4"],
  ice:    ["#b6ffff","#28dffc","#0065bd"],
  lilac:  ["#edafff","#aa61f8","#6327b9"],
  mint:   ["#8cffdc","#16d4ac","#036989"],
  lime:   ["#dcff99","#79da54","#1d9167"],
  plum:   ["#bc92ff","#7642db","#341287"],
};
const { rose, amber, coral, cobalt, ice, lilac, mint, lime, plum } = jewels;
const worlds = [
  [rose,coral,ice,lilac,cobalt,mint],
  [ice,cobalt,mint,rose,lilac,ice],
  [lime,mint,amber,ice,lime,lilac],
  [coral,amber,rose,plum,coral,amber],
];

type Paint = string | CanvasGradient;
type Point = { x:number; y:number };
type Impact = Point & { age:number; color:string; points:number; radius:number };
type Shard = Point & { vx:number; vy:number; age:number; color:string };

function brush(c:CanvasRenderingContext2D) {
  function box(x:number, y:number, w:number, h:number, r:number, fill:Paint) {
    c.beginPath();
    c.roundRect(x,y,w,h,r);
    c.fillStyle=fill;
    c.fill();
  }
  function dot(x:number, y:number, r:number, fill:Paint) {
    c.beginPath();
    c.arc(x,y,r,0,Math.PI*2);
    c.fillStyle=fill;
    c.fill();
  }
  function gradient(y:number, h:number, colors:string[]) {
    const g=c.createLinearGradient(0,y,0,y+h);
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
    return g;
  }
  function shape(fill:Paint, ...points:number[]) {
    c.beginPath();
    for (let i=0;i<points.length;i+=2) c.lineTo(points[i],points[i+1]);
    c.closePath();
    c.fillStyle=fill;
    c.fill();
  }
  function sparkle(x:number,y:number,r:number,fill:Paint) {
    const a=r*.22;
    shape(fill,x,y-r,x+a,y-a,x+r*.85,y,x+a,y+a,x,y+r,x-a,y+a,x-r*.85,y,x-a,y-a);
  }
  return {box,dot,gradient,shape,sparkle};
}

// The bevels, facets and glows are static. Paint them once for each surviving
// layout so even low-power phones only composite one small texture per frame.
function brickLayer() {
  const layer=document.createElement("canvas");
  layer.width=840;
  layer.height=400;
  const c=layer.getContext("2d")!;
  c.scale(2,2);
  const { box,dot,gradient,shape,sparkle }=brush(c);
  function tile(b:Brick,world:number) {
    const [light,mid,dark]=b.crystal ? plum : b.burst ? cobalt : worlds[world][b.color];
    const w=b.w,h=b.h;
    c.save();
    c.translate(b.x,b.y);
    box(-1,-1,w+2,h+3,6,"#0a0e4099");
    box(0,0,w,h,5,dark);
    box(0,0,w,h-3,5,gradient(0,h-3,[light,mid,mid,dark]));
    // Chiseled corners, a reflective band and a pair of specular highlights.
    shape("#ffffff32",1,4,6,8,6,h-8,1,h-6);
    shape("#14084633",w-1,4,w-6,8,w-6,h-8,w-1,h-6);
    box(3,2,w-6,h-8,4,gradient(2,h-8,[light,mid]));
    shape("#ffffff26",w-16,2,w-8,2,w-21,h-6,w-29,h-6);
    box(2,1,w-4,8,4,"#ffffff28");
    box(5,.8,w-10,1,1,"#ffffffac");
    box(5,3,6,2.3,1.1,"#ffffffe8");
    dot(14,4,1,"#ffffffaa");
    box(6,h-4,w-12,1,1,"#ffffff47");
    c.translate(w/2,h/2);
    if (b.crystal) {
      c.shadowColor="#ffbf29";
      c.shadowBlur=12;
      shape("#fff9b4",0,-15,15,-2,0,15,-15,-2);
      c.shadowBlur=0;
      shape("#ff8904",0,-13,13,-2,0,13,-13,-2);
      shape("#ffcf22",-13,-2,0,-13,13,-2,0,3);
      shape("#fff585",-13,-2,0,-13,-5,-2);
      shape("#ffba19",-13,-2,-5,-2,0,13);
      shape("#ffed32",13,-2,5,-2,0,13);
      shape("#fffdf2",0,-9,6,-2,0,7,-6,-2);
      sparkle(-18,2,3,"#ffe882");
      sparkle(18,-3,3,"#ffe882");
    } else if (b.burst) {
      box(-w/2,-h/2,w,h,5,"#051f63a8");
      for (const side of [-1,1]) {
        c.save();
        c.scale(side,1);
        shape("#4dffff",11,-6,19,0,11,6,15,0);
        shape("#73bfff",17,-6,24,0,17,6,21,0);
        c.restore();
      }
      c.shadowColor="#00faff";
      c.shadowBlur=10;
      shape("#3cffff",0,-13,10,-13,4,-3,11,-3,-8,14,-4,3,-11,3);
      c.shadowBlur=0;
      shape("white",1,-11,7,-11,1,-1,6,-1,-4,9,-2,1,-7,1);
    }
    c.restore();
  }
  let cached:Board|undefined;
  let theme=-1, count=-1;
  return (board:Board,world:number)=>{
    const left=board.bricks.reduce((n,b)=>n+Number(b.alive),0);
    if (cached!==board || theme!==world || count!==left) {
      c.clearRect(0,0,420,200);
      for (const b of board.bricks) if (b.alive) tile(b,world);
      cached=board;
      theme=world;
      count=left;
    }
    return layer;
  };
}

export function painter(canvas:HTMLCanvasElement,reduce:MediaQueryList) {
  const c=canvas.getContext("2d")!;
  c.setTransform(2,0,0,2,0,0);
  const { box,dot,gradient,shape,sparkle }=brush(c);
  const bricks=brickLayer();
  const shards:Shard[]=[], impacts:Impact[]=[], trail:Point[]=[];
  let world=0;

  function paddle({x,y,w,h}:Board["paddle"],t:number) {
    const l=w/2,a=h/2;
    c.save();
    c.translate(x,y);
    box(-l,-a,w,h+3,8,"#0a124b");
    box(-l,-a,w,h,7,gradient(-a,h,["#ffffff","#53f5ff","#1483f8","#15329a"]));
    box(10-l,2-a,w-20,h-4,5,gradient(-a,h,["white","#e6f6ff","#7aa3ea"]));
    box(13-l,-a,w-26,2,1,"#f5ffff");
    for (const dir of [-1,1]) {
      c.save();
      c.scale(dir,1);
      // Twin micro-thrusters at the tips of the paddle.
      const nozzle=l-10;
      const jet=12+Math.sin(t*17)*2;
      shape(gradient(a,jet,["#8cffff","#12c5ff00"]),nozzle-6,a,nozzle+6,a,nozzle,a+jet);
      box(nozzle-6,a-1,12,3,1.5,"#002969");
      box(nozzle-5,a,10,2,1,"#91ffff");
      box(l-17,-a-1,17,h+2,6,gradient(-a,h,["#fff9ba","#ffc329","#ff7932","#cc326b"]));
      box(l-14,1-a,10,2,1,"#fff9b9");
      for (let n=0;n<2;n++) {
        const start=9+n*7;
        shape("#3659bf",start,-4,start+4,-4,start+7,0,start+4,4,start,4,start+3,0);
      }
      c.restore();
    }
    dot(0,0,7,"#16398b");
    sparkle(0,0,6,"#99ffff");
    c.restore();
  }

  function shield(t:number) {
    c.save();
    c.beginPath();
    c.moveTo(0,472);
    c.quadraticCurveTo(210,489,420,472);
    c.lineWidth=6;
    c.strokeStyle="#00ffc85c";
    c.stroke();
    c.lineWidth=2;
    c.strokeStyle="#8efffa";
    c.stroke();
    c.lineTo(420,500);
    c.lineTo(0,500);
    c.fillStyle=gradient(478,22,["#06ffd66e","#047fdc00"]);
    c.fill();
    for (let i=0;i<3;i++) {
      const x=(t*66+i*140+8)%420;
      const y=472+34*(x/420)*(1-x/420);
      sparkle(x,y,5,"white");
    }
    c.restore();
  }

  function catchBall(x:number,y:number) {
    if (!reduce.matches) impacts.push({x,y,age:0,points:0,radius:22,color:"#82ffff"});
  }
  function burst(b:Brick,points=0) {
    const x=b.x+b.w/2,y=b.y+b.h/2;
    const colors=b.crystal ? amber : b.burst ? ice : worlds[world][b.color];
    if (points || !reduce.matches) {
      impacts.push({x,y,age:0,points,radius:b.crystal || b.burst ? 44 : 26,color:colors[0]});
    }
    if (reduce.matches) return;
    const n=b.crystal || b.burst ? 20 : 8;
    for (let i=0;i<n && shards.length<96;i++) {
      const angle=(i+Math.random()*.6)*Math.PI*2/n;
      const speed=52+Math.random()*105;
      shards.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,
        age:0,color:i%3===0?"#fffcec":colors[i%2]});
    }
  }
  function effects(dt:number) {
    c.save();
    for (let i=shards.length-1;i>=0;i--) {
      const p=shards[i];
      p.age+=dt;
      if (p.age>=.5 || reduce.matches) { shards.splice(i,1); continue; }
      p.x+=p.vx*dt;
      p.vy+=225*dt;
      p.y+=p.vy*dt;
      c.globalAlpha=1-p.age*2;
      if (i%3) shape(p.color,p.x-3,p.y,p.x,p.y-5,p.x+3,p.y,p.x,p.y+5);
      else sparkle(p.x,p.y,7,p.color);
    }
    for (let i=impacts.length-1;i>=0;i--) {
      const hit=impacts[i];
      hit.age+=dt;
      const progress=hit.age/(hit.points ? .65 : .28);
      if (progress>=1) { impacts.splice(i,1); continue; }
      if (!reduce.matches && hit.age<.27) {
        c.globalAlpha=1-hit.age/.27;
        c.strokeStyle=hit.color;
        c.lineWidth=2.8;
        c.beginPath();
        c.arc(hit.x,hit.y,5+hit.radius*hit.age/.27,0,Math.PI*2);
        c.stroke();
      }
      if (hit.points>0) {
        c.globalAlpha=Math.min(1,(1-progress)*3);
        const y=Math.max(17,hit.y+4-(reduce.matches?0:progress*25));
        const label="+"+hit.points;
        c.font="900 17px Baloo, sans-serif";
        c.textAlign="center";
        c.lineJoin="round";
        c.lineWidth=4;
        c.strokeStyle="#161045";
        c.strokeText(label,hit.x,y);
        c.fillStyle="#fffdd8";
        c.fillText(label,hit.x,y);
      }
    }
    c.restore();
  }

  function comet(board:Board,t:number) {
    const {ball:b}=board;
    const fire=board.pierce>0;
    if (board.docked) {
      trail.length=0;
      const guide=aim(board);
      for (let i=1;i<7;i++) {
        const progress=i*12/board.speed;
        dot(b.x+guide.vx*progress,b.y+guide.vy*progress,2.8-i*.22,"#fff4b9d6");
      }
    } else if (!reduce.matches) {
      const prev=trail[0];
      if (!prev || Math.hypot(prev.x-b.x,prev.y-b.y)>2.5) trail.unshift({x:b.x,y:b.y});
      const size=fire?15:9;
      if (trail.length>size) trail.length=size;
      for (let i=trail.length-1;i>=0;i--) {
        const p=trail[i], f=1-i/size;
        if (fire) {
          dot(p.x,p.y,f*(11+Math.sin(t*35+i)*2),"#ff402595");
          dot(p.x,p.y,f*7,"#ffb222dd");
          if (i%4===3) sparkle(p.x+Math.cos(i)*9,p.y+Math.sin(i)*9,3,"#ffea89");
        } else dot(p.x,p.y,f*7,"#ffdc6266");
      }
    } else trail.length=0;
    c.save();
    if (fire) dot(b.x,b.y,12,"#ff4c2966");
    c.shadowColor=fire?"#ff3800":"#ffcf31";
    c.shadowBlur=fire?22:13;
    dot(b.x,b.y,b.r+1,fire?"#ff5400":"#ffa10d");
    c.shadowBlur=0;
    dot(b.x,b.y,b.r,gradient(b.y-b.r,b.r*2,["white","#fffa98",fire?"#ff7e0c":"#ffcb08"]));
    dot(b.x-2,b.y-2,3,"white");
    c.restore();
  }

  function draw(board:Board,now:number,elapsed:number,theme=0) {
    world=theme;
    const t=reduce.matches?0:now;
    c.clearRect(0,0,420,500);
    c.drawImage(bricks(board,world),0,0,420,200);
    for (const b of board.bricks) if (b.alive && b.crystal) {
      sparkle(b.x+b.w/2-8,b.y+5,4+2.5*Math.sin(t*4+b.x),"#fff");
    }
    if (board.shield) shield(t);
    effects(elapsed);
    paddle(board.paddle,t);
    comet(board,t);
  }
  function reset() { shards.length=impacts.length=trail.length=0; }
  return {draw,burst,catchBall,reset};
}
