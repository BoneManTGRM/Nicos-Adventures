import {flightAim,flightPad,newFlight,padRadius,tickFlight} from './flight.js';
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
  const steerHelp=()=>tr('Touch the gold star on the round pad. Lift your thumb to hold that spot.','Toca la estrella dorada en el control circular. Levanta el dedo para mantener la posición.');
  const matchStar=()=>tr('Touch the gold star on the pad','Toca la estrella del control');
  const tapHelp=()=>tr('Tap a gold ring to line up','Toca un aro dorado para alinearte');
  const courseHelp=route=>route==='tour'?tr('Assisted','Con ayuda'):tr('Manual','Manual');
  function cameraLabel(){
    const b=$('perspective');
    b.setAttribute('aria-pressed',String(!!f?.wide));
    b.title=f?.wide?tr('Chase camera','Cámara de seguimiento'):tr('Scenic camera','Cámara panorámica');
    b.setAttribute('aria-label',b.title);
  }
  const gemCount=()=>countBits(c?.lit??s.stones);
  const setIcon=id=>$('emblem').querySelector('use').setAttribute('href','#'+id);
  function titles(){
    $('skyTrip').querySelector('span').textContent=tr('Fly','Volar');
    $('skyTrip').setAttribute('aria-label',flying());
    $('shutter').setAttribute('aria-label',tr('Photo','Foto'));
    cameraLabel();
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
    dialog('flightIntro',flying(),steerHelp()+' '+(ui.mobile?tr('In Valley Tour you can also tap the ring.','En el paseo también puedes tocar el aro.'):tr('You can also steer with the arrow keys.','También puedes usar las flechas.')));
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
      info.textContent=courseHelp(route)+' · '+course.target+' / '+course.gates.length+' '+tr('rings','aros');
      b.append(info);
      if(s[route]){
        const best=document.createElement('small');
        best.textContent=tr('Best ','Récord ')+s[route]+' pts';b.append(best);
      }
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
    c=null;f=newFlight(route);f.intro=ui.reduce?0:2.65;f.wide=false;f.landing=0;
    document.body.classList.toggle('tour',route==='tour');
    begin(true);flightHUD();
  }
  function startCave(){
    f=null;c=newCave(s.stones);c.buddy=buddy();
    begin(false);caveHUD();
    if(!s.stones)toast(tr('Find the three glowing crystals','Busca los tres cristales brillantes'));
  }
  function leave(){
    c=f=null;
    document.body.classList.remove('flying','caving','tour','landed','gliding');$('tripUI').hidden=true;
    $('jump').classList.remove('airborne');
    if(s.style==='quetzal')p.pose=2.1;
    close();save();hud();
  }
  const position=v=>(50+100*padRadius*v)+'%';
  function showPad(){
    const pad=flightPad(f);
    if(!pad)return;
    for(const control of [$('stick'),$('dial')]){
      control.style.setProperty('--pilot-x',position(pad.x));
      control.style.setProperty('--pilot-y',position(-pad.y));
      control.style.setProperty('--star-x',position(pad.starX));
      control.style.setProperty('--star-y',position(-pad.starY));
    }
  }
  function flightHUD(){
    say($('tripCount'),f.passed+' / '+f.gates.length);
    const left=f.target-f.passed;
    say($('flightGoal'),left>0?tr(left+' to win','Faltan '+left):tr('Goal met','¡Meta!'));
    $('flightGoal').classList.toggle('met',left<=0);
    say($('tripPoints'),f.score+' pts');
    const g=f.gates[f.index];
    $('routeProgress').style.transform='scaleX('+f.progress+')';
    $('burn').classList.toggle('boosting',f.boosting);
    document.body.classList.toggle('landed',f.done);
    document.body.classList.toggle('gliding',!g);
    $('sight').hidden=f.intro>0||!g;
    if(g){
      const {dx,dy}=flightAim(f);
      const gap=Math.hypot(dx,dy);
      showPad();
      f.onLine=gap<=f.radius;
      $('sight').classList.toggle('onLine',f.onLine);
      const horizontal=Math.abs(dx)>=Math.abs(dy);
      const direction=horizontal?(dx>0?tr('Right →','Derecha →'):tr('← Left','← Izquierda')):
        (dy>0?tr('↑ Climb','↑ Sube'):tr('↓ Dive','↓ Baja'));
      const aligned=gap<=f.radius/2?tr('Centered','Al centro'):tr('On course','En ruta');
      say($('guide'),f.seeking?(gap<.01?tr('✓ Aligned','✓ En ruta'):tr('Lining up','Alineando')):f.onLine?aligned:direction);
      say($('ringRange'),tr('Ring ','Aro ')+(f.index+1)+' · '+Math.ceil(f.z-g.z)+' m');
    }
    const cue=f.intro>0?tr('Get ready','Prepárate')+' · '+Math.ceil(f.intro):
      flash>0?feedback:!g?(f.passed>=f.target?'¡Bravo!':tr('Sky deck','Mirador')):
      !f.seeking&&f.padHeight===null&&f.index<2?matchStar():'';
    $('message').hidden=!cue;say($('message'),cue);
  }
  function airTick(dt,input){
    flash=Math.max(0,flash-dt);
    if(f.intro>0){f.intro=Math.max(0,f.intro-dt);return}
    if(f.done){ending+=dt;f.landing=ending;return}
    const event=tickFlight(f,dt,{right:input.right,forward:input.forward,boost:boostId!==null||input.boost});
    if(event==='ring'){
      const center=f.gates[f.index-1].center;
      feedback=center?tr('Bullseye! +125','¡Al centro! +125'):'+100';
      flash=.82;music.ring(f.passed);
    }else if(event==='miss'){
      feedback=tr('Missed ring','Aro perdido');flash=.78;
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
      tr('Move the white circle onto the star. Green means you’re lined up.','Coloca el círculo blanco sobre la estrella. El verde indica que vas bien.');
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
      (f.course==='tour'?tapHelp():steerHelp())+' · '+tr('Hold Boost or Space for speed.','Mantén Turbo o Espacio para acelerar.'):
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
  $('perspective').onclick=()=>{if(f){f.wide=!f.wide;cameraLabel()}};
  $('burn').onpointerdown=e=>{
    if(!f||boostId!==null)return;
    e.preventDefault();boostId=e.pointerId;$('burn').setPointerCapture(boostId);
  };
  $('burn').onpointerup=$('burn').onpointercancel=$('burn').onlostpointercapture=e=>{
    if(e.pointerId===boostId)resetInputs();
  };
  $('shutter').onclick=ui.photo;
  return {step,afterDraw,leave,list,titles,pause,resetInputs,skyMenu,caveMenu,caveAction,showPad,
    get flight(){return f},get cave(){return c},get active(){return !!(f||c)},
    jump(){if(c&&!c.open&&leap(c.player,s.pilot))music.jump()}};
}
