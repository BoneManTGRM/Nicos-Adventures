import { createBoard, movePaddle, serve, step } from "./physics";
import { makeQuestion, topics, type Question } from "./questions";
import { painter } from "./paint";
import { chimes } from "./audio";
import { icon, trio } from "./icons";
import { progress } from "./progress";

const get = (id:string) => document.getElementById(id)!;
const canvas = get("board") as HTMLCanvasElement;
const overlay = get("overlay");
const locale = (window as Window & {
  NicoLocale?: { language:string; choose:(next:string)=>void };
}).NicoLocale;
let es = (locale?.language ?? new URLSearchParams(location.search).get("lang"))?.startsWith("es") ?? false;
const t = (en:string, mx:string) => es ? mx : en;
const book = progress();
const sound = chimes(()=>book.muted);
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const paint = painter(canvas, reduce);
const keys = new Set<string>();

type Phase = "ready" | "flying" | "crystal" | "quiz" | "resume" | "won" | "lost";
type Panel = "pause" | "help" | "levels" | null;
let phase:Phase = "ready", panel:Panel = null;
let level = Math.min(book.records.length + 1, topics.length);
let board = createBoard(level);
let lives=3, gems=0, stars=0, score=0, delay=0;
let question:Question, solved=false, saved=true;
let mistakes = new Set<number>();

function start(n:number) {
  if (n<1 || n>Math.min(book.records.length+1, topics.length)) return;
  level=n;
  lives=3;
  gems=stars=score=0;
  phase="ready";
  panel=null;
  board=createBoard(level);
  paint.reset();
  render();
}

function launch() {
  if (phase!=="ready" || panel) return;
  serve(board);
  phase="flying";
  sound(440,660);
  render();
}
function showPanel(next:Panel) {
  if (next && (phase==="flying" || phase==="resume")) {
    phase="resume";
    delay=0.85;
  }
  panel=next;
  render();
}
function ask() {
  phase="quiz";
  question=makeQuestion(level,gems);
  mistakes.clear();
  solved=false;
  render();
}
function answer(n:number) {
  if (phase!=="quiz" || panel || solved || mistakes.has(n) || !question.choices.includes(n)) return;
  if (n!==question.answer) {
    mistakes.add(n);
    sound(294,247);
  } else {
    solved=true;
    gems++;
    score+=100;
    if (!mistakes.size) {
      stars++;
      score+=150;
      board.paddle.w+=14;
      movePaddle(board,board.paddle.x);
    }
    if (gems===3) saved=book.finish(level,stars,score);
    sound(523,659,784,1047);
  }
  render();
  if (solved && !reduce.matches) confetti();
}
function advance() {
  if (!solved || phase!=="quiz" || panel) return;
  if (gems===3) {
    phase="won";
    sound(523,659,784,1047,1319);
  } else {
    phase="resume";
    delay=0.85;
  }
  render();
}
function confetti() {
  for (let i=0; i<32; i++) {
    const piece=document.createElement("i");
    piece.className="confetti";
    piece.style.left=(Math.random()*98)+"%";
    piece.style.background=["#ffe867","#5ce7fe","#f65492","#5af7a5"][i%4];
    piece.style.animationDelay=Math.random()*.36+"s";
    piece.onanimationend=()=>piece.remove();
    overlay.append(piece);
  }
}

function label(id:string,name:string) {
  get(id).setAttribute("aria-label",name);
  get(id).title=name;
}
function button(id:string,text:string,style="primary") {
  return '<button class="'+style+'" id="'+id+'">'+text+'</button>';
}
function heading(text:string) {
  return '<h2 tabindex="-1">'+text+'</h2>';
}
function say(text:string) { get("notice").textContent=text; }

function status() {
  get("lives").innerHTML=trio("heart",lives);
  label("lives", t("Lives","Vidas")+" "+lives);
  get("gems").innerHTML=trio("gem",gems);
  label("gems", t("Crystals","Cristales")+" "+gems+"/3");
  get("score").textContent=String(score).padStart(5,"0");
}

function panelContent() {
  const title=t("Levels","Niveles");
  const back=button("close",t("Back","Volver"),"minor");
  if (panel==="levels") {
    const tiles=topics.map((skill,i)=>{
      const record=book.records[i], locked=i>book.records.length;
      const name=t("Level ","Nivel ")+(i+1)+" · "+skill[es?"es":"en"];
      const info=record ? " · "+record.stars+"/3 · "+record.best+" "+t("points","puntos")
        : locked ? t(" · Locked"," · Bloqueado") : "";
      const best=record ? '<small>'+record.best+'</small>' : "";
      return '<button class="tile" data-level="'+(i+1)+'" aria-label="'+name+info+'" title="'+name+info+'" '+
        (locked?'disabled':i+1===level?'aria-current="true"':'')+'><b>'+(i+1)+'</b><span>'+
        (locked ? icon("lock") : record ? trio("star",record.stars) : icon("play"))+'</span>'+best+'</button>';
    }).join("");
    return heading(title)+'<div class="tiles">'+tiles+'</div>'+back;
  }
  if (panel==="help") {
    return heading(t("How to play","Cómo jugar"))+
      '<div class="tips"><p>'+icon("play")+t("Launch the comet. Drag or use the arrow keys to catch it.",
        "Lanza el cometa. Arrastra la barra o usa las flechas para atraparlo.")+'</p><p>'+
      icon("gem")+t("Break all 3 gold crystals and solve their puzzles to unlock a level.",
        "Rompe los 3 cristales dorados y resuelve sus retos para abrir otro nivel.")+'</p><p>'+
      icon("star")+t("Each correct first try earns a star and a wider paddle. If you miss, use the hint and try again.",
        "Acierta a la primera para ganar una estrella y ampliar la barra. Si fallas, usa la pista e inténtalo otra vez.")+'</p></div>'+back;
  }
  return heading(t("Paused","En pausa"))+
    button("close",icon("play")+t("Resume","Continuar"))+
    button("retry",icon("retry")+t("Restart","Reiniciar"),"minor")+
    button("levels",icon("map")+title,"minor");
}

function quizContent() {
  const lang=es?"es":"en";
  const prompt=question.prompt[lang];
  const intro=solved ? (mistakes.size ? t("You got it!","¡Lo lograste!") : t("Correct!","¡Correcto!"))
    : mistakes.size ? t("Try again","Inténtalo otra vez") : t("Crystal","Cristal")+" "+(gems+1)+" / 3";
  const explanation=solved || mistakes.size ? question.explanation[lang] : "";
  const choices=question.choices.map((n,i)=>{
    const right=solved && n===question.answer, wrong=mistakes.has(n);
    const state=right?"right":wrong?"wrong":"";
    return '<button class="choice '+state+'" data-answer="'+n+'" '+(solved||wrong?"disabled":"")+
      '><span>'+(state?icon(right?"yes":"no"):i+1)+'</span>'+n+'</button>';
  }).join("");
  const bonus = !mistakes.size ? icon("star")+" +250" : "+100";
  const next = gems===3 ? t("See results","Ver resultados") : t("Continue","Continuar");
  return '<div class="quiz-title">'+icon("gem")+intro+(solved?'<span>'+bonus+'</span>':'')+'</div>'+
    heading(prompt)+'<div class="choices">'+choices+'</div><div role="status" class="feedback">'+
    explanation+'</div>'+(solved?button("continue",next+icon("next")):"");
}

function resultContent() {
  const won=phase==="won", last=level===topics.length;
  const title=won ? (last?t("Quest complete!","¡Misión cumplida!"):t("Level clear!","¡Nivel superado!"))
    : t("Out of lives","Sin vidas");
  const total=book.records.reduce((n,r)=>n+r.stars,0);
  const stats = won && last ? total+" / 36 "+t("stars","estrellas") :
    won ? t("Best score","Mejor puntuación")+" "+book.records[level-1].best : t("Crystals","Cristales")+" "+gems+" / 3";
  const first=won&&!last ? button("next",t("Next level","Siguiente nivel")+icon("next")) : "";
  return heading(title)+'<div class="awards">'+trio("star",stars)+'</div><p>'+score+" "+t("points","puntos")+
    " · "+stats+'</p>'+first+button("retry",icon("retry")+t("Play again","Jugar de nuevo"),first?"minor":"primary")+
    button("levels",icon("map")+t("Levels","Niveles"),"minor")+
    (won&&!saved?'<small>'+t("Progress lasts for this session only.","Tu avance solo dura esta sesión.")+'</small>':"");
}

function render(focus=true) {
  const lang=es?"es-MX":"en";
  document.documentElement.lang=lang;
  document.title=t("Comet Quest","Misión Cometa")+" · Nico Labs";
  get("brand").innerHTML=t("Comet <em>Quest</em>","Misión <em>Cometa</em>");
  get("labs").setAttribute("href","/?play=nico-labs&topic=math&lang="+lang);
  get("language").textContent=es?"EN":"ES";
  get("language").lang=es?"en":"es-MX";
  label("language",t("Cambiar a español","Switch to English"));
  get("sound").innerHTML=icon(book.muted?"mute":"sound");
  label("sound",book.muted?t("Sound on","Activar sonido"):t("Mute","Silenciar"));
  label("help",t("How to play","Cómo jugar"));
  get("pause").innerHTML=icon(panel==="pause"?"play":"pause");
  label("pause",panel==="pause"?t("Resume","Continuar"):t("Pause","Pausa"));
  (get("pause") as HTMLButtonElement).disabled=(!panel && (phase==="won"||phase==="lost")) || (!!panel && panel!=="pause");
  get("scoreLabel").textContent=t("Score","Puntos");
  get("map").innerHTML=icon("map")+t("Levels","Niveles");
  get("skill").textContent=t("Level ","Nivel ")+level+" · "+topics[level-1][es?"es":"en"];
  label("board",t("Move the paddle with the arrow keys or drag. Space launches. P pauses.",
    "Mueve la barra con las flechas o arrástrala. Espacio lanza. P pausa."));
  status();
  if (panel || (phase!=="flying" && phase!=="resume")) keys.clear();
  const mode=panel??phase;
  let content="";
  if (panel) content=panelContent();
  else if (phase==="ready") {
    content=heading(lives===3?t("Break the 3 crystals!","¡Rompe los 3 cristales!"):t("Catch the comet!","¡Atrapa el cometa!"))+
      '<p>'+t("Drag or use ← → to move.","Arrastra o usa ← → para moverte.")+'</p>'+
      button("launch",icon("play")+t("Launch","Lanzar"));
  } else if (phase==="quiz") {
    content=quizContent();
    say((solved?t("Correct! ","¡Correcto! "):mistakes.size?t("Try again. ","Inténtalo otra vez. "):"")+
      question.prompt[es?"es":"en"]+" "+(mistakes.size||solved?question.explanation[es?"es":"en"]:""));
  } else if (phase==="won" || phase==="lost") content=resultContent();
  else if (phase==="resume") content=heading(t("Get ready!","¡Prepárate!"));
  overlay.className=mode;
  overlay.hidden=!content;
  overlay.innerHTML=content?'<section class="sheet">'+content+'</section>':"";
  canvas.tabIndex=panel||phase==="quiz"||phase==="won"||phase==="lost"?-1:0;
  if (focus) {
    const target=overlay.querySelector<HTMLElement>("#continue,#launch,#close,#next,#retry,h2")??canvas;
    target.focus({preventScroll:true});
  }
}

get("language").onclick=()=>{
  es=!es;
  locale?.choose(es?"es-MX":"en");
  render(false);
};
get("sound").onclick=()=>{ book.toggle(); sound(523,784); render(false); };
get("help").onclick=()=>showPanel(panel==="help"?null:"help");
get("map").onclick=()=>showPanel(panel==="levels"?null:"levels");
get("pause").onclick=()=>showPanel(panel?null:"pause");
overlay.onclick=(event)=>{
  const b=(event.target as Element).closest("button");
  if (!b || b.disabled) return;
  if (b.dataset.answer) answer(Number(b.dataset.answer));
  if (b.dataset.level) start(Number(b.dataset.level));
  if (b.id==="launch") launch();
  if (b.id==="continue") advance();
  if (b.id==="next") start(level+1);
  if (b.id==="retry") start(level);
  if (b.id==="close") showPanel(null);
  if (b.id==="levels") showPanel("levels");
};

function move(x:number) {
  if (panel || !["ready","resume","flying"].includes(phase)) return;
  const box=canvas.getBoundingClientRect();
  movePaddle(board,(x-box.left)*420/box.width);
}
canvas.onpointerdown=e=>{
  if (!e.isPrimary) return;
  canvas.setPointerCapture(e.pointerId);
  move(e.clientX);
};
canvas.onpointermove=e=>{
  if (e.isPrimary && (e.pointerType==="mouse" || canvas.hasPointerCapture(e.pointerId))) move(e.clientX);
};
window.addEventListener("keyup",e=>keys.delete(e.key));
window.addEventListener("keydown",e=>{
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.repeat) {
    if (["ArrowLeft","ArrowRight","Enter"," "].includes(e.key)) e.preventDefault();
    return;
  }
  if (e.key==="Escape" || e.key.toLowerCase()==="p") {
    if (panel || (phase!=="won" && phase!=="lost")) showPanel(panel?null:"pause");
    return;
  }
  if (panel) return;
  if (phase==="quiz" && /^[1-4]$/.test(e.key)) answer(question.choices[Number(e.key)-1]);
  if (e.key==="ArrowLeft" || e.key==="ArrowRight") {
    e.preventDefault();
    keys.add(e.key);
  }
  if (e.target instanceof HTMLButtonElement || e.target instanceof HTMLAnchorElement) return;
  if (e.code==="Space" || e.key==="Enter") {
    e.preventDefault();
    if (phase==="ready") launch();
    else if (phase==="quiz") advance();
  }
});
function pauseOnLeave() {
  keys.clear();
  if (!panel && (phase==="flying" || phase==="resume")) showPanel("pause");
}
window.addEventListener("blur",pauseOnLeave);
document.addEventListener("visibilitychange",()=>{ if(document.hidden) pauseOnLeave(); });

function tick(dt:number) {
  if (phase==="crystal" || phase==="resume") {
    delay-=dt;
    if (delay<=0) {
      if (phase==="crystal") ask();
      else { phase="flying"; render(); }
      return;
    }
  }
  if (phase!=="ready" && phase!=="flying" && phase!=="resume") return;
  const direction=Number(keys.has("ArrowRight"))-Number(keys.has("ArrowLeft"));
  if (direction) movePaddle(board,board.paddle.x+direction*410*dt);
  if (phase!=="flying") return;
  const event=step(board,dt);
  if (event==="miss") {
    lives--;
    phase=lives?"ready":"lost";
    sound(294,220,165);
    render();
  } else if (event==="bounce") sound(392);
  else if (event) {
    score+=50;
    paint.burst(event);
    if (event.crystal) {
      sound(587,880);
      phase="crystal";
      delay=reduce.matches?0.12:0.38;
    } else sound(494+event.color*60);
    status();
  }
}
let last=0;
function frame(now:number) {
  const dt=Math.min(0.05,(now-last)/1000);
  last=now;
  if (!panel && phase!=="quiz" && phase!=="won" && phase!=="lost") {
    tick(dt);
    paint.draw(board,now/1000,dt);
  }
  requestAnimationFrame(frame);
}
render(false);
requestAnimationFrame(frame);
