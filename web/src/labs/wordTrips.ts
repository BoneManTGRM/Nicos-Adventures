import {cards as base,topics as original,choices as baseChoices} from "./english/lexicon";
import {shelf} from "./readingShelf";
import {soundTip} from "./academyBank";
import {legacy,extra} from "./tripData.json";

export const topics=[...original,...extra.map(t=>t.title)];
export const firstNew=base.length;
export const trips=extra;
export const cards=[
 ...base.map((card,i)=>({...card,examples:[shelf[Math.floor(i/4)].lines[i%4],legacy[card.word]]})),
 ...extra.flatMap(t=>t.words.map(({word,mx,first,second})=>({
  word,mx,examples:[first,second],
  prompt:["Which word did you hear?","¿Qué palabra escuchaste?"],
  tip:[soundTip(word,(en)=>en),soundTip(word,(_,es)=>es)]
 })))
];
export function choices(i:number){
 if(i<firstNew)return baseChoices(i);
 const team=cards.slice(i-i%4,i-i%4+4);
 const options=[1,3,2].map(offset=>team[(i+offset)%4].word)
  .filter(w=>cards[i].examples.every(([en])=>!new RegExp("\\b"+w+"\\b","i").test(en))).slice(0,2);
 options.splice((i+Math.floor(i/4))%3,0,cards[i].word);
 return options;
}
function plain(s:string){return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim()}
export function matches(i:number,search:string){
 return [cards[i].word,cards[i].mx,...topics[Math.floor(i/4)]].some(s=>plain(s).includes(plain(search)));
}
