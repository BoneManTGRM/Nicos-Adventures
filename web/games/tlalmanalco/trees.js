import * as T from 'three';
import {altitude,forest} from './highlands.js';

// Separate snow-covered and valley silhouettes. Batch visible trees of the
// same shape into a single draw without letting the trunks hide the hero.
export function pineBatches(group,models){
  const types=models.map(({geometry,material})=>{
    const mesh=new T.InstancedMesh(geometry,material,forest.length);
    mesh.frustumCulled=false;
    mesh.receiveShadow=true;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    group.add(mesh);
    return mesh;
  });
  const transform=new T.Object3D();
  const trees=forest.map(({x,z,scale},i)=>{
    const mesh=types[i%3+(z< -116?3:0)];
    transform.position.set(x,altitude(z)-.1,z);
    transform.scale.setScalar(scale);transform.rotation.y=i;transform.updateMatrix();
    const matrix=transform.matrix.clone();
    if(!mesh.geometry.boundingSphere)mesh.geometry.computeBoundingSphere();
    const bounds=mesh.geometry.boundingSphere.clone().applyMatrix4(matrix);
    return {x,z,scale,matrix,bounds,mesh};
  });
  const clip=new T.Frustum(),view=new T.Matrix4();
  return function show(p,camera,airborne){
    for(const mesh of types)mesh.count=0;
    camera.updateMatrixWorld();
    clip.setFromProjectionMatrix(view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    const dx=camera.position.x-p.x,dz=camera.position.z-p.z,len=Math.max(.001,dx*dx+dz*dz);
    for(const tree of trees){
      const x=tree.x-p.x,z=tree.z-p.z;
      if(x*x+z*z>(airborne?135:58)**2||!clip.intersectsSphere(tree.bounds))continue;
      if(!airborne){
        const u=Math.min(1,Math.max(0,(x*dx+z*dz)/len));
        if((x-dx*u)**2+(z-dz*u)**2<=(.46+tree.scale*u*1.37)**2)continue;
      }
      tree.mesh.setMatrixAt(tree.mesh.count++,tree.matrix);
    }
    for(const mesh of types){
      mesh.visible=mesh.count>0;
      if(mesh.visible)mesh.instanceMatrix.needsUpdate=true;
    }
  };
}
