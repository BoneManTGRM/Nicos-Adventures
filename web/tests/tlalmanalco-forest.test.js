import {it,expect} from 'vitest';
import {Group,Mesh,PerspectiveCamera,ConeGeometry,MeshBasicMaterial} from 'three';
import {pineBatches} from '../games/tlalmanalco/trees.js';
import {forest} from '../games/tlalmanalco/highlands.js';

it('renders the actual pine forest on foot and from the balloon in at most six batches',()=>{
  const group=new Group();
  const models=Array.from({length:6},()=>new Mesh(new ConeGeometry(1,6,6),new MeshBasicMaterial()));
  const show=pineBatches(group,models);
  const lens=new PerspectiveCamera(65,390/844,.08,175);
  const visible=()=>group.children.reduce((sum,m)=>sum+m.count,0);
  lens.position.set(0,6,-57);lens.lookAt(0,6,-80);
  show({x:0,z:-62},lens,false);
  expect(group.children.length).toBe(6);
  expect(visible()).toBeGreaterThan(5);
  expect(visible()).toBeLessThan(forest.length);
  lens.position.set(0,18,32);lens.lookAt(0,10,-100);
  show({x:0,z:21},lens,true);
  expect(visible()).toBeGreaterThan(20);
  lens.lookAt(0,18,150);
  show({x:0,z:21},lens,true);
  expect(visible()).toBe(0);
});
