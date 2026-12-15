// Side-on court, projected from above the sideline. All times are in ms.
// A shot is a pure function of the referee's last turn and its age, so a
// spectator never needs a physics simulation running in sync with the server.
const tau = Math.PI * 2;
const clamp = t => Math.max(0,Math.min(1,t));
const mix = (a,b,t) => a+(b-a)*t;
const ease = t => (t=clamp(t),t*t*(3-2*t));
const team = ['#23efff','#ff425e'];
const dark = '#091435';
const bright = '#fffef0';

function colorRamp(g,colors) {
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
  return g;
}
function ramp(c,x,y,u,v,...colors) {
  return colorRamp(c.createLinearGradient(x,y,u,v),colors);
}
function fill(c,color,x,y,w,h) {
  c.fillStyle=color;
  c.fillRect(x,y,w,h);
}
function path(c,coords) {
  c.beginPath();
  c.moveTo(coords[0],coords[1]);
  for(let i=2;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1]);
}
function polygon(c,color,...coords) {
  path(c,coords);
  c.closePath();
  c.fillStyle=color;
  c.fill();
}
function line(c,color,width,...coords) {
  path(c,coords);
  c.lineWidth=width;
  c.strokeStyle=color;
  c.stroke();
}
function oval(c,color,x,y,w,h) {
  c.beginPath();
  c.ellipse(x,y,w,h,0,0,tau);
  c.fillStyle=color;
  c.fill();
}
function glow(c,x,y,r,color) {
  const gradient=colorRamp(c.createRadialGradient(x,y,0,x,y,r),[color,color.slice(0,7)+'00']);
  fill(c,gradient,x-r,y-r,r*2,r*2);
}
function diamond(c,x,y,r,color) {
  polygon(c,color,x-r,y,x-.18*r,y-.18*r,x,y-r,x+.18*r,y-.18*r,
    x+r,y,x+.18*r,y+.18*r,x,y+r,x-.18*r,y+.18*r);
}

// Reuse the local illustrations that ship in the offline game. Keep a single
// still layer for the current court; only rackets, shadows and ball redraw.
let layer, stamped, stampedArena;
function background(c,{arena=0,background:image}) {
  const ready=image && (image.naturalWidth||image.width) && image.complete!==false ? image : null;
  if(!layer && typeof document!=='undefined') {
    layer=document.createElement('canvas');
    layer.width=1200;
    layer.height=675;
  }
  const paint=layer?.getContext('2d',{alpha:false});
  if(!paint)return paintCourt(c,ready,arena);
  if(stamped!==ready||stampedArena!==arena) {
    paintCourt(paint,ready,arena);
    stamped=ready;
    stampedArena=arena;
  }
  c.drawImage(layer,0,0);
}

function paintCourt(c,art,arena) {
  c.save();
  if(art) {
    c.drawImage(art,0,-[52,77,4,4][arena],1200,675);
  } else {
    fill(c,ramp(c,0,0,0,260,'#45358e','#fe7362','#ffef86'),0,0,1200,280);
    oval(c,'#ffef9b',462,145,60,60);
    polygon(c,'#49509c',0,235,320,202,548,109,606,107,700,156,871,209,1200,165,1200,291,0,291);
    polygon(c,'#ffe1ca',475,139,548,109,606,107,670,143,585,120,553,138,546,119);
  }
  // Low sun, striped spectator rail and two lines of papel picado.
  glow(c,arena===2?393:486,154,260,arena===2?'#84f4ff22':'#ffe16d26');
  for(let i=0;i<2;i++) {
    c.save();
    if(i){c.translate(1200,0);c.scale(-1,1)}
    const wire=x=>14+.18*x-.00054*x*x;
    for(let x=0;x<390;x+=42) {
      line(c,'#201736',3,x,wire(x),x+42,wire(x+42));
      c.save();
      c.translate(x,wire(x));
      c.rotate(Math.atan(.18-.00108*x));
      polygon(c,['#f92c5b','#ffdb31','#14cbb4','#a53ad9','#1f9cff'][(x/42+i)%5],
        3,1,39,1,39,28,30,34,21,28,12,34,3,28);
      diamond(c,21,16,10,'#fff6ca');
      c.restore();
    }
    c.restore();
  }
  fill(c,'#101833',0,251,1200,44);
  fill(c,ramp(c,0,251,0,290,'#34446e','#17286a','#102148'),0,254,1200,36);
  fill(c,'#ffde89',0,250,1200,3);
  fill(c,'#63dbc4',0,289,1200,4);
  for(let x=4;x<1200;x+=120) {
    const color=x<600?team[0]:team[1];
    for(let j=0;j<3;j++) {
      const h=x+23*j+26,d=x<600?1:-1;
      polygon(c,color,h,260,h+10*d,260,h+22*d,271,h+10*d,282,h,282,h+11*d,271);
    }
    fill(c,'#071934',x-4,254,3,35);
    diamond(c,x+99,271,13,'#ffde66');
  }
  // The doubles sidelines are narrower at the far end. The net shares
  // the service boxes' vanishing point and the central strap meets the T.
  fill(c,ramp(c,0,293,0,675,'#025277','#1bafac','#54dfbf'),0,293,1200,382);
  polygon(c,ramp(c,0,316,0,644,'#0a7cb4','#119bd3','#227bcd','#1355b5'),
    173,316,887,316,1192,644,150,644);
  polygon(c,'#66ffff18',170,347,916,347,1151,598,153,598);
  polygon(c,'#4de8ff27',340,347,747,347,917,598,387,598);
  polygon(c,'#042c7522',0,293,644,293,0,410);
  polygon(c,'#caefff14',1200,318,1200,430,300,648);
  // Surface grit is deterministic, including after a resize or arena change.
  let seed=23;
  for(let i=0;i<5600;i++) {
    seed=Math.imul(seed,1664525)+1013904223|0;
    fill(c,i%2?'#ffffff18':'#08256d1a',(seed&65535)%1200,293+((seed>>>16)%382),3,1.4);
  }
  c.lineJoin='round';
  for(const [w,color] of [[10,'#03347166'],[6,'#f6ffff']]) {
    line(c,color,w,173,316,887,316,1192,644,150,644,173,316);
    line(c,color,w,171,347,916,347);
    line(c,color,w,153,598,1150,598);
    line(c,color,w,340,347,387,598);
    line(c,color,w,747,347,917,598);
    line(c,color,w,361,460,823,460);
    line(c,color,w,164,460,184,460);
    line(c,color,w,1000,460,1020,460);
  }
  polygon(c,'#06286955',518,301,536,306,894,644,707,659);
  for(let i=0;i<23;i++) {
    const t=i/22;
    line(c,'#0635793f',3,522+165*t,305+340*t,540+341*t,308+340*t);
  }
  fill(c,ramp(c,0,574,0,675,'#00144700','#05225452'),0,574,1200,101);
  c.restore();
}

function net(c,ripple) {
  // Far post, sagging white tape, dark woven squares and a padded near post.
  const top=t=>207+241*t+69*t*(1-t), floor=t=>305+345*t;
  const x=(t,f)=>522+166*t+ripple*Math.sin(t*Math.PI)*Math.sin(f*Math.PI);
  c.save();
  for(const side of [0,1]) {
    const h=top(side),base=floor(side),center=x(side,0),w=side?15:9;
    if(side)oval(c,'#05205399',center+13,base+1,44,9);
    fill(c,dark,center-w-3,h-11,2*w+6,base-h+14);
    fill(c,ramp(c,center-w,h,center+w,h,'#4b71c2','#183065','#081539'),
      center-w,h-8,2*w,base-h+8);
    fill(c,bright,center-w,h-8,2*w,7);
    fill(c,'#43d8e0',center-w,base-15,2*w,7);
  }
  c.beginPath();
  for(let i=0;i<=22;i++)c.lineTo(x(i/22,0),top(i/22));
  c.lineTo(688,650);c.lineTo(522,305);
  c.fillStyle='#07103073';c.fill();
  c.lineCap='round';
  for(let i=0;i<=20;i++) {
    const t=i/20;
    const mesh=[];
    for(let j=0;j<=8;j++)mesh.push(x(t,j/8),mix(top(t),floor(t),j/8));
    line(c,'#071a3be6',2+t,...mesh);
  }
  for(let i=1;i<=13;i++) {
    const f=i/13,mesh=[];
    for(let j=0;j<=20;j++)mesh.push(x(j/20,f),mix(top(j/20),floor(j/20),f));
    line(c,'#081533df',2.7,...mesh);
  }
  // The bottom band follows the court surface.
  line(c,dark,5,522,305,688,650);
  line(c,'#dde7ec',7,605,top(.5),605,floor(.5));
  const tape=[];
  for(let i=0;i<=26;i++)tape.push(x(i/26,0),top(i/26));
  line(c,dark,16,...tape);
  line(c,'#fffef2',10,...tape);
  c.restore();
}

function racket(c,side,age,active,breath) {
  const color=team[side], shadow=side?'#ac113e':'#016ed8';
  const wind=ease(age/139), drive=ease((age-139)/190), recover=ease((age-329)/450);
  const lift=wind-recover;
  c.save();
  if(side){c.translate(1200,0);c.scale(-1,1)}
  oval(c,'#07325d57',178,568,114,21);
  oval(c,'#06204148',144,564,72,10);
  if(active) {
    oval(c,color,143,561,38,5);
    glow(c,165,375,168,color+'80');
  }
  // Swing the head through the ball about the wrapped grip.
  c.translate(103+42*(drive-recover),521+breath*5+16*lift);
  c.rotate(.36-.55*wind+1.34*drive-.79*recover+.028*breath);
  c.lineCap='round';
  c.lineJoin='round';
  for(const [width,ink] of [[22,dark],[13,shadow],[7,color]]) {
    for(const dir of [-1,1])line(c,ink,width,0,-45,dir*10,-66,dir*50,-117);
  }
  // Knurled grip and cap.
  fill(c,dark,-18,-58,36,101);
  fill(c,ramp(c,-13,0,13,0,'#60618c','#252550','#10142a'),-13,-54,26,90);
  for(let y=-44;y<38;y+=11) {
    line(c,'#080f2a',4,-13,y,13,y-9);
    line(c,'#ffffff73',2,-12,y-2,10,y-10);
  }
  fill(c,color,-14,-54,28,9);
  fill(c,dark,-21,32,42,20);
  fill(c,color,-17,35,34,10);
  c.translate(0,-182);
  c.scale(1-.25*Math.sin(drive*Math.PI),1);
  oval(c,ramp(c,0,-100,0,100,'#0e214e8c','#14294ba3'),0,0,81,101);
  c.save();
  c.clip();
  c.beginPath();
  for(let j=-6;j<=6;j++){c.moveTo(j*12,-102);c.lineTo(j*12,102)}
  for(let i=-8;i<=8;i++){c.moveTo(-83,i*12);c.lineTo(83,i*12)}
  c.lineWidth=2.75;c.strokeStyle='#ffffffd9';c.stroke();
  c.restore();
  const rim=(ink,width,dx=0,dy=0,start=0,end=tau)=>{
    c.beginPath();
    c.ellipse(dx,dy,73,96,0,start,end);
    c.strokeStyle=ink;c.lineWidth=width;c.stroke();
  };
  rim(dark,30,-3,3);
  rim(shadow,22,-3,3);
  rim(dark,20);
  rim(ramp(c,-50,-100,55,100,bright,color,shadow,color),15);
  rim(bright,4,-2,-4,3.36,4.94);
  rim(bright,4,2,2,.12,.76);
  rim(shadow,7,0,0,2.1,2.76);
  for(const angle of [2.8,3.02,5.22,5.44,5.66])rim(bright,9,0,0,angle,angle+.065);
  if(active)diamond(c,-60,-61,21,'#fffde2');
  c.restore();
}

function ball(c,x,y,angle,squash,size=1) {
  c.save();
  c.translate(x,y);
  c.scale(size*(1+squash),size*(1-squash));
  c.rotate(angle);
  c.lineCap='round';
  glow(c,0,0,65,'#f8ff6977');
  oval(c,'#111931',0,0,35,35);
  const light=angle+2.25;
  const g=c.createRadialGradient(14*Math.cos(light),-14*Math.sin(light),1,0,0,33);
  oval(c,colorRamp(g,['#ffffc5','#f5ff11','#d5f808','#78b300']),0,0,31,31);
  c.clip();
  for(const s of [-1,1]) {
    c.beginPath();
    c.moveTo(-34,21*s);
    c.bezierCurveTo(-12,5*s,12,5*s,34,21*s);
    c.strokeStyle='#779a20';c.lineWidth=6;c.stroke();
    c.strokeStyle=bright;c.lineWidth=4;c.stroke();
  }
  c.restore();
}

function burst(c,x,y,t,color,spread) {
  if(t<0||t>=1)return;
  c.save();
  c.globalAlpha=1-ease(t);
  const radius=30+spread*(1-(1-t)**2);
  for(let i=0;i<11;i++) {
    const a=2.4*i, r=radius*(.7+.13*(i%4));
    const dx=Math.cos(a)*r,dy=Math.sin(a)*r;
    line(c,i%2?color:bright,7*(1-t),x+dx*.54,y+dy*.54,x+dx,y+dy);
    if(i%3===0)diamond(c,x+dx,y+dy,13,i%2?bright:color);
  }
  c.restore();
}

const hit=262, bounce=955, caught=1350, snag=654;
// The hard court reverses vertical velocity once. A failed return instead
// hits the mesh, drops on the sender's side and gives way to a new ball.
function flight(t,correct) {
  if(t<hit)return [280,360-28*Math.sin(t/hit*Math.PI)];
  if(correct) {
    if(t<bounce) {
      const u=(t-hit)/(bounce-hit);
      return [280+510*u,360+104*u-1170*u*(1-u)];
    }
    const u=clamp((t-bounce)/(caught-bounce));
    return [790+130*u,464-104*u-225*u*(1-u)];
  }
  if(t<snag) {
    const u=(t-hit)/(snag-hit);
    return [280+294*u,360+29*u-133*u*(1-u)];
  }
  const u=clamp((t-snag)/455);
  return [574-134*u,u<.4?389+75*(u/.4)**2:464-236*(u-.4)*(1-u)];
}

function airborne(c,last,age) {
  const {correct,side,shared}=last;
  c.save();
  if(side){c.translate(1200,0);c.scale(-1,1)}
  const [x,y]=flight(age,correct);
  const height=clamp((464-y)/310);
  const size=correct?1:1-ease((age-1065)/150);
  if(size>0) {
    oval(c,'#08224a66',x+9*height,497,38*size,10*size);
    oval(c,'#08224a66',x,497,(33-20*height)*size,7*size);
    if(age>hit && age<(correct?caught:snag+100)) {
      c.save();
      c.lineCap='round';
      for(let i=12;i>=1;i--) {
        const then=age-12*i;
        if(then<hit)continue;
        const [a,b]=flight(then,correct),[d,e]=flight(then+12,correct);
        c.globalAlpha=(13-i)*.068*(1-ease((age-1190)/145));
        line(c,team[side],6+(13-i)*3,a,b,d,e);
        line(c,'#fffc86',2+(13-i)*1.5,a,b,d,e);
      }
      c.restore();
    }
    burst(c,280,360,(age-hit)/300,'#fff56a',106);
    if(correct)burst(c,790,487,(age-bounce)/240,team[side],68);
    else burst(c,574,389,(age-snag)/280,'#fff2ae',74);
    const impact=correct?bounce:snag+182;
    const squash=.18*clamp(1-Math.abs(age-impact)/54);
    ball(c,x,y,(age-hit)*.013,squash,size);
  }
  if(!correct && age>1110)ball(c,920,360,0,0,ease((age-1110)/240));
  if(shared) {
    burst(c,310,263,(age-740)/610,team[0],189);
    burst(c,890,263,(age-740)/610,team[1],189);
    burst(c,600,154,(age-632)/710,'#ffdf25',182);
  }
  c.restore();
}

export function drawTennis(c,frame) {
  const {last,active,done,reduced,time}=frame;
  const age=last&&!reduced?Math.max(0,frame.age):Infinity;
  const moving=age<caught;
  const breath=reduced||done?0:Math.sin(time*.003);
  c.save();
  background(c,frame);
  const pulse=(age-snag)/360;
  const flex=moving&&!last.correct&&pulse>=0&&pulse<=1?
    (last.side?-1:1)*22*Math.sin(pulse*tau)*(1-pulse):0;
  net(c,flex);
  for(let side=0;side<2;side++) {
    racket(c,side,side===last?.side?age:Infinity,
      side===active&&!moving&&!done,side?-breath:breath);
  }
  if(moving)airborne(c,last,age);
  else {
    const side=active??(last?1-last.side:0);
    const x=side?920:280;
    oval(c,'#04224d77',x,497,29+breath*2,8);
    ball(c,x,360+12*breath,.35+breath*.25,0);
    if(done) {
      diamond(c,x-45,321,23,'#ffffbd');
      diamond(c,x+43,388,14,bright);
    }
  }
  c.restore();
}
