(() => {
  'use strict';

  const catalog = Object.freeze([
    { id: 'firefly-lights', name: 'Firefly lights', cost: 6, detail: 'A garland of little lanterns for the doorway.' },
    { id: 'moon-chimes', name: 'Moon chimes', cost: 12, detail: 'Silver bells for the old apple branch.' },
    { id: 'starflame', name: 'Starflame bowl', cost: 18, detail: 'A hearth that burns the color of moonlight.' }
  ]);
  const routes = ['Lantern Orchard', 'Bramble Brook', 'Moonrise Canopy'];
  const treasures = ['Lantern', 'Firefly', 'North star'];
  const petLines = ['His three eyes light up!', 'He hums a little orchard song.', 'A happy rumble shakes his sweater.', 'He leans in for another scratch.'];
  const tau = Math.PI * 2;
  let active = null;

  function path(c, d, fill, stroke, width=2) {
    const p = new Path2D(d);
    if(fill){c.fillStyle=fill; c.fill(p);}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.lineJoin='round';c.lineCap='round';c.stroke(p);}
  }
  function ellipse(c,x,y,rx,ry,color,rotation=0){
    c.beginPath();c.ellipse(x,y,rx,ry,rotation,0,tau);c.fillStyle=color;c.fill();
  }
  function glow(c,x,y,r,light){
    const halo=c.createRadialGradient(x,y,0,x,y,r);
    halo.addColorStop(0,light);halo.addColorStop(1,'rgba(0,0,0,0)');
    c.fillStyle=halo;c.fillRect(x-r,y-r,2*r,2*r);
  }
  function star(c,x,y,r,color){
    c.save();c.translate(x,y);c.scale(r,r);
    path(c,'M0 -1Q.12 -.13 .71 0Q.13 .17 0 1Q-.13 .17 -.71 0Q-.12 -.13 0 -1Z',color);
    c.restore();
  }
  function light(c,x,y,s,t,tilt=0){
    c.save();c.translate(x,y);c.rotate(tilt);c.scale(s,s);
    const radius=12+.8*Math.sin(t*2);
    glow(c,0,6,radius,'rgba(255,202,76,.75)');
    path(c,'M-2 -1L-2 -5Q0 -9 2 -5L2 -1',null,'#af8952',1.1);
    path(c,'M-3 0Q-7 7 -2 12Q0 14 2 12Q7 7 3 0Z','#e9a837','#76502a',.9);
    ellipse(c,.15,6,2.9,4.6,'#ffe58e');ellipse(c,-.45,5.8,.95,2.6,'#fff9c6');
    path(c,'M-4 .5Q0 -2 4 .5M-2.3 11.4Q0 13.2 2.4 11.4',null,'#79502f',1.3);
    c.restore();
  }
  function art(c,id,x,y,s,t=0){
    c.save();c.translate(x,y);c.scale(s,s);
    if(id==='firefly-lights'){
      path(c,'M-61 -19Q-29 5 0 0Q32 4 61 -18',null,'#48382a',2.7);
      path(c,'M-61 -20Q-26 3 0 -1Q26 4 61 -19',null,'#b7a260',.8);
      for(const [xx,yy,sz] of [[-48,-11,.76],[-28,-3,.9],[-7,1,.9],[13,1,.88],[35,-5,.83],[52,-12,.71]]){
        light(c,xx,yy,sz,t+xx,.08*Math.sin(t+xx));
      }
      for(const [xx,yy] of [[-39,-7],[-15,0],[21,-1],[46,-9]]){
        ellipse(c,xx,yy+1,5.8,2.6,'#4c7849',-.5);
        ellipse(c,xx+3,yy-2,4,2,'#93ae62',.55);
      }
    }else if(id==='moon-chimes'){
      path(c,'M0 -40Q-2 -28 0 -19M-12 -15Q0 -23 12 -15',null,'#8b6a3f',2.7);
      path(c,'M-17 -12Q0 -21 17 -12M0 -22V-18',null,'#e4bd75',2.2);
      c.rotate(Math.sin(t*1.2)*.025);
      for(const [cx,top,low] of [[-12,-14,5],[0,-17,13],[12,-14,3]]){
        path(c,'M'+cx+' '+top+'Q'+(cx+.8)+' 0 '+cx+' '+low,null,'#dec69a',1);
        path(c,'M'+(cx-2.3)+' '+low+'l-.8 12q2.8 2.4 6 0l-.8 -12z','#a9d9d2','#537a78',1);
        path(c,'M'+(cx-.8)+' '+(low+2)+'v8',null,'#f4f9d8',.9);
      }
      path(c,'M0 22V26',null,'#ebd491',1);path(c,'M2 25C-5 26 -6 35 0 39Q-11 35 -6 28Q-3 24 2 25Z','#ffde83','#8f6d41',.8);
      star(c,4,32,2,'#fff3a3');
    }else if(id==='starflame'){
      ellipse(c,0,16,18,3.6,'rgba(33,22,20,.44)');
      glow(c,0,-10,30,'rgba(93,228,227,.48)');
      const sway=Math.sin(t*2.8)*2;
      path(c,'M-10 -1Q-17 -12 -7 -24Q-7 -15 -4 -17Q'+(1+sway)+' -24 '+sway+' -33Q14 -21 7 -10Q12 -10 13 -16Q18 -6 10 -1Z','#80dccc');
      path(c,'M-7 -1Q-11 -10 -5 -15Q-5 -9 -2 -9Q3 -13 2 -20Q10 -12 4 -5Q8 -6 8 -8Q11 -3 6 0Z','#c4f5da');
      path(c,'M-3 -1Q-4 -6 0 -9Q2 -6 4 -2L2 1Z','#fff4a8');
      path(c,'M-16 -2Q0 3 16 -2Q14 9 3 11L4 14L10 16Q0 19 -10 16L-4 14L-3 11Q-13 9 -16 -2Z','#8e744e','#493c32',1.3);
      path(c,'M-16 -2Q0 -6 16 -2Q6 2 -9 .7Z','#ad9968','#dbbc83',1);
      path(c,'M-6 5L-1 8L5 5',null,'#efcf8e',1.4);
      for(let j=0;j<3;j++){
        const a=(t*.45+j/3)%1;
        star(c,Math.sin(t*1.4+j*3)*(4+3*a),-18-a*15,1.7*(1-a),'#b9ffdc');
      }
    }else if(id==='apple'){
      path(c,'M0 -7Q-2 -12 3 -16',null,'#765c39',2);ellipse(c,5,-9.5,4.4,2.2,'#88ac65',-.5);
      path(c,'M0 -7C-10 -14 -16 -3 -9 8Q-5 15 0 11Q8 16 12 4Q16 -6 9 -9Q5 -11 0 -7Z','#db694c','#f3aa69',1.1);
      ellipse(c,-6,-3,1.7,3.8,'#ffe4b3',.42);
    }else if(id==='medal0'||id==='medal1'||id==='medal2'){
      const n=Number(id.slice(-1)), pat=['#ddb269','#a9dbad','#b6b8ed'][n];
      path(c,'M-8 3L-7 17L0 13L7 17L8 3Z',['#a37b49','#638e72','#77749e'][n],'#3e3835',1);
      ellipse(c,0,0,12,12,'#715a41');ellipse(c,0,-1,10.5,10.5,pat);ellipse(c,0,-1,8.8,8.8,'#324440');
      if(n===0)light(c,0,-7,.67,t);
      else if(n===1){ellipse(c,-3,-3,4.4,2.3,'#bbeed5',.6);ellipse(c,3,-3,4.4,2.3,'#bbeed5',-.6);ellipse(c,0,1.7,2.5,3.9,'#f2d56e');glow(c,0,3,5,'#ffe78a88');}
      else{star(c,0,-1,7.4,'#ffeea7');star(c,4,-6,2,'#e3e9fd');}
    }else if(id==='heart'){
      path(c,'M0 7C-13 -2 -7 -11 0 -5C7 -11 13 -2 0 7Z','#ffd1aa','#c67574',1.1);
    }
    c.restore();
  }

  function staticIcon(c,id){
    const ctx=c.getContext('2d');if(!ctx)return;
    c.width=112;c.height=88;ctx.translate(56,44);
    if(c.classList.contains('hh-decor-pic')){
      glow(ctx,0,2,40,'rgba(220,178,82,.16)');
      art(ctx,id,0,id==='starflame'?13:id==='firefly-lights'?3:-1, id==='firefly-lights'?.86:id==='moon-chimes'?.94:1.48,1.42);
    }else art(ctx,id,0,-1,id.startsWith('medal')?2.42:2.45,1.12);
  }
  const icon=(name,cls='')=>'<canvas class="hh-icon '+cls+'" aria-hidden="true" data-hh-icon="'+name+'"></canvas>';
  const locations={
    'firefly-lights':[.314,.145,.00215],
    'moon-chimes':[.792,.215,.0019],
    'starflame':[.458,.691,.00156]
  };
  function close(){
    if(!active)return;
    const a=active;active=null;cancelAnimationFrame(a.frame);clearTimeout(a.reset);a.observer?.disconnect();
    window.removeEventListener('resize',a.resize);document.removeEventListener('visibilitychange',a.visibility);
    a.root.removeEventListener('click',a.click);a.root.removeEventListener('keydown',a.key);
    a.root.hidden=true;a.root.replaceChildren();
  }

  function open(container,hooks){
    close();
    const a={root:container,hooks,frame:0,reset:0,start:performance.now(),petTime:-5,craftTime:-5,lastMade:'',petCount:0,
      effects:[],w:0,h:0,ratio:1,refW:0,refH:0,dx:0,dy:0,motion:!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches};
    active=a;container.hidden=false;
    container.innerHTML=
      '<div class="hh-header"><button type="button" class="hh-exit" data-house="close"><span aria-hidden="true">‹</span> Back</button>'+
      '<h2>Dragon’s treehouse</h2><div class="hh-pantry" aria-label="Pantry balance">'+icon('apple')+'<div><b class="hh-balance">0</b><small>pantry apples</small></div></div></div>'+
      '<div class="hh-layout"><div class="hh-gallery"><div class="hh-picture"><div class="hh-photo" aria-hidden="true"></div><div class="hh-nuzzle" aria-hidden="true"></div>'+
      '<canvas class="hh-scene" aria-hidden="true"></canvas><button type="button" data-house="pet" class="hh-dragon" aria-label="Pet your dragon"><span>Pet dragon</span></button>'+
      '<div class="hh-toast" aria-live="polite"></div></div><div class="hh-keeps"><div class="hh-keeps-title"><h3>Flight keepsakes</h3><small>One seal for each route’s first feat.</small></div><div class="hh-medals"></div></div></div>'+
      '<div class="hh-work"><h3>Workshop</h3><p>Spend the apples you bring home to furnish the hollow.</p>'+
      '<div class="hh-projects">'+catalog.map(d=>'<article class="hh-project">'+icon(d.id,'hh-decor-pic')+'<div class="hh-copy"><h4>'+d.name+'</h4><p>'+d.detail+'</p><button type="button" class="hh-build" data-house="build" data-id="'+d.id+'"></button></div></article>').join('')+
      '</div><p class="hh-status" role="status" aria-live="polite"></p>'+
      (typeof hooks.onVillage==='function'?'<button type="button" class="hh-fly hh-village" data-house="village">Walk to the village</button>':'')+
      (typeof hooks.onFly==='function'?'<button type="button" class="hh-fly" data-house="fly">Fly for apples</button>':'')+'</div></div>';
    const find=s=>container.querySelector(s);
    a.scene=find('.hh-scene');a.pic=find('.hh-picture');a.pet=find('.hh-dragon');a.notice=find('.hh-toast');
    a.nuzzle=find('.hh-nuzzle');a.ctx=a.scene.getContext('2d');a.message=find('.hh-status');
    a.medals=find('.hh-medals');a.balance=find('.hh-balance');
    const setNotice=(value)=>{
      clearTimeout(a.reset);a.notice.textContent=value;a.notice.classList.add('hh-show');
      a.reset=setTimeout(()=>{a.notice.classList.remove('hh-show');a.nuzzle.classList.remove('hh-squirm');},2200);
    };
    function update(){
      a.state=hooks.getState();
      const owned=new Set(a.state.decor||[]); a.owned=owned;
      a.balance.textContent=String(a.state.pantry);
      for(const d of catalog){
        const b=container.querySelector('button[data-id="'+d.id+'"]');
        const built=owned.has(d.id),enough=a.state.pantry>=d.cost;
        b.textContent=built?'Installed':('Make · '+d.cost+' apples');
        b.disabled=built;b.dataset.built=String(built);b.dataset.ready=String(!built&&enough);
        b.setAttribute('aria-label',built?d.name+' installed':'Make '+d.name+' for '+d.cost+' apples');
      }
      a.medals.innerHTML=treasures.map((title,i)=>{
        const feats=Math.min(3,Math.max(0,Number(a.state.feats?.[i])||0));
        return '<div class="hh-medal" data-earned="'+(feats>0)+'" title="'+routes[i]+' · '+feats+' of 3 feats" aria-label="'+routes[i]+', '+title+' seal, '+feats+' of 3 feats">'+icon('medal'+i)+'<span>'+title+'</span><small>'+feats+' / 3</small></div>';
      }).join('');
      a.medals.querySelectorAll('canvas').forEach(c=>staticIcon(c,c.dataset.hhIcon));
      const prior=container.querySelector('.hh-friend-gifts');if(prior)prior.remove();
      if(a.state.gifts?.length){
        const giftRow=document.createElement('div');giftRow.className='hh-friend-gifts';
        const label=document.createElement('strong');label.textContent='Gifts from the village';giftRow.append(label);
        for(const name of a.state.gifts){const token=document.createElement('span');token.textContent=name;giftRow.append(token);}
        a.medals.parentElement.append(giftRow);
      }
    }
    function now(){return (performance.now()-a.start)/1000;}
    function resize(){
      const bounds=a.pic.getBoundingClientRect();
      if(bounds.width<1||bounds.height<1)return;
      a.w=bounds.width;a.h=bounds.height;a.ratio=Math.min(window.devicePixelRatio||1,2);
      a.scene.width=Math.round(a.w*a.ratio);a.scene.height=Math.round(a.h*a.ratio);
      const scale=Math.max(a.w/1672,a.h/941);
      a.refW=1672*scale;a.refH=941*scale;a.dx=(a.w-a.refW)*.62;a.dy=(a.h-a.refH)*.51;
      a.pet.style.left=(a.dx+a.refW*.641)+'px';a.pet.style.top=(a.dy+a.refH*.543)+'px';
      a.pet.style.width=Math.min(a.refW*.225,a.w*.46)+'px';a.pet.style.height=Math.min(a.refH*.47,a.h*.63)+'px';
      const he=(a.dy+a.refH*.44)/a.h*100,wi=(a.dx+a.refW*.64)/a.w*100;
      a.nuzzle.style.setProperty('--hh-head-x',wi+'%');a.nuzzle.style.setProperty('--hh-head-y',he+'%');
      paint(now());
    }
    function paint(t){
      const c=a.ctx;if(!c||a.w<1)return;
      c.setTransform(a.ratio,0,0,a.ratio,0,0);c.clearRect(0,0,a.w,a.h);
      const xy=(u,v)=>[a.dx+a.refW*u,a.dy+a.refH*v];
      for(const id of a.owned||[]){
        const loc=locations[id];if(!loc)continue;
        const [x,y]=xy(loc[0],loc[1]);art(c,id,x,y,a.refW*loc[2],a.motion?t:1);
      }
      [0,1,2].forEach(i=>{
        if(!(a.state?.feats?.[i]>0))return;
        const [x,y]=xy(.246+i*.034,.594);
        art(c,'medal'+i,x,y,a.refW*.0009,a.motion?t:1);
      });
      if(!a.motion)return;
      const petAge=t-a.petTime;
      if(petAge>=0&&petAge<1.7){
        const [x,y]=xy(.645,.377),s=a.refW/950;
        for(let i=0;i<7;i++){
          const phase=Math.max(0,Math.min(1,(petAge-i*.07)/1.12));if(phase<=0||phase>=1)continue;
          c.save();c.globalAlpha=Math.sin(phase*Math.PI);
          const xx=x+(Math.sin(i*9)*18+Math.sin(phase*3+i)*18)*s, yy=y-(8+phase*(21+(i%3)*9))*s;
          art(c,'heart',xx,yy,s*(.42+.25*(i%3)),phase);c.restore();
        }
        const [ex,ey]=xy(.65,.347);c.save();c.globalAlpha=Math.max(0,1-petAge*1.6);
        star(c,ex,ey,(6+petAge*9)*s,'#ecffaa');c.restore();
      }
      const craftAge=t-a.craftTime;
      if(craftAge>=0&&craftAge<1.45){
        const l=locations[a.lastMade];if(l){
          const [x,y]=xy(l[0],l[1]), k=craftAge/1.45;c.save();c.globalAlpha=1-k;
          for(let i=0;i<14;i++){const angle=i*tau/14, r=(10+Math.sin(i*5)*3+k*(29+i%4*4))*a.refW/700;
            star(c,x+Math.cos(angle)*r,y+Math.sin(angle)*r-k*10,2.4*a.refW/700*(1-k)+.5,'#ffdf8c');}
          c.restore();
        }
      }
    }
    function draw(ms){
      if(active!==a||document.hidden)return;
      const t=(ms-a.start)/1000;
      // Scenic elements can idle at 24 fps while the room is open.
      if(!a.lastDraw || ms-a.lastDraw>40){a.lastDraw=ms;paint(t);}
      a.frame=requestAnimationFrame(draw);
    }
    a.visibility=()=>{cancelAnimationFrame(a.frame);if(!document.hidden&&a.motion)a.frame=requestAnimationFrame(draw);};
    a.click=e=>{
      const b=e.target.closest('[data-house]');
      if(!b||!container.contains(b))return;
      if(b.dataset.house==='close'){hooks.onClose?.();return;}
      if(b.dataset.house==='fly'){hooks.onFly?.();return;}
      if(b.dataset.house==='village'){hooks.onVillage?.();return;}
      if(b.dataset.house==='pet'){
        if(now()-a.petTime<.24)return;
        a.petTime=now();hooks.sound?.('pet');
        a.nuzzle.classList.remove('hh-squirm');void a.nuzzle.offsetWidth;a.nuzzle.classList.add('hh-squirm');
        setNotice(petLines[a.petCount++ % petLines.length]);return;
      }
      if(b.dataset.house!=='build')return;
      const d=catalog.find(item=>item.id===b.dataset.id);if(!d)return;
      const current=hooks.getState();
      if(current.decor.includes(d.id))return;
      if(current.pantry<d.cost){
        const diff=d.cost-current.pantry;
        a.message.textContent='Bring home '+diff+' more '+(diff===1?'apple':'apples')+' to make '+d.name.toLowerCase()+'.';return;
      }
      if(hooks.craft(d.id)){
        update();a.lastMade=d.id;a.craftTime=now();
        a.message.textContent=d.name+' installed in the treehouse.';setNotice(d.name+' installed!');
        hooks.sound?.('craft');paint(now());
      }else update();
    };
    a.key=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();hooks.onClose?.();}};
    container.addEventListener('click',a.click);container.addEventListener('keydown',a.key);
    a.resize=resize;window.addEventListener('resize',resize);document.addEventListener('visibilitychange',a.visibility);
    container.querySelectorAll('[data-hh-icon]').forEach(c=>staticIcon(c,c.dataset.hhIcon));
    update();
    if(typeof ResizeObserver==='function'){a.observer=new ResizeObserver(resize);a.observer.observe(a.pic);}
    resize();if(a.motion)a.frame=requestAnimationFrame(draw);
    find('.hh-exit').focus({preventScroll:true});
  }
  window.HollowHouse={open,close,catalog};
})();
