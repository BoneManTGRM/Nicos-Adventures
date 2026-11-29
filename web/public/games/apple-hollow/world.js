(() => {
  'use strict';

  const TAU = 2 * Math.PI;
  const routes = [
    {slug:'orchard', focus:[.13,.64], y:.53, dust:'255,213,130', sky:['#213d63','#cb9c89','#243e41']},
    {slug:'brook', focus:[.42,.79], y:.5, dust:'155,229,236', sky:['#234a79','#68a8c7','#234658']},
    {slug:'canopy', focus:[.34,.70], y:.13, dust:'232,220,250', sky:['#10193d','#535c9b','#242f50']}
  ];
  const scriptRoot = document.currentScript && document.currentScript.src;
  const worlds = routes.map(() => ({loading:false, main:null, foliage:null, pending:new Map()}));
  const activeContexts = new WeakMap();
  const clamp = (v,low,high) => Math.min(high,Math.max(low,v));

  function loadStage(stage) {
    const world=worlds[stage], slug=routes[stage].slug;
    if(world.loading || typeof Image !== 'function') return;
    world.loading=true;
    for(const [slot,file] of [['main','world-'+slug],['foliage','world-near-'+slug]]) {
      const image=new Image();
      image.decoding='async';
      image.onload=()=>{
        world[slot]=image;
        if(slot==='main'){
          // Static map previews may draw only once, before their painting arrives.
          for(const [c, args] of world.pending)
            if(activeContexts.get(c)===stage) paint(c,...args);
          world.pending.clear();
        }
      };
      image.onerror=()=>{if(slot==='main')world.pending.clear();};
      const path='assets/'+file+'.webp'+(slot==='main'?'?grove=1':'');
      image.src=scriptRoot ? new URL(path,scriptRoot).href : path;
    }
  }

  function curve(c,x,y,w,h,color){
    c.fillStyle=color;
    c.beginPath(); c.ellipse(x,y,w,h,0,0,TAU); c.fill();
  }
  function haze(c,x,y,size,color,opacity,stretch=1){
    c.save(); c.translate(x,y); c.scale(1,stretch);
    const g=c.createRadialGradient(0,0,0,0,0,size);
    g.addColorStop(0,'rgba('+color+','+opacity+')');
    g.addColorStop(.36,'rgba('+color+','+opacity*.54+')');
    g.addColorStop(1,'rgba('+color+',0)');
    c.fillStyle=g; c.fillRect(-size,-size,size*2,size*2); c.restore();
  }

  // Cover is computed in the source image's coordinate system. This leaves the
  // mountain and waterfall naturally proportioned when an iPhone rotates.
  function camera(img,w,h,pan,stage,trail) {
    const iw=img.naturalWidth||img.width, ih=img.naturalHeight||img.height;
    const portrait=w/h<.95;
    const scale=Math.max(w/iw,h/ih)*(portrait?1.015:1.12);
    const sizeX=iw*scale, sizeY=ih*scale;
    const journey=1-Math.exp(-Math.max(0,pan)/4350);
    const route=routes[stage];
    if(Number.isFinite(trail)){
      const fraction=.055+.915*clamp(trail,0,1);
      return {x:-(sizeX-w)*fraction,y:-(sizeY-h)*.55,w:sizeX,h:sizeY};
    }
    const horizontal=route.focus[0]+(route.focus[1]-route.focus[0])*journey;
    const vertical=route.y + .017*Math.sin(journey*Math.PI);
    return {x:-(sizeX-w)*horizontal,y:-(sizeY-h)*vertical,w:sizeX,h:sizeY};
  }

  function fallback(c,w,h,stage) {
    const colors=routes[stage].sky;
    const g=c.createLinearGradient(0,0,0,h);
    g.addColorStop(0,colors[0]);g.addColorStop(.64,colors[1]);g.addColorStop(1,colors[2]);
    c.fillStyle=g; c.fillRect(0,0,w,h);
    for(let i=0;i<3;i++) {
      c.fillStyle=['#435773','#344d60','#223d4c'][i];c.beginPath();c.moveTo(0,h);
      for(let x=0;x<=w+5;x+=5){
        const y=h*(.62+i*.12+Math.sin(x/h*8.2+i)*.045+Math.sin(x/h*15.5-i)*.018);
        c.lineTo(x,y);
      }
      c.lineTo(w,h);c.fill();
    }
  }

  function orchardLights(c,box,t){
    const lamps=[[.085,.41,.013],[.198,.61,.014],[.954,.382,.012],[.938,.67,.016]];
    for(let i=0;i<lamps.length;i++){
      const [u,v,r]=lamps[i];
      const x=box.x+u*box.w,y=box.y+v*box.h;
      haze(c,x,y,box.h*r*2.4,'252,158,54',.15+.045*Math.sin(t*2.3+i*1.6));
    }
  }
  function brookWater(c,box,t) {
    // The source-space glints stay on the painted water as it pans.
    c.save();c.translate(box.x,box.y);c.scale(box.w,box.h);c.lineCap='round';
    for(let i=0;i<24;i++) {
      const phase=t*(.58+(i%4)*.09)+i*2.53;
      const x=.30+(i*.0617% .49)+Math.sin(phase*.56)*.003;
      const y=.852+(i*.03483 % .074)+Math.sin(phase*.77)*.0007;
      const amount=Math.max(0,Math.sin(phase));
      const len=(.0015+.0014*(i%5))*amount;
      if(amount<.09)continue;
      c.strokeStyle='rgba(194,249,255,'+(.32*amount)+')';c.lineWidth=.0011;
      c.beginPath();c.moveTo(x-len,y);c.quadraticCurveTo(x,y+.00065,x+len,y);c.stroke();
    }
    for(let i=0;i<8;i++){
      const q=(t*(.57+.047*(i%3))+i*.286)%1;
      const x=.813+i*.004-.028*q, y=.21+q*.30;
      c.strokeStyle='rgba(213,248,255,'+(.16*Math.sin(Math.PI*q))+')'; c.lineWidth=.00065;
      c.beginPath();c.moveTo(x,y);c.lineTo(x-.0006,y+.012);c.stroke();
    }
    c.restore();
  }
  function canopyAir(c,w,h,box,t,pan) {
    // Low clouds breathe across the illuminated banks underneath the flight.
    const span=w+h*.39;
    for(let i=0;i<4;i++){
      const a=(i*.30+.18)*span+(Math.sin(t*.07+i)*4)-pan*.028;
      const x=((a%span)+span)%span-h*.16;
      haze(c,x,h*(.79+.034*Math.sin(i*5.1+t*.12)),h*(.16+.052*(i%2)),
        '180,179,227',.095,.14);
    }
    const cycle=(t+2.0)%13;
    if(cycle>1.15) return;
    const life=Math.sin(Math.PI*cycle/1.15);
    const x=box.x+box.w*(.65-cycle*.095), y=box.y+box.h*(.095+cycle*.087);
    const len=h*.040*life;
    const g=c.createLinearGradient(x,y,x+len,y-len*.48);
    g.addColorStop(0,'rgba(252,243,219,'+life*.72+')');
    g.addColorStop(1,'rgba(237,234,251,0)');
    c.strokeStyle=g;c.lineWidth=1.4;
    c.beginPath();c.moveTo(x,y);c.lineTo(x+len,y-len*.48);c.stroke();
  }

  function drawFoliage(c,w,h,pan,t,stage,img) {
    if(!img)return;
    const iw=img.naturalWidth||img.width, ih=img.naturalHeight||img.height;
    const period=Math.max(340,h*(stage===1?.90:1.28)), d=pan*(stage===1?.29:.23);
    // Using the integer world index preserves size and orientation across each seam.
    const first=Math.floor((d-w*.08)/period)-1, last=Math.ceil((d+w*1.12)/period);
    for(let i=first;i<=last;i++) {
      const alt=((i%2)+2)%2, x=i*period-d+w*.08+Math.sin(i*4.81)*period*.13;
      const breadth=h*([.29,.19,.26][stage])*(.88+alt*.32);
      if(x < -breadth*1.5 || x>w+breadth*1.5)continue;
      const tall=breadth*ih/iw;
      c.save();
      if(stage===0) {
        c.translate(x,-tall*.14); c.scale(alt?-1:1,1); c.rotate(.34+.014*Math.sin(t*.68+i));
        c.drawImage(img,0,-tall*.56,breadth,tall);
      } else if(stage===1) {
        c.translate(x,h+tall*(.11+alt*.10)); c.scale(alt?-1:1,1); c.rotate(.012*Math.sin(t*.8+i));
        c.drawImage(img,-breadth*.49,-tall,breadth,tall);
      } else {
        c.translate(x,h+tall*.20); c.scale(alt?-1:1,1); c.rotate(.92+.019*Math.sin(t*.39+i));
        c.drawImage(img,-breadth,-tall*.14,breadth,tall);
      }
      c.restore();
    }
  }

  function particles(c,w,h,pan,t,stage){
    const rgb=routes[stage].dust;
    const unit=Math.max(.65,Math.min(1.36,h/630));
    const span=w+56*unit, count=clamp(Math.round(w/(74*unit)),6,23);
    for(let i=0;i<count;i++){
      const pos=i*159.37*unit-pan*(.14+(i%3)*.053)+Math.sin(t*.41+i)*8*unit;
      const x=((pos%span)+span)%span-29*unit;
      const y=h*(.20+((i*.31237 + .28)% .70))+Math.sin(t*.62+i*2.5)*6*unit;
      const pulse=.23+.63*(.5+.5*Math.sin(t*(.8+(i%4)*.37)+i*2.1));
      const r=unit*(.65+(i%3)*.24);
      curve(c,x,y,r*3.7,r*3.7,'rgba('+rgb+','+pulse*.095+')');
      curve(c,x,y,r,r,'rgba('+rgb+','+pulse*.75+')');
    }
  }

  function paint(c,w,h,progress,time,index,trail) {
    if(!(w>0&&h>0))return;
    const stage=clamp(Math.floor(index)||0,0,2), world=worlds[stage];
    const pan=Number.isFinite(progress)?progress:0, t=Number.isFinite(time)?time:0;
    activeContexts.set(c,stage);
    if(!world.loading)loadStage(stage);
    c.save();c.imageSmoothingEnabled=true;
    if(world.main) {
      const box=camera(world.main,w,h,pan,stage,trail);
      c.drawImage(world.main,box.x,box.y,box.w,box.h);
      if(stage===0)orchardLights(c,box,t);
      else if(stage===1)brookWater(c,box,t);
      else canopyAir(c,w,h,box,t,pan);
      // A translucent dusk glaze separates collectible silhouettes from the art.
      c.fillStyle=['rgba(13,24,50,.22)','rgba(12,27,62,.24)','rgba(12,15,43,.16)'][stage];
      c.fillRect(0,0,w,h);
      if(!Number.isFinite(trail) && w>240 && h>130) drawFoliage(c,w,h,pan,t,stage,world.foliage);
    } else {
      fallback(c,w,h,stage);
      if(world.loading)world.pending.set(c,[w,h,progress,time,index,trail]);
    }
    particles(c,w,h,pan,t,stage);
    c.restore();
  }

  loadStage(0);
  window.drawHollowWorld=paint;
})();
