import {useState} from "react";
import {questions,round,points,topics,type Level,type Topic,type Question} from "./chemistryChallenges";
import {useLabProgress} from "./useLabProgress";
import "./chemistryChallenge.css";
type Filter=Topic|"mixed";
type Difficulty=Level|"all";
type Result={q:Question;choice:number;hint:boolean;earned:number};
const icons:Record<Filter,string>={mixed:"🚀",symbols:"🔤",atoms:"⚛️",families:"🧭",detective:"🔎",molecules:"🧩",states:"🌡️",density:"⚓"};
const filters=["mixed",...Object.keys(topics)] as Filter[];
export default function ChemistryChallenge({es,reveal}:{es:boolean;reveal:(n:number)=>void}){
 const t=(a:string,b:string)=>es?b:a,l=+es;
 const {progress,keep,saved}=useLabProgress();
 const collection=progress.stickers??{pictures:[],atoms:[],symbols:[],quiz:[]};
 const mastered=(collection.quiz??[]).filter(id=>questions.some(q=>q.id===id));
 const [topic,setTopic]=useState<Filter>("mixed"),[difficulty,setDifficulty]=useState<Difficulty>(1),[length,setLength]=useState(10);
 const [deck,setDeck]=useState<Question[]>([]),[results,setResults]=useState<Result[]>([]),[hint,setHint]=useState(false);
 const [stage,setStage]=useState<"setup"|"play"|"done">("setup");
 const [streak,setStreak]=useState(0),[best,setBest]=useState(0);
 const q=deck[results.length],last=results.at(-1);
 const [answered,setAnswered]=useState(false);
 const current=answered?last?.q:q;
 const score=results.reduce((sum,r)=>sum+r.earned,0);
 const correct=results.filter(r=>r.choice===r.q.correct).length;
 const missed=results.filter(r=>r.choice!==r.q.correct||r.hint).map(r=>r.q);
 const eligible=questions.filter(q=>(topic==="mixed"||q.topic===topic)&&(difficulty==="all"||q.level===difficulty)).length;
 const name=(f:Filter)=>f==="mixed"?t("Mixed mission","Misión mixta"):topics[f][l];
 function start(list:Question[]){
  if(!list.length)return;
  setDeck(list);setResults([]);setHint(false);setAnswered(false);setStreak(0);setBest(0);setStage("play");
 }
 function choose(choice:number){
  if(!q||answered)return;
  const right=choice===q.correct,chain=right&&!hint?streak+1:0;
  setStreak(chain);setBest(Math.max(best,chain));
  setResults([...results,{q,choice,hint,earned:points(chain,hint,q.level,right)}]);setAnswered(true);
  if(right&&!hint&&!mastered.includes(q.id))keep({stickers:{...collection,quiz:[...mastered,q.id]}});
 }
 function next(){
   if(results.length===deck.length){setStage("done");return;}
   setHint(false);setAnswered(false);
 }
 return <section className="cq" aria-label={t("Chemistry challenge academy","Academia de retos de química")}>
  <header className="cq-hero">
   <div><span className="cq-kicker">⚛ {t("Nico’s chemistry academy","Academia de química de Nico")}</span><h2>{t("Element Explorer","Explorador de elementos")}</h2><p>{t("Train your science brain. Solve mysteries, master the elements and build your personal record.","Entrena tu mente científica. Resuelve misterios, domina los elementos y supera tu récord.")}</p></div>
   <div className="cq-medal" aria-hidden="true">⚗️</div>
  </header>
  <div className="cq-stats"><div><b>{mastered.length}/{questions.length}</b><span>{t("Mastered","Dominadas")}</span></div><div><b>{Math.floor(mastered.length/10)+1}</b><span>{t("Explorer rank","Rango explorador")}</span></div><div><b>{score}</b><span>{t("Mission points","Puntos de misión")}</span></div></div>
  <progress className="cq-progress" value={mastered.length} max={questions.length} aria-label={t("Overall mastery","Dominio total")}/>
  {stage==="setup"?<>
   <h3>{t("Choose your mission","Elige tu misión")}</h3>
   <div className="cq-topics" role="group" aria-label={t("Question topic","Tema de preguntas")}>{filters.map(f=><button key={f} type="button" aria-pressed={topic===f} onClick={()=>setTopic(f)}><span aria-hidden="true">{icons[f]}</span><b>{name(f)}</b><small>{questions.filter(q=>f==="mixed"||q.topic===f).length} {t("questions","preguntas")}</small></button>)}</div>
   <div className="cq-settings"><fieldset><legend>{t("Difficulty","Dificultad")}</legend><div>{([1,2,3,"all"] as const).map((v,i)=><button type="button" key={v} aria-pressed={difficulty===v} onClick={()=>setDifficulty(v)}>{[t("Starter","Inicial"),t("Explorer","Explorador"),t("Expert","Experto"),t("All","Todas")][i]}</button>)}</div></fieldset>
   <fieldset><legend>{t("Mission length","Duración de misión")}</legend><div>{[5,10,20].map(v=><button type="button" key={v} aria-pressed={length===v} onClick={()=>setLength(v)}>{v}</button>)}</div></fieldset></div>
   <button className="cq-launch" type="button" disabled={!eligible} onClick={()=>start(round(topic,difficulty,length,mastered,Date.now()))}>{eligible?t("Start mission","Iniciar misión")+" · "+Math.min(length,eligible)+" "+t("questions","preguntas"):t("No questions at this level. Choose another level.","No hay preguntas en este nivel. Elige otro.")} →</button>
   <details className="cq-rules"><summary>{t("How points and mastery work","Cómo funcionan los puntos y el dominio")}</summary><p>{t("Earn 10, 20 or 30 points for a correct answer depending on difficulty, plus up to 20 combo points. A correct answer with a hint earns 5 points. Wrong answers never subtract points. Only correct, unassisted answers count toward your saved mastery. Missions prefer questions you haven't mastered yet.","Gana 10, 20 o 30 puntos por respuesta correcta según dificultad, más hasta 20 puntos de combo. Una respuesta correcta con pista vale 5 puntos. Los errores nunca restan puntos. Solo las respuestas correctas sin pista cuentan para el dominio guardado. Las misiones priorizan las preguntas que aún no dominas.")}</p></details>
  </>:stage==="play"&&current?<div className="cq-arena">
   <div className="cq-round"><b>{icons[current.topic]} {name(current.topic)}</b><span>{answered?results.length:results.length+1}/{deck.length} · 🔥 {streak} {t("combo","combo")}</span></div>
   <progress className="cq-progress" value={results.length} max={deck.length} aria-label={t("Mission progress","Progreso de misión")}/>
   <div className="cq-prompt"><span>{t("Level","Nivel")} {current.level}</span><h3>{current.prompt[l]}</h3></div>
   <div className="cq-answers">{current.choices.map((choice,i)=><button type="button" key={i} disabled={answered} data-chem-answer={i} data-result={answered?(i===current.correct?"correct":last?.choice===i?"wrong":""):""} onClick={()=>choose(i)}><span>{["A","B","C","D"][i]}</span>{choice[l]}</button>)}</div>
   {!answered?<><button className="cq-hint" type="button" onClick={()=>setHint(true)} disabled={hint}>💡 {t("Get a hint","Ver pista")}</button>{hint&&<p className="cq-feedback" role="status">{current.hint[l]}</p>}</>:<div className="cq-feedback" role="status"><strong>{last?.choice===current.correct?t("Excellent!","¡Excelente!")+" +"+last.earned+" "+t("points","puntos"):t("Good try! Here’s the science.","¡Buen intento! Aquí está la ciencia.")}</strong><p>{current.why[l]}</p></div>}
   <div className="cq-actions"><button type="button" onClick={()=>setStage("setup")}>{t("End mission","Terminar misión")}</button>{answered&&<button className="cq-launch" type="button" onClick={next}>{results.length===deck.length?t("See results","Ver resultados"):t("Next question","Siguiente pregunta")} →</button>}</div>
  </div>:stage==="done"?<div className="cq-complete">
   <div className="cq-trophy" aria-hidden="true">{correct===deck.length?"🏆":"🌟"}</div><h3>{t("Mission complete!","¡Misión completa!")}</h3><p>{correct===deck.length?t("Perfect score!","¡Puntuación perfecta!"):t("Every question makes you a stronger scientist.","Cada pregunta te hace mejor científico.")}</p>
   <div className="cq-stats"><div><b>{score}</b><span>{t("Points","Puntos")}</span></div><div><b>{correct}/{deck.length}</b><span>{t("Correct","Correctas")}</span></div><div><b>{best}</b><span>{t("Best combo","Mejor combo")}</span></div></div>
   {missed.length>0&&<button className="cq-launch" type="button" onClick={()=>start(missed)}>{t("Review tricky questions","Repasar preguntas difíciles")} · {missed.length} →</button>}
   <button className="cq-launch" type="button" onClick={()=>setStage("setup")}>{t("Choose another mission","Elegir otra misión")} →</button>
   <details className="cq-report"><summary>{t("Review all answers","Repasar todas las respuestas")}</summary>{results.map(r=><article key={r.q.id}><b>{r.choice===r.q.correct?"✓":"↻"} {r.q.prompt[l]}</b><p>{t("Answer: ","Respuesta: ")}{r.q.choices[r.q.correct][l]} · {r.q.why[l]}</p>{r.q.element&&<button type="button" onClick={()=>reveal(r.q.element!)}>{t("Explore element","Explorar elemento")} →</button>}</article>)}</details>
  </div>:null}
  <small className="cq-note">{saved?t("Mastery is saved to this player’s profile. Mission points are for this round.","El dominio se guarda en el perfil. Los puntos corresponden a esta misión."):t("Mastery is available in this practice session. Mission points are for this round.","El dominio está disponible en esta sesión. Los puntos corresponden a esta misión.")}</small>
 </section>;
}
