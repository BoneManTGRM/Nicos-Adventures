import Academy from "./Academy";
import CodeClub from "./CodeClub";
import badge from "../assets/atlas/nl-nico-stars.webp";
import StudyPlan from "./StudyPlan";
import EnglishQuest from "./EnglishQuest";
import {useRef,useState} from "react";
import {useOptionalAppStore} from "../app/AppStoreContext";
import Voice from "./EnglishSound";
import {languageEvidence} from "../school/cambridgeLanguage";
import {levels,stories,levelOrder} from "./englishTrail";
import scenes from "./englishScenes.webp";
import "./englishPath.css";

const areas = [
 ["reading","Reading","Lectura",["The rock is safer because earlier…","First Paz… Then… Finally…","Pip is… The mouse is…","The music began when… It stopped when… In the end…","The ant might want… I think so because…","I noticed… That could mean…","Both stories show… Milo… Rita…"]],
 ["fluency","Read aloud","Lee en voz alta",["Tap once at each full stop. Try again without tapping.","Say the colour and the word socks in one breath.","Read the same words twice. Can I come? I can come.","Give each leaf its own sound. Which is louder?","Pause just before the surprise. Then let us hear it!","Use a short pause at a comma and a longer one at a full stop.","Say both jumps at the same speed. Now slow down for the change."]],
 ["writing","Writing","Escritura",["The trouble started when… My rescue plan is…","Trace b and d in the air. Which side is round?","Say the two parts slowly. Ro • bot. Cover the word and try again.","The cat is… Is the cat…? Watch out…!","At first… Suddenly… In the end…","In one ending I climb… In another I ask…","“Who’s there?” I asked. “It’s me,” said…"]],
 ["sentences","Sentences","Oraciones",["Today one cat… Today two cats… Yesterday they…","The frog dances in… Now it dances on…","The robot walks in the snow. The robot ___ in the snow.","Yesterday the fox… Then the fox…","Yesterday we… Today we… Tomorrow we will…","The robot reads before it dances. What happens first?","The fox takes a bow. It… The fox and the bear… They…"]],
 ["english","Listening · ESL","Comprensión auditiva",["I heard the word… I’ll point to…","Listen to the last two letters. What picture fits?","It has ears. It is the…","The ant eats… I know because…","Start here. Stop just beyond the shell.","First I went to… Then I went to…","The stage went away when… Milo moved to…"]],
 ["history","History","Historia",["First came… Much later… Last of all…","","They grew… They carried them by…","This tool helps people… Both of these sentences describe…","Circle the year. Now find the number next to seconds.","I can check… Someone else might disagree about…","The bell reminds us of… In 1810… By 1821…"]],
 ["creature","Instructions","Instrucciones",["","","","First choose… Next attach… Check that…"]]
] as const;
const primary=areas.flatMap(([lab,en,mx,cues])=>cues.flatMap((cue,i)=>{
 const task=languageEvidence(lab,i+1,lab==="english"?"english-as-a-second-language":"english");
 return cue && task ? [{lab,en,mx,cue,n:i+1,...task}] : [];
}));
type Translate=(en:string,mx:string)=>string;
type Marks=Record<string,"done"|"again">;
function readMarks(key:string):Marks{
 try{
  const obj=key && JSON.parse(localStorage.getItem(key)||"{}");
  if(obj && typeof obj==="object" && !Array.isArray(obj))return obj;
 }catch{/* Private browsing may block storage. */}
 return {};
}
export default function EnglishPath({es}:{es:boolean}){
 const id=useOptionalAppStore()?.profile.id;
 const storage=id?"nico.english.path.1."+id:"";
 return <Path key={storage} es={es} storage={storage}/>;
}
function Path({es,storage}:{es:boolean;storage:string}){
 const t:Translate=(a,b)=>es?b:a;
 const [tab,change]=useState(10),[story,pick]=useState(0),[step,go]=useState(0),[task,choose]=useState(0);
 const [marks,update]=useState(()=>readMarks(storage));
 const box=useRef<HTMLElement>(null);
 const skills=[t("Listen","Escucha"),t("Read","Lee"),t("Grammar","Gramática"),t("Write","Escribe"),t("Speak","Habla")];
 const level=Math.floor(story/4),item=stories[story],p=primary[task];
 const key=tab===1?"p"+task:String(story*5+step);
 function mark(value:"again"|"done",id=key){
  const next={...marks,[id]:value};update(next);
  if(storage)try{localStorage.setItem(storage,JSON.stringify(next))}catch{/* Session only. */}
 }
 const ids=stories.flatMap((_,i)=>skills.map((_,j)=>i*5+j));
 const queue=ids.filter(i=>marks[i]==="again");
 function jump(i:number){
  pick(Math.floor(i/5));go(i%5);change(0);
  if(box.current && box.current.getBoundingClientRect().top<0)box.current.scrollIntoView({block:"start"});
 }
 const count=(list:number[])=>list.filter(i=>marks[i]==="done").length;
 if(tab===10)return <section ref={box} className="ep-path">
 <Academy t={t} storage={storage} leave={()=>{change(5);box.current?.scrollIntoView({block:"start"})}} courses={<>
 <div className="ep-row">
 <button onClick={()=>{change(6);box.current?.scrollIntoView({block:"start"})}}>{t("Placement","Prueba de nivel")}</button>
 <button onClick={()=>{change(4);box.current?.scrollIntoView({block:"start"})}}>{t("★ Play","★ Jugar")}</button>
 </div>
 <StudyPlan tab={5} change={n=>{change(n);box.current?.scrollIntoView({block:"start"})}} active {...{t,Voice,storage,marks,jump}}/>
 </>}/></section>;
 return <section ref={box} className="ep-path">
 <header><h3>Cambridge English</h3><small>{t("Independent practice • Start with Starters or choose your level.","Práctica independiente • Empieza con Starters o elige tu nivel.")}</small></header>
 <div className="ep-row"><button aria-pressed={tab===5} onClick={()=>change(5)}>{t("My course","Mi curso")}</button><button aria-pressed={tab===6} onClick={()=>change(6)}>{t("Placement","Prueba de nivel")}</button><button aria-pressed={tab===4} onClick={()=>change(4)}>{t("★ Play","★ Jugar")}</button>{[t("Level practice","Por nivel"),t("Primary","Primaria"),t("Review","Repaso")+" ("+queue.length+")",t("Word lab ↓","Palabras ↓")].map((label,i)=>
 <button key={i} aria-pressed={tab===i} onClick={()=>{
  change(i);if(i===3)box.current?.nextElementSibling?.scrollIntoView({block:"center"});
 }}>{label}</button>)}</div>
 {(tab===5||tab===4||tab===6)&&<button type="button" className="nc-launch ac-launch" onClick={()=>change(10)}>
 <img src={badge} alt=""/><span>{t("Nico’s English Academy","Academia de inglés de Nico")}<small>{t("270 stories · Lessons & questions","270 historias · Lecciones y preguntas")}</small></span><b>→</b></button>}

 {(tab===5||tab===4)&&<button type="button" className="nc-launch" onClick={()=>change(9)}>
  <img src={badge} alt=""/><span>{t("Nico’s Secret Codes","Códigos secretos de Nico")}
  <small>{t("44 missions · Find the hidden words","44 misiones · Descubre las palabras secretas")}</small></span><b aria-hidden="true">→</b>
 </button>}
 {tab===9&&<CodeClub {...{t,storage}} leave={()=>{change(5);box.current?.scrollIntoView({block:"start"})}}/>}
 <StudyPlan tab={tab} change={change} active={tab===5} {...{t,Voice,storage,marks,jump}}/>
 {tab===4&&<EnglishQuest t={t} Voice={Voice} marks={marks} award={id=>mark("done",id)} lesson={i=>jump(i*20)}/>}
 {tab===0&&<>
 <select aria-label={t("Level","Nivel")} value={level} onChange={e=>jump(+e.target.value*20)}>
 {levelOrder.map(i=><option key={i} value={i}>{levels[i]} · {count(ids.slice(i*20,i*20+20))}/20</option>)}</select>
 <div className="ep-titles" lang="en">{stories.slice(level*4,level*4+4).map((s,i)=>
 <button key={i} aria-pressed={i===story%4} onClick={()=>jump(level*20+i*5)}>
 {count(ids.slice(level*20+i*5,level*20+i*5+5))===5?"✓ ":i+1+". "}{s.title}</button>)}</div>
 <div className="ep-row">{skills.map((label,i)=><button key={i} aria-pressed={i===step} onClick={()=>go(i)}>
 {marks[story*5+i]==="done"?"✓ ":marks[story*5+i]==="again"?"↻ ":""}{label}</button>)}</div>
 <article key={key} className={level===0?"ep-picture":""}>
 {level===0&&<div role="img" aria-label={t(["Cat in a schoolbag","Fruit stall","Jumping in rain","Flying a kite"][story],["Gato en la mochila","Puesto de fruta","Saltando bajo la lluvia","Volando un papalote"][story])} style={{backgroundImage:"url("+scenes+")",backgroundPosition:(story%2?"right":"left")+" "+(story<2?"top":"bottom")}}/>}
 <div className="ep-card"><small>{step+1}/5 · {skills[step]}</small>
 {step<3?<Quiz item={item} story={story} step={step} t={t} mark={mark}/>:<Create item={item} writing={step===3} t={t} mark={mark}/>}
 {marks[key]==="done"&&<button className="ep-next" onClick={()=>{
 if(step===4 && story%4===3)change(2);else jump(story*5+step+1);
 }}>{step<4?t("Next skill →","Siguiente habilidad →"):story%4===3?t("See progress","Ver avance"):t("Next story →","Siguiente historia →")}</button>}</div>
 </article></>}
 {tab===1&&<>
 <small>{t("Choose an activity. Try it in English with a partner.","Elige una actividad. Hazla en inglés con alguien.")} · {primary.filter((_,i)=>marks["p"+i]==="done").length}/{primary.length}</small>
 <select value={task} aria-label={t("Primary activity","Actividad de primaria")} onChange={e=>choose(+e.target.value)}>{primary.map((x,i)=>
 <option key={i} value={i}>{marks["p"+i]==="done"?"✓ ":""}{t(x.en,x.mx)} {x.n} · {x.goal[+es]}</option>)}</select>
 <article key={key}><div className="ep-card">
 <small>{p.syllabus} · {t("Stage","Etapa")} {p.stage} · {p.code}</small>
 <h3>{p.goal[+es]}</h3><p>{p.task[+es]}</p>
 {es&&<details><summary>Ver en inglés</summary><p lang="en">{p.task[0]}</p></details>}
 <Voice text={p.task[0]} t={t}/>
 <details><summary>{t("Help me start","Ayúdame a empezar")}</summary><p lang="en">{p.cue}</p></details>
 {p.lab==="english"?<button onClick={()=>change(3)}>{t("Open the word recordings below","Ver las grabaciones abajo")}</button>:
 <a href={"/?play=nico-labs&lab="+p.lab+"&lesson="+p.n+"&lang="+(es?"es-MX":"en")} target="_blank" rel="noreferrer">{t("Open companion lab ↗","Abrir laboratorio ↗")}</a>}
 <button className="ep-next" onClick={()=>{mark("done");choose((task+1)%primary.length)}}>{t("I tried it • Next","Lo intenté • Siguiente")}</button></div></article></>}
 {tab===2&&<article><div className="ep-card">
 <h3>{t("My practice","Mi práctica")}</h3>
 <p>{t("Questions solved","Preguntas resueltas")} · {count(ids.filter(i=>i%5<3))}/{stories.length*3}</p>
 <p>{t("Writing and speaking self-checks","Autoevaluaciones de escritura y habla")} · {count(ids.filter(i=>i%5>=3))}/{stories.length*2}</p>
 <small>{t("Practice only. This is not an exam result.","Solo práctica. No es un resultado de examen.")}</small>
 {queue.length===0&&<p>{t("No retries waiting.","No hay ejercicios pendientes de repaso.")}</p>}
 {queue.map(i=><button key={i} onClick={()=>jump(i)}>{stories[Math.floor(i/5)].title} · {skills[i%5]} ↻</button>)}
 {ids.some(i=>marks[i]!=="done")&&<button className="ep-next" onClick={()=>jump(ids.find(i=>marks[i]!=="done")??0)}>{t("Continue practice","Seguir practicando")}</button>}
 </div></article>}
 {tab===3&&<p>{t("Pick a word below. Hear it by itself, then in a story.","Elige una palabra abajo. Escúchala sola y después en una historia.")}</p>}
 <small>{t("Original activities • No official exam or certificate.","Actividades propias • Sin examen oficial ni certificado.")}</small>
 </section>;
}
type Activity={item:typeof stories[number];t:Translate;mark:(value:"again"|"done")=>void};
function Quiz({item,story,step,t,mark}:Activity&{story:number;step:number}){
 const [answer,set]=useState("");
 const choices=item.options[step],right=answer===choices[0];
 const offset=(story*7+step*2+Math.floor(story/3)+1)%3;
 return <>
 {step===0&&<><Voice text={item.audio} t={t}/><details><summary>{t("Show transcript","Mostrar texto")}</summary><p lang="en">{item.audio}</p></details></>}
 {step===1&&<p lang="en" className="ep-text">{item.text}</p>}
 <h3 lang="en">{item.questions[step]}</h3>
 {story<4&&<Voice text={item.questions[step].replace("___","blank")+" "+choices.slice(offset).concat(choices.slice(0,offset)).join(". ")} t={(a,b)=>a==="▶ Listen"?t("Hear choices","Oír opciones"):t(a,b)}/>}
 {choices.slice(offset).concat(choices.slice(0,offset)).map(x=><button lang="en" key={x} className={answer===x?right?"ep-good":"ep-wrong":""} disabled={right} onClick={()=>{set(x);mark(x===choices[0]?"done":"again")}}>{answer===x?(right?"✓ ":"↻ "):""}{x}</button>)}
 <div role="status">{answer&&<><strong>{right?t("You got it!","¡Muy bien!"):t("Look for the clue and try again.","Busca la pista e inténtalo de nuevo.")}</strong>
 <p lang="en">{[item.audio,item.text,item.rule][step]}</p></>}</div></>;
}
function Create({item,writing,t,mark}:Activity&{writing:boolean}){
 const [draft,edit]=useState(""),[check,show]=useState(false),[done,set]=useState(false);
 const prompt=writing?item.write:item.speak;
 return <>
 <h3 lang="en">{prompt}</h3><Voice text={prompt} t={t}/>
 {writing&&<details><summary>{t("Read again","Volver a leer")}</summary><p lang="en">{item.audio} {item.text}</p></details>}
 {writing?<><textarea lang="en" aria-label={t("My answer","Mi respuesta")} placeholder={t("Write in English…","Escribe en inglés…")} value={draft} onChange={e=>{edit(e.target.value);show(false);set(false)}}/>
 <small>{t("Your draft clears when you leave this activity.","Tu borrador se borra al salir de la actividad.")}</small></>:
 <p>{t("Say it aloud. No microphone needed.","Responde en voz alta. No necesitas micrófono.")}</p>}
 <button disabled={writing&&!draft.trim()} onClick={()=>show(true)}>{writing?t("Compare with an example","Comparar con un ejemplo"):t("I spoke • Check","Ya hablé • Revisar")}</button>
 {check&&<>{writing&&<p lang="en" className="ep-text">{item.model}</p>}
 <p>{writing?t("Did I answer the question and check my spelling? Other answers can work too.","¿Respondí y revisé la ortografía? Puede haber otras respuestas."):t("Did I answer in English? Could someone follow my words?","¿Respondí en inglés? ¿Se entendió lo que dije?")}</p>
 <div className="ep-row"><button onClick={()=>{mark("done");set(true)}}>{done?"✓ ":""}{t("Yes, I checked","Sí, revisé")}</button>
 <button onClick={()=>{mark("again");set(false);show(false)}}>{t("Try again","Volver a intentar")}</button></div></>}
 </>;
}
