import {keyFor, legacyLabKeys, normalizeDeck} from "../labProgress";
export {keyFor, safeName} from "../labProgress";
import {species} from "./species";
import type {Card,Deck,Recipe} from "../labProgress";

export type {Card,Deck} from "../labProgress";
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
export const cardNumber=(c:Card)=>{
 const r=c.recipe;
 return r?"M"+String(1+r.ears+4*r.wings+16*r.feet+64*r.mood+256*r.color).padStart(4,"0"):"#"+String(c.id+1).padStart(3,"0");
};
export function forMix(recipe:Recipe):Card{
 const i=recipe.ears===3?3:recipe.feet===3?4:recipe.wings===1?6:recipe.ears===1?9:recipe.wings===0?2:recipe.wings===3?5:0;
 return {...fresh(i),recipe,foil:recipe.color%4};
}
// Compatibility for the old device-wide format only. Live play uses useLabProgress.
const key=legacyLabKeys.creatures;
export function readDeck():Deck{
 try{return normalizeDeck(JSON.parse(localStorage.getItem(key)||"null"));}
 catch{return {stars:[],cards:[]};}
}
export function persist(deck:Deck){
 try{localStorage.setItem(key,JSON.stringify(deck));return true;}catch{return false;}
}
export const putCard=(d:Deck,c:Card):Deck=>({...d,cards:[c,...d.cards.filter(item=>keyFor(item)!==keyFor(c))]});
export function earn(d:Deck,c:Card):Deck{
 const stars=d.stars.includes(c.id)?d.stars:[...d.stars,c.id];
 return putCard({...d,stars},c);
}
