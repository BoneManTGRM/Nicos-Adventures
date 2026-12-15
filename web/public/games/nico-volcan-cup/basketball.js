// Volcán Cup • a free throw from the painted key at sundown.
const TAU = Math.PI*2, W = 1200, H = 675, rim = 239;
const inks = ['#4af8ff','#ff5770'];
const clamp = x => Math.max(0, Math.min(1,x));
const mix = (a,b,t) => a + (b-a)*t;

function fill(c, color) { c.fillStyle=color; c.fill(); }
function stroke(c,color,w) { c.strokeStyle=color; c.lineWidth=w; c.stroke(); }
function box(c,color,x,y,w,h) { c.fillStyle=color; c.fillRect(x,y,w,h); }
function line(c,color,w,...p) {
  c.beginPath();
  for(let i=0; i<p.length; i+=2) c.lineTo(p[i],p[i+1]);
  stroke(c,color,w);
}
function poly(c,color,...p) {
  c.beginPath();
  for(let i=0; i<p.length; i+=2) c.lineTo(p[i],p[i+1]);
  c.closePath(); fill(c,color);
}
function oval(c,color,x,y,w,h=w) {
  c.beginPath(); c.ellipse(x,y,w,h,0,0,TAU); fill(c,color);
}
function gradient(c,y,h,...stops) {
  const g=c.createLinearGradient(0,y,0,y+h);
  stops.forEach((col,i)=>g.addColorStop(i/(stops.length-1),col));
  return g;
}
function glow(c,x,y,r,col) {
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,col); g.addColorStop(1,col.slice(0,7)+'00');
  box(c,g,x-r,y-r,r*2,r*2);
}
function star(c,x,y,r,color) {
  poly(c,color,x,y-r*1.25,x+r*.22,y-r*.2,x+r,y,x+r*.22,y+r*.2,
    x,y+r*1.25,x-r*.22,y+r*.2,x-r,y,x-r*.22,y-r*.2);
}

function skyline(c,rand,arena) {
  const twilight=['#46327f','#313187','#152972','#9f2459'][arena];
  box(c,gradient(c,0,326,twilight,'#c7558d','#ff9065','#ffcf66','#fff5af'),0,0,W,400);
  for(let i=0;i<40;i++){
    const x=rand()*W,y=rand()*234,w=25+rand()*160;
    poly(c,'#ffe6ae2c',x-w,y,x,y-4-rand()*11,x+w*.75,y-8,x+w,y,x,y+3);
  }
  for(let i=0;i<46;i++){
    const x=rand()*W,y=rand()*120;
    star(c,x,y,rand()*2.5,'#ffeaca9a');
  }
  glow(c,892,211,242,'#ffdc4b');
  glow(c,892,211,104,'#fff7aa');
  oval(c,'#fffde1',892,211,48);
  for(let i=0;i<8;i++){
    const y=182+rand()*86;
    oval(c,'#fffcd37d',810+rand()*180,y,50+rand()*110,rand()*2);
  }
  poly(c,'#db6175',0,245,148,164,262,221,393,169,508,253,656,202,720,228,757,209,
    813,243,861,234,890,247,956,212,987,220,1102,163,1200,201,1200,370,0,370);
  poly(c,'#994376',765,326,845,268,936,254,986,223,1000,229,1086,196,1200,178,1200,354);
  // Windblown steam and the snow-capped, backlit cone.
  for(let i=0;i<46;i++){
    const t=i/46,x=294-205*t,y=113-94*Math.sqrt(t)+Math.sin(t*10)*9,r=3+t*33;
    oval(c,'#ffc49883',x+rand()*r,y-r*.31,r*1.45,r);
    oval(c,'#e88ba28a',x-r*.47,y,r*1.5,r);
  }
  const peak=[-24,275,91,244,162,210,218,176,278,114,309,114,326,137,
    336,142,359,169,400,191,447,226,537,262,611,285,607,340,-10,340];
  poly(c,gradient(c,113,200,'#411f65','#79437b','#c16c85'),...peak);
  poly(c,'#f78377',309,114,326,137,336,142,359,169,400,191,447,226,
    537,262,397,227,356,190,370,217,320,154,337,193,305,142);
  poly(c,'#b2a2d2',218,176,278,114,309,114,326,137,336,142,359,169,385,183,
    343,174,321,153,327,173,294,141,289,159,283,149,243,184,263,153);
  poly(c,'#ffeac6',259,137,278,114,309,114,326,137,336,142,359,169,
    329,151,313,135,317,148,290,122,273,136,279,125);
  poly(c,'#481f6666',40,260,161,211,216,181,266,161,200,209,193,220,140,229);
  for(let i=0;i<3;i++){
    const p=[0,345];
    for(let x=0;x<=1220;x+=20)
      p.push(x,250+21*i+21*Math.sin(i*4+x*.015)-rand()*12);
    poly(c,['#7e4279','#5c3472','#382554'][i],...p,1220,380,0,380);
  }
  for(let x=0;x<W;x+=12) {
    const y=301-rand()*26;
    box(c,'#402659',x,y,12,48);
    box(c,rand()<.4?'#ffa053':'#ffdc8f',x+2,y+3,5,3);
  }
  glow(c,890,226,231,'#ff963c6b');
}

function stands(c,rand,art,arena) {
  const flags=['#f04076','#4bf7e9','#ffb32b','#673eb0','#f05638'];
  const bulbs=['#ffad4b','#fff6c2','#d0a1e7','#5dd5ed','#ff616e'];
  for(const side of [0,1]) {
    c.save();
    if(side){ c.translate(W,0); c.scale(-1,1); }
    if(!art)for(let i=0;i<13;i++){
      const x=rand()*190,y=204+rand()*67,w=rand()*20+13;
      for(let j=0;j<5;j++)poly(c,'#271d48',x,y-55+j*17,x-w*.24*(j+1),y+4+j*14,x+w*.24*(j+1),y+4+j*14);
    }
    // Tiered concrete grandstand and colored spectator silhouettes.
    for(let row=0;row<5;row++){
      const y=266+row*20;
      line(c,'#261836',21,0,y,358,y+65-row*14,602,y+65-row*14);
      for(let x=0;x<600;x+=7+rand()*9){
        const yy=y+Math.min(x/358,1)*(65-row*14)+rand()*5;
        const r=(2+rand()*3)*(1.3-.35*Math.min(1,x/400));
        if(rand()<.16){
          line(c,'#e49697',2,x-5,yy,x-7,yy-10);
          line(c,'#ecc395',2,x+5,yy,x+8,yy-12);
        }
        oval(c,bulbs[Math.floor(rand()*5)],x,yy,r*1.2,r*1.3);
        oval(c,'#141638',x,yy-r*1.2,r*.84);
        if(rand()>.86)oval(c,'#ffdd99',x,yy-r*1.55,r*.92,r*.3);
      }
    }
    poly(c,'#101837',0,352,600,363,600,399,0,399);
    line(c,inks[side],4,0,354,600,365);
    line(c,'#fff2ab',3,0,389,600,389);
    for(let x=28;x<576;x+=44)
      poly(c,inks[side],x,371,x+11,371,x+21,377,x+11,383,x,383,x+10,377);

    line(c,'#161539',12,94,301,94,119);
    line(c,'#9054a0',3,99,275,99,114);
    c.save(); c.translate(94,121); c.rotate(.13);
    box(c,'#1e1945',-53,-24,106,48);
    for(let i=-2;i<=2;i++)for(const y of [-10,10]){
      oval(c,'#fff4c1',i*19,y,7);
      glow(c,i*19,y,19,'#fff7b4d9');
    }
    c.restore(); glow(c,94,121,94,'#ffbf6470');
    if(art&&(arena===0 || arena===2)){c.restore();continue;}
    c.beginPath(); c.moveTo(0,27); c.quadraticCurveTo(176,116,427,-15);
    stroke(c,'#2b184c',2.5);
    for(let k=0;k<9;k++){
      const t=(k+.5)/9;
      c.save(); c.translate(t*(352+75*t),27+178*t-220*t*t);
      c.rotate(Math.atan2(178-440*t,352+150*t));
      poly(c,flags[(k+side*2)%flags.length],-17,0,17,0,17,24,0,33,-17,24);
      star(c,0,14,9,'#fff3bc');
      c.restore();
    }
    c.restore();
  }
}

function floor(c,rand,arena) {
  box(c,gradient(c,390,285,'#ffa359','#c55f4c','#853855'),0,390,W,285);
  for(let i=-34;i<34;i++){
    const x=600+i*19,w=600+i*66;
    poly(c,i%2?'#ffd3802d':'#6627632a',x,390,x+19,390,w+66,H,w,H);
    line(c,'#41184c56',1,x,390,w,H);
    const t=rand();
    line(c,'#30114a47',1,mix(x,w,t),390+285*t,mix(x+19,w+66,t),390+285*t);
  }
  for(let i=0;i<140;i++){
    const y=rand()*260;
    const x=600+(rand()<.5?-1:1)*(300+y*.4+rand()*110);
    box(c,'#ffdf9358',x,390+y,rand()*114,rand()*3);
  }
  if(arena===2 || arena===3) {
    box(c,gradient(c,390,285,'#33147e85','#25176a91','#361152a6'),0,390,W,285);
    for(const x of [141,904]) {
      c.save(); c.translate(x,394); c.scale(1,2.3);
      glow(c,0,0,134,x===141?'#19b7fa9a':'#fc47b488');
      c.restore();
    }
  }
  const paint=gradient(c,407,208,'#4c5080','#284876','#202f61');
  poly(c,paint,436,405,764,405,1046,600,154,600);
  line(c,'#fff2c3',5,0,405,W,405);
  line(c,'#fff8d8',7,436,405,154,600,1046,600,764,405);
  for(const side of [0,1]){
    c.save();
    if(side){ c.translate(W,0);c.scale(-1,1); }
    poly(c,inks[side],431,412,418,413,109,598,144,598);
    for(const h of [43,67,90,115]){
      const x=436-1.45*h;
      line(c,'#fff3c0',5,x,405+h,x-35,405+h);
    }
    line(c,'#fff7c8',6,160,405,-4,442);
    line(c,'#ffe2ae',5,0,508,114,470,196,449);
    c.restore();
  }
  c.beginPath(); c.ellipse(600,433,84,31,0,0,Math.PI); stroke(c,'#fffbe4',5);
  c.beginPath(); c.ellipse(600,600,308,102,0,0,TAU);
  fill(c,'#1719486a'); stroke(c,'#fff3c8',7);
  c.beginPath(); c.ellipse(600,600,278,88,0,0,TAU); stroke(c,'#5a6097',3);
  oval(c,'#100f31ac',590,398,133,8);
  // Padded base, braces and a sky-reflecting glass backboard.
  box(c,'#111333',580,163,40,230);
  box(c,'#8e568a',608,313,7,72);
  line(c,'#17102d',14,460,189,599,308,740,189);
  box(c,'#161234',557,320,86,78);
  box(c,'#323478',566,322,66,74);
  poly(c,'#ffd761',570,383,599,339,628,383,601,362);
  box(c,'#151436',426,100,348,167);
  box(c,'#ffeba3',429,101,342,5);
  box(c,'#9098c9',436,110,328,146);
  box(c,gradient(c,114,137,'#272c63','#4561a0','#2b3261'),441,114,318,137);
  poly(c,'#83dcff32',442,115,540,115,480,250,442,250);
  poly(c,'#9de4ff24',718,115,759,115,759,138,704,250,651,250);
  line(c,'#14163d',17,537,226,537,157,663,157,663,226,537,226);
  line(c,'#fff5da',9,537,226,537,157,663,157,663,226,537,226);
  for(const x of [452,748])for(const y of [125,239])oval(c,'#eefeff',x,y,3.5);
  box(c,'#1c1124',575,216,50,19);
  box(c,'#ff6134',580,220,40,13);
}

let backdrop,leather,venue,painting;
function surface(w,h) {
  const layer=document.createElement('canvas');
  layer.width=w; layer.height=h;
  return layer;
}
function build(arena,art) {
  painting=art;
  venue=arena;
  let seed=461;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  backdrop=surface(W,H);
  const c=backdrop.getContext('2d');
  if(art) {
    // Frame the peak beside the glass rather than behind it.
    if(arena===3)c.drawImage(art,0,-7,W*1.48,H*1.48);
    else c.drawImage(art,0,arena===1?-126:0,W,H);
    box(c,gradient(c,0,318,'#2e10542b','#260d4d00','#260d4d77'),0,0,W,320);
  } else skyline(c,rand,arena);
  stands(c,rand,art,arena);
  floor(c,rand,arena);
  leather=surface(256,256);
  const skin=leather.getContext('2d');
  const light=skin.createRadialGradient(178,53,5,128,128,127);
  ['#ffdb76','#ff9c25','#ff711a','#ef4716','#b32517','#741326'].forEach((color,i)=>light.addColorStop(i/5,color));
  oval(skin,light,128,128,127);
  for(let row=-22;row<=22;row++)for(let i=-22;i<=22;i++){
    const x=i*5.8+(row%2)*2.9,y=row*5.8;
    const size=Math.sqrt(Math.max(0,1-(x*x+y*y)/15750))*1.75;
    if(size<.4)continue;
    oval(skin,'#ffe99852',128+x,128+y+.7,size);
    oval(skin,'#7f1b0b55',128+x,128+y,size);
  }
}

function ball(c,x,y,r,spin) {
  c.save(); c.translate(x,y); c.scale(r/128,r/128);
  oval(c,'#220e23',0,0,132);
  c.drawImage(leather,-128,-128);
  c.beginPath(); c.arc(0,0,126,0,TAU); c.clip();
  c.rotate(-.33);
  const cs=Math.cos(spin),sn=Math.sin(spin);
  // Rotate four seams over a sphere and draw only the visible hemisphere.
  c.beginPath();
  for(let seam=-1;seam<3;seam++){
    let visible=false;
    for(let i=0;i<=72;i++){
      const a=i*TAU/72,q=Math.cos(a),s=Math.sin(a);
      const u=seam===2?q:seam*(.42+.29*q*q);
      const length=Math.sqrt(Math.max(0,1-u*u));
      const v=seam===2?0:q*length, w=seam===2?s:s*length;
      const z=v*sn+w*cs;
      const px=(u*.99-z*.14)*128,py=(v*cs-w*sn)*128;
      if(z*.99+u*.14<-.05) {visible=false;continue;}
      if(visible)c.lineTo(px,py);
      else c.moveTo(px,py);
      visible=true;
    }
  }
  stroke(c,'#ffbe635b',10); stroke(c,'#311528',7.5);
  c.beginPath(); c.arc(0,0,120,-1.69,.46); stroke(c,'#ffe191',9);
  c.beginPath(); c.arc(0,0,122,1.25,2.66); stroke(c,'#ff6045',6);
  c.restore();
}

function net(c,front,stretch,sway) {
  c.save(); c.translate(600,rim);
  const sign=front?1:-1;
  c.beginPath();
  for(let d=-1;d<=1;d+=2)for(let i=0;i<9;i++){
    for(let row=0;row<=6;row++){
      const t=row/6,a=(i+d*row/2)*Math.PI/8;
      // Continue the cords around the open net, keeping the rim fixed.
      const x=(60-t*29+stretch*t*11)*Math.cos(a)+sway*t;
      const y=(10-6*t)*sign*Math.abs(Math.sin(a))+(76+stretch*19)*t;
      if(!row)c.moveTo(x,y);
      else c.lineTo(x,y);
    }
  }
  stroke(c,'#1c1e4477',front?5:3); stroke(c,front?'#fffdf0':'#919ccb',front?3:2);
  c.beginPath(); c.ellipse(0,0,62,10,0,front?0:Math.PI,front?Math.PI:TAU);
  stroke(c,'#391127',15); stroke(c,'#f63f13',10);
  c.translate(0,-3); c.beginPath(); c.ellipse(0,0,62,10,0,front?0:Math.PI,front?Math.PI:TAU);
  stroke(c,'#ffb332',4);
  c.restore();
}

// The free throw follows a parabola in world space. Divide both height and
// radius by depth so the ball recedes toward the hoop at the same speed.
function shot(ms, made, dir) {
  const t=ms/790;
  if(t<=1) {
    const depth=1+2.2*t;
    const x=600+dir*(made?0:56)*3.2*t/depth;
    const y=(512*(1-t)+3.2*(made?rim:rim-34)*t-1910*t*(1-t))/depth;
    return [x,y,109/depth];
  }
  const elapsed=ms-790;
  if(made) {
    if(elapsed<=205)return [600,rim+.66*elapsed+.00047*elapsed*elapsed,34+elapsed*.01];
    const dt=elapsed-205;
    return [600+dir*dt*.22,394-dt*.67+dt*dt*.002,36+dt*.035];
  }
  return [600+dir*(56+elapsed*.83),rim-34-.72*elapsed+elapsed*elapsed*.00272,34+elapsed*.05];
}

function sparks(c,elapsed,made,color,dir) {
  const t=clamp(elapsed/520);
  if(t<=0||t>=1)return;
  const x=600+(made?0:dir*56);
  c.save();
  c.globalAlpha=1-t;
  glow(c,x,rim,156,made?'#ffe65ec9':'#ff574896');
  for(let i=0;i<(made?22:9);i++){
    const a=i*2.4;
    const dist=(18+230*t)*(1-.45*(i%5)/5);
    const dx=Math.cos(a)*dist,dy=Math.sin(a)*dist*.72;
    const y=rim+100*t*t-50*t;
    const paint=i%3?color:'#fff6be';
    if(i%3===0)star(c,x+dx,y+dy,14*(1-t),paint);
    else line(c,paint,6*(1-t),x+dx*.77,y+dy*.77,x+dx,y+dy);
  }
  c.restore();
}

export function drawBasketball(c,{time,age,last,active,done,reduced,arena,background}) {
  const zone=arena??0;
  const art=background?.width && background.complete!==false ? background : null;
  if(!backdrop || venue!==zone || painting!==art)build(zone,art);
  const inFlight=last && age>=0 && age<1350;
  const animate=inFlight&&!reduced;
  const side=((inFlight||done)?last?.side:active)??0;
  const color=inks[side],dir=side?1:-1;
  const made=last?.correct;
  const idleY=512+(reduced||done?0:Math.sin(time*.0032)*5);
  c.save();
  c.lineJoin='round'; c.lineCap='round';
  c.drawImage(backdrop,0,0);
  const [x,y,r]=animate?shot(age,made,dir):[600,idleY,109];
  const dt=animate?age-790:-1;
  const ripple=dt<0?0:Math.sin(dt*.022)*Math.exp(-dt*.006);
  const stretch=made?ripple:0, sway=ripple*(made?9:16)*dir;
  const through=made && dt>=-34 && dt<187;
  // Floor contact and a small pool of light in the active player's color.
  const far=animate?clamp(age/790):0;
  const ground=animate?mix(636,428,3.2*far/(1+2.2*far))+Math.max(0,dt-205)*.16:636;
  oval(c,'#12143370',x,ground,r*1.3,r*.17);
  oval(c,'#1011348c',x,ground,r*.93,r*.1);
  if(!animate){
    c.beginPath(); c.ellipse(600,634,151,19,0,0,TAU); stroke(c,color,5);
    glow(c,600,549,183,color+'70');
  }
  net(c,false,stretch,sway);
  if(!through)net(c,true,stretch,sway);
  if(dt>0)sparks(c,dt,made,color,dir);
  if(animate) {
    c.save();
    for(let i=6;i>0;i--){
      const [px,py,pr]=shot(Math.max(0,age-i*18),made,dir);
      c.globalAlpha=(1-i/7)*.3*clamp(age/230);
      oval(c,color,px,py,pr*.88);
    }
    c.restore();
    c.globalAlpha=clamp((1350-age)/121);
  }
  ball(c,x,y,r,-.21+(animate?age*.009:0));
  c.globalAlpha=1;
  if(through)net(c,true,stretch,sway);
  c.restore();
}
