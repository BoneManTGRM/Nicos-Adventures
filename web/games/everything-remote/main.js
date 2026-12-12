import {scene,subjects,jogWheel,selected,pose,rate,size,jump,nudge,mute,tune,channels,reset,record,copy,place,tick,duration} from './director.js';
import {readStars,saveStars,takes} from './takes.js';
import {film} from './camera.js';
import {icon} from './icons.js';
import {makeAudio} from './audio.js';

const $=id=>document.getElementById(id);
const key=id=>document.querySelector('[data-act="'+id+'"]');
const panel=$('panel'), content=$('content'), canvas=$('scene');
const es=(new URLSearchParams(location.search).get('lang')||navigator.language).startsWith('es');
const tr=(en,mx)=>es?mx:en;
const title=tr('The Everything Remote','El control de todo');
const names={world:tr('Everyone','Todos'),skater:tr('Skater','Patinador'),dog:tr('Dog','Perro'),roller:tr('Roller','Patinadora'),car:tr('Car','Coche'),ball:tr('Ball','Balón')};
const labels={
  channels:['Change channel','Cambiar canal'],snap:['Take a photo','Tomar foto'],menu:['Menu','Menú'],
  audio:['Game sound','Sonido del juego'],task:['Challenge','Reto'],targets:['Choose target','Elegir objetivo'],
  close:['Close','Cerrar'],world:['All','Todo'],next:['Next','Otro'],back:['Rewind','Atrás'],slow:['Slow','Lento'],
  pause:['Pause','Pausa'],play:['Play','Play'],fast:['Fast','Rápido'],jump:['Jump','Salto'],
  record:['Rec','Grabar'],copy:['Copy','Copiar'],mute:['Mute','Mudo'],reset:['Reset','Reiniciar'],
  grow:['Grow','Agrandar'],shrink:['Shrink','Reducir'],chUp:['Next channel','Canal siguiente'],chDown:['Previous channel','Canal anterior'],
  left:['Left','Izquierda'],right:['Right','Derecha'],up:['Up','Subir'],down:['Down','Bajar']
};
const directions={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
const sounds=makeAudio();
const two=n=>String(n).padStart(2,'0');
const stars=readStars();
const subjectsAndWorld=[...subjects,'world'];
const motionKeys=['back','slow','pause','play','fast'];
let state=scene(),take=0,done=false,quiet=false,view,stamp='',last=0,toastTimer;
let drag=null,held=null,jog=null,ignoreClick=false,shownJog=false;
document.documentElement.lang=es?'es-MX':'en';
document.title=title+' · Nico’s World';
$('remote').setAttribute('aria-label',title);
$('tv').setAttribute('aria-label',tr('Television','Televisión'));
$('scene').setAttribute('aria-label',tr('Tap any subject to select it. Drag to place.','Toca un objetivo para elegirlo. Arrástralo para ubicarlo.'));
if(es)document.querySelector('.brand em').innerHTML='EL CONTROL <span>DE TODO</span>';
$('vol').textContent=tr('Size','Tamaño');
for(const node of document.querySelectorAll('[data-icon]'))icon(node,node.dataset.icon);
for(const [action,text] of Object.entries(labels)){
  const b=key(action),label=tr(...text);
  b.setAttribute('aria-label',label);b.title=label;
  if(action!=='task'&&action!=='targets'&&b.querySelector('small'))b.querySelector('small').textContent=label;
}
function toast(msg,ms=1450){
  clearTimeout(toastTimer);
  $('toast').textContent=msg;$('toast').hidden=false;
  toastTimer=setTimeout(()=>$('toast').hidden=true,ms);
}
function sound(){
  const s=state;
  const volume=a=>a.muted?0:a.rate;
  sounds.update({channel:s.channel,rate:volume(s.world),muted:quiet,objectMuted:s.cast.skater.muted,
    hidden:panel.open||document.hidden,skaterRate:volume(s.cast.skater),carRate:volume(s.cast.car),
    rollerRate:volume(s.cast.roller),dogRate:volume(s.cast.dog),ballRate:volume(s.cast.ball),ballTime:s.cast.ball.time});
}
function pressed(action,value){key(action).setAttribute('aria-pressed',String(!!value))}
function speed(rate){
  if(!rate)return tr('PAUSED','PAUSA');
  return (rate<0?'−':'')+(Math.abs(rate)===.25?'¼':Math.abs(rate))+'×';
}
function sync(){
  const s=state,a=selected(s);
  $('number').textContent='CH '+two(s.channel+1);
  $('place').textContent=s.channel===2&&$('screen').clientWidth<425?'CDMX':channels[s.channel];
  $('channel').setAttribute('aria-label',tr('Change channel','Cambiar canal')+' · '+channels[s.channel]);
  document.querySelector('main').style.setProperty('--bg','url(/games/everything-remote/'+(s.channel?'channels':'plaza')+'.webp)');
  $('who').textContent=names[a.id];
  $('info').textContent=speed(a.rate)+' · '+Math.round(a.size*100)+'%'+(a.loop?' ↻':'');
  $('lcd').setAttribute('aria-label',tr('Choose target','Elegir objetivo')+' · '+names[a.id]+' · '+$('info').textContent);
  for(const id of motionKeys)pressed(id,id===(a.rate===0?'pause':a.rate<0?'back':a.rate===1?'play':a.rate>1?'fast':'slow'));
  pressed('mute',a.muted);pressed('copy',a.loop);pressed('world',a.id==='world');pressed('record',s.rec);
  pressed('audio',!quiet);
  icon($('soundIcon'),quiet?'silent':'sound');
  icon($('recIcon'),s.rec?'stop':'record');
  $('recording').hidden=!s.rec;
  const recLabel=s.rec?tr('Stop','Fin'):tr(...labels.record);
  key('record').querySelector('small').textContent=recLabel;
  key('record').setAttribute('aria-label',recLabel);
  document.querySelector('.brand u').classList.toggle('busy',!!s.rec);
  sound();
}
function objective(){
  const t=takes[take];
  $('task').classList.toggle('done',done);
  $('taskCount').textContent=!t?tr('FREE PLAY','JUEGO LIBRE'):done?
    tr('TAKE COMPLETE','¡TOMA LISTA!')+'  ·  ★ '+stars.size+'/'+takes.length:
    tr('TAKE ','TOMA ')+two(take+1)+' / '+takes.length;
  $('taskName').textContent=!t?tr('Tap a subject or drag it anywhere.','Toca o arrastra a quien quieras.'):
    done?(take===takes.length-1?tr('See your stars','Ver tus estrellas'):tr('Next challenge','Siguiente reto')):tr(...t.text);
  $('task').setAttribute('aria-label',$('taskCount').textContent+'. '+$('taskName').textContent);
  icon($('goalIcon'),!t?'list':done?'next':'help');
  icon($('task').firstElementChild,done?'star':'take');
}
function check(){
  const t=takes[take];
  if(!t||done||!t.win(state.cast,state))return;
  done=true;stars.add(take);saveStars(stars);
  sounds.cue('win');objective();
}
function releaseKeys(){
  if(held)held.node.classList.remove('pushed');
  held=drag=null;
}
function release(){
  releaseKeys();jog=null;
}
function close(){
  panel.close();release();last=0;sync();
}
function open(heading,sub=title){
  release();$('toast').hidden=true;
  $('eyebrow').textContent=sub.toUpperCase();
  $('title').textContent=heading;content.replaceChildren();
  if(!panel.open)panel.showModal();
  panel.scrollTop=0;sound();
}
function tag(type,parent,text=''){
  const el=document.createElement(type);el.textContent=text;parent.append(el);return el;
}
function button(label,fn,symbol,parent=content){
  const b=tag('button',parent);
  if(symbol)icon(tag('i',b),symbol);
  tag('span',b,label);b.onclick=fn;
  return b;
}
function start(i){
  if(i!==-1){
    const tape=state.tape;
    state=scene();state.tape=tape;
    state.target=takes[i].target;state.channel=takes[i].channel||0;
  }
  done=false;take=i;objective();close();
}
function challenges(){
  open(tr('Director’s challenges','Retos de dirección'),'★ '+stars.size+' / '+takes.length);
  button(tr('Free play · Keep this scene','Juego libre · Conservar escena'),()=>start(-1),'play');
  takes.forEach((t,i)=>{
    const b=button(tr(...t.text),()=>start(i));
    const badge=document.createElement('em');badge.textContent=stars.has(i)?'★':two(i+1);b.prepend(badge);
    b.classList.toggle('active',take===i);b.classList.toggle('earned',stars.has(i));
  });
}
function task(){
  if(done&&take<takes.length-1)return start(take+1);
  if(take<0||done)return challenges();
  const t=takes[take];
  open(tr(...t.text),$('taskCount').textContent);
  tag('p',content,tr(...t.hint));
  button(tr('Continue','Continuar'),close).className='primary';
  button(tr('Restart take','Reiniciar toma'),()=>start(take),'reset');
  button(tr('All challenges','Todos los retos'),challenges,'list');
  button(tr('Free play','Juego libre'),()=>start(-1),'play');
}
function select(id){
  state.target=id;sync();sounds.cue('select');
}
function targets(){
  open(tr('Choose a target','Elige un objetivo'));
  const grid=tag('div',content);grid.className='targets';
  for(const id of subjectsAndWorld){
    const b=button(names[id],()=>{close();select(id)},id==='world'?'world':null,grid);
    if(id!=='world'){const face=view.portrait(id);face.className='thumb';b.prepend(face)}
    b.classList.toggle('active',state.target===id);
  }
  tag('p',content,tr('Or tap a subject in the scene. Tap the background to select everyone.','También puedes tocar un objetivo en la escena. Toca el fondo para elegir a todos.'));
}
function change(n){
  tune(state,n);sounds.cue('channel');sync();
}
function stations(){
  open(tr('Choose a channel','Elige un canal'));
  channels.forEach((name,i)=>{
    const b=button('CH '+two(i+1)+'  ·  '+name,()=>{close();change(i)},'play');
    b.classList.toggle('active',state.channel===i);
  });
}
function snapshot(){
  view.draw(state,performance.now()/1000,true);
  const data=canvas.toDataURL('image/jpeg',.95);
  view.draw(state,performance.now()/1000);
  open(tr('Your still','Tu foto'),channels[state.channel]);
  const im=tag('img',content);im.src=data;im.className='shot';im.alt=channels[state.channel];
  const a=tag('a',content,tr('Save photo','Guardar foto'));a.href=data;a.download='Nicos-World-'+Date.now()+'.jpg';a.className='primary';
  tag('p',content,tr('On iPhone you can also press and hold the photo to save it.','En iPhone también puedes mantener pulsada la foto para guardarla.'));
  button(tr('Back to the remote','Volver al control'),close,'play');
}
function help(){
  open(tr('How to play','Cómo jugar'));
  const notes=[
    ['aim','Tap someone, the green display or Next to choose a target. All controls the whole scene.','Toca a alguien, la pantalla verde u Otro para elegir. Todo controla la escena completa.'],
    ['back','Rewind cycles through 1×, 2× and 4× in reverse. Slow runs at ¼ speed. Play returns to 1×.','Atrás rebobina a 1×, 2× y 4×. Lento reproduce a ¼ de velocidad. Play vuelve a 1×.'],
    ['aim','Swipe the green display to fine-tune time. Slide back to undo. Lift to stay frozen. Tap to choose a target.','Desliza la pantalla verde para ajustar el tiempo. Regresa para deshacer. Suelta para congelar. Toca para elegir.'],
    ['jump','Use the arrows or drag to place and hold. Jump launches your target. Press Pause for a midair freeze.','Usa las flechas o arrastra para fijar la posición. Pulsa Salto y luego Pausa para congelar en el aire.'],
    ['plus','Size changes your target. CH takes your whole cast to a new location.','Tamaño agranda o reduce al objetivo. CH cambia el escenario.'],
    ['record','Press Rec, move your target, then Stop. You can record up to six seconds.','Pulsa Grabar, mueve al objetivo y pulsa Fin. Puedes grabar hasta seis segundos.'],
    ['copy','Copy loops the recorded path on your current target. Record All for an ensemble replay.','Copiar repite la trayectoria en el objetivo que elijas. Graba Todo para repetir la escena completa.'],
    ['silent','Mute silences a target. The speaker above controls all game audio.','Mudo silencia a un objetivo. La bocina de arriba controla el sonido del juego.'],
    ['reset','Reset restores your selection. Use All and Reset for a fresh scene. Stars and your recording stay.','Reiniciar restaura tu selección. Pulsa Todo y Reiniciar para restaurar la escena. Conservas las estrellas y la grabación.']
  ];
  for(const [symbol,en,mx] of notes){
    const row=tag('p',content);row.className='guide';
    icon(tag('i',row),symbol);tag('span',row,tr(en,mx));
  }
  button(tr('Continue','Continuar'),close).className='primary';
}
function menu(){
  open(title,'NICO’S WORLD');
  button(tr('Resume','Continuar'),close).className='primary';
  button(tr('Free play','Juego libre'),()=>start(-1),'play');
  button(tr('Challenges','Retos')+'  ·  '+stars.size+' / '+takes.length,challenges,'star');
  button(tr('How to play','Cómo jugar'),help,'help');
  button(tr('Reset scene','Reiniciar escena'),()=>{state.target='world';reset(state);state.rec=null;close()},'reset');
  const lang=tag('a',content,es?'English':'Español');lang.href='?lang='+(es?'en':'es-MX');
  const home=tag('a',content);icon(tag('i',home),'home');tag('span',home,tr('Back to Nico’s World','Volver a Nico’s World'));home.href='/?play=arcade';
}
const panels={menu,targets,channels:stations,snap:snapshot,task,close};
function message(result){
  if(result==='saved')toast(tr('Motion saved · Choose a target and press Copy','Movimiento listo · Elige un objetivo y pulsa Copiar'),2400);
  if(result==='short')toast(tr('Record a little longer','Graba un poco más'));
}
function move(id,amount){
  const [x,y]=directions[id];nudge(state,x*amount,y*amount);
}
function action(id){
  if(!view)return;
  if(Object.hasOwn(panels,id))return panels[id]();
  if(panel.open)return;
  const s=state;
  let cue='tap';
  if(motionKeys.includes(id)){
    rate(s,id);cue=id==='back'||id==='pause'?id:'play';
    if(id==='pause'&&!shownJog){
      shownJog=true;
      toast(tr('Swipe the green display to move through time','Desliza la pantalla verde para mover el tiempo'),2500);
    }
  }else if(Object.hasOwn(directions,id))move(id,.028);
  else switch(id){
    case 'world':return select('world');
    case 'next':return select(subjectsAndWorld[(subjectsAndWorld.indexOf(s.target)+1)%subjectsAndWorld.length]);
    case 'chUp':return change(s.channel+1);
    case 'chDown':return change(s.channel-1);
    case 'grow':case 'shrink':size(s,id==='grow'?1:-1);cue='size';break;
    case 'jump':jump(s);cue='play';break;
    case 'mute':
      mute(s);
      toast(names[s.target]+' · '+(selected(s).muted?tr('Muted','En silencio'):tr('Sound on','Sonido activo')));
      break;
    case 'audio':quiet=!quiet;break;
    case 'reset':
      if(s.rec)record(s);
      reset(s);cue='reset';break;
    case 'record':message(record(s));cue='record';break;
    case 'copy':
      if(!copy(s)){toast(tr('Press Rec to capture a move first','Primero pulsa Grabar para guardar un movimiento'));cue='error'}
      else {toast(tr('Looping','Repitiendo')+' · '+names[s.tape.source]+' → '+names[s.target]);cue='play'}
      break;
  }
  sync();sounds.cue(cue);check();
}
function beginGesture(){if(!quiet)sounds.unlock()}
function touchKey(node,id,e){
  if(e.button!==0||held||!view)return;
  e.preventDefault();node.setPointerCapture(e.pointerId);
  action(id);node.classList.add('pushed');
  held={node,id,pointer:e.pointerId,elapsed:0,repeat:.35};
}
document.addEventListener('pointerdown',beginGesture,{capture:true});
for(const b of document.querySelectorAll('[data-act]')){
  const id=b.dataset.act,repeat=Object.hasOwn(directions,id)||id==='grow'||id==='shrink';
  const instant=repeat||motionKeys.includes(id)||id==='jump'||id==='record';
  if(instant)b.addEventListener('pointerdown',e=>{
    if(repeat)touchKey(b,id,e);
    else if(e.button===0){e.preventDefault();action(id)}
  });
  b.addEventListener('click',e=>{
    if(id==='targets'&&ignoreClick&&e.detail!==0){ignoreClick=false;return}
    if(!instant||e.detail===0)action(id);
  });
}
for(const name of ['lostpointercapture','pointercancel','pointerup']){
  document.addEventListener(name,e=>{
    if(held?.pointer===e.pointerId){held.node.classList.remove('pushed');held=null}
  });
}
const display=$('lcd');
display.onpointerdown=e=>{
  if(!view||e.button!==0||jog)return;
  ignoreClick=false;
  display.setPointerCapture(e.pointerId);
  jog={id:e.pointerId,x:e.clientX,width:display.clientWidth,seek:jogWheel(state),target:state.target};
};
function scrub(e){
  if(!jog||e.pointerId!==jog.id||state.target!==jog.target)return;
  const delta=e.clientX-jog.x;
  if(!ignoreClick&&Math.abs(delta)<5)return;
  const offset=jog.seek(delta*4/jog.width);
  if(!ignoreClick){
    ignoreClick=true;
    releaseKeys();
    sync();
  }
  $('info').textContent=(offset<0?'−':'+')+Math.abs(offset).toFixed(2)+' s';
}
display.onpointermove=scrub;
display.onpointerup=display.onpointercancel=display.onlostpointercapture=e=>{
  if(!jog||e.pointerId!==jog.id)return;
  if(e.type==='pointerup')scrub(e);
  jog=null;
  if(ignoreClick){sync();check()}
};
function coords(e){
  const r=canvas.getBoundingClientRect();
  return [(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height];
}
canvas.onpointerdown=e=>{
  if(!view||e.button!==0||drag||panel.open)return;
  const [x,y]=coords(e),id=view.hit(x,y);
  select(id||'world');
  if(!id)return;
  e.preventDefault();canvas.setPointerCapture(e.pointerId);
  drag={pointer:e.pointerId,x,y,id,p:pose(selected(state)),moved:false};
};
function relocate(e){
  if(!drag||e.pointerId!==drag.pointer||drag.id!==state.target)return;
  const [x,y]=coords(e),dx=x-drag.x,dy=y-drag.y;
  if(!drag.moved&&Math.hypot(dx*canvas.clientWidth,dy*canvas.clientHeight)<5)return;
  drag.moved=true;
  place(state.cast[drag.id],drag.p.x+dx,drag.p.y+dy);
  if(stamp!==drag){sync();stamp=drag}
}
canvas.onpointermove=relocate;
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
  if(e.pointerId!==drag?.pointer)return;
  if(e.type==='pointerup')relocate(e);
  drag=null;stamp='';
};
panel.oncancel=e=>{e.preventDefault();close()};
panel.onclick=e=>{
  if(e.target!==panel)return;
  const r=panel.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();
};
const shortcuts={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',
  KeyJ:'jump',KeyR:'record',KeyC:'copy',KeyM:'mute',KeyA:'world',KeyN:'next',KeyS:'slow',KeyF:'fast',KeyB:'back',
  KeyP:'snap',Digit1:'station0',Digit2:'station1',Digit3:'station2',Equal:'grow',Minus:'shrink',Escape:'menu'};
window.addEventListener('keydown',e=>{
  if(!view||panel.open||e.altKey||e.ctrlKey||e.metaKey)return;
  const id=e.code==='Space'?(selected(state).rate===0?'play':'pause'):shortcuts[e.code];
  if(!id||e.repeat&&!Object.hasOwn(directions,id))return;
  e.preventDefault();beginGesture();
  if(id.startsWith('station'))change(Number(id.at(-1)));else action(id);
});
function interrupt(){release();last=0;sound()}
window.onblur=interrupt;document.addEventListener('visibilitychange',interrupt);
window.addEventListener('resize',()=>{if(view)sync()});
function frame(ms){
  const dt=last?Math.min(.1,(ms-last)/1000):0;last=ms;
  if(!panel.open&&!document.hidden){
    if(held){
      held.elapsed+=dt;
      if(Object.hasOwn(directions,held.id)){
        if(held.elapsed>.13)move(held.id,dt*.49);
      }else if(held.elapsed>=held.repeat){
        held.repeat+=.15;action(held.id);
      }
    }
    const result=tick(state,dt);
    if(result){sync();message(result)}
    if(state.rec)$('recording').querySelector('time').textContent=(duration-state.rec.elapsed).toFixed(1)+'s';
    check();
    view.draw(state,ms/1000,false,done?null:takes[take]?.mark);
  }
  requestAnimationFrame(frame);
}
film(canvas).then(camera=>{
  view=camera;sync();objective();$('loader').remove();
  requestAnimationFrame(frame);
}).catch(err=>{
  console.error(err);
  $('loader').textContent=tr('The scene couldn’t load.','No se pudo cargar la escena.');
  button(tr('Try again','Reintentar'),()=>location.reload(),'reset',$('loader'));
});
