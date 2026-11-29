(() => {
  'use strict';
  const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
  function open({mode,exit,sound,win}){
    const root=document.createElement('section');
    root.className='race guardian';
    root.innerHTML='<canvas class="race-sky" aria-label="Drag left or right to fly. Space swings your sword and E uses Moonburst."></canvas><header><div><b>Briarwing</b><small class="boss-meter"></small></div><button class="hold" aria-label="Pause encounter">Ⅱ</button></header><p class="boss-tip" role="status"></p><footer><button class="moon">Moonburst</button><button class="blade">⚔ Swing</button></footer><div class="race-sheet" hidden></div>';
    document.querySelector('#app').append(root);
    const el=s=>root.querySelector(s),canvas=el('canvas'),g=canvas.getContext('2d'),panel=el('.race-sheet');
    const owl=new Image();owl.src='assets/briarwing.webp';
    let x=.5,target=.5,hp,seals,charge,stage,clock,timer,attack,aim,shot,slash,guard,beam,hit,raf,prev,paused,done,lastHint='',turn,record=0;
    const keys=new Set(), easy=mode==='easy';
    function hint(s){if(lastHint!==s){lastHint=s;el('.boss-tip').textContent=s;}}
    function meter(){
      el('.boss-meter').textContent=seals+' seals left · '+(easy?'Peaceful':('♥'.repeat(hp)||'No hearts'));
      el('.moon').disabled=!charge;el('.moon').textContent=charge?'Moonburst ✦':'Moonburst ◇';
    }
    function prepare(){
      const mask=turn++%4;attack=(mask===1||mask===3)?'sweep':'seed';
      aim=attack==='seed'?x:clamp(x+(Math.random()-.5)*.14,.12,.88);
      stage='warn';timer=0;shot=null;
      hint(attack==='seed'?'Golden seed! Swing as it reaches your dragon.':'Red thorns! Fly out of the marked strip.');
    }
    function start(){keys.clear();x=target=.5;hp=3;seals=3;turn=charge=clock=slash=guard=beam=hit=record=0;paused=done=false;prev=0;panel.hidden=true;prepare();meter();raf=requestAnimationFrame(frame);}
    function show(title,msg,buttons){panel.hidden=false;panel.innerHTML='<div><h2>'+title+'</h2><p>'+msg+'</p>'+buttons.map(([id,label])=>'<button data-action="'+id+'">'+label+'</button>').join('')+'</div>';panel.querySelector('button').focus();}
    function finish(won){done=true;keys.clear();if(won){win();sound('home');}show(won?'Flicker is free!':'The thorns closed in',won?'You broke all three seals. Flicker now flies beside you on orchard flights. You brought 12 apples home.':'Watch the red strip, then move sideways. Stay close to the gold seed to send it back.',[['retry','Play again'],['exit','Treehouse menu']]);}
    function swing(){if(paused||done||guard>0)return;slash=.46;guard=.58;sound('slash');}
    function moon(){if(!charge||paused||done)return;charge=0;beam=.64;seals--;sound('burst');stage=seals?'break':'rescue';timer=0;shot=null;hint(seals?'Seal broken! Briarwing is changing his attack.':'Flicker is coming home!');meter();}
    function hurt(){hit=.4;if(!easy){hp--;sound('hit');meter();if(!hp)finish(false);}}
    function pause(){if(paused||done)return;paused=true;keys.clear();cancelAnimationFrame(raf);window.HollowAudio.setScene('pause',2);show('Encounter paused','Briarwing will wait.',[['resume','Keep playing'],['exit','Treehouse menu']]);}
    function resume(){paused=false;prev=0;panel.hidden=true;window.HollowAudio.setScene('flight',2);raf=requestAnimationFrame(frame);}
    function key(e,down){if(e.key==='Escape'&&down&&!done){paused?resume():pause();return;}if(paused||done)return;const k=e.key.toLowerCase();if(!['arrowleft','arrowright','a','d',' ','e'].includes(k))return;e.preventDefault();if(!down){keys.delete(k);return;}keys.add(k);if(!e.repeat){if(k===' ')swing();if(k==='e')moon();}}
    const kd=e=>key(e,true),ku=e=>key(e,false),vis=()=>{if(document.hidden)pause();};
    window.addEventListener('keydown',kd);window.addEventListener('keyup',ku);document.addEventListener('visibilitychange',vis);
    function close(){cancelAnimationFrame(raf);window.removeEventListener('keydown',kd);window.removeEventListener('keyup',ku);document.removeEventListener('visibilitychange',vis);root.remove();exit();}
    el('.hold').onclick=pause;el('.blade').onclick=swing;el('.moon').onclick=moon;
    function steer(e){const box=canvas.getBoundingClientRect();target=clamp((e.clientX-box.left)/box.width,.08,.92);}
    canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);steer(e);};canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))steer(e);};
    panel.onclick=e=>{const a=e.target.closest('button')?.dataset.action;if(a==='exit')close();if(a==='resume')resume();if(a==='retry'){window.HollowAudio.setScene('flight',2);start();}};
    function advance(dt){
      clock+=dt;timer+=dt;slash=Math.max(0,slash-dt);guard=Math.max(0,guard-dt);beam=Math.max(0,beam-dt);hit=Math.max(0,hit-dt);
      target=clamp(target+dt*.85*((keys.has('arrowright')||keys.has('d')?1:0)-(keys.has('arrowleft')||keys.has('a')?1:0)),.08,.92);
      x+=(target-x)*(1-Math.exp(-14*dt));
      if(stage==='rescue'){if(timer>1.6)finish(true);return;}
      if(stage==='warn'&&timer>(attack==='seed'?1.05:1.12)-(3-seals)*.09){
        timer=0;stage=attack==='seed'?'fall':'sweep';
        if(stage==='fall')shot={x:.5,y:.35,ref:false};else if(Math.abs(x-aim)<.14)hurt();
      }else if(stage==='fall'){
        const k=Math.min(1,timer/(1.33-(3-seals)*.14));shot.x=.5+(aim-.5)*k;shot.y=.35+.46*k;
        if(k>.60&&Math.abs(x-shot.x)<.15&&slash>0){stage='reflect';timer=0;shot={x:shot.x,y:shot.y,ref:true};sound('cut');hint('Reflected! Your third eye is charging.');}
        else if(k>=1){if(Math.abs(x-aim)<.1)hurt();stage='rest';shot=null;timer=0;hint('Catch the next gold seed with your sword.');}
      }else if(stage==='reflect'&&timer>.43){charge=1;stage='open';shot=null;timer=0;meter();sound('gate');hint('The heart is open! Tap Moonburst to break a seal.');}
      else if(stage==='open'&&timer>(easy?12:4.2)){charge=0;meter();prepare();}
      else if((stage==='rest'||stage==='sweep'||stage==='break')&&timer>(stage==='break'?1.1:.55))prepare();
    }
    function frame(ms){
      if(done||paused)return;const dt=prev?Math.min(.05,(ms-prev)/1000):0;prev=ms;advance(dt);if(done)return;
      const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(window.devicePixelRatio||1,2);
      if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);}
      g.setTransform(d,0,0,d,0,0);window.drawHollowWorld(g,w,h,clock*22,clock,2);
      const size=Math.min(w*.72,h*.44),cy=h*.36+Math.sin(clock*2)*5,px=x*w,py=h*.81,hero=Math.min(w*.21,h*.18);
      g.save();g.translate(w*.5,cy);g.rotate(.035*Math.sin(clock*2));if(owl.complete&&owl.naturalWidth)g.drawImage(owl,-size/2,-size/2,size,size);g.restore();
      if(attack==='sweep'&&(stage==='warn'||stage==='sweep')){
        g.fillStyle=stage==='sweep'?'#fb6956b0':'rgba(255,101,76,'+(.16+.13*Math.sin(clock*12))+')';g.fillRect((aim-.14)*w,h*.52,.28*w,h*.37);
        g.strokeStyle='#ff9d83';g.setLineDash([9,8]);g.strokeRect((aim-.14)*w,h*.52,.28*w,h*.37);g.setLineDash([]);
        if(stage==='sweep'){g.fillStyle='#6d323e';for(let j=0;j<5;j++){let tx=(aim-.13+j*.055)*w;g.beginPath();g.moveTo(tx,h*.89);g.lineTo(tx+w*.034,h*.51);g.lineTo(tx+w*.049,h*.89);g.fill();}}
      }
      function orb(xx,yy,r,col){g.save();g.shadowColor=col;g.shadowBlur=18;g.fillStyle=col;g.beginPath();g.arc(xx,yy,r,0,7);g.fill();g.restore();}
      if(stage==='warn'&&attack==='seed')orb(w*.5,cy,6+Math.sin(clock*7)*2,'#ffdf73');
      if(shot){const k=shot.ref?Math.min(1,timer/.43):0;orb(w*(shot.x+(.5-shot.x)*k),h*(shot.y+(.35-shot.y)*k),Math.min(17,w*.03),shot.ref?'#bdffe7':'#ffd76c');}
      if(beam>0){g.strokeStyle='#b8ffe4';g.lineWidth=2+beam*12;g.beginPath();g.moveTo(px,py);g.lineTo(w*.5,cy);g.stroke();}
      if(stage==='open'||stage==='rescue'){const k=stage==='rescue'?Math.min(1,timer/1.35):0;orb(w*.5+(px-w*.5)*k+Math.sin(clock*6)*5,cy+(py-cy)*k,6,'#fff57c');}
      window.drawHollowDragon(g,px,py,hero,clock,0,slash?1-slash/.46:0,1,{burst:charge||beam});
      if(slash){g.strokeStyle='#ffe193';g.lineWidth=5;g.beginPath();g.arc(px,py,hero*.67,-2.9,-.2);g.stroke();}
      if(hit){g.fillStyle='rgba(220,80,55,'+hit*.5+')';g.fillRect(0,0,w,h);}
      raf=requestAnimationFrame(frame);
    }
    start();
  }
  window.HollowGuardian={open};
})();
