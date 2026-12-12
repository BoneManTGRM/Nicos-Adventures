import { animatedPose } from './jointed-motion.mjs';

// Trace the overlapping plates in the original boss painting once. The same
// articulated sockets drive both the armored limbs and the held objects.
function armor(atlas) {
  function plate(x,y,w,h,path) {
    const cv=document.createElement('canvas');
    cv.width=w;cv.height=h;
    const ctx=cv.getContext('2d');
    ctx.translate(-x,-y);
    ctx.clip(new Path2D(path));
    ctx.drawImage(atlas,0,0);
    return {cv,x,y};
  }
  return {
    shell:plate(88,0,290,323,'M100 150L147 35L177 26L237 0H375V272L327 282L240 323L179 295L128 230Z'),
    breast:plate(100,86,152,224,'M112 150Q157 145 203 86L245 156L211 217L222 293L207 310Q143 270 112 188Z'),
    head:plate(55,23,174,124,'M54 40L162 24L183 47L229 77Q216 122 160 146L127 124L74 145Z'),
    upper:plate(209,105,104,94,'M211 141Q235 93 281 110Q310 119 311 158Q302 204 255 196Q205 178 211 141Z'),
    fist:plate(208,157,139,122,'M208 216Q220 187 258 193Q276 150 311 163Q349 174 342 207Q334 247 301 249Q263 285 228 273Q206 263 208 216Z'),
    thigh:plate(211,230,113,110,'M212 259Q222 225 262 235Q303 246 322 299Q314 330 266 339Q222 330 212 259Z'),
    shin:plate(224,265,119,91,'M224 293Q245 266 284 266Q330 271 343 331L265 356Q226 338 224 293Z'),
    foot:plate(239,317,135,68,'M242 361Q266 314 326 321L373 347V385H243Z')
  };
}
let plates;

// Source anchors are in atlas pixels, facing left. Mirror in the bone's local
// frame so the heel, knuckles and overlapping shoulder scales stay registered.
function bone(c,part,from,to,x,y,ex,ey,width) {
  c.save();
  c.translate(from.x,from.y);
  c.rotate(Math.atan2(to.y-from.y,to.x-from.x));
  c.scale(Math.hypot(to.x-from.x,to.y-from.y)/Math.hypot(ex-x,ey-y),width);
  c.rotate(-Math.atan2(ey-y,x-ex));
  c.scale(-1,1);
  c.drawImage(part.cv,part.x-x,part.y-y);
  c.restore();
}
export function drawCinderjaw(c,a,time,reduced,atlas) {
  const p=plates??=armor(atlas);
  const {limbs,root,body,jaw,wall}=animatedPose(a,'cinderjaw',time,reduced);
  const roar=Math.sin(Math.PI*a.roar);
  function arm(i) {
    const {start,mid,end}=limbs[i].arm;
    bone(c,p.upper,start,mid,248,133,275,175,.40);
    bone(c,p.fist,mid,end,304,192,247,238,.39);
  }
  function leg(i) {
    const {leg:{start,mid,end},roll}=limbs[i];
    bone(c,p.thigh,start,mid,246,257,285,305,.41);
    bone(c,p.shin,mid,end,264,292,308,335,.35);
    c.save();c.translate(end.x,end.y);c.rotate(roll);
    c.scale(-.39,.35);c.drawImage(p.foot.cv,-72,-36);c.restore();
  }
  c.save();
  c.translate(root.x,root.y);c.rotate(root.angle);c.translate(0,66);
  arm(0);leg(0);
  c.save();c.translate(body.x,body.y-66);c.rotate(body.tilt);
  c.scale(-.39,.39);c.translate(-201,-212);
  c.drawImage(p.shell.cv,p.shell.x,p.shell.y);
  c.drawImage(p.breast.cv,p.breast.x,p.breast.y);
  c.restore();
  leg(1);
  if(jaw>0)arm(1);
  c.save();c.translate(body.x,body.y-66);c.rotate(body.tilt);
  c.scale(-.39,.39);c.translate(-201,-212);
  c.translate(178,103);
  c.rotate(.21*roar-.14*jaw-.09*a.land+.044*a.walk*Math.sin(2*a.stride));
  c.translate(-178,-103);
  c.drawImage(p.head.cv,p.head.x,p.head.y);
  if(!reduced) {
    c.globalCompositeOperation='lighter';
    c.fillStyle='#ff651e';
    c.globalAlpha=.32+.16*Math.sin(5*time)+.50*roar;
    c.beginPath();c.ellipse(119,61,11,5,-.4,0,Math.PI*2);c.fill();
  }
  c.restore();
  if(!jaw)arm(1);
  if(!reduced&&!wall){
    for(let i=0;i<8;i++){
      const t=(time*(.61+i*.04)+i*.618)%1;
      const x=body.x-19-4*i-20*t+5*Math.sin(time*3+i);
      const y=body.y-138+i*4-28*t;
      c.globalAlpha=Math.sin(t*Math.PI)*.9;
      c.fillStyle=i%2?'#ff7129':'#ffe477';
      c.fillRect(x,y,1.6,2+2*roar);
    }
  }
  c.restore();
}
