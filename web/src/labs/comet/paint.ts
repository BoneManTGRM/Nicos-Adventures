import { aim, width, type Board, type Brick } from "./physics";
import { drawDrop } from "./powerArt";
import { drawHits } from "./comboHits";
import { drawHelpers } from "./helpers";
import type { Powers } from "./powers";

const wallHeight=200;

// Facet, enamel and shadow for the stamped alloy blocks.
const silver = ["#fffcdf","#adafae","#4c4b59"];
const amber = ["#fff5a6","#ffb01c","#a74514"];
const copper = ["#ffdd97","#ff7934","#a62b25"];
const ice = ["#c2fbff","#22b6f4","#0056a8"];
const mint = ["#c6ffea","#37cbbf","#006479"];
const lime = ["#f1ff9c","#96d749","#37621c"];
const jade = ["#cdffd4","#2dc381","#036152"];
const orchid = ["#fce7ff","#bc80ff","#63278e"];
const rose = ["#ffd8e7","#ff568a","#99153d"];
const worlds = [
  [silver,lime,copper,mint,ice,amber],
  [silver,mint,ice,orchid,rose,amber],
  [silver,amber,jade,lime,mint,orchid],
  [silver,amber,copper,rose,orchid,ice],
];
const coats = [rose,ice,amber,orchid];
const coat = (b:Brick,world:number)=>coats[(Math.floor(b.x*3/width)+world)%coats.length];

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
  function oval(x:number,y:number,rx:number,ry:number,fill:Paint) {
    c.beginPath();
    c.ellipse(x,y,rx,ry,0,0,Math.PI*2);
    c.fillStyle=fill;
    c.fill();
  }

  // Tiny winged moon sprites. Draw in a local frame so the occupant of each
  // pod keeps its own coat when it flies out.
  function sprite(x:number,y:number,scale:number,colors:string[],t:number,flying=false) {
    const [light,mid,dark]=colors;
    const outline="#280f40";
    const bob=Math.sin(4*t);
    c.save();
    c.translate(x,y);
    c.scale(scale,scale);
    const wing=flying?Math.sin(t*24)*.75:.12*bob;
    for (const side of [-1,1]) {
      c.save();
      c.scale(side,1);
      oval(6,10,5,2.8,outline);
      oval(6,9.7,4,2,light);
      c.translate(9,0);
      c.rotate(wing);
      shape(outline,0,-3,9,-7,8,2,5,6,2,5,0,9);
      shape(light,0,-1,7,-5,6,1,4,4,2,3,0,6);
      shape(mid,0,0,6,-3,1,3);
      c.restore();
    }
    c.translate(0,bob);
    const tip=bob*2;
    shape(outline,-2,-6,tip-1,-14,tip+1,-14,2,-6);
    dot(tip,-14,3.8,outline);
    dot(tip,-14,2.8,"#ffdb3e");
    dot(tip-1,-15,1.2,"white");
    oval(0,0,13.5,11.7,outline);
    oval(0,0,12.4,10.4,gradient(-10,21,[light,mid,mid,dark]));
    oval(0,2.5,10.8,7.2,light);
    oval(-4,-6.5,3.5,1.2,"#ffffffb0");
    for (const side of [-1,1]) {
      oval(8*side,4,2.6,1,"#ff7a79");
      if (Math.cos(t*2.4+1)>.992) {
        box(side*4-2,0,4,1.6,.8,outline);
      } else {
        oval(4.4*side,.5,3,3.9,outline);
        dot(4.4*side-.6,-1,1.3,"white");
        dot(4.4*side+.7,2,.8,"#85eaff");
      }
    }
    oval(0,5.5,2.5,1.9,outline);
    oval(0,6.3,1.5,.75,"#ff526f");
    c.restore();
  }
  return {box,dot,gradient,shape,sparkle,oval,sprite};
}

// Replay a single cached wall texture until a direct hit or a chain changes it.
function brickLayer() {
  const layer=document.createElement("canvas");
  layer.width=width*2;
  layer.height=wallHeight*2;
  const c=layer.getContext("2d")!;
  c.scale(2,2);
  const { box,dot,gradient,shape,sprite }=brush(c);

  function pod(b:Brick,world:number) {
    const w=b.w,h=b.h;
    c.save();
    c.translate(b.x+w/2,b.y+h/2);
    const l=w/2,a=h/2;
    box(-l-1,-a-1,w+2,h+2,3,"#24152d");
    box(-l,-a,w,h,2,gradient(-a,h,["#fff7d1","#9f9688","#595263","#b3b8c8"]));
    box(2-l,2-a,w-4,h-4,1,gradient(2-a,h-4,["#100d23","#37183b","#a32d5d"]));
    for (const x of [-13,-6,0,6,13]) box(x-.8,3-a,1.6,h-6,.8,"#9894b3");
    sprite(0,2,.85,coat(b,world),0);
    for (const side of [-1,1]) {
      const x=side*10;
      box(x-1.8,4-a,3.6,h-8,.7,"#28233a");
      box(x-1.2,4-a,2.4,h-8,.6,"#858296");
      box(x-1.2,4-a,1,h-8,.5,"#f7fffc");
      const y=side<0?-a:a-4;
      box(-l,y,w,4,1,gradient(y,4,["#fffeec","#c0bbc2","#494156"]));
      for (const end of [-1,1]) {
        const edge=end*(l-2.4);
        box(edge-2.5,y-1,5,6,.8,"#6b3e2a");
        box(edge-2,y-.5,4,5,.7,"#ffc546");
        dot(edge,y+2,1,"#4a394a");
      }
    }
    shape("#543439",-9,-a,9,-a,6,6-a,-6,6-a);
    shape("#ffc757",-7,1-a,7,1-a,5,5-a,-5,5-a);
    c.restore();
  }

  function tile(b:Brick,world:number) {
    if (b.crystal) { pod(b,world); return; }
    const [light,mid,dark]=b.burst ? ice : worlds[world][b.color];
    const w=b.w,h=b.h;
    c.save();
    c.translate(b.x,b.y);
    box(-1,-1,w+2,h+2,2,"#210e26");
    box(0,0,w,h,1.6,dark);
    shape(light,.5,1.5,1.5,0,w-1,0,w,1,w-3,3,3,3,1,h-2);
    shape("#ffffff40",w-1.5,1,w,1,w-1,h-1,w-4,h-3,w-3,3);
    box(2,2,w-4,h-4,1.2,gradient(2,h-4,[mid,mid,dark]));
    box(1.5,.6,w-3,.8,.4,"#ffffffbd");
    box(3,h-2,w-6,.8,.4,"#ffffff45");
    if (b.burst) {
      box(2,2,w-4,h-4,1.2,"#0a376c");
      c.translate(w/2,h/2);
      for (const side of [-1,1]) {
        c.save();
        c.scale(side,1);
        shape("#3bdbff",9,-4,14,0,9,4,11,0);
        shape("#76f8ff",13,-4,17,0,13,4,15,0);
        c.restore();
      }
      shape("#ffc730",0,-7,7,-7,2,-1,6,-1,-6,8,-2,1,-7,1);
      shape("#ffffb1",0,-6,5,-6,0,0,3,0,-4,5,0,0,-5,0);
    } else {
      // Raised ridge below a recessed wave, with a catchlight on the left.
      c.lineCap="round";
      c.lineWidth=1.4;
      for (const highlight of [false,true]) {
        const y=highlight?8.6:7.4;
        c.beginPath();
        c.moveTo(4,y);
        c.bezierCurveTo(9,y-8,14,y+7,19.5,y);
        c.bezierCurveTo(25,y-7,30,y+8,w-4,y);
        c.strokeStyle=highlight?light:dark;
        c.globalAlpha=highlight ? .75 : .48;
        c.stroke();
      }
      shape("#fff9d35c",3,2,12,2,7,h-2,3,h-2);
      dot(5,3,1,light);
    }
    c.restore();
  }
  let cached:Board|undefined;
  let theme=-1, count=-1, dimPods=false;
  return (board:Board,world:number)=>{
    const left=board.bricks.reduce((n,b)=>n+Number(b.alive),0);
    if (cached!==board || theme!==world || count!==left || dimPods!==(board.freePlay>0 || board.rescuePending)) {
      dimPods=board.freePlay>0 || board.rescuePending;
      c.clearRect(0,0,width,wallHeight);
      for (const b of board.bricks) if (b.alive) {
        c.globalAlpha=b.crystal && dimPods ? .32 : 1;
        tile(b,world);
      }
      c.globalAlpha=1;
      cached=board;
      theme=world;
      count=left;
    }
    return layer;
  };
}

export function painter(canvas:HTMLCanvasElement,reduce:MediaQueryList) {
  const c=canvas.getContext("2d")!;
  const { box,dot,gradient,shape,sparkle,oval,sprite }=brush(c);
  const bricks=brickLayer();
  const shards:Shard[]=[], impacts:Impact[]=[], trail:Point[]=[];
  const flights:(Point & { age:number; colors:string[] })[]=[];
  let world=0;

  function paddle({x,y,w,h}:Board["paddle"],t:number) {
    const l=w/2,a=h/2;
    c.save();
    c.translate(x,y);
    // Wing-mounted engines under a gold impact rail.
    const metal=gradient(a-2,16,["#49435f","#fffbd7","#a3b4d0","#525171"]);
    const gold=gradient(-a,h,["#fffbe2","#ffd455","#db7723","#ffa72c"]);
    for (const dir of [-1,1]) {
      c.save();
      c.scale(dir,1);
      const nozzle=21;
      const jet=12+Math.sin(t*17)*2;
      shape("#27213f",0,2,l-8,2,l-19,14,12,20,0,18);
      shape(metal,0,4,l-12,4,l-21,13,13,18,0,16);
      shape("#343654",12,10,l-22,9,l-25,12,14,15);
      shape(gradient(14,jet,["#bfffff","#22caff00"]),nozzle-6,14,nozzle+6,14,nozzle,14+jet);
      box(nozzle-6,10,12,7,2,"#101545");
      box(nozzle-5,10,10,4,1,metal);
      box(nozzle-4,15,8,2,1,"#97ffff");
      c.restore();
    }
    box(-l-1,-a-1,w+2,h+3,6,"#2a193a");
    box(-l,-a,w,h,5,gold);
    box(4-l,1-a,w-8,2,1,"#ffffb6");
    box(7-l,a-4,w-14,1,0,"#87432f");
    for (const dir of [-1,1]) {
      c.save();
      c.scale(dir,1);
      box(l-14,-a,2,h,0,"#685164");
      box(l-12,-a,1,h,0,"white");
      dot(l-6,0,4,"#7f4736");
      dot(l-6,0,3,"#fffce8");
      dot(l-6,0,2,"#61faff");
      for (let n=0;n<2;n++) {
        const start=14+n*6;
        shape("#be5225",start,-3,start+3,-3,start+6,1,start+3,1);
      }
      c.restore();
    }
    // Recessed cockpit and a glowing navigation star.
    oval(0,10,16,12,"#262449");
    oval(0,10,14,11,metal);
    oval(0,9,11,9,"#3d3969");
    oval(0,9,9.5,7.5,gradient(1,16,["#bafcff","#1485cb","#20257a"]));
    sparkle(0,9,6,"#fffde4");
    oval(-5,5,2.4,1,"white");
    c.restore();
  }

  function shield(t:number,height:number) {
    c.save();
    c.translate(0,height-20);
    c.beginPath();
    c.moveTo(0,-5);
    c.quadraticCurveTo(width/2,5,width,-5);
    c.lineWidth=6;
    c.strokeStyle="#00ffc85c";
    c.stroke();
    c.lineWidth=2;
    c.strokeStyle="#8efffa";
    c.stroke();
    c.lineTo(width,20);
    c.lineTo(0,20);
    c.fillStyle=gradient(0,20,["#06ffd66e","#047fdc00"]);
    c.fill();
    for (let i=0;i<3;i++) {
      const x=(t*66+i*width/3+8)%width;
      const y=-5+20*(x/width)*(1-x/width);
      sparkle(x,y,5,"white");
    }
    c.restore();
  }

  function catchBall(x:number,y:number) {
    if (!reduce.matches) impacts.push({x,y,age:0,points:0,radius:22,color:"#82ffff"});
  }
  function burst(b:Brick,points=0) {
    const x=b.x+b.w/2,y=b.y+b.h/2;
    const colors=b.crystal ? coat(b,world) : b.burst ? ice : worlds[world][b.color];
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
        dot(b.x+guide.vx*progress,b.y+guide.vy*progress,3.4-i*.24,"#dcffabd9");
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
        } else dot(p.x,p.y,f*7,"#86ff7d80");
      }
    } else trail.length=0;
    const glow=fire?"#ff4800":"#80ff1c";
    const light=fire?"#ffef7a":"#edff96";
    dot(b.x,b.y,b.r+4,fire?"#ff641b66":"#57f01866");
    c.save();
    c.shadowColor=glow;
    c.shadowBlur=20;
    dot(b.x,b.y,b.r+1,light);
    c.shadowBlur=0;
    dot(b.x,b.y,b.r,fire?"#7d1a15":"#13542a");
    dot(b.x,b.y,b.r-2,gradient(b.y-b.r,b.r*2,[light,glow,fire?"#ee2a08":"#08914c"]));
    dot(b.x,b.y,3.6,"white");
    sparkle(b.x+6*Math.sin(t*4),b.y-6*Math.cos(t*4),2,"white");
    c.restore();
  }

  function draw(board:Board,now:number,elapsed:number,theme:number,powers:Powers) {
    world=theme;
    const t=reduce.matches?0:now;
    c.setTransform(2,0,0,2,0,0);
    c.clearRect(0,0,width,board.height);
    c.drawImage(bricks(board,world),0,0,width,wallHeight);
    for (const b of board.bricks) if (!board.freePlay && !board.rescuePending && b.alive && b.crystal) {
      sparkle(b.x+b.w/2,b.y+3,4+2*Math.sin(t*4+b.x),"#fff");
    }
    const perch=board.bricks[0];
    if (perch.alive) {
      const x=perch.x+perch.w/2;
      oval(x,perch.y-1,14,2,"#08072588");
      sprite(x,perch.y-14,1.08,coats[world],t);
    }
    for (let i=flights.length-1;i>=0;i--) {
      const p=flights[i];
      p.age+=elapsed;
      if (reduce.matches || p.age>=.95) { flights.splice(i,1); continue; }
      const x=p.x+(p.x<width/2?1:-1)*(88*p.age+7*Math.sin(p.age*10));
      const y=p.y+10*Math.sin(8*p.age)-250*p.age*p.age;
      sprite(x,y,1+Math.min(p.age*2,.45),p.colors,t,true);
      sparkle(x-21,y+10,5,"#fff6c8");
      sparkle(x+21,y-9,7,"#ffd954");
    }
    if (board.shield || board.freePlay) shield(t,board.height);
    drawHits(c,powers.hits,elapsed,reduce.matches);
    drawHelpers(c,powers.helpers,t,reduce.matches);
    effects(elapsed);
    const {drop,timers}=powers;
    if (timers.magnet) {
      const {x,y,w}=board.paddle;
      for (const side of [-1,1]) for (let i=0;i<3;i++) {
        const pulse=(t*1.5+i/3)%1;
        sparkle(x+side*(w*.42+8*pulse),y-12-pulse*42,6-3*pulse,"#ffb9fc");
      }
    }
    if (drop) drawDrop(c,drop.id,drop.x,drop.y,t,reduce.matches);
    paddle(board.paddle,t);
    comet(board,t);
  }
  function rescue(b:Brick) {
    if (!reduce.matches) flights.push({x:b.x+b.w/2,y:b.y+b.h/2,age:0,colors:coat(b,world)});
  }
  function reset() { flights.length=0; shards.length=impacts.length=trail.length=0; }
  return {draw,burst,catchBall,rescue,reset};
}
