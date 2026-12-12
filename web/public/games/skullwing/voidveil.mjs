import { carryAnchor } from './nacho-moves.mjs';
import { BITE, RELEASE } from './pedestrians.mjs';

const mix = (a,b,t) => a+(b-a)*t;
const ease = x => {const t=Math.min(1,Math.max(0,x)); return t*t*(3-2*t);};
const tau = Math.PI*2;

// The shell and one uninterrupted curl from the standing pose. Round ends overlap
// at each joint so the painted suckers stay attached as the arms coil and uncoil.
const shell = 'M0 0H405V183L290 179Q266 161 251 165Q218 147 208 194Q182 163 158 199Q142 166 118 187L116 162L109 180H0Z';
const curl = 'M157 205Q181 169 208 199C226 252 180 282 156 322C139 351 194 354 175 392Q159 410 146 393L150 385Q165 402 164 381C159 362 99 358 118 296C131 252 179 251 161 205Z';
const pivots = [[183,169],[187,224],[161,274],[135,323],[160,369]];
const radii = [26,23,21,15,8];
let art;
function prepare(atlas){
  function cut(x,y,w,h,path){
    const tile=document.createElement('canvas');
    tile.width=w;tile.height=h;
    const g=tile.getContext('2d');
    g.translate(-x,-y);
    g.clip(new Path2D(path));
    g.drawImage(atlas,0,830,405,411,0,0,405,411);
    return tile;
  }
  const crown=cut(83,10,258,191,shell);
  const core=cut(122,139,155,110,'M122 139H277V181C255 252 162 260 122 194Z');
  const tentacle=cut(110,166,110,240,curl);
  function shade(tile){
    const other=tile.cloneNode(false),g=other.getContext('2d');
    g.drawImage(tile,0,0);
    g.globalCompositeOperation='source-atop';
    g.fillStyle='#17084266';
    g.fillRect(0,0,tile.width,tile.height);
    return other;
  }
  const joints=pivots.map(([x,y],i)=>{
    const [ex,ey]=pivots[i+1]||[151,397];
    const len=Math.hypot(ex-x,ey-y),angle=Math.atan2(ey-y,ex-x);
    const cv=document.createElement('canvas');
    cv.width=Math.ceil(len)+60;cv.height=60;
    const g=cv.getContext('2d');
    g.translate(30,30);
    g.beginPath();
    g.moveTo(0,-radii[i]);
    if(i<4)g.arc(len,0,radii[i+1],-Math.PI/2,Math.PI/2);
    else {g.lineTo(len+29,-29);g.lineTo(len+29,29);}
    g.arc(0,0,radii[i],Math.PI/2,Math.PI*1.5);
    g.clip();g.rotate(-angle);g.drawImage(tentacle,110-x,166-y);
    return {cv,shadow:shade(cv),len};
  });
  return {crown,core:shade(core),joints};
}

function strand(c,{path,side,size,far}){
  let angle;
  for(let i=0;i<5;i++){
    const [x,y]=path[i],{cv,shadow,len}=art.joints[i];
    let scale=size;
    if(i<4){
      const dx=path[i+1][0]-x,dy=path[i+1][1]-y;
      angle=Math.atan2(dy,dx);
      scale=Math.max(size*.50,Math.hypot(dx,dy)/len);
    }else angle-=side*.8;
    c.save();
    c.translate(x,y);c.rotate(angle);c.scale(scale,-side*size);
    c.drawImage(far?shadow:cv,-30,-30);
    c.restore();
  }
}

// Ease the tentacles into new holds. The shell shifts 33 units as it reaches
// the roof, so keep the previous pose in world space across that transition.
const playback = new WeakMap();
function settle(a,time,pose){
  let state=playback.get(a);
  if(!state){state={};playback.set(a,state);}
  if(state.wall!==a.cling){
    state.from=time-state.time<.09?state.pose:null;
    state.start=time;
    state.wall=a.cling;
    state.shift=state.from?Math.min(55,Math.max(-55,(state.worldX-a.x)*a.face)):0;
  }
  const src=state.from;
  if(src){
    const k=ease((time-state.start)/.094);
    if(k>=1||state.face!==a.face)state.from=null;
    else {
      pose.x=mix(src.x+state.shift,pose.x,k);
      pose.y=mix(src.y,pose.y,k);
      pose.roll=mix(src.roll,pose.roll,k);
      pose.limbs.forEach(({path},i)=>{
        for(let j=0;j<path.length;j++){
          const [x,y]=src.limbs[i].path[j];
          path[j][0]=mix(x+state.shift,path[j][0],k);
          path[j][1]=mix(y,path[j][1],k);
        }
      });
    }
  }
  state.pose=pose;state.time=time;state.worldX=a.x;state.face=a.face;
}

// The far arm braces against the high hold as its partner sweeps up. The
// contact half of the cycle cancels the body's 76-unit climb stride.
function grip(phase){
  const t=phase-Math.floor(phase);
  return t<.5?76*t-19:19-38*ease(2*t-1);
}
export function drawVoidveil(c,a,time,reduced,atlas){
  art??=prepare(atlas);
  const t=reduced?0:time, facing=Math.sign(a.yaw??a.face)||a.face;
  const turn=1-Math.abs(a.yaw??a.face);
  const {haul,cling,flight,land,slamDrive:slam}=a;
  const walk=a.walk*(1-flight), rise=Math.sin(Math.PI*a.roar);
  const wall=cling?(cling.building.x+cling.building.w*cling.side/2-a.x)*a.face:0;
  const left=cling?cling.building.h-a.y:0;
  const mount=cling?ease(1-left/72):0, climb=cling?1-mount:0;
  const anchor=haul?carryAnchor(a):null;
  const lift=haul?.phase==='lift'||haul?.phase==='tear';
  const bite=haul?.phase==='eat';
  const hold=lift?ease(haul.age/.1):bite?1-ease((haul.age-BITE)/(RELEASE-BITE)):Number(!!haul);
  const sw=1-a.swipe, attack=anchor?0:ease(sw/.26)*(1-ease((sw-.38)/.62));
  const shock=land*ease((1-land)/.16);
  const swing=Math.sin(a.stride)*walk;
  let x=mount*(wall+9)-climb*13+attack*8-6*turn+1.8*swing;
  let y=-103+shock*13+slam*5-rise*8-4*flight+2.5*walk*Math.cos(2*a.stride)
    +climb*2*Math.sin(a.climbStride)+1.9*Math.sin(t*3);
  let roll=.05*swing+.13*attack+.23*slam-.16*climb-.13*rise+.018*Math.sin(t*2);

  const limbs=[];
  // Each arm follows a cubic from the shell to its grip. Free tips float in
  // opposite phases, then lock to the same world-space point used by drawHeld.
  for(const side of [-1,1]){
    const beat=Math.sin(t*4+side*1.5);
    const sx=x+side*18,sy=y+13+side*roll*18;
    let tx=sx+side*(44+11*rise+6*a.glide+5*beat),ty=sy+38-7*beat-56*rise;
    tx-=flight*18+side*swing*9;ty+=flight*13-18*a.glide+side*swing*6;
    tx=mix(tx,sx+side*20,slam);ty=mix(ty,-12,slam);
    const step=grip(a.climbStride/tau+(side>0?0:.5));
    tx=mix(tx,wall+10,climb);
    ty=mix(ty,Math.max(-left,-111+side*33+step),climb);
    const strike=side===(a.hand?1:-1)?attack:0;
    tx=mix(tx,cling?wall+19:89,strike);ty=mix(ty,-55,strike);
    if(anchor&&(side>0||haul.kind==='plane'||haul.kind==='car')){
      tx=mix(tx,(anchor.x-a.x)*facing+side*5,hold);
      ty=mix(ty,a.y-anchor.y+4,hold);
    }else if(a.throwPose>0&&a.releaseHand&&(side>0||a.throwKind==='plane'||a.throwKind==='car')){
      const drive=Math.sin(Math.PI*a.throwPose);
      tx=mix(tx,a.releaseHand.x,ease(a.throwPose))+63*drive;
      ty=mix(ty,a.releaseHand.y,ease(a.throwPose));
    }
    const bow=(1-strike)*(1-slam);
    const path=[[sx,sy]];
    for(let i=1;i<=4;i++){
      const k=i*.25,arc=3*k*(1-k)*bow;
      path.push([mix(sx,tx,k)+side*arc*(9+hold*38+climb*23),
        mix(sy,ty,k)+arc*((1-k)*26-k*28+beat*7+22*rise)+k*(1-k)*strike*48]);
    }
    limbs.push({path,side,size:.38+.055*strike,far:side<0});
  }

  // Four supporting curls move in a travelling wave. As Voidveil lifts off,
  // they trail the direction of travel and tighten underneath for a dive.
  for(const i of [-.45,-1,1,.25]){
    const side=Math.sign(i)||1,phase=i*2.1,shift=t*3.4+phase;
    const wave=Math.sin(shift), push=walk*Math.sin(a.stride+phase);
    const root=x+i*16;
    const trail=flight*(-26+8*Math.sin(t*7+phase))*(1-slam);
    const spread=i*(29+12*shock+13*rise+11*a.glide)+11*push+4*wave;
    const footY=(i===.25?-13:-18)-Math.max(0,push)*12-flight*13;
    const footX=mix(mount*(wall+9)+spread+trail,wall-5+i*5,climb);
    const floor=mix(footY,-25+grip(a.climbStride/tau+i/3),climb);
    const path=[[root,y+12]];
    for(let j=1;j<=4;j++){
      const k=j*.25, arc=Math.sin(Math.PI*k);
      path.push([mix(root,footX,k)+side*arc*(14-4*Math.cos(shift-3*k))-side*6*Math.sin(tau*k),
        mix(y+12,floor,k)]);
    }
    limbs.push({path,side,size:i===.25?.48:.43,far:i===-.45});
  }

  const pose={x,y,roll,limbs};
  settle(a,time,pose);
  ({x,y,roll}=pose);
  c.save();
  c.translate(x,y);c.rotate(roll);c.scale(-.41,.41);
  c.drawImage(art.core,-83,24);
  c.restore();
  for(const limb of limbs)strand(c,limb);

  c.save();
  c.translate(x,y);c.rotate(roll);
  c.scale(-.41*(1+.07*shock+.08*rise),.41*(1-.07*shock+.06*rise));
  c.translate(-205,-115);
  c.drawImage(art.crown,83,10);
  const blink=reduced?0:Math.max(0,1-Math.abs((t+1.3)%4.7-.09)/.09);
  const opening=1-Math.max(blink,.5*shock,.36*attack);
  c.save();c.beginPath();
  c.moveTo(134,110);c.bezierCurveTo(144,86,165,79,188,97);
  c.lineTo(208,118);c.bezierCurveTo(169,158,122,158,134,110);
  c.clip();
  c.fillStyle='#351044';c.fillRect(127,80,82,75);
  c.translate(161,118);c.scale(1,opening);c.translate(-161,-118);
  c.drawImage(atlas,126,910,85,73,126-3*attack+3*turn+Math.sin(t*2.7),80,85,73);
  if(rise>0){
    c.globalAlpha*=rise*.68;c.fillStyle='#fff4b7';c.fillRect(127,80,82,75);
  }
  c.restore();
  if(rise>0&&!reduced){
    const halo=c.createRadialGradient(161,117,1,161,117,104);
    halo.addColorStop(0,'#ffffe2');halo.addColorStop(.45,'#ff76dd88');halo.addColorStop(1,'#f42cff00');
    c.globalAlpha*=rise;
    c.fillStyle=halo;c.fillRect(57,13,208,208);
    c.fillStyle='#ffedbd';c.beginPath();
    c.moveTo(35,117);c.lineTo(161,113);c.lineTo(265,117);c.lineTo(161,121);c.fill();
  }
  c.restore();
}
