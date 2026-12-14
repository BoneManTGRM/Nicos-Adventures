import {species} from "./species";
import type {Recipe} from "./Hybrid";

export type Card={id:number; name:string; foil:number; recipe?:Recipe};
export type Deck={gems?:number[];stars:number[];cards:Card[]};
export const finishes=[
 ["Sun", "Sol", "#fff9cf","#ffcf54","#b9551b"],
 ["Ocean", "Mar", "#c6ffff","#51edfd","#245aae"],
 ["Orchid", "Orquídea", "#ffdaf8","#fb89fe","#713acd"],
 ["Jade", "Jade", "#cdffcb","#52f8c6","#137386"],
] as const;
export const arcana=[
 ["Canopy","Selva","#9c4929"], ["Lagoon","Agua","#085886"],
 ["Summit","Cima","#423788"], ["Dunes","Dunas","#994124"],
] as const;
export const skin=(id:number)=>[0,3,2,2,3,1,1,2,0,0,1,0][id];
export const fresh=(id:number):Card=>({id,foil:skin(id),name:""});
export const nameFor=(c:Card)=>c.name.trim()||(c.recipe?["Mangoli","Mentali","Moruni","Rosari","Celuní"][c.recipe.color]:species[c.id].name);
export const keyFor=(c:Card)=>c.recipe?"M"+[c.recipe.ears,c.recipe.wings,c.recipe.feet,c.recipe.mood,c.recipe.color].join(""):"W"+c.id;
export const cardNumber=(c:Card)=>{
 const r=c.recipe;
 return r?"M"+String(1+r.ears+4*r.wings+16*r.feet+64*r.mood+256*r.color).padStart(4,"0"):"#"+String(c.id+1).padStart(3,"0");
};
export function forMix(recipe:Recipe):Card{
 const i=recipe.ears===3?3:recipe.feet===3?4:recipe.wings===1?6:recipe.ears===1?9:recipe.wings===0?2:recipe.wings===3?5:0;
 return {...fresh(i),recipe,foil:recipe.color%4};
}
export const safeName=(s:string)=>Array.from(s.replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g,"")).slice(0,14).join("");
const key="nico-labs/creature-cards/v1";
const valid=(n:number,max:number)=>Number.isInteger(n)&&n>=0&&n<max;
function isCard(c:Card){
 if(!c||typeof c.name!=="string"||!valid(c.id,species.length)||!valid(c.foil,finishes.length))return false;
 const r=c.recipe;
 return r===undefined||!!r&&[r.ears,r.wings,r.feet,r.mood].every(x=>valid(x,4))&&valid(r.color,5);
}
export function readDeck():Deck{
 const blank:Deck={stars:[],cards:[]};
 try{
  const d=JSON.parse(localStorage.getItem(key)||"null");
  if(!d||!Array.isArray(d.stars)||!Array.isArray(d.cards))return blank;
  const stars=[...new Set<number>(d.stars.filter((i:number)=>valid(i,species.length)))];
  const cards=new Map<string,Card>();
  for(const c of d.cards)if(isCard(c))cards.set(keyFor(c),{id:c.id,name:safeName(c.name),foil:c.foil,recipe:c.recipe});
  const gems=Array.isArray(d.gems)?[...new Set<number>(d.gems.filter((i:number)=>valid(i,species.length)))]:[];
  return {stars,cards:[...cards.values()],...(gems.length?{gems}:{})};
 }catch{return blank;}
}
export function persist(deck:Deck){
 try{localStorage.setItem(key,JSON.stringify(deck));return true;}catch{return false;}
}
export const putCard=(d:Deck,c:Card):Deck=>({...d,cards:[c,...d.cards.filter(item=>keyFor(item)!==keyFor(c))]});
export function earn(d:Deck,c:Card):Deck{
 const stars=d.stars.includes(c.id)?d.stars:[...d.stars,c.id];
 return putCard({...d,stars},c);
}
