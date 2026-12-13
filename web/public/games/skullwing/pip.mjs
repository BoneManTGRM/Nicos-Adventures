import {animatedPose} from './jointed-motion.mjs';
import {churroHome} from './hunt.mjs';

const pi=Math.PI;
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
    dog:part(350,870,429,362),
    churro:churroHead(image)
  };
}

// Assemble the face, hat and ears once so they stay together through
// every turn and pounce.
function churroHead(image){
  const tile=document.createElement('canvas');
  tile.width=512;tile.height=504;
  const c=tile.getContext('2d');
  c.scale(8,8);c.translate(32,40);
  c.save();
  c.translate(-21,-22);c.scale(42/350,45/381);c.translate(-3,-850);
  function layer(outline,x=0,y=0,angle=0){
    c.save();
    c.translate(x,y);c.rotate(angle);c.translate(-x,-y);
    c.clip(new Path2D(outline));
    c.drawImage(image,3,850,350,381,3,850,350,381);
    c.restore();
  }
  layer('M213 931Q272 940 290 977L306 987H338V850H213Z',265,957,1.04);
  // Continue the edge of the cheek up to the brim.
  c.save();
  c.translate(37,1039);c.transform(1,0,1.11,-1,0,0);c.translate(-37,-1039);
  layer('M37 1039H118V1138H3V1055Z');
  c.restore();
  layer('M3 1055L37 1039Q80 1026 108 984L151 937Q178 927 214 931Q271 940 291 978L305 987L353 1020V1231H3Z');
  c.restore();
  // The fringe rests just above the eyes, leaving room for the rush brows.
  c.save();c.shadowColor='#4d1208aa';c.shadowBlur=10;c.shadowOffsetY=8;
  c.drawImage(image,781,863,471,294,-22,-36.3,46,29);
  c.restore();
  earThroughBrim(c,image);
  return tile;
}

// The far side of the opening sits behind the ear. Wrap the front stitching
// over the root to seat it in the brim even when Churro faces the other way.
function earThroughBrim(c,image){
  c.save();
  c.translate(-13,-20.5);c.rotate(-.36);
  const rim=(front)=>{
    c.beginPath();
    c.ellipse(0,0,7.2,3,0,front?0:pi,front?pi:2*pi);
    c.strokeStyle='#672407';c.lineWidth=1.9;c.stroke();
    c.strokeStyle='#f5a821';c.lineWidth=1.42;c.stroke();
    c.strokeStyle='#fff6a9';c.lineWidth=.87;
    c.setLineDash([.45,.5]);c.stroke();c.setLineDash([]);
  };
  c.beginPath();c.ellipse(0,0,7.2,3,0,0,2*pi);
  c.fillStyle='#491801';c.fill();
  rim(false);
  c.save();
  c.beginPath();c.ellipse(0,0,7.2,3,0,0,pi);
  c.lineTo(-17,-20);c.lineTo(17,-20);c.closePath();c.clip();
  c.rotate(0.08);
  c.scale(0.094,0.125);c.translate(-67,-972);
  c.clip(new Path2D('M43 1037Q63 1048 102 989Q122 958 152 937L155 850H3V1018Z'));
  c.drawImage(image,3,850,152,198,3,850,152,198);
  c.restore();
  rim(true);
  c.restore();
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

function paw(c,x,y,angle,far){
  c.save();c.translate(x,y);c.rotate(angle);
  const coat=c.createLinearGradient(-4,-7,3,6);
  coat.addColorStop(0,far?'#a2490b':'#ef9118');
  coat.addColorStop(.7,far?'#dc8b3e':'#ffe5b4');
  coat.addColorStop(1,'#a74514');
  c.fillStyle=coat;c.strokeStyle='#763009';c.lineWidth=.6;
  c.beginPath();c.ellipse(0,-3,4.1,7,0,0,2*pi);c.fill();c.stroke();
  for(let i=0;i<3;i++){
    c.beginPath();c.ellipse(1+i*1.9,2-i*.3,2.3,2.3,0,0,2*pi);c.fill();c.stroke();
  }
  c.restore();
}

function puppy(c,t,phase,speed,rage){
  const run=Math.sin(phase),spring=Math.sin(2*phase)*speed;
  const bounce=1.5*spring+.66*Math.sin(t*3);
  c.save();c.scale(.9,.9);c.translate(0,1-3*speed*Math.max(0,spring));
  for(const side of [-1,1])paw(c,side*15-side*6*run*speed,-5-5*Math.max(0,run*side)*speed,side*run*speed*.6,true);
  c.save();c.translate(-5,-26+bounce);c.rotate(run*speed*.055);
  c.drawImage(art.dog.tile,-35,-25,70,50);
  c.restore();
  paw(c,-17+6*run*speed,-5-6*Math.max(0,-run)*speed,-run*speed*.6,false);
  paw(c,14-6*run*speed,-5-6*Math.max(0,run)*speed,run*speed*.6,false);
  c.save();c.translate(6,-40+bounce*.75);c.rotate(.04*Math.sin(t*5)+speed*.08*run);
  c.drawImage(art.churro,-32,-40,64,63);
  if(rage){
    c.fillStyle='#551721';c.beginPath();
    c.moveTo(-3,-7);c.lineTo(8,-3);c.lineTo(8,-1);c.lineTo(-3,-4);
    c.moveTo(12,-3);c.lineTo(17,-8);c.lineTo(17,-5);c.lineTo(12,-1);c.fill();
  }
  c.restore();
  c.restore();
}

export function drawChurro(c,time,reduced,image,rage){
  art??=prepare(image);
  const t=reduced?0:time;
  puppy(c,t,t*(rage?26:13),reduced?0:rage?1:.36,rage);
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
  const phase=a.cling?a.climbStride*1.5:a.stride*2;
  puppy(c,t,phase+.7,a.cling?.35:a.walk,false);c.restore();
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
