// Joint pivots and plate outlines are in the original 384 × 512 idle atlas cell.
type Polygon = number[][];
const outlines = {
  head: [[139,79],[244,79],[244,194],[216,202],[184,205],[151,190],[139,173]],
  body: [[145,198],[164,197],[183,205],[207,205],[223,197],[241,201],[245,235],[235,286],[220,302],[235,308],[228,323],[155,323],[148,307],[161,298],[150,284],[143,234]],
  upperArm: [[102,157],[122,157],[149,203],[146,246],[136,259],[111,260],[102,248]],
  forearm: [[101,247],[118,254],[136,255],[138,266],[125,302],[115,310],[86,304],[85,284],[93,257]],
  hand: [[87,301],[104,299],[124,305],[132,327],[117,353],[86,348],[81,328]],
  thigh: [[149,300],[178,299],[186,312],[181,342],[142,345],[141,330]],
  shin: [[143,328],[180,328],[189,379],[183,397],[138,395],[129,381]],
  boot: [[133,379],[182,385],[187,403],[181,420],[109,421],[112,400]],
} satisfies Record<string, Polygon>;
type Plate = { image: HTMLCanvasElement; x: number; y: number };
type Pose = ReturnType<typeof resting>;
function resting() {
  return { y: 0, lean: 0, head: 0, shoulderL: 0, shoulderR: 0, elbowL: 0, elbowR: 0,
    wristL: 0, wristR: 0, hipL: 0, hipR: 0, kneeL: 0, kneeR: 0, liftL: 0, liftR: 0, jet: 0, scan: 0, spark: 0, core: 0 };
}
const smooth = (t: number) => { const v = Math.max(0, Math.min(1,t)); return v*v*(3-2*v); };
const radians = (degrees: number) => degrees*Math.PI/180;

function choreography(action: string, t: number): Pose {
  const p = resting(), wave = Math.sin(t*11), slow = Math.sin(t*3);
  p.head = 2*slow; p.shoulderL = 2*slow; p.shoulderR = -2*slow;
  if (action === "wave") {
    p.shoulderL = 76; p.elbowL = 78 + 21*wave; p.wristL = 12*wave; p.head = -8; p.lean = 3;
  } else if (action === "launch") {
    const rise = smooth((t-.25)/.46)*(1-smooth((t-1.64)/.53));
    const crouch = 10*Math.exp(-((t-.19)**2)/.009) + 9*Math.exp(-((t-2.17)**2)/.009);
    p.y = crouch-rise*(56+4*slow); p.lean = -5*rise;
    p.hipL = 18*rise-crouch; p.hipR = -14*rise+crouch; p.kneeL = -12*rise; p.kneeR = 9*rise;
    p.shoulderL = 22*rise; p.shoulderR = -22*rise; p.jet = rise;
  } else if (action === "scan") {
    p.head = -10+12*slow; p.shoulderR = -42; p.elbowR = -49+13*slow; p.wristR = 5*slow; p.scan = 1; p.lean = -3;
  } else if (action === "repair") {
    const stroke = .5+.5*Math.cos(t*11);
    p.head = 14; p.lean = 7; p.shoulderR = -42; p.elbowR = -45+32*stroke;
    p.wristR = 15*stroke; p.shoulderL = -13; p.elbowL = -35; p.spark = stroke**5;
  } else if (action === "lights" || action === "charge") {
    p.shoulderL = 27; p.shoulderR = -27; p.head = 5*slow; p.core = .45+.55*(.5+.5*Math.sin(t*5));
  } else if (action === "celebrate" || action === "dance") {
    const hop = Math.max(0,Math.sin(t*7));
    p.y = -26*hop; p.lean = 6*Math.sin(t*3.5); p.head = -p.lean;
    p.shoulderL = 105+22*hop; p.shoulderR = -105-22*hop; p.elbowL = 25; p.elbowR = -25;
    p.hipL = 14*hop; p.hipR = -14*hop; p.kneeL = -9*hop; p.kneeR = 9*hop;
  } else if (action === "drive") {
    p.shoulderL = 13*wave; p.shoulderR = -13*wave; p.hipL = 7*wave; p.hipR = -7*wave;
    p.liftL = -11*Math.max(0,wave); p.liftR = -11*Math.max(0,-wave); p.y = -2*Math.abs(wave);
  } else if (action === "rest") {
    p.y = 7; p.head = 10; p.hipL = -9; p.hipR = 9;
  } else if (action === "snack") {
    p.shoulderR = 14; p.elbowR = 105+8*slow; p.head = 7*slow;
  }
  return p;
}
function plate(picture: HTMLImageElement, polygon: Polygon, mirror = false): Plate {
  const vertices = polygon.map(([x,y]) => [mirror ? 386-x : x,y]);
  const x = Math.min(...vertices.map(v=>v[0])), y = Math.min(...vertices.map(v=>v[1]));
  const image = document.createElement("canvas");
  image.width = Math.max(...vertices.map(v=>v[0]))-x+1; image.height = Math.max(...vertices.map(v=>v[1]))-y+1;
  const pen = image.getContext("2d")!;
  pen.translate(-x,-y); pen.beginPath(); vertices.forEach(([px,py],i)=> i ? pen.lineTo(px,py) : pen.moveTo(px,py));
  pen.closePath(); pen.clip(); pen.drawImage(picture,0,0);
  return { image,x,y };
}
export function makeMotionRenderer(surface: HTMLCanvasElement, picture: HTMLImageElement) {
  const pen = surface.getContext("2d");
  if (!pen) return;
  const head = plate(picture,outlines.head), body = plate(picture,outlines.body);
  const limbs = [false,true].map(mirror=>({
    upperArm: plate(picture,outlines.upperArm,mirror), forearm: plate(picture,outlines.forearm,mirror), hand: plate(picture,outlines.hand,mirror),
    thigh: plate(picture,outlines.thigh,mirror), shin: plate(picture,outlines.shin,mirror), boot: plate(picture,outlines.boot,mirror),
  }));
  const draw = (part: Plate) => pen.drawImage(part.image,part.x,part.y);
  const pivot = (x: number,y: number,a: number) => { pen.translate(x,y); pen.rotate(radians(a)); pen.translate(-x,-y); };
  const bearing = (x:number,y:number,r:number) => {
    pen.fillStyle="#201e35"; pen.beginPath(); pen.arc(x,y,r,0,Math.PI*2); pen.fill();
    pen.fillStyle="#454057"; pen.beginPath(); pen.arc(x-1,y-1,r*.64,0,Math.PI*2); pen.fill();
  };
  let current = resting(), from = resting();
  return {
    begin() { from = { ...current }; },
    draw(action: string, t: number) {
      const target = choreography(action,t), mix = smooth(t/.19);
      for (const key of Object.keys(target) as (keyof Pose)[]) current[key] = from[key]+(target[key]-from[key])*mix;
      const p = current;
      pen.clearRect(0,0,surface.width,surface.height);
      pen.save(); pen.translate(193,410); pen.scale(.88,.88); pen.translate(-193,-410+p.y);
      for (const side of [0,1]) {
        const right = !!side, x = (n:number)=>right ? 386-n : n, parts = limbs[side];
        pen.save(); pen.translate(0,right?p.liftR:p.liftL);
        pivot(x(165),312,right?p.hipR:p.hipL); bearing(x(165),313,11); draw(parts.thigh);
        pivot(x(163),336,right?p.kneeR:p.kneeL); bearing(x(163),336,11); draw(parts.shin);
        if (p.jet>.01) {
          const gradient=pen.createLinearGradient(0,402,0,452);
          gradient.addColorStop(0,"#f9fffe"); gradient.addColorStop(.36,"#74eaff"); gradient.addColorStop(1,"#1278ff00");
          pen.fillStyle=gradient; pen.beginPath(); pen.moveTo(x(134),404); pen.lineTo(x(151),404+p.jet*(45+5*Math.sin(t*27))); pen.lineTo(x(170),404); pen.fill();
        }
        draw(parts.boot); pen.restore();
      }
      pivot(193,294,p.lean);
      for (const side of [0,1]) {
        const right = !!side, x = (n:number)=>right ? 386-n : n, parts=limbs[side];
        pen.save(); bearing(x(139),222,12); pivot(x(139),222,right?p.shoulderR:p.shoulderL); draw(parts.upperArm);
        pivot(x(122),256,right?p.elbowR:p.elbowL); bearing(x(122),256,9); draw(parts.forearm);
        pivot(x(107),305,right?p.wristR:p.wristL); bearing(x(107),305,8); draw(parts.hand);
        if (right && p.scan>.01) {
          pen.fillStyle="rgba(77,226,255,"+(.25*p.scan)+")"; pen.beginPath(); pen.moveTo(x(107),338); pen.lineTo(x(82),396);pen.lineTo(x(132),396);pen.closePath();pen.fill();
        }
        if (right && action==="repair") {
          pen.strokeStyle="#bcc8d2";pen.lineWidth=5;pen.beginPath();pen.moveTo(x(107),332);pen.lineTo(x(107),349);pen.stroke();
          pen.strokeStyle="rgba(255,202,105,"+p.spark+")";pen.lineWidth=2;
          for(let ray=0;ray<5;ray++){const angle=ray*Math.PI/4;pen.beginPath();pen.moveTo(x(107)+4*Math.cos(angle),353+4*Math.sin(angle));pen.lineTo(x(107)+13*Math.cos(angle),353+13*Math.sin(angle));pen.stroke();}
        }
        pen.restore();
      }
      draw(body);
      if (p.core>.01) {
        const light=pen.createRadialGradient(193,256,3,193,256,39);
        light.addColorStop(0,"rgba(230,255,255,"+p.core+")"); light.addColorStop(1,"#44eaff00");pen.fillStyle=light;pen.fillRect(153,216,80,80);
      }
      pivot(193,198,p.head);draw(head);pen.restore();
    },
  };
}
