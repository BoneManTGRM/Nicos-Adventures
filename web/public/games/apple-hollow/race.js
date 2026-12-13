(() => {
  'use strict';
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const px=.25, TAU=Math.PI*2;
  // Each column describes top, middle and low lanes together. Every column
  // has a clean way through even without a swing. o = ring, . = open air,
  // T and C can be cut. W (mill wheel) and M (moon crystal) must be dodged.
  const sections=[
    {name:'Orchard dash',duration:28,hint:'Tap a lane to fly through a ring',pattern:[
      '.o.', 'o..', '.T.', 'T.o', 'Co.', 'o.T',
      'TC.', 'ToC', 'oCT', '.CT', 'CTo', '.oT'
    ]},
    {name:'Brook slalom',duration:30,hint:'Dodge the turning wheels',pattern:[
      'W.o', 'ToW', 'o.W', '.WC', 'WoT', 'CWo', 'W.W', 'oTW',
      'oW.', 'WoC', 'WW.', 'TWo', 'W.C', 'oWW', 'CoW', 'WTo'
    ]},
    {name:'Moonlight sprint',duration:32,hint:'Fly around the violet crystals',pattern:[
      '.oM', 'oMT', '.WM', 'MoC', 'TMo', 'W.M', 'oCM', 'oMW', 'M.M', 'MWo',
      'MTo', 'WoM', '.MC', 'oWM', 'MoT', 'WM.', 'CMo', 'M.W', 'oTM', 'MoM'
    ]}
  ];
  // Place columns on the player crossing time, independent of viewport,
  // framerate and stage changes. No obstacle appears inside a reaction window.
  let total=0;
  const course=[];
  sections.forEach(({duration,pattern},stage)=>{
    const step=(duration-4.5)/(pattern.length-1);
    pattern.forEach((lanes,i)=>course.push({lanes,stage,at:total+3+step*i}));
    total+=duration;
  });
  const ringTotal=course.filter(row=>row.lanes.includes('o')).length;
  const canCut=k=>k==='C'||k==='T';
  function polygon(c,points,fill,line,width=1.5){
    c.beginPath();
    for(let i=0;i<points.length;i+=2)i?c.lineTo(points[i],points[i+1]):c.moveTo(points[i],points[i+1]);
    c.closePath();c.fillStyle=fill;c.fill();
    if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke();}
  }
  function circle(c,x,y,r,fill){
    c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=fill;c.fill();
  }
  function wheel(c,t){
    c.save();c.rotate(t*1.7);
    const rim='#442f30',wood='#cb7241';
    c.lineJoin='round';
    for(let i=0;i<8;i++){
      c.rotate(TAU/8);
      polygon(c,[-4,-6,-5,-34,5,-34,4,-6],wood,rim,2);
      polygon(c,[-10,-42,9,-42,12,-33,-12,-33],'#db894f',rim,2.5);
      polygon(c,[-9,-41,8,-41,10,-38,-9,-38],'#ffe09a');
    }
    for(const [color,width] of [[rim,11],['#b86232',7],['#ffd08a',2]]){
      c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.arc(0,0,28,0,TAU);c.stroke();
    }
    for(let i=0;i<8;i++){c.rotate(TAU/8);circle(c,0,-28,2.3,'#4a3732');}
    circle(c,0,0,14,rim);circle(c,0,0,11,'#f5ad57');circle(c,0,0,8,'#8a4131');circle(c,0,0,5,'#d7ece2');
    c.restore();
  }
  function crystal(c,t){
    c.save();c.rotate(.08*Math.sin(t*2));
    for(const sign of [-1,1]){
      c.save();c.scale(sign,1);
      polygon(c,[2,27,21,-11,39,-17,37,3,16,30],'#9953c9','#39204e',3);
      polygon(c,[12,17,21,-10,36,-15],'#f6c9ff');c.restore();
    }
    polygon(c,[0,-46,19,-19,15,20,0,40,-17,19,-21,-19],'#7846cd','#341445',4);
    polygon(c,[0,-46,-4,-14,-21,-19],'#ffe9ff');
    polygon(c,[0,-46,19,-19,-4,-14],'#dda8ff');
    polygon(c,[-21,-19,-4,-14,-5,13,-17,19],'#b47df4');
    polygon(c,[-4,-14,19,-19,15,20,-5,13],'#8e68e7');
    polygon(c,[-5,13,15,20,0,40],'#5834a5');
    polygon(c,[1,-13,5,-2,12,1,5,4,1,14,-2,4,-10,1,-2,-2],'#fffcef');
    c.restore();
  }
  function windRing(c,t){
    c.beginPath();c.ellipse(0,0,29,44,0,0,TAU);c.fillStyle='#174d4f99';c.fill();
    for(const [color,width] of [['#203c3f',10],['#3feeb9',7],['#eeffce',3]]){
      c.lineWidth=width;c.strokeStyle=color;c.stroke();
    }
    for(let i=0;i<4;i++){
      const a=i*TAU/4+t*1.5;
      circle(c,29*Math.cos(a),44*Math.sin(a),4.5,'#ffef91');
    }
    c.lineWidth=5;c.strokeStyle='#fff7ad';c.lineCap='round';
    c.beginPath();c.moveTo(-6,-11);c.lineTo(6,0);c.lineTo(-6,11);c.stroke();
  }
  function obstacle(c,kind,t,crate,hot){
    if(kind==='o'){windRing(c,t);return;}
    c.save();
    if(kind==='W')wheel(c,t);
    else if(kind==='M')crystal(c,t);
    else if(kind==='C'){
      c.rotate(.1*Math.sin(t*2));
      if(crate.complete&&crate.naturalWidth)c.drawImage(crate,-39,-39,78,78);
      else{c.fillStyle='#ad6228';c.fillRect(-35,-35,70,70);c.strokeStyle='#ffc573';c.lineWidth=7;c.strokeRect(-31,-31,62,62);}
    }else{
      c.rotate(t*1.9);
      const thorn=window.HollowFlightArt.get('thorn');
      if(thorn)c.drawImage(thorn,-54,-54,108,108);
      else for(let i=0;i<7;i++){c.rotate(TAU/7);polygon(c,[-16,-15,0,-41,16,-15,0,10],'#d04664');}
    }
    c.restore();
    // Outline and shape both distinguish swing targets from solid barriers.
    const soft=canCut(kind);
    c.save();c.translate(26,27);
    if(hot)c.scale(1.23,1.23);
    circle(c,0,0,15,'#192831');circle(c,0,0,12.5,soft?'#ffc957':'#ca3755');
    c.strokeStyle=soft?'#3d291f':'#fff6df';c.lineWidth=4;c.lineCap='round';
    c.beginPath();c.moveTo(-5,5);c.lineTo(5,-5);
    if(!soft){c.moveTo(-5,-5);c.lineTo(5,5);}
    c.stroke();c.restore();
  }
  function open({mode,sound,exit,reward}){
    const root=document.createElement('section');root.className='race wisp-run';root.setAttribute('aria-label','Race Wisp');
    root.innerHTML=`<style>
      .wisp-run .race-pause::before{content:"";display:block;height:17px;width:5px;margin:auto;border-inline:4px solid currentColor;box-sizing:content-box}
      .wisp-run .race-meter{pointer-events:none;left:5%;right:5%;height:6px}
      .wisp-run .race-meter span{display:block;position:absolute;top:-2px;width:2px;height:10px;background:#ffedb1}
      .wisp-run .race-meter b{display:block;height:100%;border-radius:5px;background:#eac37a}
      .wisp-run .race-meter i,.wisp-run .race-meter em{transform:translateX(-50%)}
      .wisp-run .race-call{margin:0;bottom:max(78px,calc(env(safe-area-inset-bottom) + 62px));font-size:14px}
      .wisp-run .race-sheet{overflow:auto}
      .wisp-run .race-sheet>div{padding:16px}
      .wisp-run .race-sheet button{padding:6px 10px}
      .wisp-run .race-cut[data-ready=true]{background:#fff0a4;box-shadow:0 0 0 4px #ffcf4b88}
      .wisp-run header,.wisp-run footer{pointer-events:none}
      .wisp-run button{pointer-events:auto}
      .wisp-run header small{font-variant-numeric:tabular-nums}
      @media(max-height:500px){
        .wisp-run header{top:5px}.wisp-run header div{padding:5px 10px}
        .wisp-run header b{font-size:16px}.wisp-run header small{font-size:12px}
        .wisp-run .race-pause::before{content:"";display:block;height:17px;width:5px;margin:auto;border-inline:4px solid currentColor;box-sizing:content-box}
      .wisp-run .race-meter{top:60px}.wisp-run footer{bottom:max(8px,env(safe-area-inset-bottom))}
        .wisp-run .race-call{bottom:max(12px,env(safe-area-inset-bottom));max-width:calc(100% - 275px);font-size:12px;padding:6px}
        .wisp-run .race-sheet h2{font-size:24px}.wisp-run .race-sheet p{margin:6px;font-size:14px}
      }
    </style>
    <canvas class="race-sky" aria-label="Tap a lane or use the up and down keys to fly through green rings. Swing at gold marks. Dodge red crosses."></canvas>
    <header><div><b class="race-name"></b><small class="race-position"></small></div><button class="race-pause" aria-label="Pause race"></button></header>
    <div class="race-meter" aria-hidden="true"><b></b><span style="left:31.11%"></span><span style="left:64.44%"></span><i></i><em></em></div>
    <p class="race-call" role="status"></p>
    <footer><div><button data-lane="-1" aria-label="Fly up">▲</button><button data-lane="1" aria-label="Fly down">▼</button></div><button class="race-cut">⚔ Swing</button></footer>
    <div class="race-sheet" hidden></div>`;
    document.querySelector('#app').append(root);
    const el=s=>root.querySelector(s),canvas=el('canvas'),ctx=canvas.getContext('2d'),panel=el('.race-sheet');
    const caption=el('.race-call'),position=el('.race-position'),meter=el('.race-meter b'),player=el('.race-meter i'),opponent=el('.race-meter em'),swingButton=el('.race-cut');
    const wisp=new Image(),crate=new Image();wisp.src='assets/villager-wisp.webp';crate.src='assets/twig-crate.webp';
    const easy=mode==='easy',quiet=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const travel=easy?3.15:2.65;
    let alive=true,paused,over,raf,last,time,lane,yLane,lead,parts,cut,cool,boost,flash,ringCount,counters,stage,msgUntil,seq,streak,best,stageEnd,passed;
    function cue(msg,duration=1.3){caption.textContent=msg;msgUntil=time+duration;}
    function change(n){if(!paused&&!over)lane=clamp(lane+n,0,2);}
    function swing(){if(!paused&&!over&&cool<=0){cut=.48;cool=.57;sound('slash');}}
    function burst(row,color){
      if(quiet)return;
      for(let i=0;i<16;i++)parts.push({x:px,y:row,dx:(Math.random()-.48)*.42,dy:(Math.random()-.55)*1.6,life:.56,color});
    }
    function newRegion(){
      el('.race-name').textContent=(stage+1)+'/3 · '+sections[stage].name;
      cue(sections[stage].hint,2.6);window.HollowAudio?.setScene('flight',stage);
    }
    function reset(){
      time=last=0;lane=yLane=1;lead=easy?-.10:-.20;seq=stage=0;stageEnd=sections[0].duration;
      parts=[];passed=[];cut=cool=boost=flash=ringCount=counters=streak=best=0;paused=over=false;panel.hidden=true;
      newRegion();sound('start');raf=requestAnimationFrame(frame);
    }
    function sheet(title,body,actions){
      panel.hidden=false;panel.innerHTML='<div><h2>'+title+'</h2><p>'+body+'</p>'+actions.map(([a,t])=>'<button data-race="'+a+'">'+t+'</button>').join('')+'</div>';
      panel.querySelector('button').focus();
    }
    function pause(){
      if(over||paused)return;
      paused=true;cancelAnimationFrame(raf);window.HollowAudio?.setScene('pause',stage);
      sheet('Race paused','Tap a lane or use ↑ ↓ to catch wind rings. Swing or press Space at gold slashes. Fly around red crosses.',[['resume','Keep racing'],['exit','Return home']]);
    }
    function finish(){
      over=true;
      // Keep the pantry payout within the original short race's 32 scoring slots.
      const won=lead>=0,pay=4+Math.min(32,ringCount+counters)+(won?6:0);
      reward(pay);sound('home');window.HollowAudio?.setScene('result',stage);
      sheet(won?'You beat Wisp!':'Wisp crossed first!',ringCount+'/'+ringTotal+' wind rings · '+counters+(counters===1?' counter':' counters')+'<br>Best streak · '+best+'<br>'+pay+' apples delivered to your pantry.',[['retry','Race again'],['exit','Return home']]);
    }
    function close(){alive=false;cancelAnimationFrame(raf);window.removeEventListener('keydown',key);document.removeEventListener('visibilitychange',visibility);root.remove();exit();}
    function key(e){
      if(over||e.altKey||e.metaKey||e.ctrlKey)return;
      if(e.key==='Escape'){if(!e.repeat){if(paused)resume();else pause();}return;}
      if(paused)return;
      const k=e.key.toLowerCase();
      if(['arrowup','w','arrowdown','s',' '].includes(k)){
        e.preventDefault();
        if(k===' ')swing();else if(!e.repeat)change(k==='arrowup'||k==='w'?-1:1);
      }
    }
    function visibility(){if(document.hidden)pause();}
    function resume(){paused=false;panel.hidden=true;last=0;window.HollowAudio?.setScene('flight',stage);raf=requestAnimationFrame(frame);}
    window.addEventListener('keydown',key);document.addEventListener('visibilitychange',visibility);
    el('.race-pause').onclick=pause;swingButton.onpointerdown=e=>{e.preventDefault();swing();};swingButton.onclick=e=>{if(!e.detail)swing();};
    root.querySelectorAll('[data-lane]').forEach(b=>b.onclick=()=>change(Number(b.dataset.lane)));
    function layout(h){
      const top=h<=455?96:145;
      const bottom=h-(h<=455?67:132);
      const step=(bottom-top)/3;
      return {step,first:top+step/2};
    }
    canvas.onpointerdown=e=>{
      if(over||paused)return;
      const r=canvas.getBoundingClientRect(),{first,step}=layout(r.height);
      lane=clamp(Math.round((e.clientY-r.top-first)/step),0,2);
    };
    panel.onclick=e=>{
      const a=e.target.closest('button')?.dataset.race;
      if(a==='exit')close();else if(a==='retry')reset();else if(a==='resume')resume();
    };
    function advance(dt){
      time+=dt;
      if(time>=stageEnd&&stage<2){stage++;stageEnd+=sections[stage].duration;newRegion();sound('gate');}
      if(time>msgUntil&&caption.textContent)caption.textContent='';
      yLane+=(lane-yLane)*(1-Math.exp(-13*dt));
      cut=Math.max(0,cut-dt);cool=Math.max(0,cool-dt);boost=Math.max(0,boost-dt);flash=Math.max(0,flash-dt);
      lead=clamp(lead+((boost>0?.022:0)-(easy?.015:.025))*dt,-.75,.75);
      const row=course[seq];
      if(!row)return;
      const eta=row.at-time,track=Math.round(yLane),target=row.lanes[track];
      const ready=canCut(target)&&eta<.55;
      if(swingButton.dataset.ready!==String(ready))swingButton.dataset.ready=String(ready);
      if(seq===2&&eta<1.85&&eta>1.45&&time>msgUntil)cue('Swing at gold slashes!',1.7);
      if(eta>0&&!(ready&&cut>0&&eta<=.33))return;
      // Resolve each column once. A late lane change cannot earn both the
      // airborne ring and the swing reward for another lane of that column.
      passed[seq++]=track;
      if(target==='o'||(canCut(target)&&cut>0)){
        const ring=target==='o';
        if(ring){ringCount++;boost=1.15;}else counters++;
        best=Math.max(best,++streak);lead=clamp(lead+(ring?.08:.10),-.75,.75);
        burst(track,ring?'#9ffce3':'#ffc95e');sound(ring?'gate':'cut');
        cue(streak%3===0?'Streak × '+streak+'!':ring?'Tailwind!':'Clean counter!',.7);
      }else if(target!=='.'){
        streak=0;boost=0;burst(track,'#ffb8cd');
        if(!easy){lead=clamp(lead-.075,-.75,.75);flash=.21;sound('hit');}
        cue(easy?'Safe bounce!':'Catch a ring to recover',.86);
      }else cue('Clean pass!',.65);
    }
    function draw(w,h,dt){
      const {first,step}=layout(h),py=first+yLane*step;
      const size=Math.min(w*.21,step*.75,114);
      const motion=quiet?0:time;
      window.drawHollowWorld(ctx,w,h,motion*195,motion,stage);
      // Wisp travels along a separate rail so even the top lane is unobstructed.
      const wx=w*clamp(.25-lead*.49,.09,.78);
      const badge=h<=455?26:clamp(step*.54,35,56),wy=h<=455?83:126;
      if(wisp.complete&&wisp.naturalWidth){
        ctx.save();ctx.translate(wx,wy);
        ctx.rotate(.08*Math.sin(motion*4));
        ctx.drawImage(wisp,-badge*.4,-badge*.5,badge*.8,badge);
        ctx.restore();
      }
      for(let i=0;i<3;i++){
        const y=first+i*step;
        ctx.fillStyle=i===lane?'#d0ffca24':'#10232928';
        ctx.fillRect(0,y-step*.42,w,step*.84);
        ctx.strokeStyle=i===lane?'#fffac38c':'#fff7d852';ctx.setLineDash([7,16]);ctx.lineDashOffset=-motion*42;
        ctx.beginPath();ctx.moveTo(0,y+step*.42);ctx.lineTo(w,y+step*.42);ctx.stroke();ctx.setLineDash([]);
        if(i===lane)polygon(ctx,[7,y-7,16,y,7,y+7],'#fff0a6','#2d4636');
      }
      for(let j=Math.max(0,seq-2);j<course.length;j++){
        const row=course[j],eta=row.at-time,x=w*(px+eta*.81/travel);
        if(x>w+size*.5)break;
        if(x<-size*.5)continue;
        for(let i=0;i<3;i++){
          const kind=row.lanes[i],y=first+step*i;
          if(kind==='.'||passed[j]===i)continue;
          const near=j===seq&&i===lane&&eta<.78;
          ctx.save();ctx.translate(x,y);ctx.scale(size/100,size/100);
          if(near&&kind!=='o'){
            circle(ctx,0,0,53,canCut(kind)?'#ffcb4759':'#ff485b75');
          }
          obstacle(ctx,kind,motion+j*.6,crate,near);
          ctx.restore();
        }
      }
      if(time>total-travel){
        const x=w*(px+(total-time)*.81/travel),side=Math.min(size*.18,16);
        const top=first-step*.42;
        for(let i=0;i<Math.floor(2.84*step/side);i++){
          ctx.fillStyle=i%2?'#eed999':'#294454';ctx.fillRect(x,top+i*side,side,side+1);
          ctx.fillStyle=i%2?'#294454':'#eed999';ctx.fillRect(x+side,top+i*side,side,side+1);
        }
      }
      window.drawHollowDragon(ctx,px*w,py,size,motion,(lane-yLane)*.45,cut?1-cut/.48:0,1,{burst:boost*.7});
      if(cut){ctx.strokeStyle='#ffe3a6';ctx.lineWidth=4;ctx.beginPath();ctx.arc(px*w+size*.2,py,size*.61,-1.3,1.1);ctx.stroke();}
      for(const p of parts){
        p.life-=dt;p.x+=p.dx*dt;p.y+=p.dy*dt;
        ctx.globalAlpha=Math.max(0,p.life/.56);
        circle(ctx,p.x*w,first+p.y*step,3,p.color);
      }
      ctx.globalAlpha=1;parts=parts.filter(p=>p.life>0);
      if(flash&&!quiet){ctx.fillStyle='rgba(204,50,65,'+flash+')';ctx.fillRect(0,0,w,h);}
    }
    function frame(ms){
      if(!alive||over||paused)return;
      const dt=last?Math.min(.05,(ms-last)/1000):0;last=ms;
      advance(dt);
      const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio||1,2,Math.max(1,Math.sqrt(800000/(w*h))));
      if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
        canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
      }
      if(w>0&&h>0){ctx.setTransform(d,0,0,d,0,0);draw(w,h,dt);}
      const pct=Math.min(time/total,1);
      const label=(lead>=0?'You lead':'Wisp leads')+' · '+Math.max(0,Math.ceil(total-time))+'s · '+ringCount+' rings';
      if(position.textContent!==label)position.textContent=label;
      meter.style.width=pct*100+'%';
      player.style.left=clamp(pct*100+lead*4,0,100)+'%';
      opponent.style.left=clamp(pct*100-lead*4,0,100)+'%';
      if(time>=total){finish();return;}
      raf=requestAnimationFrame(frame);
    }
    reset();
  }
  window.HollowRace={open};
})();
