import {makeBody} from "./bodyModel";
import {atlas,type Layer} from "./bodyParts";

export type View="full"|"focus"|"solo";
export type Pose={view:View; yaw:number; tilt:number; selected:string; quiz:boolean; glass?:boolean};
type Point=[number,number,number];
export function projectAt(x:number,y:number,z:number,yaw:number,tilt:number):Point {
 const dz=z*Math.cos(yaw)-x*Math.sin(yaw);
 return [x*Math.cos(yaw)+z*Math.sin(yaw), y*Math.cos(tilt)-dz*Math.sin(tilt), y*Math.sin(tilt)+dz*Math.cos(tilt)];
}

// Render Three.js meshes into a CPU depth buffer. This keeps one model, one
// picking pass and identical controls even on devices without WebGL.
export function bodyRenderer(ctx:CanvasRenderingContext2D,layer:Layer,surface=makeBody(layer)){
 const names=atlas[layer].map(p=>p.key);
 const items=surface.map(m=>({...m,id:names.indexOf(m.key)+1}));
 const screen=new Float32Array(Math.max(...items.map(m=>m.xyz.length))/3*5);
 const width=ctx.canvas.width, height=ctx.canvas.height;
 const output=ctx.createImageData(width,height), px=output.data;
 const depth=new Float32Array(width*height),hits=new Uint8Array(width*height);
 const glass=new Float32Array(width*height),light=new Float32Array(width*height);
 const bounds=names.map(name=>{
   const a=[Infinity,Infinity,Infinity],b=[-Infinity,-Infinity,-Infinity];
   for(const m of items) if(m.key===name)for(let v=0;v<m.xyz.length;v++){
     const axis=v%3;
     a[axis]=Math.min(a[axis],m.xyz[v]);
     b[axis]=Math.max(b[axis],m.xyz[v]);
   }
   const center=a.map((p,i)=>(p+b[i])/2) as Point;
   // A bounding sphere around the actual vertices fills the turntable without
   // clipping long bones or making rounded organs look tiny in isolation.
   let radius2=0;
   for(const m of items) if(m.key===name)for(let i=0;i<m.xyz.length;i+=3){
     radius2=Math.max(radius2,(m.xyz[i]-center[0])**2+(m.xyz[i+1]-center[1])**2+(m.xyz[i+2]-center[2])**2);
   }
   const span=2*Math.sqrt(radius2);
   return {center,span};
 });

 // Two radii for contact shadows, reused for every rotation and every breath.
 const spread=Math.max(2,Math.round(height*.008));
 const samples=[-1,1,width,-width,spread*(width-1),spread*(width+1),-spread*(width-1),-spread*(width+1)];
 function shade(scale:number,highlight:number){
   const bias=1.4/scale;
   for(let j=0;j<depth.length;j++){
     const z=depth[j];
     if(z===-Infinity)continue;
     const q=j*4,marked=hits[j]===highlight;
     let dark=0, edge=false;
     for(let k=0;k<8;k++){
       const tap=j+samples[k];
       const dz=depth[tap]-z;
       if(k<4&&marked&&hits[tap]!==highlight)edge=true;
       // Nearby surfaces occlude each other. Distant surfaces cast no
       // shadow here, even if they overlap in this particular projection.
       if(dz>bias&&dz<.65)dark+=Math.min(1,(dz-bias)*25)*(1-dz/.65);
     }
     const ao=1-dark*.098;
     if(edge){
       px[q]=255;px[q+1]=221;px[q+2]=121;
     }else{
       px[q]*=ao;
       px[q+1]*=ao;
       px[q+2]*=.28+.72*ao;
     }
   }
 }

 function draw({view,yaw,tilt,selected,quiz,glass:showGlass=true}:Pose,time:number){
   const pick=names.indexOf(selected),box=bounds[pick];
   const focus=atlas[layer][pick].point;
   const [cx,cy,cz]=view==="solo"?box.center:view==="focus"?focus:[0,5.12,0];
   const scale=view==="full"?Math.min(height/10.9,width/7.9):
     Math.min(width,height)/(view==="solo"?box.span*1.14:2.9);
   const c=Math.cos(yaw),s=Math.sin(yaw),u=Math.cos(tilt),v=Math.sin(tilt);
   const breath=.5-.5*Math.cos(time*1.49);
   const phase=time*1.32%1;
   const pulse=.108*Math.exp(-(((phase-.128)*14)**2))+.045*Math.exp(-(((phase-.335)*17)**2));
   depth.fill(-Infinity);
   glass.fill(-Infinity);
   hits.fill(0);
   px.fill(0);
   for (const m of items){
     const {xyz,normal,triangles,rgb,key,id}=m;
     // Broad velvet reflections for tissue, a drier finish for bone.
     const diffuse=m.key==="support"?.025:layer==="bones"?.075:.14;
     const polish=m.key==="support"?.09:layer==="bones"?.11:.22;
     const selectedPart=pick+1===id && !quiz;
     if(view==="solo"&&!selectedPart)continue;
     const film=key==="skin";
     if(film&&!showGlass)continue;
     const heart=key==="heart",inflating=key==="lungs";
     const move=heart?pulse:inflating?.052*breath:0;
     const xy=1+move;
     // The heart contracts around its center. The lungs expand downward.
     const ax=cx+move*(heart?.106:0),ay=cy+move*(heart?7.06:7.79),az=cz+move*(heart?.312:.08);
     const ll=view==="solo"||quiz?1:selectedPart?1.08:.96;
     for(let i=0,j=0;i<xyz.length;i+=3,j+=5){
       const x=xyz[i]*xy-ax,y=xyz[i+1]*xy-ay,z=xyz[i+2]*xy-az;
       const dz=z*c-x*s;
       screen[j]=width*.5+(x*c+z*s)*scale;
       screen[j+1]=height*.5-(y*u-dz*v)*scale;
       screen[j+2]=dz*u+y*v;
       const nx=normal[i]*c+normal[i+2]*s,nz=normal[i+2]*c-normal[i]*s;
       const py=normal[i+1]*u-nz*v,pz=nz*u+normal[i+1]*v;
       const rim=(1-Math.max(0,pz))**2;
       const keyLight=Math.max(0,-.47*nx+.65*py+.59*pz);
       const spec=Math.max(0,-.272*nx+.358*py+.892*pz);
       const f=spec*spec*spec*spec;
       const fill=Math.max(0,.8*nx+.38*py-.43*pz);
       const skylight=(py+1)*.5;
       const reflectedLight=fill*fill;
       screen[j+3]=film?rim:ll*(.36+.55*keyLight+.15*skylight+.19*fill);
       screen[j+4]=.075*rim+.10*reflectedLight+diffuse*f+polish*f*f*f*f+(selectedPart?.014:0);
     }
     for(let i=0;i<triangles.length;i+=3){
       const a=triangles[i]*5,b=triangles[i+1]*5,d=triangles[i+2]*5;
       const ax=screen[a],ay=screen[a+1],bx=screen[b],by=screen[b+1],dx=screen[d],dy=screen[d+1];
       const abx=bx-ax,aby=by-ay,adx=dx-ax,ady=dy-ay;
       const area=abx*ady-aby*adx;
       if(area>=-.001)continue;
       const left=Math.max(0,Math.ceil(Math.min(ax,bx,dx))),right=Math.min(width-1,Math.max(ax,bx,dx));
       const top=Math.max(0,Math.ceil(Math.min(ay,by,dy))),bottom=Math.min(height-1,Math.max(ay,by,dy));
       const dx1=ady/area,dx2=-aby/area;
       for(let iy=top;iy<=bottom;iy++){
         let t1=(left-ax)*dx1-(iy-ay)*adx/area,t2=(left-ax)*dx2+(iy-ay)*abx/area;
         for(let ix=left;ix<=right;ix++,t1+=dx1,t2+=dx2){
           if(t1<0 ||t2<0|| t1+t2>1)continue;
           const t0=1-t1-t2,j=iy*width+ix;
           const z=t0*screen[a+2]+t1*screen[b+2]+t2*screen[d+2];
           if(z<=depth[j] || (film&&z<=glass[j])) continue;
           const l=t0*screen[a+3]+t1*screen[b+3]+t2*screen[d+3];
           if(film){glass[j]=z;light[j]=l;continue;}
           depth[j]=z;hits[j]=id;
           const q=j*4,reflection=255*(t0*screen[a+4]+t1*screen[b+4]+t2*screen[d+4]);
           // Cool bounce light lifts the shadows without washing out warm tissue.
           const shade=Math.max(0,.91-l);
           px[q]=l*rgb[0]+reflection*.98;
           px[q+1]=l*rgb[1]+reflection*.91+10*shade;
           px[q+2]=l*rgb[2]+reflection+23*shade;
           px[q+3]=255;
         }
       }
     }
   }
   shade(scale,quiz||view==="solo"?-1:pick+1);
   if(showGlass&&layer!=="bones"&&view!=="solo"){
     for(let j=0;j<glass.length;j++){
       if(glass[j]<=depth[j])continue;
       const q=j*4,r=light[j];
       if(px[q+3]){
         const k=.015+r*.19;
         px[q]+=k*(86-px[q]);
         px[q+1]+=k*(203-px[q+1]);
         px[q+2]+=k*(255-px[q+2]);
       } else {
         px[q]=47+150*r;
         px[q+1]=116+113*r;
         px[q+2]=156+92*r;
         px[q+3]=26+167*r;
       }
     }
   }
   ctx.putImageData(output,0,0);
 }
 function hit(x:number,y:number){
   const ix=Math.floor(x*width),iy=Math.floor(y*height);
   for(const r of [0,5,10,16])for(const off of [r,-r]){
     for(const j of [[ix+off,iy],[ix,iy+off]]){
       if(j[0]<0||j[1]<0||j[0]>=width||j[1]>=height)continue;
       const name=names[hits[j[0]+j[1]*width]-1];
       if(name)return name;
     }
   }
 }
 return {draw,hit};
}
