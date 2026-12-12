import * as T from 'three';

// The court shoe is built in centimetres from the ankle out to the toe.
// Each band ends at [height, radius, heel, toe]. The tongue and overlays
// below use the very same surface as the leather so they follow its curve.
function shoeShape(accent){
  const ink=0x141e30,mesh=0x2b374a,ice=0xc6d2de,white=0xf8f8f3;
  const pos=[],colors=[],tri=[];
  function patch(n,m,color,point){
    const start=pos.length/3,c=new T.Color(color);
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      pos.push(...point(i/n,j/m));colors.push(c.r,c.g,c.b);
      if(i&&j){
        const k=start+j*(n+1)+i,l=k-n-1;
        tri.push(l-1,l,k,l-1,k,k-1);
      }
    }
  }
  const lerp=T.MathUtils.lerp;
  const power=v=>Math.sign(v)*Math.abs(v)**.67;
  function shape([y,r,heel,toe],a){
    if(!r)return [0,y,heel];
    const f=power(Math.cos(a));
    const rise=Math.max(0,f-.56)**2*4;
    // Dip the back of the collar for the Achilles as the ankle extends.
    const dip=Math.max(0,y-7)*Math.max(0,-f)*.42;
    return [r*power(Math.sin(a))*(1+f*.087),y+rise-dip,lerp(heel,toe,.5+f*.5)];
  }
  const rows=[
    [0,0,7,7], [0,5.4,-6.8,23.2,ink],[.65,6,-7.4,23.9,ink],
    [.96,6.1,-7.5,24,accent],[2.65,6.05,-7.4,23.95,white],
    [3.25,5.78,-7.12,23.6,ice],[4.1,5.8,-7.1,23.1,ink],
    [5.2,5.85,-7,21.5,0xe4eaeb],[6.25,5.75,-7,16.6,white],
    [8.9,5.67,-6.94,11.9,white],[11.8,5.65,-6.92,8.25,white],
    [13.65,5.72,-6.94,6.85,mesh],[14.05,5.75,-7,6.67,accent],
    [15.65,5.7,-6.88,6.42,ink],[16,5.15,-6.34,5.9,mesh],[15,0,0,0,ink]
  ];
  for(let j=1;j<rows.length;){
    const first=j-1,color=rows[j][4];
    while(j<rows.length&&rows[j][4]===color)j++;
    const count=j-first-1;
    patch(32,count,color,(u,v)=>shape(rows[first+Math.round(v*count)],u*2*Math.PI));
  }
  function band(t){
    const i=Math.floor(t);
    return rows[i].map((v,k)=>lerp(v,rows[i+1][k],t-i));
  }
  // The two rising stripes wrap the sides. A contrasting tongue under
  // the laces, plus a small lace keeper, give the front a distinct read.
  for(const side of [-1,1]){
    for(const offset of [0,2.5]){
      patch(2,8,offset?ink:accent,(u,v)=>{
        const b=band(6.2+4.62*v);
        const z=7.8-10.6*v+offset-u*2.22;
        const f=2*(z-b[2])/(b[3]-b[2])-1;
        const a=Math.acos(Math.sign(f)*Math.abs(f)**(1/.67));
        const [x,y]=shape(b,a);
        return [side*(x+.15),y,z];
      });
    }
  }
  const tongue=(u,t,rise)=>{
    const [x,y,z]=shape(band(t),u*.41);
    return [x,y+rise,z+rise];
  };
  patch(10,12,ink,(u,v)=>tongue(2*u-1,7.68+5.9*v,.13));
  patch(6,1,accent,(u,v)=>tongue(u-.5,12.05+1.1*v,.25));
  patch(6,4,ink,(u,v)=>{
    const [x,y,z]=shape(band(4+10*v),Math.PI+(u-.5)*.29);
    return [x,y,z-.13];
  });
  patch(4,2,accent,(u,v)=>{
    const [x,y,z]=shape(band(10+3*v),Math.PI+(u-.5)*.17);
    return [x,y,z-.24];
  });
  for(let i=0;i<5;i++)for(const dir of [-1,1]){
    patch(10,1,white,(u,v)=>tongue((u-.5)*1.86,8.18+i*.71+(u-.5)*dir*.61+v*.14,.32+dir*.07));
  }
  // Short herringbone tread, visible as the heel lifts on each stride.
  for(let i=0;i<10;i++){
    patch(2,1,i===3||i===7?accent:mesh,(u,v)=>{
      const x=(u-.5)*7.5;
      return [x,-.04,-4.5+i*2.15+Math.abs(x)*.32+v*.85];
    });
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.setIndex(tri);g.computeVertexNormals();
  return g;
}

export function sneakers(root,accent){
  const body=root.getObjectByName('char1');
  // Exclude covered triangles on this instance only. Bare toes bend on
  // their own joints and would otherwise flex through the rigid toe box.
  const skin=body.geometry.clone(),p=skin.attributes.position,index=skin.index.array,keep=[];
  for(let i=0;i<index.length;i+=3){
    const a=index[i],b=index[i+1],c=index[i+2];
    if(Math.max(p.getY(a),p.getY(b),p.getY(c))>=.11)keep.push(a,b,c);
  }
  skin.setIndex(keep);body.geometry=skin;
  const geometry=shoeShape(accent);
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.68,side:T.DoubleSide});
  for(const side of [1,-1]){
    const foot=root.getObjectByName(side>0?'LeftFoot':'RightFoot');
    const bind=body.skeleton.boneInverses[body.skeleton.bones.indexOf(foot)];
    const ankle=new T.Vector3().setFromMatrixPosition(bind.clone().invert());
    const shoe=new T.Mesh(geometry,material);
    shoe.name=foot.name+'CourtShoe';
    // A shared last, fitted to each ankle in the original bind pose.
    const rest=new T.Matrix4().makeRotationY(side*.246);
    rest.scale(new T.Vector3(.01,.01,.01));
    rest.setPosition(ankle.x+side*.003,-.0006,ankle.z-(side>0?.029:.041));
    shoe.applyMatrix4(rest.premultiply(bind));
    shoe.castShadow=shoe.receiveShadow=true;
    foot.add(shoe);
  }
}
