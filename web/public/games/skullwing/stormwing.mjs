// Skullwing's large portrait tiles share a neck pivot. The wing wrists travel
// around separate shoulders and the outer spars follow the downstroke.
let sheet;
export function stormArt(retry=false){
  if(typeof Image!=='function')return null;
  if(!sheet || (retry&&sheet.complete&&!sheet.naturalWidth)){
    sheet=new Image();
    sheet.decoding='async';
    sheet.src=new URL('./skullwing-painted.webp',import.meta.url).href;
  }
  return sheet;
}
export function stormReady(){
  return sheet?.complete && sheet.naturalWidth;
}

const tau=2*Math.PI;
function light(c,x,y,r,color){
  const gradient=c.createRadialGradient(x,y,0,x,y,r);
  gradient.addColorStop(0,'#ffffff');
  gradient.addColorStop(.2,color+'d8');
  gradient.addColorStop(1,color+'00');
  c.fillStyle=gradient;
  c.fillRect(x-r,y-r,r*2,r*2);
}
function arc(c,path,width,alpha){
  c.save();
  c.globalCompositeOperation='lighter';
  c.lineCap='round';
  c.lineJoin='round';
  for(const [k,opacity,color] of [[6,.15,'#2a57ff'],[2.7,.46,'#10caff'],[1,.94,'#b5ffff']]){
    c.globalAlpha=alpha*opacity;
    c.lineWidth=width*k;
    c.strokeStyle=color;
    c.stroke(path);
  }
  c.restore();
}
const pattern=[
  'M411 315L335 326L343 318L261 334L275 323L204 332L161 344L186 341L119 357L59 391M262 334L217 357L224 347L176 371L134 389',
  'M405 317L326 352L340 338L297 363L273 364L275 373L239 385L214 416L217 400L175 443M297 363L278 389L261 394L244 426',
  'M408 317L365 375L370 357L343 394L345 399L322 438L323 421L302 470M344 397L345 426L366 454L351 448L371 476',
  'M411 314Q380 366 398 431L402 417L411 482',
];
let veins;
function wing(c,pose,a,t,near,reduced){
  const {angle,fold}=pose.wing;
  const air=a.flight*(1-a.slamDrive),power=pose.voice||0;
  const flap=angle*(1-.37*a.glide);
  const wrist=air*(.27+.11*Math.cos(8.4*t))+.075*power;
  const breath=reduced?0:.035*Math.sin(t*2.6);
  const sweep=(near?.19:.45)+flap+breath-.30*fold+.08*power;
  const span=(near?.25:.218)*(1+.075*air-.9*fold);
  c.save();
  // Pivot inside the shoulder tuft so even a full downstroke stays rooted
  // in the back. The wrist rolls as the wing extends and tucks for a dive.
  c.translate(near?-20:21,near?-94:-98);
  if(!near)c.scale(-1,1);
  c.transform(1,0,near?.27:.44,1,0,0);
  c.rotate(.09+flap*.40-wrist*.35+sweep);
  c.scale(span,(near?.327:.308)*(1+.09*air-.42*fold));
  c.translate(-450,-465);
  c.drawImage(sheet,1,near?280:532,490,249,1,280,490,249);
  veins??=pattern.map(data=>new Path2D(data));
  for(let i=0;i<veins.length;i++){
    const pulse=reduced?0:.14*Math.sin(t*6-i*.73);
    arc(c,veins[i],2.2+air+power,Math.min(1,(near?.48:.36)+pulse+.27*air+.42*power));
  }
  light(c,411,314,18+air*8,'#3dbdff');
  c.restore();
}
export function stormWings(c,a,pose,time,reduced){
  const {root,body}=pose;
  c.save();
  c.translate(root.x,root.y);c.rotate(root.angle);
  c.translate(body.x,body.y);c.rotate(body.tilt);c.translate(0,66);
  wing(c,pose,a,time,false,reduced);
  wing(c,pose,a,time,true,reduced);
  c.restore();
}

// The skull is a separate, larger painting. Clip off the original muzzle
// where the neck passes behind it, keeping the painted torso and shoulders.
export function stormHead(c,image,tile,core,pose){
  c.save();
  c.beginPath();
  c.moveTo(-110,-150);c.lineTo(33,-150);c.lineTo(40,-86);
  c.lineTo(65,-70);c.lineTo(65,-25);c.lineTo(-110,-25);c.closePath();c.clip();
  c.drawImage(image,...tile,...core);
  c.restore();
  const {jaw,body,voice=0,nod=0}=pose;
  const open=voice>.33 || jaw>.16;
  c.save();
  c.translate(29,-104);
  c.rotate(nod-body.tilt*.45-.19*voice+.1*jaw);
  c.scale(.314,.314);
  c.translate(-62,-132);
  if(open)c.drawImage(sheet,535,1,244,251,0,4,244,251);
  else c.drawImage(sheet,285,1,243,246,0,0,243,246);
  c.globalCompositeOperation='lighter';
  for(const [x,y] of open?[[158,74],[207,81]]:[[155,83],[205,91]]){
    light(c,x,y,(x>190?16:27)+voice*14,'#00dfff');
    c.fillStyle='#cfffff';
    c.beginPath();c.ellipse(x,y,x>190?5:12,4.4,.2,0,tau);c.fill();
  }
  c.restore();
}

let claw;
export function thunderFist(c,reach,power){
  const {mid,end}=reach;
  c.save();
  c.translate(end.x,end.y);
  c.rotate(Math.atan2(end.y-mid.y,end.x-mid.x));
  claw??=new Path2D('M-48 -9L-31 -8L-35 -13L-15 -6L-22 -15L-5 -12L8 -5L17 -6M-20 -8L-8 -1L-12 1L3 5L12 2M-38 11L-26 8L-31 5L-13 11L-4 9L9 14');
  arc(c,claw,.88+.65*power,.51+.46*power);
  if(power>.06){
    c.globalCompositeOperation='lighter';
    c.globalAlpha=.72*power;
    light(c,4,0,31,'#2479ff');
  }
  c.restore();
}
