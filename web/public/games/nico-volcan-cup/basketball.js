// Volcán Cup • two shooters, one hoop, on the original Battle stages.
import {drawAthlete} from './athletes.js';
import {rects} from './frames.js';

const TAU = Math.PI*2, W = 1200, H = 675, rim = 226;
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

// Paint the key straight onto the Battle stage, keeping its paving, light and reflections.
function court(c,art) {
  c.drawImage(art,0,0,W,H);
  box(c,gradient(c,0,H,'#11074544','#12123c05','#0c0b3370'),0,0,W,H);
  const floor=gradient(c,452,220,'#14296d91','#182663b3','#141d50ab');
  poly(c,floor,477,455,723,455,1000,640,200,640);
  line(c,'#fff9ce',4,0,455,W,455);
  for(const side of [0,1]){
    c.save();
    if(side){ c.translate(W,0);c.scale(-1,1); }
    poly(c,inks[side]+'c0',467,462,448,462,126,640,184,640);
    line(c,'#fffde6',6,477,455,200,640,601,640);
    for(const h of [26,47,75,104]){
      const x=477-1.5*h;
      line(c,'#fffce2',5,x,455+h,x-33,455+h);
    }
    line(c,'#fffbe2',4,226,455,0,506);
    c.restore();
  }
  c.beginPath(); c.ellipse(600,469,87,27,0,0,Math.PI); stroke(c,'#fffbe4',4);
  c.beginPath(); c.ellipse(600,640,284,97,0,0,TAU);
  fill(c,'#10173f66'); stroke(c,'#fffadd',6);
  c.beginPath(); c.ellipse(600,640,258,86,0,0,TAU); stroke(c,'#ebd59088',3);
  // The Volcán Cup star painted in foreshortening on the free throw circle.
  for(const size of [1,.61]){
    c.beginPath();
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5, r=size*(i%2?.47:1);
      c.lineTo(600+Math.sin(a)*153*r,611-Math.cos(a)*47*r);
    }
    fill(c,size===1?'#ffd05ec9':'#182251c9');
  }
}

function goal(c) {
  const steel='#101230';
  oval(c,'#100f31ab',600,452,140,10);
  box(c,steel,580,235,40,214);
  box(c,'#655d98',608,252,6,111);
  line(c,steel,16,474,208,599,339,726,208);
  line(c,'#64608f',4,468,209,599,344,732,209);
  box(c,steel,557,351,86,100);
  box(c,gradient(c,355,92,'#48519a','#202548'),564,357,72,87);
  poly(c,'#ffcf53',570,426,599,380,629,426,601,406);
  // Bevelled glass with reflected highlights and the two players' colors.
  box(c,gradient(c,90,162,'#102853eb','#225898bd','#151b47eb'),448,90,304,162);
  c.beginPath();c.rect(448,90,304,162);stroke(c,steel,24);stroke(c,'#fff5bf',10);
  line(c,'#ffbd4d',5,444,254,756,254);
  poly(c,'#b1f6ff40',454,96,547,96,478,246,454,246);
  poly(c,'#d2f5ff29',687,96,746,96,746,113,676,246,611,246);
  for(const side of [0,1]){
    c.save();
    if(side){ c.translate(W,0); c.scale(-1,1); }
    line(c,inks[side],6,439,146,439,81,565,81);
    for(const x of [468,492])
      poly(c,inks[side],x,154,x+12,154,x+25,173,x+12,192,x,192,x+12,173);
    for(const y of [108,232])oval(c,'#eefeff',463,y,4);
    c.restore();
  }
  c.beginPath();c.rect(539,143,122,77);
  stroke(c,'#14163d',17); stroke(c,'#fff5da',9);
  box(c,'#1c1124',575,204,50,20);
  box(c,'#ff6134',580,208,40,13);
  star(c,443,85,20,'#fffbe6');
  star(c,753,251,12,'#fffbe6');
}

let backdrop,leather,painting;
function surface(w,h) {
  const layer=document.createElement('canvas');
  layer.width=w; layer.height=h;
  return layer;
}
function build(art) {
  painting=art;
  backdrop=surface(W,H);
  const c=backdrop.getContext('2d');
  court(c,art);
  goal(c);
  if(leather)return;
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

// Front palm in the crouch, elbow in the shooting pose, and palm in the
// celebration. All three are local to the matching crop in the Battle atlas.
const form=[
  [.55,.37, .65,.34, .82,.046],
  [.62,.28, .66,.24, .19,.040],
  [.66,.25, .67,.25, .56,.032],
  [.59,.33, .65,.27, .76,.048],
  [.60,.27, .65,.24, .31,.046],
  [.62,.28, .65,.24, .19,.041],
  [.61,.33, .65,.252,.61,.042],
  [.60,.30, .65,.258,.19,.051]
];
const gather=125,release=324,contact=890;
const smooth=t=>(t=clamp(t),t*t*(3-2*t));
const baseline=606;

// Reuse the extended hand from each athlete's follow-through. The crop
// starts at the wrist, leaving the fingers free to wrap around the ball.
const palms=[
  [.854,.302,.165],[.889,.213,.082],[.903,.252,.116],[.889,.261,.100],
  [.897,.226,.075],[.882,.210,.061],[.881,.256,.127],[.869,.245,.071]
];
function palm(c,player,x,y,angle,mirror=1) {
  const {id,sheet}=player;
  const [u,v,top]=palms[id], [sx,sy,w,h]=rects[id][15];
  const scale=385/rects[id][0][3];
  const length=(1-u)*w*scale;
  c.save();
  c.translate(x,y);
  c.rotate(angle);
  c.scale(mirror,1);
  const size=(v-top+.052)*h*scale;
  c.drawImage(sheet,sx+u*w,sy+top*h,w*(1-u),h*(v-top+.052),
    -length*.36,(top-v)*h*scale,length,size);
  c.restore();
}

function spotlight(c,x,color) {
  glow(c,x,baseline-150,248,color+'8f');
  c.beginPath(); c.ellipse(x,baseline,166,25,0,0,TAU);
  fill(c,color+'50');stroke(c,color,6);
}

function celebrate(c,player) {
  const {id}=player;
  const [,,,,hx,hy]=form[id];
  const height=385*rects[id][7][3]/rects[id][0][3];
  spotlight(c,198,'#ffd436');
  const body=drawAthlete(c,player,{x:198,y:baseline,height,pose:7});
  const x=body.x+body.w*hx,y=body.y+body.h*hy-47;
  glow(c,x,y,133,'#ffdf467d');
  ball(c,x,y,56,-.38);
  palm(c,player,x,y+45,-.44);
  star(c,x-57,y-33,14,'#fff4a4');
  star(c,x+57,y+8,9,'#fffbee');
}

// Model the shot from the left, then mirror the pose and trajectory for
// the right shooter. The last point in the lift is also the launch point.
function lift(id,ms) {
  const [gx,gy,ex,ey]=form[id];
  const unit=385/rects[id][0][3];
  const [, ,cw,ch]=rects[id][12], [, ,sw,sh]=rects[id][15];
  const w=sw*unit, h=sh*unit;
  const px=236+w*(ex-.5),py=baseline-h*(1-ey);
  const u=smooth((ms-gather)/(release-gather));
  const angle=-.99*u-.13*smooth((ms-release)/85)+.43*smooth((ms-release-105)/200);
  const dx=mix(28,w*.29,u),dy=mix(-2,-h*.064,u);
  // Rise from bent knees with the ball fixed between the palms. Only
  // move it out in front once the arms extend.
  const rise=smooth(ms/gather);
  const stanceX=198+20*rise, stanceH=ch*unit*(1+.105*rise);
  const set=smooth((ms-gather)/100);
  const x=mix(stanceX+cw*unit*(gx-.5)+44,px+dx*Math.cos(angle)-dy*Math.sin(angle),set);
  const y=mix(baseline-stanceH*(1-gy)+29,py+dx*Math.sin(angle)+dy*Math.cos(angle),set);
  return {w,h,px,py,x,y,angle,stanceX,stanceH,progress:u};
}

function extend(c,player,pose,holding) {
  const {w,h,px,py,angle,x}=pose;
  const half=h*.155;
  // The atlas contains outstretched open palms. Pivot the forearms at
  // the elbows, clipping the original horizontal reach out of the torso.
  c.save();
  c.beginPath();
  c.rect(0,0,W,H);
  c.rect(px,py-half,236+w/2-px+2,half*2);
  c.clip('evenodd');
  drawAthlete(c,player,{x:236,y:baseline,height:h,pose:15});
  c.restore();
  c.save();
  if(holding){
    c.beginPath();c.rect(0,0,x+21,H);c.clip();
  }
  c.translate(px,py);
  c.rotate(angle);
  c.beginPath();
  c.moveTo(0,-half); c.quadraticCurveTo(-h*.11,0,0,half);
  c.lineTo(w/2,half); c.lineTo(w/2,-half);
  c.closePath();c.clip();
  c.drawImage(player.sheet,...rects[player.id][15],236-w/2-px,baseline-h-py,w,h);
  c.restore();
}

function shooter(c,player,side,ms) {
  spotlight(c,198,inks[side]);
  if(ms>contact+110){
    drawAthlete(c,player,{x:198,y:baseline,height:385,pose:1});
    return;
  }
  const pose=lift(player.id,ms);
  const {x,y,stanceX,stanceH}=pose;
  if(ms<gather){
    drawAthlete(c,player,{x:stanceX,y:baseline,height:stanceH,pose:12});
  } else extend(c,player,pose,ms<release);
  if(ms>=release)return;
  // The last part of the lift already exposes the open shooting hands.
  const t=pose.progress;
  if(t<.85)palm(c,player,x+mix(26,34,t),y+mix(-34,24,t),mix(.94,-.2,t),-1);
  ball(c,x,y,54,-.21+.58*t);
  if(t<.85)palm(c,player,x+mix(-40,-20,t),y+mix(-20,39,t),mix(.65,-.31,t));
}

// The ball travels up and away from the extended hands. Divide its height
// and radius by depth so they meet the same rim from either side.
function shot(ms,made,dir,launch) {
  const t=clamp((ms-release)/(contact-release));
  if(t<1) {
    const depth=mix(1,1.6,t);
    const x=600+dir*mix(600-launch.x,made?0:56*1.6,t)/depth;
    const target=1.6*(made?rim:rim-34);
    // At half time the depth is 1.3. Keep the arc clear of the top edge.
    const arc=4*(mix(launch.y,target,.5)-1.3*79);
    const y=(mix(launch.y,target,t)-arc*t*(1-t))/depth;
    return [x,y,54/depth];
  }
  const dt=ms-contact;
  if(made) {
    if(dt<=215)return [600,rim+.77*dt+.00055*dt*dt,34+dt*.01];
    const b=dt-215;
    return [600+dir*b*.22,417-b*.67+b*b*.002,36+b*.035];
  }
  return [600+dir*(56+dt*.386),rim-34-.64*dt+dt*dt*.00264,34+dt*.05];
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

export function drawBasketball(c,{age,last,active,done,reduced,background,players,winner}) {
  if(!backdrop || painting!==background)build(background);
  const taking=last && age>=0 && age<(reduced?950:1350);
  const finish=done&&!taking;
  const side=(taking?last.side:active)??0;
  const made=taking&&last.correct;
  const ms=taking?(reduced?contact+67:age):0;
  const color=inks[side],dir=side?1:-1;
  const dt=ms-contact;
  const ripple=dt<0?0:Math.sin(dt*.022)*Math.exp(-dt*.006);
  const stretch=made?ripple:0, sway=ripple*(made?9:16)*dir;
  const through=made && dt>=-37 && dt<155;
  c.save();
  c.lineJoin='round'; c.lineCap='round';
  c.drawImage(backdrop,0,0);
  net(c,false,stretch,sway);
  if(!through)net(c,true,stretch,sway);
  for(let i=0;i<2;i++){
    c.save();
    if(i){c.translate(W,0);c.scale(-1,1)}
    if(finish && (winner===null || winner===i))celebrate(c,players[i]);
    else if(!finish && i===side)shooter(c,players[i],i,ms);
    else drawAthlete(c,players[i],{x:193,y:565,height:342,pose:1});
    c.restore();
  }
  if(ms>=release) {
    const launch=lift(players[side].id,release);
    const [x,y,r]=shot(ms,made,dir,launch);
    const ground=mix(606,455,clamp((54-r)/20));
    oval(c,'#1011348c',x,ground,r*1.1,r*.15);
    if(dt>0)sparks(c,dt,made,color,dir);

    if(!reduced) {
      c.save();
      for(let i=6;i>0;i--){
        const [px,py,pr]=shot(ms-i*18,made,dir,launch);
        c.globalAlpha=(1-i/7)*.36*clamp((ms-release)/100)*clamp((1350-ms)/121);
        oval(c,color,px,py,pr*.88);
      }
      c.restore();
    }
    glow(c,x,y,r*1.6,'#ffe65eca');
    ball(c,x,y,r,-dir*(.37+(ms-release)*.009));
    c.globalAlpha=1;
    if(through)net(c,true,stretch,sway);
  }
  c.restore();
}
