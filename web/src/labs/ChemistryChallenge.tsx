import {useState} from "react";
import {questions,round,points,topics,type Level,type Topic,type Question} from "./chemistryChallenges";
import {useLabProgress} from "./useLabProgress";
import "./chemistryChallenge.css";
type Filter=Topic|"mixed";
type Difficulty=Level|"all";
type Result={q:Question;choice:number;hint:boolean;earned:number};
const icons:Record<Filter,string>={mixed:"🚀",symbols:"🔤",atoms:"⚛️",families:"🧭",detective:"🔎",molecules:"🧩",states:"🌡️",density:"⚓",ions:"🧲",orbitals:"🌌",moles:"⚖️",reactions:"🧪"};
const filters=["mixed",...Object.keys(topics)] as Filter[];
const guide:Record<Filter,readonly [string,string]>= {
 mixed:["Start with five questions. Try hints, then review anything you missed. Move up a level when it feels easy.","Empieza con cinco preguntas. Usa pistas y repasa los errores. Sube de nivel cuando te resulte fácil."],
 symbols:["A symbol is an element’s short name. The first letter is uppercase; any second letter is lowercase. Example: O is oxygen.","Un símbolo es el nombre corto de un elemento. La primera letra es mayúscula; la segunda, si existe, es minúscula. Ejemplo: O es oxígeno."],
 atoms:["An atomic number tells you how many protons are in an atom. Neutral atoms have equal numbers of protons and electrons. Electrons occupy energy levels, not fixed tracks.","El número atómico indica cuántos protones tiene un átomo. En un átomo neutro hay igual número de protones y electrones. Los electrones ocupan niveles de energía, no pistas fijas."],
 families:["The periodic table is like a map: rows are periods, columns are groups. Elements in many groups share chemical patterns.","La tabla periódica es como un mapa: las filas son períodos, las columnas son grupos. Los elementos de muchos grupos comparten patrones químicos."],
 detective:["Elements are everywhere, from carbon in pencils to silicon in chips. Use clues and the periodic table to identify a mystery element.","Los elementos están por todas partes, del carbono en lápices al silicio en chips. Usa pistas y la tabla para descubrir un elemento misterioso."],
 molecules:["A formula is a recipe for counting atoms: H₂O means two H and one O, making three atoms. A coefficient multiplies the whole formula.","Una fórmula es una receta para contar átomos: H₂O significa dos H y un O, tres átomos. Un coeficiente multiplica toda la fórmula."],
 states:["Temperature changes particle motion. At a given pressure, melting and boiling points separate states. Our virtual values are rounded.","La temperatura cambia el movimiento de partículas. A una presión dada, los puntos de fusión y ebullición separan los estados. Los valores virtuales son redondeados."],
 density:["Density is mass divided by volume. A sealed box with less average density than water floats in our model.","La densidad es masa dividida entre volumen. Una caja cerrada con menor densidad promedio que el agua flota en nuestro modelo."],
 ions:["An isotope changes neutron count, not element identity. An ion changes electron count. Neutrons = mass number − protons; electrons = protons − signed charge. Advanced: weighted isotope averages help calculate atomic mass.","Un isótopo cambia la cantidad de neutrones, no la identidad del elemento. Un ion cambia el número de electrones. Neutrones = número másico − protones; electrones = protones − carga con signo. Avanzado: los promedios ponderados de isótopos ayudan a calcular la masa atómica."],
 orbitals:["Orbitals are probability regions, not paths. Each holds at most two electrons. Subshell capacities: s = 2, p = 6, d = 10, f = 14. Across a period, radius generally decreases and ionization energy increases; exceptions matter.","Los orbitales son regiones de probabilidad, no pistas. Cada uno admite hasta dos electrones. Capacidades: s = 2, p = 6, d = 10, f = 14. A lo largo de un período el radio suele disminuir y la energía de ionización aumentar; existen excepciones."],
 moles:["A mole is a counting unit: about 6.022 × 10²³ specified particles. Mass (g) = amount (mol) × molar mass (g/mol). Concentration (mol/L) = amount ÷ solution volume in liters.","Un mol es una unidad de conteo: aproximadamente 6.022 × 10²³ partículas especificadas. Masa (g) = cantidad (mol) × masa molar (g/mol). Concentración (mol/L) = cantidad ÷ volumen de disolución en litros."],
 reactions:["Chemical equations conserve atoms. The coefficients give mole ratios. Example: 2 H₂ + O₂ → 2 H₂O means one mole of O₂ can form two moles of H₂O if enough H₂ is present. All calculations are virtual, not instructions for experiments.","Las ecuaciones químicas conservan átomos. Los coeficientes indican proporciones molares. Ejemplo: 2 H₂ + O₂ → 2 H₂O significa que un mol de O₂ puede formar dos moles de H₂O si hay suficiente H₂. Todos los cálculos son virtuales, no instrucciones de laboratorio."]
};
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
   <div><span className="cq-kicker">⚛ {t("Nico’s chemistry academy","Academia de química de Nico")}</span><h2>{t("Element Explorer","Explorador de elementos")}</h2><p>{t("Explore at your own pace, from your first atom to college chemistry. Solve mysteries and build your personal record.","Explora a tu ritmo, desde tu primer átomo hasta química universitaria. Resuelve misterios y supera tu récord.")}</p></div>
   <div className="cq-medal" aria-hidden="true">⚗️</div>
  </header>
  <div className="cq-stats"><div><b>{mastered.length}/{questions.length}</b><span>{t("Mastered","Dominadas")}</span></div><div><b>{Math.floor(mastered.length/10)+1}</b><span>{t("Explorer rank","Rango explorador")}</span></div><div><b>{score}</b><span>{t("Mission points","Puntos de misión")}</span></div></div>
  <progress className="cq-progress" value={mastered.length} max={questions.length} aria-label={t("Overall mastery","Dominio total")}/>
  {stage==="setup"?<>
   <h3>{t("Choose your mission","Elige tu misión")}</h3>
   <div className="cq-topics" role="group" aria-label={t("Question topic","Tema de preguntas")}>{filters.map(f=><button key={f} type="button" aria-pressed={topic===f} onClick={()=>setTopic(f)}><span aria-hidden="true">{icons[f]}</span><b>{name(f)}</b><small>{questions.filter(q=>f==="mixed"||q.topic===f).length} {t("questions","preguntas")}</small></button>)}</div>
   <details className="cq-guide" key={topic} open={difficulty===1}><summary>📖 {t("Learn first","Aprende primero")} · {name(topic)}</summary><p>{guide[topic][l]}</p></details>
   <div className="cq-settings"><fieldset><legend>{t("Difficulty","Dificultad")}</legend><div>{([1,2,3,"all"] as const).map((v,i)=><button type="button" key={v} aria-pressed={difficulty===v} onClick={()=>setDifficulty(v)}>{[t("Starter","Inicial"),t("Explorer","Explorador"),t("Advanced","Avanzado"),t("All","Todas")][i]}</button>)}</div></fieldset>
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
