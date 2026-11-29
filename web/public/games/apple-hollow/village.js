(() => {
  'use strict';

  const people = {
    bram: {
      name:'Bram', role:'Apple baker', place:'Cider Crumb Bakery', x:.170, gift:'Apple Tart', activity:'Bake an apple tart',
      intro:'Come in out of the cool air! I have one last tart in the oven and only two claws to juggle these trays. Will you watch it for me?',
      welcome:'There’s my baking partner! I saved the tiniest rolling pin for you. Listen to that apple filling bubble.',
      close:'I put two cups on the counter as soon as I saw your wings. The bakery is always warmer when you visit.',
      chats:['The trick to the red swirls? Leave the skin on just one apple. My grandmother showed me that.', 'Pippa brings me lantern honey. I send back a tart, and somehow we both think we got the better deal.', 'This floury handprint on the door is mine. I was no taller than a teacup when I pressed it there.'],
      thanks:'Look at that golden crust! The first tart is yours. I wrapped it in a warm leaf so you can carry it home.',
      again:'You got the crust just right. I’ll leave this batch on the sill for the neighbors.'
    },
    pippa: {
      name:'Pippa', role:'Lantern keeper', place:'Glowleaf Workshop', x:.495, gift:'Lantern Pin', activity:'Light the lanterns',
      intro:'These three lanterns are waking up, but they like to sing in order. Watch my lights, then play their little song back to me.',
      welcome:'I know that wingbeat! The lanterns remember your song. Shall we teach them a new one tonight?',
      close:'I left the workshop window open for you. Come listen. Our lanterns are humming all the way down the lane.',
      chats:['See the one green wick? A sleepy firefly tucked in there last winter. Now it glows green every spring.', 'At dusk I light the bakery lamp first. That tells Bram it’s time for the last batch of tarts.', 'If the wind shakes a lantern loose, turn it upside down. Its little light will lead you back to our door.'],
      thanks:'The whole lane is glowing! Here’s a Lantern Pin, made from a petal of our oldest lamp.',
      again:'That’s the tune. See the windows lighting up, one after another? You did that.'
    },
    wisp: {
      name:'Wisp', role:'Star courier', place:'Starlight Post', x:.821, gift:'Star Compass', activity:'Map the stars',
      intro:'Special delivery from the night sky! Three stars have slipped off my map. Can you join them before the moon comes up?',
      welcome:'Just in time, sky partner. I’ve got a fresh chart, a full mailbag, and three bright dots that need a route.',
      close:'When the clouds are thick, I follow the maps we made together. There’s always a little piece of you on my rounds.',
      chats:['This pocket is for letters. This one is for lost buttons. Stars have a funny way of finding both.', 'Tonight’s smallest parcel is a single seed. It’s going to Pippa, who swears it will grow into a lantern.', 'My first route was from my pillow to the window. Even a star courier has to start somewhere!'],
      thanks:'Every letter has a route home again. Take this Star Compass. Its needle always finds the village.',
      again:'Signed, sealed, and starlit! I’ll carry this chart on my next delivery.'
    }
  };
  const ids = ['bram','pippa','wisp'];
  const patterns = [[0,2,1],[1,0,2],[2,1,0],[1,2,0],[2,0,1],[0,1,2]];
  const starCharts = [
    [[16,68],[48,22],[83,62]], [[18,30],[60,73],[83,27]], [[15,69],[51,44],[80,19]]
  ];
  const lamps = ['Leaf','Moon','Star'];
  const visits = {bram:0,pippa:0,wisp:0};
  const encore = {bram:0,pippa:0,wisp:0};
  const clamp = (n,min,max) => Math.max(min,Math.min(max,n));
  const degrees = n => n*180/Math.PI;
  let v = null;

  function sprite(id) { return 'assets/villager-'+id+'.webp'; }
  function button(action,label,kind='') {
    return '<button type="button" class="hv-btn '+kind+'" data-v-action="'+action+'">'+label+'</button>';
  }
  function makePortrait(id,cls='') {
    return '<img class="'+cls+'" src="'+sprite(id)+'" alt="" draggable="false">';
  }
  function levelOf(id) {
    const n = Number(v.api.getState?.()?.friends?.[id]);
    return Number.isFinite(n) ? Math.max(0,Math.floor(n)) : 0;
  }
  function friendship(level) {
    if(!level) return 'New neighbor';
    if(level===1) return 'Friend · Level 1';
    if(level===2) return 'Good friends · Level 2';
    return 'Close friends · Level '+level;
  }
  function refreshFriends() {
    for(const id of ids) {
      const button=v.host.querySelector('.hv-neighbor[data-villager="'+id+'"]');
      const level=levelOf(id);
      button.querySelector('small').textContent=level?'Friendship '+level:people[id].role;
      button.setAttribute('aria-label','Visit '+people[id].name+', '+people[id].role+', '+friendship(level));
    }
  }
  function say(name) { v?.api.sound?.(name); }

  function buildScene() {
    const figures=ids.map(id=>{
      const p=people[id];
      return '<button type="button" class="hv-resident hv-'+id+'" style="--x:'+p.x*100+'%" data-villager="'+id+'" aria-label="Talk to '+p.name+'">'+
        '<span class="hv-resident-name">'+p.name+'</span>'+makePortrait(id,'hv-resident-art')+'</button>';
    }).join('');
    const neighbors=ids.map(id=>{
      const p=people[id];
      return '<button type="button" data-villager="'+id+'" class="hv-neighbor hv-'+id+'"><span class="hv-medallion">'+makePortrait(id)+'</span><span><b>'+p.name+'</b><small>'+p.role+'</small></span></button>';
    }).join('');
    return '<header class="hv-header"><div class="hv-title"><span class="hv-title-mark" aria-hidden="true">✧</span><h2>Hollow Village</h2></div>'+
      button('leave','Leave village','hv-leave')+'</header>'+
      '<div class="hv-scroll" role="region" tabindex="0" aria-label="Village path. Use the left and right arrow keys to stroll, or select a neighbor below.">'+
        '<div class="hv-world"><img class="hv-backdrop" src="assets/village.webp" alt="" draggable="false">'+
        '<div class="hv-air" aria-hidden="true"></div>'+figures+
        '<canvas class="hv-player" width="240" height="210" aria-label="Your dragon"></canvas><span class="hv-walk-mark" hidden></span></div></div>'+
      '<footer class="hv-footer"><p class="hv-wayfinding">Tap the path to walk, or choose a neighbor to visit.</p>'+
        '<nav aria-label="Village neighbors">'+neighbors+'</nav></footer>'+
      '<div class="hv-layer" hidden><section class="hv-talk" role="dialog" aria-modal="true" aria-labelledby="hv-talk-title" tabindex="-1"></section></div>';
  }

  function listen(target,event,handler,options) {
    target.addEventListener(event,handler,options);
    v.unlisten.push(()=>target.removeEventListener(event,handler,options));
  }
  function clearTimers() {
    if(!v) return;
    v.timers.forEach(clearTimeout);v.timers.clear();
  }
  function later(delay,fn) {
    const session=v;
    const token=setTimeout(()=>{
      session.timers.delete(token);
      if(v===session) fn();
    },delay);
    v.timers.add(token);
  }
  function updateBoundaries() {
    if(!v) return;
    const h=v.host.clientHeight||window.innerHeight, w=v.viewport.clientWidth||v.host.clientWidth||window.innerWidth;
    // Keep the buildings in the same order and on screen-sized paths on narrow devices.
    const worldWidth=Math.max(w,Math.round(h*2.50),Math.min(760,w*2));
    v.world.style.width=worldWidth+'px';v.worldWidth=worldWidth;v.viewWidth=w;
    v.player.style.width=clamp(h*.18,82,153)+'px';
    v.player.style.height=clamp(h*.1575,72,134)+'px';
    placePlayer();if(v.follow) followCamera(1);
  }
  function placePlayer() {
    v.player.style.left=(v.position*100)+'%';
    v.player.style.setProperty('--bob',v.reduced?'0px':(-Math.max(0,Math.sin(v.clock*(v.walking?11:2.5)))*(v.walking?5:1.5))+'px');
  }
  function followCamera(weight) {
    const point=v.active ? v.position*.40+people[v.active].x*.60 : v.position;
    const desired=clamp(point*v.worldWidth-v.viewWidth*.5,0,v.worldWidth-v.viewWidth);
    v.viewport.scrollLeft+=(desired-v.viewport.scrollLeft)*weight;
  }
  function moveTo(x,mark=false) {
    v.from=v.position;v.goal=clamp(x,.025,.968);v.age=0;
    const distance=Math.abs(v.goal-v.from);
    v.duration=v.reduced ? .001 : clamp(distance*v.worldWidth/640,.24,1.25);
    v.walking=distance>.002;v.follow=true;
    if(distance>.002) v.facing=v.goal>v.from?1:-1;
    if(mark) {
      v.mark.hidden=false;v.mark.style.left=(v.goal*100)+'%';v.markUntil=v.clock+1.35;
    } else v.mark.hidden=true;
  }
  function drawPlayer() {
    const c=v.player, g=v.ctx;
    if(!g||typeof window.drawHollowDragon!=='function') return;
    g.clearRect(0,0,c.width,c.height);
    window.drawHollowDragon(g,124,109,151,v.reduced?0:v.clock,v.walking ? .12 : 0,0,v.facing,{land:0,stage:0});
  }

  function run(now) {
    if(!v) return;
    const dt=clamp((now-v.last)/1000,0,.065);v.last=now;v.clock+=dt;
    const arrow=(v.keys.has('ArrowRight')||v.keys.has('d')?1:0)-(v.keys.has('ArrowLeft')||v.keys.has('a')?1:0);
    if(arrow&&!v.active) {
      v.position=clamp(v.position+arrow*dt*315/v.worldWidth,.025,.968);v.goal=v.position;
      v.walking=true;v.facing=arrow;v.follow=true;
    } else if(v.walking) {
      v.age+=dt;
      const t=clamp(v.age/v.duration,0,1);
      v.position=v.from+(v.goal-v.from)*(t*t*(3-2*t));
      if(t>=1) {v.walking=false;if(v.active)v.facing=people[v.active].x>=v.position?1:-1;}
    }
    if(v.follow) followCamera(v.reduced?1:1-Math.exp(-dt*8));
    if(!v.mark.hidden&&v.clock>=v.markUntil)v.mark.hidden=true;
    if(v.clock-v.lastPaint>=1/30) {v.lastPaint=v.clock;placePlayer();drawPlayer();}
    if(v.game?.id==='bram'&&v.game.phase==='baking') updateOven(dt);
    v.frame=requestAnimationFrame(run);
  }

  function panel(html) {
    v.talk.innerHTML=html;v.layer.hidden=false;v.viewport.setAttribute('aria-hidden','true');
    v.footer.inert=true;v.viewport.inert=true;v.header.inert=true;
    v.talk.scrollTop=0;v.talk.focus({preventScroll:true});
  }
  function head(p,title,activity=false) {
    return '<div class="hv-talk-head"><span class="hv-room">'+p.place+'</span>'+
      '<button class="hv-close" type="button" data-v-action="back" aria-label="'+(activity?'Back to conversation':'Back to village')+'">×</button></div>'+
      '<h2 id="hv-talk-title">'+title+'</h2>';
  }
  function closePanel() {
    if(!v?.active)return;
    clearTimers();const id=v.active;v.active=null;v.game=null;v.layer.hidden=true;v.talk.innerHTML='';
    v.viewport.removeAttribute('aria-hidden');v.viewport.inert=false;v.footer.inert=false;v.header.inert=false;
    v.footer.querySelector('[data-villager="'+id+'"]')?.focus({preventScroll:true});
  }
  function greet(id) {
    clearTimers();v.active=id;v.game=null;v.keys.clear();v.line=-1;
    visits[id]++;v.follow=true;moveTo(people[id].x-.08);v.talk.dataset.person=id;
    renderTalk();say('apple');
  }
  function renderTalk() {
    clearTimers();v.game=null;
    const id=v.active,p=people[id],level=levelOf(id);
    const kept=v.api.getState?.()?.keepsakes;
    const memento=Array.isArray(kept)&&kept.includes(id)?' · '+p.gift:'';
    let line=level>=3?p.close:level?p.welcome:p.intro;
    if(!level&&visits[id]>1)line='Back again? '+p.intro;
    if(v.line>=0)line=p.chats[v.line%p.chats.length];
    panel(head(p,p.name)+'<div class="hv-chat-grid"><div class="hv-face">'+makePortrait(id)+'</div><div>'+
      '<p class="hv-profession">'+p.role+'</p><p class="hv-friend-level">'+friendship(level)+memento+'</p>'+
      '<p class="hv-dialogue" aria-live="polite">'+line+'</p></div></div><div class="hv-actions">'+
      button('play',p.activity,'hv-primary')+button('chat','Chat')+button('neighbors','Back to village','hv-quiet')+'</div>');
  }

  function gameShell(title,details,game,extra) {
    const p=people[v.active];
    panel(head(p,title,true)+'<p class="hv-instructions">'+details+'</p>'+game+
      '<p class="hv-status" role="status" aria-live="polite"></p><div class="hv-actions">'+(extra||'')+
      button('neighbors','Back to village','hv-quiet')+'</div>');
  }
  function status(text) {
    const target=v?.talk.querySelector('.hv-status');
    if(target)target.textContent=text;
  }
  function complete() {
    const g=v.game;
    if(!g||g.phase==='won')return;
    clearTimers();g.phase='won';
    const p=people[g.id],old=levelOf(g.id),result=v.api.befriend?.(g.id)||{};
    const level=Number.isFinite(result.level)?result.level:Math.max(levelOf(g.id),old+1);
    const first=typeof result.first==='boolean'?result.first:old===0;
    if(old>=3)encore[g.id]++;
    refreshFriends();say('home');
    const gift=typeof result.keepsake==='string'&&result.keepsake!==g.id?result.keepsake:p.gift;
    panel(head(p,first?'A gift from '+p.name:'A closer friendship',true)+
      '<div class="hv-reward"><div class="hv-gift hv-gift-'+g.id+'" aria-hidden="true">'+
      ({pippa:'✺',bram:'❧',wisp:'✧'})[g.id]+'</div><div><p class="hv-friend-level">'+friendship(level)+'</p>'+
      '<strong>'+ (first?gift+' earned':p.name+' remembers your visit')+'</strong></div></div>'+
      '<p class="hv-dialogue">'+(first?p.thanks:p.again)+'</p><div class="hv-actions">'+
      button('again','Play again','hv-primary')+button('chat','Chat')+button('neighbors','Back to village','hv-quiet')+'</div>');
  }
  function startGame() {
    clearTimers();const id=v.active,level=levelOf(id);v.game={id,phase:'starting',variation:level+(level>=3?encore[id]:0)};
    if(id==='pippa') lanternGame();
    else if(id==='bram') bakeryGame();
    else starGame();
  }

  function lanternGame() {
    const g=v.game;g.sequence=patterns[g.variation%patterns.length];g.next=0;
    const pads=lamps.map((label,i)=>'<button type="button" class="hv-lantern hv-lamp-'+i+'" data-pad="'+i+
      '" aria-label="'+label+' lantern, '+(i+1)+'"><span class="hv-lamp-shape" aria-hidden="true"><i></i></span><b>'+label+
      '</b><small>'+(i+1)+'</small></button>').join('');
    gameShell('Lantern song','Watch three lanterns light up, then tap them in the same order. You can also use keys 1, 2 and 3.',
      '<div class="hv-lamps">'+pads+'</div>',button('repeat','Show the pattern'));
    playPattern();
  }
  function playPattern() {
    const g=v.game;if(g?.id!=='pippa'||g.phase==='won')return;
    clearTimers();g.phase='watch';g.next=0;
    const pads=[...v.talk.querySelectorAll('[data-pad]')];
    pads.forEach(p=>{p.disabled=true;p.classList.remove('lit');});
    status('Watch Pippa’s lanterns.');
    g.sequence.forEach((index,i)=>{
      later(300+i*720,()=>{
        pads[index].classList.add('lit');status('Light '+(i+1)+' of 3 · '+lamps[index]);say('gate');
      });
      later(800+i*720,()=>pads[index].classList.remove('lit'));
    });
    later(2420,()=>{
      g.phase='input';pads.forEach(p=>{p.disabled=false;p.classList.remove('lit');});
      status('Your turn. Light the first lantern.');
    });
  }
  function choosePad(index) {
    const g=v.game;if(g?.id!=='pippa'||g.phase!=='input')return;
    const pad=v.talk.querySelector('[data-pad="'+index+'"]');
    pad.classList.add('lit');later(210,()=>pad.classList.remove('lit'));say('gate');
    if(g.sequence[g.next]!==index) {
      g.phase='retry';v.talk.querySelectorAll('[data-pad]').forEach(p=>p.disabled=true);
      status('That was a different tune. Choose “Show the pattern” to hear Pippa’s song again.');
      v.talk.querySelector('[data-v-action="repeat"]').focus({preventScroll:true});return;
    }
    g.next++;
    if(g.next===3)complete();else status(g.next+' of 3 lit. Choose the next lantern.');
  }

  function bakeryGame() {
    const g=v.game;g.phase='baking';g.elapsed=0;g.heat=0;
    gameShell('Bram’s tart oven','Pull out the tart when the moving needle reaches the golden band. Tap the button or press Space.',
      '<div class="hv-oven" aria-hidden="true"><div class="hv-arch"><div class="hv-embers"></div><div class="hv-tart"><i></i><i></i><i></i></div></div></div>'+
      '<div class="hv-meter"><i class="hv-sweet"></i><span class="hv-needle"></span></div>'+
      '<div class="hv-meter-key"><span>Warming</span><strong>Golden</strong><span>Too hot</span></div>',
      button('bake','Take tart out','hv-primary'));
    g.needle=v.talk.querySelector('.hv-needle');g.bake=v.talk.querySelector('[data-v-action="bake"]');
    updateOven(0);
  }
  function updateOven(dt) {
    const g=v.game;g.elapsed+=dt;
    const period=v.reduced?5.2:3.4;
    g.heat=.5-.5*Math.cos(g.elapsed*Math.PI*2/period);
    g.needle.style.left=(g.heat*100)+'%';
    const ready=g.heat>=.42&&g.heat<=.68;
    if(g.ready!==ready) {
      g.ready=ready;g.bake.dataset.ready=String(ready);
      status(ready?'Golden now!':g.elapsed<.01?'The tart is warming in the oven.':'Watch for the golden band.');
    }
  }
  function takeTart() {
    const g=v.game;if(g?.id!=='bram'||g.phase!=='baking')return;
    if(g.ready) {complete();return;}
    g.phase='retry';g.bake.dataset.vAction='again';g.bake.textContent='Try another tart';
    status(g.heat<.42?'A little pale! Give the next tart longer in the oven.':'Extra crispy! Pull the next tart out a little sooner.');
    say('cut');
  }

  function starGame() {
    const g=v.game;g.next=0;g.phase='trace';g.drag=null;
    const points=starCharts[g.variation%starCharts.length];
    const dots=points.map(([x,y],i)=>'<button type="button" data-star="'+i+'" class="hv-star" style="left:'+x+'%;top:'+y+'%" aria-label="Star '+(i+1)+'"><i aria-hidden="true">✧</i><b>'+(i+1)+'</b></button>').join('');
    // Percentage geometry in a fixed aspect-ratio field keeps the connectors on the stars.
    const links=points.slice(1).map(([x,y],i)=>{
      const [x0,y0]=points[i],dx=x-x0,dy=(y-y0)*.48;
      return '<i class="hv-starlane" data-link="'+i+'" style="left:'+x0+'%;top:'+y0+'%;width:'+Math.hypot(dx,dy)+'%;transform:rotate('+degrees(Math.atan2(dy,dx))+'deg)"></i>';
    }).join('');
    gameShell('Wisp’s star chart','Trace or tap the numbered stars in order. On a keyboard, press 1, then 2, then 3.',
      '<div class="hv-sky">'+links+dots+'</div>');
    status('Begin at star 1.');
  }
  function chooseStar(index) {
    const g=v.game;if(g?.id!=='wisp'||g.phase!=='trace'||index<g.next)return;
    if(index!==g.next) {status('Follow the chart to star '+(g.next+1)+' next.');return;}
    v.talk.querySelector('[data-star="'+index+'"]').classList.add('lit');
    if(index>0)v.talk.querySelector('[data-link="'+(index-1)+'"]').classList.add('lit');
    say('gate');g.next++;
    if(g.next===3) {
      g.phase='finishing';status('Constellation complete!');
      later(v.reduced?80:430,complete);
    } else status('Now trace to star '+(g.next+1)+'.');
  }

  function action(name) {
    switch(name) {
      case 'leave': {const callback=v.api.onClose;close();callback?.();break;}
      case 'neighbors': closePanel();break;
      case 'back': if(v.game)renderTalk();else closePanel();break;
      case 'chat':
        v.line=(v.line+1)%people[v.active].chats.length;renderTalk();break;
      case 'play':case 'again':startGame();break;
      case 'repeat':playPattern();break;
      case 'bake':takeTart();break;
    }
  }
  function click(e) {
    const target=e.target.closest('button');
    if(!target||target.disabled)return;
    if(target.dataset.villager)greet(target.dataset.villager);
    else if(target.dataset.vAction)action(target.dataset.vAction);
    else if(target.dataset.pad!==undefined)choosePad(Number(target.dataset.pad));
    else if(target.dataset.star!==undefined)chooseStar(Number(target.dataset.star));
  }
  function key(e,down) {
    if(!v||e.altKey||e.metaKey||e.ctrlKey)return;
    const k=e.key.length===1?e.key.toLowerCase():e.key;
    if(!down) {
      const had=v.keys.delete(k);
      if(had&&!v.keys.size&&!v.active) {v.walking=false;v.goal=v.position;}
      return;
    }
    if(k==='Escape'){e.preventDefault();if(v.active)action('back');else action('leave');return;}
    if(v.active) {
      if(k==='Tab') {
        const items=[...v.talk.querySelectorAll('button:not(:disabled)')];
        if(!items.length)return;
        if(e.shiftKey&&(document.activeElement===items[0]||document.activeElement===v.talk)) {
          e.preventDefault();items.at(-1).focus();
        } else if(!e.shiftKey&&document.activeElement===items.at(-1)) {
          e.preventDefault();items[0].focus();
        }
      }
      if(e.repeat)return;
      if(v.game?.id==='bram'&&v.game.phase==='baking'&&k===' '&&
        (!e.target.closest?.('button')||e.target.dataset.vAction==='bake')) {
        e.preventDefault();takeTart();return;
      }
      if(['1','2','3'].includes(k)) {
        e.preventDefault();if(v.game?.id==='wisp')chooseStar(+k-1);else choosePad(+k-1);
      }
      return;
    }
    if(['ArrowLeft','ArrowRight','a','d'].includes(k)) {
      e.preventDefault();v.keys.add(k);
    } else if(k==='Enter'&&e.target===v.viewport) {
      e.preventDefault();
      const nearest=ids.reduce((a,b)=>Math.abs(people[a].x-v.position)<Math.abs(people[b].x-v.position)?a:b);
      greet(nearest);
    }
  }

  function bind() {
    const s=v;
    listen(s.host,'click',click);
    listen(window,'keydown',e=>key(e,true));listen(window,'keyup',e=>key(e,false));
    listen(window,'blur',()=>{if(s.keys.size){s.keys.clear();s.walking=false;s.goal=s.position;}});
    listen(window,'resize',updateBoundaries);
    listen(s.layer,'click',e=>{if(e.target===s.layer)closePanel();});
    listen(s.viewport,'wheel',()=>{s.follow=false;},{passive:true});
    listen(s.viewport,'pointerdown',e=>{
      if(e.button!==0||e.target.closest('button'))return;
      s.press={id:e.pointerId,x:e.clientX,y:e.clientY,scroll:s.viewport.scrollLeft,moved:false};
    });
    listen(s.viewport,'pointermove',e=>{
      const p=s.press;if(!p||p.id!==e.pointerId)return;
      if(Math.hypot(e.clientX-p.x,e.clientY-p.y)>8){p.moved=true;s.follow=false;}
      if(p.moved&&e.pointerType==='mouse')s.viewport.scrollLeft=p.scroll+p.x-e.clientX;
    });
    listen(s.viewport,'pointerup',e=>{
      const p=s.press;s.press=null;
      if(!p||p.id!==e.pointerId||p.moved||e.target.closest('button'))return;
      const rect=s.viewport.getBoundingClientRect();
      moveTo((s.viewport.scrollLeft+e.clientX-rect.left)/s.worldWidth,true);
    });
    listen(s.viewport,'pointercancel',()=>{s.press=null;});
    listen(s.talk,'pointerdown',e=>{
      const sky=e.target.closest('.hv-sky');
      if(!sky||s.game?.phase!=='trace')return;
      const g=s.game;g.drag=e.pointerId;
      try {sky.setPointerCapture(e.pointerId);} catch {}
      const star=e.target.closest('[data-star]');if(star)chooseStar(+star.dataset.star);
    });
    listen(s.talk,'pointermove',e=>{
      if(s.game?.phase!=='trace'||s.game.drag!==e.pointerId)return;
      const star=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-star]');
      if(star&&s.talk.contains(star))chooseStar(+star.dataset.star);
    });
    const drop=e=>{if(s.game?.drag===e.pointerId)s.game.drag=null;};
    listen(s.talk,'pointerup',drop);listen(s.talk,'pointercancel',drop);
    if(typeof ResizeObserver==='function') {s.observer=new ResizeObserver(updateBoundaries);s.observer.observe(s.host);}
  }

  function open(container,api={}) {
    if(!container) throw new TypeError('A village container is required.');
    close();
    container.classList.add('hv-root');container.innerHTML=buildScene();
    const get=selector=>container.querySelector(selector);
    v={host:container,api,viewport:get('.hv-scroll'),world:get('.hv-world'),player:get('.hv-player'),
      header:get('.hv-header'),footer:get('.hv-footer'),mark:get('.hv-walk-mark'),layer:get('.hv-layer'),talk:get('.hv-talk'),
      timers:new Set(),unlisten:[],keys:new Set(),clock:0,lastPaint:-1,active:null,game:null,
      position:.438,from:.438,goal:.438,age:0,duration:1,walking:false,facing:1,follow:true,
      reduced:window.matchMedia?.('(prefers-reduced-motion:reduce)').matches||false,last:performance.now()};
    v.ctx=v.player.getContext('2d');bind();refreshFriends();updateBoundaries();drawPlayer();
    const bg=get('.hv-backdrop'),session=v;
    const show=()=>{if(session===v)bg.classList.add('ready');};
    if(bg.complete&&bg.naturalWidth)show();else listen(bg,'load',show,{once:true});
    v.frame=requestAnimationFrame(run);v.viewport.focus({preventScroll:true});
  }
  function close() {
    if(!v)return;
    clearTimers();cancelAnimationFrame(v.frame);v.observer?.disconnect();v.unlisten.forEach(off=>off());
    v.host.innerHTML='';v.host.classList.remove('hv-root');v=null;
  }
  window.HollowVillage={open,close};
})();
