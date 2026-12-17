// Share the same enamel badge paths between the menu and the falling pickups.
type Layer = [path:string, fill:string, stroke?:string, width?:number];
type Badge = [rim:string, face:string, ...glyph:Layer[]];
const ink="#200e42", white="#fffdea", gold="#ffe354";
const mark=(path:string,fill=white):Layer=>[path,fill,ink,1.5];
const line=(path:string,color=white,w=2):Layer=>[path,"none",color,w];
const orb=(x:number,y:number,r:number)=>`M${x-r} ${y}a${r} ${r} 0 1 0 ${r*2} 0a${r} ${r} 0 1 0 ${-r*2} 0Z`;
const star="M0-5 1.3-1.3 4.5 0 1.3 1.3 0 5-1.3 1.3-4.5 0-1.3-1.3Z";

const badges = {
  shield:["#63edff","#185bcb",
    mark("M16 5 25 9V14Q25 22 16 27Q7 22 7 14V9Z"),
    ["M16 8 22.5 11V14Q22.5 20 16 24Q9.5 20 9.5 14V11Z","#1686cb"],
    line("M12 15 15 18 20 12",white,2.4)],
  fire:["#ff9755","#df3121",
    mark("M16 26C5 25 5 16 10 11L11 15Q16 10 14 5Q20 7 21 14L23 10C29 20 22 26 16 26Z",gold),
    ["M16 24Q10 23 14 18L15 20L18 14Q23 23 16 24Z",white]],
  wide:["#6dffac","#07865d",
    mark("M5 13 11 7V11H21V7L27 13L21 19V15H11V19Z"),
    mark("M7 20H25L23 24H9Z",gold),line("M10 21H22",white,1.2)],
  double:["#ffef67","#de7600",
    mark("M6 13 8 11 11 14 14 11 16 13 13 16 16 19 14 21 11 18 8 21 6 19 9 16Z"),
    mark("M17 13C17 6 26 7 26 13C26 16 22 18 21 20H26V23H17V20C18 17 23 15 23 13Q22 10 20 13Z")],
  slow:["#aeffff","#137dcc",
    line("M16 6V26M7 11 25 21M7 21 25 11M13 8 16 11 19 8M13 24 16 21 19 24M8 15 12 14 11 10M21 22 20 18 24 17M8 17 12 18 11 22M21 10 20 14 24 15",white,2.2),
    [orb(16,16,2.4),"#73edff",white,1.4]],
  giant:["#d797ff","#7624c8",
    mark(orb(16,16,9.6),"#df87ff"),
    ["M9 17A7.4 7.4 0 0 1 23 13Q15 11 9 17",white],
    ["M11 20Q17 22 23 16Q21 27 11 20","#9434d0"],
    ["M22 4 23.4 8 27 9 23.4 10.5 22 14 20.5 10.5 17 9 20.5 8Z",gold]],
  magnet:["#ff83ce","#a12486",
    mark("M6 8H13V17A3 3 0 0 0 19 17V8H26V17A10 10 0 0 1 6 17Z","#ff4b55"),
    mark("M6 8H13V14H6ZM19 8H26V14H19Z"),
    line("M9 17Q9 22 14 23","#ffbfda",1.6)],
  nova:["#ffca47","#ee5218",
    mark("M16 4 19 11 25 7 22 14 28 17 21 19 23 26 16 22 9 26 11 19 4 17 10 14 7 7 13 11Z",gold),
    ["M16 10 18 15 23 16 18 18 16 23 14 18 9 16 14 15Z",white]],
  row:["#62ffe5","#00878a",
    mark("M5 12H12V20H5ZM12 12H20V20H12ZM20 12H27V20H20Z",gold),
    line("M7 14H10M14 14H18M22 14H25",white,1.4),line("M10 9H21M11 23H22")],
  cross:["#ffa0ff","#9126b7",
    mark("M12 6H20V12H26V20H20V26H12V20H6V12H12Z"),
    mark("M12 12H20V20H12Z",gold)],
  chain:["#fff056","#c37600",
    mark(orb(9,10,3.3)+orb(23,22,3.3),"#67edff"),
    mark("M16 5H24L18 14H24L9 27L13 18H8Z")],
  twins:["#87baff","#4342cb",
    mark(orb(12,12,6),"#62ffff"),mark(orb(20,20,6),"#ff9dea"),
    line("M9 12Q9 9 12 9M17 20Q17 17 20 17",white,2.2)],
  meteor:["#ffa369","#b22e49",
    line("M8 15 17 6M18 25 26 17",gold),
    mark("M8 19 19 8 18 12 26 6 21 17 24 16 16 25A5.4 5.4 0 0 1 8 19Z",gold),
    [orb(12.7,20.5,3.6),white]],
  time:["#acff6c","#269553",
    mark(orb(15,17,9)),line("M15 11V17L11 19",ink,2.4),
    line("M22 6V14M18 10H26",ink,5),line("M22 6V14M18 10H26",gold,2.8)],
  heart:["#ff859a","#c31d53",
    mark("M16 26C-4 13 10 3 16 11C22 3 36 13 16 26Z","#ff5867"),
    line("M12 16H20M16 12V20",white,2.7)],
} satisfies Record<string,Badge>;
export type Power=keyof typeof badges;
export const powerColor=(id:Power)=>badges[id][0];

function layers(id:Power):Layer[] {
  const [rim,face,...glyph]:Badge=badges[id];
  return [
    ["M9 1H23L31 9V23L23 31H9L1 23V9Z",rim,ink,1.8],
    ["M2 17 8 22 24 22 30 17V22L22 30H10L2 22Z","#18052f77"],
    ["M10 4H22L28 10V22L22 28H10L4 22V10Z",face,"#15082885",1.2],
    ["M5 10 10 5H22L27 10V14Q14 11 5 21Z","#ffffff30"],
    line("M3 11V9L10 2.5H20",white,1.8),line("M25 28 29 24",rim,1.6),
    ...glyph,
  ];
}

export function powerIcon(id:Power) {
  return '<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><g stroke="none">'+
    layers(id).map(([d,fill,stroke,w])=>`<path d="${d}" fill="${fill}"`+
      (stroke?` stroke="${stroke}" stroke-width="${w}"`:"")+'/>').join("")+'</g></svg>';
}

// Rasterize once per power, even when several identical drops are in flight.
const sprites=new Map<Power,HTMLCanvasElement>();
function sprite(id:Power) {
  const cached=sprites.get(id);
  if (cached) return cached;
  const canvas=document.createElement("canvas");
  canvas.width=canvas.height=96;
  const c=canvas.getContext("2d")!;
  c.scale(3,3);
  c.lineCap=c.lineJoin="round";
  for (const [d,fill,stroke,w] of layers(id)) {
    const path=new Path2D(d);
    if (fill!=="none") { c.fillStyle=fill; c.fill(path); }
    if (stroke) { c.strokeStyle=stroke; c.lineWidth=w!; c.stroke(path); }
  }
  sprites.set(id,canvas);
  return canvas;
}

let sparkle:Path2D|undefined;
export function drawDrop(c:CanvasRenderingContext2D,id:Power,x:number,y:number,t:number,reduce:boolean) {
  c.save();
  c.translate(x,y);
  if (!reduce) {
    c.rotate(.09*Math.sin(4*t));
    const tail=c.createLinearGradient(0,-37,0,-9);
    tail.addColorStop(0,powerColor(id)+"00");
    tail.addColorStop(1,powerColor(id)+"cc");
    c.fillStyle=tail;
    c.beginPath();
    c.moveTo(-12,-9);
    c.lineTo(-8,-30);
    c.lineTo(-5,-18);
    c.lineTo(0,-38);
    c.lineTo(5,-21);
    c.lineTo(9,-31);
    c.lineTo(12,-9);
    c.fill();
  }
  c.drawImage(sprite(id),-17,-17,34,34);
  if (!reduce) {
    c.translate(12,-12);
    const scale=1+.35*Math.cos(t*6);
    c.scale(scale,scale);
    c.fillStyle=white;
    c.fill(sparkle??=new Path2D(star));
  }
  c.restore();
}
