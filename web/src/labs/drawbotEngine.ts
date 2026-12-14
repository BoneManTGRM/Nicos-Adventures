export const labels = {
  step: ["Step", "Paso"], left: ["Left", "Izq."], right: ["Right", "Der."], arc: ["Curve", "Curva"],
  color: ["Color", "Color"], pen: ["Pen", "Lápiz"], jump: ["Jump", "Salto"], grow: ["Grow", "Crecer"],
} as const;
export type Block = keyof typeof labels;
export type Program = {
  blocks: Block[]; angle: number; repeat: number; copies: number; ink: number; width: number; night: boolean;
};
export const limit = 24;
export const inks = [
  ["#0779eb","#8b45dc","#ed3787","#fe6240","#ffa825","#00a88f"],
  ["#ff593f","#cc125c","#f631a0","#ff8709","#ffc400"],
  ["#007da7","#05b794","#1c51cf","#1fa4ec","#6646c8"],
  ["#33e2fb","#ef5dfd","#71f987","#ffd655","#ff7d7d"],
  ["#132442","#132442"],
];
export const angles = [10,15,18,20,24,30,36,40,45,60,72,90,108,120,135,144,150,160,165,180];
export const blank: Program = {blocks:[], repeat:1, angle:90, copies:1, width:8, ink:0, night:false};
function design(en:string, mx:string, angle:number, repeat:number, blocks:Block[], copies=1, ink=0, width=8) {
  return {name:[en,mx], program:{blocks, angle, repeat, copies, ink, width, night:ink===3}};
}
export const samples = [
  design("Flower","Flor",90,4,["arc","right","arc","color"],1,0,8),
  design("Star","Estrella",144,5,["step","right","color"]),
  design("Dashes","Rayas",60,6,["step","pen","step","pen","right","color"]),
  design("Swirl","Espiral",90,24,["step","right","grow","color"],1,3),
  design("Honeycomb","Panal",60,6,["step","right","step","left","step","right","color"],1,1),
  design("Shell","Caracol",90,16,["arc","grow","color"],1,2,12),
  design("Sun","Sol",150,12,["step","right","step","right","color"],2,1,6),
  design("Orbit","Órbita",165,24,["step","right","color"],1,3,4),
  design("Square","Cuadro",90,4,["step","right","color"],1,0,12),
  design("Waves","Olas",90,3,["arc","left","left","color","arc","color"],1,2),
  design("Wheel","Rueda",45,8,["step","right","right","right","right","step","left","left","left","color"],1,3),
  design("Bolt","Rayo",120,3,["step","right","step","left","color"],1,1,12),
  design("Ice","Hielo",120,3,["step","left","color"],2,2),
  design("Starfish","Estrella de mar",72,5,["step","right","right","step","left","color"],1,0,12),
  design("Laser","Láser",135,16,["step","right","grow","color"],2,3,5),
  design("Petals","Pétalos",60,6,["arc","right","right","arc","right","color"],1,0),
];

const rad = Math.PI / 180;
export type Pose = {x:number; y:number; heading:number; ink:number; down:boolean};
export type Stroke = {start:Pose; end:Pose; radius:number; draws:boolean};

// Use a circular arc tangent to the current heading. Time, distance and turn
// progress together so the pen stays exactly on the line in the animation.
export function partial(s:Stroke, fraction:number):Pose {
  if (fraction>=1) return s.end;
  const {start, end, radius} = s;
  const heading = start.heading + (end.heading-start.heading)*fraction;
  const x = start.x + (radius
    ? radius*(Math.sin(heading*rad)-Math.sin(start.heading*rad)) : fraction*(end.x-start.x));
  const y = start.y + (radius
    ? radius*(Math.cos(start.heading*rad)-Math.cos(heading*rad)) : fraction*(end.y-start.y));
  return {...start, heading, x, y};
}

export function trace(p:Program) {
  const route:Stroke[] = [];
  let pose:Pose={ x:0,y:0,heading:0,ink:0,down:true };
  let length = 1;
  for (let loop=0; loop<p.repeat; loop++) {
    for (const block of p.blocks) {
      const start = pose;
      const end = {...pose};
      const stroke: Stroke = {start, end, draws:false, radius:0};
      switch (block) {
        case "step":
        case "jump":
          end.x += length*Math.cos(start.heading*rad);
          end.y += length*Math.sin(start.heading*rad);
          stroke.draws = start.down && block==="step";
          break;
        case "arc":
          stroke.radius = length;
          stroke.draws = start.down;
          end.heading += p.angle;
          end.x += length*(Math.sin(end.heading*rad) - Math.sin(start.heading*rad));
          end.y += length*(Math.cos(start.heading*rad) - Math.cos(end.heading*rad));
          break;
        case "left": end.heading -= p.angle; break;
        case "right": end.heading += p.angle; break;
        case "pen": end.down = !start.down; break;
        case "color": end.ink++; break;
        case "grow": length += .25; break;
      }
      pose=end;
      route.push(stroke);
    }
  }
  const points:Pose[] = [{x:0,y:0,heading:0,down:true,ink:0}];
  for (const s of route) {
    if (s.radius) for (let i=1;i<12;i++) points.push(partial(s,i/12));
    points.push(s.end);
  }
  const xs=points.map(p=>p.x), ys=points.map(p=>p.y);
  const x0=Math.min(...xs), y0=Math.min(...ys);
  const w=Math.max(...xs)-x0, h=Math.max(...ys)-y0;
  const cx=x0+w/2, cy=y0+h/2;
  const r=Math.max(...points.map(pt=>Math.hypot(pt.x-cx,pt.y-cy)));
  const zoom=Math.min(250, p.copies>1 ? 143/r : Math.min(486/w,288/h));
  const project = (pt:Pose) => ({...pt,x:300+(pt.x-cx)*zoom,y:232+(pt.y-cy)*zoom});
  return route.map(s=>({...s,start:project(s.start),end:project(s.end),radius:s.radius*zoom}));
}

export const paper=(night:boolean)=>night?"#101535":"#fffdf8";
export const color=(p: Program, i:number) => inks[p.ink][i%inks[p.ink].length];

export function saveDrawing(route:Stroke[], p:Program) {
  const canvas = document.createElement("canvas");
  canvas.width=1800;
  canvas.height=1320;
  const ctx=canvas.getContext("2d");
  if (!ctx) return;
  ctx.scale(3,3);
  ctx.fillStyle=paper(p.night);
  ctx.fillRect(0,0,600,440);
  ctx.lineWidth=p.width;
  ctx.lineCap="round";
  ctx.translate(300,220);
  for(let n=0;n<p.copies;n++){
    ctx.save();
    ctx.rotate(2*Math.PI*n/p.copies);
    ctx.translate(-300,-232);
    for(const {start,end,radius,draws} of route) {
      if (!draws) continue;
      ctx.strokeStyle=color(p,start.ink);
      if (p.night) {ctx.shadowColor=ctx.strokeStyle;ctx.shadowBlur=14;}
      ctx.beginPath();
      if(radius) {
        const a=(start.heading-90)*rad;
        ctx.arc(start.x-radius*Math.cos(a),start.y-radius*Math.sin(a),radius,a,(end.heading-90)*rad);
      } else {
        ctx.moveTo(start.x,start.y);
        ctx.lineTo(end.x,end.y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }
  const link=document.createElement("a");
  link.href=canvas.toDataURL();
  link.download="nico-draw-bot.png";
  link.click();
}
