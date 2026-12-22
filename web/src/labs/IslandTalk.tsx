import {useState} from "react";
import {mix,type T} from "./academyBank";
import {Hear,Mic} from "./AcademyAudio";
const scenes=[
 ["🥐","Bakery","Panadería","What would you like?","¿Qué se te ofrece?","Could I have #, please?","a roll|un bolillo;a muffin|un panquecito;a biscuit|una galleta;a cake|un pastel;a sandwich|un sándwich","What would you like to drink?","¿Qué quieres tomar?","Some #, please.","water|agua;milk|leche;orange juice|jugo de naranja;lemonade|limonada"],
 ["🚆","Train station","Estación de tren","Where are you going?","¿A dónde vas?","A ticket to #, please.","London|Londres;Oxford|Oxford;Cambridge|Cambridge;York|York;Bath|Bath","When would you like to travel?","¿Cuándo quieres viajar?","I'd like to leave #.","today|hoy;tomorrow|mañana;on Friday|el viernes;next week|la próxima semana"],
 ["🎾","Sports club","Club deportivo","Which activity would you like to try?","¿Qué actividad te gustaría probar?","I'd like to try #.","tennis|tenis;football|futbol;swimming|natación;taekwondo|taekwondo;basketball|basquetbol","When can you come?","¿Cuándo puedes venir?","I can come #.","before school|antes de la escuela;after lunch|después de comer;at four|a las cuatro;on Saturday|el sábado"],
 ["🎶","Band practice","Ensayo musical","Which instrument do you play?","¿Qué instrumento tocas?","I play the #.","piano|piano;drums|batería;guitar|guitarra;violin|violín;flute|flauta","How often do you practise?","¿Cada cuánto practicas?","I practise #.","every day|todos los días;twice a week|dos veces por semana;at weekends|los fines de semana;once a month|una vez al mes"],
 ["📚","Library","Biblioteca","What are you interested in?","¿Qué te interesa?","I'm looking for a book about #.","dinosaurs|dinosaurios;space|el espacio;volcanoes|volcanes;robots|robots;sharks|tiburones","Where will you read it?","¿Dónde lo vas a leer?","I'll read it #.","at home|en casa;in the park|en el parque;on the bus|en el camión;at school|en la escuela"],
 ["🎁","Gift shop","Tienda de regalos","Who is this present for?","¿Para quién es este regalo?","It's for my #.","dad|papá;mum|mamá;sister|hermana;brother|hermano;friend|amigo","Which colour would you like?","¿Qué color te gustaría?","Could I have the # one?","green|verde;red|rojo;blue|azul;purple|morado"],
 ["🏝️","Beach day","Día de playa","What shall we do?","¿Qué hacemos?","Let's #.","build a sandcastle|hacer un castillo de arena;fly a kite|volar un papalote;collect shells|juntar conchas;play volleyball|jugar voleibol;take pictures|tomar fotos","Who should we invite?","¿A quién invitamos?","Let's invite #.","our cousins|nuestros primos;our friends|nuestros amigos;my aunt|mi tía;my uncle|mi tío"],
 ["🧳","Lost property","Objetos perdidos","What have you lost?","¿Qué perdiste?","I've lost my #.","backpack|mochila;hat|sombrero;watch|reloj;coat|abrigo;ball|pelota","Where did you last see it?","¿Dónde lo viste por última vez?","It was #.","on a bench|en una banca;under a table|debajo de una mesa;near the gate|junto a la entrada;in a taxi|en un taxi"],
 ["🍦","Ice cream","Heladería","Which flavour would you like?","¿Qué sabor quieres?","I'd like # ice cream.","chocolate|chocolate;vanilla|vainilla;strawberry|fresa;mango|mango;coconut|coco","What would you like on top?","¿Qué le ponemos encima?","Could you add #?","sprinkles|chispitas;nuts|nueces;a cherry|una cereza;some honey|un poco de miel"],
 ["⛺","Camping","Campamento","What did you bring?","¿Qué trajiste?","I brought #.","a tent|una tienda de campaña;a torch|una linterna;a blanket|una cobija;a map|un mapa;a compass|una brújula","Where did you put it?","¿Dónde lo pusiste?","I put it #.","next to the tree|junto al árbol;inside the car|dentro del coche;on the grass|en el pasto;by the lake|junto al lago"]
];
export type Chats={scene?:number;done?:number[];retry?:number[]};
export function chat(id:number,step:number){
 const scene=scenes[Math.floor(id/20)],from=3+step*4;
 const index=step?Math.floor(id%20/5):id%5;
 const words=scene[from+3].split(";").map(s=>s.split("|"));
 const [en,mx]=words[index];
 const say=(i:number)=>scene[from+2].replace("#",words[i][0]);
 return {en,mx,ask:scene[from],hint:scene[from+1],answer:say(index),options:mix([say(index),say((index+1)%words.length),say((index+2)%words.length)],id*17+step)}
}
export default function IslandTalk({t,data={},save,leave}:{t:T;data?:Chats;save:(v:Chats)=>void;leave:()=>void}){
 const [id,choose]=useState(-1),[step,turn]=useState(0),[bad,miss]=useState<string[]>([]),[help,assist]=useState(false),[right,pass]=useState(false),[hint,show]=useState(false);
 const done=data.done||[],retry=data.retry||[],scene=data.scene??0;
 const ids=Array.from({length:20},(_,i)=>scene*20+i);
 function start(j:number){choose(j);assist(false);turn(0);miss([]);pass(false);show(false)}
 if(id<0)return <div className="il-panel"><button onClick={leave}>‹ {t("Map","Mapa")}</button><strong>{t("Talk around town","Habla en el pueblo")} · {done.length}/200</strong>
 <select aria-label={t("Conversation","Conversación")} value={scene} onChange={e=>save({...data,scene:+e.target.value})}>{scenes.map(([icon,en,mx],i)=><option key={i} value={i}>{icon} {t(en,mx)} · {done.filter(x=>Math.floor(x/20)===i).length}/20</option>)}</select>
 <p>{t("Pick a mission. Give two replies, then record your own voice if you like.","Elige una misión. Contesta dos veces y graba tu voz si quieres.")}</p>
 {retry.length>0&&<button onClick={()=>start(retry[0])}>↻ {t("Review","Repasar")} · {retry.length}</button>}
 <div className="il-row">{ids.map(j=><button key={j} onClick={()=>start(j)}>{retry.includes(j)?"↻ ":done.includes(j)?"✓ ":""}{t(chat(j,0).en,chat(j,0).mx)} · {t(chat(j,1).en,chat(j,1).mx)}</button>)}</div></div>;
 const q=chat(id,step),s=scenes[Math.floor(id/20)];
 function answer(a:string){
  if(a!==q.answer){miss([...bad,a]);assist(true);return}
  pass(true);
  if(step){
   const next=retry.filter(x=>x!==id);
   if(help)next.push(id);
   save({scene:Math.floor(id/20),done:Array.from(new Set([...done,id])),retry:next})
  }
 }
 const next=ids.find(i=>!done.includes(i));
 return <div className="il-panel">
 <button onClick={()=>start(-1)}>‹ {t("Conversations","Conversaciones")}</button>
 <strong>{s[0]} {t(s[1],s[2])} · {step+1}/2</strong>
 <small>{t("Your goal","Tu objetivo")} · {q.mx}</small>
 <p lang="en">{q.ask}</p><Hear t={t} lines={[q.ask]}/>
 {right?<><strong role="status">✓ {q.answer}</strong><Hear t={t} lines={[q.answer]}/>
 <button className="il-play" onClick={()=>{if(step)start(next??-1);else{turn(1);pass(false);miss([]);show(false)}}}>{step?t("Next mission","Siguiente misión"):t("Keep talking","Sigue hablando")} →</button>
 <details><summary>{t("Record and compare","Graba y compara")}</summary><Mic t={t}/></details></>:<>
 {q.options.map(a=><button key={a} disabled={bad.includes(a)} onClick={()=>answer(a)} lang="en">{a}</button>)}
 {bad.length>0&&<small role="status">{t("Check your goal and try again.","Revisa tu objetivo e intenta de nuevo.")}</small>}
 {hint?<p>{q.hint} · {q.en}</p>:<button onClick={()=>{show(true);assist(true)}}>💡 {t("Hint","Pista")}</button>}</>}
 </div>
}
