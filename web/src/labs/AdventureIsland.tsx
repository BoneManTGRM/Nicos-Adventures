import {useState} from "react";
import {band,clean,mix,soundTip,type T} from "./academyBank";
import {units,rules,ruleId} from "./islandBank";
import {Hear,Mic} from "./AcademyAudio";
import nico from "../assets/atlas/nl-nico-creature.webp";
import "./island.css";

export const trips=[
 ["🎨","Listen & paint","Escucha y pinta"],["🔎","Spot the change","Busca el cambio"],["🎒","Pack the raft","Carga la balsa"],
 ["🐉","Grammar dragon","Dragón de gramática"],["🧩","Word tracks","Rastros de palabras"],["🌋","Volcano escape","Escapa del volcán"],
 ["🍉","Market mission","Misión de mercado"],["🎬","Story director","Dirige la historia"],["🦜","Parrot post","Correo del loro"],
 ["🕵️","Secret clue","Pista secreta"],["🪄","Vanishing words","Palabras invisibles"],["📮","Message in a bottle","Mensaje en botella"],
 ["🎤","Island interview","Entrevista en la isla"],["🎭","Tell the tale","Cuenta el cuento"],["🏆","Shield challenge","Reto del escudo"]
];
const colours=["red","yellow","blue","green","purple","orange"],ink=["#f4474e","#ffe146","#3888fe","#4dd880","#a771ef","#ff9439"];
const cargo=["🧢","🎸","🎈","🏀","🧸","📕","🍏","🔑","⚓"],labels=["cap","guitar","balloon","ball","teddy bear","book","apple","key","anchor"];
const food=["🥭","🍋","🍉","🥕","🥚","🍐","🍇","🧀","🥥"],goods=["mango","lemon","watermelon","carrot","egg","pear","grapes","cheese","coconut"];
const films=[
 ["🌱","🌻","🐝","Nico plants a seed.","A sunflower opens.","A bee lands on it."],
 ["🌧️","🌈","📷","Rain falls on the beach.","A rainbow appears.","Nico takes a photo of it."],
 ["🍎","🥧","🍽️","Nico picks apples.","He bakes an apple pie.","His friends eat the pie."],
 ["🪵","🛶","🏝️","Nico collects wood.","He builds a canoe.","He paddles to an island."],
 ["🥚","🐣","🐓","An egg starts to move.","A chick comes out.","It grows into a rooster."],
 ["🧶","🧣","⛄","Nico buys wool.","He makes a scarf.","He puts it on a snowman."],
 ["🐛","🛖","🦋","A caterpillar eats a leaf.","It forms a chrysalis.","A butterfly emerges."],
 ["🎣","🐟","🌊","Nico casts a line.","He catches a fish.","He lets it swim away."],
 ["✏️","✉️","📬","Nico writes a letter.","He puts it in an envelope.","It arrives in my mailbox."]
];
const city=[
 ["Where can I buy a loaf?","At the bakery.","At the library.","On the bus."],
 ["Could I have a ticket to the harbour?","Single or return?","I like swimming.","It is salty."],
 ["My soup is cold. Could you help?","I can warm it up.","It costs two coins.","The glass is empty."],
 ["How do I get to the museum?","Turn left at the bridge.","A painting.","It closes at six."],
 ["Can I borrow this book?","Yes, bring it back on Friday.","I bought a pen.","It was raining."],
 ["Is this seat taken?","No, please sit down.","Yes, I can swim.","It is Tuesday."],
 ["May I try this on?","Sure, the changing room is here.","The bus is late.","I live nearby."],
 ["I'm sorry I lost your pencil.","That's OK. I have another.","It is three o'clock.","Nice to meet you."],
 ["Would you mind closing the window?","Of course. I'll close it.","I have a bicycle.","Yes, last Friday."]
];
const names=["Leo","Ivy","Nora","Luis","Max","Rosa","Sam","Eva","Uma"];
export type Journey={visits:number;solo:number;last:number;due:number;streak:number;reviewed:boolean};
export type Passport=Record<string,Journey>;
export function IslandReport({book,t}:{book:Passport;t:T}){
 const all=Object.values(book);
 return <details><summary>🏝️ {t("Island progress","Avance en la isla")} · {all.length}</summary>
 <p>{t("Spoken and written missions use partner feedback. Review means a successful return on a later day.","Habla y escritura se revisan en pareja. Repaso significa un acierto en otro día.")}</p>
 {trips.map(([icon,en,mx],j)=>{
  const rows=Object.entries(book).filter(([id])=>id.split("-")[1]===String(j)).map(([,v])=>v);
  return rows.length?<p key={j}>{icon} {t(en,mx)} · {t("Without hints","Sin pistas")} {rows.reduce((a,m)=>a+m.solo,0)}/{rows.reduce((a,m)=>a+m.visits,0)} · {t("Reviewed","Repaso")} {rows.filter(m=>m.reviewed).length}</p>:null
 })}</details>
}
export default function AdventureIsland({track,t,book,save,exit}:{track:number;t:T;book:Passport;save:(v:Passport)=>void;exit:()=>void}){
 const b=band(track),page=units[b],start=page.length-9;
 const [u,unit]=useState(start),[mode,choose]=useState(-1),[step,go]=useState(0),[run,count]=useState(0),[summary,show]=useState(false),[route,setRoute]=useState(false);
 const [mistake,miss]=useState(false),[bad,wrong]=useState(""),[done,finish]=useState(false),[paint,colour]=useState(-1),[draft,write]=useState(""),[hide,cover]=useState(false);
 const now=Date.now(),id=u+"-"+mode,old=book[id],seed=(u+track*17+(old?.visits||0)-(summary?1:0))*7;
 const progress=trips.map((_,j)=>book[u+"-"+j]),due=Object.entries(book).filter(([,x])=>x.due<=now).sort((a,c)=>a[1].due-c[1].due)[0];
 const current=progress.findIndex(v=>!v),goal=current===-1?0:current;
 function reset(){wrong("");finish(false);colour(-1);write("");cover(false)}
 function enter(j:number,trip=false,k=u){document.querySelector(".ep-path .ac")?.scrollIntoView({block:"start"});reset();unit(k);choose(j);miss(false);go(0);show(false);setRoute(trip);count(0)}
 function answer(ok:boolean,clue:string){
  if(done)return;
  if(ok){finish(true);wrong("")}else{miss(true);wrong(clue)}
 }
 const pieces=progress.filter(Boolean).length;
 const puzzle=<div className="np-puzzle"><div style={{backgroundImage:"url("+nico+")"}}>{progress.map((stamp,i)=><span key={i} data-found={!!stamp} aria-hidden="true">{!stamp&&i+1}</span>)}</div>
 <strong>{pieces===15?t("Dragon discovered!","¡Descubriste al dragón!"):t("Reveal the dragon","Descubre al dragón")} · {pieces}/15</strong>
 <small>{pieces===15?t("Tell a story about your dragon.","Cuenta una historia de tu dragón."):t("Finish a different mission for each piece of this story’s picture.","Termina una misión distinta por cada pieza de esta imagen.")}</small></div>;
 if(mode<0)return <div className="ai">
 <h4>🏝️ {t("Adventure Island","Isla Aventura")}</h4>
 <select value={u} aria-label={t("Island story","Historia de la isla")} onChange={e=>unit(+e.target.value)}>{page.map((v,i)=><option key={i} value={i}>{i+1}. {v.words[0].en} · {v.words[1].en}</option>)}</select>
 <button className="ac-main" onClick={()=>enter(goal,true)}>🧭 {t("Play 3 missions","Juega 3 misiones")} →</button>
 {due&&<button onClick={()=>{const [k,j]=due[0].split("-").map(Number);enter(j,false,k)}}>↻ {t("Try again","Intenta de nuevo")} · {t(trips[+due[0].split("-")[1]][1],trips[+due[0].split("-")[1]][2])}</button>}
 <small>{t("Choose any island stop. A star means you finished without hints.","Elige una parada. Una estrella indica que terminaste sin pistas.")} · {progress.filter(Boolean).length}/15</small>
 {puzzle}
 <div className="ai-map">{trips.map(([icon,en,mx],j)=><button key={j} onClick={()=>enter(j)}><span>{icon}</span>{t(en,mx)}<b>{progress[j]?.solo?"★":progress[j]?"✓":j+1}</b></button>)}</div>
 <button onClick={exit}>← {t("Lessons","Lecciones")}</button></div>
 const [icon,en,mx]=trips[mode],last=step===2;
 if(summary)return <article className="ai"><div className="ai-flag">{mistake?"🌱":"⭐"}</div><h4>{t(en,mx)} · {mistake?t("Cleared with practice","Superado con práctica"):t("No hints used","Sin pistas")}</h4>
 {puzzle}
 {route&&run<3?<button className="ac-main" onClick={()=>{const n=run;enter((mode+1)%15,true);count(n)}}>{t("Next mission","Siguiente misión")} · {run+1}/3 →</button>:<p>{t("Nice work! Take a break or tell someone one thing you learnt.","¡Muy bien! Descansa o cuéntale a alguien algo que aprendiste.")}</p>}
 <button onClick={()=>enter(-1)}>{t("Island map","Mapa de la isla")}</button><button onClick={exit}>{t("Finish","Terminar")}</button></article>
 const j=(seed+step)%9,other=(j+2)%9,film=films[seed%films.length],v=page[u],word=v.words[(step+seed)%4],r=rules[b][ruleId(b,(u+step)%page.length)];
 const part=mode===14?[9,3,8][step]:mode,slot=(j+3)%9,change=(seed+step*4)%9,shade=(seed+step*2)%6,object=(seed+step)%3;
 const items=["star","boat","fish"],coloursNow=[0,1,2].map(x=>{const turn=(x-seed%3+3)%3;return turn<step||turn===step&&done?ink[(seed+turn*2)%6]:"#fff"});
 const instruction=b<2?"Colour the "+items[object]+" "+colours[shade]+".":"Leave the "+items[(object+1)%3]+" alone. Make the "+items[object]+" "+colours[shade]+".";
 const serial=mix([0,1,2],seed),who=names[j],place=["pier","market","station","park","beach","pool","library","farm","school"][j];
 const target=part===9?page[(u+step)%page.length]:v;
 const listen=(lines:string[])=><Hear t={t} lines={lines} help={()=>miss(true)}/>;
 const options=(q:string,opts:string[],why:string)=><><h4 lang="en">{q}</h4>{mix(opts,seed+step).map(x=><button className="ac-choice" key={x} onClick={()=>answer(x===opts[0],why)}>{x}</button>)}</>;
 function advance(){
  if(!last){reset();go(step+1);return}
  const streak=mistake?0:(old?.streak||0)+1;
  save({...book,[id]:{visits:(old?.visits||0)+1,solo:(old?.solo||0)+Number(!mistake),last:now,streak,reviewed:!!old?.reviewed||(!mistake&&!!old&&now-old.last>=86400000),due:now+[0,1,3,7,14,30][Math.min(5,streak)]*86400000}});
  show(true);count(run+1)
 }
 return <article key={mode+"."+step} className="ai">
 <div className="ac-row"><button onClick={()=>enter(-1)}>← {t("Map","Mapa")}</button><b>{icon} {t(en,mx)}</b><b>{step+1}/3</b></div>
 <div className="ai-route" data-clear={done}>{[0,1,2].map(k=><i key={k} style={{left:(k*26+13)+"%"}}>{step+Number(done)>k?"★":"✧"}</i>)}<span style={{left:((step+Number(done))*26)+"%"}}>{icon}</span>🏁</div>
 {part===0&&<>
 {listen([instruction])}<small>{t("Choose a colour, then tap a picture.","Elige un color y toca un dibujo.")}</small>
 <div className="ai-palette">{ink.map((x,k)=><button disabled={done} key={x} aria-label={colours[k]} aria-pressed={paint===k} style={{background:x}} onClick={()=>colour(k)}>{paint===k?"✓":""}</button>)}</div>
 <div className="ai-sea">{items.map((x,k)=><button key={x} disabled={done} aria-label={x} onClick={()=>paint<0?wrong(t("Pick a colour.","Elige un color.")):answer(k===object&&paint===shade,instruction)}>
 <svg viewBox="0 0 100 100" stroke="#182f53" strokeWidth="4" fill={coloursNow[k]}>
 {k===0?<path d="M50 5L62 35L96 38L70 60L78 94L50 75L21 94L30 60L4 38L38 35Z"/>:k===1?<path d="M10 68H90L74 90H26ZM48 8V61H10ZM54 22L85 61H54Z"/>:<><path d="M7 50Q38 2 74 43L94 24V76L74 57Q38 98 7 50Z"/><circle cx="32" cy="44" r="3" fill="#152339"/></>}</svg></button>)}</div></>}
 {part===1&&<><small>{t("Tap the change in B. Say what changed.","Toca el cambio en B. Di qué cambió.")}</small>
 <div className="ai-pics">{[0,1].map(pic=><div key={pic}><strong>{pic?"B":"A"}</strong><div>{cargo.map((x,k)=>pic?<button key={k} disabled={done} onClick={()=>answer(k===change,t("Look in row ","Busca en la fila ")+(Math.floor(change/3)+1))}>{k===change?food[k]:x}</button>:<span key={k}>{x}</span>)}</div></div>)}</div>
 {done&&<p>{labels[change]} → {goods[change]}</p>}</>}
 {part===2&&<>{listen(["Find the "+labels[slot]+". Put it "+(j%3===0?"to the left of the "+labels[j+1]:j%3===1?"between the "+labels[j-1]+" and the "+labels[j+1]:"to the right of the "+labels[j-1])+"."])}
 <small>{t("Choose the item, then tap a place on the raft.","Elige el objeto y toca un lugar en la balsa.")}</small>
 <div className="ac-row">{mix([slot,(slot+1)%9,(slot+2)%9],j).map(k=><button key={k} aria-pressed={paint===k} disabled={done} onClick={()=>colour(k)}>{cargo[k]}</button>)}</div>
 <div className="ai-raft">{[0,1,2].map(k=><button key={k} disabled={done} onClick={()=>answer(k===j%3&&paint===slot,labels[slot]+" → "+(j%3+1))}>{done&&k===j%3?cargo[slot]:k===j%3?"⬚":cargo[j-j%3+k]}</button>)}</div></>}
 {!done&&<>
 {part===3&&options(r.examples[(seed+step)%2],r.options,t(r.en,r.mx))}
 {part===4&&options(word.mx,[word.en,...v.words.filter(x=>x!==word).map(x=>x.en)],word.en+" • "+word.mx)}
 {part===5&&<><h4>{t("Cross the lava. Pick the missing letters.","Cruza la lava. Elige las letras que faltan.")}</h4>
 {listen([word.en])}{options(word.en.slice(0,-2)+"__",[word.en.slice(-2),...["er","ly","ed","at","en"].filter(x=>x!==word.en.slice(-2)).slice(0,2)],word.en)}</>}
 {part===6&&<>{listen(["Can I have "+(b<2?"some "+goods[j]:"some "+goods[other]+" and some "+goods[j])+", please?",b<2?"Anything else?":"Sorry, we have no "+goods[other]+" left.",b<2?"No, thank you.":"Just the "+goods[j]+", then."])}
 {options("What do you sell Nico?",[food[j],food[other],food[slot]],goods[j])}</>}
 {part===7&&<><h4>{t("Put the film in order.","Ordena la película.")}</h4><p className="ai-strip">{film.slice(0,step).join(" → ")} 🎬</p>
 {serial.map(k=><button key={k} disabled={k<step} onClick={()=>answer(k===step,film[step+3])}>{film[k]} {film[k+3]}</button>)}</>}
 {part===8&&<>{listen([city[j][0]])}{options("What would you say?",city[j].slice(1),city[j][1])}</>}
 {part===9&&<><p>{target.text}</p>{options(target.q,target.options,t("Find the clue. Try ","Busca la pista. Intenta con ")+target.options[0])}</>}
 {part===10&&(!hide?<><p>{v.words.map(x=>x.en).join(" · ")}</p><button onClick={()=>cover(true)}>{t("Hide one","Oculta una")}</button></>:<><p>{v.words.map(x=>x===word?"…":x.en).join(" · ")}</p><input value={draft} spellCheck={false} autoCorrect="off" aria-label={t("Missing word","Palabra que falta")} onChange={e=>write(e.target.value)}/><button disabled={!draft.trim()} onClick={()=>answer(clean(draft)===clean(word.en),word.en+" · "+word.mx)}>{t("Check","Comprobar")}</button></>)}
 {part===11&&<><h4>{["Tell Nico where you are.","Ask Nico a question.","Invite Nico to visit."][step]}</h4><p>{[place,who,place][step]}</p>
 <textarea rows={3} aria-label={t("Message","Mensaje")} value={draft} onChange={e=>write(e.target.value)}/>
 <button onClick={()=>answer(/^[A-Z]/.test(draft.trim())&&draft.trim().split(/\s+/).length>=3&&(step===1?/\?$/:/[.!?]$/).test(draft.trim()),[t("Try a capital and a full stop. ","Usa mayúscula y punto. ")+"I am at the "+place+".","Can you come, "+who+"?","Come to the "+place+"!"][step])}>{t("Check form","Revisar forma")}</button><small>{t("Checks length, capitals and punctuation. Ask a partner to check meaning.","Revisa longitud, mayúsculas y puntuación. Revisa el significado en pareja.")}</small></>}
 {part>=12&&<><p className="ai-strip">{part===13?film.slice(0,3).join(" → "):"🎤"}</p>
 {part===12?<>{listen([["What do you like doing after school?","What did you do last weekend?","Ask me about my favourite place."][step]])}<small>{t("Answer aloud or ask the question.","Responde en voz alta o haz la pregunta.")}</small></>:<h4>{["How does the story begin?","What happens next?","How does it end?"][step]}</h4>}
 <Mic t={t}/><small>{t("Partner check • Was the answer clear and relevant?","En pareja • ¿La respuesta fue clara y pertinente?")}</small>
 <button onClick={()=>answer(true,"")}>{t("Partner confirms","Mi compañero confirma")}</button><button onClick={()=>answer(false,part===13?film[step+3]:["I like … because …","Last weekend I …","Where do you like to go?"][step])}>{t("Help me","Ayúdame")}</button></>}
 </>}
 {bad&&!done&&<p role="status">💡 {bad}</p>}
 {done&&<><h4 role="status">{[t("★ Great start!","★ ¡Buen inicio!"),t("★★ One more!","★★ ¡Falta una!"),t("★★★ Mission complete!","★★★ ¡Misión cumplida!")][step]}</h4>
 <p>{part===3?t(r.en,r.mx):part===0?instruction:part===7?film[step+3]:part===9?target.options[0]:part===8?city[j][1]:part===6?goods[j]:[4,5,10].includes(part)?word.en+" · "+word.mx+" — "+soundTip(word.en,t):draft}</p>
 <button className="ac-main" onClick={advance}>{last?t("Finish mission","Terminar misión"):t("Next","Siguiente")} →</button></>}
 </article>
}
