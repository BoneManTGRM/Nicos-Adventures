import { width, beginFreePlay, createBoard, movePaddle, playSeconds, resizeBoard, serve, step, type Brick } from "./physics";
import { topics } from "./questions";
import { painter } from "./paint";
import { chimes } from "./audio";
import { icon, trio } from "./icons";
import { powerColor, powerIcon, type Power } from "./powerArt";
import { createPowers, available, allPowers, powerText, suggestions, grant, moveDrop,
  releaseDrop, tickPowers, activePowers } from "./powers";
import { strike } from "./comboHits";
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

type Phase = "ready" | "flying" | "quiz" | "resume" | "won" | "lost";
type Panel = "pause" | "help" | "levels" | "pals" | "practice" | "round" | "recap" | "power-list" | "guide" | null;
let phase:Phase = "ready", panel:Panel = null;
let level = Math.min(book.records.length + 1, topics.length);
let board = createBoard(level), page=chapter(level), stages=levelPage(level);
let powers=createPowers(), badgeDelay=0;
let pod:Brick|undefined;
let lives=3, gems=0, stars=0, score=0, delay=0, combo=0, maxCombo=0;
let saved=true, newPal=false, newCrown=false;
const mathGraceSeconds=22;
let mathElapsed=0, mathOffered=false, openingMercy=true;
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
  powers=createPowers();
  stages=levelPage(level);
  pod=undefined;
  mathElapsed=0;
  mathOffered=false;
  openingMercy=true;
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
// Bank one challenge. The comet keeps moving, and repeated visits to the
// question retain the same numbers, hint and previous attempts.
function queueRescue(hit:Brick) {
  pod=hit;
  arcade=uniquePuzzle(level,gems,seen);
  board.rescuePending=true;
  playClock();
  say(t("Math rescue ready. Tap Math to play now.",
    "Rescate matemático listo. Toca Mate para jugar ahora."));
}

function mathAvailable() {
  return gems<3 && (Boolean(pod) || board.freePlay===0);
}
function ask() {
  if (panel || phase!=="flying" || !mathAvailable()) return;
  if (!pod) {
    // If the ball hasn't reached a cage, let the player reach one through math.
    // Reserve exactly one remaining friend; don't award brick-hit points.
    const cage=board.bricks.find(b=>b.crystal && b.alive);
    if (!cage) return;
    cage.alive=false;
    board.returnsSinceCrystal=0;
    queueRescue(cage);
  }
  mathOffered=true;
  phase="quiz";
  render();
}
function playOn() {
  if (panel || phase!=="quiz" || arcade.solved) return;
  phase="flying";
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
    pod=undefined;
    openingMercy=false;
    board.freePlay=0;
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
function activate(id:Power) {
  lives=Math.min(3,lives+grant(powers,board,id));
  sound(659,988,1319);
  const text=powerText(id,es);
  say(text.name+" · "+text.hint);
}
function advance(power?:Power) {
  const c=activeQuestion();
  if (!c?.solved) return;
  if (panel==="round") {
    position++;
    if (position===drill.length) panel="recap";
  } else {
    beginFreePlay(board,gems===3);
    mathElapsed=0;
    mathOffered=false;
    powers.wait=0;
    if (gems===3) activate("twins");
    else if (independent(c)) activate(power??suggestions(available(board,lives),level,gems)[0]);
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
  const rallying=!panel && (phase==="flying" || phase==="resume");
  const playing=rallying && board.freePlay>0;
  const canAsk=!panel && phase==="flying" && mathAvailable();
  const endless=board.freePlay===Infinity;
  get("skill").hidden=playing || canAsk;
  get("rescue").hidden=!canAsk;
  get("rescue").toggleAttribute("data-ready",Boolean(pod));
  get("finish").hidden=!playing || gems!==3;
  get("playtime").hidden=!playing || endless;
  if (playing && !endless) {
    const left=Math.ceil(board.freePlay);
    get("clock").textContent=Math.floor(left/60)+":"+String(left%60).padStart(2,"0");
  }
}
let badgeKey="";
function showRally() {
  const visible=!panel && (phase==="flying" || phase==="resume");
  const pickup=get("pickup");
  pickup.hidden=!visible || !powers.flash;
  // Leave room for the comet before it crosses a prize announcement.
  if (!pickup.hidden && Math.abs(board.ball.x-width/2)>width*.1) {
    pickup.classList.toggle("right",board.ball.x<width/2);
  }
  if (!visible) { rally.hidden=true; return; }
  const active=activePowers(powers,board);
  const endless=board.freePlay===Infinity;
  rally.hidden=!active.length && combo<2 && !endless;
  const key=[es,endless,combo,powers.last,...active.map(a=>a.id+a.label)].join();
  if (key===badgeKey) return;
  badgeKey=key;
  const badges=active.map(({id,label})=>'<span aria-label="'+powerText(id,es).name+' '+label+'">'+powerIcon(id)+label+'</span>');
  if (combo>1) badges.push('<span>Combo ×'+combo+'</span>');
  if (endless && badges.length<4) badges.unshift('<span>'+t("Free play","Juego libre")+'</span>');
  rally.innerHTML=badges.join("");
  if (powers.last) {
    pickup.innerHTML=powerIcon(powers.last)+powerText(powers.last,es).name;
    pickup.style.color=powerColor(powers.last);
  }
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

function powerCards(ids:Power[],compact=false,readOnly=false) {
  return '<div class="powers'+(compact?" picks":" catalog")+'">'+ids.map((id,i)=>{
    const {name,hint}=powerText(id,es);
    const key=compact && i===0?"continue":id==="fire"?"fire":"power-"+id;
    const tag=readOnly?"div":'button id="'+key+'" data-power="'+id+'"';
    return '<'+tag+' class="power-card" style="--tint:'+powerColor(id)+'">'+powerIcon(id)+
      '<span>'+name+'<small>'+hint+'</small></span></'+(readOnly?"div":"button")+'>';
  }).join("")+'</div>';
}
function panelContent() {
  const back=button("close",t("Back","Volver"),"minor");
  if (panel==="guide" || panel==="power-list") {
    const guide=panel==="guide";
    return '<div class="power-nav">'+heading(guide?t("Power-ups","Poderes"):t("Choose one","Elige uno"))+
      button(guide?"toHelp":"close",t("Back","Volver"),"minor")+'</div>'+
      powerCards(guide?allPowers:available(board,lives),false,guide);
  }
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
      icon("paw")+t("Hit a cage and keep playing. Tap Rescue or press R when you want to solve the puzzle.",
        "Golpea una jaula y sigue jugando. Toca Rescatar o pulsa R cuando quieras resolver el reto.")+'</p><p>'+
      icon("shield")+t("Each answer protects your hearts for "+playSeconds+" seconds. Rescue 3 friends to unlock the next level.",
        "Cada respuesta protege tus vidas por "+playSeconds+" segundos. Rescata a 3 amigos para pasar de nivel.")+'</p><p>'+
      powerIcon("twins")+t("Solve on your first try for a star and a power. Catch falling prizes with your paddle to stack more!",
        "Acierta a la primera para ganar una estrella y un poder. ¡Atrapa premios con la barra para combinar poderes!")+'</p></div>'+
      speedControl()+'<div class="actions">'+back+button("guide",t("Power-ups","Poderes")+icon("next"))+'</div>';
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
    t("Unlimited play + twin comets!","¡Juego sin límite y cometas gemelos!") :
    t(playSeconds+" seconds of free play!", "¡"+playSeconds+" segundos de juego libre!");
  let action=training?"":button("playOn",icon("play")+t("Back to the ball","Volver a jugar"),"minor");
  if (c.solved) {
    if (!training && gems===3) {
      action='<div class="actions">'+button("continue",icon("play")+t("Keep playing","Seguir jugando"))+
        button("finishNow",t("Finish","Terminar"),"minor")+'</div>';
    } else if (!training && good) {
      action='<div class="power-nav"><strong>'+t("Choose a power","Elige un poder")+'</strong>'+
        button("morePowers",t("See all","Ver todos")+icon("next"),"minor")+'</div>'+
        powerCards(suggestions(available(board,lives),level,gems),true);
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
  return heading(t("Break bricks and rescue 3 friends!","¡Rompe bloques y rescata a 3 amigos!"))+
    button("launch",icon("play")+t("Launch","Lanzar"))+
    '<p>'+t("Drag or use ← →. Tap Math or keep playing until a question appears. Answer to earn a safety net.",
      "Arrastra o usa ← →. Toca Mate o sigue jugando hasta que aparezca una pregunta. Responde para ganar una red de seguridad.")+'</p>';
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
  get("rescue").textContent=t("Math","Mate");
  label("rescue",t("Open a math rescue (R)","Abrir un rescate matemático (R)"));
  get("finish").textContent=t("Finish","Terminar");
  label("finish",t("Finish level","Terminar nivel"));
  playClock();
  get("pals").innerHTML=icon("paw")+t("Team","Equipo");
  get("practice").innerHTML=icon("book")+t("Practice","Práctica")+
    (book.review.length?'<sup>'+book.review.length+'</sup>':"");
  for(const [id,view] of [["map","levels"],["pals","pals"],["practice","practice"]]) {
    get(id).setAttribute("aria-pressed",String(panel===view));
  }
  label("board",t("Move with the arrow keys or drag. Space launches. R opens a rescue. P pauses.",
    "Usa las flechas o arrastra. Espacio lanza. R abre un rescate. P pausa."));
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
get("rescue").onclick=ask;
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
  if (b.id==="playOn") playOn();
  if (b.id==="hint") hint();
  if (b.id==="guide") showPanel("guide");
  if (b.id==="toHelp") showPanel("help");
  if (b.id==="morePowers") showPanel("power-list");
  if (d.power) {
    const id=available(board,lives).find(p=>p===d.power);
    if (id) {
      if (panel==="power-list") panel=null;
      advance(id);
    }
  } else if (b.id==="continue") advance();
  if (b.id==="finishNow") finish();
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
  if (e.key.toLowerCase()==="r") { ask(); return; }
  if (e.key==="Escape" && !panel && phase==="quiz" && !arcade.solved) { playOn(); return; }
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
// In-app browsers can briefly lose focus while the board is still visible.
// Release held arrows without opening a menu or interrupting a touch rally.
window.addEventListener("blur",()=>keys.clear());

function collectBricks(bricks:Brick[]) {
  for (const brick of bricks) {
    combo=Math.min(combo+1,5);
    maxCombo=Math.max(combo,maxCombo);
    const points=(powers.timers.double ? 100 : 50)*combo;
    score+=points;
    paint.burst(brick,points);
  }
}

function tick(dt:number) {
  if (phase==="resume") {
    delay-=dt;
    if (delay<=0) {
      phase="flying";
      render();
      return;
    }
  }
  if (phase!=="ready" && phase!=="flying" && phase!=="resume") return;
  const direction=Number(keys.has("ArrowRight"))-Number(keys.has("ArrowLeft"));
  if (direction) movePaddle(board,board.paddle.x+direction*445*dt);
  if (phase!=="flying") return;
  // Open once per rescue after actual play, not on a bounce, miss, pause, or
  // background tab. Deferring a question keeps it available without nagging.
  if (!mathOffered && mathAvailable()) {
    mathElapsed+=dt;
    if (mathElapsed>=mathGraceSeconds) { ask(); return; }
  }
  const hadShield=board.shield;
  const remaining=Math.ceil(board.freePlay);
  const caught=moveDrop(powers,board,dt);
  if (caught) {
    activate(caught);
    paint.catchBall(board.paddle.x,board.paddle.y);
  }
  const {speed,broken}=tickPowers(powers,board,dt,[0.72,1,1.24][book.pace]);
  if (broken.length) collectBricks(broken);
  const event=step(board,dt*speed,dt);
  releaseDrop(powers,board,lives,event && typeof event==="object" ? event : broken[0]);
  badgeDelay-=dt;
  if (caught || broken.length) status();
  else if (badgeDelay<=0) {
    badgeDelay=.15;
    showRally();
  }
  if (remaining!==Math.ceil(board.freePlay)) {
    playClock();
    if (!board.freePlay) {
      sound(659,880);
      say(t("Cages are ready!","¡Ya puedes golpear las jaulas!"));
    }
  }
  if (event==="miss") {
    combo=0;
    // Make the math reachable even in a short first rally. This offers one
    // question, not an invisible floor or an endlessly repeatable save.
    if (lives===1 && !mathOffered && mathAvailable()) {
      serve(board);
      ask();
      return;
    }
    // One forgiving opening miss. A queued question is not a safety net.
    if (!openingMercy) lives--;
    openingMercy=false;
    if (lives) {
      serve(board);
      sound(330,440);
      status();
    } else {
      phase="lost";
      stages=levelPage(level);
      sound(294,220,165);
      render();
    }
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
    const extra=strike(powers.hits,board,event);
    collectBricks([event,...board.blast,...extra]);
    if (event.crystal) {
      sound(587,880);
      queueRescue(event);
    } else if (event.burst || extra.length) sound(523,784,988,1175);
    else sound([392,494,587,659,784][combo-1]);
    status();
  }
}
let last:number | undefined;
document.addEventListener("visibilitychange",()=>{
  keys.clear();
  // Exclude background time from ball movement, protection and power-ups.
  last=undefined;
});
function frame(now:number) {
  requestAnimationFrame(frame);
  if (document.hidden) return;
  const dt=last===undefined?0:Math.min(0.05,(now-last)/1000);
  last=now;
  if (!panel && phase!=="quiz" && phase!=="won" && phase!=="lost") {
    if (dt>0) tick(dt);
    paint.draw(board,now/1000,dt,chapter(level),powers);
  }
}
// A phone gets a longer run below the same wall. Keep the comet circular and
// the paddle under the pointer when the viewport changes mid-rally.
function sizeBoard() {
  const rect=canvas.getBoundingClientRect();
  if (!rect.width) return;
  const h=Math.max(500,Math.min(680,Math.round(width*rect.height/rect.width)));
  if (board.height===h) return;
  if (powers.drop) {
    powers.drop.y*= (h-37)/board.paddle.y;
    powers.drop.speed*= (h-37)/board.paddle.y;
  }
  resizeBoard(board,h);
  canvas.height=2*h;
  paint.draw(board,performance.now()/1000,0,chapter(level),powers);
}
render(false);
sizeBoard();
new ResizeObserver(sizeBoard).observe(canvas);
requestAnimationFrame(frame);
