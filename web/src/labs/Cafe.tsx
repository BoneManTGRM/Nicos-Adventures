import {useState} from "react";
import {mix,type T} from "./academyBank";
import nico from "../assets/atlas/nl-nico-english.webp";

const menu=[
 ["🍎","apple","manzana"],["🍌","banana","plátano"],["🍐","pear","pera"],["🍪","cookie","galleta"],
 ["🥕","carrot","zanahoria"],["🥚","egg","huevo"],["🥪","sandwich","sándwich"],["🥭","mango","mango"],
 ["🍋","lemon","limón"],["🥞","pancake","hotcake"],["🥐","croissant","cuernito"],["🍊","orange","naranja"]
];
function item(i:number){
 const name=menu[i][1];
 return (/^[aeiou]/.test(name)?"an ":"a ")+name;
}
function plural(i:number){
 const name=menu[i][1];
 return name+(name==="sandwich"||name==="mango"?"es":"s");
}
export function order(n:number,b:number,again:boolean){
 const base=n%12,side=(base+1+Math.floor(n/12)%5)%12,extra=(base+7)%12;
 const [a,d,e]=again?[side,base,extra]:[base,side,extra];
 const options=mix([a,d,e,...mix(menu.map((_,i)=>i).filter(i=>![a,d,e].includes(i)),n+7).slice(0,3)],n+(again?45:0));
 const level=Math.min(b===0?2:b===1?3:4,b+Math.floor(n/5));
 const orders:[string,number[]][]=[
 ["I'd like "+item(a)+", please.",[a]],
 ["First "+item(a)+", then "+item(d)+".",[a,d]],
 ["Two "+plural(a)+", then "+item(d)+", please.",[a,a,d]],
 ["Before you add "+item(d)+", put "+item(a)+" on the tray. Finish with "+item(e)+".",[a,d,e]],
 ["I was going to order "+item(e)+", but I've changed my mind. Start with "+item(a)+" and finish with two "+plural(d)+".",[a,d,d]],
 ["Add "+item(d)+" after "+item(a)+". Put "+item(e)+" on last.",[a,d,e]],
 ["Instead of "+item(e)+", bring me two "+plural(d)+" followed by "+item(a)+".",[d,d,a]],
 ["Sandwich "+item(d)+" between two "+plural(a)+".",[a,d,a]],
 ["Leave out the "+menu[d][1]+". Put "+item(e)+" on the tray, followed by "+item(a)+" and another "+menu[e][1]+".",[e,a,e]]
 ];
 const [line,items]=orders[level<3?level:level===3?(n%2?3:5):3+n%6];
 return {line,items,options,answer:items.map(i=>menu[i][1]).join(" → ")};
}

export function Cafe({ticket,t,miss,win,ping,done}:{ticket:ReturnType<typeof order>;t:T;miss:(x:string)=>void;win:(x:number)=>void;ping:(x:number)=>void;done:boolean}){
 const [tray,fill]=useState<number[]>([]),[hidden,hide]=useState(false),[tip,show]=useState(false);
 const {line,items,options}=ticket,full=tray.length===items.length;
 function add(i:number){
  if(done||full)return;
  if(i!==items[tray.length]){show(true);miss(t("Look for the gold ring.","Busca el aro dorado."));return}
  show(false);fill([...tray,i]);ping(380+100*tray.length)
 }
 return <>
 <div className="ncafe">
 <div className="nc-ticket"><img src={nico} alt="Nico"/><div><h4 lang={hidden?undefined:"en"}>{hidden?t("Listen to Nico’s order.","Escucha el pedido de Nico."):line}</h4>
 <button onClick={()=>hide(!hidden)}>{hidden?t("Read order","Leer pedido"):t("Hide order","Ocultar pedido")}</button></div></div>
 <div className="nc-tray">{items.map((_,j)=><span key={j}>{tray[j]===undefined?j+1:<b>{menu[tray[j]][0]}</b>}</span>)}</div>
 <div className="nc-food">{options.map(i=><button key={i} lang="en" disabled={full||done} aria-label={menu[i][1]} data-hint={tip&&i===items[tray.length]} onClick={()=>add(i)}>{menu[i][0]}</button>)}</div>
 </div>
 {!done&&(full?<button className="nc-serve" onClick={()=>win(1)}>🛎️ {t("Serve Nico","Servir a Nico")}</button>:<small>{tip?menu[items[tray.length]][1]+" · "+menu[items[tray.length]][2]:t("Tap each food in order. You can tap it twice.","Toca cada alimento en orden. Puedes tocarlo dos veces.")}</small>)}
 </>
}
