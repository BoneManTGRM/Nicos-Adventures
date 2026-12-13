import {stormArt,stormReady,stormWings,stormHead,thunderFist} from './stormwing.mjs';
import {drawBracer,drawBelt,drawMantle,drawChampion} from './nacho-regalia.mjs';
import {climbBody,climbSocket,gingerbreadMouth} from './climb-body.mjs';
import {parts} from './motion/joints.mjs';
import {BITE,RELEASE} from './pedestrians.mjs';
import {drawHeld} from './held-art.mjs';
import {carryAnchor,nachoCarBite} from './nacho-moves.mjs';

const tau=2*Math.PI;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const blend=(a,b,k)=>a+(b-a)*k;
const point=(x,y)=>({x,y});
const weight=n=>{const t=clamp(n,0,1);return t*t*(3-2*t);};

const textures=new Map();
let wallGrips;
function preloadGrips(){
  if(!wallGrips||wallGrips.complete&&!wallGrips.naturalWidth){
    wallGrips=new Image();wallGrips.decoding='async';
    wallGrips.src=new URL('./motion/wall-grips.webp',import.meta.url).href;
  }
  return wallGrips;
}
export function preloadJoints(monster){
  if(typeof Image!=='function')return null;
  if(monster==='skullwing'){preloadGrips();stormArt();}
  let image=textures.get(monster);
  if(!image||image.complete&&!image.naturalWidth){
    image=new Image();image.decoding='async';image.src=new URL('./motion/'+monster+'-joints.webp',import.meta.url).href;
    textures.set(monster,image);
  }
  return image;
}

// Coordinates run from heel strike through toe-off to the next heel strike.
// During contact, the foot moves backwards exactly as far as the body advances.
export function stepPath(phase,length,height){
  const u=phase-Math.floor(phase);
  if(u<.5)return point(length*(.25-u),0);
  const t=(u-.5)*2;
  return point(length*(-.25+.5*t*(-1+t*(6-4*t))),-height*Math.sin(t*Math.PI)**1.5);
}
export function bend(start,target,upper,lower,side){
  const x=target.x-start.x,y=target.y-start.y;
  const distance=Math.max(.01,Math.hypot(x,y)),ux=x/distance,uy=y/distance;
  const d=clamp(distance,Math.abs(upper-lower)+.01,upper+lower-.01);
  const along=(upper*upper-lower*lower+d*d)/(2*d);
  const out=side*Math.sqrt(Math.max(0,upper*upper-along*along));
  return {start,mid:point(start.x+ux*along-uy*out,start.y+uy*along+ux*out),end:point(start.x+ux*d,start.y+uy*d)};
}
const build={
  cinderjaw:{stride:96,footLift:19,leg:[31,33],arm:[27,35],hip:[0,-60],shoulder:[-24,-97]},
  nacho:{stride:96,footLift:21,leg:[28,33],arm:[26,32],core:[-29,-132,64,82],hip:[0,-63],shoulder:[-19,-102],footScale:.232},
  skullwing:{stride:110,footLift:15,leg:[30,37],arm:[47,53],core:[-109,-148,221,117],hip:[-38,-55],shoulder:[4,-91],footScale:.22}
};
// A planted limb moves down in actor space as the body rises. On the return
// stroke it arcs away from the facade, then reaches up for the next hold.
function wallStep(turns) {
  const u=turns-Math.floor(turns);
  if(u<.5)return {y:-19+76*u, lift:0};
  const rise=(u-.5)*2;
  return {y:19-38*weight(rise),lift:Math.sin(Math.PI*rise)};
}
// The elbow-to-knuckle length of the street arm includes its fist. Solve the
// shorter elbow-to-wrist bone for open fingers, keeping the same painted arm.
const wristFraction=.68;
const openHand={rect:[2,3,64,64],wrist:[9,44],pad:[55,29],scale:.46};
const flatHand={rect:[69,15,88,40],wrist:[11,13],pad:[68,32],scale:.42};
function gripArm(shoulder,contact,[upper,fore],ledge,near){
  const tile=ledge?flatHand:openHand;
  const wrist=point(contact.x-(tile.pad[0]-tile.wrist[0])*tile.scale,
    contact.y-(tile.pad[1]-tile.wrist[1])*tile.scale);
  const chain=bend(shoulder,wrist,upper,fore*wristFraction,near&&ledge?-1:1);
  const base=chain.end;
  chain.end=point(chain.mid.x+(base.x-chain.mid.x)/wristFraction,chain.mid.y+(base.y-chain.mid.y)/wristFraction);
  chain.grip={tile,base};
  return chain;
}
function climbPose(a,monster) {
  const cookie=monster==='gingerbread',rig=build[cookie?'nacho':monster],ape=monster==='skullwing';
  const {building,side}=a.cling,wall=(building.x+side*building.w/2-a.x)*a.face;
  const heightLeft=Math.max(0,building.h-a.y),phase=a.climbStride/tau;
  const body=climbBody(a,monster),mantle=body.mantle;
  const root={x:0,y:-66,angle:0};
  const mouth=cookie?gingerbreadMouth(body,root,Math.sin(Math.PI*(a.roar||0))):null;
  const haul=a.haul, grip=haul?carryAnchor(a,null,mouth):null;
  const eating=haul?.phase==='eat';
  const jaw=eating?weight(haul.age/(BITE*.50))*(1-weight((haul.age-BITE)/((RELEASE-BITE)*.57))):0;
  // Both hands can use the roof lip of a short building. As the waist clears
  // the cornice, lean over it and push from the feet to reach the rooftop.
  const roofY=-heightLeft;
  const limbs=[0,1].map(index=>{
    const near=index===1,offset=near?0:.5;
    const handStep=wallStep(phase+offset),footStep=wallStep(phase+offset+.5);
    const shoulder=climbSocket(body,rig.shoulder[0]+(near?0:ape?22:39),rig.shoulder[1]+(near?0:2));
    const farHip=cookie?blend(11,23,body.stand):(ape?7:23);
    const hip=climbSocket(body,rig.hip[0]+(near?(ape?-6:-11):farHip),rig.hip[1]);
    const hand=point(0,0),foot=point(0,0);
    if(ape){
      // Hook one hand overhead, and brace the foreground palm below the jaw.
      const height=near?-73+handStep.y*.70:-163+handStep.y*.72;
      hand.x=wall+(near?5:34)-8*handStep.lift+mantle*(near?19:17);
      hand.y=Math.max(roofY,height);
      // The trailing foot stays below the hip; the other knee rises ahead of
      // it. The long painted toes extend from the ankle onto the masonry.
      foot.x=wall-(near?23:13)-8*footStep.lift;
      foot.y=Math.min(a.y-4,near?4+.73*footStep.y:-48+.72*footStep.y);
    }else{
      if(cookie){
        // Give the wide cookie face its own space between staggered mittens.
        hand.x=wall+(near?3:18)-6*handStep.lift+mantle*(near?2:5);
        hand.y=Math.max(roofY+(near?24:1),near?-90+.70*handStep.y:-160+.64*handStep.y);
      }else{
        hand.x=wall+(near?3:16)-5*handStep.lift+mantle*(near?5:12);
        hand.y=Math.max(roofY+(near?6:0),near?-88+.62*handStep.y:-148+.62*handStep.y);
      }
      if(cookie){
        foot.x=wall+(near?-14:-1)-7*footStep.lift;
        foot.y=Math.min(a.y-9,(near?-13:-19)+footStep.y);
      }else{
        foot.x=wall-(near?15:-8)-13*footStep.lift+mantle*(near?0:8);
        foot.y=Math.min(a.y-3,Math.max(roofY+(near?46:3),-28+footStep.y+(near?11:-9)));
      }
    }
    // Plant the leading boot on the cornice first. As the hips pass over
    // that foot, transfer weight and bring the trailing foot onto the roof.
    // In the final inches these are exactly the next standing foot targets.
    const plant=cookie?weight(((near?25:48)-heightLeft)/(near?25:28)):weight(((near?34:71)-heightLeft)/(near?34:40));
    const roofX=wall+9;
    foot.x=blend(foot.x,roofX+rig.hip[0]+(cookie?(near?-20:22):(near?-11:15)),plant);
    foot.y=blend(foot.y,roofY-(ape?8:9),plant);
    if(ape&&!near)foot.x+=22*plant*(1-body.stand);
    if(ape&&near){
      // As the other knee reaches the lip, drop the trailing foot below it;
      // swing it onto the rooftop only in the last few inches.
      const trail=weight((73-heightLeft)/31)*(1-weight((29-heightLeft)/26));
      foot.y+=trail*22;
    }
    if(cookie){
      // If a high hold would fold the calf back over the thigh, slide the
      // contact down the facade until it is reachable at a natural knee bend.
      const dx=foot.x-hip.x;
      const minDrop=Math.sqrt(Math.max(0,46*46-dx*dx));
      const maxDrop=Math.sqrt(Math.max(0,60*60-dx*dx));
      foot.y=hip.y+clamp(foot.y-hip.y,Math.max(17,minDrop),Math.max(17,maxDrop));
    }
    const release=body.stand;
    hand.x=blend(hand.x,ape?roofX+(near?20:53):shoulder.x+(cookie?(near?8:30):21),release);
    hand.y=blend(hand.y,ape?roofY-12:shoulder.y+(cookie?(near?23:10):33),release);
    const striking=a.swipe>0&&near===Boolean(a.hand);
    if(near&&grip) {
      const reach=(haul.phase==='lift'||haul.phase==='tear')?weight(haul.age/.095):eating?1-weight((haul.age-BITE)/(RELEASE-BITE)):1;
      hand.x=blend(hand.x,(grip.x-a.x)*a.face,reach);hand.y=blend(hand.y,a.y-grip.y,reach);
    } else if(striking) {
      const progress=1-a.swipe,wind=Math.sin(Math.PI*Math.min(1,progress/.25));
      const strike=weight((progress-.16)/.21)*(1-weight((progress-.63)/.37));
      // While the pane breaks, land the fist inside the occupied opening.
      let impactX=wall+10,impactY=Math.max(roofY+1,-54),closest=26;
      for(const room of building.rooms||[]){
        const gap=Math.abs(room.y-a.y-54);
        if(room.side===side&&room.open&&room.resident&&gap<closest){
          impactX=(building.x+room.x-a.x)*a.face;impactY=a.y-room.y;closest=gap;
        }
      }
      hand.x=blend(hand.x-wind*26,impactX,strike);hand.y=blend(hand.y-wind*7,impactY,strike);
    }
    const wallHand=ape&&!striking&&!(near&&grip)&&body.stand<.82;
    const arm=wallHand?gripArm(shoulder,hand,rig.arm,hand.y<roofY+3,near):bend(shoulder,hand,...rig.arm,1);
    return {arm,leg:bend(hip,foot,...rig.leg,-1),
      roll:(cookie?-.13-.10*footStep.lift:ape?(near?-.21:-.78)+.14*footStep.lift:-.43+.32*footStep.lift)*(1-plant)};
  });
  return {body,limbs,root,heldAnchor:grip,wing:{angle:(-.07+.025*Math.sin(a.climbStride))*(1-body.stand),fold:0},wall:body.stand<.95,monster,jaw};
}
export function jointPose(a,monster,time,reduced=false){
  if(a.cling)return climbPose(a,monster);
  const rig=build[monster==='gingerbread'?'nacho':monster],ape=monster==='skullwing',phase=a.stride/tau;
  const stride=weight(a.walk/.80),cycle=Math.sin(a.stride);
  const yaw=a.yaw??a.face,side=Math.abs(yaw),facing=Math.sign(yaw)||a.face;
  const breath=reduced?0:.7*Math.sin(time*2.6);
  const cookie=monster==='gingerbread',cinder=monster==='cinderjaw';
  const meteor=(cookie||cinder)&&a.diveStyle==='meteor'?(a.slamDrive||0):0;
  const carBite=nachoCarBite(a.haul);
  const lifting=a.haul?.phase==='lift';
  const liftAnchor=lifting?carryAnchor(a,carBite):null;
  const handHeight=liftAnchor?liftAnchor.y-a.y:0;
  const h=a.haul,flight=a.flight||0,slam=meteor?0:(a.slamDrive||0);
  const scoop=h?.phase==='lift'?weight(1-handHeight/(ape?88:110))*weight(h.age/.105):0;
  const rip=h?.phase==='tear'?weight(h.age/.12)*(1-weight((h.age-.18)/.30)):0;
  const recoil=a.grounded?(a.land||0)*(1-slam):0;
  const eating=h?.phase==='eat';
  const jaw=eating ? weight(h.age/(BITE*.50))*(1-weight((h.age-BITE)/((RELEASE-BITE)*.57))) : 0;
  const chew=eating?Math.sin(Math.PI*clamp((h.age-.29)/.22,0,1)):0;
  const roar=Math.sin(Math.PI*(a.roar||0));
  const windup=h?.phase==='throw'?Math.sin(Math.PI*Math.min(1,h.age/.16)):0;
  const crouch=(ape?15:41)*scoop+(ape?5:13)*rip;
  const bob=crouch+breath+meteor*6+stride*(1.2+1.8*Math.cos(2*a.stride))+(ape?6:13)*recoil-3*roar;
  const twist=cycle*stride*(ape?3.3:3.9),punch=a.swipe>0&&!h&&a.throwPose<=0;
  const hit=punch?1-a.swipe:0;
  const wind=punch?Math.sin(Math.PI*clamp(hit/.23,0,1)):0;
  const drive=punch?weight((hit-.15)/.28)*(1-weight((hit-.48)/.52)):0;
  const turn=1-side;
  const torsoX=(drive*12-wind*3+crouch*.31+13*rip-5*windup-3*turn)*side;
  const tilt=(drive*.10-wind*.042)*side+twist*.004+.53*scoop+.35*rip+.06*chew-.12*windup-.11*roar;
  const reachIn=h&&(h.phase==='lift'||h.phase==='tear')?weight(h.age/(h.phase==='tear'?.12:.105)):1;
  const grip=eating?1-weight((h.age-.43)/.27):reachIn;
  const pitch=(ape ? .73 : 1.54)*slam*(ape&&h ? .25 : 1);
  const body={x:torsoX,y:bob,tilt};
  const wingBeat=flight*Math.sin(time*8.4-.5)*.32*(1-slam)+stride*Math.sin(a.stride*2)*.061;
  const wing={angle:wingBeat+(a.flap||0)*flight*.11,fold:slam*.38};
  const root={angle:pitch,x:(ape?3:9)*slam,y:-66+(ape?4:42)*slam};
  const mouth=cookie&&eating?gingerbreadMouth(body,root,roar):null;
  const anchor=liftAnchor||(h?carryAnchor(a,carBite,mouth):null);
  // Rotate the actual limb sockets with the same pelvis pivot as the painting.
  function socket(x,y){
    const height=y+66;
    return point(torsoX+x*Math.cos(tilt)-height*Math.sin(tilt),bob-66+x*Math.sin(tilt)+height*Math.cos(tilt));
  }
  const release=a.throwPose>0?1-a.throwPose:null;
  const limbs=[0,1].map(index=>{
    const near=index===1,opposite=near?1:-1;
    const foot=stepPath(phase+(near?0:.5),rig.stride,rig.footLift);
    const hip=socket(rig.hip[0]+(near?(ape?-6:-11):(ape?7:23)),rig.hip[1]);
    const stance=cinder?(near?-24:24):cookie?(near?-20:22):(near?-11:15);
    const ankle=point(rig.hip[0]+stance+foot.x*stride,-(ape?8:9)+foot.y*stride);
    const tuck=flight*(1-.82*slam);
    ankle.x+=tuck*(near?13:-13)-slam*(near?4:11);
    ankle.y-=tuck*(near?26:19)+slam*(near?4:9);
    if(ape){
      // Stream the rear legs back in a glide. Keep the two feet separated
      // throughout the launch instead of sliding both ankles into the pelvis.
      ankle.x-=tuck*(near?35:20);
      ankle.y+=tuck*(near?11:16);
    }
    if(monster==='nacho'){
      // Lead with one knee and leave the trailing boot extended at takeoff.
      ankle.x+=tuck*(near?10:-14);
      ankle.y+=tuck*(near?4:13);
    }
    const leg=bend(hip,ankle,...rig.leg,-1);
    const shoulder=socket(rig.shoulder[0]+(near?0:(ape?22:39))+twist*opposite,rig.shoulder[1]+(near?0:2));
    let hand;
    if(ape){
      const paw=stepPath(phase+(near?.5:0),rig.stride,20);
      hand=point((near?20:53)+paw.x*stride,-12+paw.y*stride);
    }else{
      hand=point(shoulder.x+21-opposite*Math.cos(a.stride)*25*stride,shoulder.y+33+opposite*Math.sin(a.stride+.48)*9*stride);
    }
    if(flight>.001){
      const spread=near?1:-1;
      const reach=ape?(near?31:78):33+spread*8;
      const height=ape?(near?52:27):-23+spread*8;
      hand.x=blend(hand.x,shoulder.x+reach,flight);
      hand.y=blend(hand.y,shoulder.y+height,flight);
    }
    if(slam>.001){
      const reach=ape?point(shoulder.x+(near?45:66),shoulder.y+(near?77:59)):
        point(shoulder.x+(near?12:25),shoulder.y-(near?54:46));
      hand.x=blend(hand.x,reach.x,slam);hand.y=blend(hand.y,reach.y,slam);
    }
    if(monster==='nacho'){
      const guard=(1-stride)*(1-flight)*(1-slam);
      hand.x+=guard*(near?6:10);
      hand.y-=guard*(near?20:26);
      hand.x-=flight*(1-slam)*(near?26:4);
      hand.y+=flight*(1-slam)*(near?22:4);
      hand.x+=roar*(near?-53:2);
    }
    if(cinder){
      // Carry both gauntlets forward in flight, then drive them into the street.
      const guard=(1-stride)*(1-flight);
      hand.x+=guard*(near?1:9);
      hand.y+=guard*(near?4:1);
      hand.x+=flight*(near?-24:7);
      hand.y+=flight*(near?33:19);
      hand.x=blend(hand.x,shoulder.x+(near?24:36),meteor);
      hand.y=blend(hand.y,shoulder.y+54,meteor);
    }
    if(cookie){
      // Keep the lead fist out from the bow and buttons in his boxing stance.
      const guard=(1-stride)*(1-flight)*(1-slam);
      hand.x+=(near?-13:9)*guard;
      hand.y-=(near?10:23)*guard;
      if(!h&&!slam&&flight){
        const spread=near?-1:1,glide=a.glide||0;
        hand.x+=spread*30*glide;
        hand.y+=15*glide+(near?14:0)*flight;
      }
      if(near&&meteor&&!h){
        hand.x=blend(hand.x,shoulder.x+27,meteor);
        hand.y=blend(hand.y,shoulder.y+49,meteor);
      }
      hand.x+=roar*(near?-59:8);
      hand.y-=roar*(near?4:10);
    }
    hand.y-=roar*(monster==='nacho'?(near?60:46):(near?27:18));
    let elbowSide=1;
    if(anchor&&(near||h.kind!=='person')){
      const spread=(h.kind==='car'||h.kind==='plane')?(ape?8:13):h.kind==='wall'?5:0;
      let gripX=-opposite*spread,gripY=spread?2:0,contact=grip;
      if(!ape&&(h.kind==='car'||h.kind==='plane'))elbowSide=near?-1:1;
      if(carBite){
        const cos=Math.cos(carBite.angle),sin=Math.sin(carBite.angle);
        const offsetX=gripX*cos-gripY*sin,offsetY=gripX*sin+gripY*cos;
        gripX=offsetX*carBite.scale;
        // Knuckles stay under the bumper as the last piece reaches his lips.
        gripY=offsetY*carBite.scale+3*(1-carBite.scale);
        hand.x=blend(shoulder.x+(near?24:30),hand.x,carBite.resumeSwing);
        hand.y=blend(shoulder.y+28,hand.y,carBite.resumeSwing);
        contact=near?carBite.nearGrip:carBite.farGrip;
        elbowSide=near?carBite.nearBend:1;
      }
      const worldX=(anchor.x-a.x)*facing+gripX,worldY=a.y-anchor.y+gripY;
      // Undo the body's aerial pitch before asking the arm to meet a world-space prop.
      const dx=worldX-root.x,dy=worldY-root.y;
      const palmX=dx*Math.cos(pitch)+dy*Math.sin(pitch),palmY=-dx*Math.sin(pitch)+dy*Math.cos(pitch)-66;
      hand.x=blend(hand.x,palmX,contact);hand.y=blend(hand.y,palmY,contact);
    }else if(punch&&(near===Boolean(a.hand))){
      hand.x=blend(hand.x-12*wind,shoulder.x+rig.arm[0]+rig.arm[1]-1,drive);
      hand.y=blend(hand.y+wind*3,shoulder.y+(ape?28:6),drive);
    }else if(release!==null&&(near||a.throwKind!=='person')){
      const extension=Math.sin(Math.PI*Math.min(1,release/.81));
      const rest=1-weight(release);
      const start=a.releaseHand||point(ape?90:49,-92);
      const spread=(a.throwKind==='car'||a.throwKind==='plane')?(ape?8:13):a.throwKind==='wall'?5:0;
      hand.x=blend(blend(hand.x,start.x-opposite*spread,rest),shoulder.x+rig.arm[0]+rig.arm[1]-2,extension);
      hand.y=blend(blend(hand.y,start.y+(spread?2:0),rest),shoulder.y+5,extension);
    }
    const arm=bend(shoulder,hand,...rig.arm,elbowSide);
    return {leg,arm,roll:stride*Math.sin(a.stride+(near?0:Math.PI))*Math.min(1,-foot.y/6)*.27};
  });
  if(slam>.001&&a.grounded){
    // Support the recovery on the lowest fist, boot or belly as the body rolls upright.
    const sin=Math.sin(pitch),cos=Math.cos(pitch);
    const floor=(p,r)=>root.y+p.x*sin+(p.y+66)*cos+r;
    const contacts=limbs.flatMap(l=>[floor(l.leg.end,ape?8:9),floor(l.arm.end,ape?10:5)]);
    const belly=socket(ape?12:26,ape?-61:-78);
    root.y-=Math.max(0,...contacts,floor(belly,3))*Math.min(1,slam*4);
  }
  const nod=ape&&!h ? .052*cycle*stride+.09*recoil-.06*flight+.08*drive :
    monster==='nacho' ? .05*cycle*stride+.12*recoil+.06*flight-.12*roar+.11*drive : 0;
  return {body,limbs,root,heldAnchor:anchor,wing,monster,jaw,nod,voice:roar,drive,hand:a.hand};
}
function drawBone(c,image,tile,start,end,width,openWrist=false){
  const [sx,sy,sw,sh]=tile.rect,[ox,oy]=tile.start;
  const dx=tile.end[0]-ox,dy=tile.end[1]-oy;
  const length=Math.hypot(end.x-start.x,end.y-start.y)/Math.hypot(dx,dy);
  c.save();c.translate(start.x,start.y);
  c.rotate(Math.atan2(end.y-start.y,end.x-start.x));
  c.scale(length,width);c.rotate(-Math.atan2(dy,dx));
  if(openWrist){
    // Trim the closed fist just beyond the wrist. Its replacement turns at
    // the same joint and the original fur still overlaps the hand root.
    const x=dx*(wristFraction+.08),y=dy*(wristFraction+.08);
    c.beginPath();c.moveTo(x-dy*2,y+dx*2);c.lineTo(x+dy*2,y-dx*2);
    c.lineTo(x+dy*2-dx*3,y-dx*2-dy*3);c.lineTo(x-dy*2-dx*3,y+dx*2-dy*3);
    c.closePath();c.clip();
  }
  c.drawImage(image,sx,sy,sw,sh,-ox,-oy,sw,sh);c.restore();
}
// Atlas coordinates trace the lip line and the underside of each painted chin.
const jaws={
  skullwing:{hinge:[320,96],angle:.69,seam:[[320,94],[331,94],[336,96],[350,95],[358,97],[362,98]],
    chin:[[363,109],[352,117],[336,113],[322,107]]},
  nacho:{hinge:[93,49],angle:.78,seam:[[93,49],[100,47],[106,46],[112,47],[115,49],[121,50],[124,49]],
    chin:[[126,65],[117,73],[105,75],[96,68],[91,57]]}
};
function drawBitingBody(c,image,monster,opening){
  const tile=parts[monster].body.rect,[x,y,w,h]=build[monster].core;
  const {hinge:[hx,hy],angle,seam,chin}=jaws[monster];
  const rotate=opening*angle,cos=Math.cos(rotate),sin=Math.sin(rotate);
  const jaw=new Path2D();
  jaw.moveTo(...seam[0]);
  for(const p of [...seam.slice(1),...chin])jaw.lineTo(...p);
  jaw.closePath();
  c.save();c.translate(x,y);c.scale(w/tile[2],h/tile[3]);
  // Cut out the original chin so it never shows through the open mouth.
  const fixed=new Path2D(jaw);fixed.rect(0,0,tile[2],tile[3]);
  c.save();c.clip(fixed,'evenodd');c.drawImage(image,...tile,0,0,tile[2],tile[3]);c.restore();
  c.beginPath();c.moveTo(...seam[0]);
  for(const p of seam.slice(1))c.lineTo(...p);
  for(let i=seam.length-1;i>=0;i--){
    const dx=seam[i][0]-hx,dy=seam[i][1]-hy;
    c.lineTo(hx+dx*cos-dy*sin,hy+dx*sin+dy*cos);
  }
  c.closePath();c.fillStyle='#321221';c.fill();
  c.translate(hx,hy);c.rotate(rotate);c.translate(-hx,-hy);
  c.clip(jaw);c.drawImage(image,...tile,0,0,tile[2],tile[3]);c.restore();
}
// Keep the neck planted beneath the cape clasp while the mask follows a
// step or rolls back for Quake. Bites use the same pivot as the closed jaw.
function maskedBody(c,image,tile,core,pose){
  const [x,y,w,h]=core;
  const neckY=y+h*68/tile[3];
  c.save();
  c.beginPath();c.rect(x,neckY,w,h);c.clip();
  c.drawImage(image,...tile,...core);
  c.restore();
  c.save();
  c.translate(0,neckY);
  c.rotate((pose.nod||0)+.12-.28*pose.body.tilt);
  c.scale(1.14,1.17);
  c.translate(0,-neckY);
  if(pose.jaw>0){
    c.beginPath();c.rect(x,y,w,h*83/tile[3]);c.clip();
    drawBitingBody(c,image,'nacho',pose.jaw);
  }else{
    c.drawImage(image,0,0,tile[2],79,x,y,w,h*79/tile[3]);
  }
  c.restore();
}

export function articulate(image,pose){
  const {monster,body,limbs,root,wing}=pose,rig=build[monster],tiles=parts[monster],ape=monster==='skullwing';
  return {paint(c){
    const storm=ape&&stormReady()&&c.createRadialGradient;
    const champion=monster==='nacho'&&c.createLinearGradient;
    c.save();c.translate(root.x,root.y);c.rotate(root.angle);c.translate(0,66);
    function chain(i,arm){
      const {leg,arm:reach,roll}=limbs[i],select=name=>tiles[i?name:'far'+name[0].toUpperCase()+name.slice(1)];
      if(arm){
        drawBone(c,image,select('upper'),reach.start,reach.mid,ape?.36:.27);
        const grip=reach.grip&&wallGrips?.complete&&wallGrips.naturalWidth?reach.grip:null;
        drawBone(c,image,select('fore'),reach.mid,reach.end,ape?.35:.25,Boolean(grip));
        if(champion)drawBracer(c,reach,i);
        if(storm&&!grip)thunderFist(c,reach,Math.max(pose.hand===i?pose.drive||0:0,pose.voice||0));
        if(grip){
          const {tile,base}=grip,[,,w,h]=tile.rect,[x,y]=tile.wrist,k=tile.scale;
          c.drawImage(wallGrips,...tile.rect,base.x-x*k,base.y-y*k,w*k,h*k);
        }
      }else{
        drawBone(c,image,select('thigh'),leg.start,leg.mid,ape?.28:.31);
        drawBone(c,image,select('shin'),leg.mid,leg.end,.25);
        const tile=select('foot'),[x,y,w,h]=tile.rect,[px,py]=tile.start,k=rig.footScale;
        c.save();c.translate(leg.end.x,leg.end.y);c.rotate(roll);c.drawImage(image,x,y,w,h,-px*k,-py*k,w*k,h*k);c.restore();
      }
    }
    const climbing=ape&&pose.wall;
    function enterBody(){c.save();c.translate(body.x,body.y-66);c.rotate(body.tilt);c.translate(0,66);}
    function wings(){
      const [x,y,w,h]=rig.core;
      c.save();c.translate(x,y);c.scale(w/tiles.body.rect[2],h/tiles.body.rect[3]);
      for(const [tile,side] of [[tiles.wingFar,-1],[tiles.wingNear,1]]){
        const [ax,ay]=tile.anchor;
        c.save();c.translate(ax,ay);c.rotate(side*(wing.angle+wing.fold*.38));c.scale(1-wing.fold,1-wing.fold*.30);
        c.drawImage(image,...tile.rect,tile.offset[0]-ax,tile.offset[1]-ay,tile.rect[2],tile.rect[3]);c.restore();
      }
      c.restore();
    }
    if(climbing&&!storm){enterBody();wings();c.restore();}
    chain(0,true);
    if(!climbing)chain(0,false);
    if(!pose.wall)chain(1,false);
    // Let the feeding arm pass behind the muzzle as the resident reaches it.
    const feeding=pose.wall&&pose.jaw>0;
    if(feeding)chain(1,true);
    enterBody();
    if(ape&&!climbing&&!storm)wings();
    if(storm)stormHead(c,image,tiles.body.rect,rig.core,pose);
    else if(champion)maskedBody(c,image,tiles.body.rect,rig.core,pose);
    else if(pose.jaw>0)drawBitingBody(c,image,monster,pose.jaw);
    else c.drawImage(image,...tiles.body.rect,...rig.core);
    if(champion)drawBelt(c);
    c.restore();
    if(climbing)chain(0,false);
    if(pose.wall)chain(1,false);
    if(!feeding)chain(1,true);
    c.restore();
  }};
}

const playback=new WeakMap();
const lerpPoint=(p,q,t)=>point(blend(p.x,q.x,t),blend(p.y,q.y,t));
const angle=(p,q)=>Math.atan2(q.y-p.y,q.x-p.x);
const angleMix=(from,to,t)=>from+t*Math.atan2(Math.sin(to-from),Math.cos(to-from));
function connectedChain(old,now,k){
  // Interpolate hinge rotations, then reconstruct each segment at its own length.
  const start=lerpPoint(old.start,now.start,k);
  function segment(parent,a,b,u,v){
    const rotation=angleMix(angle(a,b),angle(u,v),k),length=Math.hypot(v.x-u.x,v.y-u.y);
    return point(parent.x+length*Math.cos(rotation),parent.y+length*Math.sin(rotation));
  }
  const mid=segment(start,old.start,old.mid,now.start,now.mid);
  const end=segment(mid,old.mid,old.end,now.mid,now.end);
  const result={start,mid,end};
  if(now.grip)result.grip={tile:now.grip.tile,base:lerpPoint(mid,end,wristFraction)};
  return result;
}
function settle(from,to,k){
  const limbs=to.limbs.map((limb,i)=>({
    arm:connectedChain(from.limbs[i].arm,limb.arm,k),
    leg:connectedChain(from.limbs[i].leg,limb.leg,k),roll:blend(from.limbs[i].roll,limb.roll,k)
  }));
  const body={...lerpPoint(from.body,to.body,k),tilt:blend(from.body.tilt,to.body.tilt,k)};
  const root={...lerpPoint(from.root,to.root,k),angle:angleMix(from.root.angle,to.root.angle,k)};
  const wing=to.wing&&from.wing&&{angle:blend(from.wing.angle,to.wing.angle,k),fold:blend(from.wing.fold,to.wing.fold,k)};
  return {...to,body,root,wing,limbs,jaw:blend(from.jaw||0,to.jaw||0,k),
    nod:blend(from.nod||0,to.nod||0,k),voice:blend(from.voice||0,to.voice||0,k)};
}
function action(a){
  if(a.cling)return a.swipe>0?'wallPunch'+a.hand:'climb';
  if(a.dive)return 'dive';
  if(a.splashPose>0)return 'impact';
  if(a.haul)return a.haul.phase;
  if(a.throwPose>0)return 'release';
  if(a.swipe>0)return 'punch'+a.hand;
  if(!a.grounded)return 'air';
  return a.roar>.001?'roar':'stride';
}

export function animatedPose(a,monster,time,reduced){
  return transitionPose(a,time,jointPose(a,monster,time,reduced),action(a));
}

export function transitionPose(a,time,pose,mode){
  let state=playback.get(a);
  if(!state){state={mode};playback.set(a,state);}
  if(mode!==state.mode){
    state.from=time-state.time<.09?state.pose:null;
    if(state.from && state.cling!==a.cling){
      // A new grip or mantle relocates the physics origin in a single tick.
      // Start the blend from the last visible position, not the new origin.
      const {root}=state.from;
      state.from={...state.from,root:{...root,x:root.x+(state.x-a.x)*a.face,y:root.y+a.y-state.y}};
    }
    state.start=time;state.mode=mode;
  }
  if(state.from){
    const k=weight((time-state.start)/.072);
    if(k<1)pose=settle(state.from,pose,k);else state.from=null;
  }
  state.pose=pose;state.time=time;state.x=a.x;state.y=a.y;state.cling=a.cling;
  return pose;
}
export function drawMonster(c,a,time,monster,reduced){
  const image=preloadJoints(monster);
  if(!image?.complete||!image.naturalWidth)return;
  const facing=Math.sign(a.yaw??a.face)||a.face;
  const pose=animatedPose(a,monster,time,reduced);
  const champion=monster==='nacho'&&c.createLinearGradient;
  c.save();c.scale(facing,1);
  if(champion)drawMantle(c,a,pose,time,reduced);
  if(monster==='skullwing'&&stormReady()&&c.createRadialGradient)stormWings(c,a,pose,time,reduced);
  articulate(image,pose).paint(c);
  if(champion)drawChampion(c,a,pose,time,reduced);
  drawHeld(c,a,facing,time,reduced);c.restore();
}
