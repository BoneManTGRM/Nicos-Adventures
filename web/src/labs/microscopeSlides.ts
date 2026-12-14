// Schematic views and normalized slide positions, not calibrated photomicrographs.
export const slides=[
  {
    id:"cells",title:["Cells","Células"],name:["Inside a green leaf","Interior de una hoja verde"],
    parts:[
      {x:377,y:480,name:["Cell wall","Pared celular"],note:["The stiff outer wall gives this plant cell its shape.","La pared exterior rígida da forma a esta célula vegetal."]},
      {x:509,y:468,name:["Nucleus","Núcleo"],note:["The nucleus holds instructions that help the cell work.","El núcleo guarda instrucciones que ayudan a la célula a funcionar."]},
      {x:405,y:499,name:["Chloroplast","Cloroplasto"],note:["These little green parts use light to help the plant make sugar.","Estas partes verdes usan la luz para ayudar a la planta a producir azúcar."]}
    ],
    prompt:["Which part looks like the border between two cells?","¿Qué parte se ve como el borde entre dos células?"],
    answer:["The cell wall. Find a corner where three cells meet.","La pared celular. Busca una esquina donde se junten tres células."]
  },
  {
    id:"leaf",title:["Leaf","Hoja"],name:["Under a leaf","El envés de la hoja"],
    parts:[
      {x:480,y:480,name:["Vein","Nervadura"],note:["The vein contains tiny tubes that carry water and sugars through the leaf.","La nervadura contiene tubos diminutos que transportan agua y azúcares por la hoja."]},
      {x:655,y:655,name:["Pore","Poro"],note:["This tiny opening lets gases move in and out of the leaf. It is part of a stoma.","Esta aberturita deja entrar y salir gases de la hoja. Es parte de un estoma."]},
      {x:689,y:649,name:["Guard cells","Células oclusivas"],note:["Two curved cells control the size of the opening.","Dos células curvas controlan el tamaño de la abertura."]}
    ],
    prompt:["Find a pore. Which shapes sit on its two sides?","Busca un poro. ¿Qué formas hay a los lados?"],
    answer:["Two curved guard cells look like a pair of beans.","Dos células oclusivas curvas parecen un par de frijoles."]
  },
  {
    id:"wing",title:["Wing","Ala"],name:["Butterfly wing","Ala de mariposa"],
    parts:[
      {x:480,y:480,name:["Scale","Escama"],note:["Tiny scales overlap like roof tiles. Thousands cover a butterfly’s wing.","Las escamas se enciman como tejas. Miles de ellas cubren el ala de la mariposa."]},
      {x:495,y:496,name:["Ridges","Crestas"],note:["Thin lines run along each scale. Tiny structures can affect how light reflects.","Cada escama tiene líneas delgadas. Estas estructuras diminutas pueden cambiar el reflejo de la luz."]},
      {x:594,y:438,name:["Vein","Vena"],note:["This sturdy line helps support the thin wing.","Esta línea resistente ayuda a sostener el ala delgada."]}
    ],
    prompt:["Do the scales meet edge to edge, or does one cover part of another?","¿Las escamas se tocan por el borde o se cubren unas a otras?"],
    answer:["They overlap in rows. Look along the curved tips.","Se enciman en filas. Observa las puntas curvas."]
  },
  {
    id:"cloth",title:["Cloth","Tela"],name:["Woven fabric","Tela tejida"],
    parts:[
      {x:480,y:480,name:["Warp","Urdimbre"],note:["The blue threads run from top to bottom in this cloth.","En esta tela los hilos azules van de arriba abajo."]},
      {x:586,y:480,name:["Weft","Trama"],note:["The golden threads run across the blue ones.","Los hilos dorados cruzan los azules de lado a lado."]},
      {x:485,y:501,name:["Fiber","Fibra"],note:["Each thick thread is made of many thin fibers twisted together.","Cada hilo grueso contiene muchas fibras delgadas torcidas entre sí."]}
    ],
    prompt:["Follow a blue thread. Why does it seem to disappear?","Sigue un hilo azul. ¿Por qué parece desaparecer?"],
    answer:["It goes over one gold thread and under the next.","Pasa sobre un hilo dorado y debajo del siguiente."]
  }
] as const;

export type View={x:number;y:number;zoom:number};
export function boundView({x,y,zoom}:View):View{
  const z=Math.min(6,Math.max(1,zoom));
  const half=480/z;
  return {x:Math.min(960-half,Math.max(half,x)),y:Math.min(960-half,Math.max(half,y)),zoom:z};
}

type Ctx=CanvasRenderingContext2D;
function seedGenerator(){
  let seed=104729;
  return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
}
type Rand=ReturnType<typeof seedGenerator>;
function oval(c:Ctx,x:number,y:number,w:number,h:number,paint:string|CanvasGradient,a=0){
  c.beginPath(); c.ellipse(x,y,w,h,a,0,Math.PI*2); c.fillStyle=paint;c.fill();
}
function gradient(c:Ctx,x:number,y:number,r:number,light:string,mid:string,dark:string){
  const g=c.createRadialGradient(x-r*.18,y-r*.18,.08*r,x,y,r);
  g.addColorStop(0,light);g.addColorStop(.68,mid);g.addColorStop(1,dark);return g;
}
function line(c:Ctx,paint:string|CanvasGradient,size:number){
  c.strokeStyle=paint;c.lineWidth=size;c.stroke();
}
function cells(c:Ctx,rand:Rand){
  c.fillStyle="#0e4652";c.fillRect(0,0,960,960);
  for(let j=-5;j<=5;j++)for(let i=-3;i<=3;i++){
    const x=480+i*206+(j%2)*103,y=480+j*103;
    if(x < -103||x>1063)continue;
    c.save();c.translate(x,y);
    const verts=[[0,-68.667],[103,-34.333],[103,34.333],[0,68.667],[-103,34.333],[-103,-34.333]];
    c.beginPath();c.moveTo(-51.5,-51.5);
    verts.forEach(([vx,vy],n)=>{
      const [u,v]=verts[(n+1)%6];c.quadraticCurveTo(vx,vy,(vx+u)/2,(vy+v)/2);
    });
    c.closePath();c.save();c.scale(.982,.955);
    c.fillStyle=gradient(c,-5,0,90,"#c0e98a",rand()>.5?"#56d092":"#22ccaf","#166569");
    c.fill();line(c,"#0a534b",9);line(c,"#a3fb87",5);line(c,"#f4ffa6",1.6);
    c.restore();
    c.save();c.clip();
    oval(c,-22,-6,53,28,gradient(c,-22,-6,46,"#caefb1","#84dfac","#5dceaa"),.02);
    for(let n=0;n<148;n++)oval(c,rand()*196-98,rand()*120-60,rand()*1.7+.2,rand()*1.1+.2,rand()>.5?"#faffd344":"#22515232");
    for(let n=0;n<22;n++){
      const turn=n*2*Math.PI/22;
      const px=n===10&&i===0&&j===0?-75:Math.cos(turn)*(81+rand()*7);
      const py=n===10&&i===0&&j===0?19:Math.sin(turn)*(38+rand()*8);
      c.save();c.translate(px,py);c.rotate(turn+Math.PI/2+rand()*.52);
      oval(c,.8,1.8,11,6,"#125b4f9e");
      oval(c,0,0,10,5.8,gradient(c,0,0,10,"#dcff60","#8ec630","#467717"));
      line(c,"#47891a",.9);
      for(let q=-2;q<=2;q++)oval(c,q*3,rand()*3-1.5,.9,2.1,"#508725b8");
      oval(c,-3,-2.6,3,1,"#faffafad");c.restore();
    }
    const nx=i===0&&j===0?29:rand()*80-40,ny=i===0&&j===0?-12:rand()*28-14;
    oval(c,nx+2,ny+4,23,21,"#13446478");
    oval(c,nx,ny,22,20,gradient(c,nx,ny,22,"#e8acff","#9867db","#442882"));
    line(c,"#5739a7",2);oval(c,nx+4,ny+3,8,7,"#6c359b");oval(c,nx-8,ny-10,5,3,"#fceaff95",-.5);
    for(let n=0;n<23;n++)oval(c,nx+rand()*24-12,ny+rand()*24-12,1,.75,"#ffe2ff96");
    c.restore();c.restore();
  }
}

function leaf(c:Ctx,rand:Rand){
  c.fillStyle=gradient(c,480,480,740,"#65ad35","#327b3a","#06473b");c.fillRect(0,0,960,960);
  // Interlocking, slightly irregular epidermal cells.
  for(let j=-2;j<=18;j++)for(let i=-2;i<=12;i++){
    const x=i*97+j%2*49+rand()*13,y=j*61+rand()*14;
    c.beginPath();c.moveTo(x-51,y);
    for(let k=1;k<=12;k++){
      const a=k*Math.PI/6+Math.PI;
      c.lineTo(x+Math.cos(a)*(46+rand()*13),y+Math.sin(a)*(33+rand()*10));
    }
    c.closePath();c.fillStyle="hsla("+(84+rand()*32)+",71%,"+(28+rand()*28)+"%,.56)";c.fill();
    line(c,"#1f6338ab",3.8);line(c,"#bbec53ad",1.4);
    for(let q=0;q<24;q++)oval(c,x+rand()*77-38,y+rand()*55-27,rand()*2+.3,rand()*1.7+.2,rand()>.44?"#e7ff7155":"#235f2d55");
  }
  const vein=(x:number,y:number,endX:number,endY:number,w:number,bow:number)=>{
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+endX)/2+bow,(y+endY)/2-bow,endX,endY);
    line(c,"#114d3280",w+9);line(c,"#8db749",w+3);line(c,"#c0da62",w);line(c,"#ecf28c",w*.53);
    line(c,"#fdffbf",w*.11);
  };
  for(let i=-1;i<=6;i++){
    const x=i*166,y=768-x*.6;
    vein(x,y,x+32,y-530,11,-61);vein(x-56,y+35,x+520,y+136,14,-20);
    for(let j=1;j<=3;j++){
      const xp=x+110*j,yp=y+40*j+27;
      vein(xp,yp,xp+80,yp+124,4,9);
      vein(x-9,y-j*118,x-133,y-j*118-123,3,-20);
    }
  }
  vein(-100,828,1060,132,39,0);
  const openings=[[192,244,-.37],[425,146,.73],[225,807,.45],[655,655,-.17],[793,406,.51],[458,792,-.36],[834,819,.42],[125,504,-1.5],[652,222,.2]];
  for(const [x,y,theta] of openings){
    c.save();c.translate(x,y);c.rotate(theta);
    oval(c,0,0,54,65,"#164a29be");
    oval(c,0,0,45,60,gradient(c,0,0,50,"#081c25","#123929","#66973a"));
    for(const sign of [-1,1]){
      c.save();c.scale(sign,1);
      c.beginPath();c.moveTo(5,-55);c.bezierCurveTo(60,-60,70,52,6,55);c.bezierCurveTo(-12,49,16,31,15,0);c.bezierCurveTo(15,-32,-10,-41,5,-55);
      c.fillStyle=gradient(c,21,-4,55,"#e0f661","#8dcc26","#54a720");c.fill();
      line(c,"#306b2d",3.5);line(c,"#effaa1",1.5);
      for(let i=-4;i<=4;i++){
        const px=Math.cos(i*.24)*32,py=i*11;
        oval(c,px,py,5,6,"#408623",i*.28);oval(c,px-2,py-2,2.6,3,"#b9f84e");
      }
      c.restore();
    }
    c.restore();
  }
}
// Reuse small, high-resolution textures for the repeating scales and yarn.
function tile(width:number,height:number,draw:(ctx:Ctx)=>void){
  const canvas=document.createElement("canvas");
  canvas.width=2*width;canvas.height=2*height;
  const ctx=canvas.getContext("2d")!;
  ctx.scale(2,2);ctx.translate(width/2,height/2);draw(ctx);
  return canvas;
}
function wing(c:Ctx,rand:Rand){
  c.fillStyle="#0d173d";c.fillRect(0,0,960,960);
  const colors=[
    ["#e4feff","#58f2f9","#069fed","#174bad","#081957"],
    ["#fffcd7","#ffe355","#ff9931","#d65120","#6c3033"],
    ["#d4c4ff","#915fee","#563fae","#352964","#161349"],
    ["#8ca1c4","#354364","#202542","#120e26","#140e20"]
  ];
  const textures=colors.map(palette=>Array.from({length:4},()=>tile(104,146,c=>{
    c.beginPath();c.moveTo(-16,-66);c.bezierCurveTo(-32,-42,-41,2,-32,35);
    for(let k=0;k<9;k++)c.quadraticCurveTo(-29+k*7,44+rand()*4,-25+k*7,35+rand()*6);
    c.bezierCurveTo(39,0,31,-42,12,-66);c.closePath();
    const g=c.createLinearGradient(-39,-18,40,33);
    [3,2,1,2,3].forEach((idx,n)=>g.addColorStop(n/4,palette[idx]));
    c.fillStyle=g;c.fill();line(c,palette[4],4.8);
    c.save();c.clip();
    const ripple=c.createLinearGradient(0,-34,0,40);
    ripple.addColorStop(0,"#020123bd");ripple.addColorStop(.49,"#17113519");ripple.addColorStop(.87,palette[0]+"68");ripple.addColorStop(1,"#fcffff9e");
    c.fillStyle=ripple;c.fill();
    for(let n=-10;n<=10;n++){
      const a=n*3.6;
      c.beginPath();c.moveTo(a*.73,-48);c.quadraticCurveTo(a*1.08,-3,a,44);
      line(c,palette[4]+"92",1.6);
      c.translate(.95,0);line(c,palette[0]+"c9",.8);c.translate(-.95,0);
    }
    for(let k=0;k<36;k++)oval(c,rand()*60-30,rand()*72-30,.55,1.6,"#ffffff7e");
    c.restore();line(c,palette[0]+"b0",1.1);
  })));
  for(let j=12;j>=-12;j--)for(let i=-9;i<=9;i++){
    const x=480+i*70+j%2*35,y=480+j*45;
    if(x < -60||x>1020)continue;
    const b=y+Math.sin(x*.009)*130-x*.31;
    const variants=textures[b<87?2:b<352?0:b<433?3:b<590?1:2];
    c.save();c.translate(x,y);c.rotate(.1*Math.sin(x*.006)+.17*(rand()-.5));
    c.drawImage(variants[Math.floor(rand()*variants.length)],-52,-73,104,146);
    c.restore();
  }
  for(const [x1,y1,x2,y2,x3,y3] of [[318,-30,626,469,839,980],[604,438,809,285,992,284],[-21,382,123,597,214,971]]){
    c.beginPath();c.moveTo(x1,y1);c.quadraticCurveTo(x2,y2,x3,y3);
    line(c,"#07051ec6",36);line(c,"#10192e",26);line(c,"#354262",19);line(c,"#576488",6);line(c,"#a0b6cf",1.4);
  }
}
function cloth(c:Ctx,rand:Rand){
  const bands=[["#0d2457","#1b589d","#4ecdf8","#a4f2ff"],["#822723","#ce4f1c","#ffa52e","#ffe399"]];
  c.fillStyle="#1b1732";c.fillRect(0,0,960,960);
  const yarn=bands.map(([shadow,mid,accent,sheen])=>Array.from({length:5},()=>tile(146,232,c=>{
    const dye=c.createLinearGradient(-46,0,44,0);
    [shadow,mid,sheen,accent,mid,shadow].forEach((color,i)=>dye.addColorStop(i/5,color));
    c.fillStyle=dye;
    c.beginPath();c.moveTo(-44,-111);c.quadraticCurveTo(-53,0,-42,111);c.lineTo(43,111);c.quadraticCurveTo(54,0,44,-111);c.closePath();
    c.fill();
    c.save();c.clip();
    for(let n=-40;n<=40;n++){
      const a=n*2;
      c.beginPath();c.moveTo(a-54,-110);c.quadraticCurveTo(a+3,15,a+47,110);
      line(c,n%8===0?shadow+"85":rand()>.5?sheen+"bf":mid+"ac",n%8===0?2.6:1.3);
    }
    const depth=c.createLinearGradient(0,-107,0,107);
    [shadow+"ff",shadow+"9a","#ffffff18",shadow+"93",shadow+"ff"].forEach((v,n)=>depth.addColorStop(n/4,v));
    c.fillStyle=depth;c.fillRect(-72,-114,144,228);c.restore();
    for(let n=0;n<17;n++){
      const a=rand()*101-56,b=rand()*125-73;
      c.beginPath();c.moveTo(a,b);c.quadraticCurveTo(a+rand()*45-21,b+10,a+13,b+22);
      line(c,sheen+"b4",.7);
    }
  })));
  function segment(x:number,y:number,horizontal:boolean){
    const variants=yarn[+horizontal];
    c.save();c.translate(x,y);if(horizontal)c.rotate(Math.PI/2);
    c.drawImage(variants[Math.floor(rand()*variants.length)],-73,-116,146,232);
    c.restore();
  }
  // Each crossing is sewn from the hidden yarn to the visible yarn.
  for(let j=-5;j<=5;j++)for(let i=-5;i<=5;i++){
    const x=480+i*106,y=480+j*106;
    c.save();c.beginPath();c.rect(x-53.5,y-53.5,107,107);c.clip();
    const across=(i+j)%2!==0;
    if(across){segment(x,y-106,false);segment(x,y+106,false);}
    else{segment(x-106,y,true);segment(x+106,y,true);}
    segment(x,y,across);c.restore();
  }
}
export function renderSlide(canvas:HTMLCanvasElement,index:number){
  const c=canvas.getContext("2d",{willReadFrequently:true,alpha:false});
  if(!c)return;
  const edge=1440;
  canvas.width=canvas.height=edge;
  c.scale(edge/960,edge/960);
  const rand=seedGenerator();
  const renderer=[cells,leaf,wing,cloth][index];
  renderer(c,rand);
  // Fine-grain optical texture, rendered once for each selected slide.
  const image=c.getImageData(0,0,edge,edge);
  const pixels=image.data;
  for(let i=0;i<pixels.length;i+=4){
    const grain=(rand()-.5)*19;
    pixels[i]+=grain;pixels[i+1]+=grain;pixels[i+2]+=grain;
  }
  c.putImageData(image,0,0);
}
