import scenes from "./huntScenes.json";
export {scenes};
export const places=[
 ["Coral Cove","Arrecife"],["Rainbow River","Río Arcoíris"],["Snowy Forest","Bosque nevado"],["Star Watch","Observatorio"],
 ["Turtle Bay","Bahía Tortuga"],["Canopy Camp","Campamento Selva"],["Polar Lights","Luces polares"],["Moon Patrol","Patrulla lunar"]
];
export const worldId=(i:number)=>(i+4)%8;
export type Run={world:number;mode:number;order:number[];offsets:number[];turn:number;helped:boolean;missed:number[]};
export type Book={words:number[];stars:number[];run?:Run};
const valid=(i:number,n:number)=>Number.isInteger(i)&&i>=0&&i<n;
const list=(xs:number[],n:number)=>Array.isArray(xs)&&xs.every(i=>valid(i,n));
export function readBook(key:string):Book{
 try{
  const b=JSON.parse(localStorage.getItem(key)||"null") as Book;
  if(key&&b&&list(b.words,32)&&list(b.stars,24)){
   const r=b.run;
   if(r&&!(valid(r.world,8)&&valid(r.mode,3)&&list(r.order,4)&&r.order.length>=4&&r.order.length<=8&&new Set(r.order.slice(0,4)).size===4&&valid(r.turn,r.order.length)&&list(r.offsets,3)&&r.offsets.length===4&&list(r.missed,4)))delete b.run;
   return b;
  }
 }catch{}
 return {words:[],stars:[]};
}
export function begin(world:number,mode:number):Run{
 const order=[0,1,2,3];
 for(let i=3;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
 return {world,mode,order,offsets:order.map(()=>Math.floor(Math.random()*3)),turn:0,helped:false,missed:[]};
}
export function challenge(r:Run){
 const first=r.order[r.turn],other=(first+1+r.offsets[first])%4;
 const row=scenes[worldId(r.world)],a=row[first];
 return {row,first,other,prompt:r.mode===0?a.find:r.mode===1?a.clue:a.pairs[r.offsets[first]]};
}
const add=(list:number[],...n:number[])=>Array.from(new Set([...list,...n]));
export function collect(b:Book,r:Run):Book{
 const {first,other}=challenge(r);
 const base=worldId(r.world)*4;
 const words=add(b.words,base+first,...(r.mode===2?[base+other]:[]));
 // Revisit a tricky clue at most once per round. A child can always finish.
 const order=r.helped&&r.turn<4?r.order.concat(first):r.order;
 const missed=r.helped?add(r.missed,first):r.missed.filter(i=>i!==first);
 if(r.turn+1===order.length)return {words,stars:add(b.stars,r.world*3+r.mode)};
 return {...b,words,run:{...r,order,turn:r.turn+1,helped:false,missed}};
}
