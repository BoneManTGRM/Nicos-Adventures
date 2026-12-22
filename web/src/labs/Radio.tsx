import {useState} from "react";
import Voice from "./EnglishSound";
import {mix,type T} from "./academyBank";
import "./radio.css";

// Each route alternates Nico's English prompt and a model reply.
const trips=[
 [
 ["🚀","Rocket","Cohete","How shall we travel?","Let's take the rocket.","What do we need?","We need two helmets.","Are we ready?","Yes, let's go!"],
 ["🛸","Flying saucer","Platillo","How shall we travel?","Let's take the flying saucer.","Who can fly it?","My friend can fly it.","Where shall we go?","Let's visit the moon."]
 ],
 [
 ["🔦","Explore","Explorar","What can you see?","I see a dark cave.","What shall we bring?","Bring the yellow torch.","What's inside?","A little fox is sleeping."],
 ["👣","Follow tracks","Seguir huellas","What can you see?","I see some big footprints.","Where do they go?","They go up the hill.","Who made them?","A giant rabbit did!"]
 ],
 [
 ["🌻","Sunflowers","Girasoles","What shall we grow?","Let's grow some sunflowers.","Where should we plant them?","Put them in the sun.","How tall are they now?","They are taller than me!"],
 ["🍓","Berries","Fresas","What shall we grow?","Let's grow some strawberries.","What do they need?","They need some water.","How do they taste?","They taste very sweet."]
 ],
 [
 ["🥁","Drums","Batería","Which instrument do you like?","I like the drums.","Can you play quietly?","Yes, I can.","Who is dancing?","The monkeys are dancing!"],
 ["🎹","Piano","Piano","Which instrument do you like?","I like the piano.","Where is the music?","It's on the chair.","What shall we play?","Let's play a happy song."]
 ],
 [
 ["⛰️","Mountain","Montaña","Where is the dragon flying?","It's flying over a mountain.","Is it cold up there?","Yes, it's very cold.","How can we help?","Give it a warm scarf."],
 ["🏝️","Island","Isla","Where is the dragon flying?","It's flying to an island.","What is on the beach?","There is a huge egg.","What's happening now?","A baby dragon is coming out!"]
 ],
 [
 ["🧊","Ice tunnel","Túnel de hielo","Which way shall we go?","Let's take the ice tunnel.","Why are we walking slowly?","The floor is slippery.","What can you hear?","I can hear running water."],
 ["🌉","Star bridge","Puente estelar","Which way shall we go?","Let's cross the star bridge.","What colour are the lights?","They are bright green.","Who's waiting for us?","Our friends are waiting."]
 ],
 [
 ["🎉","Party","Fiesta","How shall we celebrate?","Let's have a party.","Who should we invite?","Invite all our friends.","What's in the box?","It's a chocolate cake!"],
 ["📷","Photo","Foto","How shall we celebrate?","Let's take a photo.","Where shall we stand?","Stand beside the rocket.","What shall we say?","Let's all say cheese!"]
 ]
]
const invitations=[
 "Describe your vehicle and explain why you chose it.",
 "What might happen next? Give two possible endings.",
 "Explain how you would care for your plants during a drought.",
 "Compare two types of music and explain which you prefer.",
 "Tell the story from the dragon’s point of view.",
 "Persuade your crew to choose a different route.",
 "Describe the journey to someone who stayed at home."
];
export type Calls=Record<number,{at:number;spoken:number}>;
export function Radio({place,art,t,level,calls,save,close}:{place:number;art:string;t:T;level:number;calls:Calls;save:(v:Calls)=>void;close:()=>void}){
 const [route,set]=useState(-1),[replay,restart]=useState(false);
 const base=place*2,options=trips[place];
 if(route===-1)return <div className="nr">
 <div className="nr-photo"><img src={art} alt="Nico"/><b>📡 {t("Nico Radio","Radio Nico")}</b></div>
 <strong>{t("Choose your adventure","Elige tu aventura")}</strong>
 <div className="nr-choose">{options.map(([emoji,en,mx],i)=>{
 const at=calls[base+i]?.at||0;
 return <button key={en} onClick={()=>{set(i);restart(at===3)}}><span>{emoji}</span>{t(en,mx)}
 <small>{at===3?t("★ Play again","★ Jugar otra vez"):at?t("Resume","Continuar")+" "+at+"/3":t("Start","Empezar")}</small></button>
 })}</div>
 <button onClick={close}>← {t("Back","Volver")}</button></div>
 const id=base+route;
 return <Exchange key={id} t={t} level={level} trip={options[route]} art={art} invitation={invitations[place]} initial={replay?0:calls[id]?.at||0} leave={()=>set(-1)}
 update={(at,spoken)=>save({...calls,[id]:{at:Math.max(at,calls[id]?.at||0),spoken:(calls[id]?.spoken||0)|(spoken?1<<(at-1):0)}})}/>
}

function Exchange({t,level,trip,art,initial,invitation,leave,update}:{t:T;level:number;trip:string[];art:string;initial:number;invitation:string;leave:()=>void;update:(at:number,spoken:boolean)=>void}){
 const [hidden,hide]=useState(false);
 const [at,step]=useState(initial),[picked,pick]=useState<number[]>([]),[wrong,miss]=useState(false),[model,show]=useState(false);
 if(at===3)return <div className="nr"><strong>🏅 {t("Transmission complete!","¡Transmisión completa!")}</strong>
 <p lang="en">{level>2?invitation:t("Now change one detail and tell your own story.","Ahora cambia un detalle y cuenta tu propia historia.")}</p>
 <details className="nr-swap"><summary>{t("🎭 Swap roles with Nico","🎭 Cambia de papel con Nico")}</summary>
 <small>{t("Ask the questions. Let a friend answer, then swap!","Haz las preguntas. ¡Que alguien te responda y luego cambien de papel!")}</small>
 <Voice t={t} text={trip.slice(3).join(" ")} flight/>
 {trip.slice(3).map((line,i)=><div key={i} lang="en">{line}</div>)}
 </details>
 <button onClick={leave}>{t("Choose another route","Elige otra ruta")}</button></div>
 const q=trip[3+at*2],line=trip[4+at*2],words=line.split(" "),full=picked.length===words.length;
 const tiles=mix(words.map((_,i)=>i),at+line.length);
 if(tiles.every((j,i)=>j===i))tiles.reverse();
 function send(spoken:boolean){hide(false);update(at+1,spoken);step(at+1);pick([]);miss(false);show(false)}
 return <div className="nr" key={at}>
 <div className="nr-head"><button onClick={leave}>‹ {trip[0]} {t(trip[1],trip[2])}</button><b>📡 {at+1}/3</b></div>
 <div className="nr-msg"><img src={art} alt="Nico"/><strong lang="en">{q}</strong></div>
 <Voice t={t} text={q} flight/>
 <small>{full?t("Say your reply out loud.","Di tu respuesta en voz alta."):t("Tap the words to build your reply.","Toca las palabras para formar tu respuesta.")}</small>
 <div className="nr-reply" lang="en" aria-live="polite">{hidden?words.map(w=>w.replace(/[A-Za-z]/g,"•")).join(" "):picked.map(i=>words[i]).join(" ")} {!full&&"▱"}</div>
 {!full?<><div className="nr-tiles">{tiles.map(i=><button key={i} lang="en" disabled={picked.includes(i)} data-help={wrong&&words[i]===words[picked.length]} onClick={()=>{
 if(words[i]!==words[picked.length]){miss(true);return}
 miss(false);pick([...picked,i])
 }}>{words[i]}</button>)}</div>
 {wrong&&<small role="status">{t("Try the gold word.","Prueba la palabra dorada.")}</small>}
 <button onClick={()=>show(!model)}>{model?t("Hide example","Ocultar ejemplo"):t("Show example","Ver ejemplo")}</button>
 {model&&<p lang="en">{line}</p>}</>:<>
 <Voice key="reply" t={t} text={line} flight/>
 <button className="nr-memory" aria-pressed={hidden} onClick={()=>hide(!hidden)}>{hidden?t("👀 Check my reply","👀 Ver mi respuesta"):t("🧠 Hide it and say it","🧠 Oculta la frase y repítela")}</button>
 {level>=2&&<small>{t("Add a reason or a detail of your own.","Agrega una razón o un detalle propio.")}</small>}
 <button className="ac-main nr-send" onClick={()=>send(true)}>🎙 {t("I said it!","¡Ya lo dije!")} →</button>
 <button onClick={()=>send(false)}>{t("Reading only","Solo lectura")}</button></>}
 </div>
}
