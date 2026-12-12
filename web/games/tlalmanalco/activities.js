import {landmarks} from './layout.js';
import {visitChurch,travelTo,findRoute,relocate} from './play.js';
import {newCup,tickCup} from './cup.js';
import {bellGame} from './bells.js';
import {badges,countBits,dogSpot,distance,earned,market,waypoints,recordCup,ring,suits,thresholds,canWear} from './journey.js';

const $=id=>document.getElementById(id);
const svg=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
const masks=['Rayo','Lava','Cielo','Oro','Quetzal'];
const colors=[['#009da6','#ed164c'],['#ff4022','#292236'],['#39359f','#883ede'],['#ffae0e','#cd1233'],['#00aa70','#d51a36']];

const secs=value=>value.toFixed(2)+' s';

export function activities(p,s,ui){
  const {tr,save,close,choice,hud,dialog,toast,music,openMap,release}=ui;
  let cup=null,bellClean=null,countdown=0,after=0,lastCue='',lastMedals=earned(p,s),notice='',available=null;
  const medals=()=>earned(p,s);
  const adventures=()=>tr('Adventures','Aventuras');
  const wardrobeName=()=>tr('Outfits','Trajes');
  const nightText=()=>s.night?tr('Daytime','De día'):tr('Nighttime','De noche');
  const titleCup=()=>tr('Volcano Cup','Copa del Volcán');
  const titleBells=()=>tr('Bells of San Luis','Campanas de San Luis');
  const playAgain=()=>tr('Play again','Volver a jugar');
  function addIcon(id,icon,text,onClick){
    const btn=choice(text,onClick);
    btn.id=id;btn.insertAdjacentHTML('afterbegin',svg(icon));
  }
  function mode(){
    music.mode(cup?'cup':p.inside?'church':s.night?'fiesta':p.z< -48?'trails':'town');
  }
  function refresh(){
    const total=medals();
    if(total>lastMedals){
      const index=thresholds.indexOf(total);
      notice=total===6?tr('All six medals! The fiesta is ready.','¡Seis medallas! Ya empezó la fiesta.'):
        index>=0?tr('New outfit · ','Nuevo traje · ')+masks[index]:
        total+' / 6 '+tr('medals','medallas');
      music.medal();
      if(total===6)s.night=true;
    }
    lastMedals=total;mode();
    $('journal').querySelector('span').textContent=adventures();
    $('journal').querySelector('b').textContent=total+'/6';
    $('journal').setAttribute('aria-label',adventures()+' · '+total+' / 6');
    $('location').querySelector('use').setAttribute('href',s.night?'#moon':'#sun');
    $('location').title=nightText();
    $('location').setAttribute('aria-label',tr('Switch to ','Cambiar a ')+nightText());
    $('location').setAttribute('aria-pressed',String(s.night));
  }
  function showNotice(){
    if(!notice)return;
    toast(notice,3600);notice='';
  }
  function toggleNight(){
    if(cup||bellClean)return;
    s.night=!s.night;hud();save();close();
    toast(s.night?tr('Lantern night','Noche de faroles'):tr('Sunlight over Tlalmanalco','Sol en Tlalmanalco'));
  }
  function fiesta(){
    relocate(p);p.pose=4;s.night=true;s.style='oro';s.pet=true;
    hud();save();close();ui.burst(true);music.medal();
    toast(tr('¡Viva Tlalmanalco!','¡Viva Tlalmanalco!'));
  }
  function journal(){
    if(cup||bellClean)return;
    const done=badges(p,s);
    const n=medals();
    dialog('journal',adventures()+' · '+n+'/6',n===6?tr('The gold suit and the fiesta are yours!','¡Ganaste el traje de oro y la fiesta!'):
      tr('Earn six medals to light up the sky.','Gana seis medallas para iluminar el cielo.'));
    const list=document.createElement('div');list.id='quests';
    function row(id,icon,title,desc,action){
      const b=document.createElement('button');b.id=id;
      const won=done[list.children.length];
      b.innerHTML=svg(icon)+'<strong>'+title+'<small>'+desc+'</small></strong>'+(won?svg('medal'):'<span aria-hidden="true">›</span>');
      b.setAttribute('aria-label',title+' · '+desc+(won?tr(' · Medal earned',' · Medalla ganada'):''));
      b.onclick=action;list.append(b);
    }
    row('volcanoCup','trophy',titleCup(),s.best?(s.perfect?'★ ':'')+tr('Best · ','Récord · ')+secs(s.best):tr('Race for the champion’s belt','Gana el cinturón de campeón'),cupIntro);
    row('rescue','paw',tr('Chispa’s trail','Las huellas de Chispa'),[
      tr('Find the missing puppy','Busca al perrito perdido'),tr('Search by the waterfall','Busca en la cascada'),
      tr('Take Chispa to the market','Lleva a Chispa al mercado'),s.pet?tr('Rest at the market','Descansar en el mercado'):tr('Call your friend','Llama a tu amigo')
    ][s.quest],dogStory);
    row('bells','chime',titleBells(),tr('Echo three little melodies','Repite tres melodías'),playBells);
    row('gardenWalk','flower',tr('Flower hunt','Busca las flores'),countBits(p.collected)+' / 5 · '+tr('Follow the petals','Sigue los pétalos'),()=>openMap('town'));
    row('passport','map',tr('Village passport','Pasaporte del pueblo'),countBits(p.stamps)+' / 4 · '+tr('Visit the landmarks','Visita los lugares'),()=>openMap('town'));
    row('safari','butterfly',tr('Mountain wildlife','Fauna de la sierra'),countBits(p.sightings)+' / 3 · '+tr('Spot the animals','Observa a los animales'),()=>openMap('trails'));
    $('page').append(list);ui.tours.list();
    addIcon('wardrobe','mask',wardrobeName(),wardrobe);
    addIcon('toggleNight',s.night?'sun':'moon',nightText(),toggleNight);
    if(n===6)addIcon('fiesta','medal',tr('Celebrate on the bridge','Festejar en el puente'),fiesta);
    notice='';
  }
  function wardrobe(){
    dialog('wardrobe',wardrobeName(),s.best?tr('Your champion’s belt goes with every outfit.','Tu cinturón de campeón combina con todos los trajes.'):
      tr('Win the Volcano Cup to add a champion’s belt.','Gana la Copa del Volcán para lucir el cinturón de campeón.'));
    const list=document.createElement('div');list.id='outfits';
    suits.forEach((style,i)=>{
      const b=document.createElement('button'),selected=s.style===style;
      b.id='wear-'+style;b.disabled=!canWear(p,s,style);
      b.setAttribute('aria-pressed',String(selected));
      b.style.setProperty('--mask',colors[i][0]);b.style.setProperty('--trim',colors[i][1]);
      const hint=b.disabled?style==='quetzal'?tr('Find in the grotto','Busca en la gruta'):thresholds[i]+' '+(i===1?tr('medal','medalla'):tr('medals','medallas')):selected?tr('Wearing','En uso'):tr('Wear','Usar');
      b.innerHTML=svg('mask')+masks[i]+'<small>'+hint+'</small>';
      b.onclick=()=>{
        if(p.inside&&p.z>11)visitChurch(p,true);
        s.style=style;p.route=[];p.pose=3;p.firstPerson=false;
        save();close();hud();music.pick(false);if(!p.inside)ui.burst(false);
      };
      list.append(b);
    });
    $('page').append(list);
    choice(adventures(),journal);
  }
  function result(title,body,again,icon='medal'){
    hud();save();
    dialog('reward',title,body+(notice?' '+notice:''));
    notice='';
    $('emblem').querySelector('use').setAttribute('href','#'+icon);
    if(medals()===6)choice(tr('Celebrate on the bridge','Festejar en el puente'),fiesta);
    choice(tr('Keep exploring','Seguir explorando'),()=>{close();music.medal();if(!p.inside)ui.burst(true)});
    choice(adventures(),journal);
    if(again)choice(playAgain(),again);
  }
  function playBells(){
    visitChurch(p,true);
    p.route=[];hud();save();
    ui.freeze();
    document.body.classList.add('bellMode');
    function leave(){
      bellClean();bellClean=null;document.body.classList.remove('bellMode');
      close();hud();
    }
    bellClean=bellGame($('bellStage'),ui.spanish(),ui.sounding(),()=>{
      leave();s.bells=true;
      result(titleBells(),tr('Three melodies! The bells ring out over the plaza.','¡Tres melodías! Las campanas se oyen en toda la plaza.'),playBells,'chime');
    },leave);
  }
  function dogStory(){
    if(s.quest===3){
      s.pet=!s.pet;
      if(p.inside)visitChurch(p,false);
      p.pose=2.2;p.route=[];hud();save();close();music.bark();
      toast(s.pet?tr('Chispa is coming with you!','¡Chispa va contigo!'):tr('Chispa is resting at the market.','Chispa descansa en el mercado.'));
      return;
    }
    const line=[
      tr('“Chispa chased a butterfly past the fruit stalls. I heard a bark by the waterfall. Can you bring him home?”','“Chispa siguió a una mariposa entre los puestos de fruta. Oí un ladrido en la cascada. ¿Me ayudas a traerlo?”'),
      tr('Look for a little dog with a red scarf near the waterfall. Tap his paw print when you get close.','Busca a un perrito con pañuelo rojo junto a la cascada. Toca la huellita cuando estés cerca.'),
      tr('One happy wag! Chispa trusts you. Walk him back to the fruit seller at the market.','¡Chispa mueve la cola! Ya confía en ti. Acompáñalo al puesto de fruta en el mercado.')
    ];
    dialog('puppy',s.quest===2?tr('Chispa found!','¡Encontraste a Chispa!'):tr('Where’s Chispa?','¿Dónde está Chispa?'),line[s.quest]);
    $('emblem').querySelector('use').setAttribute('href','#paw');
    choice(s.quest===2?tr('Walk to the market','Caminar al mercado'):tr('Follow the trail','Seguir las huellas'),guide);
    choice(tr('I’ll find the way','Yo busco el camino'),()=>{beginQuest();close()});
    choice(adventures(),journal);
  }
  function beginQuest(){
    s.quest||=1;
    if(p.inside)visitChurch(p,false);
    p.route=[];hud();save();
  }
  function guide(){
    beginQuest();
    p.route=findRoute(p,waypoints[s.quest]);close();
    if(!p.route.length)openMap('town');
  }
  function meet(){
    p.route=[];p.pose=1.8;
    if(s.quest<2){
      s.quest=2;save();music.bark();dogStory();
    }else{
      s.quest=3;s.pet=true;
      result(tr('Home again!','¡De vuelta en casa!'),tr('“Gracias, El Rayo!” Chispa can now join you anywhere outdoors.','“¡Gracias, El Rayo!” Ahora Chispa te acompaña a todas partes al aire libre.'));
    }
  }
  function prompt(){
    let text='',icon='paw',ready=false;
    available=null;
    if(!cup&&p.inside){
      text=titleBells();icon='chime';available=playBells;
    }else if(!cup){
      const nearPup=distance(p,dogSpot)<3.3,nearMarket=distance(p,market)<3.1;
      if((s.quest<2&&nearPup)||(s.quest===2&&nearMarket)){
        text=s.quest===2?tr('Bring Chispa home','Entregar a Chispa'):tr('Greet Chispa','Saludar a Chispa');
        available=meet;ready=true;
      }else if(!s.quest&&nearMarket){
        text=tr('Talk to the vendor','Hablar con la vendedora');available=dogStory;
      }else if(distance(p,landmarks[2])<4.4){
        text=tr('Crystal grotto','Gruta de cristal');icon='gem';available=ui.tours.caveMenu;
      }else if(distance(p,ring)<5.45){
        text=titleCup();icon='trophy';available=cupIntro;
      }else if(s.quest===1||s.quest===2){
        const d=Math.ceil(distance(p,s.quest===1?dogSpot:market));
        const walking=p.route.at(-1)===waypoints[s.quest];
        text=(walking?'Ⅱ  ':'▶  ')+(s.quest===1?tr('Find Chispa','Buscar a Chispa'):tr('To the market','Al mercado'))+' · '+d+' m';
        available=walking?()=>{p.route=[]}:guide;
      }
    }
    const b=$('activity');
    if(b.hidden===!!available)b.hidden=!available;
    if(!available){b.classList.remove('ready');return}
    b.classList.toggle('ready',ready);
    if(b.querySelector('span').textContent!==text){
      b.querySelector('use').setAttribute('href','#'+icon);b.querySelector('span').textContent=text;
    }
  }
  function cupIntro(){
    dialog('cup',titleCup(),tr('Grab six gold stars in 45 seconds. Jump over the glowing waves! Each hit costs 1.25 seconds.','Atrapa seis estrellas doradas en 45 segundos. ¡Salta las ondas de luz! Cada golpe te quita 1.25 segundos.'));
    $('emblem').querySelector('use').setAttribute('href','#trophy');
    const b=choice(tr('Start cup','Iniciar copa'),startCup);b.id='startCup';
    choice(adventures(),journal);
  }
  function startCup(){
    travelTo(p,landmarks[3]);cup=newCup();countdown=2;after=0;lastCue='';
    document.body.classList.add('cup');$('score').hidden=false;prompt();
    hud();save();close();score();
  }
  function leaveCup(){
    document.body.classList.remove('cup');$('score').hidden=true;cup=null;
    travelTo(p,landmarks[3]);hud();save();close();
  }
  function pauseCup(){
    if(cup.done){endCup();return}
    dialog('cup',titleCup(),tr('Clock paused. Jump just before a wave reaches your boots.','Tiempo en pausa. Salta justo antes de que la onda llegue a tus botas.'));
    choice(tr('Resume','Continuar'),close);
    choice(tr('Retry','Reintentar'),startCup);
    choice(tr('Leave ring','Salir del cuadrilátero'),leaveCup);
  }
  function endCup(){
    const c=cup;leaveCup();
    if(c.won){
      p.pose=3.4;
      const success=c.perfect?tr('Perfect round!','¡Ronda perfecta!'):tr('Champion!','¡Campeón!');
      result(success,tr('You won the belt!','¡Ganaste el cinturón!')+' '+secs(45-c.remaining)+' · '+tr('Best','Récord')+' '+secs(s.best)+'.',startCup,'trophy');
    }else{
      dialog('cup',tr('Time’s up!','¡Se acabó el tiempo!'),c.stars+' / 6 · '+tr('Try jumping as the wave reaches you.','Salta cuando la onda se acerque a ti.'));
      choice(tr('Retry','Reintentar'),startCup);choice(tr('Leave ring','Salir del cuadrilátero'),close);
    }
  }
  function score(){
    const left=Math.ceil(cup.remaining);
    const count=$('score').querySelector('span');
    const stats=cup.stars+' / 6';
    if(count.textContent!==stats)count.textContent=stats;
    if($('remaining').textContent!==left+' s')$('remaining').textContent=left+' s';
    $('remaining').classList.toggle('urgent',left<10);
    const wave=cup.wave,until=wave?(distance(p,ring)-wave.radius)/wave.speed:cup.nextWave-cup.elapsed+distance(p,ring)/(3.15+.38*cup.stars);
    const cue=countdown>0?Math.ceil(countdown)+'…':cup.done?cup.won?'¡Bravo!':'':cup.elapsed<.6?'¡Vamos!':
      until>0&&until<.56&&!p.jump?tr('Jump!','¡Salta!'):cup.elapsed<(cup.hitUntil||0)?'−1.25 s':
      cup.combo>1&&cup.elapsed-cup.burst.at<.8?'×'+cup.combo+' combo':'';
    if(cue!==lastCue||$('cue').textContent!==cue){$('cue').textContent=lastCue=cue}
  }
  function tick(dt){
    if(countdown>0){countdown=Math.max(0,countdown-dt);return}
    if(cup.done){after+=dt;return}
    const event=tickCup(cup,p,dt);
    if(event==='hit'){music.hit();cup.hitUntil=cup.elapsed+.72}
    if(event==='star')music.pick(false);
    if(cup.done){
      release();
      if(cup.won){
        recordCup(s,cup);hud();save();p.pose=2.8;music.medal();ui.burst(true);
      }else music.hit();
    }
  }
  function update(){
    if(cup){score();if(after>1.3)endCup();return}
    prompt();
    if(notice&&!$('toast').classList.contains('on'))showNotice();
  }
  $('activity').onclick=()=>{available?.()};
  $('location').onclick=toggleNight;$('journal').onclick=journal;
  return {refresh,update,journal,pauseCup,tick,mode,get cup(){return cup},get bells(){return !!bellClean},
    get locked(){return !!cup&&(countdown>0||cup.done)},get party(){return lastMedals===6}};
}
