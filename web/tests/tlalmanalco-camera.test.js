import {expect,it} from 'vitest';
import {PerspectiveCamera,Vector3} from 'three';
import {balloonCenter,chaseFrame} from '../games/tlalmanalco/balloon.js';
import {current,newFlight} from '../games/tlalmanalco/flight.js';

function project(f,aspect,previous=0,reduce=false){
  const {orbit,yaw,lift}=chaseFrame(f,aspect,previous,1/60,reduce);
  const camera=new PerspectiveCamera(aspect<.88?65:64,aspect,.08,175);
  camera.position.set(f.x+11.6*Math.sin(orbit),f.y+7.94-lift,f.z+11.6*Math.cos(orbit));
  camera.rotation.set(-.207,orbit+yaw,0,'YXZ');
  camera.updateMatrixWorld();
  return (p=f,x=0,y=balloonCenter,z=0)=>new Vector3(p.x+x,p.y+y,p.z+z).project(camera);
}

const screens=[320/740,390/844,320/568,667/375];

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
    for(const x of [-10,10])for(const height of [-3,5]){
      f.x=x;f.y=current(f.z)+height;
      const screen=project(f,aspect);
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
