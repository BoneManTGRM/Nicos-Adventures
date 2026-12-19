import {championSound} from './champion-sound.mjs';
import {dragonArt} from './fire-dragon.mjs';
import {stormArt} from './stormwing.mjs';
import {newBlock,blockPress,blockStep,nextBlock,mate,setupRunPowers,runPowers} from './block-run.mjs';
import {newHunt,huntStep,huntPress,titans,titanIndex,specials,skins,avoidByJump} from './hunt.mjs';
import {portrait,loadTitan,atlas,frames} from './titan-art.mjs';
import {career,award,objectives} from './progress.mjs';
import {preloadSkullwing} from './skullwing-art.mjs';
import {preloadJoints} from './jointed-motion.mjs';
import {preloadNacho} from './nacho-art.mjs';
import {cities} from './cities.mjs';
import {fighters,isFighter,titanFighters,challengers,challengerImage} from './fighters.mjs';
import {newCity,step,press} from './simulation.mjs';
import {Renderer,captureMotion} from './renderer.mjs';
import {attackThrows} from './nacho-moves.mjs';
import {planeTarget} from './planes.mjs';
import {reachableRoom} from './residents.mjs';
import {drawDistrictThumb} from './city-art.mjs';

const el=id=>document.getElementById(id);
const q=new URLSearchParams(location.search);
function read(key,fallback){try{return JSON.parse(localStorage.getItem('skullwing.'+key))??fallback;}catch{return fallback;}}
function write(key,value){try{localStorage.setItem('skullwing.'+key,JSON.stringify(value));}catch{/* The current session remains playable. */}}
let es=window.NicoLocale?.preferred ? window.NicoLocale.preferred==='es-MX' : q.has('lang')?q.get('lang').startsWith('es'):read('spanish',false);
const t=(en,mx)=>es?mx:en;
const names=()=>cities.map(c=>t(c.en,c.es));
const savedMode=read('difficulty','easy');
let difficulty=(['easy','hard'].includes(q.get('mode'))?q.get('mode'):savedMode)==='hard'?'hard':'easy';
const requestedMonster=q.get('monster');
const initialMonster=isFighter(requestedMonster)?requestedMonster:read('monster','skullwing');
let monster=isFighter(initialMonster)?initialMonster:'skullwing';
let selected=Math.max(0,cities.findIndex(c=>c.slug===q.get('city')));
const playEntry='skullwingPlay';
let mode='menu',dialog='',sound=read('sound',true),records=read('records',{});
const recordKey=index=>(monster==='skullwing'?'':monster+'-')+(difficulty==='hard'?'hard-':'')+index;
function reflectSelection(){
  const url=new URL(location.href);
  url.searchParams.set('city',cities[selected].slug);url.searchParams.set('mode',difficulty);
  url.searchParams.set('monster',monster);
  if(city?.run)url.searchParams.set('arcade',String(city.run.players));else url.searchParams.delete('arcade');
  if(city?.hunt)url.searchParams.set('fight','titan');else url.searchParams.delete('fight');
  if(url.searchParams.has('lang')||es)url.searchParams.set('lang',es?'es-MX':'en');
  history.replaceState(history.state,'',url);
}
if(!records||typeof records!=='object')records={};
let audio=null,city=null,acc=0,last=0,raf=0,nextHud=0,previousFocus=null;
let hintUntil=0,callUntil=0,hadFlight=false,helpStage=0,recordBefore=0;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const render=new Renderer(el('world'),reduced.matches);
reduced.addEventListener?.('change',e=>{render.reduced=e.matches;});
const keys=new Map(),pointers=new Map(),buttons=new Map();
let parkedCity=null, promptedObject=null, lastHitTower=null, towerMeterUntil=0;
let input={};let audioStamp=0,blastStamp=0,floorStamp=0,noiseBuffer;
function unlock(){
  if(!sound)return;
  try{const A=window.AudioContext||window.webkitAudioContext;if(!A)return;audio??=new A();
    if(audio.state==='suspended')audio.resume().catch(()=>{});}catch{}
}
function tone(from,to,length,volume=.04,type='sine',offset=0){
  if(!sound||!audio||audio.state!=='running')return;
  const at=audio.currentTime+offset,osc=audio.createOscillator(),gain=audio.createGain();
  osc.type=type;osc.frequency.setValueAtTime(from,at);osc.frequency.exponentialRampToValueAtTime(to,at+length);
  gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(volume,at+.012);
  gain.gain.exponentialRampToValueAtTime(.0001,at+length);
  osc.connect(gain);gain.connect(audio.destination);osc.start(at);osc.stop(at+length+.01);
}
function crunch(length,cutoff,volume){
  if(!sound||!audio||audio.state!=='running')return;
  if(!noiseBuffer){
    noiseBuffer=audio.createBuffer(1,Math.ceil(audio.sampleRate*.55),audio.sampleRate);
    const data=noiseBuffer.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
  }
  const at=audio.currentTime,source=audio.createBufferSource();
  const filter=audio.createBiquadFilter(),gain=audio.createGain();source.buffer=noiseBuffer;
  filter.type='lowpass';filter.frequency.setValueAtTime(cutoff,at);
  filter.frequency.exponentialRampToValueAtTime(180,at+length);
  gain.gain.setValueAtTime(volume,at);gain.gain.exponentialRampToValueAtTime(.0001,at+length);
  source.connect(filter);filter.connect(gain);gain.connect(audio.destination);
  source.start(at);source.stop(at+length);
}
function effect(e){
  if(!sound)return;
  const id=e.monster ?? (e.kind==='ultimate'?city.cast?.monster:null) ?? city.monster;
  if(championSound(id,e,tone,crunch))return;
  if(e.kind==='roar'){tone(182,36,.62,.09,'sawtooth');tone(260,72,.48,.04,'triangle',.045);}
  if(e.kind==='flap'||e.kind==='leap')tone(e.kind==='flap'?230:115,365,.16,.034,'triangle');
  if(e.kind==='collapse'&&city.time-audioStamp>.08){tone(118,32,.34,.074,'triangle');tone(195,55,.16,.032,'sawtooth',.06);audioStamp=city.time;}
  if(e.kind==='vehicleHit'&&e.type==='tank')tone(510,172,.13,.034,'triangle');
  if(e.kind==='vehicleExplosion'&&city.time-blastStamp>.07){
    const tank=e.type==='tank';blastStamp=city.time;
    crunch(tank?.47:.30,tank?2400:3700,.18);
    tone(tank?105:150,33,tank?.48:.29,.095,'sine');
  }
  if(e.kind==='floorImpact'&&city.time-floorStamp>.095){
    floorStamp=city.time;crunch(.24,1250,.11);tone(102,38,.19,.057,'triangle');
  }
  if(e.kind==='wallGrab'){updateGrabButton();setHint();}
  if(e.kind==='wallMiss')hint(t('Face a nearby standing wall.','Mira hacia un edificio cercano que siga en pie.'),2);
  if(e.kind==='wallRip')callout(t('WALL RIPPED!','¡MURO ARRANCADO!'),.85);
  if(e.kind==='roomOpen'){
    crunch(.075,3900,.058);tone(1150,730,.08,.026,'triangle');tone(1600,980,.10,.016,'sine',.045);
  }
  if(e.kind==='lift'){
    tone(116,252,.19,.040,'triangle');
    if(e.target==='resident')tone(460,820,.09,.032,'sine',.12);
  }
  if(e.kind==='toss'){tone(330,125,.20,.052,'sawtooth');}
  if(e.belly){crunch(.24,1450,.16);tone(82,30,.37,.11);}
  if(e.kind==='grab')tone(230,400,.13,.032,'triangle');
  if(e.kind==='chomp'){tone(260,94,.10,.05,'square');tone(370,620,.16,.035,'triangle',.09);}
  if(e.kind==='swing')tone(e.hit?160:250,e.hit?43:100,.115,.039,'triangle');
  if(e.kind==='wallRip'){crunch(.25,1830,.13);tone(88,32,.22,.06);}
  if(e.kind==='dive'&&e.style==='meteor')tone(620,90,.22,.047,'triangle');
  if(e.kind==='stomp'){tone(110,29,.31,.10,'sine');tone(154,41,.14,.04,'triangle');}
  if(e.kind==='land')tone(82,42,.12,.028,'sine');
  if(e.kind==='warning')tone(480,690,.14,.023,'triangle');
  if(e.kind==='bolt')tone(710,220,.19,.026,'sine');
  if(e.kind==='droneHit')tone(390,92,.27,.041,'triangle');
  if(e.kind==='hurt'){tone(185,62,.21,.069,'triangle');crunch(.13,1800,.06);}
  if(e.kind==='knockout')[246.94,196,146.83].forEach((n,i)=>tone(n,n*.84,.32,.05,'triangle',i*.16));
  if(e.kind==='clear')[261.63,329.63,392,523.25].forEach((n,i)=>tone(n,n*1.01,.22,.045,'triangle',i*.095));
}
function cardArt(){
  document.querySelectorAll('.district-card canvas').forEach(cv=>{
    const i=Number(cv.dataset.district);
    const box=cv.getBoundingClientRect();if(!box.width)return;
    const dpr=Math.min(1.5,devicePixelRatio||1);
    cv.width=Math.round(box.width*dpr);cv.height=Math.round(box.height*dpr);
    const c=cv.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);drawDistrictThumb(c,i,box.width,box.height);
  });
}
function audibleLabel(){
  el('audio').setAttribute('aria-pressed',String(sound));
  el('audio').setAttribute('aria-label',sound?t('Mute sound','Silenciar sonido'):t('Turn sound on','Activar sonido'));
}
const progress=career(read('trophies',{}));
let bonus=-1;
const huntKey=index=>'hunt-'+monster+'-'+difficulty+'-'+index;
function showCount(){
 el('total').textContent=progress.total+'/54';
 el('vault').setAttribute('aria-label',t('Trophies','Trofeos')+' '+progress.total+'/54');
}
function buildLocker(){
 el('medalTitle').textContent=t('Trophy vault','Sala de trofeos');
 el('dismiss').setAttribute('aria-label',t('Close','Cerrar'));
 el('rankNote').textContent=t('Earn stars in either mode to equip a new aura.','Gana estrellas en los dos modos para elegir un aura.');
 el('skinList').replaceChildren(...skins.map(([en,mx,color,cost],i)=>{
   const b=document.createElement('button');
   b.textContent=t(en,mx)+(progress.total<cost?' · '+cost+'★':'');
   b.disabled=progress.total<cost;b.dataset.skin=i;b.style.setProperty('--swatch',color);
   b.setAttribute('aria-pressed',String(i===progress.skin));
   b.onclick=()=>{progress.skin=i;write('trophies',progress);buildLocker();el('app').style.setProperty('--glow',color);el('skinList').children[i].focus();};
   return b;
 }));
 const body=el('trophies');
 body.replaceChildren();
 const titles=[t('City','Ciudad'),t('Smash','Golpe'),t('Hunt','Caza')];
 for(const v of titles){const strong=document.createElement('strong');strong.textContent=v;body.append(strong);}
 names().forEach((n,i)=>{
  const b=document.createElement('b');b.textContent=n;body.append(b);
  for(const j of [i,i+9]){
    const medal=document.createElement('span'),count=progress.medals[j];
    medal.textContent='★'.repeat(count)+'☆'.repeat(3-count);body.append(medal);
  }
 });
}
el('vault').onclick=()=>{buildLocker();el('locker').showModal();};
el('dismiss').onclick=()=>el('locker').close();
const runKey=players=>'arcade-'+players+'-'+difficulty;
const digits=n=>String(n).padStart(6,'0');
const runBest=players=>Number(records[runKey(players)])||0;
function profile(){
  // The first two strings are the stacked title on the fighter poster.
  return {
    skullwing:['SKULL','WING',t('Storm king','Rey del trueno'),t('Call down lightning and recharge Roar.','Lanza rayos y recarga Rugido.'),t('Stun the titan with lightning.','Aturde al titán con rayos.')],
    nacho:['','NACHO',t('Sun champion','Campeón solar'),t('Shake the ground for massive damage.','Sacude el suelo y causa daño masivo.')],
    gingerbread:[t('GINGERBREAD','HOMBRE DE'),t('MAN','JENGIBRE'),t('Candy brawler','Puño de dulce'),t('Rain down stars and restore a heart.','Lanza estrellas y recupera un corazón.')],
    cinderjaw:['CINDER','JAW',t('Magma brute','Furia volcánica'),t('Blast foes with three lava bursts.','Lanza tres explosiones de lava.')],
    frostfang:['FROST','FANG',t('Glacier cat','Felino polar'),t('Freeze defenses and weaken towers.','Congela defensas y debilita torres.'),t('Block one hit and strike back with ice.','Bloquea un golpe y contraataca con hielo.')],
    voidveil:['VOID','VEIL',t('Rift walker','Ser del vacío'),t('Tear through towers in a single dash.','Atraviesa torres en un solo impulso.'),t('Warp to the titan and recharge Dash.','Aparece junto al titán y recarga Esquiva.')],
    axel:['','AXEL',t('Rune keeper','Guardián rúnico'),t('Blast nearby towers and block the next hit.','Sacude las torres y bloquea el siguiente golpe.'),t('Strike the titan and shield yourself for one hit.','Ataca al titán y bloquea el siguiente golpe.')],
    crocwing:['CROC','WING',t('Sky predator','Rey del cielo'),t('Rip through towers with a four-hit tornado.','Azota las torres con un tornado de cuatro golpes.'),t('Stun the titan with a swirling tornado.','Aturde al titán con un tornado.')],
    nico:['','NICO',t('Dragon ninja','Ninja dragón'),t('Summon a giant dragon for five blasts of fire.','Invoca a un dragón gigante que lanza cinco llamaradas.')],
    pip:['PIP &','CHURRO',t('Polar duo','Dúo polar'),t('Unleash Churro for five wild pounces.','Suelta a Churro para dar cinco saltos feroces.')]
  }[monster];
}
function powerTip(hunting=false){
  const [,,,cityTip,huntTip]=profile();
  return t(...specials[monster])+' · '+(hunting&&huntTip?huntTip:cityTip);
}
function showChoice(){
 el('runTitle').textContent=t('Arcade Run','Modo Arcade');
 el('runCaption').textContent='1P  •  '+(runBest(1)?t('Best ','Récord ')+digits(runBest(1)):t('Flatten every block','Derriba cada calle'));
 el('coLabel').textContent=t('Co-op','En equipo');
 el('duo').title=el(monster).textContent+' + '+el(mate[monster]).textContent;
 const id=titanIndex[selected],boss=titans[id];
 showCount();portrait(el('portrait'),id);
 const best=Number(records[huntKey(selected)]);
 el('bossName').textContent=boss.name+(best>0?' · '+best.toLocaleString(es?'es-MX':'en-US'):'  ›');
 el('huntTitle').textContent=t('Titan Hunt','Caza titán');
 el('localHunt').textContent=t('Hunt ','Cazar a ')+boss.name;
 el('hunt').style.setProperty('--foe',boss.color);
 el('typeTag').textContent=profile()[2];
 el('app').style.setProperty('--glow',skins[progress.skin][2]);
}
function setArena(){
 const hunt=!!city?.hunt;
 const run=city?.run;
 el('app').classList.toggle('block',!!run);buttons.get('jump').classList.remove('escape');
 el('app').classList.toggle('pair',run?.players===2);
 el('runHud').hidden=el('runSign').hidden=el('runStrip').hidden=!run;
 el('secondPad').hidden=run?.players!==2;
 for(const [key,code] of [['up','W'],['down','S']]){
   const player=buttons.get(key);
   player.setAttribute('aria-keyshortcuts',run?.partner?code:(key==='up'?'ArrowUp W':'ArrowDown S'));
 }
 el('controls').removeAttribute('data-player');if(run?.partner)el('controls').dataset.player='P1';
 el('app').classList.toggle('hunting',hunt);
 el('duelHud').hidden=!hunt;
 el('forecast').hidden=!hunt;
 buttons.get('dash').hidden=!hunt;
 for(const key of ['jump','attack','dash']){buttons.get(key).removeAttribute('aria-label');buttons.get(key).classList.remove('cue');}
 const power=el('power');
 if(hunt)document.querySelector('.ability-pad').append(power);
 else document.querySelector('.game-hud').insertBefore(power,el('p2power'));
 el('targetHint').hidden=true;promptedObject=null;
 el('hint').textContent='';hintUntil=0;
 for(const id of ['combo','towerMeter','health'])el(id).hidden=true;
 el('mapHud').hidden=hunt||!!run;
}
function gauge(){
 const special=specials[monster],ready=city.fury>=100;
 const button=el('power'),n=Math.floor(city.fury);
 const name=t(special[0],special[1]);
 const value=ready?'⚡ '+name:name+' '+n+'%';
 if(el('powerText').textContent!==value)el('powerText').textContent=value;
 button.classList.toggle('charged',ready);button.style.setProperty('--amount',n+'%');
 button.style.setProperty('--element',special[2]);button.setAttribute('aria-disabled',String(!ready));
 button.title=name+' (Q)';
}
function huntHud(){
 const touch=matchMedia('(pointer: coarse)').matches;
 const h=city.hunt,a=city.actor,boss=titans[h.id],warn=h.phase==='warn',active=h.phase==='attack';
 const label=(id,str)=>{if(el(id).textContent!==str)el(id).textContent=str;};
 label('fighterLife',el(monster).textContent);
 label('life','♥'.repeat(h.life)+'♡'.repeat(h.maxLife-h.life));
 label('enemy',boss.name+' · '+Math.ceil(100*h.hp/h.max)+'%');
 label('clock',Math.floor(city.time/60)+':'+String(Math.floor(city.time%60)).padStart(2,'0'));
 el('titanLife').firstElementChild.style.width=h.hp/h.max*100+'%';
 el('duelHud').style.setProperty('--foe',boss.color);
 const dash=buttons.get('dash');
 label('dashName',h.cooldown>0?h.cooldown.toFixed(1)+'s':t('Dash','Esquiva'));
 dash.setAttribute('aria-disabled',String(h.cooldown>0));
 dash.setAttribute('aria-label',t('Dash','Esquiva'));
 const status=el('forecast');
 status.hidden=!!city.outcome;
 const now=h.timer<.35;
 const jump=avoidByJump(h);
 const move={quake:t('Quake','Sismo'),crash:t('Body slam','Caída'),rush:t('Rush','Carga'),rift:t('Rift','Grieta'),shards:t('Icefall','Hielo'),shock:t('Pulse','Pulso')}[h.move];
 let title;
 if(warn)title=move+' · '+(jump?t('Jump','Salta'):t('Dash','Esquiva'))+(touch?'':jump?' [Space]':' [Shift]')+(now?t(' now!',' ¡ya!'):'');
 else if(active)title=h.damaged?(h.evade>0?t('Perfect dash!','¡Esquiva perfecta!'):t('Get ready','Prepárate')):move;
 else if(monster==='nico')title=touch?t('Hold Combo to punch and kick','Mantén Combo para golpear y patear'):t('Hold X to punch and kick','Mantén X para golpear y patear');
 else if(h.phase==='rest')title=t('Exposed · Smash!','¡Vulnerable! Golpea');
 else title=touch?t('Hold Smash to close in','Mantén Golpe para acercarte'):t('Hold X to close in','Mantén X para acercarte');
 const danger=warn||active;
 status.classList.toggle('danger',danger);
 status.classList.toggle('urgent',warn&&now);
 if(status.firstElementChild.textContent!==title)status.firstElementChild.textContent=title;
 status.lastElementChild.style.width=Math.max(0,h.timer/h.duration*100)+'%';
 for(const [key,id,name] of [['jump','jumpName',t('Jump','Saltar')],['attack','smashName',monster==='nico'?ninjaAttack(a):a.grounded?t('Smash','Golpe'):t('Slam','Caer')]]){
   label(id,name);buttons.get(key).setAttribute('aria-label',name);
 }
 buttons.get('jump').classList.toggle('cue',warn&&jump&&now);
 dash.classList.toggle('cue',warn&&!jump&&now);
 const combo=el('combo');combo.hidden=h.chain<2;label('combo','×'+h.chain);
}
function huntEvent(e){
 switch(e.kind){
  case 'enrage':callout(t('Phase 2','Fase 2'),.65);tone(95,48,.33,.05,'triangle');break;
  case 'evade':tone(330,870,.12,.028,'triangle');break;
  case 'strike':tone(143,39,.25,.06,'triangle');crunch(.16,1250,.09);break;
  case 'titanHit':tone(175,43,.12,.05,'triangle');crunch(.075,1300,.065);break;
  case 'perfect':callout(t('Perfect +150','Perfecto +150'),.8);tone(580,1120,.22);break;
  case 'vanquish':callout(t('Titan down!','¡Titán vencido!'),1);crunch(.62,1450,.14);break;
 }
}
function refreshCards(){
  showChoice();
  el('launchCity').textContent=t('Play ','Jugar en ')+names()[selected];
  [...el('cards').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===selected)));
}
function makeCards(){
  el('cards').replaceChildren(...names().map((name,i)=>{
    const b=document.createElement('button');b.className='district-card';b.type='button';
    let art;
    if(cities[i].painting){
      art=document.createElement('img');art.alt='';art.loading='lazy';art.decoding='async';
      art.src=new URL(cities[i].painting,import.meta.url).href;
      art.style.objectPosition=(100*cities[i].focus)+'% center';
    }else{
      art=document.createElement('canvas');art.dataset.district=String(i);art.setAttribute('aria-hidden','true');
    }
    const label=document.createElement('b');label.textContent=name;b.append(art,label);b.setAttribute('aria-label',name);
    const count=progress.medals[i]+progress.medals[9+i];
    if(count){const medal=document.createElement('span');medal.className='medal';medal.textContent='★ '+count+'/6';b.append(medal);}
    if(Number(records[recordKey(i)])>0){const best=document.createElement('small');best.className='record';best.textContent=t('Best ','Récord ')+Number(records[recordKey(i)]).toLocaleString(es?'es-MX':'en-US');b.append(best);}
    b.addEventListener('click',()=>{selected=i;reflectSelection();el('launchCity').hidden=false;el('cityActions').hidden=false;refreshCards();tone(290+i*60,360+i*60,.09,.02,'sine');});
    return b;
  }));refreshCards();requestAnimationFrame(cardArt);
}
function localize(){
  document.documentElement.lang=es?'es-MX':'en';el('lang').textContent=es?'EN':'ES';
  document.title=t('Skullwing · Nico’s World','Skullwing · El Mundo de Nico');
  el('lang').lang=es?'en':'es-MX';
  el('lang').setAttribute('aria-label',es?'Switch to English':'Cambiar a español');
  const copy={
    easy:t('Easy','Fácil'),hard:t('Hard','Difícil'),
    gingerbread:t('Gingerbread Man','Hombre de Jengibre'),flopName:t('Flop','Plancha'),
    startText:t('Smash the city','Aplasta la ciudad'),choose:t('Choose your city','Elige tu ciudad'),
    districtCount:cities.length+t(' cities',' ciudades'),districtLabel:t('DISTRICT','DISTRITO'),
    scoreLabel:t('SCORE','PUNTOS'),jumpName:t('Flap','Volar'),smashName:t('Smash','Golpe'),roarName:t('Roar','Rugir')
  };
  for(const [id,value] of Object.entries(copy))el(id).textContent=value;
  el('pause').setAttribute('aria-label',t('Pause','Pausa'));el('arena').setAttribute('aria-label',t('Skullwing game','Juego de Skullwing'));
  for(const pad of document.querySelectorAll('.move-pad'))pad.setAttribute('aria-label',t('Movement','Movimiento'));
  buttons.get('up').setAttribute('aria-label',t('Climb up','Trepar hacia arriba'));
  buttons.get('down').setAttribute('aria-label',t('Climb down','Trepar hacia abajo'));
  buttons.get('left')?.setAttribute('aria-label',t('Move left','Mover a la izquierda'));
  buttons.get('right')?.setAttribute('aria-label',t('Move right','Mover a la derecha'));
  document.querySelector('.brand-mark + span').textContent=t('Nico’s World','El Mundo de Nico');
  for(const control of document.querySelectorAll('.move-pad [data-action]')){
    const label=buttons.get(control.dataset.action.replace(/^p2/,''))?.getAttribute('aria-label');
    if(label)control.setAttribute('aria-label',label);
  }
  el('world').setAttribute('aria-label',t('City destruction playfield','Ciudad para demoler'));
  el('modes').setAttribute('aria-label',t('Difficulty','Dificultad'));
  updateFighter();updateGrabButton();updateDifficulty();audibleLabel();makeCards();
  if(city){el('districtName').textContent=names()[city.district];if(mode==='play'){setHint();hud();}}
  if(dialog)showDialog(dialog);
}
function fighterImage(id){
  if(id==='skullwing')return preloadSkullwing();
  if(id==='nacho')return preloadNacho();
  if(id==='gingerbread')return preloadJoints(id);
  if(id==='nico')challengerImage('nico-ninja',true);
  if(challengers.includes(id))return challengerImage(id,true);
  if(atlas.complete&&!atlas.naturalWidth)atlas.src=new URL('./titans.webp',import.meta.url).href;
  return atlas;
}
function paintPoster(){
  const canvas=el('titanPoster'),id=titanFighters.indexOf(monster);
  canvas.hidden=id<0;
  if(id<0||!atlas.naturalWidth)return;
  const [x,y,w,h]=frames[id][2];
  canvas.width=w;canvas.height=h;
  canvas.getContext('2d').drawImage(atlas,x,y,w,h,0,0,w,h);
}
atlas.addEventListener('load',paintPoster);
function updateFighter(){
  const nacho=monster==='nacho',cookie=monster==='gingerbread';
  el('app').dataset.monster=monster;
  el('fighters').setAttribute('aria-label',t('Choose your fighter','Elige a tu luchador'));
  for(const id of fighters)el(id).setAttribute('aria-pressed',String(id===monster));
  el('heroTitle').setAttribute('aria-label',el(monster).textContent);
  const [first,last]=profile();
  el('heroFirst').hidden=!first;
  el('heroFirst').textContent=first;
  el('heroLast').textContent=last;
  paintPoster();
  el('nachoPoster').hidden=!nacho;
  el('skullPoster').hidden=monster!=='skullwing';
  const poster=el('gingerbreadPoster');
  if(cookie&&!poster.hasAttribute('src'))poster.src='./gingerbread-champion.webp';
  poster.hidden=!cookie;
  const guest=el('challengerPoster');
  guest.hidden=!challengers.includes(monster);
  if(!guest.hidden)guest.src='./'+monster+'-champion.webp';
  fighterImage(monster);
  el('chargeBar').hidden=nacho;
  const flop=buttons.get('flop');
  flop.hidden=!cookie;
  flop.title=t('Belly flop in the air (V)','Haz una plancha en el aire (V)');
  flop.setAttribute('aria-label',t('Belly flop','Hacer una plancha'));
}
function updateDifficulty(){
  const hard=difficulty==='hard';
  el('easy').setAttribute('aria-pressed',String(!hard));
  el('hard').setAttribute('aria-pressed',String(hard));
  el('pitch').textContent=powerTip();
  el('hard').title=t('Less energy. Faster attacks.','Menos energía. Ataques rápidos.');
}
function setMode(value){
  mode=value;el('app').dataset.view=value;el('menu').hidden=value!=='menu';el('arena').hidden=value!=='play';
}
function syncInput(){
  const values=[...keys.values(),...pointers.values()];input=Object.fromEntries([...buttons.keys()].map(k=>[k,values.includes(k)]));
  buttons.forEach((b,k)=>b.classList.toggle('held',!!input[k]));
}
function clearInput(){keys.clear();pointers.clear();syncInput();if(city)city.actor.pendingPunch=null;}
function hint(text,seconds){el('hint').textContent=text;hintUntil=(city?.time||0)+seconds;}
function ninjaAttack(actor){
  return actor&&!actor.grounded?t('Kick','Patada'):'Combo';
}
function ninjaHelp(touch){
  return t(touch?'Hold Combo to punch and kick. Double jump to flip, then tap Kick.':'Hold X to punch and kick. Press Space twice to flip, then X to dive kick.',
    touch?'Mantén Combo para golpear y patear. Salta dos veces para girar y toca Patada.':'Mantén X para golpear y patear. Pulsa Espacio dos veces para girar y X para una patada aérea.');
}
function setHint(intro=false){
  if(city.hunt||city.run)return;
  const touch=matchMedia('(pointer: coarse)').matches;
  const h=city.actor.haul;
  if(city.actor.cling&&!h){
    hint(t(touch?'Use ↑ and ↓ to climb. Let go to hang. Smash an occupied window.':'Use ↑ and ↓ or W and S to climb. Stop at a lit window and press X to smash it.',
      touch?'Trepa con ↑ y ↓. Suelta para colgarte. Golpea una ventana ocupada.':'Trepa con ↑ y ↓ o W y S. Detente junto a una ventana iluminada y golpea con X.'),8);
    return;
  }
  if(h){
    if(h.kind==='plane'||h.kind==='resident'){
      const throwKey=h.kind==='plane'?'T':'X';
      hint(t(touch?'Tap Eat or Throw.':'E eats. '+throwKey+' throws.',touch?'Toca Comer o Lanzar.':'E para comer. '+throwKey+' para lanzar.'),6);
    }else if(h.kind==='wall')hint(t(touch?'Tap Hurl to throw the wall chunk.':'Press R to hurl the wall chunk.',touch?'Toca Lanzar para arrojar el muro.':'Pulsa R para lanzar el trozo de muro.'),6);
    else if(city.monster==='gingerbread')hint(t(touch?'Tap Eat, Throw or Punch.':'E eats. F throws. X punches it across the street.',touch?'Toca Comer, Lanzar o Golpe.':'E para comer, F para lanzar o X para lanzar de un golpe.'),6);
    else if(city.monster==='nacho')hint(t(touch?'Tap Throw or Eat.':'Press '+(h.kind==='car'?'E':'C')+' to throw, or F to eat.',touch?'Toca Lanzar o Comer.':'Pulsa '+(h.kind==='car'?'E':'C')+' para lanzar o F para comer.'),6);
    else hint(t(touch?'Tap Eat or Throw.':'Press E to eat or F to throw.',touch?'Toca Comer o Lanzar.':'Pulsa E para comer o F para lanzar.'),6);
    return;
  }
  if(monster==='nico'){
    hint(intro?ninjaHelp(touch):citySkill(touch),7);
    return;
  }
  if(intro&&challengers.includes(monster)){
    const name=t(...specials[monster]);
    hint(t(touch?'Smash towers, then tap '+name+' at 100%!':'Smash towers, then press Q at 100% for '+name+'!',
      touch?'¡Golpea torres y toca '+name+' al llegar al 100%!':'¡Golpea torres y pulsa Q al llegar al 100% para usar '+name+'!'),7);
    return;
  }
  if(intro&&!city.defense){
    hint(t(touch?'Press ↑ by a tower to climb. Smash a lit window, then tap Grab.':'↑ or W climbs a tower. Smash a lit window with X, then grab with E.',
      touch?'Pulsa ↑ junto a una torre para trepar. Rompe una ventana iluminada y toca Agarrar.':'↑ o W para trepar. Rompe una ventana iluminada con X y agarra al residente con E.'),7);
    return;
  }
  if(city.monster==='nacho'){
    hint(t(touch?'Jump, then Flop in the air. Rip Wall pulls out a piece of a tower.':'Space jumps. X belly flops. E lifts cars, C lifts people, R rips walls.',
      touch?'Salta y toca Plancha en el aire. Arrancar saca un trozo del muro.':'Espacio salta. X hace una plancha. E agarra autos, C personas y R arranca muros.'),7);
    return;
  }
  if(city.monster==='gingerbread'){
    hint(t(touch?'Tap Flap twice to fly. In the air, choose Meteor or Flop.':'Space twice to fly. X for a meteor dive or V for a belly flop. C roars.',
      touch?'Toca Volar dos veces. En el aire, elige Meteoro o Plancha.':'Pulsa Espacio dos veces para volar. X para un meteoro, V para una plancha y C para rugir.'),8);
    return;
  }
  if(city.defense&&helpStage===0)hint(t('See the amber target? Move or jump to dodge.','¿Ves la mira ámbar? Muévete o salta para esquivar.'),7);
  else if(helpStage===0)hint(t(touch?'Grab a person or car. Jump, then tap Meteor in the air.':'E grabs people, F grabs cars, R rips walls. Jump with Space and press X for Meteor.',touch?'Agarra personas o autos. Salta y toca Meteoro en el aire.':'E agarra personas, F autos y R arranca muros. Salta con Espacio y pulsa X para Meteoro.'),8);
  else if(helpStage===1)hint(t(touch?'Tap Flap twice to fly. Hold it to glide.':'Tap Space twice to fly. Hold it to glide.',touch?'Toca Volar dos veces. Mantenlo para planear.':'Pulsa Espacio dos veces. Mantenlo para planear.'),6);
  else if(helpStage===2)hint(t(touch?'Tap Smash in midair to dive.':'Press X in midair to dive.',touch?'Toca Golpe en el aire para caer con fuerza.':'Pulsa X en el aire para caer con fuerza.'),5);
  else if(titanFighters.includes(monster)||challengers.includes(monster))hint(citySkill(touch),6);
  else hint(t(touch?'Roar shakes every nearby building.':'Press C to roar through nearby buildings.',touch?'Ruge para sacudir los edificios cercanos.':'Pulsa C para sacudir los edificios cercanos.'),6);
}
function citySkill(touch){
  const action=el('roarName').textContent+(touch?'':' [C]');
  const effect={
    cinderjaw:t('Blast nearby towers.','Daña las torres cercanas.'),
    frostfang:t('Freeze towers for double punch damage.','Congela las torres para golpear el doble de fuerte.'),
    voidveil:t('Hit distant towers with a shockwave.','Golpea torres lejanas con una onda.'),
    axel:t('Hit nearby towers extra hard.','Golpea más fuerte a corta distancia.'),
    crocwing:t('Pull distant towers inward.','Atrae las torres más lejanas.'),
    nico:t('Spin twice to hit towers on both sides.','Gira dos veces para golpear las torres a ambos lados.'),
    pip:t('Blast towers with a quick-charging honk.','Sacude las torres y recarga más rápido.')
  };
  return action+' · '+effect[monster];
}
function callout(text,seconds=.9){el('callout').textContent=text;callUntil=city.time+seconds;}
function begin(index,fromHistory=false,hunt=!!city?.hunt,players=0,carry=null){
  if(mode==='menu'&&!fromHistory&&!history.state?.[playEntry]){
    history.pushState({...history.state,[playEntry]:true},'',location.href);
  }
  parkedCity=null;selected=index;city=newCity(index,difficulty,monster);
  if(players){
    newBlock(city,players,carry);
    [196,262,330,392,523].forEach((n,i)=>tone(n,n,.085,.027,'square',i*.077));
  }else if(hunt)newHunt(city);
  city.skin=progress.skin;bonus=-1;setArena();reflectSelection();recordBefore=Number(records[players?runKey(players):hunt?huntKey(index):recordKey(index)])||0;audioStamp=blastStamp=floorStamp=-1;
  clearInput();closeDialog(false);setMode('play');render.reset();render.resize();last=0;acc=0;nextHud=0;
  lastHitTower=null;towerMeterUntil=0;hadFlight=false;helpStage=0;el('callout').textContent='';el('districtName').textContent=names()[index];
  el('minimap').replaceChildren(...city.buildings.map(b=>{const n=document.createElement('i');n.style.height=(3+b.h/20)+'px';if(b.landmark)n.dataset.landmark='true';return n;}));
  window.scrollTo(0,0);el('pause').focus({preventScroll:true});setHint(true);hud();render.render(city,0);schedule();
}
function showMenu(){
  clearInput();closeDialog(false);parkedCity=city;city=null;setArena();setMode('menu');makeCards();el('start').focus({preventScroll:true});
}
function leave(){
  if(history.state?.[playEntry])history.back();
  else showMenu();
}
window.addEventListener('popstate',()=>{
  if(history.state?.[playEntry]){
    const params=new URLSearchParams(location.search);
    const chosen=params.get('monster');
    if(isFighter(chosen))monster=chosen;
    difficulty=params.get('mode')==='hard'?'hard':'easy';
    const ix=Math.max(0,cities.findIndex(c=>c.slug===params.get('city')));
    const hunt=params.get('fight')==='titan',players=Number(params.get('arcade'))||0;selected=ix;localize();
    if(parkedCity?.monster===monster&&parkedCity.district===ix&&parkedCity.difficulty===difficulty&&!!parkedCity.hunt===hunt&&(parkedCity.run?.players||0)===players){
      city=parkedCity;parkedCity=null;setArena();setMode('play');render.resize();hud();render.render(city,0);
      el('districtName').textContent=names()[ix];el('pause').focus({preventScroll:true});
      showDialog(city.done?city.outcome:'pause');
    }else begin(ix,true,hunt,players);
  }else if(mode==='play'){
    showMenu();reflectSelection();
  }
});
function updateGrabButton(){
  if(city?.hunt||city?.run)return;
  const actor=city?.actor;
  const held=actor?.haul?.kind, clinging=!!actor?.cling, airborne=!!actor&&!actor.grounded;
  const wall=held==='wall', resident=held==='resident', plane=held==='plane';
  const nacho=monster==='nacho', cookie=monster==='gingerbread';
  const room=city&&!held?reachableRoom(city):null;
  const exposed=!!room?.open;
  const passing=city&&!held?planeTarget(city):null;
  const breach=!!room&&!room.open;
  const target=exposed?'resident':breach?'window':passing?'plane':'';
  const edible=!!held&&!wall&&(!nacho||plane||resident);
  const throwCar=nacho&&held==='car';

  const grab=buttons.get('grab'),extra=buttons.get('extra'),person=buttons.get('roar');
  const grabText=edible?t('Eat','Comer'):throwCar?t('Throw','Lanzar'):exposed?t('Grab!','¡Sacar!'):passing?t('Catch','Atrapar'):t('Grab','Agarrar');
  const grabName=exposed?t('Grab resident','Agarrar residente'):passing?t('Catch plane','Atrapar avión'):throwCar?t('Throw car','Lanzar auto'):grabText;
  el('grabName').textContent=grabText;
  grab.setAttribute('aria-label',grabName);
  grab.title=(nacho&&!clinging&&!held&&!passing&&!room?t('Grab a car','Agarrar un auto'):grabName)+' (E)';
  grab.classList.toggle('carrying',edible||throwCar);
  grab.classList.toggle('in-reach',!!exposed||!!passing);
  grab.classList.toggle('at-window',!!exposed);
  grab.setAttribute('aria-disabled',String(wall||nacho&&held==='person'));

  const away=clinging&&(Number(!!input.right)-Number(!!input.left))===actor.cling.side;
  el('jumpName').textContent=away?t('Jump off','Saltar'):clinging?t('Climb','Trepar'):nacho||monster==='nico'?t('Jump','Saltar'):t('Flap','Volar');
  el('smashName').textContent=attackThrows(held)?t('Throw','Lanzar'):breach&&monster!=='nico'?t('Smash','Romper'):clinging?t('Smash','Golpe'):
    monster==='nico'?ninjaAttack(actor):airborne?(nacho?t('Flop','Plancha'):t('Meteor','Meteoro')):nacho||cookie?t('Punch','Golpe'):t('Smash','Golpe');
  const attack=buttons.get('attack');
  attack.classList.toggle('at-window',breach);
  attack.classList.toggle('window-open',exposed);
  attack.setAttribute('aria-label',breach?t('Smash window','Romper ventana'):el('smashName').textContent);
  if(cookie)buttons.get('flop').setAttribute('aria-disabled',String(!airborne||actor.dive||clinging));

  el('extraName').textContent=nacho?t('Eat','Comer'):held?t('Throw','Lanzar'):t('Car','Auto');
  // The primary controls already offer the applicable choices for these objects.
  extra.classList.toggle('duplicate-move',attackThrows(held));
  extra.setAttribute('aria-label',nacho?t('Eat','Comer'):held?t('Throw','Lanzar'):t('Lift car','Levantar auto'));
  extra.setAttribute('aria-disabled',String(clinging&&!held||(nacho&&(!held||wall))));
  el('tearName').textContent=wall?t('Hurl','Lanzar'):t('Rip wall','Arrancar');
  buttons.get('tear').setAttribute('aria-disabled',String(!!held&&!wall));
  if(nacho){
    const tossing=held==='person';
    el('roarName').textContent=tossing?t('Throw','Lanzar'):t('Walker','Peatón');
    person.setAttribute('aria-label',tossing?t('Throw person','Lanzar persona'):t('Grab street pedestrian','Agarrar peatón de la calle'));
    person.setAttribute('aria-disabled',String(clinging||!!held&&!tossing));
    person.classList.toggle('carrying',tossing);
  }else{
    const name={cinderjaw:t('Blaze','Llama'),frostfang:t('Chill','Frío'),voidveil:t('Pulse','Pulso'),axel:t('Rune','Runa'),crocwing:t('Gust','Ráfaga'),pip:t('Honk','Grito'),nico:t('Spin Kick','Giro')}[monster]||t('Roar','Rugir');
    el('roarName').textContent=name;person.setAttribute('aria-label',name);
    person.classList.remove('carrying');
  }
  person.title=person.getAttribute('aria-label')+' (C)';
  updateCityMoves(held,clinging,!!passing);
  updateTargetHint(target,target==='plane'?passing:room);
}
function updateCityMoves(held,clinging,passing){
  const grip=buttons.get('climb'),plane=buttons.get('plane'),holdingPlane=held==='plane';
  const gripLabel=clinging?t('Release building','Soltar edificio'):t('Grab building','Agarrarse al edificio');
  const planeLabel=holdingPlane?t('Throw plane','Lanzar avión'):t('Catch plane','Atrapar avión');
  el('climbName').textContent=clinging?t('Release','Soltar'):t('Grip','Sujetar');
  el('planeName').textContent=holdingPlane?t('Throw plane','Lanzar avión'):t('Plane','Avión');
  grip.setAttribute('aria-label',gripLabel);grip.title=gripLabel+' (G)';
  grip.setAttribute('aria-pressed',String(clinging));grip.setAttribute('aria-disabled',String(!!held&&!clinging));
  plane.setAttribute('aria-label',planeLabel);plane.title=planeLabel+' (T)';
  plane.setAttribute('aria-disabled',String(!!held&&!holdingPlane));
  plane.classList.toggle('in-reach',passing);plane.classList.toggle('carrying',holdingPlane);
}
function updateTargetHint(target,object){
  const button=el('targetHint'),label=el('targetAction'),key=el('targetKey');
  let action='';
  if(target==='window')action=t('Smash window','Romper ventana');
  if(target==='resident')action=t('Pull resident out','Sacar al residente');
  if(target==='plane')action=t('Catch passing plane','Atrapar el avión');
  const shortcut=target==='window'?'X':'E';
  if(label.textContent!==action)label.textContent=action;
  if(key.textContent!==shortcut)key.textContent=shortcut;
  button.setAttribute('aria-keyshortcuts',shortcut);
  button.dataset.target=target;button.hidden=!target;promptedObject=object;
}
function useTargetPrompt(){
  if(mode!=='play'||dialog||!promptedObject)return;
  const target=el('targetHint').dataset.target;
  const current=target==='plane'?planeTarget(city):reachableRoom(city);
  if(current!==promptedObject||target==='window'&&current.open){updateGrabButton();return;}
  unlock();act(target==='window'?'attack':target==='plane'?'plane':'grab');
}
// Each tap performs one move. Keeping a thumb on Smash never activates the new Grab prompt.
el('targetHint').addEventListener('pointerdown',e=>{
  if(e.button!==0)return;
  e.preventDefault();useTargetPrompt();
});
el('targetHint').addEventListener('click',e=>{if(e.detail===0)useTargetPrompt();});
el('targetHint').addEventListener('keydown',e=>{
  if(e.key!=='Enter'&&e.key!==' ')return;
  e.stopPropagation();e.preventDefault();
  if(!e.repeat)useTargetPrompt();
});
function runHud(){
 runPowers(city,es);
 const s=city,r=s.run,d=s.defense,pair=r.players===2;
 const touch=matchMedia('(pointer: coarse)').matches;
 const set=(id,text)=>{if(el(id).textContent!==text)el(id).textContent=text;};
 set('day',t('DAY ','DÍA ')+String(r.day).padStart(2,'0'));
 set('score',digits(s.score));set('towers',s.cleared+'/'+s.buildings.length+' '+t('DOWN','FUERA'));
 set('energyText',t('ENERGY ','ENERGÍA ')+d.hp+'/'+d.maxHp);
 el('battery').classList.toggle('low',d.hp<4);
 el('energyFill').style.setProperty('--left',(d.hp/d.maxHp*100)+'%');
 set('bestRun','HI '+digits(Math.max(s.score,recordBefore)));
 const ninja=s.monster==='nico'||r.partner?.monster==='nico';
 set('runHint',ninja&&touch?t('Jump twice to flip  •  Kick in midair','Doble salto para girar  •  Patada en el aire'):touch?(s.actor.cling?t('Jump off or keep smashing!','¡Salta o sigue golpeando!'):t('↑ Climb  •  Hold Smash','↑ Trepa  •  Mantén Golpe')):pair?t('P1 WASD + F G   /   P2 Arrows + , .','P1 WASD + F G   /   P2 Flechas + , .'):t('Arrows to climb  •  Z Jump  •  X Smash','Flechas para trepar  •  Z Saltar  •  X Golpe'));
 buttons.get('jump').classList.toggle('escape',!!s.actor.escape&&!s.finishWait);
 buttons.get('p2jump').classList.toggle('escape',!!r.partner?.actor.escape&&!s.finishWait);
 const attackLabel=(id,actor)=>id==='nico'&&!actor.cling?ninjaAttack(actor):t('Smash','Golpe');
 set('jumpName',t('Jump','Salta'));set('smashName',attackLabel(s.monster,s.actor));
 set('p2jump',el('jumpName').textContent);set('p2attack',attackLabel(r.partner?.monster,r.partner?.actor));
 for(const key of ['jump','attack']){
  buttons.get(key).setAttribute('aria-label',el(key==='jump'?'jumpName':'smashName').textContent);
 }
 for(const key of ['left','right','up','down','jump','attack']){
  const label=key==='attack'?el('p2attack').textContent:buttons.get(key).getAttribute('aria-label');
  buttons.get('p2'+key).setAttribute('aria-label','P2 '+label);
 }
 const sign=el('runSign');
 sign.hidden=s.time>3.3||s.finishWait>0||!!s.outcome;
 set('runCity',t('DAY ','DÍA ')+r.day+'  •  '+names()[s.district]);
 set('runTip',[t('Climb high for double damage!','¡Trepa para hacer daño doble!'),t('Burgers restore energy','Las hamburguesas te dan energía'),t('Jump clear for +250','Salta al caer la torre para ganar 250'),t('Red sparks drain energy','Las chispas rojas te quitan energía'),t('Each gem is worth 500','Cada gema vale 500')][(r.day-1)%5]);
 el('combo').hidden=s.combo<2;set('combo','×'+s.combo);
}
function hud(){
  if(city.run){runHud();return;}
  updateGrabButton();
  el('score').textContent=city.score.toLocaleString(es?'es-MX':'en-US');
  gauge();if(city.hunt){huntHud();return;}
  el('clearCount').textContent=city.cleared+' / '+city.buildings.length;
  el('clearCount').setAttribute('aria-label',t('Buildings down','Edificios derribados')+' '+el('clearCount').textContent);
  const wrecks=city.wrecks.car+city.wrecks.police+city.wrecks.tank;
  el('wreckCount').hidden=!wrecks;
  el('wreckCount').textContent=t('Wrecks ','Destrozos ')+wrecks;
  el('health').hidden=!city.defense;
  if(city.defense){
    const {hp,maxHp}=city.defense;
    el('hearts').textContent='♥'.repeat(hp)+'♡'.repeat(maxHp-hp);
    const label=t('Health ','Salud ')+hp+' / '+maxHp;
    if(el('hpText').textContent!==label)el('hpText').textContent=label;
  }
  const near=city.buildings.reduce((best,b,i)=>!best||Math.abs(b.x-city.actor.x)<best.dist?{dist:Math.abs(b.x-city.actor.x),i}:best,null)?.i;
  const dots=el('minimap').children;
  city.buildings.forEach((b,i)=>{dots[i].className=b.hp<=0?'down':i===near?'near':'';});
  const attached=city.actor.cling?.building||city.actor.support;
  const tower=attached||(city.time<towerMeterUntil?lastHitTower:null);
  const meter=el('towerMeter');
  meter.hidden=!tower||tower.hp<=0||tower.hp===tower.maxHp;
  if(!meter.hidden){
    const ratio=tower.hp/tower.maxHp;
    el('towerLabel').textContent=t('Tower','Torre');
    el('towerHp').textContent=tower.hp+' / '+tower.maxHp;
    el('towerFill').style.transform='scaleX('+ratio+')';
    meter.dataset.critical=String(ratio<=.3);
  }
  const combo=el('combo');combo.hidden=city.combo<2;if(city.combo>=2)combo.textContent='×'+city.combo+' '+t('chain','en cadena');
  if(city.monster!=='nacho')buttons.get('roar').setAttribute('aria-disabled',String(city.charge<.999));
  el('chargeBar').style.transform='scaleX('+city.charge.toFixed(2)+')';
}
function receive(e){
  render.event(e);effect(e);
  if(e.kind==='ultimate'){
    const caster=city.cast?.monster||monster;
    callout(t(...specials[caster])+'!',.85);
    if(caster==='cinderjaw'){
      for(const delay of [0,.30,.60])tone(175,34,.29,.095,'sawtooth',delay);
      crunch(.54,980,.16);
    }else if(caster==='frostfang'){
      [880,1320,1760,2640].forEach((n,i)=>tone(n,n*.98,.47,.046,'sine',i*.05));
      crunch(.31,4100,.09);
    }else if(caster==='voidveil'){
      tone(90,940,.24,.065,'triangle');tone(940,44,.52,.065,'triangle',.16);
    }
  }
  if(city.run){
    if(e.kind==='crumble'){
      callout(t('Jump clear!','¡Salta!'),.63);
      tone(650,300,.26,.03,'square');
    }
    if(e.kind==='escape'){
      callout(t('Escape +250','Salto +250'),.8);
      tone(390,980,.19,.035,'square');
    }
    if(e.kind==='pickup'){
      if(e.item==='zap'){
        callout(t('ZAP!','¡ZAS!'),.65);tone(380,44,.3,.046,'sawtooth');
      }else{
        [440,659,880].forEach((n,i)=>tone(n,n,.085,.025,'square',i*.067));
        callout(e.item==='burger'?t('Snack! +150','¡Comida! +150'):t('Gem! +500','¡Gema! +500'),.8);
      }
    }
    if(e.kind==='collapse')callout(city.combo>1?t('CHAIN ×','CADENA ×')+city.combo:t('CRASH!','¡CRASH!'),.68);
    if(e.kind==='clear'||e.kind==='defeat'){
      const key=runKey(city.run.players);
      records[key]=Math.max(runBest(city.run.players),city.score);write('records',records);
      showDialog(e.kind);
    }
    return;
  }
  if(city.hunt)huntEvent(e);
  if(e.kind==='hit'&&Math.abs(e.b.x-city.actor.x)<e.b.w/2+100){
    lastHitTower=e.b;towerMeterUntil=city.time+2.5;
  }
  if(e.kind==='collapse'){
    if(helpStage===0){helpStage=1;setHint();}
    if(e.b.landmark){
      const landmark=cities[city.district].landmark;callout(t(landmark.en,landmark.es)+' +250',1.2);
    }else if(e.combo>=2)callout(t('CHAIN REACTION','¡EN CADENA!')+' ×'+e.combo);
  }
  if(e.kind==='wallGrab'){updateGrabButton();setHint();}
  if(e.kind==='wallMiss')hint(t('Face a nearby standing wall.','Mira hacia un edificio cercano que siga en pie.'),2);
  if(e.kind==='wallRip')callout(t('WALL RIPPED!','¡MURO ARRANCADO!'),.85);
  if(e.kind==='wallCling'){updateGrabButton();setHint();}
  if(e.kind==='roomOpen'){updateGrabButton();}
  if(e.kind==='wallTop'){callout(t('ON THE ROOF!','¡EN EL TECHO!'));el('hint').textContent='';hintUntil=0;}
  if(e.kind==='wallRelease'&&!city.actor.haul){el('hint').textContent='';hintUntil=0;}
  if(e.kind==='climbMiss')hint(t('Move closer to the side of a standing building.','Acércate a la pared de un edificio que siga en pie.'),3);
  if(e.kind==='lift'){
    updateGrabButton();setHint();
    if(e.target==='resident')callout(t('GOT ONE!','¡LO ATRAPASTE!'),.8);
  }
  if(e.kind==='liftMiss'&&e.target==='plane')hint(t('Move or jump near a low-flying plane and catch it.','Acércate a un avión que vuele bajo o salta para atraparlo.'),3);
  else if(e.kind==='liftMiss')hint(e.target==='car'?t('Face a nearby vehicle on the street.','Acércate a un vehículo y mira hacia él.'):t('Face someone nearby on the street.','Acércate a una persona y mira hacia ella.'),2.3);
  if(e.kind==='toss') {
    updateGrabButton();callout(e.punched?t('POWER PUNCH!','¡PUÑETAZO!'):e.target==='wall'?t('WALL HURL!','¡MURO AL AIRE!'):e.target==='plane'?t('PLANE TOSS!','¡AVIÓN AL AIRE!'):e.target==='car'?t('CAR TOSS!','¡AUTO AL AIRE!'):t('FLYING TOSS!','¡POR LOS AIRES!'),.9);
    el('hint').textContent='';hintUntil=0;
  }
  if(e.kind==='stomp'&&e.belly)callout(t('BELLY FLOP!','¡PLANCHAZO!'),1.05);
  if(e.kind==='stomp'&&e.meteor)callout(t('METEOR DROP!','¡CAÍDA METEORO!'),.95);
  if(e.kind==='grab') {updateGrabButton();setHint();}
  if(e.kind==='grabMiss')hint(t('Face someone on the street and move closer.','Acércate a alguien en la calle y mira hacia esa persona.'),2.4);
  if(e.kind==='chomp'){
    callout(t('CHOMP!','¡ÑAM!')+' +'+e.points+(e.healed?'  ♥ +1':''),1.1);
    hintUntil=0;el('hint').textContent='';
  }
  if(e.kind==='ricochet')callout(t('CRASH BONUS +55','¡CHOQUE! +55'),.7);
  if(e.kind==='vehicleExplosion'){
    if(e.chain)callout(t('CHAIN BLAST','EXPLOSIÓN EN CADENA')+' ×'+(e.chain+1));
    else if(e.type==='tank')callout(t('TANK WRECKED!','¡TANQUE DESTROZADO!'));
  }
  if(e.kind==='flap'&&!hadFlight){hadFlight=true;helpStage=2;setHint();}
  if(e.kind==='stomp'&&helpStage===2){helpStage=3;setHint();}
  if(e.kind==='defeat')showDialog('defeat');
  if(e.kind==='clear'){
    bonus=award(progress,city);write('trophies',progress);
    const key=city.hunt?huntKey(city.district):recordKey(city.district);records[key]=Math.max(Number(records[key])||0,city.score);
    write('records',records);showDialog('clear');
  }
}
function schedule(){if(!raf&&mode==='play'&&!dialog)raf=requestAnimationFrame(frame);}
function frame(ts){
  raf=0;if(!city||dialog||mode!=='play')return;
  const dt=last?Math.min((ts-last)/1000,.075):0;last=ts;acc+=dt;
  const scoreBefore=city.score;
  const tick=1/120;
  const simulate=city.run?blockStep:city.hunt?huntStep:step;
  while(acc>=tick&&!city.done){
    if(acc<2*tick)captureMotion(city);
    simulate(city,input,tick);
    acc-=tick;
  }
  for(const e of city.events)receive(e);city.events.length=0;
  if(city.run&&!city.outcome&&!city.finishWait&&sound){
    const beat=Math.floor(city.time/.215);
    if(beat!==city.run.beat){
      city.run.beat=beat;
      const note=[110,0,165,110,131,0,196,0,98,147,0,98,131,147,165,0][beat%16];
      if(note)tone(note,note,.092,.014,'triangle');
    }
  }
  render.render(city,dt,city.done?1:acc/tick);if(city.score!==scoreBefore||city.time>=nextHud||city.done){hud();nextHud=city.time+.075;}
  if(hintUntil&&city.time>hintUntil){hintUntil=0;el('hint').textContent='';}
  if(callUntil&&city.time>callUntil){callUntil=0;el('callout').textContent='';}
  schedule();
}
function closeDialog(focus=true){
  el('veil').hidden=true;dialog='';el('arena').inert=false;document.querySelector('.bar').inert=false;
  if(focus&&previousFocus?.isConnected)previousFocus.focus({preventScroll:true});last=0;acc=0;
}
function runDialog(which){
 const r=city.run,won=which==='clear',lost=which==='defeat',paused=which==='pause';
 const pair=r.players===2;
 const score=digits(city.score);
 el('dialogDistrict').textContent=t('DAY ','DÍA ')+r.day+' · '+names()[city.district].toUpperCase();
 el('dialogTitle').textContent=won?t('Block cleared!','¡Calle arrasada!'):lost?t('Game over','Fin de partida'):t('Arcade Run','Modo Arcade');
 el('dialogText').textContent=won?t('Next stop','Próxima parada')+' · '+names()[(selected+1)%cities.length]+' · +1 '+t('energy','energía'):lost?t('Punch burgers to keep your energy up. Stay clear of red sparks.','Golpea las hamburguesas para recuperar energía. Evita las chispas rojas.'):t('Flatten every tower. Climb with ↑ and hold Smash for double damage. Jump clear when a wall falls for +250. Smash in midair to dive.','Derriba todas las torres. Trepa con ↑ y mantén Golpe para hacer daño doble. Salta al caer el muro para ganar 250 puntos. Golpea en el aire para caer.');
 const moves=el('cityMovesHelp');
 moves.hidden=!paused;
 moves.textContent=pair?t('P1 uses WASD, F and G. P2 uses arrows, comma and period. Share energy and points.','P1 usa WASD, F y G. P2 usa flechas, coma y punto. Comparten energía y puntos.'):t('Move with arrows. Z jumps and X smashes. Finish within 30 seconds for a speed bonus.','Muévete con flechas. Z salta y X golpea. Termina en menos de 30 segundos para ganar puntos extra.');
 moves.textContent+=pair?t(' Share a power meter. Q for P1, / for P2.',' Comparten la barra de poder. Q para P1, / para P2.'):t(' Press Q at full charge.',' Pulsa Q con la carga completa.');
 if(paused&&(city.monster==='nico'||r.partner?.monster==='nico')){
   moves.textContent+=t(' Nico can flip with a double jump and kick in midair.',' Nico puede dar una voltereta con un salto doble y patear en el aire.');
 }
 el('mission').textContent=paused?t('Burgers +2 energy • Gems +500 • Red sparks −1 energy','Hamburguesas +2 de energía • Gemas +500 • Chispas rojas −1 de energía'):t('Burgers ','Hamburguesas ')+r.food+'  ·  '+t('Gems ','Gemas ')+r.loot+'  ·  '+t('Time bonus +','Bono de tiempo +')+r.bonus;
 el('results').hidden=false;
 el('results').textContent=score+' '+'PTS'+'  ·  '+(city.score>recordBefore&&!paused?t('New high score!','¡Nuevo récord!'):'HI '+digits(recordBefore));
 const options=[];
 if(paused)options.push([t('Resume','Continuar'),()=>{closeDialog();schedule();}],[t('Español','English'),switchLanguage]);
 if(won)options.push([t('Next day','Siguiente día'),()=>begin((selected+1)%cities.length,false,false,r.players,nextBlock(city))]);
 if(!won)options.push([t('New run','Nueva partida'),()=>begin(r.start,false,false,r.players)]);
 options.push([t('City select','Elegir ciudad'),leave]);
 el('dialogActions').replaceChildren(...options.map(([name,action])=>{const b=document.createElement('button');b.textContent=name;b.onclick=action;if(action===switchLanguage)b.lang=el('lang').lang;return b;}));
 el('dialogActions').firstElementChild.focus({preventScroll:true});
}
function showDialog(which){
  if(!city)return;
  if(!dialog)previousFocus=document.activeElement;
  dialog=which;clearInput();el('arena').inert=true;document.querySelector('.bar').inert=true;el('veil').hidden=false;
  if(city.run){runDialog(which);return;}
  el('dialogDistrict').textContent=names()[city.district].toUpperCase();
  const done=which==='clear',lost=which==='defeat';
  const name=el(city.monster).textContent;
  el('dialogTitle').textContent=lost?t(name+' is down!','¡'+name+' cayó!'):done?t('City flattened!','¡Ciudad demolida!'):t('Paused','En pausa');
  const touch=matchMedia('(pointer: coarse)').matches;
  const tally=city.wrecks;
  el('dialogText').textContent=lost?
    t('Jump when a warning locks on, or roar to knock the drone out of the sky.','Cuando aparezca la mira, salta o ruge para derribar el dron.'):done?
    [t('Cars','Autos')+' '+tally.car,t('Police cruisers','Patrullas')+' '+tally.police,t('Tanks','Tanques')+' '+tally.tank].join(' · '):
    t(touch?'Tap Flap twice to fly. Hold to glide. Smash in the air to dive. Tap Grab by a person, then Eat.':'Arrows or A/D to move. Space to flap or glide, X to smash or dive, C to roar. Press E to grab, then E to eat.',
      touch?'Toca Volar dos veces para subir. Mantén para planear. Golpea en el aire para caer. Toca Agarrar y luego Comer.':'Flechas o A/D para moverte. Espacio para volar o planear, X para golpear o caer, C para rugir. Pulsa E para agarrar y otra vez para comer.');
  if(city.monster==='nacho'&&!done){
    el('dialogText').textContent=lost?t('Jump to dodge the amber target.','Salta para esquivar la mira ámbar.'):
      t(touch?'Punch on the ground. Jump, then tap Flop over a car or rooftop. Tap Grab near a car or Walker near a pedestrian. Tap again to throw.':'Move with A/D or the arrows. Space jumps. X punches on the ground or belly flops in the air. E lifts cars and C grabs people. Press the same key again to throw.',
      touch?'Golpea en el suelo. Salta y toca Plancha sobre un auto o un techo. Toca Agarrar cerca de un auto o Peatón junto a alguien en la calle. Toca otra vez para lanzar.':'Muévete con A/D o las flechas. Espacio salta. X golpea en el suelo o hace una plancha en el aire. E levanta autos y C agarra personas. Repite la tecla para lanzar.');
  }
  if((titanFighters.includes(city.monster)||challengers.includes(city.monster))&&!done){
    el('dialogText').textContent=lost?t('Jump when the amber target locks on.','Salta cuando aparezca la mira ámbar.'):
      t(touch?'Tap Flap twice to fly. Hold to glide. Tap Smash to dive. ':'Move with A/D or arrows. Space to fly, X to smash or dive. ',
        touch?'Toca Volar dos veces para subir. Mantén para planear. Toca Golpe para caer. ':'Muévete con A/D o flechas. Espacio para volar y X para golpear o caer. ')+citySkill(touch);
  }
  if(city.monster==='nico'&&!done&&!lost){
    el('dialogText').textContent=ninjaHelp(touch)+' '+citySkill(touch);
  }
  if(city.monster==='gingerbread'&&!done&&!lost){
    el('dialogText').textContent=t(
      touch?'Tap Flap twice to fly. Hold to glide. In the air, tap Meteor or Flop. Roar shakes towers. Grab a person or lift a Car, then Eat, Throw or Punch. Rip wall tears off a piece to hurl.':'Move with A/D or the arrows. Press Space twice to fly and hold it to glide. X punches on the ground or dives in the air. V belly flops and C roars. E grabs people, F lifts cars and R rips walls. With a person or car in hand, E eats, F throws and X power-punches on the ground.',
      touch?'Toca Volar dos veces y mantén para planear. En el aire, toca Meteoro o Plancha. Rugir sacude las torres. Agarra a una persona o levanta un auto. Luego elige Comer, Lanzar o Golpe. Toca Arrancar para lanzar un trozo de muro.':'Muévete con A/D o las flechas. Pulsa Espacio dos veces para volar y mantén para planear. X golpea en el suelo o cae como meteoro en el aire. V hace una plancha y C ruge. E agarra personas, F levanta autos y R arranca muros. Si cargas una persona o un auto, E para comer, F para lanzar y X para lanzar de un golpe desde el suelo.');
  }
  const moves=el('cityMovesHelp');
  moves.hidden=which!=='pause';
  if(!moves.hidden){
    moves.textContent=t(touch?'Use ↑ by a wall to climb. Use ↓ to descend, even from the roof. Release the pad to hang. Smash a window to pull someone out. Rip wall tears out a chunk. Grab a plane, then Eat or Throw. Hold away from the wall and tap Jump off to leap clear.':'↑/W climbs and ↓/S descends, even from a roof. Let go to hang. G releases the wall. X smashes a lit window. E grabs a resident or passing plane, then E eats. X throws residents and T throws planes. R tears and hurls masonry. Hold away and press Space to jump off.',
      touch?'Trepa con ↑ junto a una pared. Baja con ↓, incluso desde el techo. Suelta el control para colgarte. Rompe una ventana para sacar a alguien. Arrancar saca un trozo del muro. Atrapa un avión para comerlo o lanzarlo. Mantén la dirección opuesta al muro y toca Saltar para soltarte.':'Sube con ↑/W y baja con ↓/S, incluso desde un techo. Suelta para colgarte. G suelta la pared. X rompe una ventana iluminada. E agarra a un residente o atrapa un avión al vuelo. Otra E para comer. X lanza residentes y T lanza aviones. R arranca y lanza trozos del muro. Mantén la dirección opuesta y pulsa Espacio para saltar.');
  }
  el('results').hidden=!done&&!lost;
  if(lost)el('results').textContent=city.cleared+' / '+city.buildings.length+' '+t('buildings down','edificios derribados')+' · '+city.score+' '+t('points','puntos');
  if(done){
    const pts=city.score.toLocaleString(es?'es-MX':'en-US');
    el('results').textContent=pts+' '+t('points','puntos')+' · '+(city.score>recordBefore?t('New best!','¡Nuevo récord!'):t('Best','Récord')+' '+recordBefore.toLocaleString());
  }
  const mission=el('mission');
  mission.replaceChildren(...objectives(city).map(([met,en,mx,value])=>{
   const row=document.createElement('div'),star=document.createElement('i'),count=document.createElement('b');
   row.dataset.met=String(met);star.textContent=met&&done?'★':'☆';count.textContent=value||'';
   row.append(star,t(en,mx),count);return row;
  }));
  if(city.hunt){
    const h=city.hunt;
    el('dialogTitle').textContent=done?t('Titan defeated!','¡Titán vencido!'):lost?t('Try another round','Inténtalo de nuevo'):t('Titan Hunt','Caza titán');
    el('dialogText').textContent=done?titans[h.id].name+'  ·  '+city.time.toFixed(1)+'s  ·  '+t('Best combo ×','Mejor combo ×')+city.maxCombo:t('Hold Smash to rush in. Jump above low attacks. Dash through marked zones just before impact. Strike after a miss.','Mantén Golpe para acercarte. Salta sobre ataques bajos y esquiva justo antes del impacto. Ataca cuando falle.');
    if(!done)moves.textContent=touch?t('Tap Jump, then Smash in the air for a slam. Time a dash just before impact for bonus points.','Salta y pulsa Golpe en el aire para caer. Esquiva justo antes del impacto para sumar puntos.'):t('Arrows to move, Space to jump, X to smash or slam, Shift to dash and Q for your special.','Flechas para moverte, Espacio para saltar, X para golpear o caer, Shift para esquivar y Q para el especial.');
    if(!done&&city.monster==='nico'){
      el('dialogText').textContent=ninjaHelp(touch);
      moves.textContent=touch?t('Dash just before impact.','Esquiva justo antes del impacto.'):t('Dodge with Shift just before impact.','Usa Mayús para esquivar justo antes del impacto.');
    }
    if(lost)el('results').textContent=t('Titan health ','Vida del titán ')+Math.ceil(100*h.hp/h.max)+'% · '+city.score+' '+t('points','puntos');
  }
  if(which==='pause'){
    const desc=powerTip(!!city.hunt);
    moves.textContent+=' '+t('Tap the glowing special or press Q. ','Toca el especial brillante o pulsa Q. ')+desc;
  }
  if(done&&bonus>=0)el('results').textContent+=' · '+t('New aura','Nueva aura')+' '+t(...skins[bonus]);
  const options=lost?[[t('Try again','Reintentar'),()=>begin(selected)]]:done?[[t('Next city','Siguiente ciudad'),()=>begin((selected+1)%cities.length)],[t('Play again','Repetir'),()=>begin(selected)]]:
    [[t('Resume','Continuar'),()=>{closeDialog();schedule();}]];
  if(which==='pause')options.push([t('Español','English'),switchLanguage],[t('Restart','Reiniciar'),()=>begin(selected)]);
  options.push([t('City select','Elegir ciudad'),leave]);
  el('dialogActions').replaceChildren(...options.map(([label,fn])=>{const b=document.createElement('button');b.textContent=label;b.onclick=fn;if(fn===switchLanguage)b.lang=el('lang').lang;return b;}));
  el('dialogActions').firstElementChild.focus({preventScroll:true});
}
const mapping={KeyQ:"power",ShiftLeft:"dash",ShiftRight:"dash",ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'jump',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',KeyZ:'jump',KeyX:'attack',KeyJ:'attack',KeyF:'extra',KeyR:'tear',KeyE:'grab',KeyC:'roar',KeyK:'roar',KeyV:'flop',KeyG:'climb',KeyT:'plane'};
function act(action){
  if(city.run){blockPress(city,action,input);hud();return;}
  if(city.hunt){
    huntPress(city,action,input);hud();return;
  }
  if(action==='power'&&city.fury<100){hint(t('Smash towers to charge your special.','Golpea edificios para cargar tu especial.'),2);return;}
  if(action==='dash')return;
  if(city.monster!=='nacho'&&action==='roar'&&city.charge<.999)hint(el('roarName').textContent+t(' is recharging. Smash a tower to charge it faster.',' se recarga. Golpea una torre para cargar antes.'),2.6);
  if(action==='flop'&&city.monster!=='gingerbread')return;
  press(city,action,input);updateGrabButton();
}
// The second pad participates in the same multi-touch tracking as P1.
const secondMove=document.querySelector('#controls .move-pad').cloneNode(true);
const secondActions=document.createElement('div');
secondActions.className='pad ability-pad';
for(const key of ['jump','attack']){
 const button=document.createElement('button');button.dataset.action=key;button.id='p2'+key;secondActions.append(button);
}
el('secondPad').append(secondMove,secondActions);el('secondPad').dataset.player='P2';
for(const b of el('secondPad').querySelectorAll('[data-action]')){
 b.dataset.action='p2'+b.dataset.action;
 b.removeAttribute('aria-keyshortcuts');
}
el('secondPad').addEventListener('contextmenu',e=>e.preventDefault());
setupRunPowers();
const duoKeys={KeyQ:'power',Slash:'p2power',KeyW:'up',KeyA:'left',KeyS:'down',KeyD:'right',KeyF:'jump',KeyG:'attack',KeyZ:'jump',KeyX:'attack',ArrowUp:'p2up',ArrowDown:'p2down',ArrowLeft:'p2left',ArrowRight:'p2right',Comma:'p2jump',Period:'p2attack'};
document.querySelectorAll('[data-action]').forEach(b=>{
  const action=b.dataset.action;buttons.set(action,b);
  b.addEventListener('pointerdown',e=>{
    if(dialog||mode!=='play'||e.button!==0)return;e.preventDefault();unlock();
    b.setPointerCapture?.(e.pointerId);pointers.set(e.pointerId,action);syncInput();act(action);
  });
  if(b.closest('.move-pad'))b.addEventListener('pointermove',e=>{
    if(!pointers.has(e.pointerId)||dialog||mode!=='play')return;
    const over=document.elementFromPoint(e.clientX,e.clientY)?.closest('.move-pad button');
    const next=over?.parentElement===b.parentElement?over.dataset.action:null;
    if(next===pointers.get(e.pointerId))return;
    pointers.set(e.pointerId,next);syncInput();
    if(next)act(next);
  });
  const up=e=>{pointers.delete(e.pointerId);syncInput();};
  for(const name of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(name,up);
  b.addEventListener('click',e=>{if(e.detail===0&&mode==='play'&&!dialog){unlock();act(action);}});
});
window.addEventListener('keydown',e=>{
  if(mode!=='play')return;
  if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();if(e.repeat)return;if(dialog==='pause'){closeDialog();schedule();}else if(!dialog)showDialog('pause');return;}
  if(dialog){
    if(e.code==='Tab'){const list=[...el('dialogActions').children],i=list.indexOf(document.activeElement);
      if((e.shiftKey&&i===0)||(!e.shiftKey&&i===list.length-1)){e.preventDefault();list[e.shiftKey?list.length-1:0].focus();}}
    return;
  }
  const action=(city.run?.players===2?duoKeys:mapping)[e.code];if(!action)return;e.preventDefault();if(keys.has(e.code)||e.repeat)return;
  unlock();keys.set(e.code,action);syncInput();act(action);
});
window.addEventListener('keyup',e=>{if(keys.delete(e.code)){e.preventDefault();syncInput();}});
function autoPause(){if(mode==='play'&&!dialog&&!city?.done)showDialog('pause');}
window.addEventListener('blur',autoPause);document.addEventListener('visibilitychange',()=>{if(document.hidden)autoPause();});
window.addEventListener('resize',()=>{if(mode==='play')render.resize();else cardArt();});
new ResizeObserver(()=>{if(mode==='play')render.resize();}).observe(el('stage'));
el('audio').onclick=()=>{sound=!sound;write('sound',sound);audibleLabel();if(sound){unlock();tone(320,430,.12,.035);}};
function switchLanguage(){
  es=!es;
  const locale=es?'es-MX':'en';
  if(window.NicoLocale)window.NicoLocale.choose(locale);
  else {
    const url=new URL(location.href);
    url.searchParams.set('lang',locale);
    history.replaceState(history.state,'',url);
  }
  write('spanish',es);
  localize();
}
el('lang').onclick=switchLanguage;
for(const value of ['easy','hard'])el(value).onclick=()=>{
  difficulty=value;write('difficulty',value);reflectSelection();updateDifficulty();makeCards();
};
for(const id of fighters)el(id).onclick=()=>{
  monster=id;write('monster',id);reflectSelection();localize();
};
let launchRequest=0;
el('duo').onclick=el('solo').onclick=el('launchCity').onclick=el('start').onclick=el('hunt').onclick=el('localHunt').onclick=async(event)=>{
  const id=event.currentTarget.id,players=id==='solo'?1:id==='duo'?2:0;
  const hunting=['hunt','localHunt'].includes(id);
  unlock();
  const request=++launchRequest,fighter=monster;
  const picture=fighterImage(fighter);
  const pending=[];
  if(picture&&(!picture.complete||!picture.naturalWidth))pending.push(picture.decode());
  if(players===2){
    const other=fighterImage(mate[fighter]);
    if(other&&(!other.complete||!other.naturalWidth))pending.push(other.decode());
  }
  if(fighter==='nico'||(players===2&&mate[fighter]==='nico')){
    for(const sheet of [challengerImage('nico-ninja',true),dragonArt(true)]){
      if(!sheet.complete||!sheet.naturalWidth)pending.push(sheet.decode());
    }
  }
  if(fighter==='skullwing'||(players===2&&mate[fighter]==='skullwing')){
    const wings=stormArt(true);
    // The original wing tiles remain usable if the high-resolution art is offline.
    if(!wings.complete)pending.push(wings.decode().catch(()=>{}));
  }
  if(hunting)pending.push(loadTitan());
  const title=el(players?'runTitle':hunting?'huntTitle':'startText');
  if(pending.length){
    title.textContent=t('Loading…','Cargando…');
    try { await Promise.all(pending); }
    catch {
      if(request===launchRequest)title.textContent=t('Tap to retry','Toca para reintentar');
      return;
    }
  }
  if(request!==launchRequest)return;
  el('startText').textContent=t('Smash the city','Aplasta la ciudad');
  el('huntTitle').textContent=t('Titan Hunt','Caza titán');
  el('runTitle').textContent=t('Arcade Run','Modo Arcade');
  if(monster===fighter&&mode==='menu'&&!el('locker').open)begin(selected,false,hunting,players);
};
el('pause').onclick=()=>showDialog('pause');
el('controls').addEventListener('contextmenu',e=>e.preventDefault());
localize();
