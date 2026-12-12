import * as T from 'three';

const boxGeo=new T.BoxGeometry(), pebbleGeo=new T.DodecahedronGeometry();
const palette = new Map();
export function paint(color){
  if(!palette.has(color)) palette.set(color,new T.MeshLambertMaterial({color}));
  return palette.get(color);
}
export function place(parent,obj,x,y,z,scale=1,angle=0) {
  parent.add(obj);
  obj.position.set(x,y,z); obj.scale.setScalar(scale); obj.rotation.y=angle;
  return obj;
}
function part(parent,geo,color,x,y,z,w,h,d){
  const mesh=new T.Mesh(geo,paint(color));
  mesh.position.set(x,y,z); mesh.scale.set(w,h,d); parent.add(mesh);
  return mesh;
}
export const box=(p,col,x,y,z,w,h,d)=>part(p,boxGeo,col,x,y,z,w,h,d);
export const stone=(p,col,x,y,z,w,h,d)=>part(p,pebbleGeo,col,x,y,z,w,h,d);
export const drum=(p,col,x,y,z,r1,r2,height,n=12)=>part(p,new T.CylinderGeometry(r1,r2,height,n),col,x,y,z,1,1,1);
export function beam(p,color,a,b,r) {
  const v=new T.Vector3(...b).sub(new T.Vector3(...a)), mid=v.clone().multiplyScalar(.5).add(new T.Vector3(...a));
  const mesh=drum(p,color,...mid.toArray(),r,r,v.length(),6);
  mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());
  return mesh;
}

// Combine opaque props per patch of ground. Preserve the source indices so
// detail can be culled in groups without a draw call per petal or roof tile.
export function bake(group,scene,compact=false) {
  group.updateMatrixWorld(true);
  const patches=new Map();
  group.traverse(o=>{
    if(!o.isMesh)return;
    const m=o.matrixWorld.elements;
    const key=compact?0:Math.floor(m[12]/10)+','+Math.floor(m[14]/10);
    if(!patches.has(key)) patches.set(key,[]);
    patches.get(key).push(o);
  });
  const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true});
  const v=new T.Vector3();
  for (const list of patches.values()){
    let count=0,indices=0;
    for(const {geometry:g} of list) {
      count+=g.attributes.position.count;
      indices+=g.index?.count ?? g.attributes.position.count;
    }
    const p=new Float32Array(count*3),col=new Float32Array(count*3);
    const ids=count<65536?new Uint16Array(indices):new Uint32Array(indices);
    let base=0,i=0;
    for(const o of list) {
      const {index,attributes:{position}}=o.geometry;
      const color=o.material.color;
      for(let k=0;k<position.count;k++){
        v.fromBufferAttribute(position,k).applyMatrix4(o.matrixWorld).toArray(p,3*(base+k));
        color.toArray(col,3*(base+k));
      }
      const n=index?.count??position.count;
      for(let k=0;k<n;k++) ids[i++]=base+(index?index.getX(k):k);
      base+=position.count;
    }
    const geom=new T.BufferGeometry();
    geom.setAttribute('position',new T.BufferAttribute(p,3));
    geom.setAttribute('color',new T.BufferAttribute(col,3));
    geom.setIndex(new T.BufferAttribute(ids,1)); geom.computeVertexNormals();
    const mesh=new T.Mesh(geom,mat); mesh.castShadow=mesh.receiveShadow=true;
    scene.add(mesh);
  }
  group.clear();
}
export function canvasMap(width,height,draw) {
  const c=document.createElement('canvas'); c.width=width; c.height=height;
  // Large painted atlases are read once into WebGL after thousands of small paths.
  draw(c.getContext('2d',{willReadFrequently:width>=2048}),width,height);
  const map=new T.CanvasTexture(c);
  map.colorSpace=T.SRGBColorSpace;
  return map;
}
