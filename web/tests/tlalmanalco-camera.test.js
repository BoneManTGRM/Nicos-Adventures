import {expect,it} from 'vitest';
import {PerspectiveCamera,Vector3} from 'three';
import {balloonCenter,chaseFrame} from '../games/tlalmanalco/balloon.js';
import {current,newFlight,placeFlight} from '../games/tlalmanalco/flight.js';

function project(f,aspect,previous=0,reduce=false,side=0){
  const {orbit,yaw,d,pitch,height,fov}=chaseFrame(f,aspect,previous,1/60,reduce,side);
  const theta=orbit*(1-side)+side*(aspect<.88?.344:.48);
  const camera=new PerspectiveCamera(fov,aspect,.08,175);
  camera.position.set(f.x+d*Math.sin(theta),f.y+height,f.z+d*Math.cos(theta));
  camera.rotation.set(-pitch,theta+yaw,0,'YXZ');
  camera.updateMatrixWorld();
  return (p=f,x=0,y=balloonCenter,z=0)=>new Vector3(p.x+x,p.y+y,p.z+z).project(camera);
}

const screens=[320/740,390/844,320/568,667/375];

it('maps the round pad linearly even at the launch floor and after climbing',()=>{
  for(const aspect of screens)for(const route of ['tour','ace'])for(const side of [0,.5,1]){
    const f=newFlight(route);
    const at=(x,y)=>{
      placeFlight(f,x,y);
      return project(f,aspect,-.15,false,side)();
    };
    const center=at(0,0),right=at(1,0).x-center.x,up=at(0,1).y-center.y;
    expect(right).toBeGreaterThan(.06);
    expect(up).toBeGreaterThan(.12);
    for(const z of [52,36,5,-116])for(const [x,y] of [[1,0],[-1,0],[0,1],[0,-1],[.6,-.8],[-.3,.2]]){
      f.z=z;
      const p=at(x,y);
      expect(p.x).toBeCloseTo(center.x+x*right,8);
      expect(p.y).toBeCloseTo(center.y+y*up,8);
    }
  }
});

it('gives equal manual steps equal screen travel at the center and edges on both axes',()=>{
  for(const aspect of screens)for(const route of ['tour','ace'])for(const side of [0,.5,1]){
    const f=newFlight(route);
    const at=(x,y)=>{
      f.x=x;f.y=current(f.z)+y;
      return project(f,aspect,.18,false,side)();
    };
    const start=at(-10,-3),end=at(10,5);
    expect(end.x).toBeGreaterThan(start.x+.12);
    expect(end.y).toBeGreaterThan(start.y+.24);
    for(const x of [-10,-8,-1,0,1,8,10])for(const y of [-3,-2,0,1,4,5]){
      const p=at(x,y);
      expect(p.x).toBeCloseTo(start.x+(end.x-start.x)*(x+10)/20,8);
      expect(p.y).toBeCloseTo(start.y+(end.y-start.y)*(y+3)/8,8);
    }
  }
});

it('shows the first frame of a reversal even while the camera is turning',()=>{
  for(const aspect of screens)for(const reduce of [false,true]){
    const f=newFlight('ace');
    f.x=2;
    const before=project(f,aspect,-.19,reduce)();
    f.x+=1;
    const right=project(f,aspect,-.12,reduce)();
    expect(right.x).toBeGreaterThan(before.x);
    f.x-=.2;
    const reverse=project(f,aspect,-.08,reduce)();
    expect(reverse.x).toBeLessThan(right.x);
    f.y+=1;
    expect(project(f,aspect,.2,reduce)().y).toBeGreaterThan(reverse.y);
  }
});

it('frames the full canopy and the next switchback after a centered pass',()=>{
  for(const aspect of screens)for(const route of ['tour','ace']){
    const f=newFlight(route);
    for(let i=1;i<f.gates.length;i++){
      const {x,y,z}=f.gates[i-1];
      Object.assign(f,{x,y,z,index:i});
      expect(Math.abs(project(f,aspect)(f.gates[i]).x)).toBeLessThan(1);
    }
    for(const side of [0,.5,1])for(const x of [-10,10])for(const height of [-3,5]){
      f.x=x;f.y=current(f.z)+height;
      const screen=project(f,aspect,.2,false,side);
      // The widest seam includes the lateral shift at maximum bank.
      for(let j=0;j<32;j++){
        const a=j*Math.PI/16;
        const edge=screen(f,1.39*Math.sin(a)+Math.sign(x)*.44,3.38,1.39*Math.cos(a));
        expect(Math.abs(edge.x)).toBeLessThan(1);
      }
      expect(screen(f,0,0,.4).y).toBeGreaterThan(-1);
    }
  }
});
