// Climbing frames are registered at the hands and soles. Distance selects the
// frame, so stopping holds the pose and descending reverses the cycle.
const cycles={
  skullwing:{tile:256,art:232,height:178,lip:[.64,.267],ledge:{aspect:314/425,height:.98,lip:[.965,.183],hand:[.856,.531],leg:[.15,.594]}},
  nacho:{tile:149,art:125,height:170,lip:[.459,.167],ledge:{aspect:193/425,height:.89,lip:[.958,.092],hand:[.888,.487],leg:[.152,.534]}}
};
const images=new Map();
function texture(monster,part) {
  if(!cycles[monster]||typeof Image!=='function')return null;
  const key=monster+'-'+part;
  let image=images.get(key);
  if(!image||image.complete&&!image.naturalWidth){
    image=new Image();image.decoding='async';image.src=new URL('./motion/'+key+'.webp',import.meta.url).href;
    images.set(key,image);
  }
  return image;
}
export function preloadWall(monster) {
  texture(monster,'mantle');
  return texture(monster,'wall-cycle');
}
function travelPose(a,monster,wall,height,roof) {
  const rig=cycles[monster],scale=height/320;
  const t=Math.max(0,Math.min(1,(99-roof)/99)),lean=t*t*(3-2*t);
  const angle=lean*(monster==='skullwing'?.88:.74);
  const width=rig.art*scale,pivotU=.78,pivotV=.72;
  const crouch=Math.max(0,height-roof)*.38*(1-lean);
  const x=wall+(pivotU-.79)*width+lean*(monster==='skullwing'?6:4);
  const y=-height+pivotV*height+crouch;
  const dx=(rig.lip[0]-pivotU)*width,dy=(rig.lip[1]-pivotV)*height;
  return {scale,angle,x,y,left:-(pivotU*rig.art+12)*scale,top:-(pivotV*320+23)*scale,
    mouth:{x:x+dx*Math.cos(angle)-dy*Math.sin(angle),y:y+dx*Math.sin(angle)+dy*Math.cos(angle)}};
}

// The head is registered across the handover: the first palm-down drawing
// meets the same roof and starts with its face at the previous frame's face.
export function wallPlacement(a,monster) {
  const {building,side}=a.cling,rig=cycles[monster],ledge=rig.ledge;
  const wall=(building.x+side*building.w/2-a.x)*a.face;
  const roof=building.h-a.y,height=Math.min(rig.height,building.h+5);
  const threshold=monster==='skullwing'?height*.245+3:height*.32+8;
  if(roof>=threshold)return travelPose(a,monster,wall,height,roof);
  const entry=travelPose(a,monster,wall,height,threshold),above=-entry.mouth.y-threshold;
  const h=Math.max(height*ledge.height*.88,Math.min(height*ledge.height*1.12,above/(ledge.hand[1]-ledge.lip[1])));
  const w=h*ledge.aspect;
  const p=1-roof/threshold,roll=p*p*(3-2*p);
  // Transfer weight from the first hand at the edge to the inside palm and
  // raised knee. All three supports land on the same horizontal cornice.
  const transfer=Math.min(1,p*2),step=transfer*transfer*(3-2*transfer)*Math.min(.53*w,.52*building.w);
  const x=Math.max(wall+2,entry.mouth.x-(ledge.lip[0]-ledge.hand[0])*w)+step;
  const angle=.29*roll,stretch=1+.06*roll;
  const dx=(ledge.lip[0]-ledge.hand[0])*w,dy=(ledge.lip[1]-ledge.hand[1])*h*stretch;
  return {ledge,w,h,x,y:-roof,roll,angle,stretch,
    mouth:{x:x+dx*Math.cos(angle)-dy*Math.sin(angle),y:-roof+dx*Math.sin(angle)+dy*Math.cos(angle)}};
}
function drawMantle(c,image,p) {
  const {ledge,w,h}=p,iw=image.naturalWidth,ih=image.naturalHeight;
  // The palms stay on the roof while the hips roll over them. Only the
  // trailing leg crosses this cut, just below the supporting hand and boot.
  const cut=Math.round(ih*ledge.leg[1]),split=h*cut/ih;
  c.translate(p.x,p.y);c.rotate(p.angle);c.scale(1,p.stretch);
  c.translate(-ledge.hand[0]*w,-ledge.hand[1]*h);
  c.drawImage(image,0,0,iw,cut,0,0,w,split);
  const pivotX=ledge.leg[0]*w;
  c.translate(pivotX,split);c.rotate(-.82*p.roll);
  c.drawImage(image,0,cut-2,iw,ih-cut+2,-pivotX,-2*h/ih,w,h-split+2*h/ih);
}
export function drawWallPainting(c,a,monster) {
  if(!a.cling||a.haul||a.swipe>0||a.throwPose>0)return false;
  const p=wallPlacement(a,monster);
  const sheet=texture(monster,p.ledge?'mantle':'wall-cycle');
  if(!sheet?.complete||!sheet.naturalWidth)return false;
  c.save();
  if(p.ledge)drawMantle(c,sheet,p);
  else {
    const tile=cycles[monster].tile,turns=a.climbStride/(2*Math.PI)*76/34;
    const frame=(Math.round(turns*16)%16+16)%16;
    c.translate(p.x,p.y);c.rotate(p.angle);
    c.drawImage(sheet,(frame%4)*tile,Math.floor(frame/4)*366,tile,366,p.left,p.top,tile*p.scale,366*p.scale);
  }
  c.restore();return true;
}
