import {artImage} from './garageArtwork';
import type {SmashKind} from './smashObjects';

export const tile={crate:0,fence:1,barrel:2,tires:3,scrap:4,ice:5,stone:6} as const;
export type Prop=SmashKind|'stone';
export function propImage(c:CanvasRenderingContext2D,kind:Prop,x:number,y:number,w:number,h:number,
  u=0,v=0,sw=1,sh=1){
  const sheet=artImage('breakables');
  if(!sheet)return false;
  const id=tile[kind],size=sheet.naturalWidth/4,inner=size-4;
  c.drawImage(sheet,(id%4)*size+2+u*inner,Math.floor(id/4)*size+2+v*inner,inner*sw,inner*sh,x,y,w,h);
  return true;
}
