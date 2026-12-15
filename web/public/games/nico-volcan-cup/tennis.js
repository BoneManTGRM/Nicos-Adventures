import {drawAthlete} from './athletes.js';
import {rects} from './frames.js';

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

// Paint the lines directly on the Battle arena. Its stone, timber, lights
// and reflections show through the playing surface, even under the net.
let layer,stamped;
function background(c,{background:image}) {
  if(!layer){
    layer=document.createElement('canvas');
    layer.width=1200;
    layer.height=675;
  }
  if(stamped!==image){
    const paint=layer.getContext('2d',{alpha:false});
    paint.drawImage(image,0,0,1200,675);
    paintCourt(paint);
    stamped=image;
  }
  c.drawImage(layer,0,0);
}

function paintCourt(c) {
  c.save();
  fill(c,ramp(c,0,406,0,675,'#12143d00','#0e124989','#060931be'),0,406,1200,269);
  polygon(c,ramp(c,0,446,0,647,'#03828a88','#128dba85','#08429bae'),
    106,450,1018,450,1243,647,-23,647);
  polygon(c,'#46e7ff27',328,470,796,470,918,613,299,613);
  polygon(c,'#aaf9ff1f',106,450,1018,450,1041,470,93,470);
  polygon(c,'#aaf9ff1f',-1,613,1204,613,1243,647,-23,647);
  for(const [width,ink] of [[9,'#08205388'],[5,'#e2ffffdb']]){
    line(c,ink,width,106,450,1018,450,1243,647,-23,647,106,450);
    line(c,ink,width,93,470,1041,470);
    line(c,ink,width,-1,613,1204,613);
    line(c,ink,width,328,470,299,613);
    line(c,ink,width,796,470,918,613);
    line(c,ink,width,315,532,849,532);
  }
  polygon(c,'#0c0a365c',558,442,578,442,842,656,643,656);
  for(let i=0;i<22;i++){
    const t=i/21;
    line(c,'#08164555',2,563+89*t,442+212*t,569+272*t,442+212*t);
  }
  c.restore();
}

function net(c,ripple) {
  // Far post, sagging white tape, dark woven squares and a padded near post.
  const top=t=>306+157*t+62*t*(1-t), floor=t=>442+212*t;
  const x=(t,f)=>563+89*t+ripple*Math.sin(t*Math.PI)*Math.sin(f*Math.PI);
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
  c.lineTo(652,654);c.lineTo(563,442);
  c.fillStyle='#07103073';c.fill();
  c.lineCap='round';
  for(let i=0;i<=14;i++) {
    const t=i/14;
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
  line(c,dark,5,563,442,652,654);
  line(c,'#dde7ec',7,607.5,top(.5),607.5,floor(.5));
  const tape=[];
  for(let i=0;i<=26;i++)tape.push(x(i/26,0),top(i/26));
  line(c,dark,16,...tape);
  line(c,'#fffef2',10,...tape);
  c.restore();
}

// Shoulder, racket hand, then the hand in the celebration frame. Measured
// relative to each atlas crop, before mirroring for the far player.
const joints=[
  [.67,.29, .932,.28, .815,.05],
  [.56,.21, .94,.18, .19,.04],
  [.57,.21, .95,.18, .56,.036],
  [.57,.22, .935,.21, .76,.05],
  [.63,.19, .93,.17, .31,.045],
  [.58,.22, .944,.20, .19,.04],
  [.56,.23, .937,.21, .61,.04],
  [.58,.21, .937,.19, .19,.055]
];
const hit=262, bounce=955, caught=1350, snag=654;
const foot=565, rest=[468,355], headDistance=154;

// Keep the feet planted. The leading arm turns about the shoulder and
// the wrist sweeps the strings from low to high through contact.
function stroke(id,age,breath,won=false,finished=false) {
  const [sx,sy,hx,hy,wx,wy]=joints[id];
  const pose=won?7:2;
  const height=(id===0?320:366)*(won?1.1:1)+breath*2;
  const w=height*rects[id][pose][2]/rects[id][pose][3];
  const x=won?182:202, left=x-w/2, top=foot-height;
  if(won) {
    // Some players lift the near arm. Angle those frames over the head
    // so the entire hoop stays on court, clear of both faces.
    return {pose,height,x,gripX:left+wx*w,gripY:top+wy*height,angle:wx<.65 ? 1.25 : .97};
  }
  const wind=ease(age/136),drive=ease((age-136)/(hit-136));
  const follow=ease((age-hit)/174),recover=ease((age-436)/362);
  const turn=finished ? 1.16 : .96+.26*wind-.75*drive-.52*follow+1.01*recover+breath*.026;
  const angle=finished ? 2.15 : .58+1.51*wind-.87*drive-.95*follow+.31*recover-.022*breath;
  const px=left+sx*w,py=top+sy*height;
  const dx=(hx-sx)*w, dy=(hy-sy)*height;
  const gripX=px+dx*Math.cos(turn)-dy*Math.sin(turn);
  const gripY=py+dx*Math.sin(turn)+dy*Math.cos(turn);
  return {pose,height,w,x,px,py,turn,gripX,gripY,angle};
}

function forehand(c,athlete,stance) {
  const {pose,x,height,w,px,py,turn}=stance;
  const armTop=py-height*(athlete.id===3 ? .06 : .095),armBottom=py+height*.105;
  const reach=x+w/2-px;
  // Move only the arm. Keep the hat brim out of the moving crop, and
  // lay the rounded shoulder over the joint as the arm swings through.
  const shoulder=height*(athlete.id===0 ? .039 : .048);
  const sleeveTop=armTop-py;
  c.save();
  c.translate(px,py);
  c.rotate(turn);
  c.beginPath();
  c.moveTo(0,sleeveTop);
  c.quadraticCurveTo(-height*.05,0,0,armBottom-py);
  c.lineTo(reach,armBottom-py);
  c.lineTo(reach,sleeveTop);
  c.closePath();
  c.clip();
  c.drawImage(athlete.sheet,...rects[athlete.id][pose],x-w/2-px,foot-height-py,w,height);
  c.restore();

  c.save();
  c.beginPath();
  c.rect(-300,-100,1800,900);
  c.moveTo(px,armTop);
  c.arc(px,py,shoulder,-Math.PI/2,Math.PI/2);
  c.lineTo(px,armBottom);
  c.lineTo(px+reach+2,armBottom);
  c.lineTo(px+reach+2,armTop);
  c.closePath();
  c.clip('evenodd');
  drawAthlete(c,athlete,{x,y:foot,height,pose});
  c.restore();
}

const gloves=[
  ['#f78829','#863012'],['#3586fa','#122657'],['#fa4286','#7f0b44'],['#ff4841','#841325'],
  ['#56627a','#171a25'],['#565263','#170f27'],['#ab5aff','#491378'],['#ffb62b','#b12a09']
];

// Draw the overgrip across the palm, then the fingers and thumb above
// it. The exposed white wrap and flared cap read on a small phone.
function handle(c,id,color,raised) {
  const cap=raised?24:38;
  fill(c,dark,-11,-58,22,cap+60);
  fill(c,ramp(c,-8,0,8,0,'#93acce','#ffffff','#c2cee5'),-8,-55,16,cap+55);
  for(let y=-45;y<cap;y+=9)line(c,'#54627e',2,-8,y,8,y-5);
  fill(c,dark,-14,cap,28,12);
  fill(c,color,-11,cap+3,22,6);
  const [light,shade]=gloves[id];
  const finger=(x,y,u,v,size)=>{
    line(c,'#170e21',size+4,x,y,u,v);
    line(c,shade,size,x,y,u,v);
    line(c,light,size*.64,x-1,y-1,u-2,v-2);
    line(c,'#fff6d7ab',2,u-8,v-3,u-5,v-3);
  };
  for(let i=0;i<4;i++){
    const y=12-8*i;
    finger(-9,y,7+Math.min(i,2),y+1,8);
  }
  finger(10,-9,1,-15,10);
}

function racket(c,id,side,stance,age,active) {
  const {gripX,gripY,angle}=stance;
  const color=team[side],shadow=side?'#ac113e':'#016ed8';
  c.save();
  c.translate(gripX,gripY);
  c.rotate(angle);
  c.lineCap='round';
  c.lineJoin='round';
  // Open Y throat, long enough to separate the string bed from the hand.
  for(const [width,ink] of [[16,dark],[10,shadow],[6,color]]){
    for(const dir of [-1,1])line(c,ink,width,0,-52,dir*9,-66,dir*32,-105);
  }
  handle(c,id,color,stance.pose===7);
  fill(c,dark,-12,-61,24,10);
  fill(c,color,-9,-59,18,5);
  c.translate(0,-headDistance);
  c.scale(.66*(1-.22*Math.sin(ease((age-190)/160)*Math.PI)),.71);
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

function player(c,athlete,side,age,active,breath,won,finished) {
  const stance=stroke(athlete.id,age,breath,won,finished);
  const {x,height,pose}=stance;
  c.save();
  if(side){c.translate(1200,0);c.scale(-1,1)}
  if(active||won) {
    const light=won?'#ffda32':team[side];
    glow(c,x,foot-height*.5,235,light+'94');
    oval(c,light+'99',x,foot+2,138,16);
    oval(c,'#142056',x,foot+2,127,12);
  }
  if(won) {
    drawAthlete(c,athlete,{x,y:foot,height,pose});
    diamond(c,x+151,foot-height+68,23,'#fff3ac');
    diamond(c,x-126,foot-height*.86,16,bright);
  } else forehand(c,athlete,stance);
  racket(c,athlete.id,side,stance,age,active);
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

// The hard court reverses vertical velocity once. A failed return hits
// the mesh and drops on the sender's side. Both trajectories end before
// the next question opens, even when the referee awards a shared point.
function flight(t,correct,[x,y]) {
  if(t<hit){
    // Toss clear of the backswing, then meet the center of the strings.
    const u=ease(t/hit),lift=Math.sin(t/hit*Math.PI);
    return [mix(rest[0],x,u)+64*lift,mix(rest[1],y,u)-100*lift];
  }
  if(correct){
    if(t<bounce){
      const u=(t-hit)/(bounce-hit);
      return [mix(x,702,u),mix(y,532,u)-939*u*(1-u)];
    }
    const u=clamp((t-bounce)/(caught-bounce));
    return [mix(702,1200-rest[0],u),mix(532,rest[1],u)-334*u*(1-u)];
  }
  if(t<snag){
    const u=(t-hit)/(snag-hit);
    return [mix(x,599,u),mix(y,428,u)-90*u*(1-u)];
  }
  const u=clamp((t-snag)/455);
  return [599-109*u,u<.4?428+104*(u/.4)**2:532-260*(u-.4)*(1-u)];
}

function airborne(c,last,age,athlete) {
  const {gripX,gripY,angle}=stroke(athlete.id,hit,0);
  const start=[gripX+headDistance*Math.sin(angle),gripY-headDistance*Math.cos(angle)];
  const {correct,side,shared}=last;
  c.save();
  if(side){c.translate(1200,0);c.scale(-1,1)}
  const [x,y]=flight(age,correct,start);
  const height=clamp((532-y)/310);
  const size=correct?1:1-ease((age-1065)/150);
  if(size>0) {
    oval(c,'#08224a66',x+9*height,565,38*size,10*size);
    oval(c,'#08224a66',x,565,(33-20*height)*size,7*size);
    if(age>hit && age<(correct?caught:snag+100)) {
      c.save();
      c.lineCap='round';
      for(let i=12;i>=1;i--) {
        const then=age-12*i;
        if(then<hit)continue;
        const [a,b]=flight(then,correct,start),[d,e]=flight(then+12,correct,start);
        c.globalAlpha=(13-i)*.068*(1-ease((age-1190)/145));
        line(c,team[side],6+(13-i)*3,a,b,d,e);
        line(c,'#fffc86',2+(13-i)*1.5,a,b,d,e);
      }
      c.restore();
    }
    burst(c,...start,(age-hit)/300,'#fff56a',106);
    if(correct)burst(c,702,555,(age-bounce)/240,team[side],68);
    else burst(c,599,428,(age-snag)/280,'#fff2ae',74);
    const impact=correct?bounce:snag+182;
    const squash=.18*clamp(1-Math.abs(age-impact)/54);
    ball(c,x,y,(age-hit)*.013,squash,size);
  }
  if(!correct && age>1110)ball(c,1200-rest[0],rest[1],0,0,ease((age-1110)/240));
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
    const striking=moving && side===last.side;
    player(c,frame.players[side],side,striking?age:Infinity,side===active&&!moving&&!done,
      striking?0:side?-breath:breath,done&&!moving&&(frame.winner===null||frame.winner===side),done&&!moving);
  }
  if(moving)airborne(c,last,age,frame.players[last.side]);
  else if(!done){
    const x=active?1200-rest[0]:rest[0];
    oval(c,'#04224d77',x,foot,29+breath*2,8);
    ball(c,x,rest[1]+12*breath,.35+breath*.25,0);
  }
  c.restore();
}
