import * as T from 'three';
import {box,beam,drum,paint,place} from './static.js';

const pi=Math.PI, halfBay=pi/8;
const iron=0x123746, enamel=0x13696b, teal=0x1b9b98, patina=0x41c0ae;
const bronze=0x954626, copper=0xdd733c, gold=0xffbb42, lemon=0xffec9f;
const stone=0xaa644e, clay=0xd88255, tile=0xffce83, cream=0xffebbe;
const gem=new T.OctahedronGeometry(), globe=new T.IcosahedronGeometry();

function bead(g,c,x,y,z,w,h,d,angle=0,geometry=gem){
  const obj=place(g,new T.Mesh(geometry,paint(c)),x,y,z);
  obj.scale.set(w,h,d);obj.rotation.z=angle;
}

// Flat wrought-iron ribbons. Their front and back share the same silhouette.
function curl(g,c,z,thickness,points){
  const vertices=[],indices=[];
  for(let i=0;i<points.length;i++){
    const [x,y]=points[i];
    const a=points[Math.max(i-1,0)],b=points[Math.min(i+1,points.length-1)];
    const dx=b[0]-a[0],dy=b[1]-a[1],k=.5*thickness/Math.hypot(dx,dy);
    vertices.push(x-dy*k,y+dx*k,z,x+dy*k,y-dx*k,z);
    const j=2*i;
    if(i>0)indices.push(j-2,j-1,j,j,j-1,j+1);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setIndex(indices);geo.computeVertexNormals();
  g.add(new T.Mesh(geo,paint(c)));
}

function bay(g,entrance){
  const z=3.33*Math.cos(halfBay),x=3.33*Math.sin(halfBay);
  // One column at the right end of each bay, shared by the next panel.
  for(const [y,r1,r2,h,color] of [
    [.911,.18,.202,.46,iron],[1.179,.108,.202,.104,gold],
    [2.608,.083,.108,2.79,enamel],[3.965,.177,.087,.155,gold],
    [4.145,.228,.173,.223,iron]
  ])drum(g,color,x,y,z,r1,r2,h,8);
  box(g,patina,x,2.59,z+.091,.034,2.69,.025);
  for(const y of [1.623,3.281,3.868])drum(g,gold,x,y,z,.136,.136,.065,6);

  if(!entrance){
    box(g,iron,0,.827,z,2*x,.084,.097);
    box(g,iron,0,1.571,z,2*x,.108,.143);
    box(g,gold,0,1.636,z,2*x,.031,.144);
    for(let i=-1;i<=1;i++){
      const center=i*.742;
      for(const side of [-1,1]){
        curl(g,enamel,z,.053,[[center,.837],[center+.34*side,1.196],[center,1.562]]);
        curl(g,iron,z+.006,.036,[[center+.339*side,.836],[center+.137*side,1.05],
          [center+.339*side,1.195],[center+.137*side,1.36],[center+.339*side,1.547]]);
      }
      bead(g,gold,center,1.196,z+.006,.123,.193,.066);
    }
  }

  // Cast-iron console brackets with gilt rosettes and curled terminals.
  for(const s of [-1,1]){
    curl(g,iron,z,.1,[[1.277*s,3.173],[1.078*s,3.574],[.88*s,3.789],
      [.639*s,3.935],[.383*s,3.977],[0,4.034]]);
    curl(g,enamel,z+.024,.064,[[1.272*s,3.624],[1.07*s,3.927],[.83*s,4.075],
      [.654*s,4.122],[.49*s,4.096],[.475*s,4.015]]);
    curl(g,gold,z+.069,.042,[[1.128*s,3.639],[.873*s,3.634],[.726*s,3.54],
      [.691*s,3.432],[.741*s,3.343],[.844*s,3.348],[.892*s,3.423],[.846*s,3.476]]);
    for(let j=0;j<6;j++){
      const a=j*pi/3;
      bead(g,copper,s*1.072+.113*Math.sin(a),4.023+.113*Math.cos(a),z+.083,.056,.106,.035,-a);
    }
    bead(g,gold,s*1.072,4.023,z+.124,.092,.092,.055);
  }
  box(g,iron,0,4.179,z,2*x,.118,.157);
  box(g,bronze,0,3.927,z,.035,.369,.035);
  drum(g,iron,0,3.777,z,.065,.203,.098,5);
  bead(g,lemon,0,3.584,z,.164,.207,.164,0,globe);
  bead(g,gold,0,3.371,z,.075,.121,.075);
}

function instruments(g){
  // A bass drum, two toms, brass cymbal and sheet-music stands.
  for(const [x,y,z,r,c] of [[0,1.179,-.554,.482,0xc0383b],[-.309,1.726,-.563,.206,teal],[.225,1.749,-.568,.245,teal]]){
    drum(g,c,x,y,z,r,r,.48,14).rotation.x=pi/2;
    for(const s of [-1,1])drum(g,gold,x,y,z+s*.238,r+.013,r+.013,.044,14).rotation.x=pi/2;
    drum(g,cream,x,y,z+.268,r*.863,r*.863,.036,14).rotation.x=pi/2;
    bead(g,bronze,x,y,z+.291,r*.432,r*.587,.031);
  }
  for(const s of [-1,1]){
    const x=.701*s;
    drum(g,iron,x,1.372,-.75,.024,.024,1.356,5);
    drum(g,iron,x,.737,-.75,.054,.294,.08,7);
    drum(g,gold,x,1.986,-.75,.053,.335,.085,12).rotation.z=.147*s;
    const stand=place(g,new T.Group(),s*1.783,.7,.359,1,-s*.528);
    drum(stand,iron,0,.483,0,.022,.022,.951,6);
    drum(stand,iron,0,.051,0,.045,.25,.086,6);
    const score=place(stand,new T.Group(),0,1,0);
    score.rotation.x=-.417;
    box(score,iron,0,0,0,.697,.467,.04);
    for(const side of [-1,1]){
      box(score,cream,.154*side,.015,.025,.284,.41,.019);
      for(let j=-1;j<=1;j++)box(score,bronze,.154*side,.083*j,.039,.215,.018,.008);
    }
  }
}

export function kiosco(){
  const g=new T.Group();
  // Rotate each course by half a bay so the entrance faces the middle of a step.
  for(const [y,r1,r2,h,c] of [
    [.07,3.735,3.812,.14,stone],[.328,3.563,3.636,.379,clay],
    [.526,3.727,3.573,.126,stone],[.639,3.712,3.728,.108,tile],
    [4.281,4.205,4.142,.113,bronze],[4.396,4.286,4.234,.123,gold],
    [4.491,4.244,4.303,.086,enamel],[4.741,3.013,4.244,.414,teal],
    [5.291,1.621,3.014,.687,enamel],[6.033,.742,1.621,.802,teal],
    [6.495,.804,.734,.133,gold],[6.723,.681,.681,.342,iron],
    [6.941,1.063,1.032,.093,copper],[7.183,.336,1.068,.395,patina],
    [7.454,.123,.348,.156,bronze]
  ])drum(g,c,0,y,0,r1,r2,h,8).rotation.y=halfBay;
  bead(g,gold,0,7.634,0,.182,.173,.182,0,globe);
  bead(g,lemon,0,7.797,0,.083,.192,.083);

  for(let i=0;i<8;i++){
    const side=place(g,new T.Group(),0,0,0,1,i*pi/4);
    bay(side,i===0);
    box(side,bronze,0,6.726,.634, .453,.254,.043);
    box(side,lemon,0,6.726,.671,.386,.204,.033);
    const rib=place(side,new T.Group(),0,0,0,1,halfBay);
    const ridge=[[4.258,4.523],[3.018,4.956],[1.634,5.634],[.749,6.464]];
    for(let j=1;j<ridge.length;j++){
      const [z1,y1]=ridge[j-1],[z2,y2]=ridge[j];
      beam(rib,copper,[0,y1,z1],[0,y2,z2],.055);
    }
    bead(rib,gold,0,4.535,4.239,.098,.174,.098);
    // Scalloped copper fascia below each eave.
    for(let j=-3;j<=3;j++)bead(side,copper,j*.449,4.237,3.843,.227,.181,.054);
  }
  for(let i=0;i<4;i++){
    const z=4.302-i*.296;
    box(g,stone,0,.084+i*.173,z,2.425,.168,.354);
    box(g,tile,0,.153+i*.173,z,2.462,.04,.365);
  }
  instruments(g);
  return g;
}
