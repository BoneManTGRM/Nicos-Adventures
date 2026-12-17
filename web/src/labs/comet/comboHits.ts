import { width, type Board, type Brick } from "./physics";

const colors = { nova:"#ffa52d", row:"#1cecf5", cross:"#fa57cf", chain:"#976cff" };
type Kind = keyof typeof colors;
type Effect = { kind:Kind; age:number; source:Brick; targets:Brick[] };
export type Hits = Record<Kind,number> & { effects:Effect[] };

export function createHits():Hits {
  return { nova:0, row:0, cross:0, chain:0, effects:[] };
}

export function strike(state:Hits, board:Board, source:Brick):Brick[] {
  const extras:Brick[] = [];
  if (source.crystal) return extras;
  const {x,y,w,h} = source;
  // Resolve each shape against the survivors of the previous one. A charge
  // is only spent if it adds to the clear, even on a nearly empty wall.
  function use(kind:Kind, inRange:(b:Brick)=>boolean) {
    if (!state[kind]) return;
    const targets = board.bricks.filter(b=>b.alive && !b.crystal && b!==source && inRange(b));
    if (!targets.length) return;
    if (kind==="chain") {
      const distance = (b:Brick)=>(b.x-x)**2+(b.y-y)**2;
      targets.sort((a,b)=>distance(a)-distance(b));
      targets.splice(4);
    }
    for (const b of targets) b.alive=false;
    extras.push(...targets);
    state[kind]--;
    state.effects.push({kind,age:0,source,targets});
  }
  // Each tile has a two-unit gutter in the wall.
  use("nova",b=>Math.abs(b.x-x)<=2*(w+2) && Math.abs(b.y-y)<=2*(h+2));
  use("row",b=>b.y===y);
  use("cross",b=>b.y===y || b.x===x);
  use("chain",()=>true);
  return extras;
}

export function drawHits(c:CanvasRenderingContext2D, state:Hits, dt:number, reduce:boolean) {
  if (!state.effects.length) return;
  c.save();
  c.lineJoin=c.lineCap="round";
  for (let i=state.effects.length-1;i>=0;i--) {
    const effect=state.effects[i];
    const {kind,source:b,targets}=effect;
    effect.age+=dt;
    const p=effect.age/(reduce ? .08 : .36);
    if (p>=1) { state.effects.splice(i,1); continue; }
    const x=b.x+b.w/2, y=b.y+b.h/2;
    const reach=reduce?1:Math.min(1,p*4);
    c.beginPath();
    if (kind==="nova") {
      const radius=reduce?1:.2+.8*(1-(1-p)**3);
      c.ellipse(x,y,98*radius,45*radius,0,0,2*Math.PI);
    } else if (kind==="chain") {
      // Keep each lightning fork stationary while it fades.
      for (const target of targets) {
        const dx=target.x-b.x, dy=target.y-b.y;
        const scale=6/Math.hypot(dx,dy);
        c.moveTo(x,y);
        for (let j=1;j<=5;j++) {
          const offset=(j%2===0?1:-1)*scale;
          c.lineTo(x+dx*j/6+dy*offset,y+dy*j/6-dx*offset);
        }
        c.lineTo(x+dx,y+dy);
      }
    } else {
      c.moveTo(x*(1-reach),y);
      c.lineTo(x+(width-x)*reach,y);
      if (kind==="cross") {
        c.moveTo(x,y*(1-reach));
        c.lineTo(x,y+(192-y)*reach);
      }
    }
    c.globalAlpha=(1-p)*(reduce ? .28 : .52);
    c.lineWidth=kind==="chain"?6:10;
    c.strokeStyle=colors[kind];
    c.stroke();
    c.globalAlpha=(1-p)*(reduce ? .4 : 1);
    c.lineWidth=2;
    c.strokeStyle="#fffde1";
    c.stroke();
  }
  c.restore();
}
