import {makeBody} from "./bodyModel";
import {atlas,type Layer} from "./bodyParts";

export type View="full"|"focus"|"solo";
export type Pose={view:View; yaw:number; tilt:number; selected:string; quiz:boolean};
type Point=[number,number,number];
export function projectAt(x:number,y:number,z:number,yaw:number,tilt:number):Point {
 const dz=z*Math.cos(yaw)-x*Math.sin(yaw);
 return [x*Math.cos(yaw)+z*Math.sin(yaw), y*Math.cos(tilt)-dz*Math.sin(tilt), y*Math.sin(tilt)+dz*Math.cos(tilt)];
}

// Render Three.js meshes into a CPU depth buffer. This keeps one model, one
// picking pass and identical controls even on devices without WebGL.
export function bodyRenderer(ctx:CanvasRenderingContext2D,layer:Layer){
 const surface=makeBody(layer);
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
   const span=Math.hypot(...a.map((p,i)=>b[i]-p));
   return {center,span};
 });

 function draw({view,yaw,tilt,selected,quiz}:Pose,time:number){
   const pick=names.indexOf(selected),box=bounds[pick];
   const focus=atlas[layer][pick].point;
   const [cx,cy,cz]=view==="solo"?box.center:view==="focus"?focus:[0,5.12,0];
   const scale=view==="full"?Math.min(height/11.1,width/9.65):
     Math.min(width,height)/(view==="solo"?box.span*1.06:3.51);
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
     const selectedPart=pick+1===id && !quiz;
     if(view==="solo"&&!selectedPart)continue;
     const film=key==="skin";
     const heart=key==="heart",inflating=key==="lungs";
     const move=heart?pulse:inflating?.052*breath:0;
     const xy=1+move;
     // The heart contracts around its center. The lungs expand downward.
     const ax=cx+move*(heart?.106:0),ay=cy+move*(heart?7.06:7.79),az=cz+move*(heart?.312:.08);
     const ll=selectedPart&&view!=="solo"?1.115:1;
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
       screen[j+3]=film?rim:ll*(.56+.48*keyLight+.087*py);
       screen[j+4]=.19*rim+.36*f*f*f*f*f*f+(selectedPart?.055:0);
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
           px[q]=l*rgb[0]+reflection;
           px[q+1]=l*rgb[1]+reflection;
           px[q+2]=l*rgb[2]+reflection*1.12;
           px[q+3]=255;
         }
       }
     }
   }
   if(layer!=="bones"&&view!=="solo"){
     for(let j=0;j<glass.length;j++){
       if(glass[j]<=depth[j])continue;
       const q=j*4,r=light[j];
       if(px[q+3]){
         const k=.035+r*.29;
         px[q]+=k*(86-px[q]);
         px[q+1]+=k*(203-px[q+1]);
         px[q+2]+=k*(255-px[q+2]);
       } else {
         px[q]=49+132*r;
         px[q+1]=155+97*r;
         px[q+2]=238+17*r;
         px[q+3]=79+220*r;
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
