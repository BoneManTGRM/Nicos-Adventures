import {charge,directMate,input,newCourt,owner,perfect,range,tickCourt,timeMachine} from './play.js';
import {hoopsAudio} from './hoops-audio.js';
import {park} from './park.js';
import {icon} from './icons.js';
import './street.css';

const $=id=>document.getElementById(id);
const glyphs={
  spin:'M18 8a7 7 0 1 0 0 8M18 4v5h-5M22 13l-2 3-2-3',
  cross:'M3 7h3c6 0 6 10 12 10h3m-3-3 3 3-3 3M3 17h3c6 0 6-10 12-10h3m-3-3 3 3-3 3',
  pass:'M2 12h16m-5-6 6 6-6 6M3 7h5M3 17h5M22 6v12',
  shoot:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M4 6c5 3 11 9 16 12M6 20C9 15 15 9 18 4M2 11c6 1 9 6 9 11M13 2c0 6 5 10 9 10',
  wave:'M5 14V7a1.6 1.6 0 0 1 3.2 0v4-7a1.55 1.55 0 0 1 3.1 0v7-8a1.55 1.55 0 0 1 3.1 0v8-6a1.55 1.55 0 0 1 3.1 0v9l2-2a1.6 1.6 0 0 1 2.3 2l-5 6C11 25 5 20 5 14Z',
  clock:'M21 13a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9 1h6M12 8v5l3 1'
};
function art(parent,id){
  if(!glyphs[id])return icon(parent,id);
  parent.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+glyphs[id]+'"/></svg>';
}

export async function start(es){
  const tr=(en,mx)=>es?mx:en;
  const lang=es?'es-MX':'en';
  const names=['Nico','Mateo'];
  const sound=hoopsAudio();
  document.documentElement.lang=lang;
  document.title=tr('Streetball · The Everything Remote','Básquet · El control de todo')+' · Nico’s World';
  const actions=[
    ['undo','back','Rewind','Atrás'],['slow','slow','Slow','Lento'],['fake','jump','Fake','Finta'],
    ['wave','wave','Wave','Saluda'],['view','camera','View','Vista'],
    ['cross','cross','Cross','Cambio'],['pass','pass','Pass','Pase'],['spin','spin','Spin','Giro'],['shoot','shoot','Shoot','Tira']
  ];
  const key=([id,img,en,mx])=>'<button id="'+id+'"><i data-pic="'+img+'"></i><span>'+tr(en,mx)+'</span></button>';
  const main=document.querySelector('main');
  main.id='street';
  main.innerHTML=`
    <section id="match">
      <canvas id="park" aria-label="${tr('Tap the court to move your teammate. Drag to orbit.','Toca la cancha para mover a tu compañero. Arrastra para girar la cámara.')}"></canvas>
      <nav>
        <button id="dial"><strong>CH 07</strong>${tr('Streetball','Básquet')}<i data-pic="down"></i></button>
        <button id="points" aria-label="${tr('Score and challenges','Puntos y retos')}"><b>0</b><small>PTS</small></button>
        <button id="sound" aria-label="${tr('Sound','Sonido')}"><i data-pic="sound"></i></button>
        <button id="break" aria-label="${tr('Pause and menu','Pausa y menú')}"><i data-pic="pause"></i></button>
      </nav>
      <div id="courtNote" role="status" hidden></div>
      <div id="power" hidden><div><span></span><b></b></div></div>
      <button id="coach"><i data-pic="help"></i><span></span></button>
      <div id="loader"><div id="sweep"></div><strong>TLALMANALCO · MÉXICO</strong></div>
    </section>
    <section id="gamepad" aria-label="${tr('Remote control','Control remoto')}">
      <div id="lineup">
        <div id="brand">${tr('THE EVERYTHING','EL CONTROL')} <b>${tr('REMOTE','DE TODO')}</b></div>
        <div id="jersey"></div>
        <button id="timer"><i data-pic="clock"></i><span></span><i data-pic="down"></i></button>
      </div>
      <div id="timekeys">${actions.slice(0,5).map(key).join('')}</div>
      <div id="grip">
        <div id="stick" role="group" aria-label="${tr('Move','Mover')}">
          <i data-pic="arrow"></i><i data-pic="arrow"></i><i data-pic="arrow"></i><i data-pic="arrow"></i>
          <div id="nub"></div>
        </div>
        <div id="status"><b></b><span></span></div>
        <div id="skills">${actions.slice(5).map(key).join('')}</div>
      </div>
    </section>`;
  for(const el of main.querySelectorAll('[data-pic]'))art(el,el.dataset.pic);
  const panel=$('panel'),content=$('content');
  art($('close').querySelector('i'),'close');
  $('close').ariaLabel=tr('Close','Cerrar');
  const world=await park($('park'));
  $('loader').remove();
  let s=newCourt(),history=timeMachine(),last=0,slow=false,undo=false,silent=false,stick=null,orbit=null,shot=null;
  const held=new Set(),axis={x:0,z:0};
  let best=0,medals=0;
  try{
    best=Number(localStorage.getItem('nico.hoops.best'))||0;
    medals=Number(localStorage.getItem('nico.hoops.moves'))||0;
  }catch{}
  function save(){
    try{localStorage.setItem('nico.hoops.best',String(best));localStorage.setItem('nico.hoops.moves',String(medals))}catch{}
  }
  const fx=(id,n)=>{if(!silent)sound.play(id,n)};
  const unlock=()=>{if(!silent)sound.unlock()};
  const text=(node,t)=>{if(node.textContent!==String(t))node.textContent=t};
  const state=(node,b)=>node.setAttribute('aria-pressed',String(b));
  function releaseStick(){
    stick=null;axis.x=axis.z=0;$('nub').style.transform='';
  }
  function cancelShot(){
    shot=null;
    $('shoot').classList.remove('held');
    if(s.phase==='gather'){s.phase='dribble';s.age=0;owner(s).bend=0}
  }
  function releaseAll(){
    releaseStick();cancelShot();held.clear();orbit=null;endUndo();
    for(const b of main.querySelectorAll('.held'))b.classList.remove('held');
  }
  function resume(){
    if(s.phase==='over'){restart(false);return}
    panel.close();last=0;
  }
  function popup(hint,title){
    releaseAll();
    $('eyebrow').textContent=hint;
    $('title').textContent=title;
    content.replaceChildren();
    if(!panel.open)panel.showModal();
    panel.scrollTop=0;
  }
  function row(label,fn,symbol){
    const b=document.createElement('button');
    if(symbol){const i=document.createElement('i');art(i,symbol);b.append(i)}
    b.append(label);b.onclick=fn;content.append(b);
    return b;
  }
  function note(msg){const p=document.createElement('p');p.textContent=msg;content.append(p)}
  function link(label,url){
    const a=document.createElement('a');a.href=url;a.textContent=label;content.append(a);
  }
  const back=()=>row(tr('Play','Jugar'),resume).className='primary';
  function stations(){
    popup('NICO’S WORLD',tr('Choose a channel','Elige un canal'));
    row('CH 07   ·   '+tr('Streetball in 3D','Básquet en 3D'),resume,'shoot').className='active';
    ['Tlalmanalco','Acapulco','Ciudad de México',tr('Basketball footage','Video de básquet'),tr('Skate park','Pista'),tr('Sunset','Atardecer')].forEach((name,i)=>{
      link('CH 0'+(i+1)+'   ·   '+name,'?ch='+(i+1)+'&lang='+lang);
    });
    link(tr('Back to the arcade','Volver a los juegos'),'/?play=arcade');
  }
  const goals=[
    tr('Score after a crossover','Anota tras cambiar de mano'),
    tr('Score after a spin','Anota después de un giro'),
    tr('Pass and score with your teammate','Pasa y anota con tu compañero'),
    tr('Dunk from inside 1.7 m','Clava a menos de 1.7 m'),
    tr('Make a three from 6.3 m out','Anota un triple desde 6.3 m')
  ];
  function board(){
    popup('TLALMANALCO   /   '+tr('BEST IN 60 S','RÉCORD EN 60 S')+'   '+best+' PTS',tr('Court challenges','Retos de cancha'));
    goals.forEach((msg,i)=>{const ok=medals&(1<<i);row(msg,resume,ok?'star':'aim').classList.toggle('active',!!ok)});
    note(tr('Make the basket before your next miss. Earned stars stay on this device.','Encesta antes de fallar. Tus estrellas se guardan en este dispositivo.'));
    back();
  }
  function help(){
    popup('CH 07   /   TLALMANALCO',tr('Your moves','Tus jugadas'));
    note(tr('Push the stick a little to walk or all the way to run. Drag the court to look around. View centers the camera and toggles wide view.',
      'Mueve un poco la palanca para caminar o hasta el borde para correr. Arrastra la cancha para mirar alrededor. Vista centra la cámara y cambia el zoom.'));
    note(tr('Tap a spot on the court to send your teammate there. Pass at any time to take control when he catches it.',
      'Toca un lugar de la cancha para mandar a tu compañero. Dale un pase cuando quieras y contrólalo al recibir el balón.'));
    note(tr('Hold Shoot and release in green. Tap for a quick shot up close. Get within 1.7 m for a dunk.',
      'Mantén Tira y suelta en verde. Toca para tirar de cerca. A menos de 1.7 m puedes clavar.'));
    note(tr('Cross changes hands. Spin turns your player. Try a fake or wave. Hold Rewind, then release to try another play.',
      'Cambio cambia de mano. Giro hace girar al jugador. Prueba una finta o saluda. Mantén Atrás y suelta para probar otra jugada.'));
    note(tr('Keyboard · WASD or arrows to move, Space to shoot, P pass, C cross, X spin, F fake, H wave, R rewind, V view, L slow.','Teclado · WASD o flechas para mover, espacio para tirar, P pase, C cambio, X giro, F finta, H saludo, R atrás, V vista, L lento.'));
    back();row(tr('Court challenges','Retos de cancha'),board,'star');
  }
  function restart(timed){
    releaseAll();world.reset();s=newCourt(timed);history=timeMachine();
    slow=false;state($('slow'),false);state($('view'),false);resume();fx('whistle');
  }
  function modes(){
    popup('NICO’S WORLD',tr('Choose a game','Elige un juego'));
    row(tr('Free play','Juego libre'),()=>restart(false),'shoot');
    row(tr('60-second challenge','Reto de 60 segundos'),()=>restart(true),'clock');
    note(tr('Start a fresh score. Your clock starts on your first move.','Empieza desde cero. El reloj arranca con tu primer movimiento.'));
    back();
  }
  function menu(){
    popup('NICO’S WORLD   /   CH 07',tr('Streetball','Básquet'));
    back();
    row(tr('How to play','Cómo jugar'),help,'help');
    row(tr('Court challenges','Retos de cancha'),board,'star');
    row(tr('Free play or 60 seconds','Juego libre o 60 segundos'),modes,'clock');
    row(tr('Change channel','Cambiar canal'),stations,'list');
    row(tr('Restart','Reiniciar'),()=>restart(s.timed),'reset');
    link(es?'English':'Español','?ch=7&lang='+(es?'en':'es-MX'));
    link(tr('Back to the arcade','Volver a los juegos'),'/?play=arcade');
  }
  function finished(){
    best=Math.max(best,s.score);save();
    popup(tr('TIME UP','TIEMPO')+'   /   '+best+' '+tr('BEST','RÉCORD'),s.score+' PTS');
    note(s.goals+' / '+s.attempts+tr(' shots made',' tiros anotados'));
    row(tr('Play again','Otra partida'),()=>restart(true)).className='primary';
    row(tr('Free play','Juego libre'),()=>restart(false),'play');
    row(tr('Change channel','Cambiar canal'),stations,'list');
  }
  $('close').onclick=resume;panel.oncancel=e=>{e.preventDefault();resume()};
  panel.onclick=e=>{if(e.target===panel&&e.clientX!==0){
    const r=panel.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)resume();
  }};
  $('points').onclick=board;$('timer').onclick=modes;$('dial').onclick=stations;
  $('break').onclick=menu;$('coach').onclick=help;
  $('sound').onclick=()=>{
    silent=!silent;sound.mute(silent);
    art($('sound').firstChild,silent?'silent':'sound');state($('sound'),!silent);
    if(!silent){unlock();fx('catch')}
  };
  function action(id){
    if(panel.open||undo)return;
    if(id==='slow'){slow=!slow;state($('slow'),slow);return}
    if(id==='view'){state($('view'),world.camera());return}
    input(s,id,fx);
  }
  function beginUndo(){
    cancelShot();undo=true;state($('undo'),true);
  }
  function endUndo(){
    if(undo&&s.phase==='gather'&&shot===null)cancelShot();
    undo=false;state($('undo'),false);
  }
  function down(id,pointer){
    if(id==='undo'){beginUndo();return}
    if(id==='shoot'){
      if(shot!==null||undo)return;
      shot=pointer;$('shoot').classList.add('held');
    }
    action(id);
  }
  function up(id,pointer,cancel=false){
    if(id==='undo')endUndo();
    if(id==='shoot'&&shot===pointer){
      if(!cancel)action('up');
      cancelShot();
    }
  }
  document.addEventListener('pointerdown',unlock,{capture:true});
  for(const [id] of actions){
    const b=$(id);
    let pointer=null;
    b.onpointerdown=e=>{
      if((pointer!==null&&b.hasPointerCapture(pointer))||e.button!==0||panel.open)return;
      e.preventDefault();b.setPointerCapture(e.pointerId);pointer=e.pointerId;
      down(id,pointer);b.classList.add('held');
    };
    b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{
      if(e.pointerId!==pointer)return;
      up(id,pointer,e.type!=='pointerup');pointer=null;b.classList.remove('held');
    };
    b.onclick=e=>{if(e.detail===0){down(id,'key');up(id,'key')}};
  }
  const analog=$('stick');
  function steer(e){
    if(e.pointerId!==stick)return;
    const r=analog.getBoundingClientRect(),radius=r.width*.32;
    const dx=e.clientX-r.left-r.width/2,dz=e.clientY-r.top-r.height/2;
    const scale=Math.max(radius,Math.hypot(dx,dz));
    axis.x=dx/scale;axis.z=dz/scale;
    $('nub').style.transform='translate('+axis.x*radius+'px,'+axis.z*radius+'px)';
  }
  analog.onpointerdown=e=>{
    if(stick!==null||e.button!==0)return;
    e.preventDefault();stick=e.pointerId;analog.setPointerCapture(stick);steer(e);
  };
  analog.onpointermove=steer;
  analog.onpointerup=analog.onpointercancel=analog.onlostpointercapture=e=>{if(e.pointerId===stick)releaseStick()};
  const screen=$('park');
  screen.onpointerdown=e=>{
    if(orbit||e.button!==0)return;
    screen.setPointerCapture(e.pointerId);orbit={id:e.pointerId,x:e.clientX,start:e.clientX,y:e.clientY,drag:false};
  };
  screen.onpointermove=e=>{
    if(orbit?.id!==e.pointerId)return;
    if(!orbit.drag&&Math.hypot(orbit.start-e.clientX,orbit.y-e.clientY)<8)return;
    orbit.drag=true;
    world.rotate((orbit.x-e.clientX)*4.7/screen.clientWidth);orbit.x=e.clientX;
  };
  screen.onpointerup=screen.onpointercancel=screen.onlostpointercapture=e=>{
    if(orbit?.id!==e.pointerId)return;
    if(e.type==='pointerup'&&!orbit.drag&&!undo&&!panel.open){
      const spot=world.spot(e.clientX,e.clientY);
      if(spot)directMate(s,spot);
    }
    orbit=null;
  };
  const controls={Space:'shoot',KeyR:'undo',KeyP:'pass',KeyC:'cross',KeyX:'spin',KeyH:'wave',KeyF:'fake',KeyL:'slow',KeyV:'view'};
  window.onkeydown=e=>{
    if(panel.open||e.metaKey||e.altKey||e.ctrlKey)return;
    if(e.code==='Escape'){menu();return}
    if(!controls[e.code]&&!/^(Arrow|Key[WASD])/.test(e.code))return;
    e.preventDefault();if(e.repeat)return;
    unlock();held.add(e.code);if(controls[e.code])down(controls[e.code],'keyboard');
  };
  window.onkeyup=e=>{held.delete(e.code);if(controls[e.code])up(controls[e.code],'keyboard')};
  window.onblur=releaseAll;
  document.addEventListener('visibilitychange',()=>{releaseAll();last=0});
  window.oncontextmenu=e=>e.preventDefault();
  const pressed=(a,b)=>Number(held.has(a)||held.has(b));
  const notes={cut:tr('Moving into position','Buscando espacio'),cross:tr('Crossover','Cambio de mano'),spin:tr('Spin move','Giro'),short:tr('Short · Hold longer','Corto · Mantén más'),
    long:tr('Long · Release earlier','Largo · Suelta antes'),rim:tr('Off the rim','Tocó el aro'),
    basket:tr('Bucket  +2','Canasta  +2'),dunk:tr('Dunk!  +2','¡Clavada!  +2'),three:tr('Three!  +3','¡Triple!  +3'),
    assist:tr('Your turn','Tu turno')};
  const meter=$('power'),status=$('courtNote');
  function hud(){
    const p=owner(s),d=range(p),aim=s.phase==='gather';
    const next=medals|s.style;
    if(next!==medals){medals=next;save()}
    text($('jersey'),names[s.active]+' · '+(s.active?'11':'07'));
    text($('status').firstChild,d.toFixed(1)+' m');
    text($('status').lastChild,d<=1.74?tr('DUNK','CLAVA'):d>=6.25?'3 PTS':'2 PTS');
    text($('points').firstChild,s.score);
    text($('timer').querySelector('span'),s.timed?Math.ceil(s.remaining)+' s':tr('Free play','Libre'));
    text($('shoot').lastChild,d<=1.74?tr('Dunk','Clava'):tr('Shoot','Tira'));
    text($('pass').lastChild,s.phase==='loose'&&!s.landing?tr('Get','Pide'):tr('Pass','Pase'));
    const line=undo?tr('Release to change the play','Suelta y cambia la jugada'):
      aim?tr('Release in green','Suelta en verde'):
      d<=1.74?tr('Tap Dunk to finish at the rim','Toca Clava para encestar'):
      s.target?tr('Pass to switch players','Pasa para cambiar de jugador'):
      !s.started&&s.clock%9>4.7?tr('Tap the court to move Mateo','Toca la cancha para mover a Mateo'):
      !s.started?tr('Move with the stick · Hold Shoot','Usa la palanca · Mantén Tira'):
      d<5.1?tr('Tap Shoot or drive in for a dunk','Toca Tira o acércate para clavar'):
      tr('Hold Shoot · Release in green','Mantén Tira · Suelta en verde');
    text($('coach').lastChild,line);
    meter.hidden=!aim;
    if(aim){
      const pos=charge(s),w=perfect(d);
      meter.style.setProperty('--at',pos*100+'%');
      meter.style.setProperty('--radius',w*100+'%');
      meter.classList.toggle('green',Math.abs(pos-.68)<=w);
    }
    status.hidden=!undo&&!s.ttl;
    if(!status.hidden)text(status,undo?'◀◀  '+(history.size/30).toFixed(1)+' s':notes[s.message]);
  }
  function loop(ms){
    const dt=last?Math.min(.1,(ms-last)/1000):0;last=ms;
    if(!panel.open&&!document.hidden){
      if(undo)history.rewind(s,dt);
      else{
        let x=axis.x+pressed('KeyD','ArrowRight')-pressed('KeyA','ArrowLeft');
        let z=axis.z+pressed('KeyS','ArrowDown')-pressed('KeyW','ArrowUp');
        const norm=Math.max(1,Math.hypot(x,z));
        const move=world.project({x:x/norm,z:z/norm});
        let remaining=dt*(slow?.35:1);
        while(remaining>1e-9){
          const step=Math.min(1/120,remaining);
          history.remember(s,step);tickCourt(s,step,move,fx);remaining-=step;
        }
      }
      world.draw(s,dt);hud();
      if(s.phase==='over')finished();
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}
