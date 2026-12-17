import { width, createBoard, movePaddle, playSeconds, resizeBoard, serve, step, type Brick } from "./physics";
import { topics } from "./questions";
import { painter } from "./paint";
import { chimes } from "./audio";
import { icon, trio } from "./icons";
import { fresh, progress, worldSize } from "./progress";
import { challenge, choose, coaching, independent, type Challenge } from "./coaching";
import { worlds, portrait, chapter, practiceGrid, levelGrid, levelPage, collection, paceName } from "./adventure";

const get = (id:string) => document.getElementById(id)!;
const canvas = get("board") as HTMLCanvasElement;
const overlay = get("overlay"), rally=get("rally");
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
type Panel = "pause" | "help" | "levels" | "pals" | "practice" | "round" | "recap" | null;
let phase:Phase = "ready", panel:Panel = null;
let level = Math.min(book.records.length + 1, topics.length);
let board = createBoard(level), page=chapter(level), stages=levelPage(level);
let pod:Brick|undefined;
let lives=3, gems=0, stars=0, score=0, delay=0, combo=0, maxCombo=0;
let saved=true, newPal=false, newCrown=false;
let arcade:Challenge;
let drill:Challenge[]=[], position=0, drillStars=0;
const seen=new Set<string>();
const pal=()=>book.companion===-1?chapter(level):book.companion;
const world=()=>worlds[chapter(level)];
const activeQuestion=()=>panel==="round"?drill[position]:!panel && phase==="quiz"?arcade:null;

function uniquePuzzle(n:number,index:number,used:Set<string>) {
  let c=challenge(fresh(n,index));
  for(let attempt=0; used.has(c.question.prompt.en) && attempt<12; attempt++) c=challenge(fresh(n,index));
  used.add(c.question.prompt.en);
  return c;
}

function start(n:number) {
  if (!Number.isInteger(n) || n<1 || n>Math.min(book.records.length+1, topics.length)) return;
  level=n;
  lives=3;
  gems=stars=score=combo=maxCombo=0;
  newPal=newCrown=false;
  seen.clear();
  phase="ready";
  panel=null;
  board=createBoard(level,board.height);
  stages=levelPage(level);
  pod=undefined;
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
    delay=0.95;
  }
  if (next==="practice") page=chapter(level);
  if (next==="levels") stages=levelPage(level);
  panel=next;
  render();
}
function ask() {
  phase="quiz";
  arcade=uniquePuzzle(level,gems,seen);
  render();
}
function practice(skill?:number) {
  const used=new Set<string>();
  drill=skill ? Array.from({length:5},(_,index)=>uniquePuzzle(skill,index,used))
    : book.review.slice(0,5).map(puzzle=>{
      // Revisit the same problem without relying on the original button position.
      const c=challenge(puzzle);
      const choices=c.question.choices;
      choices.push(...choices.splice(0,1+Math.floor(Math.random()*3)));
      return c;
    });
  if (!drill.length) return;
  position=drillStars=0;
  showPanel("round");
}
function hint() {
  const c=activeQuestion();
  if (!c || c.solved) return;
  c.hint=true;
  book.track(c.puzzle,false);
  render();
}
function answer(n:number) {
  const c=activeQuestion();
  if (!c) return;
  const result=choose(c,n);
  if (result==="ignored") return;
  const first=result==="first";
  book.track(c.puzzle,first);
  if (result==="missed") {
    sound(294,247);
    render();
    return;
  }
  if (panel==="round") {
    if (first) drillStars++;
  } else {
    gems++;
    if (pod) paint.rescue(pod);
    score+=first?250:100;
    if (first) stars++;
    board.paddle.w+=12;
    movePaddle(board,board.paddle.x);
    if (gems===3) {
      newPal=level>book.records.length && (level-1)%worldSize===0;
      newCrown=level>book.records.length && level%worldSize===0;
      saved=book.finish(level,stars,score);
    }
  }
  sound(523,659,784,1047);
  render();
  if (!reduce.matches) confetti();
}
function advance(power:"shield"|"fire"="shield") {
  const c=activeQuestion();
  if (!c?.solved) return;
  if (panel==="round") {
    position++;
    if (position===drill.length) panel="recap";
  } else {
    board.freePlay=gems===3 ? Infinity : playSeconds;
    if (gems<3 && independent(c)) {
      if (power==="fire") board.pierce+=3;
      else if (board.shield) board.paddle.w+=24;
      else board.shield=true;
      movePaddle(board,board.paddle.x);
      sound(659,988);
    }
    phase="resume";
    delay=0.95;
  }
  render();
}
function finish() {
  if (panel || gems!==3 || (phase!=="quiz" && phase!=="flying" && phase!=="resume")) return;
  // The third rescue already unlocked the next level. Bank any extra points.
  saved=book.finish(level,stars,score);
  phase="won";
  sound(523,659,784,1047,1319);
  render();
  if (!reduce.matches) confetti();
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

function playClock() {
  const playing=!panel && (phase==="flying" || phase==="resume") && board.freePlay>0;
  const endless=board.freePlay===Infinity;
  get("skill").hidden=playing;
  get("finish").hidden=!playing || !endless;
  get("playtime").hidden=!playing || endless;
  if (playing && !endless) get("clock").textContent="0:"+String(Math.ceil(board.freePlay)).padStart(2,"0");
}
function showRally() {
  const badges=[
    board.freePlay===Infinity?icon("shield")+t("Free play","Juego libre"):
      board.shield?icon("shield")+t("Shield","Escudo"):"",
    board.pierce?icon("bolt")+"×"+board.pierce:"",
    combo>1?"Combo ×"+combo:""
  ].filter(Boolean);
  rally.hidden=!!panel || !["flying","resume","crystal"].includes(phase) || !badges.length;
  rally.innerHTML=badges.map(s=>"<span>"+s+"</span>").join("");
}
function status() {
  get("lives").innerHTML=trio("heart",lives);
  label("lives",t("Lives","Vidas")+" "+lives);
  get("gems").innerHTML=trio("paw",gems);
  label("gems",t("Friends rescued","Amigos rescatados")+" "+gems+"/3");
  get("score").textContent=String(score).padStart(5,"0");
  showRally();
}
function speedControl() {
  return '<div class="speeds" role="group" aria-label="'+t("Ball speed","Velocidad")+'">'+
    [0,1,2].map(i=>'<button data-pace="'+i+'" aria-pressed="'+(book.pace===i)+'">'+paceName(i,es)+'</button>').join("")+'</div>';
}

function panelContent() {
  const back=button("close",t("Back","Volver"),"minor");
  if (panel==="levels") return levelGrid(book.records,level,stages,es,score,false);
  if (panel==="practice") {
    const review=book.review.length ?
      button("review",icon("retry")+t("Review","Repasar")+" ("+book.review.length+")","minor"):"";
    return heading(t("Practice any skill","Practica un tema"))+
      practiceGrid(page,es)+'<div class="actions">'+back+review+'</div>';
  }
  if (panel==="pals") {
    return heading(t("My team","Mi equipo"))+collection(book.records,book.companion,es)+
      '<p>'+t("Win level one in each world for a friend. Win all six for a crown.",
        "Gana el primer nivel de cada mundo para hacer un amigo y los seis para ganar una corona.")+'</p>'+back;
  }
  if (panel==="round") return quizContent(drill[position],true);
  if (panel==="recap") {
    return portrait(pal())+heading(t("Practice complete!","¡Práctica lista!"))+
      '<p>'+t("Solved on your own","Sin ayuda")+" · "+drillStars+" / "+drill.length+'</p>'+
      (book.review.length?button("review",icon("retry")+t("Review","Repasar")+" ("+book.review.length+")"):"")+
      button("more",t("Pick a topic","Elige un tema"),"minor")+back;
  }
  if (panel==="help") {
    return heading(t("How to play","Cómo jugar"))+
      '<div class="tips"><p>'+icon("play")+t("Drag or use ← → to catch the comet. Aim with the edge of your paddle.",
        "Arrastra o usa ← → para atrapar el cometa. Apunta con el borde de la barra.")+'</p><p>'+
      icon("paw")+t("Hit a bright cage and solve the puzzle to save a friend.",
        "Golpea una jaula brillante y resuelve el reto para salvar a un amigo.")+'</p><p>'+
      icon("shield")+t("Each rescue gives you "+playSeconds+" seconds with no questions or lost hearts. After 3, play as long as you like!",
        "Cada rescate te da "+playSeconds+" segundos sin preguntas ni perder vidas. ¡Después de 3, juega sin límite!")+'</p><p>'+
      icon("star")+t("Solve on your first try without a hint for a star. Catch the comet to keep your combo.",
        "Acierta a la primera sin pistas para ganar una estrella. Atrapa el cometa para mantener tu combo.")+'</p></div>'+
      speedControl()+back;
  }
  return portrait(pal())+heading(t("Paused","En pausa"))+
    '<p>'+t("Ball speed","Velocidad")+'</p>'+speedControl()+
    button("close",icon("play")+t("Resume","Continuar"))+
    button("retry",icon("retry")+t("Restart","Reiniciar"),"minor");
}

function quizContent(c:Challenge,training=false) {
  const {body,prompt,feedback}=coaching(c,es);
  const good=independent(c);
  const intro=c.solved ? good?t("Correct!","¡Correcto!"):t("You got it!","¡Lo lograste!") :
    c.missed.size ? t("Try again","Inténtalo otra vez") : training ?
      t("Practice","Práctica")+" "+(position+1)+" / "+drill.length : t("Rescue","Rescate")+" "+(gems+1)+" / 3";
  const bonus=c.solved && !training ? '<span>'+(good?icon("star")+" +250":"+100")+'</span>':"";
  const reward=!c.solved || training ? "" : gems===3 ?
    t("Free play unlocked!","¡Juego libre sin límite!") :
    t(playSeconds+" seconds of free play!", "¡"+playSeconds+" segundos de juego libre!");
  let action="";
  if (c.solved) {
    if (!training && gems===3) {
      action='<div class="actions">'+button("continue",icon("play")+t("Keep playing","Seguir jugando"))+
        button("finishNow",t("Finish","Terminar"),"minor")+'</div>';
    } else if (!training && good) {
      const guard=board.shield ? t("Wide paddle","Barra larga") : t("Shield","Escudo");
      const hint=board.shield ? t("Extra reach","Más alcance") : t("Saves a miss","Salva una caída");
      action='<div class="powers">'+button("continue",icon("shield")+'<span>'+guard+'<small>'+hint+'</small></span>',"guard")+
        button("fire",icon("bolt")+'<span>'+t("Fireball","Bola de fuego")+'<small>'+t("Pierce 3 blocks","Cruza 3 bloques")+'</small></span>',"fire")+'</div>';
    } else {
      const last=training && position+1===drill.length;
      action=button("continue",(last?t("See results","Ver resultados"):t("Continue","Continuar"))+icon("next"));
    }
  }
  say(intro+" "+prompt+" "+feedback+" "+reward);
  return '<div class="quiz-title">'+portrait(pal())+intro+bonus+'</div>'+body+
    (reward?'<div class="reward">'+icon("shield")+reward+'</div>':"")+action;
}

function resultContent() {
  const last=level===topics.length;
  const title=last?t("Quest complete!","¡Misión cumplida!"):newCrown?t("World complete!","¡Mundo completo!"):
    newPal?world().pal+t(" joined you!"," se unió al equipo"):t("Level clear!","¡Nivel superado!");
  const total=book.records.reduce((n,r)=>n+r.stars,0);
  const stats = last ? total+" / "+topics.length*3+" "+t("stars","estrellas") :
    t("Best","Récord")+" "+book.records[level-1].best;
  const first=!last ? button("next",t("Next level","Siguiente nivel")+icon("next")) : "";
  const practice=book.review.length?button("review",icon("book")+t("Review","Repasar"),"minor"):"";
  return '<div class="champion">'+portrait(newPal||newCrown?chapter(level):pal())+(newCrown?icon("crown"):"")+'</div>'+
    heading(title)+'<div class="awards">'+trio("star",stars)+'</div><p>'+score+" "+t("points","puntos")+
    " · "+stats+(maxCombo>1?" · ×"+maxCombo:"")+'</p>'+first+'<div class="actions">'+
    button("retry",icon("retry")+t("Replay","Repetir"),first?"minor":"primary")+practice+'</div>'+
    (!saved?'<small>'+t("Progress lasts for this session only.","Tu avance solo dura esta sesión.")+'</small>':"");
}

function ready() {
  const title=lives===3?t("Rescue 3 friends!","¡Rescata a 3 amigos!"):t("Try another shot!","¡Inténtalo de nuevo!");
  return heading(title)+button("launch",icon("play")+t("Launch","Lanzar"))+
    '<p>'+t("Drag or use ← → to move","Arrastra o usa ← → para moverte")+'</p>';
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
  const zone=panel==="practice"?page:panel==="round"?chapter(drill[position].puzzle.level):chapter(level);
  document.body.dataset.world=String(zone);
  get("skill").textContent=t("Level ","Nivel ")+level;
  label("skill",get("skill").textContent+" · "+world()[es?"es":"en"]+" · "+topics[level-1][es?"es":"en"]);
  get("playLabel").textContent=t("Free play","Juego libre");
  get("finish").textContent=t("Finish","Terminar");
  label("finish",t("Finish level","Terminar nivel"));
  playClock();
  get("pals").innerHTML=icon("paw")+t("Team","Equipo");
  get("practice").innerHTML=icon("book")+t("Practice","Práctica")+
    (book.review.length?'<sup>'+book.review.length+'</sup>':"");
  for(const [id,view] of [["map","levels"],["pals","pals"],["practice","practice"]]) {
    get(id).setAttribute("aria-pressed",String(panel===view));
  }
  label("board",t("Move with the arrow keys or drag. Space launches. P pauses.",
    "Mueve la barra con las flechas o arrástrala. Espacio lanza. P pausa."));
  status();
  if (panel || (phase!=="flying" && phase!=="resume")) keys.clear();
  const mode=panel==="round"?"quiz practice-quiz":panel??phase;
  let content="";
  if (panel) content=panelContent();
  else if (phase==="ready") content=ready();
  else if (phase==="quiz") content=quizContent(arcade);
  else if (phase==="won") content=resultContent();
  else if (phase==="lost") content=levelGrid(book.records,level,stages,es,score,true);
  else if (phase==="resume") content=heading(t("Get ready!","¡Prepárate!"));
  overlay.className=mode;
  overlay.hidden=!content;
  overlay.innerHTML=content?'<section class="sheet">'+content+'</section>':"";
  canvas.tabIndex=panel||phase==="quiz"||phase==="won"||phase==="lost"?-1:0;
  if (focus) {
    const target=overlay.querySelector<HTMLElement>("#continue,#launch,#next,#close,.lost #retry")??
      overlay.querySelector<HTMLElement>("h2")??canvas;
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
get("pals").onclick=()=>showPanel(panel==="pals"?null:"pals");
get("practice").onclick=()=>showPanel(panel==="practice"?null:"practice");
get("pause").onclick=()=>showPanel(panel?null:"pause");
get("finish").onclick=finish;

overlay.onclick=(event)=>{
  const b=(event.target as Element).closest("button");
  if (!b || b.disabled) return;
  const {dataset:d}=b;
  if (d.answer) answer(Number(d.answer));
  if (d.page) {
    stages=Number(d.page);
    sound(440,660);
    render(false);
    overlay.querySelector<HTMLElement>(".page-key:enabled")?.focus({preventScroll:true});
  }
  if (d.level) start(Number(d.level));
  if (d.skill) practice(Number(d.skill));
  if (d.world || d.pal || d.pace) {
    if (d.world) page=Number(d.world);
    if (d.pal) book.equip(Number(d.pal));
    if (d.pace) book.setPace(Number(d.pace));
    sound(659);
    const attr=d.world?"world":d.pal?"pal":"pace";
    render(false);
    overlay.querySelector<HTMLElement>('[data-'+attr+'="'+d[attr]+'"]')?.focus({preventScroll:true});
  }
  if (b.id==="launch") launch();
  if (b.id==="hint") hint();
  if (b.id==="continue") advance();
  if (b.id==="finishNow") finish();
  if (b.id==="fire") advance("fire");
  if (b.id==="next") start(level+1);
  if (b.id==="retry") start(level);
  if (b.id==="close") showPanel(null);
  if (b.id==="review") practice();
  if (b.id==="more") showPanel("practice");
};

function move(x:number) {
  if (panel || !["ready","resume","flying"].includes(phase)) return;
  const box=canvas.getBoundingClientRect();
  movePaddle(board,(x-box.left)*width/box.width);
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
  if ((panel==="levels" || (!panel && phase==="lost")) && ["ArrowUp","ArrowDown"].includes(e.key)) {
    e.preventDefault();
    overlay.querySelector<HTMLButtonElement>('[data-page="'+(stages+(e.key==="ArrowUp"?-1:1))+'"]')?.click();
    return;
  }
  const c=activeQuestion();
  if (c && /^[1-4]$/.test(e.key)) answer(c.question.choices[Number(e.key)-1]);
  if (panel && panel!=="round") return;
  if (e.key==="ArrowLeft" || e.key==="ArrowRight") {
    e.preventDefault();
    keys.add(e.key);
  }
  if (e.target instanceof HTMLButtonElement || e.target instanceof HTMLAnchorElement) return;
  if (e.code==="Space" || e.key==="Enter") {
    e.preventDefault();
    if (c) advance();
    else if (phase==="ready") launch();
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
  if (direction) movePaddle(board,board.paddle.x+direction*445*dt);
  if (phase!=="flying") return;
  const hadShield=board.shield;
  const remaining=Math.ceil(board.freePlay);
  const event=step(board,dt*[0.72,1,1.24][book.pace],dt);
  if (remaining!==Math.ceil(board.freePlay)) {
    playClock();
    if (!board.freePlay) {
      sound(659,880);
      say(t("Cages are ready!","¡Ya puedes golpear las jaulas!"));
    }
  }
  if (event==="miss") {
    lives--;
    combo=0;
    phase=lives?"ready":"lost";
    if (!lives) stages=levelPage(level);
    sound(294,220,165);
    render();
  } else if (event==="save") {
    combo=0;
    paint.catchBall(board.ball.x,board.height-20);
    sound(330,392);
    showRally();
  } else if (event==="bounce") {
    if (hadShield && !board.shield) {
      paint.catchBall(board.ball.x,board.height-20);
      sound(784,523,1047);
      showRally();
    } else if (board.ball.y>board.paddle.y-30 && board.ball.vy<0) {
      paint.catchBall(board.ball.x,board.paddle.y);
      sound(392,523);
    } else sound(330);
  } else if (event) {
    for (const brick of [event,...board.blast]) {
      combo=Math.min(combo+1,5);
      maxCombo=Math.max(combo,maxCombo);
      const points=50*combo;
      score+=points;
      paint.burst(brick,points);
    }
    if (event.crystal) {
      sound(587,880);
      pod=event;
      phase="crystal";
      delay=reduce.matches?0.12:0.46;
    } else if (event.burst) sound(523,784,988,1175);
    else sound([392,494,587,659,784][combo-1]);
    status();
  }
}
let last=0;
function frame(now:number) {
  const dt=Math.min(0.05,(now-last)/1000);
  last=now;
  if (!panel && phase!=="quiz" && phase!=="won" && phase!=="lost") {
    tick(dt);
    paint.draw(board,now/1000,dt,chapter(level));
  }
  requestAnimationFrame(frame);
}
// A phone gets a longer run below the same wall. Keep the comet circular and
// the paddle under the pointer when the viewport changes mid-rally.
function sizeBoard() {
  const rect=canvas.getBoundingClientRect();
  if (!rect.width) return;
  const h=Math.max(500,Math.min(680,Math.round(width*rect.height/rect.width)));
  if (board.height===h) return;
  resizeBoard(board,h);
  canvas.height=2*h;
  paint.draw(board,performance.now()/1000,0,chapter(level));
}
render(false);
sizeBoard();
new ResizeObserver(sizeBoard).observe(canvas);
requestAnimationFrame(frame);
