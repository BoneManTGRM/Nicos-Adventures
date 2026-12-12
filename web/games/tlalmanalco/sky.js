import * as T from 'three';
import {summits} from './summits.js';

// Paint a seamless panorama around the camera. The small facets are individual
// ridges in the snow, with a separate foreground treeline for each summit.
export function valley() {
  const canvas = document.createElement('canvas');
  const w = canvas.width = 4096, h = canvas.height = 1024, horizon = 702;
  const c = canvas.getContext('2d',{willReadFrequently:true});
  let seed = 278;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const poly = (color, ...points) => {
    c.fillStyle = color; c.beginPath();
    for (const [x,y] of points) c.lineTo(x,y);
    c.closePath(); c.fill();
  };
  const sky = c.createLinearGradient(0,100,0,horizon);
  sky.addColorStop(0,'#398bdf'); sky.addColorStop(.52,'#60c9fa');
  sky.addColorStop(.84,'#b1eeff'); sky.addColorStop(1,'#fff7d5');
  c.fillStyle = sky; c.fillRect(0,0,w,h);
  for (let i=0; i<140; i++) {
    const x = 70 + rand()*(w-140), y = 270+rand()*390, s = .35+rand()*1.4;
    for(let k=-1;k<=1;k++) {
      c.save(); c.translate(x+w*k,y); c.scale(s,s);
      c.fillStyle = 'rgba(255,254,247,.92)'; c.beginPath();
      for(let j=0;j<7;j++) {
        const r = 7+Math.sin(Math.PI*j/6)*(17+rand()*16);
        c.moveTo(j*18-49+r, -r*.45);
        c.ellipse(j*18-49,-r*.45,r,r*.65,0,0,7);
      }
      c.ellipse(0,0,90,5,0,0,7); c.fill();
      c.fillStyle='rgba(200,224,244,.53)'; c.beginPath(); c.ellipse(7,1,61,3,0,0,7); c.fill(); c.restore();
    }
  }
  function ridge(y,amp,col,trees) {
    const points=[];
    for (let i=0;i<=w;i+=2){
      const a=i*Math.PI*2/w, v=y+amp*(.55*Math.sin(a*11)+.26*Math.sin(a*22+.65)+.17*Math.cos(a*40))+rand()*2;
      points.push([i,v]);
      if(trees) {
        let r=3+rand()*9;
        poly(col,[i-3,v+2],[i,v-r],[i+3,v+3]);
      }
    }
    poly(col,[0,h],...points,[w,h]);
  }
  ridge(612,33,'#acd4ea');
  function peak(center, height, broad) {
    const k=horizon-height;
    c.save(); c.translate(center,k); c.scale(broad,height/280);
    const crest=[[-354,260],[-232,163],[-143,106],[-99,75],[-65,48],[-36,12],[-24,2],[-12,3],[-5,-1],[8,1],[21,2],[34,12],[61,46],[120,94],[172,150],[298,213],[352,262]];
    poly('#8387bb',...crest);
    for(let j=1;j<crest.length;j++){
      const [x,y]=crest[j], [x0,y0]=crest[j-1];
      poly(x<0?'#9b9bd1':'#687caf',[x0,y0],[x,y],[x*1.6,255],[x0*1.4,260]);
    }
    for(let j=0;j<50;j++) {
      let x=rand()*370-185, y=22+Math.abs(x)*.82+rand()*67;
      poly(x>0?'#7183b3':'#b1add5',[x,y],[x*1.75-23,244],[x*1.7,202]);
    }
    const snow=crest.slice(2,-2);
    for(let i=119;i>-143;i-=7){
      snow.push([i,54+.46*Math.abs(i)+rand()**3*56]);
    }
    poly('#fff9ef',...snow);
    poly('#c3d7f1',[2,2],[20,3],[34,12],[61,46],[120,94],[80,77],[84,90],[51,62],[72,103],[21,49],[35,76],[-10,37]);
    for(let j=0;j<26;j++){
      let x=rand()*164-82,y=14+Math.abs(x)*.77+rand()*24;
      poly(x>0?'#e6f3ff':'#d8dff4',[x,y],[x*1.6-3,y+42],[x-6,y+16]);
    }
    c.restore();
  }
  peak(540,215,1.1); peak(1510,142,.66); peak(3160,153,1);
  c.save(); c.translate(w/2,horizon); summits(c,poly); c.restore();
  ridge(622,24,'#749eb7');
  ridge(649,31,'#6bafad',true);
  ridge(680,20,'#53998a',true);
  ridge(730,31,'#438a74',true);
  ridge(765,41,'#387566',true);
  const tex=new T.CanvasTexture(canvas);
  tex.colorSpace=T.SRGBColorSpace; tex.wrapS=T.RepeatWrapping;
  const geo = new T.PlaneGeometry(1,1,192,1);
  const pos=geo.attributes.position, uv=geo.attributes.uv;
  for(let i=0;i<pos.count;i++){
    const a=(uv.getX(i)-.5)*Math.PI*2;
    pos.setXYZ(i,100*Math.sin(a),100*(horizon-(1-uv.getY(i))*h)/(w/2/Math.PI),-100*Math.cos(a));
  }
  const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({map:tex, side:T.DoubleSide, fog:false,depthWrite:false}));
  mesh.renderOrder=-10;
  return mesh;
}
