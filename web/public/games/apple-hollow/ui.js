(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const all = (s, root=document) => [...root.querySelectorAll(s)];
  const flights=HollowGame.routes;
  const routes=flights.map(s=>s.name);
  const duration=seconds=>Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
  const missions = [
    {icon:'lantern', name:'Lantern hoops', action:'Fly through three lantern hoops to wake the orchard.'},
    {icon:'firefly', name:'Fireflies freed', action:'Swing your sword at three thorn cocoons to free the fireflies.'},
    {icon:'star', name:'Star gates', action:'Thread three moving star gates above the canopy.'}
  ];
  const number = n => Math.max(0, Math.floor(Number.isFinite(n) ? n : 0));
  const pretty = n => number(n).toLocaleString();
  const storeKey = 'apple-hollow-moonwing-v1';
  let saved;
  try { saved = JSON.parse(localStorage.getItem(storeKey) || '{}') || {}; }
  catch { saved = {}; }
  let mode = saved.mode === 'adventure' ? 'adventure' : 'easy';
  let stage = [0,1,2].includes(saved.stage) ? saved.stage : 0;
  let selected = stage, screen = 'home', sheet = '', trigger, steerTimer;
  let sound = saved.sound === true;
  const records = saved.records && typeof saved.records === 'object' ? saved.records : {};
  const bestScores = saved.bestScores && typeof saved.bestScores === 'object' ? saved.bestScores : {};
  const featBests = saved.featBests && typeof saved.featBests === 'object' ? saved.featBests : {};
  const bestCircuits = saved.bestCircuits && typeof saved.bestCircuits === 'object' ? saved.bestCircuits : {};
  const decor = new Set(Array.isArray(saved.decor) ? saved.decor.filter(x => typeof x === 'string') : []);
  // Older saves contain the largest delivered basket for each route and difficulty.
  let pantry = Number.isFinite(saved.pantry) ? number(saved.pantry) : Object.values(records).reduce((n,v) => n + number(v), 0);
  const gifts = {pippa:'Lantern Pin', bram:'Apple Tart', wisp:'Star Compass'};
  const friends = Object.fromEntries(Object.keys(gifts).map(id=>[id,Math.min(3,number(saved.friends?.[id]))]));
  const keepsakes = new Set(Object.keys(gifts).filter(id=>friends[id]>0));
  let rescueMedal=Math.min(3,number(saved.rescueMedal));
  let flicker = saved.flicker === true;
  let circuit = null;
  let journalFrame=0, journalActionAt=0, journalAction='';
  function persist() {
    try { localStorage.setItem(storeKey, JSON.stringify({mode,stage,sound,records,bestScores,featBests,bestCircuits,pantry,flicker,rescueMedal,decor:[...decor],friends,keepsakes:[...keepsakes]})); } catch {}
  }
  function houseState() {
    return {pantry, gifts:[...keepsakes].map(id=>gifts[id]).concat(flicker?['Flicker’s lantern']:[],rescueMedal?[['','Bronze','Silver','Gold'][rescueMedal]+' Lantern Rescue medal']:[]), decor:[...decor], feats:routes.map((_,i)=>Math.max(number(featBests['easy:'+i]),number(featBests['adventure:'+i])))};
  }
  function pantryBadge() {
    $('home-pantry').textContent=pretty(pantry);$('home-pantry').hidden=pantry===0;
    $('house-open').setAttribute('aria-label','Visit treehouse, '+pantry+' apples in the pantry');
  }
  function craft(id) {
    const item=HollowHouse.catalog.find(it=>it.id===id);
    if(!item||decor.has(id)||pantry<item.cost)return false;
    pantry-=item.cost;decor.add(id);persist();pantryBadge();return true;
  }
  function openHouse() {
    hideSheet();clearTimeout(steerTimer);HollowGame.stop();circuit=null;setScreen('house');
    HollowAudio.unlock();HollowAudio.setScene('home',stage);
    HollowHouse.open($('house'),{getState:houseState,craft,sound:name=>HollowAudio.play(name),onClose:()=>{goHome();$('house-open').focus();},onVillage:openVillage,onFly:()=>{goHome();map();}});
  }
  function openVillage(){
    hideSheet();clearTimeout(steerTimer);HollowGame.stop();HollowHouse.close();circuit=null;setScreen('village');
    HollowAudio.unlock();HollowAudio.setScene('home',stage);
    HollowVillage.open($('village'),{
      getState:()=>({friends:{...friends},keepsakes:[...keepsakes]}),
      befriend:id=>{
        if(!Object.hasOwn(gifts,id))return null;
        const first=!keepsakes.has(id);
        friends[id]=Math.min(3,friends[id]+1);keepsakes.add(id);persist();
        return {level:friends[id],first,keepsake:gifts[id]};
      },
      sound:name=>HollowAudio.play(name),
      onClose:()=>{goHome();$('village-open').focus({preventScroll:true});}
    });
  }
  function drawIcon(canvas) {
    if (!canvas) return;
    const kind = canvas.dataset.icon, size = 96;
    canvas.setAttribute('aria-hidden','true'); canvas.width = canvas.height = size;
    const c = canvas.getContext('2d');
    if (!c) return;
    c.scale(size/32,size/32); c.lineWidth=1.8; c.lineCap='round'; c.lineJoin='round';
    const path = (d, fill, stroke, weight=1.8) => {
      const p = new Path2D(d); if(fill){c.fillStyle=fill;c.fill(p);} if(stroke){c.strokeStyle=stroke;c.lineWidth=weight;c.stroke(p);}
    };
    const milk='#f9edc8', gold='#ecc875', pale='#b4d391';
    switch(kind){
      case 'dragoncrest':
        path('M16 1L29 7V18Q27 26 16 31Q4 25 3 17V7Z','#26372e',gold,1.35);
        path('M7 18Q7 11 13 9L10 6L16 8L21 5L20 10L25 13L22 16L26 16L24 20L20 19Q15 20 17 25Q8 23 10 18L13 14Z',gold);
        path('M18.5 12L21 12.7L19.3 14Z','#172b25');break;
      case 'village':
        path('M1 15L9 8L17 15M4 14V25H13V15M16 12L23 5L31 12M19 11V25H28V11M9 25V20M23 25V17',null,milk,1.9);path('M13 27Q17 23 18 19M22 4L22 1',null,gold,1.4);break;
      case 'eye':
        path('M2 16Q8 6 16 6Q24 6 30 16Q23 26 16 26Q8 26 2 16Z','#284e50','#d7f7c2',1.6);
        path('M16 9C24 9 24 23 16 23C8 23 8 9 16 9Z','#9fd886');path('M16 10Q20 16 16 22Q13 16 16 10Z','#193735');path('M18 10L20 12L18 14L16 12Z','#fffad6');break;
      case 'lantern':
        path('M8 12Q16 7 24 12L21 25H11Z','#ea993e','#ffe3a3');path('M11 10V7Q16 1 21 7V10M7 12H25M10 25H22M16 25V29',null,'#f9da90',2);path('M16 13Q10 21 16 22Q22 21 16 13Z','#fff5a5');break;
      case 'firefly':
        path('M14 15C1 4 1 19 13 19M18 15C29 3 31 18 19 19','#b1dccb','#d9feea');path('M13 14Q16 10 19 14L20 22Q16 29 12 22Z','#f4d47f','#ffeab2');path('M14 12L11 7M18 12L21 7',null,gold);break;
      case 'star':
        path('M16 2L19 11L29 15L20 19L16 30L12 20L2 16L12 11Z','#bbb6ef','#f7e6ab',1.4);
        path('M16 6L17 14L23 16L17 17L16 25L15 17L9 16L15 15Z','#fff4d4');break;
      case 'moon':path('M20 3Q10 9 13 18Q16 26 27 23Q20 32 10 26Q2 20 6 10Q9 4 20 3Z',gold);path('M24 3L25 6L28 7L25 8L24 11L23 8L20 7L23 6Z',milk);break;
      case 'leaf':path('M5 23Q3 7 26 5Q28 22 13 25Q8 26 5 23Z','#739d6c',pale);path('M4 28Q11 19 23 10M12 21L12 15M17 16L21 16',null,'#e0e8b7',1.5);break;
      case 'sword':path('M11 20L23 5L28 3L27 9L14 22Z','#d6e4ce',milk,1.3);path('M9 18L17 25M12 22L6 29M5 26L8 29',null,gold,3);path('M14 19L24 8',null,'#758e86',1);break;
      case 'play':path('M9 4Q8 4 8 6V26Q8 28 10 27L27 17Q29 16 27 15L10 5Z','#422f16');break;
      case 'map':path('M3 8L11 5L20 9L29 5V24L20 28L11 24L3 28Z',null,milk,2);path('M11 5V24M20 9V28',null,gold,1.4);break;
      case 'sound':case 'mute':
        path('M3 12H9L16 6V26L9 20H3Z',null,milk,2);
        if(kind==='sound'){path('M20 11Q25 16 20 21M23 7Q32 16 23 25',null,gold,2);}
        else path('M21 12L28 20M28 12L21 20',null,gold,2);break;
      case 'pause':path('M9 7H12V25H9ZM20 7H23V25H20Z',milk);break;
      case 'apple':path('M15 10Q14 5 19 2',null,'#b68c58',2);path('M17 8Q19 2 26 5Q24 10 17 8Z','#95bd72');path('M16 11C7 4 1 13 5 22C8 29 12 30 16 27C21 31 25 27 28 19C31 11 23 6 16 11Z','#dd6555','#ffc99a',1.3);path('M8 15Q8 12 11 12',null,'#ffe0b5',2);break;
      case 'home':path('M2 15L16 3L30 15M7 13V28H25V13M13 28V20Q16 16 19 20V28',null,gold,2);break;
      case 'check':path('M5 16L12 23L27 8',null,gold,3);break;
      case 'close':path('M8 8L24 24M24 8L8 24',null,milk,2);break;
      case 'wind':path('M2 12H17Q27 12 24 6Q22 2 18 6M4 17H26M3 22H16Q23 22 20 27Q18 29 16 27',null,pale,2);break;
    }
  }
  const icon = name => '<canvas aria-hidden="true" data-icon="'+name+'"></canvas>';
  function paintIcons(root=document){all('canvas[data-icon]',root).forEach(drawIcon);}
  function syncSound(){
    HollowAudio.setEnabled(sound);
    const button=$('sound'), label=sound?'Turn sound off':'Turn sound on';
    button.setAttribute('aria-pressed',String(sound));button.setAttribute('aria-label',label);button.title=label;
    const image=button.querySelector('canvas');image.dataset.icon=sound?'sound':'mute';drawIcon(image);
  }
  function toggleSound(){sound=!sound;syncSound();HollowAudio.unlock();if(sound) HollowAudio.play('choose');persist();}
  function chooseMode(next, audible=true){
    mode=next;all('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
    $('mode-note').textContent=mode==='easy'?'No damage. Explore at your own pace.':'Three hearts. Dodge, swing or use Moonburst.';
    if(audible){HollowAudio.unlock();HollowAudio.play('choose');persist();}
  }
  function setScreen(next){
    screen=next;$('app').dataset.view=next;
    const home=next==='home';$('home').hidden=!home;$('top').hidden=!home;
    $('flight').hidden=next!=='flight';$('field').hidden=next!=='flight';$('house').hidden=next!=='house';$('village').hidden=next!=='village';
  }
  const btn=(id,label,kind='gold',sym='')=>'<button type="button" class="'+kind+'" data-act="'+id+'">'+(sym?icon(sym):'')+label+'</button>';
  const closeButton='<button type="button" class="round close" data-act="dismiss" aria-label="Close">'+icon('close')+'</button>';
  function modal(type,title,body,cls='',canClose=true){
    if(!sheet)trigger=document.activeElement;
    sheet=type;const node=$('dlg-body');node.innerHTML=(canClose?closeButton:'')+'<h2 id="dlg-title">'+title+'</h2>'+body;
    const wrapper=$('dialog-wrap');wrapper.hidden=false;wrapper.firstElementChild.className='dialog '+cls;
    for(const elem of [$('top'),$('home'),$('flight')])elem.inert=true;
    paintIcons(node);wrapper.firstElementChild.focus({preventScroll:true});
  }
  function hideSheet(restore=false){
    cancelAnimationFrame(journalFrame);journalFrame=0;
    sheet='';$('dialog-wrap').hidden=true;
    for(const elem of [$('top'),$('home'),$('flight')])elem.inert=false;
    if(restore && trigger && trigger.isConnected && trigger.offsetParent)trigger.focus({preventScroll:true});
  }
  function journal(){
    modal('journal','Nico’s dragon','<canvas id="dragon-portrait" role="img" aria-label="Your green three-eyed dragon in his zigzag sweater, holding his tiny sword"></canvas><p>Just 10 cm tall, he can float on moonlight, swing a tiny sword, and eat an apple as big as his head.</p><div class="map-actions">'+btn('try-sword','Swing sword','ghost','sword')+btn('try-burst','Moonburst','ghost','eye')+'</div>','journal-card');
    const view=$('dragon-portrait'),ctx=view.getContext('2d');
    journalAction='';journalActionAt=0;let last=0;
    const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
    function draw(ms){
      if(sheet!=='journal')return;
      if(!document.hidden&&ms-last>=30){
        last=ms;
        const w=view.clientWidth||300, h=view.clientHeight||230,ratio=Math.min(window.devicePixelRatio||1,2);
        if(view.width!==Math.round(w*ratio)||view.height!==Math.round(h*ratio)){view.width=Math.round(w*ratio);view.height=Math.round(h*ratio);}
        ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);
        const age=(ms-journalActionAt)/1000, swing=journalAction==='sword'&&age<=.68?Math.max(0,age/.68):0;
        const burst=journalAction==='burst'?Math.max(0,Math.min(1,3-age)):0;
        const t=reduced?2.2:ms/1000;
        window.drawHollowDragon(ctx,w*.5,h*.54,Math.min(w*.52,h*.79),t,0,swing,1,{burst});
      }
      journalFrame=requestAnimationFrame(draw);
    }
    journalFrame=requestAnimationFrame(draw);
  }
  function routeDetails(){
    const key=mode+':'+selected,info=missions[selected];
    const best=number(bestScores[key]), feats=number(featBests[key]);
    $('map-route-title').textContent=routes[selected];$('map-mission').textContent=info.action;
    const infoRoute=flights[selected];
    $('map-time').textContent=duration(infoRoute.length)+' flight · '+infoRoute.obstacles+' obstacles';
    $('map-basket').textContent=infoRoute.goal+' apples';$('map-found').textContent=feats+' / 3';
    $('map-best').textContent=best ? 'Best '+pretty(best)+' pts' : 'No score yet';
    if(number(records[key]))$('map-best').textContent+=' · Best harvest '+pretty(records[key]);
    all('.route-pin').forEach((pin,i)=>pin.setAttribute('aria-pressed',String(i===selected)));
    const badge=$('map-feat-icon');badge.dataset.icon=info.icon;drawIcon(badge);
  }
  function map(){
    selected=stage;
    const pins=routes.map((name,i)=>'<button class="route-pin pin-'+i+'" data-act="route" data-index="'+i+'" aria-label="'+name+'" aria-pressed="'+(i===stage)+'">'+icon(missions[i].icon)+'<span>'+name+'</span></button>').join('');
    const record=number(bestCircuits[mode]);
    modal('map','Flight map','<div class="atlas-map">'+pins+'</div><div class="route-detail"><h3 id="map-route-title"></h3><b id="map-time"></b><p id="map-mission"></p><div class="route-stats"><span>'+icon('apple')+'<b id="map-basket"></b></span><span><canvas id="map-feat-icon" data-icon="lantern"></canvas><b id="map-found"></b></span><small id="map-best"></small></div></div><div class="map-actions">'+btn('flyroute','Fly this route','gold','play')+btn('circuit','Orchard circuit','ghost','map')+'</div><p class="circuit-note">All three flights · 4 min 21 sec · Two checkpoints each.'+(record?' Best '+pretty(record)+' points.':'')+'</p>','wide atlas-dialog');
    routeDetails();
  }
  function showHelp(){
    const lines=[['wind','Drag anywhere to steer, or use the arrow keys or WASD. Fly into apples. A golden apple counts as three.'],['eye','Tap Moonburst or press E. Your third eye pulls nearby apples toward you and shields you while it glows.'],['sword','Follow the apple trail past bobbing pods, brambles and moths. Tap Swing or press Space to clear them and open cocoons.'],['lantern','The two glowing flowers mark checkpoints. Fly into one to heal a heart. In Adventure you can retry the last leg you reached.'],['star','Each route has three optional challenges. Collect apples quickly for a combo and a higher score.'],['home','Reach home with a full basket to bank your apples. Spend them decorating your treehouse.']];
    modal('help','How to play','<div class="how-list">'+lines.map(([i,l])=>'<div class="how-row">'+icon(i)+'<span>'+l+'</span></div>').join('')+'</div><div class="dialog-actions">'+btn('dismiss','Got it')+'</div>');
  }
  function startRoute(i){
    hideSheet();stage=i;persist();setScreen('flight');HollowAudio.unlock();HollowAudio.setScene('flight',i);
    $('route-label').textContent=routes[i];$('health').hidden=mode==='easy';
    $('feat-icon').dataset.icon=missions[i].icon;drawIcon($('feat-icon'));
    $('feat-count').parentElement.setAttribute('aria-label',missions[i].name);
    $('run-tag').textContent=circuit?'Circuit · '+(i+1)+'/3':'';$('run-tag').hidden=!circuit;
    $('steer').textContent=matchMedia('(pointer:coarse)').matches?'Drag to fly':'Drag or use the arrow keys to fly';
    $('steer').classList.remove('faded');clearTimeout(steerTimer);steerTimer=setTimeout(()=>$('steer').classList.add('faded'),6500);
    HollowGame.start(i,mode,flicker);
  }
  function paused(){
    if(screen!=='flight'||sheet)return;
    HollowGame.pause();HollowAudio.setScene('pause',stage);
    modal('pause','Flight paused','<p>'+routes[stage]+'</p><div class="dialog-actions">'+btn('resume','Keep flying','gold','play')+btn('house','Treehouse','ghost','home')+'</div><div class="dialog-actions">'+btn('volume',sound?'Sound on':'Sound off','simple',sound?'sound':'mute')+'</div>','',false);
  }
  function resume(){hideSheet();HollowAudio.unlock();HollowAudio.setScene('flight',stage);HollowGame.resume();}
  function goHome(){
    hideSheet();clearTimeout(steerTimer);HollowGame.stop();HollowHouse.close();window.HollowVillage?.close();circuit=null;
    setScreen('home');HollowAudio.setScene('home',stage);pantryBadge();$('play').focus({preventScroll:true});
  }
  function onHud(s){
    $('leg-title').textContent=(s.leg+1)+'/3 · '+s.sector;
    $('apple-count').textContent=s.apples+' / '+s.goal;
    $('feat-count').textContent=number(s.sigils)+' / 3';
    $('flight-score').textContent=pretty(s.score)+' pts';
    $('flight-combo').hidden=!(s.combo>1);$('flight-combo').textContent='×'+number(s.combo)+' combo';
    const charge=Math.max(0,Math.min(1,s.burstCharge??1));
    const power=$('burst'),ready=charge>=1&&!s.burstActive;
    power.style.setProperty('--charge',Math.round(charge*100)+'%');
    power.classList.toggle('ready',ready);power.classList.toggle('active',!!s.burstActive);
    power.setAttribute('aria-disabled',String(!ready));
    const chargeText=s.burstActive?'Active':ready?'Ready':Math.floor(charge*100)+'%';
    $('burst-state').textContent=chargeText;power.setAttribute('aria-label','Moonburst, '+chargeText);
    if(mode==='adventure'){
      $('health').textContent='♥'.repeat(Math.max(0,s.hearts))+'♡'.repeat(Math.max(0,3-s.hearts));
      $('health').setAttribute('aria-label',s.hearts+' hearts remaining');
    }
    const percent=Math.max(0,Math.min(100,Math.round(s.progress*100)));
    const track=document.querySelector('.track');
    track.dataset.leg=String(s.leg);track.setAttribute('aria-valuenow',percent);track.firstElementChild.style.width=percent+'%';
    $('hint').textContent=s.hint||'';$('hint').hidden=!s.hint;
  }
  function result(r){
    clearTimeout(steerTimer);HollowAudio.setScene('result',stage);
    const key=mode+':'+stage, score=number(r.score), feats=Math.min(3,number(r.sigils));
    const previous=number(bestScores[key]);
    if(r.won){
      records[key]=Math.max(number(records[key]),r.apples);pantry+=number(r.apples);
      bestScores[key]=Math.max(previous,score);featBests[key]=Math.max(number(featBests[key]),feats);
      if(circuit) {
        circuit.score+=score;
        if(stage===2)bestCircuits[mode]=Math.max(number(bestCircuits[mode]),circuit.score);
      }
      persist();pantryBadge();
    }
    const total=circuit&&stage===2&&r.won?circuit.score:score;
    const stat=(value,label)=>'<div><b>'+value+'</b><span>'+label+'</span></div>';
    const title=r.won?(circuit&&stage===2?'Circuit complete!':'Home with the harvest!'):'Caught in the brambles';
    const lead=r.won?'<strong>'+number(r.apples)+' apples</strong> delivered to your treehouse.':'Your dragon can try again. Use Moonburst to shield him when the brambles close in.';
    const rec=r.won&&score>previous&&previous>0?' · New route best!':'';
    const summary='<div class="result-art"></div><p class="result-note">'+routes[stage]+' · '+(mode==='easy'?'Easy':'Adventure')+rec+'</p><p>'+lead+'</p><p class="clear-report">'+number(r.dodged)+' dodged · '+number(r.cleared)+' cleared</p><div class="scoreboard">'+stat(pretty(total),circuit&&stage===2&&r.won?'Circuit points':'Flight points')+stat('×'+number(r.maxCombo),'Best combo')+stat(feats+'/3',missions[stage].name)+'</div>';
    let action;
    if(!r.won){
      action=r.checkpoint?btn('retry-leg','From checkpoint','gold','play')+btn('again','Restart flight','ghost'):btn('again','Try again','gold','play');
    }
    else if(stage<2)action=btn('next',circuit?'Continue circuit':'Next flight','gold','play');
    else action=btn('map-return','Flight map','gold','map');
    modal('result',title,summary+'<div class="dialog-actions">'+action+btn('house','Treehouse','ghost','home')+'</div>','result-dialog',false);
    const art=$('dlg-body').querySelector('.result-art');$('dlg-body').prepend(art);
  }
  function dismiss(){if(sheet==='pause')resume();else if(sheet==='help'||sheet==='map'||sheet==='journal')hideSheet(true);}
  function dialogAction(e){
    const b=e.target.closest('[data-act]');if(!b)return;
    const a=b.dataset.act;
    if(a==='try-sword'||a==='try-burst'){
      journalAction=a==='try-sword'?'sword':'burst';journalActionAt=performance.now();
      HollowAudio.unlock();HollowAudio.play(journalAction==='sword'?'slash':'burst');
    }else if(a==='route'){
      selected=Number(b.dataset.index);routeDetails();HollowAudio.play('choose');
    }else if(a==='flyroute'){circuit=null;startRoute(selected);}
    else if(a==='circuit'){circuit={score:0};startRoute(0);}
    else if(a==='map-return'){goHome();map();}
    else if(a==='house')openHouse();
    else if(a==='next')startRoute(Math.min(2,stage+1));
    else if(a==='retry-leg'){
      hideSheet();setScreen('flight');HollowAudio.unlock();HollowAudio.setScene('flight',stage);
      if(!HollowGame.retry())startRoute(stage);
    }
    else if(a==='again')startRoute(stage);
    else if(a==='dismiss')dismiss();
    else if(a==='resume')resume();
    else if(a==='exit')goHome();
    else if(a==='volume'){toggleSound();b.innerHTML=icon(sound?'sound':'mute')+(sound?'Sound on':'Sound off');paintIcons(b);}
  }
  all('[data-mode]').forEach(b=>b.addEventListener('click',()=>chooseMode(b.dataset.mode)));
  $('village-open').addEventListener('click',openVillage);
  $('meet-dragon').addEventListener('click',journal);
  $('house-open').addEventListener('click',openHouse);
  $('wildwood').addEventListener('click',()=>{
    setScreen('wildwood');HollowAudio.unlock();HollowAudio.setScene('flight',1);
    HollowWildwood.open({mode,exit:goHome,visitVillage:openVillage,sound:n=>HollowAudio.play(n),reward:(medal=0)=>{rescueMedal=Math.max(rescueMedal,medal);pantry+=18;persist();pantryBadge();}});
  });
  $('quest').addEventListener('click',()=>{
    setScreen('quest');HollowAudio.unlock();HollowAudio.setScene('flight',0);
    HollowQuest.open({mode,exit:goHome,sound:n=>HollowAudio.play(n),reward:apples=>{pantry+=apples;persist();pantryBadge();}});
  });
  $('guardian').addEventListener('click',()=>{
    setScreen('guardian');HollowAudio.unlock();HollowAudio.setScene('flight',2);
    HollowGuardian.open({mode,exit:goHome,sound:n=>HollowAudio.play(n),win:()=>{flicker=true;pantry+=12;persist();pantryBadge();}});
  });
  $('play').addEventListener('click',()=>{
    setScreen('race');HollowAudio.unlock();HollowAudio.setScene('flight',2);
    HollowRace.open({mode,sound:n=>HollowAudio.play(n),exit:goHome,
      reward:apples=>{pantry+=apples;persist();pantryBadge();}});
  });$('map').addEventListener('click',map);$('help').addEventListener('click',showHelp);
  $('sound').addEventListener('click',toggleSound);$('pause').addEventListener('click',paused);
  $('swing').addEventListener('pointerdown',e=>{e.preventDefault();HollowGame.slash();});
  $('swing').addEventListener('click',e=>{if(e.detail===0)HollowGame.slash();});
  $('burst').addEventListener('pointerdown',e=>{e.preventDefault();HollowGame.burst();});
  $('burst').addEventListener('click',e=>{if(e.detail===0)HollowGame.burst();});
  $('dialog-wrap').addEventListener('click',e=>{if(e.target===$('dialog-wrap'))dismiss();else dialogAction(e);});
  document.addEventListener('keydown',e=>{
    if(e.key==='Tab'&&sheet){
      const buttons=all('button:not([disabled])',$('dlg-body'));if(!buttons.length)return;
      const first=buttons[0],last=buttons[buttons.length-1];
      if(e.shiftKey&&(document.activeElement===first||document.activeElement===$('dialog-wrap').firstElementChild)){e.preventDefault();last.focus();}
      else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
    }
    if(e.key==='Escape'){if(sheet)dismiss();else if(screen==='flight')paused();else if(screen==='house')goHome();}
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){if(screen==='flight'&&!sheet)paused();HollowAudio.setScene('silent',stage);}
    else HollowAudio.setScene(screen!=='flight'?'home':sheet==='pause'?'pause':sheet==='result'?'result':'flight',stage);
  });
  for(let i=0;i<11;i++){
    const mote=document.createElement('i');
    mote.style.cssText='--x:'+(9+(i*37)%86)+'%;--y:'+(12+(i*31)%69)+'%;--delay:'+(-i*1.37)+'s;--duration:'+(5+(i%4))+'s';
    $('motes').appendChild(mote);
  }
  pantryBadge();persist();paintIcons();syncSound();chooseMode(mode,false);HollowAudio.setScene('home',stage);
  HollowGame.init($('field'),{onHud,onEnd:result,onSound:name=>HollowAudio.play(name)});
  const launchMode=new URLSearchParams(location.search).get('play');
  if(launchMode==='flight-map')map();
  if(launchMode==='lantern-trail')$('quest').click();
  if(launchMode==='race-wisp')$('play').click();
  if (launchMode==='wildwood'||launchMode==='lantern-rescue') $('wildwood').click();
  if (launchMode==='lantern-rescue') document.querySelector('.ww-mission').click();
})();
