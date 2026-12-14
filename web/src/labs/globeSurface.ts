import terrainURL from "../assets/atlas/nl-globe-earth.webp";
import regionsURL from "../assets/atlas/nl-globe-ids.webp";
import {deg,locate,places,project,type Place,type Point} from "./globeModel";

type Texture={width:number;height:number;pixels:Uint8ClampedArray};
export type GlobeTexture={earth:Texture;regions:Texture};
export type GlobeView=Point & {zoom:number;borders:boolean;grid:boolean;route:Point[]|null;highlight:Place|null};
async function data(url:string,ids:boolean):Promise<Texture>{
  const image=new Image();
  image.src=url;
  await image.decode();
  const canvas=document.createElement("canvas");
  const width=canvas.width=image.naturalWidth,height=canvas.height=image.naturalHeight;
  const ctx=canvas.getContext("2d",{willReadFrequently:true})!;
  ctx.drawImage(image,0,0);
  let pixels=ctx.getImageData(0,0,width,height).data;
  if(ids){
    // The monochrome atlas stores a place index, with no color interpolation.
    const one=new Uint8ClampedArray(width*height);
    for(let i=0;i<one.length;i++)one[i]=pixels[i*4];
    pixels=one;
  }
  canvas.width=canvas.height=1;
  return {width,height,pixels};
}
export async function loadGlobeTexture():Promise<GlobeTexture>{
  const earth=await data(terrainURL,false);
  return {earth,regions:await data(regionsURL,true)};
}
export function hitPlace(u:number,v:number,scale:number,view:GlobeView,regions:Texture){
  // A pin can extend over a nearby border or cover an entire microstate.
  if(view.highlight){
    const pin=project(view.highlight,view);
    const unit=1/(390*.81*.456*view.zoom);
    const dx=(u-pin.x)/unit,dy=(v-pin.y)/unit;
    if(pin.z>0&&(Math.hypot(dx,dy-16)<=11||Math.hypot(dx,dy-4)<=6))return view.highlight;
  }
  const pt=locate(u,v,view);
  if(!pt)return null;
  const {width:w,height:h,pixels}=regions;
  const x=Math.floor((pt.lng+180)*w/360),y=Math.min(h-1,Math.floor((90-pt.lat)*h/180));
  const id=pixels[y*w+x];
  if(id&&places[id-1])return places[id-1];
  // Small atolls and city-states can be smaller than a texel.
  let nearest:Place|null=null,closest=9;
  for(const p of places){
    const q=project(p,view);
    if(q.z<=0)continue;
    const d=scale*Math.hypot(q.x-u,q.y-v);
    if(d<closest){nearest=p;closest=d;}
  }
  return nearest;
}

export const radius=(height:number,zoom:number)=>height*.456*zoom;
export function paintGlobe(canvas:HTMLCanvasElement,atlas:GlobeTexture,view:GlobeView,fast=false){
  const ctx=canvas.getContext("2d")!;
  const width=canvas.width,height=canvas.height;
  const cx=width*.5,cy=height*.5;
  const r=radius(height,view.zoom);
  const {earth,regions}=atlas;
  const rgb=earth.pixels,ids=regions.pixels,rw=regions.width,rh=regions.height;
  const base=view.lng/360+.5,c=Math.cos(view.lat*deg),s=Math.sin(view.lat*deg);
  const current=view.highlight?places.indexOf(view.highlight)+1:0;
  const pixels=ctx.createImageData(width,height);
  const dst=pixels.data;
  const step=Math.max(1,Math.round(rw/(r*5.6)));
  const lineAngle=.35/r;
  for(let j=0;j<height;++j){
    const y=(cy-j-.5)/r,rest=1-y*y;
    if(rest<=0)continue;
    const half=Math.sqrt(rest)*r;
    const end=Math.min(width,Math.floor(cx+half+.5));
    for(let i=Math.max(0,Math.ceil(cx-half-.5)),k=4*(j*width+i);i<end;i++,k+=4){
      const x=(i+.5-cx)/r,z=Math.sqrt(Math.max(0,rest-x*x));
      const lat=Math.asin(Math.max(-1,Math.min(1,y*c+z*s)));
      let u=Math.atan2(x,z*c-y*s)/(Math.PI*2)+base;
      if(u>=1)u--;else if(u<0)u++;
      const v=Math.min(.999999,.5-lat/Math.PI);
      const rx=(u*rw)|0,a=(v*rh|0)*rw+rx;
      const id=ids[a],b=(((v*earth.height|0)*earth.width)+(u*earth.width|0))*4;
      const light=.34+.69*Math.max(0,-x*.39+y*.34+z*.86);
      const haze=(1-z)**3;
      const rr=rgb[b],gg=rgb[b+1],bb=rgb[b+2];
      let red=rr,green=gg,blue=bb;
      if(id!==0){
        const split=(!fast&&(view.borders||id===current)&&(
          (rx>=step&&ids[a-step]!==id)||(rx+step<rw&&ids[a+step]!==id)||
          (a>=rw*step&&ids[a-rw*step]!==id)||(a+rw*step<ids.length&&ids[a+rw*step]!==id)
        ));
        if(current===id){
          red=split?255:245+rr*.07;green=split?253:101+gg*.52;blue=split?194:13+bb*.10;
        }else if(split){red=red*.27+150;green=green*.27+169;blue=blue*.27+165;}
        else if(Math.min(rr,gg,bb)>219){red=rr;green=gg;blue=bb;}
        else{
          red=(rr-95)*1.34+42;
          green=(gg-85)*1.22+70;
          blue=(bb-90)*.91+50;
        }
      }else{
        // Bathymetric variation comes from the same equirectangular source as the terrain.
        const shelf=Math.max(0,Math.min(1,(gg-151)/50));
        const gleam=Math.max(0,1-((x+.27)**2+(y-.34)**2)*2.9)**8;
        red=7+rr*.06+57*gleam;
        green=48+shelf*110+48*gleam;
        blue=134+shelf*90+31*gleam;
      }
      const equator=view.grid&&Math.abs(lat)<.95/r;
      if(equator){red=255;green=122;blue=112;}
      else if(view.grid&&(Math.abs(u*12-Math.round(u*12))<lineAngle*2||Math.abs(v*6-Math.round(v*6))<lineAngle*2)){
        red=red*.52+108;green=green*.52+118;blue=blue*.52+122;
      }
      dst[k]=red*light+haze*85;
      dst[k+1]=green*light+haze*195;
      dst[k+2]=blue*light+haze*255;
      dst[k+3]=255;
    }
  }
  ctx.putImageData(pixels,0,0);
  ctx.save();
  ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);
  ctx.lineWidth=Math.max(1,width/570);ctx.strokeStyle="#8eeeff";
  ctx.shadowColor="#55ecff";ctx.shadowBlur=width*.017;ctx.stroke();
  ctx.restore();
  if(view.route){
    const scale=width/390;
    const dots=view.route.map(p=>project(p,view));
    ctx.save();ctx.translate(cx,cy);ctx.lineCap="round";ctx.lineJoin="round";
    ctx.beginPath();
    for(let i=0;i<dots.length;i++){
      const p=dots[i];
      if(p.z<0)continue;
      if(i===0||dots[i-1].z<0)ctx.moveTo(p.x*r,-p.y*r);
      else ctx.lineTo(p.x*r,-p.y*r);
    }
    ctx.strokeStyle="#18254a";ctx.lineWidth=5*scale;ctx.stroke();
    ctx.strokeStyle="#ffed88";ctx.lineWidth=2.7*scale;ctx.setLineDash([5*scale,5*scale]);ctx.stroke();
    const start=dots[0];
    if(start.z>=0){
      ctx.beginPath();ctx.arc(start.x*r,-start.y*r,6*scale,0,2*Math.PI);
      ctx.fillStyle="#0ca985";ctx.fill();ctx.setLineDash([]);ctx.strokeStyle="#fff";ctx.stroke();
    }
    ctx.restore();
  }
  if(!view.highlight)return;
  const pin=project(view.highlight,view);
  if(pin.z<0)return;
  const px=cx+r*pin.x,py=cy-r*pin.y;
  const size=width/390;
  ctx.save();ctx.translate(px,py);ctx.scale(size,size);
  ctx.lineWidth=2;ctx.fillStyle="#35143e9c";
  ctx.beginPath();ctx.ellipse(0,1,6,3,0,0,2*Math.PI);ctx.fill();
  ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(-3,-5,-10,-8,-10,-16);
  ctx.arc(0,-16,10,Math.PI,2*Math.PI);
  ctx.bezierCurveTo(10,-8,3,-5,0,0);
  ctx.fillStyle="#ff375c";ctx.strokeStyle="white";ctx.shadowColor="#142542ab";ctx.shadowBlur=4*size;
  ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.arc(0,-16,4,0,2*Math.PI);ctx.fillStyle="white";ctx.fill();
  ctx.restore();
}
