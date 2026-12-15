import { limitFor,makeCombo } from './questions.js';
import { comboPicker, comboChallenge, powerArt, styleName, workedSteps } from './combos.js';
import { drawVictoryCard } from './victory-card.js';
import { signatureStyle, revealAt, finaleDuration } from './signatures.js';
import { roomClient, savedSeat, validCode, cleanCode } from './online.js';
import { createCoach, practiceLevel } from './coach.js';
import { MathMatch } from './math.js';
import { STATS } from './engine.js';
import { Renderer } from './render.js';
import { Sound } from './sound.js';
import {soloPlayers} from './solo-sports.js';
import {mountSport,mountSoloSport,sportTitle,rules,preview} from './sports.js';
import { Controls } from './input.js';
import { createJourney, rival, route, auras, thresholds } from './journey.js';

const $ = id => document.getElementById(id);
const paths = {
  fight:'M13 2L4 14h7l-1 8 10-12h-8z',
  tennis:'M7 17L2 22M5 15l4 4M8 16l2-4M8 16l5-1M11 13a5.5 7 45 1 1 9-9 5.5 7 45 1 1-9 9M14 5l5 5M11 8l5 5M14 10l4-4M22 19a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  basketball:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M3 8c6 0 13 7 13 13M8 3c0 6 7 13 13 13M5 19L19 5M5 5l14 14',
  online:'M4 4h16v11H4z M9 20h6 M12 15v5 M7 8h3v3H7z M14 8h3v3h-3z',
  labs:'M9 3h6M10 3v6L4 19q-1 2 2 2h12q3 0 2-2L14 9V3M8 14h8',
  math:'M3 7h7M6.5 3.5v7M14 7h7M4 15l5 5M9 15l-5 5M14 16h7M14 20h7',
  sound:'M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8M19 5q7 7 0 14',
  mute:'M3 9h4l5-5v16l-5-5H3z M16 10l5 5M21 10l-5 5',
  bolt:'M12 1H22L14 10H20L4 24L9 14H3Z',
  mode:'M4 7Q5 4 10 6H14Q19 4 20 7L22 16Q22 22 18 19L15 16H9L6 19Q2 22 2 16Z M6 11h4M8 9v4 M15 12h.2M18 10h.2',
  level:'M4 20V14H7V20ZM11 20V9H14V20ZM18 20V4H21V20Z',
  pause:'M8 5v14h2V5zM15 5v14h2V5z',
  summit:'M1 20L9 4L13 12L16 7L23 20ZM6 10L9 12L12 10',
  shield:'M12 2L21 5V11Q21 18 12 22Q3 18 3 11V5Z M8 12L11 15L16 9',
  lock:'M5 10H19V21H5Z M8 10V7A4 4 0 0 1 16 7V10 M12 14V17',
  crown:'M2 5L7 11L12 3L17 11L22 5L19 17H5ZM6 21H18',
};
const icon = id => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[id]+'"/></svg>';
const sound = new Sound(), controls = new Controls(padMenu, answer);
const canvas = document.querySelector('canvas'), panel = $('panel');
const names = ['Nico','Cody','Sara','Mimi','Paco','Jaguar','Nova','Volcán'];
const stages = ['plaza','coast','night','summit'];
const journey = createJourney();
const trackMatch = createCoach();
const practice = practiceLevel(new URLSearchParams(location.search).get('practice'));
const isBoss = i => i===3 || i===7;
const battleTrack = () => isBoss(match.quest)?'boss':'battle';
let es = window.NicoLocale?.language === 'es-MX';
const t = (en, mx) => es ? mx : en;
const ink = side => side ? 'var(--coral)' : 'var(--blue)';
const playerName = side => side ? (mode === 2 || online ? t('P2','J2') : 'CPU') : t('P1','J1');
const pos = id => (id % 4 * 100/3)+'% '+(Math.floor(id/4)*100)+'%';
const face = id => '<span class="face" style="--pos:'+pos(id)+'"></span>';
const options = () => ({
  mode:t(['Quick match','Cup tour','Local 2P'],['Duelo','Torneo','2J local']),
  rank:t(['1 · Rookie','2 · Pro','3 · Ace'],['1 · Inicial','2 · Pro','3 · As']),
  level:t(['Add','Add & subtract','Multiply & divide'],['Sumar','Sumar y restar','Multiplicar y dividir']),
  stage:['Tlalmanalco','Acapulco',t('Mexico City','CDMX'),t('Sun Temple','Templo del Sol')]
});
const labels = () => ({rank:t('Level','Nivel'),mode:t('Mode','Modo'),level:t('Math','Matemáticas'),stage:t('Arena','Escenario')});
let sport='fight', court=null;
const sports=()=>sport!=='fight';
const sportName=()=>sportTitle(sport,t);
let online, room, netPending = false, connectionLost = false, seenTurn = -1;
let bonus, finale;
let rank = 0;
let mute = false, stage = 0, mode = 0, level = practice ?? 0, editing = 0, bout = 0;
let picks = [0,5], tour = [], match, renderer, last = 0, loading = false, modalBack;
const images = new Map();
function load(key) {
  if (!images.has(key)) {
    const picture = new Image();
    const task = new Promise((resolve,reject) => {
      picture.onload = () => resolve(picture);
      picture.onerror = () => { images.delete(key); reject(new Error('Missing '+key)); };
    });
    picture.src = './art/'+key+'.webp';
    images.set(key,task);
  }
  return images.get(key);
}
function prefetch() {
  [stages[stage], 'faces', ...picks.map(id=>'fighter-'+id)].forEach(key=>load(key).catch(()=>{}));
}
// Share the Battle cache between the roster preview, solo and room play.
// The room host chooses the arena and the two seats can change on join.
function courtArt(arena,ids) {
  const get=key=>load(key).catch(()=>load(key)).catch(()=>null);
  return Promise.all([get(stages[arena]),...ids.map(id=>get('fighter-'+id))])
    .then(([background,...sheets])=>({background,players:ids.map((id,i)=>({id,sheet:sheets[i]}))}));
}
function activate() { sound.unlock(); }
window.addEventListener('pointerdown',activate,{passive:true});
window.addEventListener('keydown',activate);
function nameButtons() {
  const audioName = mute ? t('Turn sound on','Activar sonido') : t('Mute','Silenciar');
  $('audio').setAttribute('aria-label',audioName);
  $('audio').innerHTML = icon(mute?'mute':'sound');
  $('help').setAttribute('aria-label',t('How to play','Cómo jugar'));
  $('language').setAttribute('aria-label',t('Español','English'));
  $('language').textContent = t('ES','EN');
  $('pause').setAttribute('aria-label',t('Pause','Pausa'));
  $('pause').innerHTML = icon('pause');
}
function toggleAudio() {
  mute = !mute;
  sound.mute(mute);
  if (!mute) {activate(); sound.effect('select');}
  nameButtons();
}
function portrait(side) {
  if (sports()) {
    const button = $(side?'opponent':'player');
    button.disabled=!!side;
    button.setAttribute('aria-label',side?sportName():names[picks[0]]);
    if(!side){
      button.innerHTML='<span class="picture">'+face(picks[0])+'</span><span class="side">'+t('You','Tú')+'</span>'+
        '<strong class="name">'+names[picks[0]]+'</strong><span class="move">'+icon('online')+t('Your player','Tu jugador')+'</span>';
    } else {
      button.innerHTML='<span class="picture"><canvas width="1200" height="675"></canvas></span><span class="side">'+
        t('1–2 players','1–2 jugadores')+'</span><span class="move">'+icon(sport)+sportName()+'</span>';
      const canvas=button.querySelector('canvas');
      const selected=sport, arena=stage;
      const ids=soloPlayers(picks);
      preview(canvas,selected,arena,ids,{courtArt,load});
    }
    return;
  }
  const id = picks[side], stats = STATS[id], button = $(side ? 'opponent':'player');
  const card = side ? t('Rival','Rival') : t('Fighter','Peleador');
  button.setAttribute('aria-pressed',editing===side);
  const signature=styleName(signatureStyle(id),t);
  button.setAttribute('aria-label',card+' · '+names[id]+', '+t('Signature combo','Combo exclusivo')+' · '+signature);
  button.disabled = side===1 && mode===1;
  const metrics = ['speed','power','reach'].map((key,i)=>
    '<span>'+t(['Speed','Power','Reach'],['Rapidez','Fuerza','Alcance'])[i]+'<i style="--value:'+stats[key]*20+'%"></i></span>').join('');
  button.innerHTML = '<span class="picture">'+face(id)+'</span><span class="side">'+playerName(side)+' · '+card+'</span>'+
    '<strong class="name">'+names[id]+'</strong><span class="move">'+icon('crown')+signature+'</span>'+
    '<span class="stats">'+metrics+'</span>';
}
function selectSide(side) {
  if (sports()) {
    editing=0;
    $('prompt').textContent=t('Choose your player','Elige a tu jugador');
    $('player').setAttribute('aria-pressed','true');
    $('opponent').removeAttribute('aria-pressed');
    return;
  }
  editing = mode===1?0:side;
  for(const [i,id] of ['player','opponent'].entries()) $(id).setAttribute('aria-pressed',i===editing);
  $('prompt').innerHTML = '<b style="--p:'+ink(editing)+'">'+playerName(editing)+'</b>'+
    (editing?t('Choose rival','Elige rival'):t('Choose fighter','Elige peleador'));
  const buttons=[...$('status').querySelectorAll('button')];
  buttons.forEach((btn,i)=>btn.setAttribute('aria-pressed',i===editing));
}
function selection() {
  if (!sports() && mode===1) {
    tour = [5,6,7].map((id,i)=>id===picks[0]?[2,4,1][i]:id);
    picks[1] = tour[0];
  }
  portrait(0); portrait(1);
  for(const btn of $('roster').children){
    const id = Number(btn.dataset.id), side = sports() ? (id===picks[0]?0:-1) : picks.indexOf(id);
    btn.classList.toggle('chosen',side>=0);
    btn.setAttribute('aria-pressed',side>=0);
    btn.style.setProperty('--p',ink(side));
    btn.querySelector('.badge')?.remove();
    if(side>=0)btn.insertAdjacentHTML('beforeend','<b class="badge '+(side?'other':'')+'">'+playerName(side)+'</b>');
  }
  if(sports()) {
    $('status').textContent=sport==='tennis'?t('Return the ball · First to 3','Devuelve la pelota · Gana con 3'):
      t('Five free throws each','Cinco tiros libres cada uno');
    selectSide(0);
    return;
  }
  $('status').innerHTML = mode===1 ? t('Three rivals · One cup','Tres rivales · Una copa') :
    '<button style="--p:var(--blue)">'+playerName(0)+' · '+t('Fighter','Peleador')+'</button><strong>VS</strong>'+
    '<button style="--p:var(--coral)">'+playerName(1)+' · Rival</button>';
  [...$('status').children].filter(el=>el.tagName==='BUTTON').forEach((b,i)=>b.onclick=()=>selectSide(i));
  selectSide(editing);
  prefetch();
}
function choose(id) {
  sound.effect('select');
  if(mode!==1 && picks[1-editing]===id) picks[1-editing] = picks[editing];
  picks[editing]=id;
  editing = mode===1?0:1-editing;
  selection();
}
function menu() {
  $('menu').dataset.activity=sport;
  $('sports').setAttribute('aria-label',t('Choose a game','Elige un juego'));
  for (const button of $('sports').children){
    const id=button.dataset.sport;
    button.innerHTML=icon(id)+sportTitle(id,t);
    button.setAttribute('aria-pressed',id===sport);
    button.onclick=()=>{sport=id;editing=0;sound.effect('select');menu()};
  }
  $('summit').hidden=sports();
  document.documentElement.lang=t('en','es-MX');
  document.title=t('Nico’s Volcán Cup','Copa Volcán de Nico')+' · Nico Labs';
  $('edition').textContent = t('Math games','Juegos de matemáticas');
  $('logo').innerHTML = t('<em>Nico’s</em> Volcán Cup','Copa Volcán <em>de Nico</em>');
  $('labs').innerHTML=icon('labs')+'Nico Labs';
  $('labs').href='/?play=nico-labs&topic=math&lang='+document.documentElement.lang;
  $('classic').href='/?play=number-dash&mode=math&lang='+document.documentElement.lang;
  $('online').innerHTML=icon('online')+(sports()?t('Join with code','Entrar con código'):t('2P Online','2J en línea'));
  $('classic').innerHTML=icon('math')+'<span>'+t('Classic math','Cálculo clásico')+'</span>';
  $('classic').setAttribute('aria-label',t('Classic math','Cálculo clásico'));
  $('roster').innerHTML=names.map((name,id)=>'<button class="tile" data-id="'+id+'" aria-label="'+name+'">'+face(id)+'<span class="label">'+name+'</span></button>').join('');
  for(const b of $('roster').children)b.onclick=()=>choose(Number(b.dataset.id));
  nameButtons();
  for(const [key,val] of Object.entries({mode,level,rank,stage})){
    const b=$(key);
    b.hidden = sports() && key==='mode';
    b.setAttribute('aria-label',labels()[key]+' · '+options()[key][val]);
    const label=key==='level' && val>0 ? ['','+  −','×  ÷'][val] : options()[key][val];
    const caption=key==='level' ? t('Math','Mate') : labels()[key];
    b.innerHTML=(key==='stage'?'<img src="./art/'+stages[stage]+'.webp" alt="">':icon(key==='level'?'math':key==='rank'?'level':key))+
      '<small>'+caption+'</small><b>'+label+'</b>';
    b.onclick=()=>pickOption(key,val);
  }
  $('solo').hidden=!sports();
  $('solo').innerHTML=icon(sport)+t('1 player','1 jugador');
  $('solo').setAttribute('aria-label',t('1 player against the computer','1 jugador contra la computadora'));
  $('play').innerHTML=sports()?icon('online')+t('Play a friend','Jugar con amigo'):icon('bolt')+t('Fight!','¡Pelear!');
  $('summit').innerHTML=icon(journey.total===24?'crown':'summit')+runName()+'<b>★ '+journey.total+'/24</b>';
  $('boost').setAttribute('aria-label',t('Choose a special','Elige tu especial'));
  $('power').innerHTML=icon('bolt')+t('Power hit','Golpe fuerte');
  $('shield').innerHTML=icon('shield')+t('Shield','Escudo');
  selection();
  sound.music('select');
}
$('language').onclick=()=>{
  es=!es;
  window.NicoLocale?.choose(t('en','es-MX'));
  menu();
};
$('audio').onclick=toggleAudio;
$('player').onclick=()=>selectSide(0);
$('opponent').onclick=()=>selectSide(1);
$('play').onclick=()=>sports()?lobby():start(0);
$('solo').onclick=()=>{
  if(!sports() || online || court)return;
  activate();
  openCourt();
  court=mountSoloSport({sport,level,rank,arena:stage,ids:[...picks],t,es,names,face,sound,
    trackMatch,exit:home,courtArt,load});
};
$('summit').onclick=()=>openMap();
$('online').onclick=()=>{lobby();if(sports())$('join-code').focus()};
$('power').onclick=()=>chooseBoost('power');
$('shield').onclick=()=>chooseBoost('shield');
$('help').onclick=()=>sports()?show(sportName(),'<p>'+rules(sport,t)+'</p>',[[t('Back','Volver'),close]],close):guide(false);
$('pause').onclick=()=>pause();

function show(title, body, actions, back) {
  modalBack = back;
  panel.removeAttribute('data-page');
  $('content').innerHTML='<h2 id="panel-title">'+title+'</h2>'+body;
  for(const [text,fn,kind=''] of actions) {
    const b=document.createElement('button');
    b.className='dialog-btn '+kind;
    if(fn===home)b.id='change';
    if(kind==='sel') b.setAttribute('aria-pressed','true');
    b.innerHTML=text;
    b.onclick=()=>{sound.effect('select');fn()};
    $('content').appendChild(b);
  }
  if(!panel.open) panel.showModal();
  panel.scrollTop=0;
  ($('content').querySelector('.primary,.sel') || $('content').querySelector('button:enabled'))?.focus({preventScroll:true});
}
function close() { if(panel.open) panel.close(); modalBack=null; }
panel.oncancel=e=>{e.preventDefault();modalBack?.()};
panel.onclick=e=>{if(e.target===panel)modalBack?.()};
function pickOption(key,val) {
  const modeNotes = t(['Pick any rival for one match.','Defeat three rivals across Mexico.','Play together on this screen.'],
    ['Elige a un rival para un duelo.','Vence a tres rivales en México.','Jueguen en la misma pantalla.']);
  const levelNotes=t(['Start with the result.','Find the result or a missing number.','Find any missing term. Three-step victory combo.'],
    ['Empieza con el resultado.','Busca el resultado o un número que falta.','Busca cualquier término. Combo final de tres pasos.']);
  if(sports())levelNotes[2]=t('Find any missing term.','Busca cualquier término.');
  const items=options()[key].map((name,i)=>{
    const mathNotes=t(['Sums up to ','Numbers up to ','Exact division and tables through '],['Resultados hasta ','Números hasta ','División exacta y tablas hasta el ']);
    const example=[
      ['3 + 4 = ?','6 + ? = 11','? + 7 = 15'],
      ['9 − 5 = ?','14 − ? = 8','? − 7 = 12'],
      ['3 × 4 = ?','18 ÷ ? = 3','? × 7 = 42']
    ][level][i];
    const copy = key==='rank'?'<div>'+name+' · '+example+'<small>'+levelNotes[i]+'</small></div>':key==='level'?'<div>'+name+'<small>'+mathNotes[i]+limitFor(i,rank)+'</small></div>':key==='mode' ? '<div>'+name+'<small>'+modeNotes[i]+'</small></div>' :
      key==='stage' ? '<img alt="" src="./art/'+stages[i]+'.webp">'+name : name;
    return [copy,()=>{
      if(key==='mode') { mode=i; editing=0; }
      if(key==='level') level=i;
      if(key==='rank') rank=i;
      if(key==='stage') stage=i;
      close(); menu();
    },i===val?'sel':''];
  });
  show(labels()[key],'',[...items,...(key==='mode'?[[icon('online')+t('2P Online · Two devices','2J en línea · Dos dispositivos'),()=>lobby(),'primary']]:[]),[t('Back','Volver'),close]],close);
}
function guide(inGame) {
  const back=inGame?pause:close;
  show(t('Math battles','Duelos de matemáticas'),
    '<p>'+t('Choose the number that solves the problem. Take your time. Each correct answer makes your fighter attack. Three right in a row unleash a special!',
    'Elige el resultado correcto. Tómate tu tiempo. Cada acierto lanza un ataque. ¡Tres seguidos activan tu especial!')+
    '</p><p>'+t('Playing solo? Before your third answer, tap Power hit for extra damage or Shield to block the next mistake. You can also use the left and right arrows.',
    '¿Juegas a solas? Antes de tu tercera respuesta, toca Golpe fuerte para hacer más daño o Escudo para bloquear el próximo error. También puedes usar las flechas izquierda y derecha.')+
    '</p><p>'+t('If you miss, your rival attacks. The answer turns green. Win two rounds, or one per stage in Summit Run.',
    'Si fallas, tu rival ataca. La respuesta se marca en verde. Gana dos rondas o una por fase en Rumbo a la cima.')+
    '</p><p>'+t('Tap a number or press 1, 2 or 3. With two players, the first answer counts. Player 2 uses J, K or L. On a gamepad use A, B or X.',
    'Toca un número o usa 1, 2 o 3. Con dos jugadores cuenta la primera respuesta. El jugador 2 usa J, K o L. En un control usa A, B o X.')+
    '</p><p>'+t('Win to choose your fighter’s signature combo or one of three shared powers. Solve from left to right. Online, share a private code with a friend and take turns on separate devices. The host sets the level.',
    'Gana y elige el combo exclusivo de tu peleador o uno de los tres poderes comunes. Resuelve de izquierda a derecha. En línea, comparte el código privado con un amigo y tomen turnos en dos dispositivos. Quien crea la sala elige el nivel.')+
    '</p>',[[t('Got it','Entendido'),back,'primary']],back);
}
const runName=()=>t('Summit Run','Rumbo a la cima');
const stageName=i=>t('Stage ','Fase ')+(i+1);
const auraName=a=>t(['Off','Ember','Tide','Cosmos','Gold'],['Sin aura','Brasa','Marea','Cosmos','Oro'])[auras.indexOf(a)];
function stars(count) {
  return '<span class="stars" aria-label="'+count+'/3"><b>'+'★'.repeat(count)+'</b>'+'★'.repeat(3-count)+'</span>';
}
function openMap(index=journey.next) {
  if(match) home();
  const foe=i=>names[rival(picks[0],i)];
  const hint=t([
    'Land three hits in a row for a special!',
    'Stronger counters! Try a shield on your third hit.',
    'Find the missing second number.',
    'Boss fight! The missing number switches places.',
    'Work backwards to find the first number.',
    'Either number can be missing.',
    'The gap moves each turn. Watch those counters!',
    'Final boss! Find the missing number anywhere.'
  ],[
    '¡Acierta tres veces seguidas para lanzar tu especial!',
    '¡Contraataques fuertes! Prueba el escudo al tercer acierto.',
    'Encuentra el segundo número que falta.',
    '¡Jefe! El número que falta cambia de lugar.',
    'Resuelve al revés para encontrar el primer número.',
    'Puede faltar cualquiera de los dos números.',
    'El signo de interrogación se mueve. ¡Cuidado con el contraataque!',
    '¡Jefe final! El número puede faltar en cualquier lugar.'
  ])[index];
  const tiles=route.map((_,i)=>{
    const locked=i>journey.next;
    const boss=isBoss(i)?t('Boss','Jefe'):'';
    const label=stageName(i)+' '+boss+' · '+foe(i)+' · '+journey.stars[i]+'/3';
    return '<button data-step="'+i+'" aria-label="'+label+'" aria-pressed="'+(i===index)+'" '+(locked?'disabled':'')+'>'+
      face(rival(picks[0],i))+'<b>'+(i+1)+'</b>'+(boss?'<em>'+boss+'</em>':'')+(locked?icon('lock'):stars(journey.stars[i]))+'</button>';
  }).join('');
  const reward=thresholds.find(n=>n>journey.total);
  const next=reward?auraName(auras[thresholds.indexOf(reward)]):t('Crown','Corona');
  const info='<div class="trail">'+tiles+'</div><div class="brief"><strong>'+names[picks[0]]+' vs '+foe(index)+
    '</strong><div>'+options().stage[route[index]]+' · '+options().level[level]+'</div><p>'+hint+'</p></div>'+
    '<div class="goals">'+t('★ Win  ·  ★★ 3 in a row  ·  ★★★ Perfect','★ Gana  ·  ★★ 3 seguidas  ·  ★★★ Sin fallar')+'</div>'+
    '<div class="rewards"><button id="aura" '+(journey.total?'':'disabled')+'></button>'+
    '<span>'+(journey.total===24?icon('crown')+t('Champion','Campeón'):next+' · '+(reward||24)+' ★')+'</span></div>'+
    (journey.saved?'':'<p class="memory">'+t('Progress lasts until you leave.','El avance dura hasta que salgas.')+'</p>');
  show(runName()+' <span>★ '+journey.total+'/24</span>',info,[
    [icon('bolt')+t('Fight','Pelear')+' · '+stageName(index),()=>start(0,index),'primary'],
    [t('Back','Volver'),close]
  ],close);
  panel.dataset.page='map';
  const aura=$('aura');
  function equip(){
    aura.dataset.glow=journey.aura;
    aura.innerHTML='<i></i>Aura · '+auraName(journey.aura)+(journey.total?' ›':'');
  }
  equip();
  aura.onclick=()=>{journey.cycle();equip();sound.effect('star')};
  for(const b of panel.querySelectorAll('[data-step]:enabled')) b.onclick=()=>{
    sound.effect('select');
    openMap(Number(b.dataset.step));
    panel.querySelector('[data-step][aria-pressed=true]').focus({preventScroll:true});
  };
}
function runResult(won) {
  const i=match.quest, hits=match.correct[0], best=match.bestStreak[0];
  const {earned,unlocked,crown}=match.reward;
  const final=won && i===7, advancing=won && !final;
  const message=crown?t('All 24 stars!','¡Las 24 estrellas!'):final?t('Summit champion','Campeón de la cima'):
    won?stageName(i)+t(' cleared',' superada'):t('Try again!','¡Inténtalo otra vez!');
  const bonus=unlocked?'<div class="earned">'+t('New aura','Nueva aura')+' · '+auraName(unlocked)+'</div>':'';
  const body='<div class="result">'+face(match.ids[0])+'</div>'+
    (crown?'<div class="crown">'+icon('crown')+'</div>':'')+
    bonusReport()+'<div class="medals">'+stars(earned)+'</div><p class="score">'+hits+'/'+match.total[0]+' '+t('correct','aciertos')+
    ' · '+t('Best streak','Mejor racha')+' ×'+best+'</p>'+bonus+
    '<div class="personal">'+t('Stage best','Récord de la fase')+' · '+journey.stars[i]+'/3 ★　'+runName()+' · '+journey.total+'/24 ★</div>';
  const actions=[];
  if(advancing)actions.push([t('Next','Sigue')+' · '+stageName(i+1)+' · '+names[rival(picks[0],i+1)],()=>start(0,i+1),'primary']);
  if(!won || earned<3)actions.push([t('Retry','Reintentar')+' · '+stageName(i),()=>start(0,i),won?'':'primary']);
  actions.push([t('Stage map','Mapa de fases'),()=>openMap(),final?'primary':''],[t('Change fighters','Cambiar peleadores'),home]);
  show(message,body,actions,home);
  resultPanel();
  if(crown || final) {sound.music('off');sound.effect('crown')}
  else if(won)sound.effect('star');
}
const pad=$('pads');
function setBoost() {
  $('boost').hidden=!match.canChoose;
  if(!match.canChoose)return;
  for(const id of ['power','shield'])$(id).setAttribute('aria-pressed',match.specialChoice===id);
}
function chooseBoost(id) {
  if(!controls.playing||!match.chooseSpecial(id))return;
  setBoost();
  sound.effect(id==='shield'?'shield':'select');
}
let previous;
function moveName(side) {
  const id=match.ids[side];
  const action=match.nextMove(side);
  return action==='special' ? STATS[id][es?'specialEs':'special'] :
    action==='kick' ? t('Kick','Patada') : t('Punch','Golpe');
}
function answer(side,index){
  if(!controls.playing||!match?.asking||finale)return;
  if(online) {
    if (!mayAnswer()) return;
    netPending=true;
    for (const b of pad.querySelectorAll('.answer')) b.disabled=true;
    networkNote(t('Sending…','Enviando…'));
    online.submit('play',{choice:index});
    return;
  }
  if(!match.answer(side,index))return;
  match.coach.answered();
  last=performance.now();
  const f=match.feedback;
  sound.effect(f.blocked||f.boost==='shield'?'shield':!f.correct?'select':match.streaks[side]%3===2?'combo':'confirm');
  updateMath();
}
function updateMath(){
  const q=match.question, f=match.feedback;
  const state=match.phase==='intro'?'intro':(f?(f.correct?'correct':'wrong'):(match.asking?'asking':'round'));
  if(previous===state)return;
  previous=state;
  setBoost();
  pad.dataset.result=state;
  pad.className=match.dual && !online?'dual':'';
  if(!q||state==='intro'||state==='round'){
    pad.innerHTML='<div class="notice">'+icon('math')+(state==='intro'?
      (online?t('Take turns!','¡Por turnos!'):match.dual?t('First answer counts!','¡Cuenta la primera respuesta!'):t('Solve to attack!','¡Resuelve para atacar!')):
      t('Round complete','Ronda terminada'))+'</div>';
    return;
  }
  const hint=f?(f.correct?(match.dual?playerName(f.side)+' · ':'')+t('Correct!','¡Correcto!'):t('Correct answer','Respuesta correcta')):
    online?(mayAnswer()?t('Your turn','Tu turno'):t('Waiting for ','Turno de ')+playerName(room.active)):
    match.dual?t('First answer counts','Responde primero'):!q.prompt.endsWith('?')?t('Find the number','Busca el número'):t('Solve to attack','Resuelve para atacar');
  const eq=f?q.prompt.replace('?',q.answer):q.prompt;
  const info='<div class="problem"><span class="instruction">'+hint+'</span><b id="equation">'+eq+'</b></div>';
  function choices(side) {
    const attacker=f && (f.correct?f.side:1-f.side);
    const tag=online && !f ? playerName(side)+' · '+t('You','Tú'):match.dual?playerName(side)+' · '+names[match.ids[side]]:f?names[match.ids[f.blocked?0:attacker]]:
      match.canChoose?t('Pick a boost','Elige tu poder'):match.shield?t('Shield on','Con escudo'):t('Next move','Siguiente ataque');
    let note=moveName(side);
    if(f) {
      if(match.dual && side!==attacker) note=f.correct?t('Rival hit','Golpe rival'):t('Miss','Error');
      else if(f.blocked) note=t('Blocked!','¡Bloqueado!');
      else if(f.boost==='shield') note=t('Shield on','Con escudo');
      else note=f.correct?t('Attack!','¡Ataque!'):t('Counterattack','Contraataque');
    }
    const group=document.createElement('div');
    group.className='answers side'+side;
    group.innerHTML='<div class="move-label"><b>'+tag+'</b>'+icon('bolt')+note+'</div>';
    q.choices.forEach((n,i)=>{
      const b=document.createElement('button');
      const shortcut=(side&&!online?'JKL':'123')[i];
      b.className='answer key'+i;
      b.dataset.side=side;
      b.dataset.value=n;
      b.setAttribute('aria-label',playerName(side)+' · '+shortcut+' · '+n);
      b.innerHTML='<span class="key">'+shortcut+'</span><strong>'+n+'</strong>';
      b.disabled=!match.asking || !!online && !mayAnswer();
      if(f && n===q.answer)b.classList.add('right');
      else if(f&&side===f.side&&f.choice===i)b.classList.add('wrong');
      b.onclick=()=>answer(side,i);
      group.appendChild(b);
    });
    return group;
  }
  pad.innerHTML=info;
  if(match.dual&&!online)pad.prepend(choices(0));
  pad.appendChild(choices(online?room.side:match.dual?1:0));
  $('announcer').textContent=hint+' '+eq;
}

async function start(index,quest=null) {
  if (loading) return;
  loading=true;
  controls.playing=false;
  activate();
  sound.effect('confirm');
  bout=index;
  bonus=finale=null;
  $('pause').hidden=false;
  const client=online;
  const ids=client ? room.ids : [picks[0],quest!==null?rival(picks[0],quest):mode===1?tour[bout]:picks[1]];
  const arena=client ? room.arena : quest!==null?route[quest]:(stage+bout)%stages.length;
  show(t('Entering the arena…','Entrando a la arena…'),'',[],null);
  try {
    const [a,b,faces,bg]=await Promise.all([load('fighter-'+ids[0]),load('fighter-'+ids[1]),load('faces'),load(stages[arena])]);
    if(client && client!==online)return;
    controls.dual=!client && quest===null && mode===2;
    match=new MathMatch(ids[0],ids[1],client ? room.level : level,!!client || controls.dual,Math.random,{boosts:true,quest,rank:client?room.rank:rank});
    match.coach=trackMatch(match,client ? room.side : undefined);
    if(client) match.winsNeeded=1;
    match.aura=match.dual?'none':journey.aura;
    renderer=new Renderer(canvas, {images:{[ids[0]]:a,[ids[1]]:b,faces,bg},es,names,stage:options().stage[arena],dual:match.dual});
    canvas.setAttribute('aria-label', names[ids[0]]+' vs '+names[ids[1]]+' · '+options().stage[arena]);
    $('game').dataset.stage=arena;
    previous=null;
    updateMath();
    close();
    $('menu').hidden=true;
    $('game').hidden=false;
    controls.playing=true;
    last=performance.now();
    sound.music(battleTrack());
    sound.effect('bell');
  } catch(e) {
    console.error(e);
    show(t('Arena unavailable','Escenario no disponible'),'',[
      [t('Try again','Reintentar'),()=>start(index,quest),'primary'],[t('Fighters','Peleadores'),home]],home);
  } finally { loading=false; }
}
function home() {
  court?.stop();
  court=null;
  online?.stop();
  online=room=bonus=finale=null;
  netPending=connectionLost=false;
  networkNote('');
  controls.playing=false;
  controls.dual=false;
  match=renderer=null;
  $('game').hidden=true;
  $('menu').hidden=false;
  close();
  editing=0;
  menu();
}
function resume() {
  close();
  last=performance.now();
  controls.playing=true;
  sound.music(battleTrack());
}
function pause() {
  if(!match || match.phase==='end' || loading || finale) return;
  controls.playing=false;
  sound.music('off');
  show(t('Paused','Pausa'),'',[
    [t('Resume','Continuar'),resume,'primary'],
    [t('Controls','Controles'),()=>guide(true)],
    [mute?t('Sound off','Sin sonido'):t('Sound on','Con sonido'),()=>{toggleAudio();pause()}],
    ...(!online?[[t('Restart match','Reiniciar duelo'),()=>start(bout,match.quest)]]:[]),
    ...(match.quest!==null?[[t('Stage map','Mapa de fases'),()=>openMap(match.quest)]]:[]),
    [online?t('Leave room','Salir de la sala'):t('Change fighters','Cambiar peleadores'),home]
  ],resume);
}
// The online room is authoritative. The local engine replays each accepted
// turn for both players. Rejoining clients can skip straight to a snapshot.
function networkNote(text) {
  $('network').hidden=!text;
  $('network').textContent=text;
}
function lobby(message='') {
  show(sportName()+' · '+t('Two devices','Dos dispositivos'),
    '<p class="room-help">'+(sports()?rules(sport,t):t('Pick your fighter on the main screen. Create a room or enter a friend’s code. Take turns in one round.',
    'Elige tu peleador en el menú. Crea una sala o usa el código de un amigo. Jueguen por turnos en una ronda.'))+'</p>'+
    '<div class="brief"><strong>'+names[picks[0]]+'</strong><div>'+options().level[level]+' · '+options().rank[rank]+' · '+options().stage[stage]+'</div></div>'+
    '<button class="dialog-btn primary" id="host">'+t('Create room','Crear sala')+'</button>'+
    '<form class="join-area"><input id="join-code" aria-label="'+t('Room code','Código de sala')+'" placeholder="'+t('Room code','Código de sala')+'" maxlength="12" autocomplete="off" spellcheck="false" autocapitalize="characters">'+
    '<button id="join">'+t('Join','Entrar')+'</button></form>'+
    '<p class="room-help">'+t('The host sets the level. A coin toss picks who starts. Share the 30-minute code only with your friend.',
    'Quien crea la sala elige el nivel. Un volado decide quién empieza. Comparte el código de 30 minutos solo con tu amigo.')+'</p>'+
    '<p class="room-msg" role="alert">'+message+'</p>',[[t('Back','Volver'),close,'minor']],close);
  panel.dataset.page='room';
  $('host').onclick=()=>connect({fighter:picks[0],level,rank,arena:stage,sport});
  $('join-code').form.onsubmit=e=>{
    e.preventDefault();
    const code=cleanCode($('join-code').value);
    if(!validCode(code)){
      panel.querySelector('.room-msg').textContent=t('Check all 8 characters.','Revisa los 8 caracteres.');
      return;
    }
    connect({code,fighter:picks[0]});
  };
}
function openCourt(){
  close();
  $('menu').hidden=true;
  controls.playing=false;
  sound.music('off');
}
function connect(settings,seat) {
  // Once a child opts into a room after practice, refresh can restore that room.
  if (practice !== undefined && !seat) {
    const url = new URL(location.href);
    url.searchParams.delete('practice');
    try { history.replaceState(history.state,'',url); } catch { /* Joining still works in a restricted tab. */ }
  }
  show(t('Connecting…','Conectando…'),'',[[t('Cancel','Cancelar'),home]],home);
  const client=roomClient((next,changed,saved)=>{
    if(online!==client)return;
    const restored=connectionLost;
    connectionLost=false;
    if(!changed&&!restored)return;
    room=next;
    sport=['tennis','basketball'].includes(room.sport)?room.sport:'fight';
    if(room.phase==='left')return roomClosed(t('The other player left.','El otro jugador salió.'));
    netPending=false;
    networkNote('');
    if(room.phase==='waiting'){
      const msg=sports() ? t('On the other device, choose Join with code and enter this code.',
        'En el otro dispositivo, elige Entrar con código e ingresa este código.') :
        t('On the other device, open Volcán Cup → 2P Online and enter this code.',
        'En el otro dispositivo, abre Copa Volcán → 2J en línea y escribe este código.');
      show(sportName()+' · '+t('Room code','Código de sala'),'<div id="room-code">'+room.code+'</div><p class="room-help">'+msg+'</p>'+
        '<p class="room-msg">'+(saved?t('Waiting for player 2…','Esperando al jugador 2…'):t('Keep this tab open. Refresh recovery unavailable.','Mantén esta pestaña abierta. No podrás recargarla.'))+'</p>',
        [[t('Leave room','Salir de la sala'),home]],home);
      panel.dataset.page='room';
      return;
    }
    if(sports()){
      if(court) return court.update(room);
      openCourt();
      court=mountSport({state:room,t,es,names,face,sound,trackMatch,exit:home,
        courtArt,load,submit:choice=>client.submit('play',{choice})});
      return;
    }
    if(!match&&!loading) {
      seenTurn=room.turn;
      return start(0);
    }
    if(match?.phase==='end'&&!finale) victory();
    else previous=null;
  },(reason,terminal)=>{
    if(online!==client)return;
    if(terminal) {
      const message=reason==='expired'?t('Room not found or expired.','La sala no existe o ya caducó.'):
        reason==='full'?t('This room already has two players.','La sala ya tiene dos jugadores.'):
        reason==='busy'?t('Too many requests. Try in a minute.','Espera un minuto e inténtalo de nuevo.'):
        t('Couldn’t connect. Check the connection and room code.','No se pudo conectar. Revisa la conexión y el código.');
      return roomClosed(message);
    }
    connectionLost=true;
    previous=null;
    if(court)return court.issue();
    const text=t('Reconnecting…','Reconectando…');
    if(panel.open) {
      let status=panel.querySelector('.room-msg');
      if(!status){
        status=document.createElement('p');
        status.className='room-msg';
        status.setAttribute('role','status');
        $('content').appendChild(status);
      }
      status.textContent=text;
      if(panel.dataset.page==='sending' || panel.dataset.page==='combo') {
        show(text,'',[[t('Leave room','Salir de la sala'),home]],home);
        panel.dataset.page='sending';
      }
    } else networkNote(text);
  },seat);
  online=client;
  client.start(settings);
}
function roomClosed(message) {
  home();
  lobby(message);
}
function mayAnswer() {
  return !connectionLost && !netPending && room.phase==='playing' && room.active===room.side && seenTurn===room.turn;
}
function syncTurn() {
  if(room.turn===seenTurn && match.question===room.question) return;
  const f=room.last;
  if (seenTurn!==room.turn && f && !f.bonus && f.turn===seenTurn) {
    match.question=f;
    if(match.answer(f.side,f.choice)) match.coach.answered();
    seenTurn++;
    sound.effect(f.correct?'confirm':'select');
    previous=null;
    return;
  }
  seenTurn=room.turn;
  match.correct=room.correct.slice();
  match.total=room.total.slice();
  match.streaks=room.streaks.slice();
  for(const fighter of match.fighters){
    fighter.hp=room.hp[fighter.side];
    fighter.energy=(room.streaks[fighter.side]%3)*50;
  }
  match.question=room.question;
  if(room.winner!==null) {
    match.winner=room.winner;
    match.wins[room.winner]=1;
    match.asking=false;
    match.phase='end';
    for (const fighter of match.fighters) fighter.action=fighter.side===room.winner?'win':'idle';
  }
  previous=null;
}

function resultPanel() {
  panel.dataset.page='result';
  const practiceLink=match.coach.suggestion(es);
  if(practiceLink) {
    const button=document.createElement('button');
    button.id='cup-coach';
    button.className='dialog-btn';
    button.innerHTML=icon('labs')+'<span>Nico Labs · '+practiceLink.label+'</span>';
    button.onclick=()=>location.assign(practiceLink.href);
    $('change').before(button);
  }
  const replay=$('replay-combo');
  if(!replay)return;
  replay.onclick=playFinale;
  const id=match.ids[match.winner];
  const style=bonus.style;
  const portrait=panel.querySelector('.result');
  // Keep the regular result portrait if the optional artwork is offline.
  Promise.all([load(powerArt(style)),document.fonts.ready]).then(([image])=>{
    if(!portrait.isConnected || !panel.open)return;
    const card=document.createElement('button');
    card.id='victory-card';
    card.setAttribute('aria-label',t('Enlarge victory card','Ampliar tarjeta de victoria')+' · '+names[id]+' · '+styleName(bonus.style,t));
    card.innerHTML='<canvas width="960" height="540" aria-hidden="true"></canvas><span aria-hidden="true">⤢</span>';
    drawVictoryCard(card.firstChild,image,style,names[id],es);
    portrait.replaceWith(card);
    card.onclick=()=>{
      const content=$('content'), previous=[...content.childNodes], back=modalBack;
      const restore=()=>{
        content.replaceChildren(...previous);
        panel.dataset.page='result';
        modalBack=back;
        card.focus();
      };
      show(t('Victory card','Tarjeta de victoria')+' · '+names[id],
        '<canvas width="1672" height="941" aria-label="'+styleName(bonus.style,t)+'"></canvas>',
        [[t('Back','Volver'),restore,'primary']],restore);
      panel.dataset.page='art';
      drawVictoryCard(content.querySelector('canvas'),image,style,names[id],es);
    };
  }).catch(()=>{});
}
function bonusReport() {
  if(!bonus?.solved)return '';
  return '<button id="replay-combo"><span class="bonus-name">★ '+styleName(bonus.style,t)+
    '</span><span>'+t('Replay','Repetir')+' ▶</span></button>';
}
function victory() {
  controls.playing=false;
  // Save a Summit win immediately, even if the player exits during the bonus.
  if(match.quest!==null && !match.reward)
    match.reward=journey.record(match.quest,match.winner===0,match.bestStreak[0],match.correct[0]===match.total[0]);
  networkNote('');
  $('boost').hidden=true;
  if (online) {
    if(room.phase==='done') {
      const f=room.last;
      if(!f?.bonus) return finish();
      bonus={style:f.style,question:f};
      return resolveBonus(f.correct);
    }
    if(room.side!==match.winner) {
      pad.className='';
      pad.innerHTML='<div class="notice">'+t('Waiting for the victory combo…','Esperando el combo de victoria…')+'</div>';
      $('pause').hidden=true;
      const leave=document.createElement('button');
      leave.className='utility';
      leave.textContent=t('Results','Resultados');
      leave.onclick=()=>{online.stop();finish()};
      pad.appendChild(leave);
      return;
    }
  } else if(match.winner!==0&&!match.dual) return finish();
  if(!bonus)bonus={question:online?room.question:makeCombo(level,rank),style:null,retry:!!room?.retry};
  if(online)bonus.retry=room.retry;
  const args={t,panel,show,skip:()=>sendBonus(null)};
  if(bonus.style===null){
    comboPicker({...args,fighter:match.ids[match.winner],player:playerName(match.winner)+' · '+names[match.ids[match.winner]],choose:style=>{
      bonus.style=style;
      sound.effect('combo');
      victory();
    }});
  } else comboChallenge({...args,...bonus,send:sendBonus});
}
function sendBonus(choice) {
  if(online){
    if(netPending)return;
    netPending=true;
    show(t('Confirming…','Confirmando…'),'',[],null);
    panel.dataset.page='sending';
    online.submit('finish',choice===null?{skip:true}:{choice,style:bonus.style});
    return;
  }
  if(choice===null)return finish();
  const correct=bonus.question.choices[choice]===bonus.question.answer;
  if(!correct&&!bonus.retry){
    bonus.retry=true;
    sound.effect('select');
    return victory();
  }
  resolveBonus(correct);
}
function resolveBonus(correct) {
  const steps=workedSteps(bonus.question.prompt);
  if(!correct) {
    show(online && room.side!==match.winner?t('How it works','Cómo se resuelve'):t('You kept the win!','¡Conservas la victoria!'),
      '<p class="score">'+steps.join('<br>')+'</p>',[[t('Results','Resultados'),finish,'primary']],finish);
    return;
  }
  bonus.solved=true;
  playFinale();
}
// Replay is local to this screen. It never sends a new answer or records
// the win again, even when both players are watching the celebration.
function playFinale() {
  const reduced=!!renderer.fx.motion?.matches;
  const {style,question}=bonus;
  const id=match.ids[match.winner], name=names[id];
  const session=finale={time:0,reveal:revealAt(style,reduced),duration:finaleDuration(style,reduced)};
  close();
  $('pause').hidden=true;
  pad.dataset.result='finale';
  pad.className='';
  const title=styleName(style,t);
  const win=t(name+' wins!','¡Gana '+name+'!');
  const steps=workedSteps(question.prompt);
  const math=steps.map(step=>{
    const [problem,answer]=step.split(' = ');
    return '<span>'+problem+' = <b>'+answer+'</b></span>';
  }).join('<i aria-hidden="true">›</i>');
  pad.innerHTML='<div class="encore" data-power="'+style+'">'+
    '<div class="champ"><span class="medal">'+face(id)+'</span><strong>'+win+'</strong></div>'+
    '<div class="painting" aria-hidden="true"></div>'+
    '<div class="recap"><h2>'+title+'</h2><div class="solution" data-steps="'+steps.length+'">'+math+'</div></div>'+
    '<button>'+t('Results','Resultados')+' <span aria-hidden="true">›</span></button></div>';
  session.poster=pad.firstElementChild;
  // The other device can enter here without ever seeing the picker.
  // The real arena remains visible until the painting is ready.
  load(powerArt(style)).then(image=>{
    if(finale!==session)return;
    session.poster.style.setProperty('--scene','url("'+image.src+'")');
    session.ready=true;
    revealPoster(session);
  }).catch(()=>{});
  pad.querySelector('button').onclick=endFinale;
  $('announcer').textContent=[win,title,...steps].join(' · ');
  sound.comboFinish(style,reduced);
  last=performance.now();
  controls.playing=true;
}
function revealPoster(session) {
  if(!session.shown && session.ready && session.time>=session.reveal) {
    session.poster.classList.add('revealed');
    session.shown=true;
  }
}
function endFinale() {
  if(!finale)return;
  finale.poster.classList.add('finished');
  finale=null;
  finish();
}

function finish() {
  controls.playing=false;
  sound.music('finish');
  const won=match.winner===0, cup=!online&&mode===1, id=match.ids[match.winner];
  if(match.quest!==null)return runResult(won);
  const winText=won&&cup&&bout===2?t('Cup champion','Campeón de la copa'):t('wins','gana');
  let actions = [[t('Rematch','Revancha'),()=>start(bout),'primary']];
  if(won && cup) actions=[bout===2?[t('New tour','Nuevo torneo'),()=>start(0),'primary']:
    [t('Next rival','Siguiente rival')+' · '+names[tour[bout+1]],()=>start(bout+1),'primary']];
  if (online) actions = [[t('New room','Nueva sala'),()=>{home();lobby()},'primary']];
  const report=match.correct.slice(0,match.dual?2:1).map((n,i)=>playerName(i)+' · '+n+'/'+match.total[i]+' '+t('correct','aciertos')+
    (online?'':' · '+t('Best streak','Mejor racha')+' ×'+match.bestStreak[i])).join('<br>');
  show(names[id]+' · '+winText, '<div class="result">'+face(id)+'</div><p class="score">'+names[match.ids[0]]+' '+match.wins.join(' – ')+' '+names[match.ids[1]]+
    (cup?' · '+(bout+1)+'/3':'')+'</p>'+bonusReport()+'<p class="score">'+report+'</p>',[...actions,[t('Change fighters','Cambiar peleadores'),home]],home);
  resultPanel();
}
function padMenu(command) {
  if(loading)return;
  if(online && !panel.open && !controls.playing && match?.phase==='end') {
    if (['ok','back','pause'].includes(command)) pad.querySelector('button')?.click();
    return;
  }
  if(finale) { if(command==='ok'||command==='back'||command==='pause') endFinale(); return; }
  if(controls.playing) {
    if(command==='pause')pause();
    else if(command==='left'||command==='right')chooseBoost(command==='left'?'power':'shield');
    return;
  }
  if(panel.open){
    if(command==='back'||command==='pause')return modalBack?.();
    const btns=[...panel.querySelectorAll('button:enabled')],i=btns.indexOf(document.activeElement);
    if(command==='ok')btns[i]?.click();
    else if(btns.length)btns[(i+(['up','left'].includes(command)?-1:1)+btns.length)%btns.length].focus();
    return;
  }
  if(court){
    if(command==='ok')return document.activeElement?.click?.();
    const buttons=[...$('sport-match').querySelectorAll('button:enabled,a')];
    const i=buttons.indexOf(document.activeElement);
    if(command==='back')return $('sp-leave').focus();
    if(buttons.length)buttons[(i+(['up','left'].includes(command)?-1:1)+buttons.length)%buttons.length].focus();
    return;
  }
  if(command==='pause')return $(sports()?'solo':'play').click();
  if(command==='back'||command==='switch')return selectSide(1-editing);
  const btns=[...document.querySelectorAll('#roster button,#sports button,#summit:not([hidden]),#online,#settings button:not([hidden]),#solo:not([hidden]),#play')];
  let i=btns.indexOf(document.activeElement);
  if(i<0)i=picks[editing];
  if(command==='ok')return btns[i].click();
  const delta={left:-1,right:1,up:-4,down:4}[command]||0;
  btns[(i+delta+btns.length)%btns.length].focus();
}
window.addEventListener('keydown',e=>{
  if (panel.open && panel.dataset.page==='combo' && !e.repeat && !e.metaKey && !e.altKey && !e.ctrlKey && /^[1234]$/.test(e.key)) {
    const buttons=panel.querySelectorAll('[data-combo-value],[data-style]');
    buttons[Number(e.key)-1]?.click();
    e.preventDefault();
    return;
  }
  if(online && !controls.playing && !panel.open && match?.phase==='end') {
    if(e.key==='Enter' || e.key==='Escape') pad.querySelector('button')?.click();
    return;
  }
  if(e.defaultPrevented||controls.playing||panel.open||e.altKey||e.ctrlKey||e.metaKey)return;
  if(court && !e.repeat && /^[123]$/.test(e.key)){e.preventDefault();return court.answer(Number(e.key)-1)}
  if(court && e.key==='Enter' && document.activeElement===document.body)return;
  if(e.code.startsWith('Arrow')){ e.preventDefault();padMenu(e.code.slice(5).toLowerCase()); }
  else if(e.code==='Enter'&&document.activeElement===document.body){e.preventDefault(); $(sports()?'solo':'play').click();}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&controls.playing&&!online)pause()});
window.addEventListener('blur',()=>{if(controls.playing&&!online)pause()});
window.addEventListener('pagehide',()=>{sound.music('off')});
window.addEventListener('pageshow',()=>{if(!match&&!court)sound.music('select')});
function frame(now) {
  requestAnimationFrame(frame);
  controls.poll();
  if(!controls.playing || !match || document.hidden)return;
  // A low frame rate should not stretch the opening countdown or feedback.
  // Bound catch-up after stalls and use small steps to retain every hit event.
  const dt=Math.min(.6,Math.max(0,(now-last)/1000));
  if(!dt)return;
  last=now;
  if (finale) {
    finale.time+=dt;
    revealPoster(finale);
    if(!finale.shown)renderer.finale(match,match.winner,bonus.style,finale.time);
    if(finale.time>=finale.duration)endFinale();
    return;
  }
  const events=[];
  for(let remaining=dt;remaining>1e-8;remaining-=.2) {
    events.push(...match.step(Math.min(.2,remaining)));
  }
  for(const ev of events){
    const fx={strike:'swoosh',special:'special',block:'guard',jump:'jump',hit:'impact',fight:'bell',ready:'ready',round:'bell'}[ev.type];
    if(fx && !(ev.type==='ready'&&ev.side===1&&!match.dual))sound.effect(fx);
    if(ev.type==='fight'||ev.type==='round')$('announcer').textContent=t('Round ','Ronda ')+match.round+' · '+match.wins.join(' – ');
  }
  if (online && match.asking) syncTurn();
  updateMath();
  renderer.draw(dt,match,events);
  if(match.phase==='end')victory();
}
menu();
const seat = savedSeat();
if (seat && practice === undefined) connect({},seat);
requestAnimationFrame(frame);
