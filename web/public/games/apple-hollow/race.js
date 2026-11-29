(() => {
  'use strict';
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const stages=['Orchard dash','Brook slalom','Moonlight sprint'];
  function open({mode,sound,exit,reward}){
    const root=document.createElement('section');root.className='race';root.setAttribute('aria-label','Race Wisp');
    root.innerHTML='<canvas class="race-sky" aria-label="Tap a flight lane to steer"></canvas><header><div><b class="race-name"></b><small class="race-position"></small></div><button class="race-pause" aria-label="Pause race">Ⅱ</button></header><div class="race-meter"><i></i><em></em></div><p class="race-call" role="status"></p><footer><div><button data-lane="-1" aria-label="Fly up">▲</button><button data-lane="1" aria-label="Fly down">▼</button></div><button class="race-cut">⚔ Swing</button></footer><div class="race-sheet" hidden></div>';
    document.querySelector('#app').append(root);
    const el=s=>root.querySelector(s),canvas=el('canvas'),ctx=canvas.getContext('2d'),panel=el('.race-sheet');
    const wisp=new Image();wisp.src='assets/villager-wisp.webp';
    let alive=true,paused=false,over=false,raf,last=0,time=0,lane=1,yLane=1,lead=0,next=1,objects=[],parts=[],cut=0,cool=0,boost=0,flash=0,ringCount=0,counters=0,stage=0,msgUntil=0,seq=0,elapsed=0;
    const total=41, easy=mode==='easy';
    function cue(msg,duration=1.3){el('.race-call').textContent=msg;msgUntil=time+duration;}
    function change(n){if(!paused&&!over)lane=clamp(lane+n,0,2);}
    function swing(){if(!paused&&!over&&cool<=0){cut=.42;cool=.53;sound('slash');}}
    function burst(x,y,color){for(let i=0;i<18;i++)parts.push({x,y,dx:(Math.random()-.5)*.6,dy:(Math.random()-.55)*.6,life:.55,color});}
    function reset(){
      time=elapsed=0;last=0;lane=yLane=1;lead=easy?-.08:-.20;next=1;seq=0;stage=0;objects=[];parts=[];cut=cool=boost=flash=ringCount=counters=0;paused=over=false;panel.hidden=true;
      cue('Tap a lane to catch the glowing wind rings!',3);sound('start');raf=requestAnimationFrame(frame);
    }
    function sheet(title,body,actions){
      panel.hidden=false;panel.innerHTML='<div><h2>'+title+'</h2><p>'+body+'</p>'+actions.map(([a,t])=>'<button data-race="'+a+'">'+t+'</button>').join('')+'</div>';
      panel.querySelector('button').focus();
    }
    function pause(){if(over||paused)return;paused=true;cancelAnimationFrame(raf);window.HollowAudio?.setScene('pause',stage);sheet('Race paused','Your place on the course is saved for this race.',[['resume','Keep racing'],['exit','Return home']]);}
    function finish(){over=true;const won=lead>=0, pay=4+ringCount+counters+(won?6:0);reward(pay);sound('home');window.HollowAudio?.setScene('result',stage);
      sheet(won?'You beat Wisp!':'Wisp crossed first!',ringCount+' wind rings · '+counters+' sword counters<br>'+pay+' apples delivered to your pantry.',[['retry','Race again'],['exit','Return home']]);}
    function close(){alive=false;cancelAnimationFrame(raf);window.removeEventListener('keydown',key);document.removeEventListener('visibilitychange',visibility);root.remove();exit();}
    function key(e){if(over||paused){if(e.key==='Escape'&&paused)resume();return;}if(['ArrowUp','w','ArrowDown','s',' ','Escape'].includes(e.key)){e.preventDefault();if(e.key==='Escape')pause();else if(e.key===' ')swing();else change(['ArrowUp','w'].includes(e.key)?-1:1);}}
    function visibility(){if(document.hidden)pause();}
    function resume(){paused=false;panel.hidden=true;last=0;window.HollowAudio?.setScene('flight',stage);raf=requestAnimationFrame(frame);}
    window.addEventListener('keydown',key);document.addEventListener('visibilitychange',visibility);
    el('.race-pause').onclick=pause;el('.race-cut').onpointerdown=e=>{e.preventDefault();swing();};el('.race-cut').onclick=e=>{if(!e.detail)swing();};
    root.querySelectorAll('[data-lane]').forEach(b=>b.onclick=()=>change(Number(b.dataset.lane)));
    canvas.onpointerdown=e=>{if(over||paused)return;const r=canvas.getBoundingClientRect();lane=clamp(Math.round(((e.clientY-r.top)/r.height-.30)/.21),0,2);};
    panel.onclick=e=>{const a=e.target.closest('button')?.dataset.race;if(a==='exit')close();else if(a==='retry'){window.HollowAudio?.setScene('flight',0);reset();}else if(a==='resume')resume();};
    function frame(ms){
      if(!alive||over||paused)return;
      const dt=last?Math.min(.05,(ms-last)/1000):0;last=ms;elapsed+=dt;time+=dt;
      const newStage=Math.min(2,Math.floor(time/14));
      if(newStage!==stage){stage=newStage;cue(stages[stage]+'!',1.4);sound('gate');}
      yLane+=(lane-yLane)*(1-Math.exp(-12*dt));
      cut=Math.max(0,cut-dt);cool=Math.max(0,cool-dt);boost=Math.max(0,boost-dt);flash=Math.max(0,flash-dt);
      lead=clamp(lead+(boost>0?.08:easy?-.012:-.025)*dt,-.75,.75);
      if(time>=next&&time<total-2){
        const target=seq===0?1:Math.floor(Math.random()*3);
        const thorn=seq%3===2||stage===2&&seq%4===1;
        objects.push({x:1.08,lane:target,type:thorn?'thorn':'ring',hit:false,spin:Math.random()*6});
        if(seq===2)cue('Swing as the bramble reaches you!',2.3);
        next+=stage===2?.98:stage===1?1.22:1.48;seq++;
      }
      const px=.25,py=.30+yLane*.21,speed=.34+stage*.065;
      for(const o of objects){o.x-=dt*speed;if(o.hit||Math.abs(o.lane-yLane)>.4)continue;
        if(o.type==='thorn'&&cut>0&&o.x>px-.06&&o.x<px+.21){o.hit=true;counters++;lead=clamp(lead+.105,-.75,.75);burst(o.x,.30+o.lane*.21,'#ffc95e');sound('cut');cue('Counter! Wisp loses ground');}
        else if(Math.abs(o.x-px)<.062){o.hit=true;if(o.type==='ring'){boost=1.35;ringCount++;sound('gate');burst(px,py,'#9ffce3');cue('Tailwind!',.7);}
          else if(!easy){lead=clamp(lead-.15,-.75,.75);flash=.28;sound('hit');cue('Clipped! Catch a ring to recover');}else{burst(px,py,'#eeb5d9');cue('Bramble bounced!',.7);}}
      }
      objects=objects.filter(o=>o.x>-.18&&!o.hit);
      const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio||1,2);if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);}
      ctx.setTransform(d,0,0,d,0,0);window.drawHollowWorld(ctx,w,h,elapsed*195,time,stage);
      const size=clamp(Math.min(w*.2,h*.17),44,110);
      for(let i=0;i<3;i++){const yy=h*(.30+i*.21);ctx.fillStyle=i===lane?'#dff9cc1e':'#17262518';ctx.fillRect(0,yy-h*.075,w,h*.15);ctx.strokeStyle='#fff7d83a';ctx.setLineDash([7,16]);ctx.lineDashOffset=-time*36;ctx.beginPath();ctx.moveTo(0,yy+h*.072);ctx.lineTo(w,yy+h*.072);ctx.stroke();ctx.setLineDash([]);}
      const wx=w*clamp(.25-lead*.49,.08,.78),wy=h*(.205+.075*Math.sin(time*.8));
      if(wisp.complete&&wisp.naturalWidth){ctx.save();ctx.translate(wx,wy);ctx.rotate(.08*Math.sin(time*4));const sh=size*.93;ctx.drawImage(wisp,-sh*.4,-sh*.5,sh*.8,sh);ctx.restore();}
      for(const o of objects){const x=o.x*w,y=(.30+o.lane*.21)*h;ctx.save();ctx.translate(x,y);if(o.type==='ring'){ctx.shadowColor='#97ffe8';ctx.shadowBlur=12;ctx.lineWidth=5;ctx.strokeStyle='#a4ffde';ctx.beginPath();ctx.ellipse(0,0,size*.28,size*.49,0,0,Math.PI*2);ctx.stroke();ctx.shadowBlur=0;ctx.fillStyle='#fff7a8';for(let k=0;k<4;k++){const a=time*2+k*Math.PI/2;ctx.beginPath();ctx.arc(Math.cos(a)*size*.28,Math.sin(a)*size*.49,3,0,7);ctx.fill();}}
      else{ctx.rotate(time*1.9+o.spin);const a=window.HollowFlightArt.get('thorn');if(a)ctx.drawImage(a,-size*.44,-size*.44,size*.88,size*.88);else{ctx.fillStyle='#fa7089';ctx.fillRect(-12,-12,24,24);}}ctx.restore();}
      window.drawHollowDragon(ctx,px*w,py*h,size,time,(lane-yLane)*.45,cut?1-cut/.42:0,1,{burst:boost*.6});
      if(cut){ctx.strokeStyle='#ffe3a6';ctx.lineWidth=5;ctx.beginPath();ctx.arc(px*w+size*.2,py*h,size*.73,-1.3,1.1);ctx.stroke();}
      for(const p of parts){p.life-=dt;p.x+=p.dx*dt;p.y+=p.dy*dt;ctx.fillStyle=p.color;ctx.globalAlpha=Math.max(0,p.life/.55);ctx.fillRect(p.x*w,p.y*h,4,4);}ctx.globalAlpha=1;parts=parts.filter(p=>p.life>0);
      if(flash){ctx.fillStyle='rgba(204,50,65,'+flash+')';ctx.fillRect(0,0,w,h);}
      const pct=time/total;
      if(pct>.94){const x=w*(1.2-(pct-.94)/.06*.95);for(let i=0;i<24;i++){ctx.fillStyle=i%2?'#eed999':'#294454';ctx.fillRect(x,i*h/24,9,h/24+1);ctx.fillStyle=i%2?'#294454':'#eed999';ctx.fillRect(x+9,i*h/24,9,h/24+1);}}
      el('.race-name').textContent=stages[stage];el('.race-position').textContent=(lead>=0?'You lead':'Wisp leads')+' · '+Math.max(0,Math.ceil(total-time))+'s';el('.race-meter i').style.left=clamp(pct*100+lead*4,0,100)+'%';el('.race-meter em').style.left=clamp(pct*100-lead*4,0,100)+'%';
      if(time>msgUntil)el('.race-call').textContent='';
      if(time>=total){finish();return;}raf=requestAnimationFrame(frame);
    }
    reset();
  }
  window.HollowRace={open};
})();
