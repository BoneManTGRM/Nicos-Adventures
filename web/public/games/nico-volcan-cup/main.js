import { MathMatch } from './math.js';
import { STATS } from './engine.js';
import { Renderer } from './render.js';
import { Sound } from './sound.js';
import { Controls } from './input.js';

const $ = id => document.getElementById(id);
const paths = {
  arcade:'M3 4h7v7H3z M14 4h7v7h-7z M3 15h7v6H3z M14 15h7v6h-7z',
  math:'M3 7h7M6.5 3.5v7M14 7h7M4 15l5 5M9 15l-5 5M14 16h7M14 20h7',
  sound:'M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8M19 5q7 7 0 14',
  mute:'M3 9h4l5-5v16l-5-5H3z M16 10l5 5M21 10l-5 5',
  bolt:'M12 1H22L14 10H20L4 24L9 14H3Z',
  mode:'M4 7Q5 4 10 6H14Q19 4 20 7L22 16Q22 22 18 19L15 16H9L6 19Q2 22 2 16Z M6 11h4M8 9v4 M15 12h.2M18 10h.2',
  level:'M4 20V14H7V20ZM11 20V9H14V20ZM18 20V4H21V20Z',
  pause:'M8 5v14h2V5zM15 5v14h2V5z',
};
const icon = id => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[id]+'"/></svg>';
const sound = new Sound(), controls = new Controls(padMenu, answer);
const canvas = document.querySelector('canvas'), panel = $('panel');
const names = ['Nico','Cody','Sara','Mimi','Paco','Sara II','Jaguar','Nova','Volcán'];
const stages = ['plaza','coast','night'];
let es = window.NicoLocale?.language === 'es-MX';
const t = (en, mx) => es ? mx : en;
const ink = side => side ? 'var(--coral)' : 'var(--blue)';
const playerName = side => side ? (mode === 2 ? t('P2','J2') : 'CPU') : t('P1','J1');
const pos = id => (id % 3 * 50)+'% '+(Math.floor(id/3)*50)+'%';
const face = id => '<span class="face" style="--pos:'+pos(id)+'"></span>';
const options = () => ({
  mode:t(['Quick match','Cup tour','2 players'],['Duelo','Torneo','2 jugadores']),
  level:t(['Add','Add & subtract','Multiply & divide'],['Sumar','Sumar y restar','Multiplicar y dividir']),
  stage:['Tlalmanalco','Acapulco',t('Mexico City','CDMX')]
});
const labels = () => ({mode:t('Mode','Modo'),level:t('Math','Matemáticas'),stage:t('Arena','Escenario')});
let mute = false, stage = 0, mode = 0, level = 0, editing = 0, bout = 0;
let picks = [0,6], tour = [], match, renderer, last = 0, loading = false, modalBack;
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
  const id = picks[side], stats = STATS[id], button = $(side ? 'opponent':'player');
  const card = side ? t('Rival','Rival') : t('Fighter','Peleador');
  button.setAttribute('aria-pressed',editing===side);
  button.setAttribute('aria-label',card+' · '+names[id]+', '+(es?stats.specialEs:stats.special));
  button.disabled = side===1 && mode===1;
  const metrics = ['speed','power','reach'].map((key,i)=>
    '<span>'+t(['Speed','Power','Reach'],['Rapidez','Fuerza','Alcance'])[i]+'<i style="--value:'+stats[key]*20+'%"></i></span>').join('');
  button.innerHTML = '<span class="picture">'+face(id)+'</span><span class="side">'+playerName(side)+' · '+card+'</span>'+
    '<strong class="name">'+names[id]+'</strong><span class="move">'+icon('bolt')+(es?stats.specialEs:stats.special)+'</span>'+
    '<span class="stats">'+metrics+'</span>';
}
function selectSide(side) {
  editing = mode===1?0:side;
  for(const [i,id] of ['player','opponent'].entries()) $(id).setAttribute('aria-pressed',i===editing);
  $('prompt').innerHTML = '<b style="--p:'+ink(editing)+'">'+playerName(editing)+'</b>'+
    (editing?t('Choose rival','Elige rival'):t('Choose fighter','Elige peleador'));
  const buttons=[...$('status').querySelectorAll('button')];
  buttons.forEach((btn,i)=>btn.setAttribute('aria-pressed',i===editing));
}
function selection() {
  if (mode===1) {
    tour = [6,7,8].map((id,i)=>id===picks[0]?[2,4,1][i]:id);
    picks[1] = tour[0];
  }
  portrait(0); portrait(1);
  for(const btn of $('roster').children){
    const id = Number(btn.dataset.id), side = picks.indexOf(id);
    btn.classList.toggle('chosen',side>=0);
    btn.setAttribute('aria-pressed',side>=0);
    btn.style.setProperty('--p',ink(side));
    btn.querySelector('.badge')?.remove();
    if(side>=0)btn.insertAdjacentHTML('beforeend','<b class="badge '+(side?'other':'')+'">'+playerName(side)+'</b>');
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
  document.documentElement.lang=t('en','es-MX');
  document.title=t('Nico’s Volcán Cup','Copa Volcán de Nico')+' · Nico’s World';
  $('edition').textContent = t('Math battles','Duelos de matemáticas');
  $('logo').innerHTML = t('<em>Nico’s</em> Volcán Cup','Copa Volcán <em>de Nico</em>');
  $('arcade').innerHTML=icon('arcade')+t('Arcade','Juegos');
  $('classic').innerHTML=icon('math')+t('Classic math','Cálculo clásico');
  $('roster').innerHTML=names.map((name,id)=>'<button class="tile" data-id="'+id+'" aria-label="'+name+'">'+face(id)+'<span class="label">'+name+'</span></button>').join('');
  for(const b of $('roster').children)b.onclick=()=>choose(Number(b.dataset.id));
  nameButtons();
  for(const [key,val] of Object.entries({mode,level,stage})){
    const b=$(key);
    b.hidden = false;
    b.innerHTML=(key==='stage'?'<img src="./art/'+stages[stage]+'.webp" alt="">':icon(key==='level'?'math':key))+
      '<small>'+labels()[key]+'</small><b>'+options()[key][val]+'</b>';
    b.onclick=()=>pickOption(key,val);
  }
  $('play').innerHTML=icon('bolt')+t('Fight!','¡Pelear!');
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
$('play').onclick=()=>start(0);
$('help').onclick=()=>guide(false);
$('pause').onclick=()=>pause();

function show(title, body, actions, back) {
  modalBack = back;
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
  $('content').querySelector('.primary,.sel,button')?.focus({preventScroll:true});
}
function close() { if(panel.open) panel.close(); modalBack=null; }
panel.oncancel=e=>{e.preventDefault();modalBack?.()};
panel.onclick=e=>{if(e.target===panel)modalBack?.()};
function pickOption(key,val) {
  const modeNotes = t(['Pick any rival for one match.','Defeat three rivals across Mexico.','Play together on this screen.'],
    ['Elige a un rival para un duelo.','Vence a tres rivales en México.','Jueguen en la misma pantalla.']);
  const items=options()[key].map((name,i)=>{
    const mathNotes=t(['Sums up to 20','Numbers up to 50','Times tables and exact division'],['Resultados hasta 20','Números hasta 50','Tablas y divisiones exactas']);
    const copy = key==='level'?'<div>'+name+'<small>'+mathNotes[i]+'</small></div>':key==='mode' ? '<div>'+name+'<small>'+modeNotes[i]+'</small></div>' :
      key==='stage' ? '<img alt="" src="./art/'+stages[i]+'.webp">'+name : name;
    return [copy,()=>{
      if(key==='mode') { mode=i; editing=0; }
      if(key==='level') level=i;
      if(key==='stage') stage=i;
      close(); menu();
    },i===val?'sel':''];
  });
  show(labels()[key],'',[...items,[t('Back','Volver'),close]],close);
}
function guide(inGame) {
  const back=inGame?pause:close;
  show(t('Math battles','Duelos de matemáticas'),
    '<p>'+t('Choose the number that solves the problem. Take your time. Each correct answer makes your fighter attack. Three right in a row unleash a special!',
    'Elige el resultado correcto. Tómate tu tiempo. Cada acierto lanza un ataque. ¡Tres seguidos activan tu especial!')+
    '</p><p>'+t('A mistake gives your rival a turn. Look for the correct answer in green. Win two rounds to take the match.',
    'Si fallas, tu rival ataca. Busca el resultado correcto en verde. Gana dos rondas para llevarte el duelo.')+
    '</p><p>'+t('Tap a number or press 1, 2 or 3. With two players, the first answer counts. Player 2 uses J, K or L. On a gamepad use A, B or X.',
    'Toca un número o usa 1, 2 o 3. Con dos jugadores cuenta la primera respuesta. El jugador 2 usa J, K o L. En un control usa A, B o X.')+
    '</p>',[[t('Got it','Entendido'),back,'primary']],back);
}
const pad=$('pads');
let previous;
function moveName(side) {
  const id=match.ids[side];
  const action=match.nextMove(side);
  return action==='special' ? STATS[id][es?'specialEs':'special'] :
    action==='kick' ? t('Kick','Patada') : t('Punch','Golpe');
}
function answer(side,index){
  if(!controls.playing||!match?.asking||!match.answer(side,index))return;
  last=performance.now();
  sound.effect(match.feedback.correct?'confirm':'select');
  updateMath();
}
function updateMath(){
  const q=match.question, f=match.feedback;
  const state=match.phase==='intro'?'intro':(f?(f.correct?'correct':'wrong'):(match.asking?'asking':'round'));
  if(previous===state)return;
  previous=state;
  pad.dataset.result=state;
  pad.className=mode===2?'dual':'';
  if(!q||state==='intro'||state==='round'){
    pad.innerHTML='<div class="notice">'+icon('math')+(state==='intro'?
      (mode===2?t('First answer counts!','¡Cuenta la primera respuesta!'):t('Solve to attack!','¡Resuelve para atacar!')):
      t('Round complete','Ronda terminada'))+'</div>';
    return;
  }
  const hint=f?(f.correct?(mode===2?playerName(f.side)+' · ':'')+t('Correct!','¡Correcto!'):t('Correct answer','Respuesta correcta')):
    mode===2?t('First answer counts','Responde primero'):t('Solve to attack','Resuelve para atacar');
  const eq=f?q.prompt.replace('?',q.answer):q.prompt;
  const info='<div class="problem"><span class="instruction">'+hint+'</span><b id="equation">'+eq+'</b></div>';
  function choices(side) {
    const attacker=f && (f.correct?f.side:1-f.side);
    const tag=mode===2?playerName(side)+' · '+names[match.ids[side]]:f?names[match.ids[attacker]]:t('Next move','Siguiente ataque');
    let note=moveName(side);
    if(f) {
      if(mode===2 && side!==attacker) note=f.correct?t('Rival hit','Golpe rival'):t('Miss','Error');
      else note=f.correct?t('Attack!','¡Ataque!'):t('Counterattack','Contraataque');
    }
    const group=document.createElement('div');
    group.className='answers side'+side;
    group.innerHTML='<div class="move-label"><b>'+tag+'</b>'+icon('bolt')+note+'</div>';
    q.choices.forEach((n,i)=>{
      const b=document.createElement('button');
      const shortcut=(side?'JKL':'123')[i];
      b.className='answer key'+i;
      b.dataset.side=side;
      b.dataset.value=n;
      b.setAttribute('aria-label',playerName(side)+' · '+shortcut+' · '+n);
      b.innerHTML='<span class="key">'+shortcut+'</span><strong>'+n+'</strong>';
      b.disabled=!match.asking;
      if(f && n===q.answer)b.classList.add('right');
      else if(f&&side===f.side&&f.choice===i)b.classList.add('wrong');
      b.onclick=()=>answer(side,i);
      group.appendChild(b);
    });
    return group;
  }
  pad.innerHTML=info;
  if(mode===2)pad.prepend(choices(0));
  pad.appendChild(choices(mode===2?1:0));
  $('announcer').textContent=hint+' '+eq;
}

async function start(index) {
  if (loading) return;
  loading=true;
  controls.playing=false;
  activate();
  sound.effect('confirm');
  bout=index;
  const ids=[picks[0],mode===1?tour[bout]:picks[1]];
  const arena=(stage+bout)%3;
  show(t('Entering the arena…','Entrando a la arena…'),'',[],null);
  try {
    const [a,b,faces,bg]=await Promise.all([load('fighter-'+ids[0]),load('fighter-'+ids[1]),load('faces'),load(stages[arena])]);
    controls.dual=mode===2;
    match=new MathMatch(ids[0],ids[1],level,controls.dual);
    renderer=new Renderer(canvas, {images:{[ids[0]]:a,[ids[1]]:b,faces,bg},es,names,stage:options().stage[arena],dual:controls.dual});
    canvas.setAttribute('aria-label', names[ids[0]]+' vs '+names[ids[1]]+' · '+options().stage[arena]);
    $('game').dataset.stage=arena;
    previous=null;
    updateMath();
    close();
    $('menu').hidden=true;
    $('game').hidden=false;
    controls.playing=true;
    last=performance.now();
    sound.music('battle');
    sound.effect('bell');
  } catch(e) {
    console.error(e);
    show(t('Arena unavailable','Escenario no disponible'),'',[
      [t('Try again','Reintentar'),()=>start(index),'primary'],[t('Fighters','Peleadores'),home]],home);
  } finally { loading=false; }
}
function home() {
  controls.playing=false;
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
  sound.music('battle');
}
function pause() {
  if(!match || match.phase==='end' || loading) return;
  controls.playing=false;
  sound.music('off');
  show(t('Paused','Pausa'),'',[
    [t('Resume','Continuar'),resume,'primary'],
    [t('Controls','Controles'),()=>guide(true)],
    [mute?t('Sound off','Sin sonido'):t('Sound on','Con sonido'),()=>{toggleAudio();pause()}],
    [t('Restart match','Reiniciar duelo'),()=>start(bout)],
    [t('Change fighters','Cambiar peleadores'),home]
  ],resume);
}
function finish() {
  controls.playing=false;
  sound.music('finish');
  const won=match.winner===0, cup=mode===1, id=match.ids[match.winner];
  const winText=won&&cup&&bout===2?t('Cup champion','Campeón de la copa'):t('wins','gana');
  let actions = [[t('Rematch','Revancha'),()=>start(bout),'primary']];
  if(won && cup) actions=[bout===2?[t('New tour','Nuevo torneo'),()=>start(0),'primary']:
    [t('Next rival','Siguiente rival')+' · '+names[tour[bout+1]],()=>start(bout+1),'primary']];
  const report=match.correct.slice(0,mode===2?2:1).map((n,i)=>playerName(i)+' · '+n+'/'+match.total[i]+' '+t('correct','aciertos')).join('   /   ');
  show(names[id]+' · '+winText, '<div class="result">'+face(id)+'</div><p class="score">'+names[match.ids[0]]+' '+match.wins.join(' – ')+' '+names[match.ids[1]]+
    (cup?' · '+(bout+1)+'/3':'')+'</p><p class="score">'+report+'</p>',[...actions,[t('Change fighters','Cambiar peleadores'),home]],home);
}
function padMenu(command) {
  if(loading)return;
  if(controls.playing) { if(command==='pause')pause();return; }
  if(panel.open){
    if(command==='back'||command==='pause')return modalBack?.();
    const btns=[...panel.querySelectorAll('button')],i=btns.indexOf(document.activeElement);
    if(command==='ok')btns[i]?.click();
    else if(btns.length)btns[(i+(['up','left'].includes(command)?-1:1)+btns.length)%btns.length].focus();
    return;
  }
  if(command==='pause')return start(0);
  if(command==='back'||command==='switch')return selectSide(1-editing);
  const btns=[...document.querySelectorAll('#roster button,#settings button:not([hidden]),#play')];
  let i=btns.indexOf(document.activeElement);
  if(i<0)i=picks[editing];
  if(command==='ok')return btns[i].click();
  const delta={left:-1,right:1,up:-3,down:3}[command]||0;
  btns[(i+delta+btns.length)%btns.length].focus();
}
window.addEventListener('keydown',e=>{
  if(e.defaultPrevented||controls.playing||panel.open||e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.code.startsWith('Arrow')){ e.preventDefault();padMenu(e.code.slice(5).toLowerCase()); }
  else if(e.code==='Enter'&&document.activeElement===document.body){e.preventDefault(); start(0);}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&controls.playing)pause()});
window.addEventListener('blur',()=>{if(controls.playing)pause()});
window.addEventListener('pagehide',()=>{sound.music('off')});
window.addEventListener('pageshow',()=>{if(!match)sound.music('select')});
function frame(now) {
  requestAnimationFrame(frame);
  controls.poll();
  if(!controls.playing || !match)return;
  // A low frame rate should not stretch the opening countdown or feedback.
  // Bound catch-up after stalls and use small steps to retain every hit event.
  const dt=Math.min(.6,Math.max(0,(now-last)/1000));
  if(!dt)return;
  last=now;
  const events=[];
  for(let remaining=dt;remaining>1e-8;remaining-=.2) {
    events.push(...match.step(Math.min(.2,remaining)));
  }
  for(const ev of events){
    const fx={strike:'swoosh',special:'special',block:'guard',jump:'jump',hit:'impact',fight:'bell',ready:'ready',round:'bell'}[ev.type];
    if(fx && !(ev.type==='ready'&&ev.side===1&&mode!==2))sound.effect(fx);
    if(ev.type==='fight'||ev.type==='round')$('announcer').textContent=t('Round ','Ronda ')+match.round+' · '+match.wins.join(' – ');
  }
  updateMath();
  renderer.draw(dt,match,events);
  if(match.phase==='end')finish();
}
menu();
requestAnimationFrame(frame);
