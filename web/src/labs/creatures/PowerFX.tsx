import { useEffect, useRef } from "react";

type Brush = CanvasRenderingContext2D;
const { sin, cos, PI } = Math;
const circle = 2 * PI;
const colors = ["#ff9922", "#62ff87", "#bd80ff", "#ff9adf", "#31ffed", "#368aff", "#aff5ff",
  "#57ceff", "#ffaf36", "#ff6527", "#3cdbff", "#ffc455", "#ff84fe"];
// Eye positions within each illustration, in the 400 × 348 portrait space.
const faces = [[26,-50],[78,-14],[51,-55],[-20,-4],[-11,-53],[-15,20],[50,-54],
  [54,-56],[64,-71],[58,-12],[50,-26],[119,14],[0,-30]];

// Stable variation across frames. All positions derive from elapsed time, including
// the trails, so a dropped frame never needs a physics catch-up loop.
function seed(i:number) {
  const f = sin(347.19 * i + 1.83) * 43758.5453;
  return f - Math.floor(f);
}
function dot(c:Brush, x:number, y:number, r:number, fill:string) {
  c.beginPath(); c.arc(x, y, r, 0, circle);
  c.fillStyle = fill; c.fill();
}
function light(c:Brush, x:number, y:number, r:number, hue:string) {
  const fill = c.createRadialGradient(x, y, 0, x, y, r);
  fill.addColorStop(0, hue); fill.addColorStop(1, hue + "00");
  c.fillStyle = fill;
  c.fillRect(x-r, y-r, 2*r, 2*r);
}
function glow(c:Brush, hue:string, width=1.6) {
  for (const [stroke, w] of [[hue+"40", width*6], [hue+"ab", width*2.6], ["#fffbee", width]] as const) {
    c.strokeStyle = stroke; c.lineWidth = w; c.stroke();
  }
}
function sparkle(c:Brush, x:number, y:number, r:number, hue:string) {
  c.save(); c.translate(x,y); c.scale(r,r);
  light(c,0,0,1.9,hue);
  c.fillStyle = "#fff"; c.beginPath(); c.moveTo(0,-1.45);
  c.quadraticCurveTo(.12,-.1,.95,0); c.quadraticCurveTo(.1,.12,0,1.45);
  c.quadraticCurveTo(-.12,.1,-.95,0); c.quadraticCurveTo(-.1,-.12,0,-1.45);
  c.fill(); c.restore();
}

function leaf(c:Brush) {
  const fill = c.createLinearGradient(0,-10,3,12);
  fill.addColorStop(0,"#edff73"); fill.addColorStop(.48,"#8afb64");
  fill.addColorStop(.52,"#11c980"); fill.addColorStop(1,"#037b62");
  c.fillStyle = fill; c.strokeStyle = "#f2ffc2"; c.lineWidth = 1.35;
  c.beginPath(); c.moveTo(-18,1); c.quadraticCurveTo(-9,-17,20,-4);
  c.quadraticCurveTo(0,17,-18,1); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-22,2); c.quadraticCurveTo(4,0,16,-3);
  c.moveTo(-1,0); c.lineTo(4,-6); c.moveTo(-6,1); c.lineTo(2,5); c.stroke();
}
function feather(c:Brush) {
  c.fillStyle = "#f4ffff"; c.strokeStyle = "#92dcff"; c.lineWidth = .9;
  c.beginPath(); c.moveTo(-16,4); c.quadraticCurveTo(-12,-9,24,-6);
  c.quadraticCurveTo(19,1,11,3); c.lineTo(13,0); c.lineTo(7,5);
  c.quadraticCurveTo(3,8,-6,8); c.lineTo(-3,3); c.lineTo(-10,8);
  c.quadraticCurveTo(-18,8,-16,4); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-23,3); c.quadraticCurveTo(5,4,20,-5);
  c.lineWidth = 1.4; c.strokeStyle = "#99bfef"; c.stroke();
}
function flake(c:Brush) {
  c.strokeStyle = "#e9ffff"; c.lineWidth = 1.8;
  c.beginPath();
  for (let i=0; i<6; i++) {
    c.rotate(PI/3); c.moveTo(0,0); c.lineTo(0,-16);
    c.moveTo(-4,-12); c.lineTo(0,-8); c.lineTo(4,-12);
  }
  c.stroke(); dot(c,0,0,3,"#fff");
}
function rock(c:Brush) {
  c.beginPath(); c.moveTo(-9,-3); c.lineTo(1,-12); c.lineTo(10,-5);
  c.lineTo(8,7); c.lineTo(-3,9); c.closePath();
  c.fillStyle = "#97543c"; c.fill(); c.lineWidth = 1.3; c.strokeStyle = "#ffdf8e"; c.stroke();
  c.beginPath(); c.moveTo(-9,-3); c.lineTo(2,-2); c.lineTo(10,-5); c.lineTo(1,-12); c.fillStyle = "#ffcb70"; c.fill();
  c.beginPath(); c.moveTo(-9,-3); c.lineTo(2,-2); c.lineTo(-3,9); c.fillStyle = "#dc8443"; c.fill();
}
function bubble(c:Brush, x:number, y:number, r:number, drop=false) {
  c.save(); c.translate(x,y); c.scale(r,r);
  c.beginPath();
  if (drop) {
    c.moveTo(0,-1.7); c.bezierCurveTo(.12,-.93,1,-.5,1,.05);
    c.arc(0,.05,1,0,PI); c.bezierCurveTo(-1,-.5,-.15,-1,0,-1.7);
  } else c.arc(0,0,1,0,circle);
  const fill=c.createLinearGradient(-.3,-1,.4,1);
  fill.addColorStop(0,drop?"#b1ffff":"#9afeffb3"); fill.addColorStop(.46,drop?"#1bc8ff":"#995aff21");
  fill.addColorStop(.73,drop?"#2583e5":"#ff95e26b"); fill.addColorStop(1,drop?"#62edff":"#fff6ff");
  c.fillStyle=fill; c.fill(); c.strokeStyle="#eaffff"; c.lineWidth=.09; c.stroke();
  c.beginPath(); c.arc(0,.04,.7,3.4,4.1); c.strokeStyle="white"; c.lineWidth=.17; c.stroke();
  dot(c,.43,.48,.12,"#fff"); c.restore();
}

// Reuse one half of the frame for paired powers. Curves start near the body
// and spread toward the edges, leaving the central portrait readable.
function paired(c:Brush,id:number,t:number,hue:string) {
  for (const side of [-1,1]) {
    c.save(); c.scale(side,1);
    if (id===0) {
      // Thin afterimages of quick, curved wing beats.
      for(let j=0;j<5;j++){
        const v=t*circle*3-j*.32;
        const x=188+32*sin(v*.5), y=-48+100*cos(v);
        c.beginPath(); c.moveTo(43,32);
        c.bezierCurveTo(120,-5,x-10,y+40,x,y);
        c.quadraticCurveTo(x-4,y+53,101,55);
        glow(c,hue,2.2-j*.36);
        if(!j) sparkle(c,x,y,11,hue);
      }
      light(c,68,26,45,"#ffe23f");
    } else if(id===2) {
      for(let j=0;j<4;j++){
        const p=(t*1.74+j/4)%1;
        c.save(); c.globalAlpha*=sin(PI*p);
        const radius=36+192*p;
        c.beginPath(); c.arc(0,6,radius,-1.18,1.18); glow(c,hue,1+3*(1-p));
        for(let k=-6;k<=6;k++){
          const a=k*.16, length=4+Math.abs(11*sin(k*.9+t*15));
          c.beginPath(); c.moveTo((radius+4)*cos(a),6+(radius+4)*sin(a));
          c.lineTo((radius+length)*cos(a),6+(radius+length)*sin(a));
          c.lineWidth=2; c.strokeStyle="#f3d6ff"; c.stroke();
        }
        c.restore();
      }
    } else if(id===4) {
      // Two curling arms with a line of lit suction cups.
      const count=Math.min(42,Math.floor(6+t*96));
      const coil=(i:number):[number,number]=>{
        const u=i/42,a=u*8.1-.4+sin(t*10)*.4, r=98*(1-u)+7;
        return [135+r*cos(a), 30+10*cos(t*9)+r*sin(a)];
      };
      c.beginPath(); c.moveTo(4,190); c.quadraticCurveTo(240,140,...coil(0));
      for(let i=1;i<=count;i++) c.lineTo(...coil(i));
      c.strokeStyle="#094c7377"; c.lineWidth=26; c.stroke();
      c.strokeStyle="#26ffd975"; c.lineWidth=22; c.stroke();
      glow(c,hue,2);
      for(let i=2;i<=count;i+=3) {
        const [x,y]=coil(i), size=9-i/9;
        dot(c,x,y,size,"#bcfff8"); dot(c,x,y,.67*size,"#12779ac4");
        dot(c,x-2,y-2,2,"#fff");
      }
      const [x,y]=coil(count); sparkle(c,x,y,10,hue);
    } else if(id===5) {
      for(let j=-1;j<=1;j++){
        const off=50*j+side*105, arc=t*14;
        let x=48, y=26;
        c.beginPath(); c.moveTo(x,y);
        for(let k=1;k<=13;k++){
          const p=k/13;
          x=46+166*p+10*sin(arc+off*k);
          y=24+p*(142*j-33)+22*sin(k*13.7+off+arc)+11*cos(arc*1.6+k*53);
          c.lineTo(x,y);
          if(k%4===2) {
            c.lineTo(x+30,y+20); c.lineTo(x+28,y+14); c.lineTo(x+56,y+25+22*sin(k+arc));
            c.moveTo(x,y);
          }
        }
        glow(c,j===0?"#ffc033":hue,2.3);
      }
      sparkle(c,48,26,14+4*cos(14*t),"#64e7ff");
    } else if(id===9) {
      // Rising waves of heat from the ears.
      for(let j=0;j<5;j++){
        const u=(t*1.6+j/5)%1;
        c.save(); c.globalAlpha*=sin(PI*u); c.translate(65+90*u,-55-119*u);
        light(c,0,0,47,"#ff8e32");
        c.beginPath(); c.moveTo(-21,-12); c.bezierCurveTo(-5,-37,9,20,32,-7);
        glow(c,"#ffbe25",2.6); c.restore();
      }
    }
    c.restore();
  }
}

function particles(c:Brush,id:number,t:number,hue:string) {
  const n=id===11?340:id===8?36:id===1?24:18;
  for(let i=0;i<n;i++){
    const f=seed(i+37), size=.38+seed(i)*.93, x=(f-.5)*410;
    const side=i%2?1:-1;
    if(id===11){
      const u=seed(i+31), a=7*t+f*circle;
      const h=16+(i%3)*52+26*u;
      const r=214-36*(i%3)-54*u;
      dot(c,r*cos(a),h+sin(a)*26+12*cos(t*14+u*15),.8+2.6*size*(1-u),u<.5?"#ffedab":"#eba243");
      continue;
    }
    c.save();
    if (id===1||id===6) {
      const p=(t+seed(i+19))%1;
      const angle=f*circle+side*t*(id===1?6:2);
      c.translate(x+51*sin(angle),452*p-226);
      c.rotate(cos(angle)*1.25+f*2.4);
      c.scale(size*(id===1?1.45:1.2),size*(1+.25*sin(angle*2)));
      if(id===1)leaf(c);else feather(c);
    } else if(id===3) {
      const p=(seed(i+51)+t*1.1)%1;
      bubble(c,side*(63+102*f+25*cos(8*p+i)),215-p*425,16*size);
    } else if(id===7 || id===8) {
      const p=(seed(i+19)+t*1.3)%1;
      const dist=(80+105*f)*p;
      c.globalAlpha*=sin(PI*p);
      c.translate(side*(32+dist),id===7 ? 122-p*(196+138*seed(i+6)) : 158-p*(460+475*seed(i+6))+884*p*p);
      c.rotate(PI*f+side*4*p); c.scale(size,size);
      if(id===7){light(c,0,0,26,"#3090ff");flake(c);}else rock(c);
    } else if(id===10) {
      const p=(seed(i+5)+t)%1;
      const y=-180+390*p*p;
      const dx=side*(92+85*f-36*p);
      c.globalAlpha*=Math.min(1,3*p);
      light(c,dx,y,34,"#9aeaff");
      bubble(c,dx,y,3+size*16*p,true);
    }
    c.restore();
  }
}

function frame(c:Brush,id:number,t:number) {
  const hue=colors[id];
  c.clearRect(-201,-175,402,350); c.save();
  c.globalAlpha=Math.min(1,t*8,(1-t)*4);
  const rim=c.createRadialGradient(0,0,68,0,0,227);
  rim.addColorStop(0,hue+"00"); rim.addColorStop(1,hue+"82");
  c.fillStyle=rim; c.fillRect(-200,-174,400,348);
  c.lineJoin=c.lineCap="round";
  if([0,2,4,5,9].includes(id))paired(c,id,t,hue);
  if(id===3||id===8||id===10){
    // Water ripples and the shock wave of hooves landing on the ground.
    for(let j=0;j<3;j++) {
      const p=(t*1.65+j/3)%1;
      c.save(); c.globalAlpha*=sin(PI*p);
      c.beginPath(); c.ellipse(0,122,234*p,44*p,0,0,circle);
      glow(c,hue,3*(1-p)); c.restore();
    }
  } else if([0,1,6,11,12].includes(id)){
    // Sweeping filaments rotate through the front of a tilted orbit.
    const rainbow=["#ff487d","#ff942e","#ffea52","#51ff82","#22dfff","#984cff"];
    const count=id===12?6:3;
    for(let j=0;j<count;j++){
      const a=t*10+j*(id===12 ? .015 : 1.32);
      const tilt=id===12 ? -.65 : (id===1||id===6 ? .56 : .17)*sin(6*t);
      const y=id===12?0:id===11?49+j*36:80;
      c.beginPath();
      c.ellipse(0,y,155+6*j,41+6*j,tilt,a,a+PI*(id===12?1.65:1.18));
      glow(c,id===12?rainbow[j]:hue,id===12?1.8:1.2);
    }
  }
  if([1,3,6,7,8,10,11].includes(id))particles(c,id,t,hue);
  for(let i=0;i<26;i++){
    const u=(seed(i)+t*1.36)%1, a=i*2.4+t*.75;
    const radius=60+u*161;
    const x=radius*cos(a), y=radius*sin(a);
    const s=sin(PI*u)*(.32+seed(i+3));
    if(i%3===0)sparkle(c,x,y,s*9,hue);else dot(c,x,y,s*2.3,"#fffad5");
  }
  const [fx,fy]=faces[id];
  c.globalCompositeOperation="destination-out";
  c.globalAlpha=1;
  c.translate(fx,fy); c.scale(1,.74);
  const mask=c.createRadialGradient(0,0,30,0,0,78);
  mask.addColorStop(0,"#000f"); mask.addColorStop(1,"#0000");
  c.fillStyle=mask; c.fillRect(-78,-78,156,156);
  c.restore();
}

export default function PowerFX({id,run}:{id:number;run:number}){
  const canvas=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const node=canvas.current;
    if(!node||run<=0||!colors[id])return;
    const ctx=node.getContext("2d");
    if(!ctx)return;
    const width=Math.min(900,Math.round((node.clientWidth||400)*Math.min(2,window.devicePixelRatio||1)));
    node.width=width; node.height=Math.round(width*348/400);
    ctx.setTransform(width/400,0,0,node.height/348,width/2,node.height/2);
    const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
    let request=0, timer=0, start:number|undefined;
    const clear=()=>{node.width=1;node.height=1;};
    const tick=(now:number)=>{
      start??=now;
      const progress=(now-start)/1800;
      if(progress>=1)clear();
      else if(reduced.matches){
        frame(ctx,id,.34);
        timer=window.setTimeout(clear,720);
      }else{
        frame(ctx,id,progress);
        request=requestAnimationFrame(tick);
      }
    };
    request=requestAnimationFrame(tick);
    return ()=>{cancelAnimationFrame(request);clearTimeout(timer);clear();};
  },[id,run]);
  return <canvas ref={canvas} width="1" height="1" aria-hidden="true"
    style={{position:"absolute",inset:0,width:"100%",height:"100%",pointerEvents:"none"}}/>;
}
