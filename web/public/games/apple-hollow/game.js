(() => {
  'use strict';

  // Every entry is a safe line in hundredths of the playfield and what
  // surrounds it. Numbered rests separate the three legs of each route.
  // Apple trails follow the same line as the openings the player aims for.
  const stages = [
    {name:'Lantern Orchard', length:75, goal:20, pace:1, legs:[
      ['Apple Row',      '29p 76c 43f 68m 24s'],
      ['Honey Hill',     '76s 46d 30f 76c 40m 57d'],
      ['Lantern Bend',   '24c 66m 54d 42f 76s 36m 52d']
    ]},
    {name:'Bramble Brook', length:87, goal:28, pace:1.09, legs:[
      ['Fern Banks',     '76c 31m 49d 60f 24s 67m 47d'],
      ['Stone Arches',   '24s 54d 66m 38f 76c 44d 29m 76s'],
      ['Silver Rapids',  '68m 48d 24c 60m 74f 24s 57d 31m 48d']
    ]},
    {name:'Moonrise Canopy', length:99, goal:36, pace:1.18, legs:[
      ['Dusk Garden',    '35m 76s 45d 24c 46f 73m 51d 24s 69m'],
      ['Night Bloom',    '76c 43d 24s 60m 74f 47d 27m 56d 76s 24c'],
      ['Starfall Ridge', '24s 69m 50d 24c 45d 64f 72m 44d 24s 64m 53d']
    ]}
  ];
  const feats = [
    {type:'lantern', cue:'Fly through the lantern hoops to wake the orchard.', lanes:[.30,.72,.44], color:'#ffe19b'},
    {type:'cocoon', cue:'Swing your sword at the cocoons to free the fireflies.', lanes:[.62,.28,.74], color:'#c4ff9b'},
    {type:'gate', cue:'Follow the stardust through the moving gates.', lanes:[.46,.63,.39], color:'#a9e5ff'}
  ];
  const burstDuration = 2.6;
  const rechargeTime = 9;
  const comboWindow = 1.75;
  const TAU = Math.PI * 2;
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t * t * (3 - 2 * t);
  let canvas, ctx, callbacks = {}, art, state, frame = 0, last = 0;
  let width = 0, height = 0, dpr = 1, detach;
  const held = new Set();
  let drag = null;

  function sprite(draw) {
    const buffer = document.createElement('canvas');
    buffer.width = buffer.height = 168;
    const g = buffer.getContext('2d');
    g.translate(84, 84);
    g.scale(1.5, 1.5);
    draw(g);
    return buffer;
  }

  function appleArt(g, gold) {
    g.lineJoin = g.lineCap = 'round';
    if (gold) {
      const light = g.createRadialGradient(0, 0, 9, 0, 0, 52);
      light.addColorStop(0, '#ffd86e95');
      light.addColorStop(1, '#ffbf3800');
      g.fillStyle = light;
      g.fillRect(-55, -55, 110, 110);
    }
    g.beginPath();
    g.moveTo(-1, -21);
    g.quadraticCurveTo(-3, -31, 7, -38);
    g.strokeStyle = '#3a2918';
    g.lineWidth = 5;
    g.stroke();
    g.beginPath();
    g.moveTo(2, -25);
    g.bezierCurveTo(8, -41, 24, -37, 27, -36);
    g.bezierCurveTo(24, -24, 14, -18, 2, -25);
    g.fillStyle = gold ? '#b6db6d' : '#76b749';
    g.fill();
    g.lineWidth = 1.4;
    g.strokeStyle = '#365f36';
    g.stroke();
    g.beginPath();
    g.moveTo(4, -25);
    g.quadraticCurveTo(10, -27, 21, -33);
    g.stroke();
    const skin = g.createRadialGradient(-10, -10, 2, 4, 7, 34);
    skin.addColorStop(0, gold ? '#fff6ac' : '#ff9479');
    skin.addColorStop(.34, gold ? '#ffdc58' : '#fc514d');
    skin.addColorStop(.76, gold ? '#e9a22b' : '#ba233c');
    skin.addColorStop(1, gold ? '#a35a1f' : '#691b31');
    g.beginPath();
    g.moveTo(-1,-20);
    g.bezierCurveTo(-15,-31,-34,-21,-31,1);
    g.bezierCurveTo(-28,22,-16,39,-3,32);
    g.bezierCurveTo(9,39,22,29,29,9);
    g.bezierCurveTo(38,-17,18,-33,-1,-20);
    g.fillStyle = skin;
    g.fill();
    g.lineWidth = 2.5;
    g.strokeStyle = gold ? '#f7d779' : '#74203a';
    g.stroke();
    g.beginPath();
    g.ellipse(-15,-10,4,8,.55,0,TAU);
    g.fillStyle = gold ? '#fffce2' : '#ffe0bd';
    g.fill();
    g.beginPath();
    g.ellipse(-20,0,1.5,2,.3,0,TAU);
    g.fill();
    if (gold) {
      g.beginPath();
      g.moveTo(8,-8); g.quadraticCurveTo(9,0,16,2);
      g.quadraticCurveTo(10,3,8,12); g.quadraticCurveTo(7,4,0,2);
      g.quadraticCurveTo(7,0,8,-8);
      g.fillStyle = '#fff5bc'; g.fill();
    }
  }

  function thornArt(g) {
    g.lineJoin = g.lineCap = 'round';
    const halo = g.createRadialGradient(0,0,13,0,0,53);
    halo.addColorStop(0,'#5f133cb0'); halo.addColorStop(1,'#67152f00');
    g.fillStyle = halo; g.fillRect(-54,-54,108,108);
    for (let i=0; i<3; i++) {
      g.save(); g.rotate(i*2.08+.3);
      g.beginPath();
      g.moveTo(-25,22); g.bezierCurveTo(-43,4,-18,-25,8,-24);
      g.bezierCurveTo(24,-23,29,-30,27,-39);
      g.strokeStyle = '#351b34'; g.lineWidth = 8; g.stroke();
      g.strokeStyle = i === 0 ? '#986079' : '#82506c'; g.lineWidth = 4; g.stroke();
      for (const [x,y,angle] of [[-26,6,-1.1],[-17,-16,-.65],[5,-25,-.05]]) {
        g.save(); g.translate(x,y); g.rotate(angle);
        g.beginPath(); g.moveTo(-4,2); g.quadraticCurveTo(0,-3,2,-14);
        g.quadraticCurveTo(7,-5,4,1); g.closePath();
        g.fillStyle = '#f9a99b'; g.fill(); g.restore();
      }
      g.restore();
    }
    for (const [x,y,r] of [[0,-5,5],[8,1,4.5],[-6,3,4]]) {
      g.beginPath(); g.arc(x,y,r,0,TAU);
      g.fillStyle = '#b33e61'; g.fill();
      g.beginPath(); g.arc(x-1.2,y-1.5,1.2,0,TAU); g.fillStyle='#ffd4a9'; g.fill();
    }
  }

  function glow(g,x,y,r,inner,outer) {
    const halo=g.createRadialGradient(x,y,0,x,y,r);
    halo.addColorStop(0,inner);halo.addColorStop(1,outer);
    g.fillStyle=halo;g.fillRect(x-r,y-r,2*r,2*r);
  }

  function ellipseRim(g,rx,ry,color,weight) {
    g.beginPath();g.ellipse(0,0,rx,ry,0,0,TAU);
    g.strokeStyle=color;g.lineWidth=weight;g.stroke();
  }

  function firefly(g,x,y,size,t) {
    g.save();g.translate(x,y);g.scale(size,size);
    const wing=Math.sin(t*19)*.28;
    for(const side of [-1,1]) {
      g.beginPath();g.ellipse(side*3.8,-2.2,4.8,2.1,side*(-.5+wing),0,TAU);
      g.fillStyle='#d9fff1';g.fill();
    }
    g.fillStyle='#3e4637';g.beginPath();g.ellipse(0,-1.3,1.9,3.1,.15,0,TAU);g.fill();
    g.fillStyle='#e6ff88';g.beginPath();g.ellipse(0,2,2.4,3.1,.15,0,TAU);g.fill();
    g.restore();
  }

  function lanternArt(g) {
    g.lineCap=g.lineJoin='round';
    ellipseRim(g,23,38,'#352c32',6.5);
    const wood=g.createLinearGradient(-25,0,25,0);
    wood.addColorStop(0,'#ead09a');wood.addColorStop(.35,'#906743');
    wood.addColorStop(.7,'#674f43');wood.addColorStop(1,'#d5ac71');
    ellipseRim(g,23,38,wood,3.5);ellipseRim(g,20.7,35.7,'#e8cf9e',.75);
    for(let i=0;i<16;i++) {
      const a=i*TAU/16,x=23*Math.cos(a),y=38*Math.sin(a);
      g.save();g.translate(x,y);g.rotate(a+.72);
      g.fillStyle=i%2?'#839d6b':'#afc878';g.beginPath();g.ellipse(2.5,0,4.5,1.8,0,0,TAU);g.fill();g.restore();
    }
    glow(g,0,-37,14,'#ffeaaa95','#ffde7400');
    g.fillStyle='#5a432e';g.beginPath();g.moveTo(-5,-34);g.lineTo(-4,-42);g.lineTo(0,-46);g.lineTo(4,-42);g.lineTo(5,-34);g.closePath();g.fill();
    g.fillStyle='#ffe9a4';g.beginPath();g.moveTo(-3.8,-39);g.lineTo(3.8,-39);g.lineTo(2.5,-33.5);g.lineTo(0,-31.5);g.lineTo(-2.7,-34);g.closePath();g.fill();
    g.strokeStyle='#b98950';g.lineWidth=1;g.beginPath();g.moveTo(0,-39);g.lineTo(0,-31.5);g.stroke();
  }

  function cocoonArt(g) {
    g.lineCap=g.lineJoin='round';
    glow(g,0,2,44,'#bad95c77','#bdd96800');
    const core=g.createRadialGradient(-2,2,1,0,2,23);
    core.addColorStop(0,'#ffe99c');core.addColorStop(.42,'#98c768');core.addColorStop(1,'#4c5656');
    g.fillStyle=core;g.beginPath();g.ellipse(0,2,18,25,-.12,0,TAU);g.fill();
    firefly(g,0,1,1.45,0);
    for(let i=0;i<3;i++) {
      g.save();g.rotate((i-1)*.64);
      g.beginPath();g.moveTo(-5,29);g.bezierCurveTo(-29,15,-25,-19,4,-30);g.quadraticCurveTo(17,-35,18,-42);
      g.strokeStyle='#3b2c43';g.lineWidth=5.5;g.stroke();
      g.strokeStyle=i===1?'#c38b9f':'#936d87';g.lineWidth=2.4;g.stroke();
      for(const [x,y] of [[-18,6],[-14,-15],[6,-31]]) {
        g.fillStyle='#f1b79c';g.beginPath();g.moveTo(x,y);g.lineTo(x-7,y-9);g.lineTo(x+2,y-3);g.closePath();g.fill();
      }
      g.restore();
    }
    g.beginPath();g.moveTo(9,-23);g.quadraticCurveTo(27,-12,17,5);g.quadraticCurveTo(12,19,2,26);
    g.strokeStyle='#785a73';g.lineWidth=3.5;g.stroke();
  }

  function starGateArt(g) {
    g.lineJoin=g.lineCap='round';
    ellipseRim(g,24,38,'#6e97ca5c',5);
    ellipseRim(g,24,38,'#b3e3fd',1.1);
    const points=[];
    for(let i=0;i<12;i++) {
      const a=i*TAU/12-Math.PI/2;
      points.push([Math.cos(a)*25,Math.sin(a)*39]);
    }
    g.beginPath();
    points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
    g.closePath();g.strokeStyle='#b7c9ff';g.lineWidth=.9;g.stroke();
    points.forEach(([x,y],i)=>{
      g.fillStyle=i%3===0?'#ffe9ab':'#d7f6ff';
      twinkle(g,x,y,i%3===0?5.2:2.6);
    });
    for(const side of [-1,1]) {
      g.save();g.translate(side*24,0);g.rotate(side*.17);
      g.beginPath();g.moveTo(0,-7);g.quadraticCurveTo(side*7,0,0,7);g.quadraticCurveTo(side*2,0,0,-7);
      g.fillStyle='#e3c38b';g.fill();g.restore();
    }
  }

  function homeArt(g) {
    // A warm hollow in a living tree. The transparent edges let the orchard show through.
    g.lineCap = g.lineJoin = 'round';
    const bark=g.createLinearGradient(-42,0,40,0);
    bark.addColorStop(0,'#32212a'); bark.addColorStop(.45,'#8d6042'); bark.addColorStop(1,'#3c3433');
    g.fillStyle=bark;
    g.beginPath(); g.moveTo(-39,54);
    g.bezierCurveTo(-16,25,-36,-17,-28,-53); g.lineTo(5,-55);
    g.bezierCurveTo(-2,-43,10,-29,17,-39); g.lineTo(32,-54); g.lineTo(47,-54);
    g.bezierCurveTo(33,-30,26,-22,30,0); g.quadraticCurveTo(34,31,48,54);
    g.closePath(); g.fill();
    for(let i=0;i<6;i++) {
      g.beginPath(); const x=-25+i*10;
      g.moveTo(x-8,54); g.bezierCurveTo(x+5,34,x-9,12,x,-4); g.quadraticCurveTo(x+6,-25,x-2,-45);
      g.lineWidth=1.6; g.strokeStyle=i%2?'#ad7953':'#493535'; g.stroke();
    }
    g.beginPath(); g.ellipse(-1,1,21,28,-.09,0,TAU); g.fillStyle='#342921'; g.fill();
    const light=g.createRadialGradient(-6,2,0,-1,3,23);
    light.addColorStop(0,'#ffd881');light.addColorStop(.67,'#dc9847');light.addColorStop(1,'#875831');
    g.beginPath();g.ellipse(-1,3,16,22,-.09,0,TAU);g.fillStyle=light;g.fill();
    g.beginPath();g.moveTo(-20,25);g.lineTo(-30,23);g.quadraticCurveTo(-32,-1,-25,-14);g.lineTo(-16,-12);g.closePath();
    g.fillStyle='#b5824a';g.fill();g.strokeStyle='#54332b';g.lineWidth=1.3;g.stroke();
    g.beginPath();g.moveTo(-43,25);g.quadraticCurveTo(-8,31,34,24);g.quadraticCurveTo(28,39,-41,33);g.closePath();
    g.fillStyle='#925e3b';g.fill();g.strokeStyle='#4c4235';g.stroke();
    g.beginPath();g.moveTo(-42,25);g.quadraticCurveTo(-5,29,33,24);g.strokeStyle='#a4ad59';g.lineWidth=3;g.stroke();
    for(const [x,y,r] of [[-32,-37,13],[-17,-45,14],[1,-52,14],[24,-46,13],[39,-37,9]]) {
      g.beginPath();g.ellipse(x,y,r,r*.58,-.35,0,TAU);g.fillStyle='#557347';g.fill();
      g.beginPath();g.ellipse(x-2,y-3,r*.8,r*.32,-.35,0,TAU);g.fillStyle='#7f9859';g.fill();
    }
    g.beginPath();g.moveTo(22,-13);g.lineTo(22,-6);g.strokeStyle='#453c2a';g.lineWidth=1.6;g.stroke();
    g.beginPath();g.ellipse(22,-3,3,4,0,0,TAU);g.fillStyle='#fff2a0';g.fill();
  }

  function layout() {
    const dragon = clamp(Math.min(width * .19, height * .19), 40, 94);
    const top = Math.min(height*.27, Math.max(dragon*.68+11, height*.16, 64));
    const bottom = height-Math.min(height*.29, Math.max(dragon*.7+17, height*.16, 74));
    return {
      dragon, top, bottom, neutral:width*.25,
      speed:clamp(Math.min(width*.44,height*.44),105,250)*stages[state.stage].pace
    };
  }

  function measure() {
    if (!canvas) return;
    const box=canvas.getBoundingClientRect();
    const w=Math.max(1,box.width), h=Math.max(1,box.height);
    const ratio=Math.min(window.devicePixelRatio||1,2);
    if (w===width && h===height && ratio===dpr) return;
    width=w; height=h; dpr=ratio;
    canvas.width=Math.round(w*ratio); canvas.height=Math.round(h*ratio);
    if (state && !state.live) paint();
  }

  function hud(force=false) {
    const s=state, stage=stages[s.stage];
    const progress=clamp(s.distance/stage.length,0,1);
    const missing=Math.max(0,stage.goal-s.apples);
    const hint=s.phase==='forage'
      ? 'The hollow is near! Gather '+missing+' more '+(missing===1?'apple.':'apples.')
      : s.phase==='return' ? 'Welcome home!'
      : s.bannerUntil>s.time ? 'Checkpoint · '+stage.legs[s.leg][0]+' · Moonburst ready'
      : s.time<3.6 ? 'Follow the apples. Swing or dodge the thorns!'
      : s.cueEnds>s.time ? feats[s.stage].cue : '';
    const key=[s.apples,s.hearts,Math.floor(progress*100),s.phase,s.score,s.combo,s.sigils,
      Math.floor(s.burstCharge*50),s.burstLeft>0,s.cleared,s.dodged,s.leg,hint].join('/');
    if (!force && key===s.hudKey) return;
    s.hudKey=key;
    callbacks.onHud?.({apples:s.apples,goal:stage.goal,hearts:s.hearts,progress,stageIndex:s.stage,
      hint,phase:s.phase,sigils:s.sigils,burstCharge:s.burstCharge,burstActive:s.burstLeft>0,
      combo:s.combo,score:s.score,leg:s.leg,sector:stage.legs[s.leg][0],cleared:s.cleared,dodged:s.dodged});
  }

  function waveLane(i,stage) {
    if(stage===0) return .51+.29*Math.sin(i*.55-.4);
    if(stage===1) return .52+.22*Math.sin(i*.76)+.12*Math.sin(i*.29+1.3);
    return .5+.26*Math.sin(i*.65-1)+.13*Math.sin(i*.32+2);
  }

  function addApple(s,time,lane,gold) {
    s.objects.push({type:gold?'gold':'apple',time,lane,seed:time*2.4,dead:false});
  }
  function buildCourse(s) {
    const stage=stages[s.stage], span=stage.length/3;
    const path=[{time:0,lane:.5}];
    const place=(type,time,lane,extra={})=>{
      const o={type,time,lane,seed:time*2.4,dead:false,...extra};
      s.objects.push(o);return o;
    };
    for(const [leg,[,pattern]] of stage.legs.entries()){
      const base=leg*span, events=pattern.split(' ');
      const start=base+(leg?2.8:3.25), end=base+span-2.8;
      for(const [i,token] of events.entries()){
        const time=lerp(start,end,i/(events.length-1));
        let lane=parseInt(token,10)/100;
        const choice=token.slice(-1), sign=lane<.5?1:-1;
        if(choice==='f'){
          // Keep an empty approach to each optional mission, even in the final leg.
          lane=feats[s.stage].lanes[leg];
          place(feats[s.stage].type,time,lane,{feat:true,done:false,cued:false});
        }else if(choice==='d'){
          for(const side of [-1,1]){
            place('thorn',time,lane+side*.326,{hazard:side<0?'pod':'briar',pair:side,opening:lane});
          }
        }else{
          // Center crossings force a change in altitude even on tall screens.
          const crossing=choice==='c'||choice==='s';
          const kind={p:'pod',b:'briar',m:'moth',c:'briar',s:'pod'}[choice];
          const offset=kind==='moth'?.41:.34;
          place('thorn',time,crossing?.5:lane+sign*offset,{hazard:kind,opening:lane});
        }
        path.push({time,lane});
      }
      if(leg<2){
        const time=base+span;
        path.push({time,lane:.5});
        place('flower',time,.5);
      }
    }
    path.push({time:stage.length,lane:.5});
    // A smooth, continuous line avoids leading the player into a hazard.
    let segment=1;
    for(let i=0,time=1.15;time<stage.length-.6;i++,time+=.96){
      while(path[segment].time<time)segment++;
      const a=path[segment-1],b=path[segment];
      if(Math.abs(time-a.time)<.64||Math.abs(time-b.time)<.64){
        const point=time-a.time<b.time-time?a:b;
        if(s.objects.some(o=>o.time===point.time&&(o.feat||o.type==='flower')))continue;
      }
      const lane=lerp(a.lane,b.lane,ease((time-a.time)/(b.time-a.time)));
      addApple(s,time,lane,i%9===5);
    }
    s.objects.sort((a,b)=>a.time-b.time);
  }

  function checkpoint(s,leg){
    // Snapshot only the open course and earned credit. No HUD, effects, or
    // recursive saves. A retry rolls back every pickup after the checkpoint.
    const rest=s.objects.filter(o=>o.time>s.distance&&!o.dead).map(o=>({...o,magnet:null}));
    s.anchor={leg,distance:s.distance,time:s.time,apples:s.apples,score:s.score,
      sigils:s.sigils,cleared:s.cleared,dodged:s.dodged,maxCombo:s.maxCombo,objects:rest,
      friends:s.friends.map(f=>({...f}))};
    s.leg=leg;
    s.bannerUntil=s.time+2.5;
    s.burstCharge=1;
    callbacks.onSound?.('gate');
  }
  function retry(){
    const s=state, cp=s?.anchor;
    if(!cp||s.live||s.phase!=='flight'||s.hearts>0)return false;
    releaseKeys();
    Object.assign(s,cp,{live:true,paused:false,px:.25,tx:.25,py:.5,ty:.5,bank:0,
      objects:cp.objects.map(o=>({...o})),friends:cp.friends.map(f=>({...f})),
      hearts:3,swing:0,shield:1.45,cooldown:0,shake:0,combo:0,comboLeft:0,
      burstCharge:1,burstLeft:0,particles:[],labels:[],ripples:[],trail:0,
      cueEnds:0,bannerUntil:cp.time+1.6,hudKey:''});
    last=0;hud(true);callbacks.onSound?.('start');frame=requestAnimationFrame(tick);
    return true;
  }
  function releaseKeys() { held.clear(); drag=null; }
  function start(stageIndex=0, mode='easy', flicker=false) {
    if(!canvas) throw new Error('Call HollowGame.init(canvas, callbacks) before start.');
    stop();
    const stage=clamp(Math.floor(Number(stageIndex)||0),0,stages.length-1);
    state={
      stage,flicker,mode:mode==='adventure'?'adventure':'easy',live:true,paused:false,phase:'flight',
      distance:0,time:0,px:.25,py:.5,tx:.25,ty:.5,bank:0,apples:0,hearts:3,
      swing:0,cooldown:0,shield:0,shake:0,trail:0,objects:[],particles:[],labels:[],
      leg:0,cleared:0,dodged:0,anchor:null,bannerUntil:0,score:0,combo:0,maxCombo:0,comboLeft:0,sigils:0,cueEnds:3.15,
      burstCharge:1,burstLeft:0,ripples:[],friends:[],
      homeT:0,nextExtra:stages[stage].length+.9,extraCount:0,hudKey:''
    };
    buildCourse(state); measure(); hud(true);
    callbacks.onSound?.('start'); last=0; frame=requestAnimationFrame(tick);
  }
  function stop() {
    cancelAnimationFrame(frame); frame=0; releaseKeys();
    if(state) { state.live=false; state.paused=false; }
  }
  function pause() {
    if(!state?.live || state.paused) return;
    state.paused=true; cancelAnimationFrame(frame); frame=0; releaseKeys();
  }
  function resume() {
    if(!state?.live || !state.paused) return;
    state.paused=false; last=0; frame=requestAnimationFrame(tick);
  }
  function end(won,reason) {
    const s=state;
    stop();
    callbacks.onEnd?.({won,apples:s.apples,stageIndex:s.stage,mode:s.mode,reason,
      sigils:s.sigils,score:s.score,maxCombo:s.maxCombo,cleared:s.cleared,dodged:s.dodged,checkpoint:s.anchor?.leg||0});
  }
  function slash() {
    if(!state?.live||state.paused||state.cooldown>0||state.phase==='return') return;
    state.swing=.34; state.cooldown=.44;
    callbacks.onSound?.('slash');
  }
  function ripple(s,p,r,color) {
    s.ripples.push({x:p.x/width,y:p.y/height,r,color,life:.54});
  }
  function burst() {
    const s=state;
    if(!s?.live || s.paused || s.phase==='return' || s.burstCharge<1 || s.burstLeft>0) return false;
    s.burstLeft=burstDuration; s.burstCharge=0;
    const l=layout(), p=playerPos(s,l);
    ripple(s,p,l.dragon*2.45,'#c3feff');
    puff(p.x,p.y,30,'#caeaff',l.dragon*1.65);
    callbacks.onSound?.('burst');hud(true);
    return true;
  }
  function playerPos(s,l) {
    return {x:s.px*width,y:lerp(l.top,l.bottom,s.py)};
  }
  function objectPos(o,s,l) {
    if(o.magnet) return {x:o.magnet.x*width,y:o.magnet.y*height};
    let lane=o.lane;
    const phase=s.time*1.7+o.seed;
    let sway=0;
    if(o.hazard==='moth')lane+=.122*Math.sin(phase*1.4);
    if(o.hazard==='pod'){
      sway=l.dragon*.48*Math.sin(phase);
      lane-=.018*Math.pow(Math.sin(phase),2);
    }
    if(o.type==='gate') lane+=.145*Math.sin(s.time*1.65+o.seed);
    else if(o.type!=='lantern') lane+=(o.type==='thorn' ? .019 : .011)*Math.sin(s.time*2.1+o.seed);
    return {
      x:l.neutral+(o.time-s.distance)*l.speed+sway,
      y:lerp(l.top,l.bottom,lane)
    };
  }
  function magnetize(o,p,player,l,dt) {
    const reach=clamp(l.dragon*2.8,115,245);
    if(!o.magnet && state.burstLeft>0 && Math.hypot(p.x-player.x,p.y-player.y)<reach) {
      o.magnet={x:p.x/width,y:p.y/height,fromX:p.x/width,fromY:p.y/height,t:0};
    }
    const m=o.magnet;
    if(!m) return p;
    m.t=Math.min(1,m.t+dt/.46);
    const k=ease(m.t);
    m.x=lerp(m.fromX,player.x/width,k);
    m.y=lerp(m.fromY,player.y/height,k)-Math.sin(m.t*Math.PI)*l.dragon*.24/height;
    return {x:m.x*width,y:m.y*height};
  }
  function puff(x,y,count,color,power) {
    const p=state.particles;
    for(let i=0;i<count && p.length<190;i++) {
      const a=Math.random()*TAU, speed=(.35+Math.random()*.8)*power;
      const life=.26+Math.random()*.45;
      p.push({x:x/width,y:y/height,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed-12,
        life,max:life,r:1+Math.random()*2.5,color,star:i%4===0});
    }
  }
  function note(x,y,text,color) {
    state.labels.push({x:x/width,y:y/height,text,color,life:.74});
  }
  function collect(o,p,l) {
    const gold=o.type==='gold', qty=gold?3:1, s=state;
    o.dead=true; s.apples+=qty;
    s.combo++;s.comboLeft=comboWindow;s.maxCombo=Math.max(s.maxCombo,s.combo);
    s.score+=qty*10*Math.min(4,1+Math.floor(s.combo/3));
    puff(p.x,p.y,gold?25:12,gold?'#ffda68':'#ffdcb0',l.dragon*(gold?1.05:.74));
    note(p.x,p.y-l.dragon*.16,'+'+qty,gold?'#ffdf71':'#fff2d6');
    callbacks.onSound?.(gold?'gold':'apple');
    if(s.combo===3||s.combo===6||s.combo===9) {
      ripple(s,p,l.dragon*.65,'#ffeab1');
      callbacks.onSound?.('combo');
    }
  }

  function touchFeat(o,p,l,dx,dy,withinSwing) {
    if(o.done) return;
    const s=state;
    if(!o.cued && dx>=0 && dx<Math.min(width*.82,l.speed*2.15)) {
      o.cued=true;
      s.cueEnds=Math.max(s.cueEnds,s.time+1.75);
    }
    const rescue=o.type==='cocoon';
    const aligned=Math.abs(dx)<l.dragon*.28 && Math.abs(dy)<l.dragon*(o.type==='gate'?.57:.66);
    if(rescue ? !withinSwing : !aligned) return;
    o.done=true;o.litAt=s.time;s.sigils++;s.score+=120;
    const color=feats[s.stage].color;
    puff(p.x,p.y,28,color,l.dragon*1.42);
    ripple(s,p,l.dragon*1.38,color);
    if(rescue) {
      o.dead=true;
      s.friends.push({x:p.x/width,y:p.y/height,t:0,seed:s.sigils*1.4});
    }
    const label=rescue?'Firefly free!':o.type==='gate'?'Star caught!':'Lantern lit!';
    note(p.x,Math.max(24,p.y-l.dragon*.50),label,color);
    callbacks.onSound?.(rescue?'rescue':'gate');
  }

  function homeCenter(l) {
    const size=Math.min(width*.53,Math.max(134,height*.48),315);
    return {size,x:width-size*.36,y:lerp(l.top,l.bottom,.49)};
  }
  function beginReturn(s) {
    if(s.phase==='return') return;
    s.phase='return';s.homeT=0;s.homeStartX=s.px;s.homeStartY=s.py;
    s.swing=0;s.burstLeft=0;releaseKeys(); callbacks.onSound?.('home'); hud(true);
  }

  function step(dt) {
    const s=state,l=layout(),stage=stages[s.stage];
    s.time+=dt;
    s.shield=Math.max(0,s.shield-dt); s.shake=Math.max(0,s.shake-dt);
    s.swing=Math.max(0,s.swing-dt);s.cooldown=Math.max(0,s.cooldown-dt);
    if(s.burstLeft>0) s.burstLeft=Math.max(0,s.burstLeft-dt);
    else if(s.phase!=='return') s.burstCharge=Math.min(1,s.burstCharge+dt/rechargeTime);
    s.comboLeft=Math.max(0,s.comboLeft-dt);
    if(!s.comboLeft) s.combo=0;
    const beforeY=s.py;
    if(s.phase==='return') {
      s.homeT+=dt;
      const go=ease(clamp((s.homeT-.14)/1.62,0,1)), home=homeCenter(l);
      s.px=lerp(s.homeStartX,(home.x-home.size*.13)/width,go);
      s.py=lerp(s.homeStartY,(home.y+home.size*.15-l.top)/(l.bottom-l.top),go);
      s.distance+=dt*.10*(1-go);
    } else {
      s.distance+=dt;
      const hx=(held.has('ArrowRight')||held.has('d')?1:0)-(held.has('ArrowLeft')||held.has('a')?1:0);
      const hy=(held.has('ArrowDown')||held.has('s')?1:0)-(held.has('ArrowUp')||held.has('w')?1:0);
      const v=Math.max(260,Math.min(540,Math.max(width*.65,height*.88)));
      const diag = hx && hy ? Math.SQRT1_2 : 1;
      s.tx=clamp(s.tx+hx*dt*v*diag/width,l.dragon*.48/width,1-l.dragon*.57/width);
      s.ty=clamp(s.ty+hy*dt*v*diag/(l.bottom-l.top),0,1);
      const smooth=1-Math.exp(-15*dt);
      s.px=lerp(s.px,s.tx,smooth);s.py=lerp(s.py,s.ty,smooth);
    }
    const bankTarget=clamp((s.py-beforeY)/Math.max(dt,.005)*1.4,-1,1);
    s.bank=lerp(s.bank,bankTarget,1-Math.exp(-8*dt));
    const player=playerPos(s,l);
    s.trail-=dt;
    if(s.trail<=0 && s.phase!=='return') {
      s.trail=.07;
      const life=.35+Math.random()*.18;
      s.particles.push({x:(player.x-l.dragon*.35)/width,y:(player.y+(Math.random()-.5)*l.dragon*.14)/height,
        vx:-l.speed*.37,vy:(Math.random()-.5)*11,life,max:life,r:1+Math.random()*1.7,color:'#d2ea98',star:false});
    }
    for(const p of s.particles) {p.life-=dt;p.x+=p.vx*dt/width;p.y+=p.vy*dt/height;p.vy+=23*dt;}
    s.particles=s.particles.filter(p=>p.life>0);
    for(const n of s.labels) {n.life-=dt;n.y-=dt*38/height;}
    s.labels=s.labels.filter(n=>n.life>0);
    for(const r of s.ripples) r.life-=dt;
    s.ripples=s.ripples.filter(r=>r.life>0);
    for(const f of s.friends) {
      f.t+=dt;
      const x=player.x-l.dragon*(.65+f.seed*.085)+Math.cos(s.time*2.7+f.seed)*l.dragon*.19;
      const y=player.y-l.dragon*.2+Math.sin(s.time*3.6+f.seed*2)*l.dragon*.25;
      const follow=1-Math.exp(-dt*3.8);
      f.x=lerp(f.x,x/width,follow);f.y=lerp(f.y,y/height,follow);
    }
    if(s.phase==='return') {
      if(s.homeT>=2.0) {end(true,'home');return;}
    } else {
      for(const o of s.objects) {
        if(o.dead) continue;
        if(o.time>s.distance+(width-l.neutral+l.dragon*1.6)/l.speed)break;
        let p=objectPos(o,s,l);
        if(p.x< -l.dragon) {o.dead=true;continue;}
        if(p.x>width+l.dragon) continue;
        if(o.type==='apple'||o.type==='gold') p=magnetize(o,p,player,l,dt);
        const dx=p.x-player.x,dy=p.y-player.y;
        const withinSwing=s.swing>0 && dx> -l.dragon*.37 && dx<l.dragon*1.52 && Math.abs(dy)<l.dragon*.89;
        if(o.feat) {touchFeat(o,p,l,dx,dy,withinSwing);continue;}
        if(o.type==='flower'){
          if(Math.hypot(dx,dy)<l.dragon*.72){
            o.dead=true;s.score+=75;
            const heal=s.mode==='adventure'&&s.hearts<3;
            if(heal)s.hearts++;
            s.burstCharge=1;
            note(p.x,p.y-l.dragon*.5,heal?'+1 heart':'+75','#c1ffe1');
            ripple(s,p,l.dragon*1.45,'#bfffc8');puff(p.x,p.y,18,'#ffb7d6',l.dragon);
            callbacks.onSound?.('rescue');
          }
          continue;
        }
        if(o.type!=='thorn') {
          if((dx/(l.dragon*.62))**2+(dy/(l.dragon*.52))**2<1) collect(o,p,l);
          continue;
        }
        if(o.passed)continue;
        if(dx < -l.dragon*.65){
          o.passed=true;
          if(!o.touched){s.dodged++;s.score+=10;}
          continue;
        }
        if(withinSwing) {
          o.dead=true;s.cleared++;s.score+=20;puff(p.x,p.y,20,'#eca3bc',l.dragon*1.2);puff(p.x,p.y,8,'#d6d88c',l.dragon*1.1);
          callbacks.onSound?.('cut');continue;
        }
        if(s.burstLeft>0 && Math.hypot(dx,dy)<l.dragon*.68) {
          o.dead=true;s.cleared++;s.score+=20;ripple(s,p,l.dragon*.72,'#bdefff');puff(p.x,p.y,18,'#b8e9ff',l.dragon);continue;
        }
        if((dx/(l.dragon*.5))**2+(dy/(l.dragon*.445))**2<1) {
          o.touched=true;
          if(s.mode==='easy'||s.shield>0){
            o.dead=true;puff(p.x,p.y,8,'#ffd99e',l.dragon*.7);continue;
          }
          o.dead=true;s.hearts--;s.shield=1.65;s.shake=.24;s.combo=0;s.comboLeft=0;
          puff(player.x,player.y,18,'#ffb2a3',l.dragon*.95);callbacks.onSound?.('hit');
          if(s.hearts<=0) {hud(true);paint();end(false,'brambles');return;}
        }
      }
      s.objects=s.objects.filter(o=>!o.dead);
      if(s.leg<2&&s.distance>=(s.leg+1)*stage.length/3)checkpoint(s,s.leg+1);
      if(s.distance>=stage.length) {
        if(s.apples>=stage.goal) beginReturn(s);
        else {
          s.phase='forage';
          while(s.nextExtra<s.distance+(width-l.neutral)/l.speed+1.5) {
            addApple(s,s.nextExtra,waveLane(s.extraCount,s.stage),s.extraCount%5===2);
            s.nextExtra+=.91;s.extraCount++;
          }
        }
      }
    }
    hud();
  }

  function twinkle(g,x,y,r) {
    g.beginPath();g.moveTo(x,y-r);g.quadraticCurveTo(x+r*.19,y-r*.18,x+r,y);
    g.quadraticCurveTo(x+r*.19,y+r*.17,x,y+r);g.quadraticCurveTo(x-r*.18,y+r*.18,x-r,y);
    g.quadraticCurveTo(x-r*.18,y-r*.18,x,y-r);g.fill();
  }
  function drawFeat(o,p,s,l) {
    const size=l.dragon*(o.type==='cocoon'?1.32:1.84), color=feats[s.stage].color;
    ctx.save();ctx.translate(p.x,p.y);
    // Ahead of each opening, a short trail shows its approach and the canopy gate's motion.
    if(!o.done) {
      ctx.fillStyle=color;
      for(let i=1;i<=4;i++) {
        const gap=l.dragon*(.19+i*.24), delay=gap/l.speed;
        const y=o.type==='gate'
          ? .145*(l.bottom-l.top)*(Math.sin((s.time+delay)*1.65+o.seed)-Math.sin(s.time*1.65+o.seed))
          : Math.sin(s.time*2+o.seed+i*.7)*l.dragon*.035;
        ctx.globalAlpha=(1-i*.15)*.8;
        twinkle(ctx,-gap,y,clamp(l.dragon*.048,1.8,4.2)*(1-.07*i));
      }
      ctx.globalAlpha=1;
    }
    ctx.drawImage(art[o.type],-size/2,-size/2,size,size);
    if(o.type==='cocoon') {
      ctx.fillStyle='#eaffb3';ctx.globalAlpha=.5+.45*Math.sin(s.time*5+o.seed);
      twinkle(ctx,0,size*.045,size*.057);
    } else {
      const rx=size*.21,ry=size*.34;
      if(o.done) {
        const fade=clamp(1-(s.time-o.litAt)/1.6,.2,1);
        ctx.globalAlpha=fade;
        ellipseRim(ctx,rx,ry,color,Math.max(2,l.dragon*.042));
        glow(ctx,0,-ry,l.dragon*.5,o.type==='gate'?'#c9edffaa':'#ffe098b5',
          o.type==='gate'?'#c9edff00':'#ffe09800');
      } else {
        ctx.fillStyle=color;
        const phase=s.time*(o.type==='gate'?2.9:1.7)+o.seed;
        for(const a of [phase,phase+Math.PI])
          twinkle(ctx,Math.cos(a)*rx,Math.sin(a)*ry,clamp(l.dragon*.052,2,5));
      }
    }
    ctx.restore();
  }
  function drawHazard(o,p,s,l) {
    const r=l.dragon*(o.type==='flower'?.42:.454);
    const warning=p.x>width*s.px&&p.x-width*s.px<l.speed*.98;
    const a=s.time*1.7+o.seed;
    // A thin vine indicates the pendulum. Only the spiked fruit can hurt.
    if(o.hazard==='pod'){
      const pivot=l.neutral+(o.time-s.distance)*l.speed;
      ctx.save();ctx.lineCap='round';
      ctx.beginPath();ctx.moveTo(pivot,-12);
      ctx.quadraticCurveTo(pivot,p.y*.62,p.x,p.y-r*.38);
      ctx.strokeStyle='#272434aa';ctx.lineWidth=4;ctx.stroke();
      ctx.lineWidth=1.4;ctx.strokeStyle='#d7c48b';ctx.stroke();
      ctx.translate(p.x,p.y-r*.94);ctx.rotate(-.64+.14*Math.sin(a));
      ctx.beginPath();ctx.ellipse(r*.18,0,r*.35,r*.118,0,0,TAU);ctx.fillStyle='#b2c970';ctx.fill();ctx.restore();
    }
    if(o.hazard==='briar'){
      const gap=o.opening>o.lane?-1:1;
      ctx.save();ctx.translate(p.x,p.y);ctx.scale(1,gap);
      ctx.beginPath();ctx.moveTo(0,r*.3);
      ctx.bezierCurveTo(r*.16,r*.85,-r*.33,r*1.02,r*.25,r*1.56);
      ctx.strokeStyle='#29233ad9';ctx.lineWidth=r*.2;ctx.stroke();
      ctx.strokeStyle='#9dcd7c';ctx.lineWidth=r*.082;ctx.stroke();
      ctx.restore();
    }
    if(o.pair===-1){
      // Light the clear passage between the two moving ends.
      const x=l.neutral+(o.time-s.distance)*l.speed,y=lerp(l.top,l.bottom,o.opening);
      ctx.save();ctx.translate(x,y);ctx.lineJoin='round';ctx.lineCap='round';
      ctx.globalAlpha=warning?.97:.65;
      for(let k=0;k<2;k++){
        const n=-r*(1.42-k*.32);
        ctx.beginPath();ctx.moveTo(n,-r*.22);ctx.lineTo(n+r*.18,0);ctx.lineTo(n,r*.22);
        ctx.strokeStyle='#103f3b';ctx.lineWidth=4.6;ctx.stroke();
        ctx.strokeStyle='#baffea';ctx.lineWidth=2.3;ctx.stroke();
      }
      ctx.restore();
    }
    const kind=o.hazard||'flower';
    if(window.HollowHazards)window.HollowHazards.draw(ctx,kind,p.x,p.y,r,s.time,s.stage,.14*Math.sin(a),warning);
    else ctx.drawImage(art[kind==='flower'?'gold':'thorn'],p.x-r,p.y-r,r*2,r*2);
  }

  function drawObjects(s,l) {
    for(const o of s.objects) {
      if(o.dead) continue;
      if(o.time>s.distance+(width-l.neutral+l.dragon*1.6)/l.speed)break;
      const p=objectPos(o,s,l);
      if(p.x< -65||p.x>width+65) continue;
      if(o.feat) {drawFeat(o,p,s,l);continue;}
      if(o.hazard||o.type==='flower'){
        if(o.passed){ctx.save();ctx.globalAlpha=.45;}
        drawHazard(o,p,s,l);
        if(o.passed)ctx.restore();
        continue;
      }
      const thorn=o.type==='thorn',gold=o.type==='gold';
      const size = l.dragon * (thorn ? .92 : gold ? .91 : .74);
      ctx.save();ctx.translate(p.x,p.y);
      ctx.rotate(thorn ? .19 * Math.sin(s.time * .95 + o.seed) : .075 * Math.sin(s.time * 2.2 + o.seed));
      ctx.drawImage(window.HollowFlightArt?.get(o.type)||art[o.type],-size/2,-size/2,size,size);
      if(gold) {
        ctx.fillStyle='#fff0a4';
        for(let j=0;j<2;j++) {
          const a=s.time*1.6+o.seed+j*Math.PI;
          twinkle(ctx,Math.cos(a)*size*.38,Math.sin(a)*size*.36,1.7+1.8*(.5+.5*Math.sin(a*2.5)));
        }
      }
      ctx.restore();
    }
  }

  function burstAura(s,l,p) {
    const power=clamp(s.burstLeft/.35,0,1);
    if(!power) return;
    ctx.save();ctx.translate(p.x,p.y);
    ctx.globalAlpha=.8*power;
    const radius=l.dragon*(.79+.035*Math.sin(s.time*7));
    const rim=ctx.createRadialGradient(0,0,radius*.22,0,0,radius);
    rim.addColorStop(0,'#9eeaff00');rim.addColorStop(.72,'#8ae3fa0b');
    rim.addColorStop(.94,'#c8fcff42');rim.addColorStop(1,'#ddfaff05');
    ctx.fillStyle=rim;ctx.beginPath();ctx.arc(0,0,radius,0,TAU);ctx.fill();
    ctx.lineCap='round';
    for(let i=0;i<3;i++) {
      const a=s.time*2.25+i*TAU/3;
      ctx.strokeStyle=i===1?'#f4e9b7':'#aeeaff';ctx.lineWidth=i===1?1.4:2;
      ctx.beginPath();ctx.arc(0,0,radius,a,a+.82);ctx.stroke();
      ctx.fillStyle='#edfcff';twinkle(ctx,Math.cos(a)*radius,Math.sin(a)*radius,3.2);
    }
    ctx.restore();
  }
  function swordArc(s,l,p) {
    if(s.swing<=0) return;
    const k=1-s.swing/.34, radius=l.dragon*(.55+.21*k);
    const a=-1.5+2.35*k;
    ctx.save();ctx.translate(p.x+l.dragon*.18,p.y);
    ctx.lineCap='round';
    ctx.beginPath();ctx.arc(0,0,radius,a-1.18,a);
    ctx.lineWidth=Math.max(3,l.dragon*.085);ctx.strokeStyle='rgba(249,205,96,'+(.66*(1-k))+')';ctx.stroke();
    ctx.beginPath();ctx.arc(0,0,radius+1,a-.83,a);
    ctx.lineWidth=Math.max(1.5,l.dragon*.033);ctx.strokeStyle='rgba(255,251,218,'+(1-k*.78)+')';ctx.stroke();ctx.restore();
  }

  function paint() {
    if(!ctx||!state||!width||!height) return;
    const s=state,l=layout(),p=playerPos(s,l);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,width,height);
    ctx.save();
    if(s.shake>0) ctx.translate(Math.sin(s.time*97)*s.shake*9,Math.sin(s.time*73)*s.shake*5);
    if(typeof window.drawHollowWorld==='function') window.drawHollowWorld(ctx,width,height,s.distance*l.speed,s.time,s.stage);
    else { ctx.fillStyle='#182935';ctx.fillRect(0,0,width,height); }
    const stage=stages[s.stage],home=homeCenter(l);
    const near=clamp((s.distance-stage.length+2.2)/2.2,0,1);
    if(near>0) {
      const tuck = s.phase === 'forage' ? .19 : 0;
      const x=home.x+home.size*(1.26*(1-ease(near))+tuck);
      ctx.drawImage(window.HollowFlightArt?.get('home')||art.home,x-home.size*.5,home.y-home.size*.5,home.size,home.size);
    }
    drawObjects(s,l);
    for(const r of s.ripples) {
      const progress=1-r.life/.54;
      ctx.save();ctx.globalAlpha=(1-progress)*.82;ctx.strokeStyle=r.color;ctx.lineWidth=3*(1-progress)+.5;
      ctx.beginPath();ctx.arc(r.x*width,r.y*height,r.r*(.1+.9*ease(progress)),0,TAU);ctx.stroke();ctx.restore();
    }
    for(const f of s.friends) {
      const x=f.x*width,y=f.y*height,scale=clamp(l.dragon*.012,.55,1.25);
      glow(ctx,x,y,13*scale,'#dfff88ac','#dfff8800');
      firefly(ctx,x,y,scale,s.time+f.seed);
    }
    burstAura(s,l,p);
    for(const spark of s.particles) {
      ctx.globalAlpha=clamp(spark.life/spark.max,0,1);
      ctx.fillStyle=spark.color;
      if(spark.star) twinkle(ctx,spark.x*width,spark.y*height,spark.r*1.5);
      else {ctx.beginPath();ctx.arc(spark.x*width,spark.y*height,spark.r,0,TAU);ctx.fill();}
    }
    ctx.globalAlpha=1;
    ctx.save();
    if(s.shield>0 && Math.floor(s.shield*12)%2===1) ctx.globalAlpha=.53;
    const landing=s.phase==='return'?ease(clamp((s.homeT-.5)/1.25,0,1)):0;
    const scale=1-.30*landing;
    if(s.flicker){
      const fx=p.x-l.dragon*.52+Math.cos(s.time*3)*7,fy=p.y-l.dragon*.32+Math.sin(s.time*4)*9;
      glow(ctx,fx,fy,16,'#ffed87bd','#ffed8700');ctx.fillStyle='#fffab0';ctx.beginPath();ctx.arc(fx,fy,3,0,Math.PI*2);ctx.fill();
    }
    if(typeof window.drawHollowDragon==='function')
      window.drawHollowDragon(ctx,p.x,p.y,l.dragon*scale,s.time,s.bank,s.swing>0?1-s.swing/.34:0,1,
        {burst:clamp(s.burstLeft/.35,0,1),land:landing,stage:s.stage});
    ctx.restore();
    swordArc(s,l,p);
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
    ctx.font='bold '+clamp(l.dragon*.25,15,23)+'px system-ui, sans-serif';ctx.lineWidth=3;
    for(const n of s.labels) {
      ctx.globalAlpha=clamp(n.life/.22,0,1);
      ctx.strokeStyle='#36263b';ctx.fillStyle=n.color;
      ctx.strokeText(n.text,n.x*width,n.y*height);ctx.fillText(n.text,n.x*width,n.y*height);
    }
    ctx.restore();
  }
  function tick(now) {
    const current=state;
    if(!current?.live||current.paused) return;
    measure();
    const dt=last?clamp((now-last)/1000,0,.05):1/60;
    last=now;step(dt);
    if(current!==state||!current.live||current.paused) return;
    paint();frame=requestAnimationFrame(tick);
  }

  function init(element, hooks={}) {
    stop();detach?.();
    canvas=element;ctx=canvas.getContext('2d');callbacks=hooks;state=null;
    width=height=0;canvas.style.touchAction='none';
    art={apple:sprite(g=>appleArt(g,false)),gold:sprite(g=>appleArt(g,true)),thorn:sprite(thornArt),home:sprite(homeArt),
      lantern:sprite(lanternArt),cocoon:sprite(cocoonArt),gate:sprite(starGateArt)};
    const ready=()=>state?.live&&!state.paused&&state.phase!=='return';
    const keyName=e=>e.key.length===1?e.key.toLowerCase():e.key;
    function key(e,down) {
      if(!ready()||e.ctrlKey||e.altKey||e.metaKey) return;
      const k=keyName(e);
      if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','w','a','s','d',' ','e'].includes(k)) return;
      e.preventDefault();
      if(k==='e') {if(down&&!e.repeat)burst();return;}
      if(k===' ') {if(down&&!e.repeat)slash();return;}
      if(down) held.add(k);else held.delete(k);
    }
    const keydown=e=>key(e,true),keyup=e=>key(e,false);
    function pointerdown(e) {
      if(!ready()||drag||e.button!==0) return;
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:0,start:performance.now()};
      try {canvas.setPointerCapture(e.pointerId);} catch {}
      e.preventDefault();
    }
    function pointermove(e) {
      if(!ready()||!drag||drag.id!==e.pointerId) return;
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y,l=layout();
      drag.x=e.clientX;drag.y=e.clientY;drag.moved+=Math.hypot(dx,dy);
      state.tx=clamp(state.tx+dx*1.28/width,l.dragon*.48/width,1-l.dragon*.57/width);
      state.ty=clamp(state.ty+dy*1.28/(l.bottom-l.top),0,1);e.preventDefault();
    }
    function pointerup(e) {
      if(!drag||drag.id!==e.pointerId) return;
      if(e.type==='pointerup'&&drag.moved<8&&performance.now()-drag.start<360)slash();
      drag=null;
    }
    window.addEventListener('keydown',keydown);window.addEventListener('keyup',keyup);
    window.addEventListener('blur',releaseKeys);window.addEventListener('resize',measure);
    canvas.addEventListener('pointerdown',pointerdown);canvas.addEventListener('pointermove',pointermove);
    canvas.addEventListener('pointerup',pointerup);canvas.addEventListener('pointercancel',pointerup);
    canvas.addEventListener('lostpointercapture',pointerup);
    const observer=typeof ResizeObserver==='function'?new ResizeObserver(measure):null;
    observer?.observe(canvas);measure();
    detach=()=>{
      window.removeEventListener('keydown',keydown);window.removeEventListener('keyup',keyup);
      window.removeEventListener('blur',releaseKeys);window.removeEventListener('resize',measure);
      canvas.removeEventListener('pointerdown',pointerdown);canvas.removeEventListener('pointermove',pointermove);
      canvas.removeEventListener('pointerup',pointerup);canvas.removeEventListener('pointercancel',pointerup);
      canvas.removeEventListener('lostpointercapture',pointerup);observer?.disconnect();
    };
  }
  const routes=stages.map((s,stage)=>{
    const preview={stage,objects:[]};buildCourse(preview);
    return Object.freeze({name:s.name,length:s.length,goal:s.goal,
      sections:s.legs.map(leg=>leg[0]),obstacles:preview.objects.filter(o=>o.hazard).length});
  });
  window.HollowGame={init,start,pause,resume,slash,burst,stop,retry,routes};
})();
