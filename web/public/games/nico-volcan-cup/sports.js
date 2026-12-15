import {drawMatchup} from './athletes.js';
import {drawTennis} from './tennis.js';
import {drawBasketball} from './basketball.js';
import {startSoloSport,playSoloShot} from './solo-sports.js';

const byId = id => document.getElementById(id);
const courts = {tennis:drawTennis, basketball:drawBasketball};
const shotLength = 1350;
export function sportTitle(sport,t) {
  return sport==='tennis' ? t('Tennis','Tenis') : sport==='basketball' ? t('Free throws','Tiros libres') : t('Battle','Duelo');
}
export function rules(sport,t) {
  return sport==='tennis' ?
    t('Solve to return the ball. A miss gives your opponent one point. Six good returns in a row earn you both a point. First to three wins!',
      'Resuelve para devolver la pelota. Si fallas, tu rival gana un punto. Seis devoluciones seguidas dan un punto a cada quien. ¡Gana quien llegue a tres!') :
    t('Five shots each. Solve to score one point. Tied? Take up to three extra shots each. Still tied? You share the win!',
      'Cinco tiros por jugador. Cada acierto vale un punto. Si empatan, hay hasta tres tiros extra por jugador. ¡Si siguen empatados, ganan los dos!');
}
// Never put disembodied equipment on screen. A delayed response belongs
// only to the canvas that requested it, even across quick rematches.
function prepareCourt(canvas,arena,ids,{courtArt,load},onReady) {
  const c=canvas.getContext('2d');
  if(!c)return;
  canvas.dataset.art='loading';
  drawMatchup(c,ids);
  load('faces').then(faces=>{
    if(canvas.isConnected && canvas.dataset.art!=='ready')drawMatchup(c,ids,faces);
  }).catch(()=>{});
  courtArt(arena,ids).then(art=>{
    if(!canvas.isConnected)return;
    if(!art.background || !art.players.every(p=>p.sheet)){
      canvas.dataset.art='fallback';
      return;
    }
    onReady(c,art);
    canvas.dataset.art='ready';
  });
}
export function preview(canvas,sport,arena,ids,assets) {
  prepareCourt(canvas,arena,ids,assets,(c,art)=>{
    courts[sport](c,{time:0,age:Infinity,last:null,active:0,arena,done:false,reduced:true,...art});
  });
}

// A rematch gets a fresh court, question deck and coaching session. Keep
// the handle used by keyboard controls and Leave pointing at the new court.
export function mountSoloSport(options) {
  let court;
  function rematch(){
    court?.stop();
    court=mountSport({...options,state:startSoloSport(options),rematch});
  }
  rematch();
  return {answer:index=>court.answer(index),stop:()=>court.stop()};
}

// For private matches only the room referee selects questions and scores.
// The canvas always animates the last accepted shot.
export function mountSport({state,t,es,names,face,sound,submit,exit,trackMatch,courtArt,load,rematch}) {
  const {sport,side,arena,ids}=state;
  const solo=!!rematch;
  const tennis=sport==='tennis';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const parent=byId('sport-match');
  const rival=1-side;
  const player=i=>(solo && i===rival ? 'CPU' : (es?'J':'P')+(i+1))+' · '+names[ids[i]];
  let frameId, timer, lastFrame=-Infinity, art, current, pending=false, disconnected=false;
  let lastShot=-Infinity, reporting=false, ended=false;
  const history={dual:true,rank:state.rank};
  const coach=trackMatch(history,side);
  function playerBoard(i) {
    return '<div class="sp-player sp-'+i+'">'+face(ids[i])+'<div><b>'+player(i)+'</b><span>'+
      (side===i ? t('You','Tú') : solo ? t('Computer','Computadora') : t('Friend','Amigo'))+'</span></div><strong data-points="'+i+'">0</strong></div>';
  }
  parent.dataset.sport=sport;
  parent.dataset.mode=solo?'solo':'room';
  parent.innerHTML='<div class="sp-bar"><button type="button" id="sp-leave" class="utility">'+t('Leave','Salir')+'</button>'+
    '<h2>'+sportTitle(sport,t)+'</h2><button type="button" id="sp-audio" class="utility"></button></div>'+
    '<div class="sp-score">'+playerBoard(0)+'<div class="sp-score-mid" id="sp-count"></div>'+playerBoard(1)+'</div>'+
    '<canvas width="1200" height="675" id="sport-court" role="img" aria-label="'+
    sportTitle(sport,t)+' · '+names[ids[0]]+' vs '+names[ids[1]]+'"></canvas>'+
    '<div id="sp-summary" aria-live="polite" role="status"></div>'+
    '<div id="sp-pad"><div id="sport-equation"></div><div id="sp-choices"></div></div>'+
    '<div class="sp-hint"></div>';
  parent.hidden=false;
  const canvas=byId('sport-court'), ctx=canvas.getContext('2d');
  const label=byId('sp-summary'), pad=byId('sp-pad'), choices=byId('sp-choices');
  const points=[...parent.querySelectorAll('[data-points]')];
  parent.querySelector('.sp-hint').textContent=tennis ?
    t('First to 3 · Six returns score for both','Gana con 3 · Seis devoluciones dan puntos a ambos') :
    t('Five shots each · Ties get extra shots','Cinco tiros cada uno · Tiros extra si empatan');
  const audio=byId('sp-audio');
  function audioIcon(){
    audio.innerHTML=byId('audio').innerHTML;
    audio.setAttribute('aria-label',byId('audio').getAttribute('aria-label'));
  }
  audio.onclick=()=>{byId('audio').click();audioIcon()};
  audioIcon();
  byId('sp-leave').onclick=exit;
  function ready(c,images){
    art=images;
    parent.style.setProperty('--arena-art','url("'+images.background.src+'")');
    render(c,performance.now());
  }
  function recover(){
    if(canvas.dataset.art==='fallback')prepareCourt(canvas,arena,ids,{courtArt,load},ready);
  }
  prepareCourt(canvas,arena,ids,{courtArt,load},ready);
  window.addEventListener('online',recover);
  function render(c,time) {
    c.save();
    courts[sport](c,{time,age:time-lastShot,last:current.last,active:current.active,done:current.phase==='done',
      winner:current.winner,arena,reduced:reduced.matches,...art});
    c.restore();
  }
  function paint(time) {
    if(ended)return;
    frameId=requestAnimationFrame(paint);
    const age=time-lastShot;
    if(!art||document.hidden||!ctx||time-lastFrame<(reduced.matches?100:age<shotLength?15:40))return;
    // The hoop, settled results and reduced-motion courts don't idle.
    // Paint the first frame after the ball lands, then wait for a turn.
    const still=!tennis||reduced.matches||current.phase==='done';
    const endOfShot=lastShot+(reduced.matches?950:shotLength);
    if(still && lastFrame>=endOfShot && lastFrame!==-Infinity)return;
    lastFrame=time;
    render(ctx,time);
  }

  function able(){
    return !pending && !disconnected && !reporting && current.phase==='playing' && current.active===side;
  }
  function enable(){
    for(const button of choices.children)button.disabled=!able();
    if(disconnected)label.textContent=t('Reconnecting…','Reconectando…');
    else if(pending)label.textContent=t('Checking…','Revisando…');
    else if(!reporting && current.phase==='playing')label.textContent=able()?
      (tennis?t('Your turn · Return the ball!','Tu turno · ¡Devuelve la pelota!'):t('Your shot!','¡Tu tiro!')):
      solo?t('CPU turn','Turno de la CPU')+' · '+names[ids[rival]]:t('Waiting for ','Turno de ')+player(rival);
  }
  function answer(index) {
    if(!able()||![0,1,2].includes(index))return;
    if(solo)return update(playSoloShot(current,index));
    pending=true;
    enable();
    submit(index);
  }
  function result(){
    const winner=current.winner;
    const title=winner===null?t('A tie! Great teamwork!','¡Empate! ¡Buen equipo!'):
      winner===side?t('You won!','¡Ganaste!'):t('Good game!','¡Buen partido!');
    const recap=winner===null?t('You shared the win','Compartieron la victoria'):
      player(winner)+t(' wins',' gana');
    label.textContent=recap+' · '+current.points.join(' – ');
    pad.hidden=true;
    const result=document.createElement('div');
    result.id='sport-result';
    result.dataset.winner=winner??'draw';
    result.innerHTML='<div><strong>'+title+'</strong><span>'+t('Your correct answers','Tus aciertos')+
      ' · '+current.correct[side]+' / '+current.total[side]+'</span></div>';
    const tip=coach.suggestion(es);
    if(tip){
      const link=document.createElement('a');
      link.href=tip.href;
      link.id='cup-coach';
      link.textContent='Nico Labs · '+tip.label;
      result.appendChild(link);
    }
    const button=document.createElement('button');
    button.type='button';
    button.textContent=t('Play again','Volver a jugar');
    if(solo)button.id='sp-rematch';
    button.onclick=rematch??exit;
    result.appendChild(button);
    parent.querySelector('.sp-hint').replaceWith(result);
    sound.effect('star');
    button.focus({preventScroll:true});
  }
  function next(){
    reporting=false;
    if(current.phase==='done')return result();
    const {question,turn}=current;
    byId('sport-equation').textContent=question.prompt;
    choices.replaceChildren(...question.choices.map((n,i)=>{
      const b=document.createElement('button');
      b.type='button';
      b.className='sport-answer';
      b.dataset.value=n;
      b.textContent=n;
      b.setAttribute('aria-keyshortcuts',String(i+1));
      b.onclick=()=>{if(current.turn===turn)answer(i)};
      return b;
    }));
    enable();
    if(solo && current.active===rival){
      // Let the child's shot finish first, then show the CPU's problem.
      // The same timer is cancelled by Leave, including during a rematch.
      timer=setTimeout(()=>update(playSoloShot(current)),850);
    }
  }
  function update(room){
    if(ended)return;
    const previous=current;
    current=room;
    disconnected=pending=false;
    if(previous && room.turn===previous.turn)return enable();
    clearTimeout(timer);
    points.forEach((p,i)=>{
      p.textContent=room.points[i];
      p.parentElement.classList.toggle('sp-active',room.active===i);
    });
    const count=byId('sp-count');
    if(tennis) count.textContent=t('Rally','Peloteo')+' '+room.rally+'/6';
    else {
      const round=Math.floor((room.turn-Number(room.phase==='done'))/2)+1;
      count.textContent=round>5?t('Extra ','Extra ')+(round-5) : t('Shot ','Tiro ')+round+'/5';
    }
    // A restored snapshot already contains the outcome of its previous shot.
    if(!room.last || !previous)return next();
    const f=room.last;
    if(f.side===side){
      history.question=f;
      history.feedback=f;
      coach.answered();
    }
    reporting=true;
    lastShot=performance.now();
    const success=tennis?t('Return!','¡Devolución!'):t('Swish!','¡Canasta!');
    const miss=tennis?t('Point to ','Punto para ')+player(1-f.side):t('Off the rim','Pegó en el aro');
    const feedback=f.shared?t('Team rally! +1 each','¡En equipo! +1 cada uno'):f.correct?success:miss;
    label.textContent=solo && f.side===rival && !f.shared ? 'CPU · '+feedback : feedback;
    sound.effect(f.shared?'star':f.correct?'select':'guard');
    byId('sport-equation').textContent=f.prompt.replace('?',f.answer);
    choices.replaceChildren();
    timer=setTimeout(next, reduced.matches?950:shotLength);
  }
  update(state);
  frameId=requestAnimationFrame(paint);
  window.scrollTo(0,0);
  return {
    update, answer, issue(){ disconnected=true; enable(); },
    stop(){
      ended=true;
      cancelAnimationFrame(frameId);
      clearTimeout(timer);
      window.removeEventListener('online',recover);
      parent.hidden=true;
      parent.style.removeProperty('--arena-art');
      parent.replaceChildren();
    }
  };
}
