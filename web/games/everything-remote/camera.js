import {pose,tracks,cap} from './director.js';
import {drawBall} from './ball.js';

const ground={skater:[30,16,516,641],roller:[698,18,483,629],dog:[0,753,552,429],car:[555,826,699,298]};
const flying={skater:[97,16,438,590,.9],roller:[682,5,518,617,1.03],dog:[21,658,579,562,1.25]};
const order=['car','roller','skater','dog','ball'];
const frac=n=>n-Math.floor(n);
const rand=i=>frac(Math.sin(i*71.813+4.34)*35221.47);
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const pi=Math.PI;
function offscreen(w,h){
  const c=document.createElement('canvas');
  c.width=w;c.height=h;
  return c.getContext('2d');
}
export async function film(canvas){
  const ctx=canvas.getContext('2d',{alpha:false});
  const [plaza,channels,cast,tricks]=await Promise.all(['plaza','channels','cast','tricks'].map(name=>new Promise((yes,no)=>{
    const im=new Image();
    im.onload=()=>yes(im);im.onerror=no;
    im.src='/games/everything-remote/'+name+'.webp';
  })));
  const plates=[[plaza,0,0,1536,1024],[channels,0,0,1254,625],[channels,0,629,1254,625]];
  const images={};
  // Precompute a silhouette and a low-resolution alpha mask for touches.
  for(const [i,defs] of [ground,flying].entries())for(const [id,r] of Object.entries(defs)){
    const sheet=i?tricks:cast,src=r.slice(0,4);
    const mask=offscreen(64,64);mask.drawImage(sheet,...src,0,0,64,64);
    const alpha=mask.getImageData(0,0,64,64).data;
    const shadow=offscreen(224,224);shadow.drawImage(sheet,...src,0,0,224,224);
    shadow.globalCompositeOperation='source-in';shadow.fillStyle='#251525';shadow.fillRect(0,0,224,224);
    const night=offscreen(src[2],src[3]);night.drawImage(sheet,...src,0,0,src[2],src[3]);
    night.globalCompositeOperation='source-atop';
    const glow=night.createLinearGradient(0,0,src[2],src[3]);
    glow.addColorStop(0,'#ff337650');glow.addColorStop(.45,'#28184926');glow.addColorStop(1,'#4465e755');
    night.fillStyle=glow;night.fillRect(0,0,src[2],src[3]);
    images[id+i]={sheet,src,shadow:shadow.canvas,alpha,night:night.canvas};
  }
  let W,H,ratio,bg=null,prev=-1,boxes=[],switchAt=-1;
  function resize(){
    W=canvas.clientWidth;H=canvas.clientHeight;
    ratio=Math.min(2.5,devicePixelRatio,Math.sqrt(2900000/(W*H||1)));
    canvas.width=Math.floor(W*ratio);canvas.height=Math.floor(H*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    bg=null;
  }
  new ResizeObserver(resize).observe(canvas);resize();
  function background(channel){
    const [im,sx,sy,w,h]=plates[channel];
    // Keep the street near the same horizon through changes of orientation.
    const wide=W/H;
    const tw=cap(wide,.82*w/h,1.15*w/h);
    const cw=Math.min(w,h*tw),ch=Math.min(h,w/tw);
    const bx=(w-cw)*.5,by=(h-ch)*.62;
    bg=offscreen(canvas.width,canvas.height);
    bg.imageSmoothingQuality='high';
    bg.drawImage(im,sx+bx,sy+by,cw,ch,0,0,canvas.width,canvas.height);
  }
  function weather(s){
    const t=s.world.time;
    ctx.save();
    if(s.channel===2){
      ctx.lineWidth=.75;ctx.strokeStyle='#bcdbff66';ctx.beginPath();
      for(let i=0;i<152;i++){
        const y=frac(rand(i)+t*(.8+rand(i+9)))*H;
        const x=frac(rand(i+29)+.19*y/H)*W;
        ctx.moveTo(x,y);ctx.lineTo(x+2,y+11);
      }
      ctx.stroke();
      for(let i=0;i<15;i++){
        const k=frac(rand(80+i)+t*1.36);
        ctx.globalAlpha=.48*(1-k);
        ctx.beginPath();ctx.ellipse(rand(i+40)*W,(.64+.35*rand(i+68))*H,k*15,3*k,0,0,2*pi);ctx.stroke();
      }
    }else if(s.channel===0){
      for(let i=0;i<30;i++){
        const q=rand(i),fall=frac(t*(.045+q*.06)+rand(i+40));
        const x=frac(rand(i+32)+fall*.37+.021*Math.sin(t*2+i))*W;
        const r=(.0015+q*.004)*H;
        ctx.globalAlpha=.8;
        ctx.fillStyle=i%2?'#c68bf5':'#9553bc';
        ctx.beginPath();ctx.ellipse(x,fall*H,r,r*.48,t*1.4+i,0,pi*2);ctx.fill();
      }
    }else{
      for(let i=0;i<90;i++){
        const k=Math.max(0,Math.sin(i*8.12+t*3));
        ctx.fillStyle='rgba(255,251,195,'+k*k*.8+')';
        ctx.fillRect(rand(i+15)*W,(.522+rand(i)*.078)*H,2+rand(i)*4,1);
      }
    }
    if(s.channel!==2){
      ctx.lineCap='round';ctx.strokeStyle='#191f2bba';ctx.lineWidth=Math.max(.9,H*.0028);
      for(let i=0;i<6;i++){
        const x=frac(t*.033+.075+i*.031)*W,y=(.19+.035*Math.sin(i*2+t*.42))*H;
        const r=H*(.007+rand(i)*.006),a=(.48+.45*Math.sin(5*t+i))*r;
        ctx.beginPath();ctx.moveTo(x-r,y-a);ctx.quadraticCurveTo(x-r*.35,y-r*.48,x,y);
        ctx.quadraticCurveTo(x+r*.35,y-r*.48,x+r,y-a);ctx.stroke();
      }
    }
    ctx.restore();
  }
  function box(a){
    const {x,y,air,dir}=pose(a);
    const id=a.id,ball=id==='ball',high=air>.077&&id in flying;
    const src=high?flying[id]:ground[id];
    const img=images[id+Number(high)];
    const h=Math.min(H,W*1.1)*tracks[id][5]*a.size*(src?.[4]||1);
    const w=ball?h:h*src[2]/src[3];
    // A full-size rider stays within the shot. At giant sizes, allow
    // intentional close-ups to run past the frame like a camera zoom.
    const inset=Math.min(W*.5,w*.5/Math.max(1,a.size)+3);
    const cx=cap(x*W,inset,W-inset),base=tracks[id][4]*H;
    const bottom=Math.max(Math.min(h+5,H*.95),y*H);
    return {a,id,w,h,cx,base,bottom,dir,img,ball,air};
  }
  function shadows(b,city){
    const {img,cx,bottom,base,w,h,dir,air,ball}=b;
    ctx.save();
    const y=Math.max(base,bottom);
    ctx.translate(cx,y);
    if(!ball){
      ctx.save();
      if(city){
        ctx.globalAlpha=.24;ctx.transform(dir,0,0,-.71,0,0);
        ctx.drawImage(img.night,-w/2,-h,w,h);
      }else{
        ctx.globalAlpha=.31-cap(air,0,.3)*.6;
        ctx.transform(dir,0,-.68,.17,Math.max(0,base-bottom)*.68,0);
        ctx.drawImage(img.shadow,-w/2,-h,w,h);
      }
      ctx.restore();
    }
    ctx.scale(w*(ball?.57:.62),h*(ball?.16:.054));
    const g=ctx.createRadialGradient(0,0,.02,0,0,1);
    g.addColorStop(0,'#120d10eb');g.addColorStop(.55,'#24162194');g.addColorStop(1,'#19111900');
    ctx.globalAlpha=cap(1-air*3,.19,1);
    ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);
    ctx.restore();
  }
  function actor(b,city){
    const {a,cx,bottom,w,h,dir,img,ball}=b;
    ctx.save();
    ctx.translate(cx,bottom);ctx.scale(dir,1);
    if(ball)drawBall(ctx,0,-h/2,h/2,a.time*3.8);
    else if(city)ctx.drawImage(img.night,-w/2,-h,w,h);
    else ctx.drawImage(img.sheet,...img.src,-w/2,-h,w,h);
    ctx.restore();
  }
  function focus(b){
    const {cx,w,h,bottom}=b;
    const cy=bottom-h/2,r=Math.max(21,w*.5+6),v=Math.max(21,h*.5+6);
    const l=Math.min(19,r*.47);
    ctx.save();ctx.shadowColor='#291d12ad';ctx.shadowBlur=3;ctx.shadowOffsetY=1;
    ctx.lineWidth=3;ctx.strokeStyle='#ffe15c';ctx.lineCap='round';ctx.lineJoin='round';
    for(const i of [-1,1])for(const j of [-1,1]){
      const x=cap(cx+r*i,6,W-6),y=cap(cy+v*j,6,H-6);
      ctx.beginPath();ctx.moveTo(x-l*i,y);ctx.lineTo(x,y);ctx.lineTo(x,y-l*j);ctx.stroke();
    }
    ctx.restore();
  }
  function draw(s,now,clean=false,mark=null){
    if(!W||!H)return;
    if(prev!==s.channel){
      if(prev>=0)switchAt=now;
      bg=null;prev=s.channel;
    }
    if(!bg)background(s.channel);
    ctx.drawImage(bg.canvas,0,0,W,H);
    if(!still||s.channel===2)weather(s);
    boxes=order.map(id=>box(s.cast[id]));
    for(const b of boxes)shadows(b,s.channel===2);
    for(const b of boxes)actor(b,s.channel===2);
    if(clean)return;
    if(mark){
      ctx.save();ctx.lineWidth=3;ctx.strokeStyle='#fff7c0';ctx.fillStyle='#ffd83154';
      ctx.shadowColor='#5d3417';ctx.shadowBlur=2;ctx.setLineDash([7,6]);
      ctx.beginPath();ctx.arc(mark[0]*W,mark[1]*H,H*mark[2],0,pi*2);ctx.fill();ctx.stroke();ctx.restore();
    }
    const target=boxes.find(b=>b.id===s.target);
    if(target)focus(target);
    if(!still&&now-switchAt<.24){
      ctx.globalAlpha=.65*(1-(now-switchAt)/.24);
      for(let i=0;i<70;i++){
        ctx.fillStyle=i%2?'#e8f0f6':'#425566';ctx.fillRect(0,Math.random()*H,W,Math.random()*7);
      }
      ctx.globalAlpha=1;
    }
  }
  function hit(x,y){
    let near=null,d=Infinity;
    for(let i=boxes.length-1;i>=0;i--){
      const b=boxes[i],{cx,w,h,dir,bottom}=b;
      const dx=(x*W-cx)*dir,dy=y*H-bottom+h/2;
      const u=dx/w+.5,v=dy/h+.5;
      if(b.ball?Math.hypot(dx,dy)<w*.5:u>=0&&u<1&&v>=0&&v<1&&b.img.alpha[4*(Math.floor(v*64)*64+Math.floor(u*64))+3]>50)return b.id;
      const dist=Math.hypot(dx/Math.max(24,w*.54),dy/Math.max(24,h*.54));
      if(dist<1.05&&dist<d){near=b.id;d=dist}
    }
    return near;
  }
  function portrait(id){
    const c=offscreen(104,104);
    if(id==='ball')drawBall(c,52,52,44,.2);
    else{
      const r=ground[id],scale=92/Math.max(r[2],r[3]);
      c.drawImage(cast,...r,52-r[2]*scale/2,52-r[3]*scale/2,r[2]*scale,r[3]*scale);
    }
    return c.canvas;
  }
  return {draw,hit,portrait};
}
