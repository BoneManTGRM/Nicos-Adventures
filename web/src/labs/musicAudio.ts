export const names=["Do","Re","Mi","Fa","Sol","La","Si","Do ↑"];
export const keys=["C4","D4","E4","F4","G4","A4","B4","C5"];
export const pitches=[0,2,4,5,7,9,11,12].map(n=>440*2**((n-9)/12));
import {wave,envelope} from "./soundBank";
export {wave};
export function renderNotes(notes:number[][],step:number,voice=1,level=.6){
  const rate=22050, sustain=Math.min(1.2,step*1.6);
  const out=new Float32Array(Math.ceil(rate*(step*Math.max(0,notes.length-1)+sustain)));
  notes.forEach((chord,index)=>{
    const start=Math.round(rate*step*index);
    for(const hz of chord)for(let i=0;i<rate*sustain&&start+i<out.length;i++){
      const t=i/rate;
      const env=Math.min(1,(sustain-t)*35)*envelope(t,voice);
      out[start+i]+=.23*level*env*wave(t*hz*2*Math.PI,voice)/Math.sqrt(chord.length);
    }
  });
  return out;
}
export const echoSeconds=(meters:number,water:boolean)=>meters*2/(water?1500:343);
