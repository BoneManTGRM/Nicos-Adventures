import {elements} from "./periodicData";

// Pictured objects in row-major order. The correct tile can occupy any position.
export const pictures=[
 {n:2,options:[8,2,26],clue:["What light gas is lifting my balloons?","¿Qué gas ligero levanta mis globos?"],hint:["Look for He. It is lighter than air.","Busca He. Es más ligero que el aire."]},
 {n:6,options:[6,79,10],clue:["My diamond and your pencil point share an element. Which one?","Mi diamante y la punta de tu lápiz comparten un elemento. ¿Cuál?"],hint:["Its symbol is C. Pencil graphite is made of it.","Su símbolo es C. Forma el grafito de tu lápiz."]},
 {n:26,options:[2,8,26],clue:["What metal in these steel clips does the magnet pull?","¿Qué metal de estos clips de acero atrae el imán?"],hint:["Fe is the main metal in steel.","Fe es el metal principal del acero."]},
 {n:14,options:[14,7,1],clue:["Which element helps this computer chip work?","¿Qué elemento hace que funcione este chip?"],hint:["Look for Si. It is also in the quartz in sand.","Busca Si. También está en el cuarzo de la arena."]},
 {n:10,options:[29,26,10],clue:["Which gas makes this star glow red-orange?","¿Qué gas hace que esta estrella brille de color rojo anaranjado?"],hint:["It is a noble gas. Look for Ne.","Es un gas noble. Busca Ne."]},
 {n:29,options:[6,29,2],clue:["Which reddish metal carries electricity in my wire?","¿Qué metal rojizo conduce la electricidad en mi cable?"],hint:["Its symbol is Cu. Look at the coil.","Su símbolo es Cu. Mira el rollo de alambre."]},
 {n:8,options:[8,26,79],clue:["Water has two H atoms and one more atom. Which one?","El agua tiene dos átomos de H y otro más. ¿Cuál?"],hint:["Read H₂O. Look at the last letter.","Lee H₂O. Fíjate en la última letra."]},
 {n:79,options:[14,7,79],clue:["Which yellow metal makes my crown shine?","¿Qué metal amarillo hace brillar mi corona?"],hint:["Its symbol is Au, for the Latin word aurum.","Su símbolo es Au, por la palabra latina aurum."]},
 {n:1,options:[10,1,6],clue:["The Sun turns this element into helium. What is its fuel?","El Sol convierte este elemento en helio. ¿Cuál es su combustible?"],hint:["Number 1, the lightest element.","El número 1, el elemento más ligero."]},
] as const;
export type Collection={pictures:number[];atoms:number[];symbols:number[]};
const key="nico-labs/element-stickers/v1";
export function readCollection():Collection{
 const read=(nums:unknown,max:number)=>Array.isArray(nums)?[...new Set<number>(nums.filter(n=>Number.isInteger(n)&&n>=1&&n<=max))]:[];
 try{
   const data=JSON.parse(localStorage.getItem(key)||"{}");
   return {pictures:read(data.pictures,pictures.length),atoms:read(data.atoms,20),symbols:read(data.symbols,elements.length)};
 }catch{return {pictures:[],atoms:[],symbols:[]};}
}
export function saveCollection(collection:Collection){
 try{localStorage.setItem(key,JSON.stringify(collection));return true;}catch{return false;}
}
// Visit all 118 symbols once before starting over (37 and 118 are coprime).
export function symbolRound(round:number){
 const n=(round*37+7)%elements.length+1;
 const options=[n%elements.length+1,(n+12)%elements.length+1];
 options.splice((round*7+Math.floor(round/3))%3,0,n);
 return {n,options};
}
export const collectionSize=(c:Collection)=>c.pictures.length+c.atoms.length+c.symbols.length;
export const totalStickers=pictures.length+20+elements.length;
