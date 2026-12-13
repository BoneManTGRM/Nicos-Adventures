import {animatedPose,stepPath} from './jointed-motion.mjs';
import {churroHome,strideLength} from './hunt.mjs';

const pi=Math.PI;
const dogScale=.9, trotCycles=2.5;
const dogStride=strideLength('pip')/(trotCycles*dogScale);
const mix=(a,b,t)=>a+(b-a)*t;
const point=(x,y)=>({x,y});
const interpolate=(p,q,t)=>point(mix(p.x,q.x,t),mix(p.y,q.y,t));
const length=(a,b)=>Math.hypot(b.x-a.x,b.y-a.y);

// Cut each joint from the transparent painting once, including the rounded
// overlap at the elbow. Store a cool shadow pass for the far limbs.
let art;
function prepare(image){
  function part(x,y,w,h,outline,shade=false){
    const tile=document.createElement('canvas');
    tile.width=w;tile.height=h;
    const g=tile.getContext('2d');
    g.translate(-x,-y);
    if(outline)g.clip(new Path2D(outline));
    g.drawImage(image,x,y,w,h,x,y,w,h);
    if(shade){
      g.globalCompositeOperation='source-atop';
      g.fillStyle='#1c215f52';g.fillRect(x,y,w,h);
    }
    return {x,y,tile};
  }
  // Feather the fur at the shoulders and ankles once, in atlas space.
  function blend(piece,from,to){
    const {tile,y}=piece;
    const g=tile.getContext('2d');
    const mask=g.createLinearGradient(0,from-y,0,to-y);
    mask.addColorStop(0,'transparent');mask.addColorStop(1,'black');
    g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='destination-in';
    g.fillStyle=mask;g.fillRect(0,0,tile.width,tile.height);
    return piece;
  }
  const limbs=[true,false].map(shade=>({
    upper:part(65,479,176,234,'M65 479H241V594Q204 698 128 687Q80 682 66 611Z',shade),
    tip:part(65,565,172,266,'M65 687Q83 546 189 596Q228 610 232 675V831H65Z',shade),
    thigh:part(317,506,230,254,'M317 506H547V649Q451 810 317 685Z',shade),
    shin:part(317,567,230,230,'M317 672Q391 590 476 677L476 797H317Z',shade),
    foot:part(599,557,345,236,null,shade)
  }));
  return {
    limbs,
    head:part(24,4,595,447),
    beak:part(1017,613,184,86),
    belly:part(651,3,520,481,'M651 3H1171V325C1129 501 709 509 651 325Z'),
    collar:part(651,45,520,216,'M651 47Q808 84 877 95L1000 124L1098 66H1171V256L1097 192L1033 157Q996 214 934 162L651 220Z'),
    dog:part(704,1272,429,362,'M704 1272H1133V1634H712V1398H704Z'),
    // Each expression includes the entire sombrero, its ear slit and both
    // ears. They share one pivot, even during the rapid changes of direction.
    happy:blend(part(0,840,576,432),1280,1220),
    fierce:blend(part(576,840,576,432),1280,1224),
    paws:[true,false].map(shade=>({
      haunch:blend(part(0,1272,384,392,'M0 1272H384V1586L295 1601Q239 1708 126 1630L0 1552Z',shade),1325,1518),
      hind:blend(part(95,1550,289,158,'M153 1655Q125 1520 292 1573L384 1618V1708H158Z',shade),1560,1625),
      shoulder:blend(part(400,1272,288,337,'M400 1272H688V1492L608 1540Q554 1649 461 1577L400 1496Z',shade),1330,1517),
      front:blend(part(427,1480,261,176,'M473 1601Q447 1478 601 1527L688 1558V1656H473Z',shade),1490,1555)
    }))
  };
}

function bone(c,part,p,q,ax,ay,bx,by,thickness){
  c.save();c.translate(p.x,p.y);
  c.rotate(Math.atan2(q.y-p.y,q.x-p.x));
  c.scale(length(p,q)/Math.hypot(bx-ax,by-ay),thickness);
  c.rotate(-Math.atan2(by-ay,bx-ax));
  c.drawImage(part.tile,part.x-ax,part.y-ay);
  c.restore();
}

function leg(c,limb,i,a){
  const {leg:{start,mid:knee,end:ankle},roll}=limb,tiles=art.limbs[i];
  // The deep belly hides the hips. Trail the near foot in a glide and
  // lift the opposite knee, keeping both orange feet in silhouette.
  const air=a.flight*(1-a.slamDrive);
  const end=point(ankle.x+(i?-23:12)*air,ankle.y+(i?16:10)*air);
  const mid=point(knee.x+(i?-16:5)*air,knee.y+7*air);
  bone(c,tiles.shin,mid,end,406,656,401,765,.148);
  bone(c,tiles.thigh,start,mid,443,571,422,690,.132);
  c.save();c.translate(end.x,end.y);c.rotate(roll+(i?.42:-.12)*air);
  c.drawImage(tiles.foot.tile,-12,-13,44,23);
  c.restore();
}

// For a grip, use the shared knuckle position. In free flight fan the
// flippers out from the same shoulder pivots and recover on the upstroke.
function flipper(c,limb,i,a,t,roar,grip){
  const {start,mid,end}=limb.arm,tiles=art.limbs[i];
  const near=i===1,side=near?-1:1;
  const swing=Math.cos(a.stride)*a.walk;
  const beat=Math.sin(t*10+i*.27);
  const air=a.flight*(1-a.slamDrive);
  const strike=near===Boolean(a.hand)?Math.sin(pi*a.swipe):0;
  const useRig=Math.max(grip,strike,a.throwPose,a.slamDrive);
  const glideX=side*(55+5*a.glide),glideY=-7+beat*24*(1-a.glide*.78);
  const rest=point(start.x+(near?3:38)+side*(32*swing+3*Math.sin(t*3)),start.y+(near?51:36)+4*Math.sin(2*a.stride)*a.walk);
  const reach=point(start.x+glideX,start.y+glideY);
  const free=interpolate(interpolate(rest,reach,air),point(start.x+side*49,start.y-39),roar);
  const tip=interpolate(free,end,useRig);
  const hinge=interpolate(start,tip,.40);
  hinge.x-=7*(1-air);hinge.y+=8*air;
  const elbow=interpolate(hinge,mid,useRig*.65);
  bone(c,tiles.tip,elbow,tip,142,644,79,819,.176);
  bone(c,tiles.upper,start,elbow,173,539,142,644,.174);
}

function glint(c,x,y,r){
  c.fillStyle='#fffbe3';c.beginPath();
  c.moveTo(x-r,y);c.lineTo(x-1,y-1);c.lineTo(x,y-r);c.lineTo(x+1,y-1);
  c.lineTo(x+r,y);c.lineTo(x+1,y+1);c.lineTo(x,y+r);c.lineTo(x-1,y+1);c.fill();
}

// In garment space +x goes back from the collar. Three billowing folds
// meet on a scalloped gold hem. The bottom edge trails the crest.
function cape(c,a,t,roar){
  const speed=Math.min(1,a.walk+a.flight*.86+roar);
  const lift=Math.min(1,Math.max(-1,-a.vy/460))*a.flight;
  const width=(80+32*speed)*(.28+.72*Math.abs(a.yaw??a.face));
  const flutter=Math.sin(t*5-a.stride*.14);
  const crest=-3-19*speed-27*lift+flutter*6;
  const hem=65-42*speed-35*lift+8*Math.sin(t*5-1.2);
  c.save();c.translate(-14,-105);c.scale(-width/100,1);
  const silk=c.createLinearGradient(0,0,100,0);
  ['#64001c','#cc0924','#ff3832','#91001e','#ed0d22'].forEach((v,i)=>silk.addColorStop(i/4,v));
  c.beginPath();c.moveTo(0,0);
  c.bezierCurveTo(34,1,49,crest+20,76,crest+1);
  c.quadraticCurveTo(95,crest-9,101,crest+2);
  c.bezierCurveTo(85,crest+8,109,hem-12,90,hem);
  c.quadraticCurveTo(73,hem-10,60,hem+6);
  c.quadraticCurveTo(42,hem+20,16,69);
  c.lineTo(0,27);c.closePath();
  c.lineWidth=4;c.strokeStyle='#570b20';c.stroke();
  c.lineWidth=2.5;c.strokeStyle='#ffd048';c.stroke();
  c.fillStyle=silk;c.fill();c.clip();
  c.beginPath();c.moveTo(0,3);
  c.bezierCurveTo(37,8,59,crest+37,101,crest);
  c.quadraticCurveTo(84,crest+6,92,crest+19);
  c.bezierCurveTo(55,crest+44,34,19,0,6);c.fillStyle='#7c0625';c.fill();
  c.beginPath();c.moveTo(0,8);
  c.bezierCurveTo(49,41,59,hem-11,100,hem-24);
  c.bezierCurveTo(79,hem-17,68,hem+11,22,74);
  c.fillStyle='#650725aa';c.fill();
  c.beginPath();c.moveTo(0,5);c.bezierCurveTo(39,9,52,crest+21,84,crest);
  c.strokeStyle='#ff7a48';c.lineWidth=2;c.stroke();
  c.beginPath();c.moveTo(90,hem-5);
  c.quadraticCurveTo(73,hem-15,60,hem+1);c.quadraticCurveTo(42,hem+15,16,64);
  c.strokeStyle='#ffbe46';c.lineWidth=3;c.stroke();
  c.restore();
}

function head(c,a,t,roar,jaw,reduced){
  const open=Math.max(roar,jaw);
  const tilt=.05*a.walk*Math.sin(a.stride*2)-roar*.18+.09*a.land+.06*Math.sin(pi*a.swipe)+.018*Math.sin(t*2.5);
  c.save();c.translate(2,-101);c.rotate(tilt);c.scale(.153,.153);c.translate(-315,-425);
  c.drawImage(art.head.tile,art.head.x,art.head.y);
  if(open>.01){
    c.save();c.globalAlpha*=Math.min(1,open*7);
    c.beginPath();c.moveTo(347,270);
    c.bezierCurveTo(422,301,498,294,548,314);
    c.quadraticCurveTo(469,312+22*open,506-30*open,322+66*open);
    c.quadraticCurveTo(423,364+41*open,347,270);
    c.fillStyle='#480e25';c.fill();
    c.fillStyle='#ed5c72';c.beginPath();
    c.ellipse(418,311+18*open,32,8*open,.55,0,2*pi);c.fill();
    c.translate(350,270);c.rotate(.15+.49*open);
    c.drawImage(art.beak.tile,-8,-9,238,80);c.restore();
  }
  if(!reduced){
    const blink=Math.max(0,1-Math.abs((t+1.1)%4-.085)/.085);
    if(blink){
      c.fillStyle='#111126';c.beginPath();
      c.ellipse(376,197+20*blink,59,15+29*blink,.34,0,2*pi);c.fill();
      c.beginPath();c.ellipse(516,213+16*blink,20,7+17*blink,-.28,0,2*pi);c.fill();
    }
  }
  c.restore();
}

// Diagonal pairs trot together. During the stance half of a stride, the
// toes stay on the street while the leg pivots above the ankle.
function dogLeg(c,far,front,phase,speed,bob,air){
  const parts=art.paws[far?0:1];
  const cycle=phase+(front===far ? .5 : 0);
  const step=stepPath(cycle,dogStride,7);
  const swing=-step.y*speed/7;
  const size=far?.9:1;
  const x=(front?13:-19)+(far?-11:0);
  const root=point(x+(far?4:0),(front?-18:-20)+bob);
  const heel=point(x+(front?1:2.6)+step.x*speed+(front?3:-4)*air,
    (far?-1.3:0)-5.5*size-5*air-6*swing);
  const turn=(front?-.32:.53)*air+.42*swing*Math.cos(2*pi*cycle);
  const scale=(front ? .067 : .065)*size;
  // Draw the leg back from a planted ankle. When the knee lifts, the
  // haunch tucks into the body instead of flattening against the paw.
  const extension=Math.max(1,(front?11:13)*size/Math.max(.1,length(root,heel)));
  root.x=mix(heel.x,root.x,extension);root.y=mix(heel.y,root.y,extension);
  if(front)bone(c,parts.shoulder,root,heel,531,1383,546,1568,scale);
  else bone(c,parts.haunch,root,heel,189,1394,229,1615,scale);
  const paw=front?parts.front:parts.hind;
  c.save();c.translate(heel.x,heel.y);c.rotate(turn);c.scale(scale,scale);
  c.drawImage(paw.tile,paw.x-(front?546:229),paw.y-(front?1568:1615));
  c.restore();
}

function puppy(c,t,phase,speed,rage,air=0){
  const beat=phase*2*pi;
  const rise=speed*(1-Math.cos(beat*2));
  const bob=.62*Math.sin(t*3)-rise;
  c.save();c.scale(dogScale,dogScale);
  c.imageSmoothingQuality='medium';
  dogLeg(c,true,false,phase,speed,bob,air);
  dogLeg(c,true,true,phase,speed,bob,air);
  c.save();c.translate(-5,-32+bob);c.rotate(.038*speed*Math.sin(beat));
  c.drawImage(art.dog.tile,-35,-27,71,54);
  c.restore();
  dogLeg(c,false,false,phase,speed,bob,air);
  dogLeg(c,false,true,phase,speed,bob,air);
  c.translate(9,-46+.74*bob);
  c.rotate(.022*Math.sin(t*4)+.052*speed*Math.sin(beat-.4));
  c.save();c.translate(1,15);c.scale(1,.5);
  const contact=c.createRadialGradient(0,0,2,0,0,22);
  contact.addColorStop(0,'#86300580');contact.addColorStop(1,'#86300500');
  c.fillStyle=contact;c.fillRect(-22,-22,44,44);
  c.restore();
  c.drawImage((rage?art.fierce:art.happy).tile,-33,-31,66,49.5);
  c.restore();
}

export function drawChurro(c,time,reduced,image,rage,air=0){
  art??=prepare(image);
  const t=reduced?0:time;
  const speed=rage ? 2.6*air*(1-air) : .36;
  puppy(c,t,t*(rage?4.2:2),reduced?0:speed,rage,reduced?0:air);
}

// Air currents carry Churro alongside Pip on jumps and vertical climbs.
function companion(c,a,t,reduced,s){
  const home=churroHome(a,s),facing=Math.sign(a.yaw)||a.face;
  c.save();c.translate((home.x-a.x)*facing,a.y-home.y);
  if(a.grounded){
    c.fillStyle='#180b2e66';c.beginPath();c.ellipse(-3,1,25,4,0,0,pi*2);c.fill();
  }else{
    c.save();c.translate(-3,2);
    for(let i=0;i<3;i++){
      const k=i/3;
      c.strokeStyle=i===0?'#fff2b6':'#ffdb7aac';
      c.lineWidth=1.5;
      c.beginPath();c.ellipse(0,12*k,24-19*k,3.5-k,0,7*t+i,7*t+i+5.3);c.stroke();
    }
    if(!reduced)glint(c,18*Math.sin(t*7),9+4*Math.cos(t*7),3);
    c.restore();
  }
  const phase=(a.cling?a.climbStride*1.5:a.stride*trotCycles)/(2*pi);
  const speed=a.cling?.35:Math.min(1,a.walk)*(1-a.flight);
  puppy(c,t,phase+.1,speed,false,a.flight);c.restore();
}

const grips=new WeakMap();
export function drawPip(c,a,time,reduced,image,s){
  art??=prepare(image);
  const t=reduced?0:time,roar=Math.sin(pi*a.roar);
  const {limbs,root,body,jaw}=animatedPose(a,'cinderjaw',time,reduced);
  const target=Number(!!a.cling||!!a.haul);
  const previous=grips.get(a);
  const grip=previous?mix(previous.value,target,1-Math.exp(-40*(time-previous.time))):target;
  grips.set(a,{value:grip,time});
  function rootFrame(){c.translate(root.x,root.y);c.rotate(root.angle);c.translate(0,66);}
  function bodyFrame(){c.translate(body.x,body.y-66);c.rotate(body.tilt);c.translate(0,66);}
  c.save();rootFrame();bodyFrame();cape(c,a,t,roar);c.restore();
  c.save();rootFrame();
  flipper(c,limbs[0],0,a,t,roar,grip);
  leg(c,limbs[0],0,a);leg(c,limbs[1],1,a);
  c.save();bodyFrame();
  c.drawImage(art.belly.tile,-43,-115,86,91);
  head(c,a,t,roar,jaw,reduced);
  c.drawImage(art.collar.tile,-43,-115+42*91/481,86,216*91/481);
  if(!reduced)glint(c,15,-94,2.5+2.2*Math.sin(t*3));
  c.restore();
  flipper(c,limbs[1],1,a,t,roar,grip);
  c.restore();
  if(!(s.ultimate>0&&s.cast?.monster==='pip'))companion(c,a,t,reduced,s);
}
