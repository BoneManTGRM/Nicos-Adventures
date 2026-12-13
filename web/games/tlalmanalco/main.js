import {trips} from './trips.js';
import {dragFlight,padRadius,placeFlight,targetRing} from './flight.js';
import {postcard} from './postcard.js';
import {bindJump,leap} from './controls.js';
import {activities} from './activities.js';
import {readJourney,writeJourney} from './journey.js';
import {stops,trailhead} from './highlands.js';
import {stage} from './scene.js';
import {flowers,nearDoor,churchDoor,landmarks} from './layout.js';
import {findRoute,step,all,visitChurch,travelTo,visitTrail,nearbyAnimal,observe,relocate} from './play.js';
import {villageMap} from './map.js';
import {song} from './sound.js';

const $=id=>document.getElementById(id);
const canvas=$('world'),panel=$('panel'),music=song();
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
const {p,s}=readJourney();
let es=(window.NicoLocale?.preferred||new URLSearchParams(location.search).get('lang')||navigator.language).startsWith('es');
const tr=(en,mx)=>es?mx:en;
let game,sounding=false,t=0,finish=0,last=0,paused=false;
let lookout=false,eruption=0;
const markers=document.querySelectorAll('#summits span');
let stick=null,swipe=null,right=0,forward=0,timer,stamp='';
const keys=new Set();
let nextSave=5;
const tours=trips(p,s,{
  music,tr,dialog,save,close,choice,hud,release,toast,mobile,reduce:reduced,photo,
  journal:()=>adventure.journal(),waterfall:()=>travelTo(p,landmarks[2])
});
const adventure=activities(p,s,{
  tours,
  tr,save,close,choice,hud,dialog,toast,music,openMap,release,spanish:()=>es,sounding:()=>sounding,
  burst:win=>game.burst(p.x,p.z,win),
  freeze(){
    panel.close();release();paused=true;music.toggle(false);
    game.draw(p,t,1/60,s);
  }
});
function save(){return writeJourney(p,s)}
function toast(text,ms=2600) {
  clearTimeout(timer);
  $('toast').textContent=text;$('toast').classList.add('on');
  timer=setTimeout(()=>$('toast').classList.remove('on'),ms);
}
function label(id,en,mx){
  $(id).title=tr(en,mx);$(id).setAttribute('aria-label',tr(en,mx));
}
function hud(){
  adventure.refresh();tours.titles();
  document.documentElement.lang=es?'es-MX':'en';
  document.title=tr('Tlalmanalco · Nico’s World','Tlalmanalco · El Mundo de Nico');
  $('location').querySelector('strong').textContent=p.inside?'San Luis':p.z< -48?tr('Highlands','Sierra'):'Tlalmanalco';
  $('season').textContent=p.inside?tr('Church','Iglesia'):p.z< -48?countSeen()+' / 3':s.night?tr('Night','Noche'):tr('Spring','Primavera');
  refreshTrail();
  $('door').textContent=p.inside?tr('Exit church','Salir de la iglesia'):tr('Enter church','Entrar a la iglesia');
  $('eyes').hidden=!p.inside;
  $('eyes').textContent=p.firstPerson?tr('Show El Rayo','Ver al luchador'):tr('Look around','Mirar alrededor');
  label('atlas','Village map (M)','Mapa del pueblo (M)');
  label('sound',sounding?'Mute':'Sound on',sounding?'Silenciar':'Activar sonido');
  label('pause','Pause (Esc)','Pausa (Esc)');label('close','Close','Cerrar');
  label('pose','Lucha pose (P)','Pose de lucha (P)');label('jump',s.pilot&&!adventure.cup?'Double jump (Space)':'Jump (Space)',s.pilot&&!adventure.cup?'Salto doble (Espacio)':'Saltar (Espacio)');
  if(tours.flight)label('stick','Touch to position the balloon','Toca para colocar el globo');
  else label('stick','Drag to move','Arrastra para caminar');
  $('sound').querySelector('use').setAttribute('href',sounding?'#audio':'#mute');
  const count=flowers.filter((_,i)=>p.collected&(1<<i)).length;
  const progress=count+' / '+flowers.length;
  $('counter').querySelector('span').textContent=progress;
  label('counter',progress+' flowers · Show map',progress+' flores · Ver mapa');
}
function clock(){
  const h=(Math.floor(p.minutes/60)+(s.night?12:0))%24;
  const time=(h%12||12)+':'+String(Math.floor(p.minutes%60)).padStart(2,'0')+(h<12?' AM':' PM');
  if(stamp!==time){$('clock').textContent=time;stamp=time}
}
function release(){
  tours.resetInputs();keys.clear();stick=swipe=null;right=forward=0;
  $('knob').style.transform='';canvas.style.cursor='';
}
function close(){
  panel.close();paused=false;release();last=0;
  if(sounding)music.toggle(true);
  canvas.focus({preventScroll:true});
}
function choice(text,doIt){
  const b=document.createElement('button');b.textContent=text;b.onclick=doIt;$('choices').append(b);return b;
}
function arcade(){
  const a=document.createElement('a');a.href='/?play=arcade';a.textContent=tr('Nico’s World Arcade','Sala de juegos de Nico');$('choices').append(a);
}
function dialog(view,title,intro){
  release();paused=true;save();music.toggle(false);
  $('toast').classList.remove('on');
  panel.dataset.view=view;
  $('maps').hidden=view!=='map';
  $('title').textContent=title;$('intro').textContent=intro;
  $('page').replaceChildren();$('choices').replaceChildren();
  $('emblem').style.removeProperty('--mask');
  $('emblem').querySelector('use').setAttribute('href',view==='win'?'#flower':'#mask');
  if(!panel.open)panel.showModal();
  panel.scrollTop=0;
}
function photo(){
  if(!game||adventure.bells||adventure.cup||finish)return;
  const subject=tours.flight?tr('Above the valley','Sobre el valle'):tours.cave?tr('Crystal grotto','Gruta de cristal'):
    p.inside?'San Luis Obispo':p.z< -48?tr('Mountain trails','Senderos'):s.night?tr('Lantern night','Noche de faroles'):tr('Valley of the volcanoes','Valle de los volcanes');
  const title=tr('My postcard','Mi postal');
  dialog('postcard',title,tr('Save this view or hold the photo to copy it.','Guarda la vista o mantén pulsada la foto para copiarla.'));
  if(tours.flight)game.flight(tours.flight,t,1/60,s,adventure.party,true);
  else if(tours.cave)game.grotto(tours.cave,t,1/60,s);
  else game.draw(p,t,1/60,s,null,adventure.party);
  const card=postcard(canvas,subject);
  card.alt=subject+' · Tlalmanalco';
  $('page').append(card);
  const download=document.createElement('a');
  download.href=card.src;download.download='Tlalmanalco.png';
  download.textContent=tr('Save photo','Guardar foto');$('choices').append(download);
  choice(tr('Continue','Continuar'),close);
}
function restart(){
  dialog('reset',tr('Play again?','¿Volver a jugar?'),tr('Restart the flower hunt at the bridge. Keep outfits, friends, and your best time.','Reinicia la búsqueda de flores en el puente. Conserva tus trajes, amigos y récord.'));
  choice(tr('Start over','Empezar de nuevo'),()=>{relocate(p,{collected:0});finish=0;hud();save();close()});
  choice(tr('Cancel','Cancelar'),pause);
}
function languageChoice(redraw){
  const option=choice(tr('Español','English'),()=>{
    es=!es;
    window.NicoLocale?.choose(es?'es-MX':'en');
    hud();
    redraw();
  });
  option.lang=tr('es-MX','en');
}
function pause(){
  if(!game||adventure.bells)return;
  if(tours.active||adventure.cup){
    if(tours.active)tours.pause();else adventure.pauseCup();
    if(panel.dataset.view==='tripPause'||(panel.dataset.view==='cup'&&adventure.cup))languageChoice(pause);
    return;
  }
  dialog('pause',tr('Game paused','Juego en pausa'),tr('Help El Rayo earn six medals and light up the sky.','Ayuda a El Rayo a ganar seis medallas e iluminar el cielo.'));
  const hints=document.createElement('div');hints.className='keys';
  const lines=mobile?
    [['◉',tr('Move with the joystick','Usa la palanca para caminar')],['↔',tr('Drag the view to look around','Desliza para mirar alrededor')],['map',tr('Tap the map to find flowers','Toca el mapa para buscar flores')]]:
    [['WASD',tr('Move or use the arrow keys','Camina o usa las flechas')],['Q / E',tr('Turn or drag the view','Gira o arrastra la vista')],[tr('Space','Espacio'),tr('Jump','Salta')],['P / M',tr('Strike a pose / open map','Posa / abre el mapa')],['J / F',tr('Adventures / interact','Aventuras / interactuar')]];
  for(const [k,v] of lines){
    const row=document.createElement('span'),key=document.createElement('b');
    if(k==='map')key.innerHTML='<svg><use href="#map"/></svg>';
    else key.textContent=k;
    row.append(key,v);hints.append(row);
  }
  const info=document.createElement('small'),saved=save();
  info.textContent=saved==='localStorage'?tr('Progress saved in this browser.','Progreso guardado en este navegador.'):
    saved?tr('Progress lasts for this tab only.','El progreso se guarda solo en esta pestaña.'):
    tr('Saving is unavailable here.','No se puede guardar aquí.');
  hints.append(info);$('page').append(hints);
  choice(tr('Resume','Continuar'),close);
  choice(tr('Adventures','Aventuras'),adventure.journal);
  if(!finish)choice(tr('Take a postcard','Tomar una postal'),photo);
  if(p.sightings===7)choice(p.companion?tr('Let the butterfly rest','Dar descanso a la mariposa'):tr('Call the butterfly','Llamar a la mariposa'),()=>{
    p.companion=!p.companion;save();close();
  });
  choice(tr('Back to bridge','Volver al puente'),()=>{
    relocate(p);finish=0;save();hud();close();
  });
  languageChoice(pause);
  choice(tr('Start over','Empezar de nuevo'),restart);arcade();
}
function win(){
  dialog('win',tr('¡Bravo, Rayo!','¡Bravo, Rayo!'),tr('All five flowers are yours. Tlalmanalco has a new champion!','¡Reuniste las cinco flores! Tlalmanalco tiene un nuevo campeón.'));
  choice(tr('Keep exploring','Seguir explorando'),close);
  choice(tr('Adventures','Aventuras'),adventure.journal);
  choice(tr('Play again','Volver a jugar'),restart);arcade();
}
function markVisit(place,already){
  const count=landmarks.filter((_,i)=>p.stamps&(1<<i)).length;
  const name=es?place.es:place.en;
  toast(already?name:name+' · '+count+' / 4 '+tr('stamps','sellos'));
  if(!already){
    hud();
    music.pick(count===4);
    if(count===4)game.burst(p.x,p.z,true);
  }
  save();
}
const mountainName=place=>es?place.es:place.en;
function countSeen(){return stops.filter((_,i)=>p.sightings&(1<<i)).length}
function refreshTrail(){
  const i=nearbyAnimal(p);
  $('spot').hidden=i<0;
  if(i>=0)$('spot').textContent=es?'Observar · '+stops[i].names[1]:'Spot · '+stops[i].names[0];
}
function spotAnimal(){
  if(lookout||paused||finish)return;
  const i=observe(p);
  if(i<0)return;
  const allSeen=p.sightings===7;
  p.route=[];save();hud();music.pick(allSeen);
  game.burst(p.x,p.z,allSeen);
  if(allSeen){
    toast(tr('All three found! A monarch will follow you.','¡Encontraste a los tres! Una monarca te acompañará.'),5200);
  }else{
    toast(stops[i].names[es?1:0]+' · '+countSeen()+' / 3');
  }
  canvas.focus({preventScroll:true});
}
$('spot').onclick=spotAnimal;
function openMap(sheet){
  if(!game||finish||adventure.cup||adventure.bells)return;
  const high=sheet==='trails'||(sheet!=='town'&&p.z< -48);
  const complete=p.collected===all;
  const count=landmarks.filter((_,i)=>p.stamps&(1<<i)).length;
  const instructions=high?(p.sightings===7?tr('You found all three animals!','¡Encontraste a los tres animales!'):
    tr('Visit each stop and tap Spot to find its animal.','Visita cada lugar y toca Observar para encontrar al animal.')):
    (complete?tr('All five flowers found!','¡Ya encontraste las cinco flores!'):
    tr('Tap a flower to walk or a landmark to travel.','Toca una flor para caminar o un lugar para viajar.'));
  dialog('map',high?tr('Mountain trails','Senderos'):'Tlalmanalco',instructions);
  $('townTab').textContent=tr('Town','Pueblo');
  $('trailTab').textContent=tr('Mountain trails','Senderos');
  $('townTab').setAttribute('aria-pressed',String(!high));
  $('trailTab').setAttribute('aria-pressed',String(high));
  $('townTab').onclick=()=>openMap('town');
  $('trailTab').onclick=()=>openMap('trails');
  const stamps=document.createElement('strong');
  stamps.textContent=high?(tr('Wildlife','Animales')+'  '+countSeen()+' / 3'):
    (tr('Places visited','Lugares visitados')+'  '+count+' / 4');
  $('intro').append(stamps);
  function walk(f){
    if(p.inside){visitChurch(p,false);hud()}
    p.route=findRoute(p,f);close();
    if(!p.route.length){toast(tr('Try moving a step first.','Da un paso e inténtalo otra vez.'));return}
    toast(mountainName(f)+' · '+tr('Guided walk','Paseo guiado'));
  }
  function mountainTrip(place){
    visitTrail(p,place);hud();close();save();
    toast(mountainName(place));
  }
  $('page').append(villageMap(p.inside?{...p,...churchDoor,yaw:0}:p,es,walk,place=>{
    if(high){mountainTrip(place);return}
    const already=p.stamps&(1<<landmarks.indexOf(place));
    travelTo(p,place);hud();close();markVisit(place,already);
  },high,()=>mountainTrip(trailhead)));
  if(high){
    const next=stops.find((_,i)=>!(p.sightings&(1<<i)))??stops[2];
    const routes=es?['Caminar al lago','Ir a la cabaña','Ir al mirador']:['Hike to the lake','Hike to the cabin','Hike to the deck'];
    choice(routes[stops.indexOf(next)],()=>walk(next));
  }else{
    choice(p.inside?tr('Exit church','Salir de la iglesia'):tr('Visit church','Visitar la iglesia'),()=>{
      visitChurch(p,false);finish=0;hud();close();save();
    });
  }
  choice(tr('View both peaks','Ver las dos cumbres'),()=>viewPeaks(true));
  if(p.z< -48&&!high)choice(tr('Back to bridge','Volver al puente'),()=>{
    relocate(p);save();hud();close();
  });
  else choice(p.inside?tr('Back inside','Volver al interior'):p.z< -48?
    tr('Back to trail','Volver al sendero'):tr('Back to town','Volver al pueblo'),close);
  if(complete&&!high)choice(tr('Play again','Volver a jugar'),restart);
}
function enterOrLeave(){
  if(paused||finish||lookout||(!p.inside&&!nearDoor(p)))return;
  visitChurch(p,!p.inside);release();hud();save();
  music.bells();
  if(p.inside)toast(tr('Drag to look up at the vault','Desliza para ver la bóveda'));
  canvas.focus({preventScroll:true});
}
$('door').onclick=enterOrLeave;
$('eyes').onclick=()=>{p.firstPerson=!p.firstPerson;p.pitch=0;hud()};
function viewPeaks(value){
  lookout=value;eruption=0;
  $('summits').hidden=!value;
  document.body.classList.toggle('lookout',value);
  if(value){
    $('return').textContent=p.inside?tr('Back inside','Volver al interior'):p.z< -48?tr('Back to trail','Volver al sendero'):tr('Back to town','Volver al pueblo');
    $('erupt').textContent=tr('Watch an eruption','Ver una erupción');
    close();$('return').focus({preventScroll:true});
  } else {release();canvas.focus({preventScroll:true})}
}
$('return').onclick=()=>viewPeaks(false);
$('erupt').onclick=()=>{eruption=3.3};
function dismiss(){
  if(['flightEnd','treasure'].includes(panel.dataset.view)){tours.leave();return}
  close();
}
$('close').onclick=dismiss;
panel.oncancel=e=>{e.preventDefault();if(game)dismiss()};
$('atlas').onclick=$('counter').onclick=openMap;$('pause').onclick=pause;
$('sound').onclick=()=>{
  try{sounding=music.toggle(!sounding)}catch{sounding=false}
  hud();
};
function jump(){
  if(paused||p.win||adventure.locked)return;
  if(tours.active){tours.jump();return}
  if(!leap(p,s.pilot&&!adventure.cup&&!p.inside))return;
  if(p.skyJump){music.ring(3);game.burst(p.x,p.z,false)}
  else music.jump();
}
function pose(){
  if(paused||p.win||adventure.cup)return;
  if(tours.active){
    if(tours.cave){tours.cave.following=false;tours.cave.player.pose=2.15;music.pick(false)}
    return;
  }
  p.route=[];p.pose=2.15;p.firstPerson=false;hud();if(!p.inside)game.burst(p.x,p.z,false);music.pick(false);
}
bindJump($('jump'),jump);$('pose').onclick=pose;
const joystick=$('stick');
function moveStick(e){
  if(e.pointerId!==stick)return;
  const b=joystick.getBoundingClientRect();
  if(!b.width||!b.height)return;
  if(tours.flight){
    const x=((e.clientX-b.left)/b.width-.5)/padRadius;
    const y=(.5-(e.clientY-b.top)/b.height)/padRadius;
    placeFlight(tours.flight,x,y);
    tours.showPad();
    return;
  }
  const r=b.width*.3;
  const x=(e.clientX-b.left-b.width/2)/r;
  const y=(e.clientY-b.top-b.height/2)/r;
  const k=Math.max(1,Math.hypot(x,y));
  right=x/k;forward=-y/k;
  if(Math.hypot(right,forward)<.09)right=forward=0;
  $('knob').style.transform='translate('+(right*r)+'px,'+(-forward*r)+'px)';
}
joystick.onpointerdown=e=>{
  if(stick!==null||paused||e.button!==0)return;
  e.preventDefault();stick=e.pointerId;joystick.setPointerCapture(stick);moveStick(e);
};
joystick.onpointermove=moveStick;
function stopStick(e){
  if(e.pointerId!==stick)return;
  if(tours.flight&&e.type==='pointerup'&&e.currentTarget===joystick)moveStick(e);
  stick=null;right=forward=0;$('knob').style.transform='';
}
joystick.onlostpointercapture=joystick.onpointercancel=joystick.onpointerup=stopStick;
function moveBalloon(e){
  const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;
  if(!swipe.moved&&Math.hypot(dx,dy)<5)return;
  if(!dx&&!dy)return;
  swipe.moved=true;
  swipe.x=e.clientX;swipe.y=e.clientY;
  dragFlight(tours.flight,dx,dy,Math.min(innerWidth,innerHeight));
}
canvas.onpointerdown=e=>{
  if(swipe||paused||adventure.cup||tours.cave?.open)return;
  if(tours.flight){
    // One thumb can steer from anywhere on the sky. Boost retains its
    // own pointer, so either thumb may lift or cancel independently.
    if(stick!==null||tours.flight.done||e.button!==0)return;
    e.preventDefault();
    stick=e.pointerId;canvas.setPointerCapture(stick);
    swipe={id:stick,x:e.clientX,y:e.clientY,moved:false,
      ring:game.ringAt(tours.flight,e.clientX,e.clientY)};
    return;
  }
  const q=tours.cave?.player??p;
  canvas.setPointerCapture(e.pointerId);
  swipe={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:q.yaw,pitch:q.pitch};
};
canvas.onpointermove=e=>{
  if(swipe?.id!==e.pointerId)return;
  if(tours.flight){moveBalloon(e);return}
  const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;
  if(Math.hypot(dx,dy)>6){
    const q=tours.cave?.player??p;
    if(tours.cave)tours.cave.following=false;
    q.route=[];
    q.yaw=swipe.yaw-dx*4.2/innerWidth;
    q.pitch=q.inside||tours.cave?Math.max(-1.18,Math.min(.65,swipe.pitch-2*dy/innerHeight)):
      Math.max(-.06,Math.min(.23,swipe.pitch-dy/innerHeight));
  }
};
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
  if(swipe?.id!==e.pointerId)return;
  if(tours.flight&&e.type==='pointerup'){
    moveBalloon(e);
    if(!swipe.moved)targetRing(tours.flight,swipe.ring);
  }
  stopStick(e);swipe=null;
};
canvas.oncontextmenu=e=>e.preventDefault();
const movement=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft','KeyA','KeyW','KeyS','KeyD','KeyQ','KeyE'];
window.addEventListener('keydown',e=>{
  if(e.metaKey||e.altKey||e.ctrlKey||!game||adventure.bells)return;
  // Opening a dialog on Escape must consume that key. Otherwise the
  // browser sends 'cancel' to the new pause menu in the very same press.
  if(e.code==='Escape'&&(!panel.open||e.repeat))e.preventDefault();
  if(panel.open){
    if(!e.repeat&&((e.code==='KeyM'&&panel.dataset.view==='map')||(e.code==='KeyJ'&&panel.dataset.view==='journal')))close();
    return;
  }
  if(lookout){
    if(e.code==='Escape'||e.code==='KeyM')viewPeaks(false);
    return;
  }
  if(movement.includes(e.code)){keys.add(e.code);e.preventDefault();return}
  if(tours.flight&&e.code==='Space'){keys.add(e.code);e.preventDefault();return}
  if(e.repeat)return;
  if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();jump()}
  if(adventure.cup){if(e.code==='Escape')pause();return}
  if(e.code==='KeyC'&&!tours.cave?.open){photo();return}
  if(tours.active){
    if(e.code==='Escape')pause();
    if(e.code==='KeyF')tours.caveAction();
    if(e.code==='KeyP')pose();
    if(e.code==='KeyV'&&tours.flight)$('perspective').click();
    return;
  }
  if(e.code==='KeyJ'&&!finish)adventure.journal();
  if(e.code==='KeyM')openMap();
  if(e.code==='KeyF'){if(nearbyAnimal(p)>=0)spotAnimal();else if(!p.inside&&!$('activity').hidden&&!nearDoor(p))$('activity').click();else enterOrLeave()}
  if(e.code==='KeyV'&&p.inside)$('eyes').click();
  if(e.code==='KeyP')pose();
  if(e.code==='Escape')pause();
});
window.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',release);
window.addEventListener('pagehide',()=>{release();save();music.toggle(false)});
window.addEventListener('pageshow',()=>{if(sounding&&!paused)music.toggle(true)});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&game&&!paused){if(lookout)viewPeaks(false);pause()}
});
function pickup(i){
  const f=flowers[i];
  if(p.win)s.bouquet=true;
  hud();save();game.burst(p.x,p.z,p.win);music.pick(p.win);
  if(p.win){finish=2.25;release()}
  else toast((es?f.es:f.en)+' · '+tr('Flower found!','¡Encontraste una flor!'));
}
function frame(now){
  requestAnimationFrame(frame);
  if(paused||document.hidden)return;
  const dt=last?Math.min(.14,(now-last)/1000):1/60;
  last=now;t+=dt;
  if(lookout){
    eruption=Math.max(0,eruption-dt);
    game.outlook(t,1.65*Math.sin(eruption*Math.PI/3.3),markers,p,dt,s,adventure.party);
    return;
  }
  const press=(...codes)=>Number(codes.some(k=>keys.has(k)));
  const input=finish||adventure.locked?{right:0,forward:0,pan:0}:{
    right:right+press('KeyD','ArrowRight')-press('KeyA','ArrowLeft'),
    forward:forward+press('KeyW','ArrowUp')-press('KeyS','ArrowDown'),
    pan:adventure.cup?0:press('KeyQ')-press('KeyE'),reduced
  };
  if(tours.active){
    if(tours.flight&&stick!==null&&!swipe)input.right=input.forward=0;
    input.boost=keys.has('Space');
    tours.step(dt,input);
    if(tours.flight)game.flight(tours.flight,t,dt,s,adventure.party);
    else game.grotto(tours.cave,t,dt,s);
    tours.afterDraw();return;
  }
  const at=nearbyAnimal(p),onTrail=p.z< -48;
  for(let left=dt;left>0;left-=1/60){
    const seconds=Math.min(left,1/60);
    if(!adventure.cup?.done)step(p,seconds,input,pickup);
    if(adventure.cup)adventure.tick(seconds);
  }
  $('jump').classList.toggle('airborne',p.jump>0);
  if(onTrail!==(p.z< -48))hud();
  if(at!==nearbyAnimal(p))refreshTrail();
  if(!p.inside&&!finish){
    landmarks.forEach((f,i)=>{
      if(!(p.stamps&(1<<i))&&Math.hypot(f.x-p.x,f.z-p.z)<3.45){
        p.stamps|=1<<i;markVisit(f,false);
      }
    });
  }
  const hideChurch=!!finish||(!p.inside&&!nearDoor(p));
  if($('churchControls').hidden!==hideChurch)$('churchControls').hidden=hideChurch;
  if($('journal').disabled!==!!finish)$('journal').disabled=$('location').disabled=!!finish;
  $('skyTrip').disabled=!!finish;
  if(!finish)adventure.update();
  else $('activity').hidden=true;
  if(t>=nextSave&&!adventure.cup){save();nextSave=t+5}
  clock();game.draw(p,t,dt,s,adventure.cup,adventure.party);
  if(finish>0){
    finish-=dt;
    if(finish<=0){finish=0;p.win=false;win()}
  }
}
function unavailable(){
  game=null;
  dialog('error',tr('The village needs 3D','El pueblo necesita 3D'),tr('Try reloading in a browser with WebGL 2 enabled.','Vuelve a cargar en un navegador compatible con WebGL 2.'));
  $('close').hidden=true;
  choice(tr('Reload','Volver a cargar'),()=>location.reload());languageChoice(unavailable);arcade();
}
hud();clock();
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();unavailable()});
try{
  game=stage(canvas,reduced);
  frame(performance.now());
}catch(error){console.error(error);unavailable()}
$('loading').remove();
