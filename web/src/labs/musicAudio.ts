export const names=["Do","Re","Mi","Fa","Sol","La","Si","Do ↑"];
export const keys=["C4","D4","E4","F4","G4","A4","B4","C5"];
export const pitches=[0,2,4,5,7,9,11,12].map(n=>440*2**((n-9)/12));
export const wave=(phase:number,voice:number)=>voice===0?Math.sin(phase):voice===1?
  (Math.sin(phase)+.46*Math.sin(phase*2)+.22*Math.sin(phase*3))/1.68:
  (Math.sin(phase)+.32*Math.sin(phase*3)+.19*Math.sin(phase*5))/1.51;
export function renderNotes(notes:number[][],step:number,voice=1,level=.6){
  const rate=22050, sustain=Math.min(1.2,step*1.6);
  const out=new Float32Array(Math.ceil(rate*(step*Math.max(0,notes.length-1)+sustain)));
  notes.forEach((chord,index)=>{
    const start=Math.round(rate*step*index);
    for(const hz of chord)for(let i=0;i<rate*sustain&&start+i<out.length;i++){
      const t=i/rate;
      const env=Math.min(1,t*160,(sustain-t)*35)*Math.exp(-(voice===1?4:1.7)*t);
      out[start+i]+=.23*level*env*wave(t*hz*2*Math.PI,voice)/Math.sqrt(chord.length);
    }
  });
  return out;
}
export const echoSeconds=(meters:number,water:boolean)=>meters*2/(water?1500:343);
