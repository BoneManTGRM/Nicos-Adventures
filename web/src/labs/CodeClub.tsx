import {useLayoutEffect,useRef,useState} from "react";
import {levels,levelOrder,stories} from "./englishTrail";
import Voice from "./EnglishSound";
import "./secretCodes.css";
import stars from "../assets/atlas/nl-nico-stars.webp";
import sound from "../assets/atlas/nl-nico-sound.webp";
import moon from "../assets/atlas/nl-nico-moon.webp";
import water from "../assets/atlas/nl-nico-water.webp";
import creature from "../assets/atlas/nl-nico-creature.webp";
import light from "../assets/atlas/nl-nico-light.webp";
import plants from "../assets/atlas/nl-nico-plants.webp";
import camera from "../assets/atlas/nl-nico-camera.webp";
import clouds from "../assets/atlas/nl-nico-clouds.webp";
import globe from "../assets/atlas/nl-nico-globe.webp";
import planet from "../assets/atlas/nl-nico-planet.webp";
const codeArt=[stars,sound,moon,water,creature,light,plants,camera,clouds,globe,planet];
type Translate=(en:string,mx:string)=>string;
// Rows follow the four stories for each level in englishTrail.
// Question | key | distractors | spelling | hints | chunks | speaking
const codeDeck=`Where is Sam?|in a bag|on a bed|in a box|bag|You carry things in it.|Sirve para llevar cosas.|My/cat/is/here.|Where is your toy?
Who gets the other apple?|Dad|Mum|Sam|two|One and one make this number.|Uno más uno dan este número en inglés.|I/like/red/apples.|What fruit do you like?
What did Mum give me?|boots|socks|a hat|boots|Wear these to splash in puddles.|Te las pones para pisar charcos.|My/boots/are/blue.|What colour are your shoes?
What can I fly?|a kite|a boat|a car|kite|A toy on a string in the sky.|Un juguete que vuela con un hilo.|The/kite/is/green.|What else can fly?
Where did I find it?|by the pool|in the office|at a bus stop|glove|It covers one hand.|Cubre una mano.|I/found/a/red/glove.|What could you lose at a pool?
Why did we change our plan?|The train was full.|The bus was full.|We missed the train.|train|It travels on rails.|Viaja por las vías.|We/took/the/bus/instead.|How do you get to school?
What goes into the bowl?|pears|peaches|peas|bowl|A round dish for fruit.|Un recipiente redondo para fruta.|Wash/the/pears/before/cutting/them.|How do you make a fruit salad?
When does the game begin?|four o’clock|half past three|half past four|early|The opposite of late.|Lo contrario de tarde.|Please/come/early/for/the/match.|Invite a friend to a game.
What is the normal delivery day?|Friday|Thursday|Saturday|boat|It carries things across water.|Lleva cosas por el agua.|The/boat/arrived/a/day/late.|What might delay a boat?
What did I imagine at first?|a bear|a wolf|a storm|bear|A big animal that may sleep through winter.|Un animal grande que puede dormir todo el invierno.|Dad/was/snoring/in/the/tent.|Make up a funny noise in a tent.
Which robot had the most speed?|Blue|Gold|They tied.|gate|A point the racers must go through.|Un paso que deben cruzar los corredores.|Blue/forgot/to/pass/through/a/gate.|What rule would you add to a robot race?
Which way should I go at the bench?|left|right|straight ahead|pond|A small area of water.|Un estanque pequeño.|Walk/past/the/pond/and/turn/left.|Give directions to your favourite place.
When does the main pool open today?|from midday|from six tonight|from early morning|noon|Another word for midday.|Otra palabra para mediodía.|The/main pool/opens/at/noon.|Explain when a friend should arrive.
What can the club lend you?|a bike|a helmet|both items|spare|An extra one you can lend.|Uno extra que puedes prestar.|They/have/no/spare/helmets.|Ask to borrow something politely.
Where will the guitar players meet now?|room six|the hall|room four|hall|The large room used for drums.|El salón grande donde tocan la batería.|Guitar practice/has moved/to/another room.|Leave a message about a new meeting place.
What is the book limit?|six|two|eight|books|You read these.|Los lees.|You/can borrow/more books/than films.|Which film would you borrow and why?
What would catching the train have required?|running|buying new tickets|changing trains|overnight|Until the next day.|Hasta el día siguiente.|If we had run,/we could have/caught/the train.|Would you have stayed? Give a reason.
How did the speaker rate the presenter?|very highly|quite poorly|as too loud|presenter|The person hosting the show.|La persona que conduce el programa.|The presenter/was hard/to hear/over the music.|Give the producer a suggestion.
What used to happen every day?|feeding birds|buying plants|counting nests|grow|What gardeners help plants do.|Lo que hacen las plantas al desarrollarse.|I/used to/feed/the birds/every day.|Describe a habit you have changed.
When did the team notice the problem?|after filming the ending|before filming began|while planning the ending|sound|What a microphone captures.|Lo que capta un micrófono.|By then,/we had/already filmed/the ending.|Suggest a way to tell a story without sound.
What did the organisers initially expect people to value?|saving money|meeting neighbours|learning to teach|savings|Money kept by spending less.|Dinero que conservas al gastar menos.|The organisers/had underestimated/the appeal/of company.|Suggest a way of measuring community spirit.
What changed the speaker’s view?|first-hand experience|a sales report|a local petition|cycling|Travelling by bike.|Desplazarse en bicicleta.|A month/of cycling/changed/my perspective.|Make a case for a car-free street.
What makes the comment sound surprising?|Being unobtrusive is a compliment.|The actor missed a cue.|The production was cancelled.|praise|Words expressing approval.|Palabras de aprobación.|The actor/blended in/so well/as to seem/familiar.|When might being unnoticed be an achievement?
When is the full schedule available?|in summer|in winter|all year round|timetable|A list of scheduled departures.|Una lista de horarios de salida.|The advertised frequency/is misleading/outside/the summer months.|Propose clearer wording for passengers.
What numerical change is explicitly reported?|a doubling|a modest drop|a return to historic levels|attendance|The number of people who went.|La cantidad de asistentes.|A twofold increase/need not/signal/a lasting revival.|Name another figure needed to judge the claim.
Whose shortcomings are freely discussed?|other people’s|the writer’s alone|the editor’s alone|frank|Open and direct in speech.|Que habla sin rodeos.|The diarist’s/candour/appears/to be/selective.|Explain the irony in the remark.
What is the speaker’s position on flexibility itself?|conditional approval|outright rejection|unqualified enthusiasm|provided|A conjunction meaning on condition that.|Conjunción que significa con tal de que.|Flexibility/is welcome/only if/boundaries are respected.|Set a reasonable boundary for work messages.
What makes this specimen unusual?|its survival|its exact location|its recorded height|exception|Something outside the usual pattern.|Algo que se aparta de la norma.|Survival itself/makes/the specimen/unrepresentative.|Give another example of survival bias.
What would the speaker welcome?|an unplanned imperfection|an even smoother delivery|a shorter introduction|hesitation|A pause suggesting uncertainty.|Una pausa que sugiere duda.|Even the pauses/seem/too calculated/to convince.|Imitate two ways of delivering the same line.
What does the repeated question about ownership imply?|Memories compete.|The square has no owner.|Restoration is impossible by law.|restoring|Returning something to an earlier state.|Devolver algo a su estado anterior.|Whose version/of the past/should prevail/in a restoration?|Defend preserving a market over a façade.
What benefit of precision is explicitly conceded?|emotional comfort|greater accuracy|lower cost|reassuring|Helping to dispel anxiety.|Que ayuda a calmar la inquietud.|Precision/can lend/false authority/to an estimate.|Explain the difference between precision and certainty.
How was consensus obtained?|by deferring contentious matters|by taking a majority vote|by resolving every objection|unanimity|Complete agreement among a group.|Acuerdo total dentro de un grupo.|By shelving/the disputed items,/the committee/secured consensus.|Deliver a gently ironic report of the meeting.
What is in the speaker’s lunch?|soup|rice|salad|spoon|Use this to eat soup.|La usas para comer sopa.|Could/I/borrow/your/spoon?|Ask a friend for a different utensil.
Where was the instrument found?|behind the stage|under the piano|inside a cupboard|drum|An instrument you hit.|Instrumento que golpeas para tocarlo.|The teacher/found/a drum/behind the stage.|Tell a friend where you left a guitar.
Which day is usual for tennis?|Tuesday|Thursday|Saturday|week|Seven days make one.|Siete días forman una.|I/usually play/tennis/on Tuesdays.|Say when you usually play a sport.
What will the club draw?|the Moon|the Sun|a planet|paper|You can draw on it.|Puedes dibujar en él.|We/need/a pencil/to draw/the Moon.|Describe what you see in the sky.
What was the original ambition?|taking photographs|editing the paper|interviewing the team|editor|The person who decides what gets published.|Quien decide qué se publica.|I/had planned/to work/as a photographer.|Ask a player about the match.
How much was spent on materials?|twenty pounds|thirty pounds|fifty pounds|materials|Supplies used to make something.|Recursos para fabricar algo.|We/spent/twenty pounds/on supplies.|Explain how you worked out the cost.
Which feeling came first?|disappointment|relief|amusement|hero|The main character in this story.|El protagonista de esta historia.|Losing/made/the story/more interesting.|Invent a happier ending and compare it.
What did the team have plenty of?|ideas|time|speakers|talking|What the same two people kept doing.|Lo que no dejaban de hacer dos personas.|Only/two people/dominated/the discussion.|Invite a quieter classmate to share an idea.
What did the judge explicitly admire?|the research|the timing|the relevance of the answer|research|Work done to gather reliable information.|Trabajo para reunir información fiable.|Their preparation/was impressive/despite/the irrelevant answer.|Offer one compliment and one suggestion.
What was the original aim of the badge?|encouraging walking|rewarding good driving|funding school buses|reward|Give recognition for an action.|Reconocer una acción con un premio.|The scheme/had little effect/on pupils/who already walked.|Suggest an incentive that would change a habit.
What received very little attention?|the model|the notebook|the failed attempts|barely|An adverb meaning hardly at all.|Adverbio que significa apenas.|The judges/were drawn/to the record/of failed experiments.|Describe something you learnt from a mistake.
What triggered the discovery?|a lighting failure|a missing musician|a change of script|lights|These went out during the rehearsal.|Se apagaron durante el ensayo.|Only when/the lights failed/did we appreciate/the music.|Describe a scene using only sounds.`.split("\n").map(row=>row.split("|"));
const codeWords = ["STAR","DRUM","MOON","WAVE","BIRD","LAMP","TREE","MASK","KITE","TEAM","ECHO"];
const codeActions = [
 ["Make a star with your arms. Say ‘I can shine!’","Forma una estrella con los brazos. Di ‘I can shine!’"],
 ["Tap a beat. Say one English word per tap.","Marca un ritmo. Di una palabra en inglés por golpe."],
 ["Imagine you land on the Moon. Describe your first step.","Imagina que llegas a la Luna. Describe tu primer paso en inglés."],
 ["Pretend you are at the beach. Invite a friend to swim.","Imagina que estás en la playa. Invita a alguien a nadar en inglés."],
 ["Tell a story from a bird’s point of view.","Cuenta una historia en inglés desde el punto de vista de un pájaro."],
 ["Sell an old lamp by telling its story.","Vende una lámpara vieja contando su historia en inglés."],
 ["Explain what a single tree cannot tell us about a forest.","Explica en inglés qué no nos puede decir un solo árbol sobre un bosque."],
 ["Describe a situation in which politeness masks disagreement.","Describe en inglés cómo la cortesía puede ocultar un desacuerdo."],
 ["Tell a friend how to fly a kite.","Dile a un amigo cómo volar un papalote en inglés."],
 ["Give your team a ten-second pep talk.","Anima a tu equipo en inglés durante diez segundos."],
 ["Repeat a line with two different emotions. What changes?","Repite una frase en inglés con dos emociones. ¿Qué cambia?"]
];
function codeProgress(key:string):Record<string,number>{
 try{
  const data=key && JSON.parse(localStorage.getItem(key)||"{}");
  if(data && typeof data==="object" && !Array.isArray(data))return data;
 }catch{/* Private browsing. */}
 return {};
}
function jumble(parts:string[]){
 const indices=parts.map((_,i)=>i);
 for(let i=indices.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));
  [indices[i],indices[j]]=[indices[j],indices[i]];
 }
 if(indices.every((x,i)=>parts[x]===parts[i]))indices.push(indices.shift()!);
 return indices;
}
export default function CodeClub({t,storage,leave}:{t:Translate;storage:string;leave:()=>void}){
 const key=storage?storage+".codes.1":"";
 const [record,save]=useState(()=>codeProgress(key));
 const stage=(i:number)=>Number.isInteger(record[i]) && record[i]>=0 && record[i]<=4?record[i]:0;
 const [mission,select]=useState(()=>Number.isInteger(record.last)&&record.last>=0&&record.last<codeDeck.length?record.last:0);
 const [replay,restart]=useState(false);
 const [part,setPart]=useState(()=>stage(mission));
 const [local,warn]=useState(!key);
 const top=useRef<HTMLDivElement>(null);
 const level=Math.floor(mission/4),word=codeWords[level];
 const won=(i:number)=>stage(i)===4;
 const total=codeDeck.filter((_,i)=>won(i)).length;
 const unlocked=word.split("").every((_,i)=>won(level*4+i));
 function store(next:Record<string,number>){
  save(next);
  if(key)try{localStorage.setItem(key,JSON.stringify(next))}catch{warn(true)}
 }
 useLayoutEffect(()=>{top.current?.scrollIntoView({block:"start"})},[mission,part]);
 function open(i:number,again=false){
  select(i);restart(again);setPart(again?0:stage(i));store({...record,last:i});
 }
 function next(){
  const n=part+1;
  if(!replay)store({...record,last:mission,[mission]:n});
  setPart(n);
 }
 const pending=[1,2,3].map(j=>level*4+(mission+j)%4).find(i=>!won(i));
 const following=levelOrder[(levelOrder.indexOf(level)+1)%levelOrder.length];
 const phases=[t("Listen","Escucha"),t("Spell","Deletrea"),t("Build","Ordena"),t("Speak","Habla")];
 return <div ref={top} className="nc-codes">
  <div className="nc-hdr">
   <img src={codeArt[level]} alt="" />
   <div><strong>{t("Nico’s Secret Codes","Códigos secretos de Nico")}</strong>
   <small>{t("Missions","Misiones")} · {total}/{codeDeck.length}</small></div>
  </div>
  <select aria-label={t("Code level","Nivel de códigos")} value={level} onChange={e=>{
   const base=Number(e.target.value)*4;open([base,base+1,base+2,base+3].find(i=>!won(i))??base);
  }}>{levelOrder.map(i=><option key={i} value={i}>{levels[i]} · {[0,1,2,3].filter(j=>won(i*4+j)).length}/4</option>)}</select>
  <div className="nc-locks">{word.split("").map((letter,j)=>{
   const i=level*4+j;
   return <button key={j} aria-label={t("Mission ","Misión ")+(j+1)+(won(i)?" ✓ "+letter:"")} aria-pressed={mission===i} onClick={()=>open(i)}>{won(i)?letter:"🔒 "+(j+1)}</button>
  })}</div>
  <article key={mission+"-"+part} className="ep-card nc-round">
  {part<4?<><small>{stories[mission].title} · {part+1}/4 · {phases[part]}</small>
   <CodeRound {...{t,mission,part,next}}/>
  </>:<>
   <h3 role="status">{unlocked?t("Code cracked! ","¡Código resuelto! ")+word:t("Letter found! ","¡Letra encontrada! ")+word[mission%4]}</h3>
   <p>{unlocked?t(codeActions[level][0],codeActions[level][1]):t("Collect all four letters to unlock a bonus challenge.","Consigue las cuatro letras para desbloquear un reto extra.")}</p>
   <button className="ep-next" onClick={()=>open(pending??following*4)}>{pending===undefined?t("Explore ","Explora ")+levels[following]:t("Next mission →","Siguiente misión →")}</button>
   <button onClick={()=>open(mission,true)}>{t("Play again","Jugar otra vez")}</button>
  </>}
  </article>
  <small>{local?t("Progress for this visit only.","Avance solo durante esta visita."):t("Progress saved on this device.","Avance guardado en este dispositivo.")}</small>
  <button onClick={leave}>{t("Back to my course","Volver a mi curso")}</button>
 </div>;
}
function CodeRound({t,mission,part,next}:{t:Translate;mission:number;part:number;next:()=>void}){
 const [question,answer,b,c,word,en,mx,line,say]=codeDeck[mission];
 const clip=stories[mission].audio;
 const pieces=part===0?[answer,b,c]:part===1?word.split(""):line.split("/");
 const [order]=useState(()=>jumble(pieces));
 const [picked,set]=useState<number[]>([]);
 const [wrong,miss]=useState(-1),[hint,help]=useState(false);
 const solved=part===0?picked.length===1:picked.length===pieces.length;
 const target=pieces[picked.length];
 const phrase=line.replaceAll("/"," ");
 function tap(i:number){
  if(solved||picked.includes(i))return;
  if(pieces[i]!==target){miss(i);return}
  set([...picked,i]);miss(-1);help(false);
 }
 if(part===3)return <>
  <h3 lang="en">{say}</h3>
  <p>{t("Say your answer out loud. No microphone needed.","Responde en inglés en voz alta. No necesitas micrófono.")}</p>
  <details><summary>{t("Read your sentence again","Vuelve a leer tu oración")}</summary><p lang="en">{phrase}</p></details>
  <button className="ep-next" onClick={next}>{t("I said it! Get my letter","¡Ya lo dije! Dame mi letra")}</button>
 </>;
 return <>
  {part===0?<><h3 lang="en">{question}</h3><Voice text={clip} t={t}/>
  <details><summary>{t("Read the clue","Leer la pista")}</summary><p lang="en">{clip}</p></details></>
  :<>
   <h3>{part===1?t("Spell the word","Forma la palabra"):t("Build the sentence","Arma la oración")}</h3>
   {part===1&&<><p>{t(en,mx)}</p><Voice text={clip} t={t}/></>}
   <div className="nc-line" lang="en" aria-live="polite">{pieces.map((v,i)=>i<picked.length?v:"＿").join(part===1?"":" ")}</div>
  </>}
  <div className={part===0?"nc-options":"nc-bank"}>
   {order.map(i=><button key={i} lang="en" disabled={solved||picked.includes(i)} onClick={()=>tap(i)}
    className={picked.includes(i)?"ep-good":wrong===i?"ep-wrong":""}>
    {picked.includes(i)?"✓ ":wrong===i?"↻ ":""}{pieces[i]}</button>)}
  </div>
  <div role="status">{solved?<strong>{t("You got it!","¡Muy bien!")}</strong>:wrong>=0?part===0?t("Listen again or read the clue.","Escucha de nuevo o lee la pista."):t("Try another tile.","Prueba con otra ficha."):""}</div>
  {solved?<><p lang="en">{part===0?clip:part===1?word:phrase}</p><button className="ep-next" onClick={next}>{t("Next →","Siguiente →")}</button></>:
  part>0&&<button onClick={()=>help(!hint)}>{hint?t("Next piece","Siguiente ficha")+" · "+target:t("Give me a hint","Dame una pista")}</button>}
 </>;
}

