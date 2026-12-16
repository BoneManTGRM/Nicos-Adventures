import { topics } from "./questions";
import { worldSize, type RecordBook } from "./progress";
import { icon, trio } from "./icons";

export const worlds = [
  { en:"Star Valley", es:"Valle Estelar", pal:"Nova" },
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

export function mapView(records:RecordBook, level:number, page:number, es:boolean, practice:boolean) {
  const lang=es?"es":"en";
  const world=worlds[page];
  const choices=worlds.map((w,i)=>
    '<button class="world world-'+i+'" aria-label="'+w[lang]+'" aria-pressed="'+(i===page)+'" data-world="'+i+'">'+
    portrait(i)+(records.length>=(i+1)*worldSize?icon("crown"):"")+'</button>'
  ).join("");
  const offset=page*worldSize;
  const stars = records.slice(offset,offset+worldSize).reduce((a,b)=>a+b.stars,0);
  const banner='<div class="world-list">'+choices+'</div><div class="world-name">'+world[lang]+
    (practice?"":'<small>'+icon("star")+stars+' / 18</small>')+'</div>';
  const tiles=topics.slice(offset,offset+worldSize).map((skill,index)=>{
    const n=offset+index+1, record=records[n-1];
    const locked=!practice && n>records.length+1;
    const name=(es?"Nivel ":"Level ")+n+" · "+skill[lang];
    const info=practice?"":record?" · "+record.stars+"/3 · "+record.best+(es?" puntos":" points")
        : locked ? (es?" · Bloqueado":" · Locked") : "";
    const flag=locked ? icon("lock") : record && !practice ? trio("star",record.stars) : icon("play");
    return '<button class="tile" data-'+(practice?"skill":"level")+'="'+n+'" aria-label="'+name+info+'" title="'+name+info+'" '+
      (locked?'disabled':n===level && !practice?'aria-current="true"':'')+'><b>'+n+'</b><strong>'+skill[lang]+
      '</strong><span>'+flag+(record&&!practice?'<small>'+record.best+'</small>':"")+'</span></button>';
  }).join("");
  return banner+'<div class="tiles">'+tiles+'</div>';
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
