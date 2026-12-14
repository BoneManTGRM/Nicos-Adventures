// Original, procedural light effects. The cached tiles never contain photo pixels.
export const powers = [
  ["portal","Portal","Portal"], ["bolt","Bolt","Rayo"], ["fire","Fire","Fuego"], ["stars","Stardust","Polvo estelar"],
  ["orb","Plasma","Plasma"], ["ice","Frost","Hielo"], ["wings","Wings","Alas"], ["lasers","Laser eyes","Ojos láser"],
  ["aura","Aura","Aura"], ["galaxy","Galaxy","Galaxia"], ["rainbow","Rainbow","Arcoíris"], ["eclipse","Eclipse","Eclipse"],
  ["comet","Comet","Cometa"], ["water","Water","Agua"], ["magic","Magic","Magia"], ["butterfly","Butterfly","Mariposa"],
] as const;
export type Power = typeof powers[number][0];
export type Effect = { power: Power; x: number; y: number; size: number; angle: number; color?: string };
type Paint = CanvasRenderingContext2D;
type Ink = string | CanvasGradient;
const tau = Math.PI * 2;
const white = "#ffffff";
const unit = (n: number) => Math.max(0,Math.min(1,n));

/** Limit to about 18 MiB of raw RGBA. Reusing the same size tier keeps
 * lightning, dust and smoke perfectly still during transformations. */
const tiles = new Map<string, HTMLCanvasElement>();
let area = 0;
export function paintEffect(c: Paint, effect: Effect) {
  const {width, height} = c.canvas;
  const widthPx = Math.min(width,height) * effect.size / 200;
  const dim = widthPx <= 120 ? 128 : widthPx <= 512 ? 512 : 1024;
  const key = [effect.power, dim, effect.color].join("/");
  let tile = tiles.get(key);
  if (!tile) {
    while (tiles.size && area + dim * dim > 4600000) {
      const [first, old] = tiles.entries().next().value!;
      area -= old.width * old.height;
      old.width = old.height = 0;
      tiles.delete(first);
    }
    tile = document.createElement("canvas");
    tile.width = tile.height = dim;
    const ctx = tile.getContext("2d")!;
    render(ctx,effect.power);
    if (effect.color) tint(ctx,effect.color);
    area += dim * dim;
  }
  tiles.delete(key);
  tiles.set(key,tile);
  c.save();
  c.translate(effect.x*width,effect.y*height);
  c.rotate(effect.angle*Math.PI/180);
  c.drawImage(tile,-widthPx/2,-widthPx/2,widthPx,widthPx);
  c.restore();
}

// Preserve white-hot cores and shadows. Recolor only the chromatic part.
export function tint(c: Paint, hex: string) {
  const rgb = [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);
  const image = c.getImageData(0,0,c.canvas.width,c.canvas.height);
  const p = image.data;
  for (let i=0;i<p.length;i+=4) {
    if (!p[i+3]) continue;
    const max = Math.max(p[i],p[i+1],p[i+2]), min = Math.min(p[i],p[i+1],p[i+2]);
    for (let j=0;j<3;j++) p[i+j] = min + (max-min)*rgb[j];
  }
  c.putImageData(image,0,0);
}

function render(c: Paint, power: Power) {
  let seed = 3889;
  const rand = () => (seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  const wiggle = (n:number) => (rand()*2-1)*n;
  const dim = c.canvas.width;
  c.translate(dim/2,dim/2);
  c.scale(dim/512,dim/512);
  c.lineCap="round";
  c.lineJoin="round";

  function path(d:string|Path2D, ink:Ink, w=0) {
    const p = typeof d === "string" ? new Path2D(d) : d;
    if (w) { c.lineWidth=w; c.strokeStyle=ink; c.stroke(p); }
    else { c.fillStyle=ink; c.fill(p); }
  }
  function disk(x:number,y:number,r:number,ink:Ink) {
    c.fillStyle=ink;
    c.beginPath();
    c.arc(x,y,r,0,tau);
    c.fill();
  }
  function stops(g:CanvasGradient,colors:string[]) {
    colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));
    return g;
  }
  function gradient(x:number,y:number,r:number,...colors:string[]) {
    return stops(c.createRadialGradient(x,y,0,x,y,r),colors);
  }
  function glow(x:number,y:number,r:number,col:string,strength=1) {
    const a = c.globalAlpha;
    c.globalAlpha*=strength;
    disk(x,y,r,gradient(x,y,r,col,col+"85",col+"32",col+"0a",col+"00"));
    c.globalAlpha=a;
  }
  function streak(x:number,y:number,r:number,col:string,scale=.055) {
    c.save(); c.translate(x,y); c.scale(1,scale); glow(0,0,r,col); c.restore();
  }
  function flare(x:number,y:number,r:number,col:string) {
    glow(x,y,r*1.7,col,.55);
    glow(x,y,r*.66,white,.96);
    streak(x,y,r*1.55,white,.075);
    c.save();c.translate(x,y);c.rotate(Math.PI/2);
    streak(0,0,r,white,.08);c.restore();
    disk(x,y,r*.095,white);
  }
  function neon(d:string|Path2D,color:string,w:number) {
    const p=typeof d==="string"?new Path2D(d):d;
    path(p,color+"19",w*8);
    path(p,color+"45",w*4);
    path(p,color+"ab",w*2);
    path(p,white,w*.8);
  }
  function sparks(n:number,r:number,col:string,inner=0) {
    for(let i=0;i<n;i++) {
      const a=rand()*tau, d=inner+(r-inner)*Math.sqrt(rand());
      const x=d*Math.cos(a), y=d*Math.sin(a);
      if(i%19===0) flare(x,y,5+rand()*10,col);
      else {
        const s=.35+rand()**3*2.35;
        if (s>1.35) glow(x,y,s*4,col,.9);
        disk(x,y,s,i%3?white:col);
      }
    }
  }
  // A natural branch has larger meanders beneath finer, jagged forks.
  function lightning(x0:number,y0:number,x1:number,y1:number,w:number,color:string,forks=0) {
    const p = new Path2D();
    p.moveTo(x0,y0);
    const n=40;
    const a=wiggle(1),b=wiggle(1);
    for(let i=1;i<=n;i++){
      const t=i/n;
      const u=(.103*a*Math.sin(3*Math.PI*t)+.04*b*Math.sin(8*Math.PI*t)+wiggle(.025))*Math.sin(t*Math.PI);
      const x=x0+(x1-x0)*t+(y1-y0)*u, y=y0+(y1-y0)*t-(x1-x0)*u;
      p.lineTo(x,y);
      if(forks && i%Math.floor(n/(forks+1))===0 && i<35) {
        const d=wiggle(.42);
        lightning(x,y,x+(x1-x0)*.19+(y1-y0)*d,y+(y1-y0)*.19-(x1-x0)*d,w*.34,color);
      }
    }
    neon(p,color,w);
  }
  function arc(r:number,a:number,span:number,col:string,w:number) {
    const p=new Path2D(); p.arc(0,0,r,a,a+span); path(p,col,w);
  }

  switch(power) {
    case "portal": {
      c.rotate(.21); c.scale(.84,1);
      glow(0,0,254,"#10faff");
      disk(0,0,176,gradient(0,0,176,"#030022","#150742","#6427ab","#281577","#212692","#23f5ff"));
      for(let i=0;i<115;i++) {
        const a=rand()*tau,r=rand()*133;
        const p=new Path2D();
        for(let j=0;j<=28;j++){
          const v=r+j*1.4;
          p.lineTo(v*Math.cos(a+j*.078),v*Math.sin(a+j*.078));
        }
        path(p,i%3?"#cd86ff24":"#36cfff33",rand()*4);
      }
      sparks(145,157,"#ca9bff");
      for(let i=0;i<95;i++)arc(177+wiggle(17),rand()*tau,rand()*.65+.1,i%2?"#00faffac":"#ccfeffb2",rand()*3.8);
      arc(176,0,tau,white,6);
      for(let i=0;i<100;i++) {
        c.rotate(rand()*tau);
        const r=178+wiggle(11);
        path("M"+r+" 0 l"+(rand()*27)+" "+(rand()*93),"#34ffffbb",1.2);
        if(i%10===0)flare(r,0,rand()*30+10,"#42fff5");
      }
      sparks(63,219,"#6cfbff",181);
      break;
    }
    case "bolt": {
      glow(0,2,232,"#4123ff",.64);
      for(const [x,y] of [[125,-200],[30,-81],[-48,10],[29,26],[-121,195]])glow(x,y,80,"#0976ff",.8);
      for(let i=0;i<8;i++) {
        lightning(34,-52,wiggle(186),wiggle(176),1.1,"#5c56ff",2);
      }
      lightning(126,-201,-49,9,6.5,"#006bff",4);
      lightning(-49,9,33,17,6.5,"#008bff");
      lightning(33,17,-119,196,6.5,"#007fff",4);
      lightning(124,-195,4,-46,2.3,"#00ffff");
      lightning(32,18,-104,188,1.8,"#00ffff");
      flare(-119,196,54,"#0cefff"); flare(126,-201,35,"#0cefff");
      sparks(36,190,"#66ceff");
      break;
    }
    case "fire": {
      flame(c,rand);
      glow(-4,76,154,"#ff970e",.44);
      glow(0,100,75,"#fffad8",.94);
      for(let i=0;i<128;i++) {
        const x=wiggle(146),y=wiggle(164)-36,r=rand()*2.8;
        if(Math.abs(x)<97 && y>8) continue;
        glow(x,y,r*5,"#ff5506");
        path(`M${x} ${y}l${wiggle(5)} ${-rand()*10}`,i%2?"#ffe37b":"#ff7f23",r);
      }
      break;
    }
    case "stars": {
      c.rotate(-.54);
      for(let i=0;i<280;i++){
        const x=wiggle(210), y=48*Math.sin(x*.016)+wiggle(50)*rand();
        const s=rand()**3*3.5+.5;
        if(i%3===0)glow(x,y,26,"#ffa40e",.4);
        disk(x,y,s,i%3?"#fffedb":"#ffdd4a");
      }
      for(const [x,y,s] of [[0,0,89],[-125,-98,44],[112,77,51],[52,-70,29],[-59,74,32],[153,-4,26]]) {
        glow(x,y,s*1.75,"#ff9933",.85);
        c.save();c.translate(x,y);c.rotate(.54);c.scale(s,s);
        path("M0 -1 Q.08 -.08 .8 0 Q.08 .08 0 1 Q-.08 .08 -.8 0 Q-.08 -.08 0 -1","#ffde71");
        c.restore();flare(x,y,s*.95,"#fff099");
      }
      sparks(75,211,"#ffbd47");
      break;
    }
    case "orb": {
      glow(0,0,254,"#da05ff",.88);
      disk(0,0,153,gradient(0,0,153,"#fffaff","#fa62ff","#a31bed","#391794","#1b0869","#cf3bff"));
      for(let i=0;i<19;i++) {
        c.rotate(tau/19);
        const col=i%3?"#f820ff":"#24ccff";
        lightning(0,0,150,0,rand()*2.4+1,col,2);
        glow(150,0,32,col);disk(150,0,3,white);
      }
      for(let i=0;i<13;i++)arc(160+rand()*18,rand()*tau,rand()*2,"#fc93ffba",1.7);
      arc(154,0,tau,"#fff0ff",3);
      flare(0,0,116,"#ff5bfa");glow(0,0,50,white);
      sparks(65,218,"#ff4ffc",164);
      break;
    }
    case "ice": {
      glow(0,0,225,"#0973e8",.82);
      for(let i=0;i<6;i++) {
        c.rotate(tau/6);
        const facets=stops(c.createLinearGradient(-35,0,31,0),["#128aff","#c4ffff","#4dcfff","#3069ed","#8bffff"]);
        const shard="M0 0 L-27 -118 L0 -218 L27 -118Z";
        path(shard,facets);path(shard,"#ccffff",2.5);
        path("M0 0 L-27 -118 L0 -103Z M0 -218 L27 -118 0 -103Z","#ffffffab");
        for(const sign of [-1,1]){
          c.save();c.scale(sign,1);
          for(const r of [91,144])neon(`M0 ${-r}l41 -44`,"#68ecff",4);
          c.restore();
        }
        flare(0,-209,27,"#86ffff");
      }
      glow(0,0,153,"#40dcff");flare(0,0,92,"#eaffff");
      sparks(169,222,"#1fdbff");
      break;
    }
    case "wings": {
      for(const sign of [-1,1]) {
        c.save();c.scale(sign,1);
        for(let j=0;j<3;j++) {
          for(let i=10;i>=0;i--){
            c.save();c.translate(62-j*8,22-j*3);c.rotate(-.77+i*.135+j*.09);
            const len=(216-9*i)*(1-.21*j);
            const g=stops(c.createLinearGradient(0,0,len,0),["#3148bfcc","#34ccffdf","#c9faff","#fffbff"]);
            const d=`M0 0 Q${len*.38} -49 ${len} -30 Q${len*.61} 15 0 0`;
            path(d,g);path(d,"#ffffffc9",1.5);
            path(`M0 0 Q${len*.48} -17 ${len} -30`,white,1.4);
            c.restore();
          }
        }
        neon("M45 55 Q54 -23 109 -37 T220 -143","#2afafa",3);
        glow(73,8,85,"#29d2ff");flare(90,-33,40,"#dafaff");
        c.restore();
      }
      break;
    }
    case "lasers": {
      for(const x of [-98,98]) {
        const y=-34,col="#ff0145";
        glow(x,y,118,col,.9);
        streak(x,y,158,col,.15);streak(x,y,152,white,.035);
        glow(x,y,51,"#ff4a15");flare(x,y,50,col);
        c.save();c.translate(x,y);c.scale(1,.42);disk(0,0,27,white);c.restore();
        for(let i=0;i<28;i++){
          const a=rand()*tau,r=36+rand()*38;
          disk(x+r*Math.cos(a),y+r*Math.sin(a)*.55,rand()*2,"#ffbaa5");
        }
        for(let j=1;j<5;j++)glow(x*.84,y+22*j,12-j*1.5,col,.36);
      }
      break;
    }
    case "aura": {
      c.scale(.79,1);
      for(let i=0;i<34;i++) {
        c.rotate(tau/34);
        const r=169+wiggle(12);
        glow(180,0,70,"#0661ff",.36);
        lightning(r,0,r-12,56,rand()*2+1,"#02c5ff",1);
        if(i%2===0)lightning(r-9,0,222,wiggle(65),1.3,"#008bff");
        if(i%4===0)flare(r,0,rand()*23+11,"#3aefff");
      }
      sparks(85,232,"#00eeff",170);
      break;
    }
    case "galaxy": {
      c.rotate(-.46);c.scale(1,.68);
      glow(0,0,238,"#451ee4",.85);
      for(let i=0;i<760;i++) {
        const r=rand()*201,a=r*.026 + wiggle(.34) + Math.PI*(i%2);
        const x=r*Math.cos(a)+wiggle(10),y=r*Math.sin(a)+wiggle(17);
        const col=i%4===0?"#fd3977":i%3?"#8451ff":"#06daff";
        if(i%3===0)glow(x,y,20+rand()*31,col,.35);
        disk(x,y,rand()**4*2.2+.46,i%3?white:col);
      }
      sparks(170,232,"#63b9ff");
      glow(0,0,118,"#ff6096");flare(0,0,86,"#ffb049");
      break;
    }
    case "rainbow": {
      c.translate(0,119);
      const colors=["#ff3359","#ff9822","#ffea25","#46ee86","#00ceff","#7161ff","#e555ff"];
      colors.forEach((col,i)=>{
        const r=214-i*14;
        arc(r,Math.PI,Math.PI,col+"36",42);arc(r,Math.PI,Math.PI,col+"eb",15);
      });
      for(let i=0;i<98;i++) {
        const a=rand()*Math.PI,r=178+wiggle(51);
        flare(Math.cos(a)*r,-Math.sin(a)*r,rand()*15,"#fff54b");
      }
      for(const sign of [-1,1]){
        for(let i=0;i<18;i++)glow(sign*167+wiggle(44),wiggle(23),rand()*39+30,white,.73);
      }
      break;
    }
    case "eclipse": {
      c.rotate(-.24);
      glow(0,0,244,"#ff4f00");
      for(let i=0;i<190;i++) {
        c.rotate(tau/190);
        glow(134,0,35+rand()*51,i%2?"#ff5000":"#ffcc00",.32);
        path(`M116 0 Q${155+rand()*41} 16 ${130+rand()*90} 40`,"#ffab294d",.5+rand()*2);
      }
      disk(0,0,130,gradient(0,0,130,"#030619","#0b0a22","#190f2b","#4b1d38"));
      neon("M130 0 A130 130 0 1 1 -130 0 A130 130 0 1 1 130 0","#ff7100",5);
      flare(-99,-83,92,"#ffba44");sparks(70,223,"#ff9532",142);
      break;
    }
    case "comet": {
      c.rotate(-.72);
      for(let i=0;i<80;i++){
        const y=wiggle(23), len=rand()*360+34;
        const tail=stops(c.createLinearGradient(-136,0,-130+len,0),["#ffffff","#ffbf45","#ff3d1577","#ff290000"]);
        path(`M-139 ${y}q${len*.5} ${wiggle(34)} ${len} ${wiggle(57)}`,tail,rand()*4+.6);
      }
      for(let i=24;i>=0;i--)glow(-139+i*12,0,83,i%2?"#ff4600":"#ffd827",1-i/25);
      disk(-138,0,36,gradient(-138,0,36,white,"#fff3bb","#ff9501"));
      flare(-138,0,87,"#ffb340"); glow(-138,0,72,white);
      sparks(63,190,"#ffa125");
      break;
    }
    case "water": {
      for(let i=0;i<56;i++){
        const r=123+wiggle(48);
        c.rotate(tau/56);
        arc(r,0,rand()*1.7+.3,"#0082d757",rand()*27+2);
        arc(r-6,.13,rand()*1.2,"#a0ffffa8",rand()*6+1);
        arc(r+4,.3,rand()*.95,"#ffffffce",rand()*2.7+.7);
      }
      for(let i=0;i<126;i++){
        const a=tau*rand(),r=72+rand()*155,x=r*Math.cos(a),y=r*Math.sin(a),s=1.5+rand()**4*17;
        disk(x,y,s,gradient(x,y,s,"#70faff2e","#21ddff6f","#0d89e9bb","#f3ffff"));
        disk(x-s*.23,y-s*.45,s*.24,white);
        if(i%15===0)flare(x,y,s*2,"#1ecbff");
      }
      break;
    }
    case "magic": {
      for(let i=0;i<12;i++){
        c.rotate(tau/12);
        const col=i%2?"#ff9d00":"#ffe112";
        glow(171,0,60,col,.5);
        neon("M148 0 Q85 0 66 -66 Q0 -85 0 -148",col,1.4);
        neon("M190 -9 L205 0 L190 9 L175 0Z",col,2.4);
        for(let j=0;j<10;j++){
          c.rotate(tau/120);
          path("M155 0 L163 0",col,2.1);
        }
        c.rotate(-tau/12);
      }
      for(const r of [170,150,81]) {arc(r,0,tau,"#f9840550",13);arc(r,0,tau,"#fff5a9",3.5);}
      for(let i=0;i<6;i++){c.rotate(tau/6);flare(170,0,27,"#ffe004");}
      sparks(86,230,"#ff9206",181);
      break;
    }
    case "butterfly": {
      for(const sign of [-1,1]){
        c.save();c.scale(sign,1);
        const d="M0 0 C33 -95 231 -207 221 -115 Q200 9 97 14 C157 23 177 183 82 153 Q14 137 0 0";
        const g=gradient(0,0,253,"#ffc689","#ee5bde","#5a3dea","#19ffff","#3353c2");
        path(d,g);path(d,"#fdd9ff",3.3);
        for(let i=0;i<7;i++){
          const x=79+i*21,y=-49-i*16;
          path(`M6 5 Q66 -11 ${x} ${y}`,"#faeaff8b",1.7);
          disk(x,y,5+3*Math.sin(i),white);
          path(`M4 6 Q34 54 ${i*14+22} 102`,"#f9c3ff8b",2);
        }
        path("M0 -21 Q16 -89 44 -96",white,2);
        glow(57,0,107,"#fc42ff",.6);flare(185,-126,38,"#00eaff");flare(105,119,19,"#e6befe");
        c.restore();
      }
      neon("M0 -31 L0 67","#fa53e2",11);
      sparks(72,212,"#fa2fff");
    }
  }
}

// Turbulent hot gas. A cooler, coarse outer field is bent by smaller eddies,
// and a temperature ramp maps the brightest filaments to the hottest core.
function flame(c: Paint, rand: () => number) {
  const side=Math.min(c.canvas.width,512);
  const layer=document.createElement("canvas");
  layer.width=layer.height=side;
  const field=layer.getContext("2d")!;
  const image=field.createImageData(side,side), p=image.data;
  const noiseMap=Float32Array.from({length:128*128},rand);
  function noise(x:number,y:number) {
    const i=Math.floor(x), j=Math.floor(y);
    const a=x-i,b=y-j;
    const u=a*a*(3-2*a),v=b*b*(3-2*b);
    const x0=i&127,x1=(i+1)&127,y0=(j&127)*128,y1=((j+1)&127)*128;
    return (noiseMap[y0+x0]*(1-u)+noiseMap[y0+x1]*u)*(1-v)
      +(noiseMap[y1+x0]*(1-u)+noiseMap[y1+x1]*u)*v;
  }
  for(let j=0;j<side;j++){
    const y=j/side;
    const bottom=unit(1-(Math.max(0,y-.645)*4)**4);
    for(let i=0;i<side;i++){
      const x=i/side-.5;
      const sway=(noise(x*5+1,y*6)-.5)*.23 + (noise(x*12,y*13)-.5)*.067;
      const u=x+sway, v=y+.21*(noise(x*5+8,y*4)-.5);
      const eddy=noise(u*8,v*3)*.54 + noise(u*21,v*6)*.24 + noise(u*49,v*19)*.12 + noise(u*88,v*35)*.07+rand()*.03;
      const radius=Math.hypot(x*1.6,Math.max(0,y-.622)*2.15);
      const base=unit(1-(radius/.54)**3);
      const t=unit((eddy-.61+1.18*y-1.58*Math.abs(u)-1.75*Math.max(0,y-.65))*1.82)*base;
      const heat=unit(t*bottom);
      const at=4*(j*side+i);
      p[at]=255*unit(heat*5);
      p[at+1]=255*unit((heat-.22)*1.58);
      p[at+2]=235*unit((heat-.66)*3.3);
      p[at+3]=255*unit(heat*3.9)*unit((.465-Math.abs(x))*9)*unit((y-.05)*12);
    }
  }
  field.putImageData(image,0,0);
  c.drawImage(layer,-256,-256,512,512);
  layer.width=layer.height=0;
}
