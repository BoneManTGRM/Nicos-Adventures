// Thin, radiating disk about a nonrotating black hole, viewed from far away.
// Distances use the Schwarzschild radius as the unit. The shadow is larger:
// the critical impact parameter for a photon is 3 sqrt(3)/2. Colors, the distant
// sky, camera bloom and the orbital movie's time scale are artistic choices.
const CRITICAL = 1.5 * Math.sqrt(3);
const TAU = Math.PI * 2;
const AZ_BITS = 8, AZ = 1 << AZ_BITS, ROWS = 512, ARC = 512;
const DIRECTIONS = 32768;
const STRIDE = 2 * ARC + 2;
const INNER = 3, OUTER = 15;
const ROLL = Math.PI / 20;
const clamp = (x: number) => Math.max(0, Math.min(x, 1));
const smooth = (x: number) => {x = clamp(x); return x*x*(3-2*x);};

export interface BlackHoleFrame {
  time: number;
  tilt: number;
  radius: number; // shadow radius in canvas pixels
  disk: boolean;
}

function randomSource() {
  let state = 54231;
  return () => {
    state = (Math.imul(state,1664525)+1013904223)>>>0;
    return state / 4294967296;
  };
}

// Periodic, multiscale value noise. A low frequency around each circular
// orbit and a high radial frequency give the gas long, wispy filaments.
function noiseGrid(w:number,h:number, nx:number,ny:number, octaves:number, rand:()=>number) {
  const grid = new Float32Array(w*h);
  const low=new Uint16Array(w), high=new Uint16Array(w), weight=new Float32Array(w);
  for(let k=0;k<octaves;k++,nx*=2,ny*=2){
    const amplitude = .68**k;
    const samples = new Float32Array(nx*(ny+1));
    for(let i=0;i<samples.length;i++) samples[i]=amplitude*(rand()-.5);
    for(let x=0;x<w;x++){
      const a=x*nx/w, i=Math.floor(a);
      low[x]=i;high[x]=(i+1)%nx;weight[x]=smooth(a-i);
    }
    for(let y=0;y<h;y++){
      const b=y*ny/h, j=Math.floor(b), v=smooth(b-j);
      for(let x=0;x<w;x++){
        const l=j*nx+low[x], r=j*nx+high[x],u=weight[x];
        grid[y*w+x] += (1-u)*((1-v)*samples[l]+v*samples[l+nx])+u*((1-v)*samples[r]+v*samples[r+nx]);
      }
    }
  }
  return grid;
}

function gasTexture(rand:()=>number) {
  const flecks=noiseGrid(AZ,ROWS,7,19,5,rand);
  const knots=noiseGrid(AZ,ROWS,14,32,4,rand);
  const filaments=noiseGrid(AZ,ROWS,6,90,3,rand);
  const bands=noiseGrid(1,ROWS,1,20,5,rand);
  for(let j=0;j<ROWS;j++) for(let i=0;i<AZ;i++){
    const p=j*AZ+i;
    const w=(i+Math.floor(8*Math.sin(i*TAU*2/AZ+j*.03))+AZ)%AZ;
    const folded=filaments[Math.max(0,Math.min(ROWS-1,j+Math.round(knots[p]*5)))*AZ+w];
    flecks[p]=Math.min(6,Math.exp(flecks[p]*1.4+folded*1.05+knots[p]*.9+bands[j]*.84-.44));
  }
  return flecks;
}

// A fixed sky full of points at different apparent brightnesses, and two dusty
// clouds. It stays stationary while the paths from the sky to the camera bend.
function skyTexture(rand:()=>number) {
  const side=1024, n=512;
  const small=document.createElement("canvas");
  small.width=n;small.height=n;
  const c=small.getContext("2d")!;
  const cloud=noiseGrid(n,n,4,4,7,rand);
  const dust=noiseGrid(n,n,10,7,6,rand);
  const wisps=noiseGrid(n,n,28,18,5,rand);
  const fog=c.createImageData(n,n);
  for(let i=0;i<n*n;i++){
    const x=(i%n)/n-.5,y=Math.floor(i/n)/n-.5;
    // Warp a narrow, turbulent ridge through a broader cloud. Cold dust
    // absorbs light along the spine and leaves bright filaments on its rim.
    const band=y+.54*x+.048*Math.sin(x*16)+.105*cloud[i]+.024*dust[i];
    const d=Math.abs(band), ridge=Math.exp(-17*d);
    const edge=Math.exp(-95*Math.abs(d-.034-.017*wisps[i]));
    const shade=1-.88*smooth(.38+1.7*dust[i]-.55*wisps[i]);
    const amount=(.15+1.9*Math.abs(x))*(.55+smooth(.42+cloud[i]))*
      (.45*Math.exp(-33*d*d)+ridge+.58*edge)*shade;
    const rose=smooth(.47+x*1.65+.25*dust[i]);
    fog.data[i*4]=3+amount*(18+142*rose)+22*edge;
    fog.data[i*4+1]=6+amount*(79-46*rose)+16*edge;
    fog.data[i*4+2]=18+amount*(149-26*rose)+30*edge;
    fog.data[i*4+3]=255;
  }
  c.putImageData(fog,0,0);
  const stars=document.createElement("canvas");
  stars.width=stars.height=side;
  const s=stars.getContext("2d",{willReadFrequently:true})!;
  s.drawImage(small,0,0,side,side);
  s.globalCompositeOperation="lighter";
  for(let i=0;i<8400;i++){
    const x=side*rand(),y=side*rand(),power=rand()**9;
    const tint=rand()<.12?"255,177,124":rand()<.5?"116,174,255":"230,240,255";
    if(power>.56){
      const r=power**7*11+3;
      const halo=s.createRadialGradient(x,y,0,x,y,r);
      halo.addColorStop(0,'rgba('+tint+',.62)');
      halo.addColorStop(.36,'rgba('+tint+',.14)');
      halo.addColorStop(1,'rgba('+tint+',0)');
      s.fillStyle=halo;s.fillRect(x-r,y-r,r*2,r*2);
      if(power>.992){s.fillStyle='rgba('+tint+',.23)';s.fillRect(x-.42,y-7,.84,14);s.fillRect(x-5,y-.42,10,.84);}
    }
    const radius=.4+power*.78;
    s.fillStyle='rgba('+tint+','+(.14+rand()*.38+power*.46)+')';
    s.beginPath();s.arc(x,y,radius,0,TAU);s.fill();
  }
  const sky=s.getImageData(0,0,side,side).data;
  small.width=stars.width=0;
  return sky;
}

// Trace one ray for each impact parameter. For u=1/r, the Schwarzschild
// null geodesic obeys u'' + u = 1.5 u², u(0)=0, u'(0)=1/b. A centered
// difference solves it once per annulus. The same table serves every tilt.
function traceRays(paths: Float32Array, skyHit: Float32Array, radius: number) {
  const h=Math.PI/ARC;
  for(let j=0;j<skyHit.length;j++) {
    const b=Math.max(.001,j/(radius*2)*CRITICAL);
    const base=j*STRIDE;
    let prev=0,u=Math.sin(h)/b;
    let i=1;
    for(;i<STRIDE&&u>0&&u<1;i++){
      paths[base+i]=u;
      const next=2*u-prev+h*h*(1.5*u*u-u);
      prev=u;u=next;
    }
    // Rays may cross the equator twice before escaping or hitting the horizon.
    // Mark both stopping conditions out of range for subsequent disk lookups.
    paths.fill(u>=1?1:0,base+i,base+STRIDE);
    const bend=u<=0?h*(i-1+prev/(prev-u))-Math.PI:Math.PI;
    // Stylized sky sphere at a finite distance, with the far side compressed
    // as the deflection grows. Every point is sampled along its bent ray.
    skyHit[j]=j*.5-600*Math.sin(bend);
  }
}

function lookup(paths:Float32Array, index:number, q:number, angle:number) {
  const i=angle|0, w=angle-i;
  const p=index*STRIDE+i;
  return (1-q)*(paths[p]+w*(paths[p+1]-paths[p]))+q*(paths[p+STRIDE]+w*(paths[p+STRIDE+1]-paths[p+STRIDE]));
}

// Share only the two immutable textures when switching between lessons.
let textures: {gas:Float32Array;sky:Uint8ClampedArray}|undefined;
function sharedTextures() {
  if(!textures){
    const rand=randomSource();
    textures={gas:gasTexture(rand),sky:skyTexture(rand)};
  }
  return textures;
}

export function createBlackHoleRenderer(canvas: HTMLCanvasElement) {
  const ctx=canvas.getContext('2d',{alpha:false});
  if (!ctx) return { draw(_frame:BlackHoleFrame){},dispose(){} };
  const width=canvas.width,height=canvas.height,count=width*height;
  const {gas,sky}=sharedTextures();
  const image=ctx.createImageData(width,height), out=image.data;
  const background=new Uint8ClampedArray(out.length);
  const skyHit=new Float32Array(Math.ceil(Math.hypot(width,height))+3);
  const paths=new Float32Array(STRIDE*skyHit.length);
  const polar=new Float32Array(count), unitX=new Float32Array(count), unitY=new Float32Array(count);
  const bearing=new Uint16Array(count);
  const angle=new Float32Array(DIRECTIONS), azimuth=new Float32Array(DIRECTIONS);
  const pixels=new Uint32Array(count), samples=new Float32Array(count), brightness=new Float32Array(count);
  const phase=new Float32Array(ROWS);
  const rearPixels=new Uint32Array(Math.ceil(count/3));
  const rearSamples=new Float32Array(rearPixels.length);
  const rearBrightness=new Float32Array(rearPixels.length);
  let secondaryCount=0;
  const color=new Uint8Array(4096*3);
  for(let k=0;k<4096;k++){
    const v=k/440;
    color[k*3]=Math.round(255*(1-Math.exp(-v*3.4)));
    color[k*3+1]=Math.round(255*(1-Math.exp(-v*1.48)));
    color[k*3+2]=Math.round(255*(1-Math.exp(-v*.72-.06*v*v)));
  }
  const sin=Math.sin(ROLL),cos=Math.cos(ROLL);
  for(let p=0;p<count;p++){
    const x=p%width+.5-width/2,y=height/2-((p/width)|0)-.5;
    const r=Math.sqrt(x*x+y*y);
    polar[p]=2*r;
    unitX[p]=(x*cos+y*sin)/(r||1);
    unitY[p]=(y*cos-x*sin)/(r||1);
    bearing[p]=Math.round(Math.atan2(unitY[p],unitX[p])*DIRECTIONS/TAU)&(DIRECTIONS-1);
  }
  const rowBlend=new Float32Array(count);
  const edgeProfile=new Float32Array(36*8+1);
  for(let i=0;i<edgeProfile.length;i++){
    const d=i/8;
    edgeProfile[i]=Math.exp(-d*d/.94)+.29*Math.exp(-d*.62)+.10*Math.exp(-d*.09);
  }
  let lastTilt=-1,lastRadius=-1,lastDisk=false,lit=0;
  // A coarse halo simulates the camera response around the brightest regions.
  const cols=Math.ceil(width/8),rows=Math.ceil(height/8);
  const haze=new Float32Array(cols*rows),tmp=new Float32Array(haze.length);
  function bloom() {
    haze.fill(0);
    for(let i=0;i<lit;i++){
      const p=pixels[i];
      haze[((p/width)>>3)*cols+((p%width)>>3)]+=Math.min(1000,brightness[i])*.0026;
    }
    for(let i=0;i<secondaryCount;i++){
      const p=rearPixels[i];
      haze[((p/width)>>3)*cols+((p%width)>>3)]+=Math.min(1000,rearBrightness[i])*.002;
    }
    for(let pass=0;pass<3;pass++){
      const step=pass+1;
      for(let j=0;j<haze.length;j++){
        const x=j%cols;
        tmp[j]=.5*haze[j]+.25*(haze[x>=step?j-step:j]+haze[x+step<cols?j+step:j]);
      }
      const gap=cols*step;
      for(let j=0;j<haze.length;j++)haze[j]=.5*tmp[j]+.25*(tmp[j>=gap?j-gap:j]+tmp[j+gap<tmp.length?j+gap:j]);
    }
    for(let py=0,p=0;py<height;py++) for(let px=0;px<width;px++,p++){
      const x=px/8-.5, y=py/8-.5;
      const i=x|0, j=y|0,k=j*cols+i;
      const dx=Math.max(0,x-i),dy=Math.max(0,y-j);
      const next=i+1<cols?1:0,k2=j+1<rows?k+cols:k;
      const g=(haze[k]*(1-dx)+haze[k+next]*dx)*(1-dy)+(haze[k2]*(1-dx)+haze[k2+next]*dx)*dy;
      background[4*p]+=g*.69; background[4*p+1]+=g*.38; background[4*p+2]+=g*.16;
    }
  }
  function project(radius:number,tilt:number,disk:boolean) {
    const incl=tilt*TAU/360,si=Math.sin(incl),ci=Math.cos(incl);
    if(radius!==lastRadius)traceRays(paths,skyHit,radius);
    // Intersect each ray plane with the tilted disk. Intersections on the
    // far side are another pi radians along the photon's trajectory.
    if(tilt!==lastTilt)for(let i=0;i<DIRECTIONS;i++){
      const phi=i*TAU/DIRECTIONS, y=Math.sin(phi);
      angle[i]=Math.atan2(ci,-si*y)*ARC/Math.PI;
      azimuth[i]=Math.atan2(y,ci*Math.cos(phi))*AZ/TAU;
    }
    lit=secondaryCount=0;
    for(let p=0;p<count;p++) {
      const j=polar[p]|0,q=polar[p]-j;
      const d=polar[p]*.5-radius, delta=Math.abs(d);
      const x=unitX[p]*cos-unitY[p]*sin, y=unitY[p]*cos+unitX[p]*sin;
      const skyD=skyHit[j]+q*(skyHit[j+1]-skyHit[j]);
      const offset=4*(((512+x*skyD)&1023)+1024*((512-y*skyD)&1023));
      const starlight=d>0?smooth(d/radius*3.4):0;
      const edge=delta<36?edgeProfile[(delta*8+.5)|0]:0;
      const ring=disk?edge*(297-92*unitX[p]):edge*67;
      let red=sky[offset]*starlight+ring*(disk?1:.33);
      let green=sky[offset+1]*starlight+ring*(disk?.69:.6);
      let blue=sky[offset+2]*starlight+ring*(disk?.36:1);
      if(disk) {
        const dir=bearing[p], u=lookup(paths,j,q,angle[dir]), a=azimuth[dir];
        let cut=1;
        if(u<=1/INNER && u>=1/OUTER){
          const r=1/u;
          const row=(r-INNER)/(OUTER-INNER)*(ROWS-1.01);
          const f=4.12*u;
          const strength=smooth((r-3)*.98)*smooth((OUTER-r)/8)*f*f*f;
          // Approximate Doppler asymmetry. The left side approaches and
          // the right recedes. This effect disappears in the face-on view.
          const approach=1/(1+.53*si*unitX[p]*Math.sqrt(3*u));
          const light=strength*approach*Math.sqrt(approach);
          pixels[lit]=p;
          brightness[lit]=light*715;
          samples[lit]=Math.floor(row)*AZ+(a<0?a+AZ:a);
          rowBlend[lit++]=row-Math.floor(row);
          cut=1-smooth(strength*2.55);
          red*=cut;green*=cut;blue*=cut;
        }
        if(d>=0&&d<radius*.6&&cut>0&&secondaryCount<rearPixels.length){
          const rear=lookup(paths,j,q,angle[dir]+ARC);
          if(rear<=1/INNER&&rear>=1/OUTER){
            const r=1/rear;
            const f=4.1*rear;
            const strength=smooth((r-3)*1.1)*smooth((OUTER-r)/8)*f*f*f;
            rearPixels[secondaryCount]=p;
            rearBrightness[secondaryCount]=strength*cut*415/(1+.42*si*unitX[p]);
            rearSamples[secondaryCount++]=Math.floor((r-INNER)/(OUTER-INNER)*(ROWS-1))*AZ+(a+AZ/2)%AZ;
            const contour=1-smooth(strength*3.6);
            red*=contour;green*=contour;blue*=contour;
          }
        }
      }
      background[4*p]=red;background[4*p+1]=green;background[4*p+2]=blue;background[4*p+3]=255;
    }
    if(disk) bloom();
    lastRadius=radius;lastTilt=tilt;lastDisk=disk;
  }
  function draw({time,radius,tilt,disk}:BlackHoleFrame){
    if(tilt!==lastTilt||radius!==lastRadius||disk!==lastDisk)project(radius,tilt,disk);
    else if(!disk){ctx!.putImageData(image,0,0);return;}
    out.set(background);
    // Faster inner orbits shear the texture into luminous arcs. Bilinear
    // filtering in radius and orbital phase keeps the flow continuous.
    for(let j=0;j<ROWS;j++){
      const r=INNER+(OUTER-INNER)*j/(ROWS-1);
      phase[j]=AZ-(time*26*(5/r)**1.5)%AZ;
    }
    for(let i=0;i<lit;i++){
      const p=pixels[i]*4;
      const k=samples[i],row=(k|0)>>>AZ_BITS;
      const angle=k+phase[row], index=angle|0, t=angle-index;
      const a=gas[row*AZ+(index&(AZ-1))],b=gas[row*AZ+((index+1)&(AZ-1))];
      const f=k+phase[row+1], n=f|0;
      const c=gas[(row+1)*AZ+(n&(AZ-1))],d=gas[(row+1)*AZ+((n+1)&(AZ-1))];
      const signal=(a+t*(b-a))*(1-rowBlend[i])+(c+(f-n)*(d-c))*rowBlend[i];
      const light=Math.min(4095,signal*brightness[i])|0;
      out[p]=background[p]+color[light*3];
      out[p+1]=background[p+1]+color[light*3+1];
      out[p+2]=background[p+2]+color[light*3+2];
    }
    for(let i=0;i<secondaryCount;i++){
      const p=rearPixels[i]*4,k=rearSamples[i], row=(k|0)>>>AZ_BITS;
      const a=k+phase[row], n=a|0;
      const coarse=gas[row*AZ+(n&(AZ-1))]*(1-a+n)+gas[row*AZ+((n+1)&(AZ-1))]*(a-n);
      const l=Math.min(4095,(.4+coarse*.62)*rearBrightness[i])|0;
      out[p]+=color[l*3];out[p+1]+=color[l*3+1];out[p+2]+=color[l*3+2];
    }
    ctx!.putImageData(image,0,0);
  }
  return {draw,dispose(){/* No GPU handles or private animation loops. */}};
}

