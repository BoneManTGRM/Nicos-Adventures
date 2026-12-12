// Court coordinates are metres. A player's local +Z points forward, +X left.
export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export const mix=(a,b,t)=>a+(b-a)*t;
const turn=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*clamp(t);
export const smooth=t=>clamp(t)**2*(3-2*clamp(t));
const arc=t=>4*clamp(t)*(1-clamp(t));
const rim={x:0,z:-5.5,y:3.05};
const tau=2*Math.PI;
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const toward=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);
export const range=p=>distance(p,rim);
export const perfect=r=>Math.max(.079,.17-r*.009);
export const charge=s=>1-Math.abs(1-(s.age/.96)%2);
const human=(x,z,hand)=>({x,z,yaw:toward({x,z},rim),hand,run:0,stride:0,step:0,air:0,bend:0,beat:0,catch:0,wave:0});
export function newCourt(timed=false){
  const s={players:[human(-.9,.35,-1),human(1.35,-2.45,1)],active:0,clock:0,timed,remaining:60,started:false,
    target:null,landing:false,phase:'dribble',age:0,score:0,streak:0,goals:0,attempts:0,net:0,combo:0,style:0,
    ball:{x:0,y:1,z:0},mark:'',message:'',ttl:0};
  carry(s);
  return s;
}
export const owner=s=>s.players[s.active];
function phase(s,id){s.age=0;s.phase=id}
function say(s,id,t=1.2){s.ttl=t;s.message=id}
function local(p,x,y,z){
  const a=Math.sin(p.yaw),b=Math.cos(p.yaw);
  return {x:p.x+b*x+a*z,y:y+p.air,z:p.z-a*x+b*z};
}
export function relative(p,b){
  const a=Math.sin(p.yaw),c=Math.cos(p.yaw),dx=b.x-p.x,dz=b.z-p.z;
  return {x:c*dx-a*dz,y:b.y-p.air,z:a*dx+c*dz};
}
const blend=(a,b,t)=>({x:mix(a.x,b.x,t),y:mix(a.y,b.y,t),z:mix(a.z,b.z,t)});
const canMove=s=>['dribble','spin','cross','wave','loose','flight'].includes(s.phase);
const handling=s=>['dribble','spin','cross','wave'].includes(s.phase);
function carry(s){
  const p=owner(s),h=p.hand;
  let b=local(p,h*.416,1.07-.95*(2*p.beat-1)**2,.28);
  if(p.catch>0&&s.phase==='dribble')b=blend(b,local(p,0,1.21,.39),smooth(p.catch/.22));
  if(s.phase==='cross'){
    const t=clamp(s.age/.43);
    b=local(p,h*.43*Math.cos(Math.PI*t),1.02-.9*arc(t),.39);
  }else if(s.phase==='gather'||s.phase==='fake'){
    const f=s.phase==='fake'?Math.sin(Math.PI*clamp(s.age/.58)):1;
    b=blend(s.pick,local(p,h*.12,1.56-p.bend,.39),smooth(s.age/.22)*f);
    if(s.phase==='fake')b=blend(local(p,h*.416,1.07,.28),b,smooth((.58-s.age)/.19));
  }else if(s.phase==='release'){
    b=blend(s.pick,local(p,h*.127,1.99,.37),smooth(s.age/.225));
  }else if(s.phase==='dish'){
    b=blend(s.pick,local(p,0,1.31,.68),smooth(s.age/.21));
  }else if(s.phase==='dunk'){
    b=blend(s.pick,local(p,h*.18,2.06,.28),smooth(s.age/.39));
    b=blend(b,{x:0,y:3.24,z:rim.z},smooth((s.age-.39)/.15));
  }
  s.ball=b;
}
function begin(s,id){
  s.pick={...s.ball};phase(s,id);
}
// The free player runs to the tapped spot. The ball handler always has
// priority, so the runner steers around them and stops short of an occupied spot.
export function directMate(s,spot){
  if(!handling(s)||s.landing||!Number.isFinite(spot.x)||!Number.isFinite(spot.z))return;
  s.target={x:clamp(spot.x,-6.4,6.4),z:clamp(spot.z,-5.15,6.3)};
  s.started=true;
  say(s,'cut',.78);
}
function followRoute(s,p,mate,dt){
  const dest=s.target;
  // A frame split into 120 Hz steps can end in a rounding remainder.
  // It cannot move the runner enough to evaluate a collision reliably.
  if(!dest||dt<1e-9)return;
  const left=distance(mate,dest),gap=distance(mate,p);
  if(left<.05||(gap<.95&&distance(p,dest)<.9)){
    s.target=null;return;
  }
  let angle=toward(mate,dest);
  const obstacle=toward(mate,p),diff=angle-obstacle;
  if(gap<1.55&&Math.cos(diff)>0&&Math.abs(gap*Math.sin(diff))<.92){
    angle=obstacle+(Math.sin(diff)<0?-1:1)*Math.asin(clamp(.92/gap));
  }
  const step=Math.min(left,dt*3.73);
  const x=clamp(mate.x+Math.sin(angle)*step,-6.48,6.48);
  const z=clamp(mate.z+Math.cos(angle)*step,-5.22,6.4);
  if(Math.hypot(x-p.x,z-p.z)<.8899||Math.hypot(x-mate.x,z-mate.z)<step*.05){
    s.target=null;return;
  }
  mate.run=mix(mate.run,.85,clamp(dt*19));
  mate.stride+=dt*1.6;
  mate.yaw=turn(mate.yaw,angle,dt*14);
  mate.x=x;mate.z=z;
}
export function input(s,id,fx=()=>{}){
  if(s.phase==='over'||s.landing)return;
  const p=owner(s),mate=s.players[1-s.active],r=range(p);
  if(id==='up'){
    if(s.phase!=='gather')return;
    // Quick taps are assisted close shots. Longer holds use the actual release.
    s.error=s.age<.21?(r<5.1?.03:-.23):charge(s)-.68;
    s.shotRange=r;
    s.attempts++;
    begin(s,'release');return;
  }
  if(s.phase==='loose'&&id==='pass'){give(s,s.active,fx);return}
  if(!handling(s))return;
  if(id==='cross'||id==='spin'){
    if(s.phase!=='dribble')return;
    s.face=p.yaw;phase(s,id);
    say(s,id,.62);fx('trick');s.started=true;return;
  }
  if(s.phase==='cross'&&s.age>.215)p.hand*=-1;
  if(id==='wave'){p.wave=1.35;phase(s,'wave');return}
  p.wave=0;s.started=true;
  if(id==='pass'){
    s.target=null;begin(s,'dish');s.dest=toward(p,mate);return;
  }
  if(id==='fake'){begin(s,'fake');fx('trick');return}
  if(id!=='shoot')return;
  if(r<=1.74){
    s.target=null;s.from={x:p.x,z:p.z};s.heading=toward(p,rim);
    // If a previous pass left the receiver under the rim, free a landing lane.
    const end={x:-.39*Math.sin(s.heading),z:rim.z-.39*Math.cos(s.heading)};
    const dx=end.x-p.x,dz=end.z-p.z;
    const u=clamp(((mate.x-p.x)*dx+(mate.z-p.z)*dz)/Math.max(.0001,dx*dx+dz*dz));
    const lane={x:p.x+u*dx,z:p.z+u*dz};
    const side=mate.x>=lane.x?1:-1;
    s.space=distance(lane,mate)<1?{from:mate.x,to:side*(Math.max(side*p.x,side*end.x)+1.02)}:null;
    s.shotRange=r;s.attempts++;begin(s,'dunk');fx('shoot');
  }else begin(s,'gather');
}
function give(s,i,fx){
  s.active=i;phase(s,'dribble');
  const p=owner(s);p.beat=.5;p.catch=.22;carry(s);fx('catch');
}
function score(s,fx,dunk=false){
  const pts=s.shotRange>=6.25?3:2;
  s.score+=pts;s.streak++;s.goals++;
  s.net=1;s.lastPoints=pts;s.style|=s.combo;s.combo=0;
  if(dunk)s.style|=8;
  if(pts===3)s.style|=16;
  say(s,dunk?'dunk':pts===3?'three':'basket',1.5);
  fx('swish');fx('score');if(dunk||s.streak%3===0)fx('cheer');
}
function launch(s,fx){
  const p=owner(s),r=s.shotRange,good=Math.abs(s.error)<=perfect(r);
  const off=good?0:Math.sign(s.error)*(.27+Math.abs(s.error)*1.75);
  const dx=(rim.x-p.x)/r,dz=(rim.z-p.z)/r;
  const t=.83+.066*r;
  const b=s.ball;
  b.vx=(rim.x+dx*off-b.x)/t;b.vz=(rim.z+dz*off-b.z)/t;
  b.vy=(rim.y-b.y)/t+4.905*t;
  s.mark=good?'on':off<0?'short':'long';
  phase(s,'flight');fx('shoot');
}
function fall(s,fx){
  const b=s.ball;
  b.vx=(b.vx||0)*.18;b.vz=Math.abs(b.vz||0)*.32+.56;b.vy=-2;
  phase(s,'loose');
}
function physics(s,dt,fx){
  const b=s.ball,p=owner(s),y=b.y;
  b.x+=dt*b.vx;b.z+=dt*b.vz;b.y+=dt*(b.vy-4.905*dt);b.vy-=dt*9.81;
  if(b.z<-5.78&&b.vz<0&&b.y>=2.76&&b.y<=4.05&&Math.abs(b.x)<1.02){
    b.z=-5.78;b.vz*=-.52;fx('board');
  }
  if(s.phase==='flight'){
    const d=range(b);
    if(y>=rim.y&&b.y<rim.y&&d<=.137){
      score(s,fx);fall(s,fx);
    }else if((d-.24)**2+(b.y-3.05)**2<.126**2&&b.vy<0){
      b.vy=Math.abs(b.vy)*.38;b.vz=Math.abs(b.vz)*.25+1;
      b.vx=(b.x>=0?1:-1)*1.15;fx('rim');
    }
    if(s.phase==='flight'&&b.y<2.81&&b.vy<0){
      s.streak=0;s.combo=0;say(s,s.mark==='on'?'rim':s.mark);
      phase(s,'loose');
    }
  }
  if(b.y<=.12){
    b.y=.12;b.vy=-b.vy*.61;b.vz*=.80;b.vx*=.80;
    if(b.vy>.36)fx('bounce',clamp(b.vy*.24,.15,1));
  }
  if(s.phase==='loose'&&!s.landing&&((b.y<1.34&&distance(p,b)<.86)||s.age>1.6||Math.abs(b.x)>7||Math.abs(b.z)>7)){
    s.pick={...b};phase(s,'return');
  }
}
export function tickCourt(s,dt,move,fx=()=>{}){
  if(s.phase==='over')return;
  s.clock+=dt;s.age+=dt;s.ttl=Math.max(0,s.ttl-dt);s.net=Math.max(0,s.net-2.9*dt);
  const p=owner(s),mate=s.players[1-s.active];
  const v=canMove(s)&&!s.landing?Math.min(1,Math.hypot(move.x,move.z)):0;
  if(v>.01){
    s.started=true;
    const speed=4.45*(s.phase==='spin'?1.23:1)*dt;
    p.x=clamp(p.x+move.x*speed,-6.48,6.48);
    p.z=clamp(p.z+move.z*speed,-5.22,6.4);
    const sep=distance(p,mate);
    if(sep<.89){
      const a=toward(p,mate);
      mate.x=clamp(mate.x+Math.sin(a)*(.89-sep),-6.53,6.53);
      mate.z=clamp(mate.z+Math.cos(a)*(.89-sep),-5.3,6.53);
      if(distance(p,mate)<.88999){
        p.x=clamp(mate.x-.89*Math.sin(a),-6.48,6.48);
        p.z=clamp(mate.z-.89*Math.cos(a),-5.22,6.4);
      }
    }
  }
  if(s.timed&&s.started)s.remaining=Math.max(0,s.remaining-dt);
  if(s.timed&&!s.remaining&&!['release','flight','dunk'].includes(s.phase)){
    phase(s,'over');fx('whistle');return;
  }
  p.run=mix(p.run,v,clamp(dt*17));
  followRoute(s,p,mate,dt);
  const dir=v>.03?Math.atan2(move.x,move.z):toward(p,rim);
  const aim=s.phase==='dish'?s.dest:dir;
  p.yaw=turn(p.yaw,aim,dt*(s.phase==='dish'||s.phase==='release'?25:14));
  if(!s.target){
    mate.run=mix(mate.run,0,clamp(dt*16));
    mate.yaw=turn(mate.yaw,toward(mate,p),dt*(s.phase==='dish'?18:6));
  }
  p.wave=Math.max(0,p.wave-dt);
  p.catch=Math.max(0,p.catch-dt);
  const stride=p.stride;
  p.stride+=dt*(p.run<.48?p.run*2.6:1.12+p.run*.57);
  if(Math.floor(stride*2)!==Math.floor(p.stride*2)&&p.run>.2)fx('step',p.run*.5);
  if(handling(s)){
    p.beat+=dt*(1.44+p.run*.66);
    if(p.beat>=1){p.beat-=1;if(s.phase!=='cross')fx('bounce')}
  }
  p.air=0;p.bend=0;
  if(s.phase==='spin'){
    p.yaw=s.face+tau*smooth(s.age/.62)*p.hand;
    if(s.age>=.62){s.combo|=2;phase(s,'dribble')}
  }
  if(s.phase==='cross'&&s.age>=.43){s.combo|=1;p.hand*=-1;p.beat=.5;phase(s,'dribble')}
  if(s.phase==='wave'&&!p.wave)phase(s,'dribble');
  if(s.phase==='fake'&&s.age>=.58){p.beat=.5;phase(s,'dribble')}
  if(s.phase==='gather')p.bend=.118*smooth(s.age/.19);
  if(s.phase==='dunk'){
    const f=smooth(s.age/.51);
    if(s.space){
      mate.x=mix(s.space.from,s.space.to,smooth(s.age/.38));
      mate.run=.38*Math.sin(Math.PI*clamp(s.age/.38));
      mate.stride+=mate.run*dt*3;
    }
    p.yaw=s.heading;
    p.x=mix(s.from.x,-.39*Math.sin(s.heading),f);
    p.z=mix(s.from.z,rim.z-.39*Math.cos(s.heading),f);
    p.air=1.17*arc((s.age-.05)/.95);
    if(s.age>=.54){
      score(s,fx,true);s.ball={x:0,y:3.04,z:rim.z};fall(s,fx);
      s.landing=true;
    }
  }
  if(s.phase==='release'||s.phase==='flight'){
    const t=s.phase==='release'?s.age:s.age+.225;
    p.bend=.1*(1-smooth(t/.09));p.air=.44*arc((t-.04)/.55);
  }
  if(s.landing){
    p.air=1.17*arc((s.age+.49)/.95);
    if(s.age>=.46)s.landing=false;
  }
  if(s.phase==='flight'||s.phase==='loose')physics(s,dt,fx);
  else if(s.phase==='delivery'||s.phase==='return'){
    const pass=s.phase==='delivery',u=clamp(s.age/(pass?s.passTime:.34));
    const target=pass?mate:p;
    s.ball=blend(s.pick,local(target,0,1.21,.39),u);
    s.ball.y+=arc(u)*(pass?.28:.5);
    if(u>=1){
      if(pass){s.combo|=4;say(s,'assist',.72)}
      give(s,pass?1-s.active:s.active,fx);
    }
  }else{
    carry(s);
    if(s.phase==='release'&&s.age>=.225)launch(s,fx);
    if(s.phase==='dish'&&s.age>=.21){
      s.passTime=.19+distance(p,mate)*.045;
      begin(s,'delivery');fx('pass');
    }
  }
}
// Snapshots contain only simulation values. Rewind restores player control,
// the ball, score, time and poses together, then play can branch immediately.
export function timeMachine(){
  let frames=[],budget=0;
  return {
    remember(s,dt){
      budget+=dt;if(budget<1/30-1e-8)return;
      budget-=1/30;
      if(frames.length>=180)frames.shift();
      frames.push({...s,ball:{...s.ball},players:s.players.map(p=>({...p}))});
    },
    rewind(s,dt){
      budget+=2*dt;
      while(frames.length&&budget>=1/30){
        budget-=1/30;
        const previous=frames.pop();
        for(const key of Object.keys(s))if(!(key in previous))delete s[key];
        Object.assign(s,previous);
      }
      if(!frames.length)budget=0;
      return !!frames.length;
    },
    get size(){return frames.length}
  }
}
