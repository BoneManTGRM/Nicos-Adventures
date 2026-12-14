import { at, clamp, mapHeight, mapWidth, randomSource, smooth, tau, type Surface } from "./planetSurface";

type Gradient = [number, number][];
function ramp(stops: Gradient) {
  let k = 1;
  return Uint32Array.from({length: 256}, (_, i) => {
    while (i > stops[k][0]) k++;
    const [low,a] = stops[k-1], [high,b] = stops[k];
    const t = (i-low)/(high-low);
    const channel = (n: number) => Math.round((a>>n & 255)*(1-t) + (b>>n & 255)*t);
    return channel(16)<<16 | channel(8)<<8 | channel(0);
  });
}

export const materials = [
  {en:"Lagoon", es:"Laguna", glow:0x3ad8ff, type:"rock", palette:ramp([
    [0,0x061d58],[52,0x0753ad],[77,0x098bc8],[95,0x15c7ce],[103,0x83f4df],
    [104,0xffe4a2],[111,0xd8ce6c],[129,0x84bb47],[155,0x1d8b55],[179,0x347049],
    [198,0x867547],[221,0xa59580],[240,0xeeebe7],[255,0xfeffff]])},
  {en:"Bloom", es:"Flor", glow:0xfe90ff, type:"rock", palette:ramp([
    [0,0x210957],[48,0x5734b4],[90,0x8474fa],[103,0x88faca],[104,0xffdb95],[122,0xffafa2],
    [157,0xfa589d],[191,0xc7338e],[225,0xa868ad],[255,0xffecfa]])},
  {en:"Lava", es:"Lava", glow:0xff7c39, type:"lava", palette:ramp([
    [0,0x9e1522],[63,0xf42b06],[94,0xff9c13],[103,0xffec83],[104,0xfd610e],[112,0x7e1f0c],
    [136,0x371929],[169,0x544050],[200,0x6b534e],[231,0xc27555],[255,0xe4a37a]])},
  {en:"Ice", es:"Hielo", glow:0x60f4f7, type:"rock", palette:ramp([
    [0,0x111c67],[48,0x0961b3],[83,0x16c9d6],[103,0x8cf4fc],[104,0xffffff],[139,0xdaffff],
    [173,0x92dcf5],[207,0x7f95d9],[225,0xa4c8f7],[255,0xfffdff]])},
  {en:"Giant", es:"Gigante", glow:0xfba671, type:"gas", palette:ramp([
    [0,0x653241],[60,0xa25028],[98,0xe49461],[129,0xfcd6a6],[161,0xfff5df],
    [200,0xcead91],[255,0x785048]])},
  {en:"Storm", es:"Tormenta", glow:0x478dff, type:"gas", palette:ramp([
    [0,0x200944],[60,0x262380],[99,0x3159c2],[133,0x257aea],[175,0x2eb8e6],
    [226,0x94ffff],[255,0xe8feff]])},
] as const;

export type World = {
  seed: number; spin: number; drift: number; sea: number; clouds: number;
  material: number; rings: number; moons: number; flat: boolean; dusk: boolean;
  contrast: number; vortex: number;
};

const ringColors = [
  ["#fff6db", "#db8550", "#ffc588"],
  ["#eafcff", "#21b1e6", "#4cf5ff"],
  ["#ffeffb", "#ae51bd", "#ff92d3"],
];
const rotation = -.345, tilt = .26;
const cos = Math.cos(rotation), sin = Math.sin(rotation), up = Math.sqrt(1-tilt*tilt);
const mask = mapWidth - 1;
const moons = [
  [.855, .81, .071, 0xffbb81],
  [.133, .209, .049, 0xd4ccff],
  [.907, .128, .028, 0xbaf9ff],
] as const;

function disk(c:CanvasRenderingContext2D, x:number, y:number, r:number, fill:string|CanvasGradient) {
  c.beginPath(); c.arc(x,y,r,0,tau); c.fillStyle=fill; c.fill();
}

function background(data: Surface) {
  const space = document.createElement("canvas");
  space.width = 960; space.height = 720;
  const c = space.getContext("2d")!;
  const pixels = c.createImageData(960,720);
  const random = randomSource(216);
  for (let y=0,i=0; y<720; y++) {
    for (let x=0; x<960; x++,i+=4) {
      const n = at(x, y*.69+8);
      const density = clamp((1 - Math.abs((y+x*.55-603)/210 + data.detail[n]*.72))*.72 + data.belts[n]*.12);
      const cloud = density*density * (.1 + .01*data.sky[n]) * (.45+data.level[n]*.01);
      const edge = y/720, blue = clamp(1-x/700);
      const speck = random()*2;
      pixels.data[i] = 3 + speck + 12*edge + (95 - 91*blue)*cloud;
      pixels.data[i+1] = 5 + speck + 10*blue + (15 + 90*blue)*cloud;
      pixels.data[i+2] = 23 + speck + 18*edge + 165*cloud;
      pixels.data[i+3] = 255;
    }
  }
  c.putImageData(pixels,0,0);
  for (let n=0;n<1720;n++) {
    const x=random()*960,y=random()*720;
    const color=["#dae7ff","#ffe9b7","#c0edff","#c3aaff"][n%4];
    const r = n%83===0 ? 2+random() : .35 + 1.1*random()**6;
    c.globalAlpha = .15 + random()*.85;
    if (r>1.32) {
      const glow = c.createRadialGradient(x,y,0,x,y,r*7);
      glow.addColorStop(0,color);glow.addColorStop(.17,color+"52");glow.addColorStop(1,color+"00");
      disk(c,x,y,r*7,glow);
    }
    if (r>2) {
      c.globalAlpha=.84;
      c.fillStyle=color;
      c.beginPath();
      for (let j=0;j<8;j++) {
        const span = r*(j%2===0 ? 4.6 : .46);
        c.lineTo(x+Math.cos(j*tau/8)*span, y+Math.sin(j*tau/8)*span);
      }
      c.fill();
    }
    disk(c,x,y,r,color);
  }
  return space;
}

function moon(c:CanvasRenderingContext2D, data:Surface, n:number, width:number, height:number) {
  const [a,b,scale,tint]=moons[n];
  const r=Math.round(scale*width), size=r*2, x=Math.round(a*width),y=Math.round(b*height);
  const image=c.getImageData(x-r,y-r,size,size);
  const random=randomSource(746+n);
  const craters = Array.from({length:28},()=>[random()*1.8-.9,random()*1.8-.9,.015+random()**3*.18]);
  for(let j=0,i=0;j<size;j++) {
    const py=(j+.5)/r-1;
    for(let k=0;k<size;k++,i+=4){
      const px=(k+.5)/r-1,z2=1-px*px-py*py;
      if(z2<=0) continue;
      const z=Math.sqrt(z2);
      const texture=at(214+n*187+px*93,210+py*93);
      let shade=.8+data.relief[texture]*.26+data.detail[texture]*.3;
      for(const [u,v,rad] of craters){
        const dx=(px-u)/rad,dy=(py-v)/rad,d=dx*dx+dy*dy;
        if(d<1.25) shade+=d>1 ? .16 : .31*(dx+dy)-.16;
      }
      const sun=clamp(-.57*px-.54*py+.63*z);
      const bright=(.11 + Math.sqrt(sun)*1.15)*shade;
      const rim=(1-z)**3;
      image.data[i]=(tint>>16)*bright+42*rim;
      image.data[i+1]=(tint>>8&255)*bright+46*rim;
      image.data[i+2]=(tint&255)*bright+68*rim+22;
    }
  }
  c.putImageData(image,x-r,y-r);
}

// Elliptical bands on the same tilted equatorial plane as the shaded globe.
// The rear and front arcs are composited separately for correct occlusion.
function ring(c:CanvasRenderingContext2D, choice:number, front:boolean, radius:number){
  if (!choice) return;
  c.save();
  c.rotate(rotation);
  c.scale(radius, radius*tilt);
  const colors=ringColors[choice-1], random=randomSource(choice*17);
  const arc=(r:number,thickness:number,color:string|CanvasGradient,alpha:number) => {
    c.beginPath();c.arc(0,0,r,0,Math.PI,!front);
    c.strokeStyle=color;c.globalAlpha=alpha;c.lineWidth=thickness;c.stroke();
  };
  arc(1.395,.40,colors[1],.21);
  arc(1.391,.17,colors[2],.81);
  arc(1.548,.085,colors[0],.55);
  for(let i=0;i<83;i++){
    const r=1.158+i*.0056;
    if((r>1.473&&r<1.505)||(r>1.56&&r<1.57))continue;
    arc(r, .003+random()*.009, colors[i%3], (.24+random()*.63)*(r<1.304 ? .56 : 1));
  }
  arc(1.45,.015,colors[0],.98);
  arc(1.597,.008,colors[0],.87);
  arc(1.649,.004,colors[2],.68);
  if(!front) {
    const shadow=c.createLinearGradient(.49,0,1.59,0);
    shadow.addColorStop(0,"#08032200");shadow.addColorStop(.36,"#080322df");shadow.addColorStop(.58,"#0c0a26c4");shadow.addColorStop(.78,"#0c0a2600");
    arc(1.391,.442,shadow,.95);
  }
  c.restore();
}

function space(c:CanvasRenderingContext2D, backdrop:HTMLCanvasElement, state:World, data:Surface) {
  const w=c.canvas.width,h=c.canvas.height,r=w*.302;
  c.drawImage(backdrop,0,0,w,h);
  for(let i=0;i<state.moons;i++) moon(c,data,i,w,h);
  c.save();
  c.translate(w/2,h/2);
  const color="#"+materials[state.material].glow.toString(16).padStart(6,"0");
  const haze=c.createRadialGradient(0,0,r*.995,0,0,1.49*r);
  haze.addColorStop(0,color);haze.addColorStop(.044,color+"93");haze.addColorStop(.23,color+"32");haze.addColorStop(1,color+"00");
  disk(c,0,0,1.49*r,haze);
  ring(c,state.rings,false,r);
  c.restore();
}

// Sample the same longitude, latitude and relief for both projections. Flat
// mode removes clouds and shadows so a child can compare the two coastlines.
function shade(image: ImageData, world:World, data:Surface) {
  const p=image.data, {width:w,height:h}=image;
  const {material,sea,clouds,rings,spin,drift,dusk,flat,contrast,vortex}=world;
  const {palette,glow,type}=materials[material];
  const gas=type==="gas", lava=type==="lava";
  const sunX=dusk?-.928:-.548, sunY=dusk?-.336:-.48, sunZ=dusk?-.16:.684;
  const rayX=cos*sunX+sin*sunY,rayY=(-sin*sunX+cos*sunY)*up-tilt*sunZ,rayZ=(-sin*sunX+cos*sunY)*tilt+up*sunZ;
  const shift=Math.round(mapWidth*(.5-spin)), wind=Math.round(mapWidth*drift);
  const half=1/Math.sqrt(2+2*sunZ);
  for (let j=0,i=0;j<h;j++) {
    const y=(j+.5)*2/h-1;
    const bound=flat?1:Math.sqrt(1-y*y);
    for (let k=0;k<w;k++,i+=4) {
      const x=(k+.5)*2/w-1;
      if(Math.abs(x)>bound)continue;
      const z=flat?1:Math.sqrt(Math.max(0,1-x*x-y*y));
      const equatorX=x*cos+y*sin, uprightY=-x*sin+y*cos;
      const north=up*uprightY-tilt*z, depth=tilt*uprightY+up*z;
      const lat=flat?y:Math.asin(north)*2/Math.PI;
      const lon=flat?x*.5:Math.atan2(equatorX,depth)/tau;
      const ix=Math.floor(lon*mapWidth)+shift;
      const row=Math.min(mapHeight-1, Math.floor((lat+1)*.5*mapHeight))*mapWidth;
      const n=row+(ix&mask), relief=data.relief[n],grain=data.detail[n],level=data.level[n];
      const relative=level-sea;
      const ocean=!gas&&relative<=0;
      const sun=flat?1:x*sunX+y*sunY+z*sunZ;
      const daylight=flat?1:clamp((sun+.085)*1.14);
      let shade=.075 + .91*Math.sqrt(daylight);
      if (!flat && rings && sun>0 && north>0 && rayY<0) {
        const d=-north/rayY;
        const gap=Math.sqrt((equatorX+rayX*d)**2+(depth+rayZ*d)**2);
        shade*=1-.47*smooth((gap-1.16)*6)*smooth((1.61-gap)*23)*(gap>1.473&&gap<1.505 ? .25 : 1);
      }
      let pigment:number;
      if (gas) {
        const band=data.belts[n]*(.25+contrast*.015);
        pigment=palette[Math.floor(clamp(.5 + band)*255)];
        shade*=1+relief*.10+grain*.1;
      } else if (ocean) {
        const coast=smooth((relative+16)/16);
        pigment=palette[Math.floor(103*clamp(.06+level/Math.max(1,sea)*.43+coast*.51+grain*.065))];
        shade*=1+relief*.068;
      } else {
        const peak=clamp((level-88)*.085);
        const coast=smooth(relative*.15);
        const altitude=clamp(peak*.50 + Math.min(.38,relative*.011)+.10+grain*.13);
        pigment=palette[104+Math.floor(151*coast*altitude)];
        shade*=1+(relief*.81+grain*.13)*(.37+.63*coast);
      }
      let red=pigment>>16,green=pigment>>8&255,blue=pigment&255;
      if (gas) {
        const oval=data.storm[n]*vortex*.01;
        red+=((material===4?194:210)-red)*oval;
        green+=((material===4?74:245)-green)*oval;
        blue+=((material===4?30:255)-blue)*oval;
      } else if (!lava) {
        const ice = smooth((Math.abs(lat)-.72+grain*.12+(material===3 ? .22 : 0))*6) * (ocean ? .65 : 1);
        red+=(237-red)*ice;green+=(251-green)*ice;blue+=(255-blue)*ice;
      }
      let cloud=0;
      if(!flat && !gas && clouds) {
        const v=row+((ix+wind)&mask);
        cloud=smooth((clouds-data.sky[v]+8)/19)*(.82+.18*data.detail[v]);
        const shadow=clamp((clouds-data.sky[row+((ix+wind-3)&mask)])/10);
        shade*=1-.26*shadow*(1-cloud);
      }
      const glint=flat||!ocean||lava ? 0 :
        Math.pow(clamp((sun+z)*half),92)*(1-cloud)*(86 + relief*55);
      const fire=lava&&ocean ? .9*(1-cloud):0;
      const rim=flat?0:Math.pow(1-z,3);
      const scatter=flat?0:clamp(sun+.29)*(.11*(1-z)+.68*rim)+.2*rim;
      const light=(shade+(1-shade)*fire)*(1-cloud);
      const white=255*cloud*(.11+.99*Math.sqrt(daylight))+glint;
      const lights=(!flat&&!gas&&!lava&&!ocean&&relative<18&&sun<0 && data.detail[n]>.21 && relief>.20)?
        clamp(-sun*3)*(1-cloud)*(.5+grain)*253:0;
      p[i]=red*light+white+(glow>>16)*scatter+lights+rim*41;
      p[i+1]=green*light+white+(glow>>8&255)*scatter+lights*.66+rim*48;
      p[i+2]=blue*light+white+(glow&255)*scatter+lights*.2+rim*50+(flat?0:16*(1-daylight));
      p[i+3]=flat?255:255*clamp(z*z*w*.28);
    }
  }
}

export function createRenderer(data:Surface) {
  const stars=background(data);
  const base=document.createElement("canvas"), surface=document.createElement("canvas");
  let lastBase="";
  const b=base.getContext("2d",{willReadFrequently:true})!;
  const s=surface.getContext("2d")!;
  let image:ImageData;
  return (canvas:HTMLCanvasElement, state:World, width:number, thumbnail=false) => {
    if(thumbnail) {
      const mini=canvas.getContext("2d")!;
      const pixels=mini.createImageData(width,width);
      shade(pixels,state,data);
      mini.putImageData(pixels,0,0);
      return;
    }
    const height=state.flat?width/2:width*.75;
    if(canvas.width!==width||canvas.height!==height) { canvas.width=width;canvas.height=height; }
    const c=canvas.getContext("2d")!;
    if(!state.flat) {
      const key=[width,state.material,state.rings,state.moons].join(",");
      if(key!==lastBase){
        base.width=width;base.height=height;
        space(b,stars,state,data);lastBase=key;
      }
      c.drawImage(base,0,0);
    }
    const diameter=2*Math.round(width*.302);
    const w=state.flat?width:diameter,h=state.flat?height:diameter;
    if(surface.width!==w||surface.height!==h||!image){
      surface.width=w;surface.height=h;image=s.createImageData(w,h);
    }
    shade(image,state,data);
    s.putImageData(image,0,0);
    c.drawImage(surface,(width-w)/2,(height-h)/2);
    if(!state.flat) {
      c.save();
      c.translate(width/2,height/2);
      ring(c,state.rings,true,width*.302);
      c.restore();
    }
  };
}
