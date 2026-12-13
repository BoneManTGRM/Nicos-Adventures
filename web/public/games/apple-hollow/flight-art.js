(() => {
  'use strict';
  const ready = new Map();
  if (typeof Image === 'function') {
    for (const type of ['apple', 'gold', 'thorn', 'home']) {
      const image = new Image();
      image.decoding = 'async';
      image.onload = () => { if (image.naturalWidth) ready.set(type, image); };
      image.src = 'assets/pickup-' + type + '.webp';
    }
  }
  window.HollowFlightArt = { get(type) { return ready.get(type) || null; } };
})();

// Paint each detailed layer just once. In flight only the wings, glow and
// sparkles move independently. The artwork does not alter the collision radius.
(() => {
  'use strict';
  const TAU = Math.PI * 2;
  const cache = new Map();
  const ink = '#341532';

  function tools(g) {
    function colors(gradient, stops) {
      stops.forEach((color,i) => gradient.addColorStop(i/(stops.length-1),color));
      return gradient;
    }
    const wash = (x,y,x1,y1,...stops) => colors(g.createLinearGradient(x,y,x1,y1),stops);
    const light = (x,y,r,...stops) => colors(g.createRadialGradient(x,y,0,x,y,r),stops);
    function path(d,fill,stroke,w=1) {
      const p = new Path2D(d);
      if (fill) { g.fillStyle = fill; g.fill(p); }
      if (stroke) { g.lineWidth=w; g.strokeStyle=stroke; g.stroke(p); }
    }
    function oval(x,y,a,b,color,angle=0,stroke,w=1) {
      g.beginPath();g.ellipse(x,y,a,b,angle,0,TAU);g.fillStyle=color;g.fill();
      if (stroke) { g.lineWidth=w;g.strokeStyle=stroke;g.stroke(); }
    }
    function at(x,y,angle,k,draw) {
      g.save();g.translate(x,y);g.rotate(angle);g.scale(k,k);draw();g.restore();
    }
    function leaf() {
      path('M0 3 Q-13 -3 -10 -16 L-7 -15 Q-12 -23 1 -34 Q4 -28 8 -26 L7 -23 Q13 -18 10 -11 L8 -13 Q9 -2 0 3Z',
        wash(0,-33,0,3,'#d7e653','#75a43b','#215544','#123535'),'#1a342c',1.6);
      path('M0 2 Q-1 -13 1 -33 Q-7 -24 -8 -19 Q-4 -21 -2 -22 Q-7 -18 -8 -12 Q-5 -13 -2 -17 L-7 -10 Q-5 -4 0 2','#ecff812f');
      path('M0 1 Q-3 -14 1 -31 M-1 -7 L-7 -13 M-1 -13 L6 -21 M-1 -16 L-6 -22 M-1 -9 L6 -15',null,'#dced7a92',1.2);
      oval(-3.2,-18,1.6,1.5,'#ddffe3af');
    }
    function thorn() {
      path('M-6 4 Q-6 -6 -1 -13 Q2 -18 0 -25 Q10 -14 7 3 Q1 8 -6 4',
        wash(0,-24,0,5,'#ffe5a2','#ff8b67','#d54454','#571b44'),ink,1.7);
      path('M-4 -1 Q-4 -6 0 -13 Q3 -17 1 -23 Q4 -19 2 -10 Q0 -6 -1 -2 Z','#ffdfa2');
      path('M1 1 Q6 -3 5 -15 Q10 -7 6 -1Z','#7920449f');
      oval(-1,-1,2,1,'#fffccd9f');
    }
    // Repeatable speckles and short fibers in local sprite coordinates.
    function stipple(count,x,y,a,b) {
      for (let i=0;i<count;i++) {
        const angle=i*2.39996, r=Math.sqrt(i/count);
        oval(x+a*r*Math.cos(angle),y+b*r*Math.sin(angle),.37+i%4*.12,.9+i%3*.35,
          i%3?'#fedc924f':'#360b1b5a',angle);
      }
    }
    return {wash,light,path,oval,at,leaf,thorn,stipple};
  }

  function chestnut(g,{path,oval,wash,light,at,leaf,thorn,stipple}) {
    at(-10,-18,-.82,1,leaf);
    at(8,-16,.9,.9,leaf);
    for(let i=0;i<10;i++)at(0,0,i*TAU/10-.1,1,()=>{
      at(0,-27,0,i%2?.85:1,thorn);
    });
    oval(0,1,34,34,light(-17,-23,59,'#efbd5e','#64773c','#483029','#250e25'),0,ink,2);
    path('M-25 9 C-30 -13 -7 -21 -2 -34 Q-1 -37 3 -32 C12 -19 34 -10 24 12 Q15 28 0 27 Q-18 26 -25 9Z',
      light(-13,-12,42,'#ffcc64','#e78229','#b33e20','#561324','#280e29'),'#541627',2.5);
    path('M-21 0 Q-16 -15 -4 -21 M-18 13 Q-5 21 7 18 M-6 -27 L-1 -33',
      null,'#ffca6c',2.5);
    path('M-7 -21 Q-15 -9 -15 8 M-4 -23 Q-8 -8 -5 11 M7 -22 Q17 -9 14 11 M14 -15 Q21 -7 19 8',null,'#79222e7f',1.3);
    stipple(78,-1,0,20,17);
    oval(-13,-10,5.8,3,'#ffd965',-.6);
    oval(-13,-11,3.1,1.9,'#fff4cb',-.6);
    oval(-17,-4,1.6,1.8,'#fff0a4');
    for(const side of [-1,1]) {
      g.save();g.scale(side,1);
      path('M0 34 Q-12 4 -20 1 L-22 6 Q-30 -7 -27 -16 Q-47 9 -22 31 Q-10 38 0 34Z',
        wash(-26,-8,-14,34,'#d2ca5d','#809341','#44532d','#3d2123'),'#301523',2.4);
      path('M-28 -12 Q-31 4 -20 14 L-19 6 Q-10 12 -2 33 M-29 -1 Q-27 23 -9 30',
        null,'#fddb73',2);
      at(-24,16,-1.12,.72,thorn);
      at(-14,22,-.49,.64,thorn);
      g.restore();
    }
    at(0,31,Math.PI,.89,thorn);
  }

  function mothWings(g,{path,oval,wash,light,stipple}) {
    for(const side of [-1,1]) {
      g.save();g.scale(side,1);
      path('M8 7 Q44 3 39 22 Q36 32 26 31 Q16 40 11 24Z',
        wash(14,10,34,30,'#541039','#b33b80','#f98273','#7e2152'),ink,2.6);
      path('M14 16 Q29 11 34 16 Q32 25 27 22 Q25 29 19 26Z','#752355');
      oval(27,18,4,3.4,'#f9ab80');
      path('M8 -4 C20 -29 43 -34 50 -26 C54 -19 48 -4 45 0 Q48 9 40 11 Q38 18 28 14 L11 10Z',
        light(30,-5,29,'#ffb16b','#fa607f','#b62a66','#531944'),ink,2.6);
      path('M11 -4 Q29 -32 49 -26 M41 -3 Q36 6 28 9 Q19 12 11 7',null,'#ffaf82',2.5);
      path('M15 3 Q35 -2 41 -24 M25 0 Q36 5 44 2 M22 -7 Q34 -9 34 -23',null,'#6e23558c',1.15);
      oval(34,-11,9,10,'#ffc875',.56,'#842052',1.3);
      oval(34,-11,7,8,'#602053',.54);
      oval(33,-12,4.2,4.9,'#24243f',.5);
      oval(35,-14,2.4,2.3,'#fff3db');
      for(let i=0;i<4;i++)oval(46-i*2.7,-12+i*5.6,1.15,1.8,'#ffd8a4',.65);
      stipple(17,23,-2,9,9);
      g.restore();
    }
  }
  function mothBody(g,{path,oval,wash,light,stipple}) {
    for(const side of [-1,1]){
      g.save();g.scale(side,1);
      path('M10 -8 Q13 -35 23 -37',null,ink,4);
      path('M10 -8 Q13 -35 23 -37',null,'#f990ab',1.7);
      oval(23,-37,3.7,5.6,light(21,-39,9,'#fff0ad','#ff9159','#bb3a51'),.66,ink,1.6);
      g.restore();
    }
    oval(0,21,11,17,wash(0,14,0,39,'#361939','#983062','#301439'),0,ink,2);
    path('M-9 24 Q1 28 9 24 M-7 31 Q1 35 7 31',null,'#d76184',2.4);
    path('M-12 7 Q-23 13 -19 22 L-15 20 Q-11 29 0 31 Q10 29 15 21 L20 23 Q21 10 13 7Z',
      wash(-7,9,-2,30,'#f2858a','#ffcd85','#b85665'),ink,2);
    path('M-19 6 Q-24 -7 -14 -16 L-18 -21 Q-10 -22 -7 -19 Q-5 -24 -2 -26 L3 -20 L11 -25 L10 -19 Q24 -14 19 7 L23 10 Q17 20 0 20 Q-18 20 -23 9Z',
      light(-8,-11,33,'#ff83a1','#c73878','#89204f','#4a1846'),ink,2);
    stipple(61,0,-2,18,18);
    for(const side of [-1,1]) {
      g.save();g.scale(side,1);
      oval(9,-.8,8.1,10,'#301536',.12,'#681c44',1.2);
      oval(9,.2,6.6,8,light(11,3,10,'#ffffa5','#ffcb65','#b35e42'));
      oval(8,0,4.3,6.4,'#311330');
      oval(7,-3.3,2.4,2.6,'#fffbdf');
      oval(10.1,3,1.2,1.1,'#ffde9c');
      path('M2 -6 Q8 -10 18 -12 L8 -14 L2 -11Z','#ff617f');
      path('M3 -8 Q9 -10 18 -12',null,'#3f1443',2.5);
      path('M9 11 Q13 10 17 8',null,'#ff8987',1.7);
      g.restore();
    }
    path('M-5 11 Q0 15 5 9 Q1 18 -5 11','#471139');
    path('M-4 12 L-2 15 L-1 12Z','#fff0c5');
  }

  function bramble(g,{path,oval,wash,light,at,leaf,thorn,stipple}) {
    for(let i=0;i<9;i++)at(0,0,i*TAU/9+.51,1,()=>at(0,-14,.18,1.1,leaf));
    oval(0,0,32,32,'#26162c');
    for(let i=0;i<3;i++)at(0,0,i*TAU/3,1,()=>{
      const d='M-22 27 C-50 -15 -6 -21 7 -27 Q24 -30 26 -40';
      path(d,null,'#261229',13);
      path(d,null,wash(-32,-20,9,-2,'#db7e73','#78315a','#441832','#873653'),9);
      path('M-29 15 C-39 -17 -6 -19 10 -29 Q25 -32 25 -37',null,'#f6b278',2.2);
      path('M-28 26 Q-42 1 -28 -8 M-18 -8 Q-9 -17 7 -21',null,'#ffa16186',1.3);
      at(-28,-4,-1.18,.94,thorn);
      at(-4,-22,-.18,.89,thorn);
      at(-21,18,-1.07,.56,leaf);
    });
    for (const [x,y,k] of [[13,-7,.84],[-12,-8,.93],[0,9,1]])at(x,y,0,k,()=>{
      path('M-12 -7 L-1 -19 L4 -12 L12 -15 L10 -4Z','#fc7392',ink,1.5);
      oval(0,0,13,14,light(-5,-6,19,'#ffdb9e','#ff7596','#e92d74','#84164d','#4a1340'),0,ink,1.8);
      stipple(21,0,0,11,11);
      path('M-4 -11 Q-12 -2 -3 11 M5 -12 Q11 -2 5 11',null,'#7a215470',1.4);
      oval(-5,-5,4,2.5,'#ffe2ca',-.78);
      oval(5,6,2,1.1,'#ff80a1');
      path('M-12 7 Q0 12 3 16 L2 12 Q8 11 13 4 Q8 20 -1 17 Q-11 17 -12 7Z','#567739','#263233',1.6);
    });
  }

  function bloom(g,{path,oval,wash,light,at,leaf}) {
    for(let i=0;i<6;i++)at(0,0,i*TAU/6+.52,1,()=>at(0,-14,.1,1.1,leaf));
    for(let j=0;j<6;j++)at(0,0,j*TAU/6,1,()=>{
      path('M0 -10 C-26 -24 -16 -51 -4 -48 Q0 -50 4 -48 C20 -49 25 -25 0 -10Z',
        wash(0,-49,0,-11,'#ffffff','#fffec9','#8ffad4','#28b89d','#14738b'),'#166275',2);
      path('M-12 -32 Q-10 -43 -3 -44',null,'#fff',3.7);
      path('M-2 -24 L0 -39 L2 -24 M-4 -25 L-8 -36 M4 -25 L8 -36',null,'#51d6be72',1.35);
      oval(1,-43,2.5,2.3,'#fff');
    });
    oval(0,0,26,26,light(-8,-12,35,'#58cba5','#138789','#15416e'),0,'#fef4a2',2.5);
    path('M0 20 C-5 13 -25 3 -19 -11 Q-11 -22 0 -11 Q11 -22 19 -11 C25 3 5 13 0 20Z',
      light(-9,-10,33,'#fff1ba','#ff95a2','#ff4277','#bc1a56'),'#fff6bf',2.8);
    oval(-11,-8,4.1,2.6,'#fff8ec',-.7);
    path('M17 -5 Q16 1 10 6',null,'#ffc3a9',1.5);
  }

  const recipes={pod:chestnut,briar:bramble,moth:mothBody,wings:mothWings,flower:bloom};
  function layer(kind,scale) {
    const key=kind+scale;
    if(cache.has(key))return cache.get(key);
    const tile=document.createElement('canvas');
    tile.width=tile.height=108*scale;
    const g=tile.getContext('2d');
    g.scale(scale,scale);g.translate(54,54);g.lineJoin='round';g.lineCap='round';
    const paint=tools(g);
    if(kind==='halo'||kind==='aura') {
      g.fillStyle=kind==='aura'
        ? paint.light(0,0,54,'#edfff2f5','#6bffbcb3','#2bffae00')
        : paint.light(0,0,54,'#ff744f9b','#ff6f4982','#fb345e00');
      g.fillRect(-54,-54,108,108);
    }else recipes[kind](g,paint);
    cache.set(key,tile);
    return tile;
  }

  function draw(g,kind,x,y,r,clock=0,stage=0,angle=0,warning=false) {
    if(!recipes[kind]||r<=0)return;
    const healing=kind==='flower';
    g.save();g.translate(x,y);g.rotate(angle);
    if(typeof Path2D!=='function'||typeof document==='undefined') {
      g.beginPath();g.arc(0,0,r*.82,0,TAU);
      g.fillStyle=healing?'#7ef5c1':'#ff5a79';g.fill();g.restore();return;
    }
    // Match the backing resolution to the draw size. Excessive minification
    // loses fine highlights on small screens with bilinear sampling.
    const scale=r*Math.min(2,window.devicePixelRatio||1)>54?2:1;
    const phase=clock*4+stage;
    if(healing||warning) {
      const size=r*(1.52+.13*Math.sin(phase));
      g.drawImage(layer(healing?'aura':'halo',1),-size,-size,2*size,2*size);
    }
    if(kind==='moth'){
      const flap=Math.sin(clock*15+stage*1.83);
      g.save();
      g.translate(0,.08*r*flap);g.scale(.92+.09*flap,.9-.18*flap);
      g.drawImage(layer('wings',scale),-r,-r,2*r,2*r);g.restore();
    }
    g.drawImage(layer(kind,scale),-r,-r,2*r,2*r);
    if(healing){
      g.fillStyle='#ffffdb';
      for(let i=0;i<3;i++){
        const a=phase*.5+i*TAU/3,k=(.095+.04*Math.sin(phase+i*2))*r;
        const dx=r*Math.cos(a),dy=r*Math.sin(a);
        g.beginPath();g.moveTo(dx-k,dy);
        g.lineTo(dx,dy-k*1.55);g.lineTo(dx+k,dy);g.lineTo(dx,dy+k*1.55);g.fill();
      }
    }
    g.restore();
  }
  window.HollowHazards={draw};
})();
