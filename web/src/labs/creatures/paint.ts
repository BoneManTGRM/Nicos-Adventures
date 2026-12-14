import {arcana,cardNumber,finishes,nameFor,type Card} from "./deck";
import {species} from "./species";

// The preview and the downloadable PNG share the same high-resolution drawing.
export const width=420, height=568;
export function paint(canvas:HTMLCanvasElement,photo:HTMLImageElement,c:Card,es:boolean,star:boolean,gem:boolean){
 const ctx=canvas.getContext("2d");
 if(!ctx)throw Error("canvas");
 const x=ctx, lang=+es;
 const item=species[c.id], [,,pearl,gold,deep]=finishes[c.foil];
 const group=arcana[Math.floor(c.id/3)];
 const brush=(x1:number,y1:number,x2:number,y2:number,...colors:string[])=>{
   const g=x.createLinearGradient(x1,y1,x2,y2);
   colors.forEach((color,n)=>g.addColorStop(n/(colors.length-1),color));
   return g;
 };
 type Fill=string|CanvasGradient;
 const box=(left:number,top:number,w:number,h:number,r:number,fill:Fill,stroke?:Fill,sw=1)=>{
  x.beginPath();x.roundRect(left,top,w,h,r);x.fillStyle=fill;x.fill();
  if(stroke){x.strokeStyle=stroke;x.lineWidth=sw;x.stroke();}
 };
 const path=(d:string,fill:Fill,stroke?:Fill,sw=1)=>{
  const shape=new Path2D(d);x.fillStyle=fill;x.fill(shape);
  if(stroke){x.lineWidth=sw;x.strokeStyle=stroke;x.stroke(shape);}
 };
 const write=(s:string,at:number,y:number,size:number,fill:Fill,max:number,align:CanvasTextAlign="left",face="Baloo")=>{
  x.textAlign=align;x.textBaseline="alphabetic";x.fillStyle=fill;x.font="850 "+size+"px "+face+", sans-serif";
  x.fillText(s,at,y,max);
 };
 const flare=(a:number,b:number,r:number,fill:Fill)=>{
  x.save();x.translate(a,b);x.scale(r/12,r/12);
  path("M0-13 Q1-1 10 0 Q1 1 0 13 Q-1 1 -10 0 Q-1 -1 0 -13",fill);x.restore();
 };
 const metal=brush(0,20,397,540,deep,gold,pearl,gold,deep,pearl,gold,deep,gold,pearl,gold);
 const sheen=brush(20,20,400,370,"#ffffff",gold,"#fffdfc",pearl,gold);
 const inner=brush(25,10,380,538,"#16173e",group[2],"#0a1740","#1a1945");
 canvas.width=width*3;canvas.height=height*3;
 x.scale(3,3);
 x.lineJoin="round";
 box(1,1,418,566,29,metal,"#121329",2);
 box(7,7,406,554,23,inner,pearl,1.3);
 x.save();
 box(12,12,396,544,19,"#152047",deep,1);
 x.clip();
 const pictureHeight=c.recipe?312:354;
 const imageTop=c.recipe?58:34;
 const ratio=Math.max(396/photo.naturalWidth,pictureHeight/photo.naturalHeight);
 const iw=photo.naturalWidth*ratio,ih=photo.naturalHeight*ratio;
 x.drawImage(photo,210-iw/2,imageTop+(pictureHeight-ih)/2,iw,ih);
 x.fillStyle=brush(0,11,0,90,"#070c29","#0b153ec4","#12233900");x.fillRect(12,12,396,87);
 const head=brush(10,0,396,15,"#101839","#162657","#111533");
 path("M9 9H411V47L389 61H268L251 69H33L9 50Z",head,sheen,2.4);
 for(let i=0;i<7;i++)path("M"+(164+i*11)+" 13l-28 51h6l28 -51Z","#ffffff09");
 const title=nameFor(c);
 write(title,27,52,title.length<12?37:32,"white",219);
 write(cardNumber(c),389,46,21,pearl,78,"right","Nunito");
 path("M284 16L303 35L284 54L265 35Z",metal,"#fffeff",1.5);
 if(gem){x.shadowColor="#81fffa";x.shadowBlur=38;}
 path("M284 20L299 35L284 50L269 35Z",gem?brush(270,20,299,45,"#26ddff","#87ffe2","#3380ff","#ec66ff"):inner);
 x.shadowBlur=0;
 if(gem){
  path("M269 35H299L284 50Z","#2713af58");
  path("M269 35H299L284 20Z","#ddffff57");
  flare(264,20,7,"#7ffef2");flare(303,49,6,"#83ebff");
 }
 flare(284,35,gem?8:11,gem?"white":pearl);
 if(star){
  x.save();x.translate(358,99);
  x.shadowColor="#ffab00";x.shadowBlur=24;
  path("M0-29L9-10L30-7L15 8L18 29L0 19L-19 29L-16 8L-31-7L-9-10Z",brush(-22,-22,10,20,"#fffada","#fff05e","#ffac18"),"#fffadb",3);
  x.shadowBlur=0;flare(-6,-5,8,"white");x.restore();
 }
 const base=brush(46,351,385,536,group[2],"#152047","#121535","#201c47");
 path("M8 360 L31 345H115L132 355H295L310 345H388L412 360V558H8Z",base,sheen,3);
 for(let j=0;j<36;j++)flare(10+(j*113)%393,378+(j*47)%179,1+j%4,"#cfd6ff27");
 const zone=c.recipe?es?"Híbrido":"Hybrid":group[lang];
 box(144,334,132,33,16,metal,"#161830",2);
 box(149,337,122,26,13,"#111b3d");
 write(zone.toLocaleUpperCase(es?"es-MX":"en"),210,356,16,pearl,108,"center","Nunito");
 for(const side of [0,1]){
   x.save();if(side){x.translate(420,0);x.scale(-1,1)}
   flare(38,345,12,"#fffdee");flare(129,353,6,pearl);x.restore();
 }
 // Faceted energy seal and power name.
 path("M33 378L57 370L81 378V406L57 423L33 406Z",metal,pearl,1.3);
 path("M37 381L57 374L77 381V404L57 418L37 404Z",inner);
 path("M59 378L43 399H54L50 413L70 391H59L65 378Z",sheen);
 write(item.power[lang],94,409,34,pearl,293);
 box(24,431,372,94,16,"#fffbee",gold,1.8);
 const lines:string[]=[];let fs=20;
 for(;fs>=14;fs-=.5){
  lines.length=0;x.font="850 "+fs+"px Nunito, sans-serif";
  let line="";
  for(const token of item.fact[lang].split(" ")){
   const next=line?line+" "+token:token;
   if(line&&x.measureText(next).width>344){lines.push(line);line=token;}else line=next;
  }
  lines.push(line);if(lines.length<=3)break;
 }
 lines.forEach((line,i)=>write(line,38,478+fs*.34+(i-(lines.length-1)/2)*fs*1.17,fs,"#152143",346,"left","Nunito"));
 write("NICO LABS",31,547,15,gold,100,"left","Nunito");
 write((es?"Inspiración · ":"Inspired by · ")+item.animal[lang],388,547,16,"#fff",246,"right","Nunito");
 x.restore();
 box(12,12,396,544,19,"transparent",sheen,1.4);
 for(const [px,py,r] of [[18,19,12],[401,530,13],[399,70,7],[11,317,7],[365,561,5]])flare(px,py,r,"white");
}
