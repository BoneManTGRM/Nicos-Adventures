import {newFlight,tickFlight} from './flight.js';
import {newCave,nextGem,explore,readyToOpen,openVault} from './spelunk.js';
import {countBits,distance} from './journey.js';
import {visitTrail} from './play.js';
import {stops} from './highlands.js';
import {leap} from './controls.js';

const $=id=>document.getElementById(id);
const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
function say(el,copy){if(el.textContent!==copy)el.textContent=copy}

export function trips(p,s,ui){
  const {music,tr,dialog,save,close,choice,hud,release,toast}=ui;
  let f=null,c=null,boostId=null,flash=0,feedback='',ending=0;
  const flying=()=>tr('Balloon rally','Rally en globo');
  const grotto=()=>tr('Crystal grotto','Gruta de cristal');
  const buddy=()=>s.quest===2||s.quest===3&&s.pet;
  const hotkey=()=>ui.mobile?tr('Stick','Palanca'):tr('Arrow keys','Flechas');
  const gemCount=()=>countBits(c?.lit??s.stones);
  const setIcon=id=>$('emblem').querySelector('use').setAttribute('href','#'+id);
  function titles(){
    $('skyTrip').querySelector('span').textContent=tr('Fly','Volar');
    $('skyTrip').setAttribute('aria-label',flying());
    $('shutter').setAttribute('aria-label',tr('Photo','Foto'));
    $('perspective').setAttribute('aria-label',tr('Switch camera','Cambiar cámara'));
    $('burn').setAttribute('aria-label',tr('Hold to boost','Mantén para acelerar'));
    $('burn').querySelector('span').textContent=tr('Boost','Turbo');
    if(f||c)music.mode(f?'flight':'grotto');
  }
  function list(){
    const wrap=document.createElement('div');wrap.id='getaways';
    function card(id,image,title,line,action){
      const b=document.createElement('button');b.id=id;
      b.innerHTML=icon(image)+'<span>'+title+'<small>'+line+'</small></span>';
      b.onclick=action;wrap.append(b);
    }
    card('toSky','balloon',tr('Sky race','En globo'),s.pilot?tr('Fly again','Volar de nuevo'):tr('Win a double jump','Gana un salto doble'),skyMenu);
    card('toCave','gem',tr('Grotto','Gruta'),s.quetzal?tr('Visit again','Volver a visitar'):tr('Find a new mask','Busca una máscara'),caveMenu);
    $('page').prepend(wrap);
  }
  function skyMenu(){
    dialog('flightIntro',flying(),tr('Steer through gold rings with the stick or arrows. Move up to rise. Hold Boost or Space for speed.','Pasa por los aros dorados con la palanca o las flechas. Mueve hacia arriba para subir. Mantén Turbo o Espacio para acelerar.'));
    setIcon('balloon');
    const note=document.createElement('p');note.className='prize';
    note.textContent=s.pilot?tr('Double jump earned! Tap jump twice in town.','¡Ganaste el salto doble! Toca dos veces para saltar en el pueblo.'):
      tr('Win either route to unlock the double jump.','Gana cualquier ruta para desbloquear el salto doble.');
    $('page').append(note);
    for(const route of ['tour','ace']){
      const course=newFlight(route);
      const title=route==='tour'?tr('Valley tour','Paseo por el valle'):tr('Ace pilot','Piloto experto');
      const b=choice(title,()=>startFlight(route));
      b.id='fly-'+route;
      const info=document.createElement('small');
      info.textContent=course.target+' / '+course.gates.length+' '+tr('rings','aros')+(s[route]?' · '+tr('Best ','Récord ')+s[route]:'');
      b.append(info);
    }
    choice(tr('Adventures','Aventuras'),ui.journal);
  }
  function caveMenu(){
    dialog('caveIntro',grotto(),tr('Behind the waterfall, three crystals hold the key to a winged mask. Touch them in any order and find the treasure.','Detrás de la cascada, tres cristales guardan la llave de una máscara alada. Tócalos en cualquier orden y encuentra el tesoro.'));
    setIcon('gem');
    const b=choice(s.stones&&!s.quetzal?tr('Continue','Continuar')+' · '+gemCount()+'/3':
      tr('Enter the grotto','Entrar a la gruta'),startCave);b.id='explore';
    choice(tr('Adventures','Aventuras'),ui.journal);
  }
  function resetInputs(){
    boostId=null;
    $('burn').classList.remove('boosting');
  }
  function begin(flight){
    p.route=[];p.speed=0;p.jump=p.vy=0;p.pose=0;
    document.body.classList.toggle('flying',flight);
    document.body.classList.toggle('caving',!flight);
    $('tripUI').hidden=false;$('toast').classList.remove('on');
    $('message').hidden=true;flash=ending=0;
    hud();close();save();
  }
  function startFlight(route){
    c=null;f=newFlight(route);f.intro=ui.reduce?0:2.65;f.wide=false;
    begin(true);flightHUD();
  }
  function startCave(){
    f=null;c=newCave(s.stones);c.buddy=buddy();
    begin(false);caveHUD();
    if(!s.stones)toast(tr('Find the three glowing crystals','Busca los tres cristales brillantes'));
  }
  function leave(){
    c=f=null;
    document.body.classList.remove('flying','caving');$('tripUI').hidden=true;
    $('jump').classList.remove('airborne');
    if(s.style==='quetzal')p.pose=2.1;
    close();save();hud();
  }
  function flightHUD(){
    say($('tripCount'),f.passed+' / '+f.gates.length);
    say($('tripPoints'),f.score+' pts');
    const g=f.gates[f.index],aim=$('compassDot');
    $('routeProgress').style.transform='scaleX('+f.progress+')';
    $('burn').classList.toggle('boosting',f.boosting);
    const ready=f.intro>0||!g;
    $('sight').hidden=ready;
    if(g){
      const dx=g.x-f.x,dy=g.y-f.y;
      const norm=Math.max(5.5,Math.hypot(dx,dy));
      aim.style.transform='translate('+(23*dx/norm)+'px,'+(-23*dy/norm)+'px)';
      $('sight').classList.toggle('onLine',Math.hypot(dx,dy)<=f.radius);
    }
    const cue=f.intro>0?tr('Get ready','Prepárate')+' · '+Math.ceil(f.intro):
      !g?(f.won||f.passed>=f.target?'¡Bravo!':tr('Sky deck','Mirador')):
      flash>0?feedback:f.time<2.7?hotkey()+' · '+tr('Steer','Pilotar'):'';
    $('message').hidden=!cue;say($('message'),cue);
  }
  function airTick(dt,input){
    flash=Math.max(0,flash-dt);
    if(f.intro>0){f.intro=Math.max(0,f.intro-dt);return}
    if(f.done){ending+=dt;return}
    const event=tickFlight(f,dt,{right:input.right,forward:input.forward,boost:boostId!==null||input.boost});
    if(event==='ring'){
      const center=f.gates[f.index-1].center;
      feedback=center?tr('Bullseye! +125','¡Al centro! +125'):'+100';
      flash=.82;music.ring(f.passed);
    }else if(event==='miss'){
      feedback=tr('Aim for the next one!','¡Apunta al siguiente!');flash=.78;
    }else if(f.done){
      release();
      f.newJump=!s.pilot&&f.won;
      if(f.won){music.medal();s.pilot=true}
      s[f.course]=Math.max(s[f.course],f.score);
      save();
    }
  }
  function flightEnd(){
    const title=f.perfect?tr('Perfect flight!','¡Vuelo perfecto!'):f.won?tr('Sky champion!','¡Campeón del cielo!'):tr('Back on land','De vuelta en tierra');
    dialog('flightEnd',title,f.passed+' / '+f.gates.length+' '+tr('rings','aros')+' · '+f.score+' pts · '+tr('Best ','Récord ')+s[f.course]);
    setIcon('balloon');
    const line=document.createElement('p');line.className='prize';
    line.textContent=f.newJump?tr('Double jump unlocked! Jump again in midair to soar higher.','¡Salto doble desbloqueado! Vuelve a saltar en el aire para subir más.'):
      f.won?tr('Pass through the center for extra points.','Cruza por el centro para ganar puntos extra.'):
      tr('Try steering toward the gold dot. The dial turns green when you’re lined up.','Ve hacia el punto dorado. El indicador cambia a verde cuando estás en posición.');
    $('page').append(line);
    const route=f.course;
    if(f.won&&route==='tour')choice(tr('Try Ace pilot','Probar piloto experto'),()=>startFlight('ace'));
    choice(tr('Fly again','Volar de nuevo'),()=>startFlight(route));
    choice(tr('Land on the sky deck','Bajar en el mirador'),()=>{
      visitTrail(p,stops[2]);leave();
      if(s.pilot)toast(tr('Tap jump twice to double jump','Toca dos veces para dar un salto doble'));
    });
    choice(tr('Return','Volver'),leave);
  }
  function caveHUD(){
    say($('tripCount'),gemCount()+' / 3');
    const target=nextGem(c),q=c.player;
    const d=distance(q,target);
    say($('tripPoints'),c.lit===7?tr('Treasure','Tesoro'):tr('Crystals','Cristales'));
    const b=$('follow');
    const name=c.following?tr('Stop','Detener'):readyToOpen(c)?tr('Open treasure','Abrir tesoro'):c.buddy?tr('Follow Chispa','Seguir a Chispa'):tr('Follow fireflies','Seguir luciérnagas');
    say(b.querySelector('span'),name+(readyToOpen(c)?'':' · '+Math.ceil(d)+' m'));
    const use=b.querySelector('use'),ref=readyToOpen(c)?'#medal':c.buddy?'#paw':'#gem';
    if(use.getAttribute('href')!==ref)use.setAttribute('href',ref);
    $('direction').style.transform='rotate('+(q.yaw+Math.atan2(target.x-q.x,q.z-target.z))+'rad)';
    $('direction').hidden=readyToOpen(c)||c.open;
    b.hidden=c.open;b.classList.toggle('treasure',readyToOpen(c));
    $('jump').classList.toggle('airborne',q.jump>0);
    document.body.classList.toggle('opening',c.open);
  }
  function caveAction(){
    if(!c||c.open)return;
    if(openVault(c)){
      s.stones=0;s.quetzal=true;s.style='quetzal';
      release();save();music.medal();caveHUD();
      $('toast').classList.remove('on');
    }else{
      c.following=!c.following;c.trail=true;
      if(c.following&&c.buddy)music.bark();
    }
  }
  function treasure(){
    document.body.classList.remove('opening');
    c.open=false;c.reveal=0;c.lit=0;
    dialog('treasure',tr('Quetzal is yours!','¡Ganaste el traje Quetzal!'),tr('El Rayo found the winged mask. His new suit is ready in Outfits.','El Rayo encontró la máscara alada. Su nuevo traje está listo en Trajes.'));
    setIcon('mask');$('emblem').style.setProperty('--mask','#00aa70');
    choice(tr('Wear it in town','Lucirlo en el pueblo'),()=>{visitTrailExit();p.pose=3;music.medal()});
    choice(tr('Stay in the grotto','Quedarse en la gruta'),startCave);
  }
  function visitTrailExit(){
    if(p.inside||p.z< -48)ui.waterfall();
    leave();
  }
  function caveTick(dt,input){
    const hit=explore(c,dt,input);
    if(hit!==-1){
      s.stones=c.lit;save();music.crystal(hit);
      toast(c.lit===7?tr('The treasure appeared!','¡Apareció el tesoro!'):
        tr('Crystal found!','¡Cristal encontrado!')+' · '+gemCount()+' / 3',1550);
    }
  }
  function pause(){
    if(f?.done){flightEnd();return}
    if(c?.open){treasure();return}
    dialog('tripPause',f?flying():grotto(),f?
      tr('Steer toward the gold dot. Green means you’re on course. Hold Boost for speed.','Ve hacia el punto dorado. El verde indica que vas bien. Mantén Turbo para acelerar.'):
      tr('Follow the arrow to the next crystal or call for a guide.','Sigue la flecha al próximo cristal o pide ayuda.'));
    setIcon(f?'balloon':'gem');
    choice(tr('Resume','Continuar'),close);
    choice(tr('Take a postcard','Tomar una postal'),ui.photo);
    if(f)choice(tr('Restart flight','Reiniciar vuelo'),()=>startFlight(f.course));
    choice(f?tr('Leave flight','Salir del vuelo'):tr('Leave grotto','Salir de la gruta'),leave);
  }
  function step(dt,input){
    for(let left=dt;left>0;left-=1/60){
      const seconds=Math.min(1/60,left);
      if(f)airTick(seconds,input);else caveTick(seconds,input);
    }
    if(f)flightHUD();else caveHUD();
  }
  function afterDraw(){
    if(f&&ending>1.6)flightEnd();
    if(c?.open&&c.reveal>3.15)treasure();
  }
  $('skyTrip').onclick=skyMenu;
  $('follow').onclick=caveAction;
  $('perspective').onclick=()=>{if(f)f.wide=!f.wide};
  $('burn').onpointerdown=e=>{
    if(!f||boostId!==null)return;
    e.preventDefault();boostId=e.pointerId;$('burn').setPointerCapture(boostId);
  };
  $('burn').onpointerup=$('burn').onpointercancel=$('burn').onlostpointercapture=e=>{
    if(e.pointerId===boostId)resetInputs();
  };
  $('shutter').onclick=ui.photo;
  return {step,afterDraw,leave,list,titles,pause,resetInputs,skyMenu,caveMenu,caveAction,
    get flight(){return f},get cave(){return c},get active(){return !!(f||c)},
    jump(){if(c&&!c.open&&leap(c.player,s.pilot))music.jump()}};
}
