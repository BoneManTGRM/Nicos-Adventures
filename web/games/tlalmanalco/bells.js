import './bells.css';

const colors=[
  ['#e9533b','#a42d39','#ff9880'],['#12ac9e','#016962','#60eee0'],
  ['#358ade','#264d9d','#89e3ff'],['#ac56bd','#692580','#f5a2ee']
];
const motifs=[
  '<path d="M50 31l3 6 6-2-2 6 6 3-6 3 2 6-6-2-3 6-3-6-6 2 2-6-6-3 6-3-2-6 6 2Z"/><circle cx="50" cy="44" r="5" fill="#ffac29"/>',
  '<path d="M50 30l13 14-13 14-13-14z"/><path d="M50 36l7 8-7 8-7-8z" fill="#00867e"/><circle cx="50" cy="44" r="3"/>',
  '<path d="M53 31a13 13 0 1 0 9 19A13 13 0 0 1 53 31Zm5 3 2 4 4 2-4 1-2 4-2-4-4-1 4-2Z"/>',
  '<g transform="translate(50 44)">'+[0,45,90,135].map(a=>`<ellipse transform="rotate(${a})" rx="5" ry="14"/>`).join('')+'</g><circle cx="50" cy="44" r="5" fill="#ed9022"/>'
];
const icon=path=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="2.4" stroke-linecap="round">${path}</svg>`;
const play=icon('<path d="M7 4l13 8-13 8z" fill="currentColor"/>');
const replay=icon('<path d="M4 10a8.4 8.4 0 1 1 .5 6M4 4v6h6"/>');
const noteStyle=i=>`--chime:${colors[i][0]};--deep:${colors[i][1]};--gleam:${colors[i][2]}`;

function paintedBell(i){
  return `<svg class="bells-art" viewBox="0 0 100 96" aria-hidden="true">
    <defs>
      <linearGradient id="chime${i}">
        <stop stop-color="var(--deep)"/><stop offset=".28" stop-color="var(--gleam)"/>
        <stop offset=".6" stop-color="var(--chime)"/><stop offset=".98" stop-color="var(--deep)"/>
      </linearGradient>
    </defs>
    <path class="bells-spark" fill="#fffbd4" d="M10 21l3 8 7 3-7 3-3 8-3-8-7-3 7-3zM86 10l3 9 8 3-8 3-3 8-3-8-8-3 8-3zM92 40l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/>
    <path stroke="#f4ad39" stroke-width="4" d="M50 0v11"/>
    <g class="bells-swing">
      <circle cx="50" cy="13" r="7" stroke="#ffcf59" stroke-width="4" fill="none"/>
      <ellipse cx="50" cy="77" rx="32" ry="8" fill="var(--deep)" stroke="#653825" stroke-width="2"/>
      <circle cx="50" cy="82" r="9" fill="#fc9f26" stroke="#8b4c29" stroke-width="2"/>
      <circle cx="48" cy="84" r="5" fill="#ffdf73"/>
      <path d="M14 74C31 59 15 16 50 16S69 59 86 74Z" fill="url(#chime${i})" stroke="var(--deep)" stroke-width="2"/>
      <path d="M29 30Q50 23 71 30M23 62Q50 55 77 62" fill="none" stroke="#ffe189" stroke-width="3"/>
      <path d="M22 66Q50 59 78 66" fill="none" stroke="#ffd355" stroke-width="1.5"/>
      <g fill="#fff4bd">${motifs[i]}<circle cx="32" cy="46" r="2"/><circle cx="68" cy="46" r="2"/></g>
      <path d="M14 73Q50 64 86 73Q92 76 86 81Q50 74 14 81Q8 76 14 73Z" fill="#ffb52e" stroke="#ac5324" stroke-width="1.8"/>
      <path d="M16 75Q50 67 84 75" fill="none" stroke="#ffe99e" stroke-width="3" stroke-linecap="round"/>
    </g>
  </svg>`;
}

// A short, singable phrase grows by one note each round.
const tunes=[[0,1,2,3,2],[2,1,0,3,2],[1,3,2,1,0],[3,2,1,0,2]];
export function bellGame(host,es,soundOn,finish,leave){
  const tr=(en,mx)=>es?mx:en;
  const names=es?['Sol','Rombo','Luna','Flor']:['Sun','Diamond','Moon','Flower'];
  const tune=tunes[Math.floor(Math.random()*tunes.length)];
  host.innerHTML=`
    <div class="bells-game" role="dialog" aria-modal="true" lang="${es?'es-MX':'en'}" aria-labelledby="chime-title">
      <section class="bells-board">
        <div class="bells-head">
          <button class="bells-sound"></button>
          <div><span class="bells-round"></span><h2 id="chime-title">${tr('San Luis Bells','Campanas de San Luis')}</h2></div>
          <button class="bells-close" aria-label="${tr('Close','Cerrar')}">${icon('<path d="M6 6l12 12M18 6 6 18"/>')}</button>
        </div>
        <div class="bells-hint" role="status"></div>
        <div class="bells-keys">${names.map((name,i)=>`
          <button class="bells-key" style="${noteStyle(i)}" data-note="${i+1}" aria-label="${tr('Bell','Campana')} ${i+1}, ${name}">
            ${paintedBell(i)}<b>${i+1}</b>
          </button>`).join('')}</div>
        <div class="bells-actions">
          <div class="bells-dots" aria-hidden="true"></div>
          <button class="bells-start">${play}${tr('Start','Empezar')}</button>
        </div>
      </section>
    </div>`;
  const get=part=>host.querySelector('.bells-'+part);
  const keys=[...host.querySelectorAll('.bells-key')];
  const start=get('start'),sound=get('sound'),dots=get('dots'),hint=get('hint');
  const timers=new Set();
  let ctx,phase='intro',round=1,correct=0,misses=0,lightTimer;
  function later(ms,fn){
    const id=setTimeout(()=>{timers.delete(id);fn()},ms);
    timers.add(id);
  }
  function toggleSound(){
    sound.setAttribute('aria-label',soundOn?tr('Mute bells','Silenciar campanas'):tr('Unmute bells','Activar sonido'));
    sound.innerHTML=icon('<path d="M3 9h4l5-4v14l-5-4H3z"/>'+(soundOn?'<path d="M16 8q4 4 0 8m3-11q7 7 0 14"/>':'<path d="M16 9l6 6m0-6-6 6"/>'));
  }
  function unlock(){
    if(!soundOn)return;
    try{
      ctx??=new (window.AudioContext||window.webkitAudioContext)();
      if(ctx.state!=='running')ctx.resume().catch(()=>{});
    }catch{soundOn=false;toggleSound()}
  }
  function chime(i){
    if(!ctx||!soundOn)return;
    const now=ctx.currentTime;
    // The higher partials fade first, leaving a soft fundamental.
    for(const [ratio,level,duration] of [[1,.17,1.45],[2.01,.065,.84],[3.04,.033,.47],[5.43,.01,.19]]){
      const osc=ctx.createOscillator(),amp=ctx.createGain();
      osc.frequency.value=[392,494,587.33,784][i]*ratio;
      amp.gain.setValueAtTime(0,now);
      amp.gain.linearRampToValueAtTime(level,now+.009);
      amp.gain.exponentialRampToValueAtTime(.0001,now+duration);
      osc.connect(amp).connect(ctx.destination);
      osc.start(now);
      osc.stop(now+duration);
    }
  }
  function flash(i,wrong=false){
    const button=keys[i];
    resetLight();
    void button.offsetWidth;
    button.classList.add(wrong?'is-missed':'is-ringing');
    lightTimer=setTimeout(resetLight,470);
    if(!wrong)chime(i);
  }
  function resetLight(){
    clearTimeout(lightTimer);
    for(const key of keys)key.classList.remove('is-ringing','is-missed');
  }
  function progress(count){
    dots.innerHTML=tune.slice(0,round+2).map((i,n)=>n<count
      ?`<span style="${noteStyle(i)}">${i+1}</span>`:'<span></span>').join('');
  }
  function state(next,text){
    phase=next;
    hint.textContent=text;
    start.disabled=phase!=='intro'&&phase!=='echo';
    for(const key of keys)key.disabled=start.disabled;
    get('round').textContent=tr('Round ','Ronda ')+round+' / 3';
  }
  function listen(){
    resetLight();
    progress(0);
    state('listen',tr('Watch which bells light up.','Fíjate en las campanas que brillan.'));
    function next(step){
      if(step===round+2){
        progress(correct);
        state('echo',tr('Your turn! Repeat the tune.','¡Tu turno! Repite la melodía.'));
        keys[0].focus({preventScroll:true});
        return;
      }
      flash(tune[step]);
      progress(step+1);
      hint.textContent=tr('Watch','Observa')+' · '+(tune[step]+1)+' '+names[tune[step]];
      later(690,()=>next(step+1));
    }
    later(520,()=>next(0));
  }
  function strike(i){
    if(phase!=='echo'&&phase!=='intro')return;
    unlock();
    if(phase==='intro'){
      flash(i);
      return;
    }
    if(i!==tune[correct]){
      misses++;
      flash(i,true);
      state('miss',tr('Try that note again!','¡Intenta esa nota otra vez!'));
      later(470,()=>{
        resetLight();
        const target=tune[correct];
        if(misses>1){
          state('echo',tr('Try bell ','Toca la campana ')+(target+1)+' · '+names[target]);
          flash(target);
        }else state('echo',tr('Keep going, or replay the tune.','Sigue o escucha otra vez.'));
      });
      return;
    }
    misses=0;
    flash(i);
    progress(++correct);
    if(correct<round+2){
      hint.textContent=tr('Nice! What comes next?','¡Bien! ¿Cuál sigue?');
      return;
    }
    state('won',round===3?tr('All three tunes!','¡Tres melodías completas!'):tr('Well played!','¡Muy bien!'));
    later(990,()=>{
      if(round===3){finish();return}
      round++;correct=0;listen();
    });
  }
  function cleanup(){
    resetLight();
    for(const id of timers)clearTimeout(id);
    timers.clear();
    window.removeEventListener('keydown',keyboard,true);
    if(ctx)ctx.close().catch(()=>{});
    host.replaceChildren();
  }
  function keyboard(e){
    if(e.ctrlKey||e.altKey||e.metaKey)return;
    if(e.key==='Tab'){
      const active=[...host.querySelectorAll('button:enabled')];
      const n=active.indexOf(document.activeElement);
      e.preventDefault();
      active[(n+(e.shiftKey?-1:1)+active.length)%active.length].focus();
      return;
    }
    if(!['Escape','1','2','3','4'].includes(e.key))return;
    e.preventDefault();e.stopImmediatePropagation();
    if(!e.repeat)e.key==='Escape'?leave():strike(Number(e.key)-1);
  }
  keys.forEach((key,i)=>key.onclick=()=>strike(i));
  get('close').onclick=()=>leave();
  sound.onclick=()=>{
    soundOn=!soundOn;
    if(!soundOn&&ctx){ctx.close().catch(()=>{});ctx=null}
    unlock();
    toggleSound();
  };
  start.onclick=()=>{
    unlock();
    if(phase==='intro')start.innerHTML=replay+tr('Replay','Repetir');
    listen();
  };
  toggleSound();
  state('intro',tr('Watch the bells, then repeat the tune.','Mira las campanas y repite la melodía.'));
  window.addEventListener('keydown',keyboard,true);
  start.focus({preventScroll:true});
  return cleanup;
}
