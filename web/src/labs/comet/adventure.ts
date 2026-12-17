import { topics } from "./questions";
import { worldSize, type RecordBook } from "./progress";
import { icon, trio } from "./icons";

export const worlds = [
  { en:"Comet Caverns", es:"Cuevas del Cometa", pal:"Nova" },
  { en:"Pearl Reef", es:"Arrecife Perla", pal:"Lumi" },
  { en:"Glow Grove", es:"Bosque de Luz", pal:"Pipo" },
  { en:"Ember Peak", es:"Pico de Fuego", pal:"Sol" }
];
export const chapter = (level:number)=> Math.floor((level-1)/worldSize);
export function portrait(i:number) {
  return '<span class="pal pal-'+i+'" aria-hidden="true"></span>';
}
export function paceName(i:number,es:boolean) {
  return (es ? ["Suave","Normal","Turbo"] : ["Slow","Classic","Turbo"])[i];
}

const perPage=12;
export const levelPage=(level:number)=>Math.floor((level-1)/perPage);

export function levelGrid(records:RecordBook, level:number, page:number, es:boolean, currentScore:number, lost:boolean) {
  const offset=page*perPage;
  const finalPage=levelPage(topics.length);
  const title=lost ? (es?"Fin del juego":"Game Over") : (es?"Niveles":"Select level");
  const arrows=(direction:number)=>{
    const dest=page+direction;
    const label=direction<0 ? (es?"Página anterior":"Previous page") : (es?"Página siguiente":"Next page");
    return '<button class="page-key" data-page="'+dest+'" aria-label="'+label+'" '+
      (dest<0 || dest>finalPage?"disabled":"")+'>'+icon("chevrons")+'</button>';
  };
  const tiles=topics.slice(offset,offset+perPage).map((skill,index)=>{
    const n=offset+index+1, record=records[n-1];
    const current=n===level, locked=n>records.length+1;
    const best=Math.max(record?.best??0,current?currentScore:0);
    const label=(es?"Nivel ":"Level ")+n+" · "+skill[es?"es":"en"]+
      (locked?(es?" · Bloqueado":" · Locked"):" · "+(record?.stars??0)+"/3 · "+best+(es?" puntos":" points"));
    const face=locked?'<span class="latch">'+icon("lock")+'</span>':
      '<small>'+best+'</small><b>'+n+'</b><span>'+trio("star",record?.stars??0)+'</span>';
    return '<button class="tile stage" data-level="'+n+'" aria-label="'+label+'" title="'+label+'" '+
      (locked?'disabled':current?'aria-current="true"':'')+'>'+face+'</button>';
  }).join("");
  const total=records.reduce((n,r)=>n+r.stars,0);
  const action=lost ? '<button id="retry">'+icon("retry")+(es?"Reintentar":"Retry")+'</button>':
    '<button id="close">'+icon("next")+(es?"Volver":"Back")+'</button>';
  return '<div class="picker"><div class="rim"></div><h2 tabindex="-1"><span>'+title+'</span></h2>'+
    '<div class="stage-grid">'+tiles+'</div><div class="pager">'+arrows(-1)+arrows(1)+'</div>'+
    '<div class="readout"><strong>'+icon("star")+total+'/'+topics.length*3+'</strong>'+
    '<span aria-live="polite">'+(offset+1)+'–'+Math.min(offset+perPage,topics.length)+'</span>'+action+'</div></div>';
}

export function practiceGrid(page:number,es:boolean) {
  const lang=es?"es":"en";
  const choices=worlds.map((w,i)=>
    '<button class="world world-'+i+'" aria-label="'+w[lang]+'" aria-pressed="'+(i===page)+'" data-world="'+i+'">'+
    portrait(i)+'</button>'
  ).join("");
  const offset=page*worldSize;
  const tiles=topics.slice(offset,offset+worldSize).map((skill,index)=>{
    const n=offset+index+1;
    return '<button class="tile" data-skill="'+n+'"><b>'+n+'</b><strong>'+skill[lang]+
      '</strong><span>'+icon("play")+'</span></button>';
  }).join("");
  return '<div class="world-list">'+choices+'</div><div class="world-name">'+worlds[page][lang]+
    '</div><div class="tiles">'+tiles+'</div>';
}

export function collection(records:RecordBook, current:number, es:boolean) {
  const total=records.reduce((n,r)=>n+r.stars,0);
  const cards=worlds.map((w,i)=>{
    const first=i*worldSize+1;
    const locked=records.length<first;
    const crowned=records.length>=first+worldSize-1;
    const info=locked?icon("lock")+(es?"Nivel ":"Level ")+first:
      current===i?icon("yes")+(es?"En equipo":"On team"):(es?"Elegir":"Choose");
    return '<button class="pet world-'+i+'" data-pal="'+i+'" aria-pressed="'+(current===i)+'" '+(locked?"disabled":"")+'>'+
      portrait(i)+'<b>'+(crowned?icon("crown"):"")+w.pal+'</b><span>'+info+'</span></button>';
  }).join("");
  return '<div class="collection">'+cards+'</div><div class="tally">'+icon("star")+total+' / '+topics.length*3+
    '<button data-pal="-1" aria-pressed="'+(current===-1)+'">'+(es?"Por mundo":"Match world")+'</button></div>';
}
