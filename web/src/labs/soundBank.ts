// Relative harmonic strengths, attack in seconds, decay per second.
export const voices = [
  ["Pure","Puro",[1],.008,1.7],
  ["Strings","Cuerdas",[1,.46,.22],.008,4],
  ["Reed","Lengüeta",[1,0,.32,0,.19],.014,1.7],
  ["Piano","Piano",[1,.26,.13],.004,6],
  ["Space","Espacio",[1,0,0,.35,0,0,0,.5],.065,2],
  ["Robot","Robot",[1,.15,.64,.16,.45,.1,.34],.003,1],
  ["Bass","Bajo",[1,.12,.04],.003,8],
  ["Flute","Flauta",[1,.09,.03,.02],.055,.9],
  ["Organ","Órgano",[1,.7,.15,.66,0,.18,0,.3],.012,.4],
  ["Trumpet","Trompeta",[.8,1,.85,.6,.45,.32,.21,.15],.028,1.3],
  ["Violin","Violín",[1,.4,.65,.45,.26,.4,.11,.2],.075,1.1],
  ["Guitar","Guitarra",[1,.62,.17,.31,.24,.09],.003,7],
  ["Harp","Arpa",[1,.56,.06,0,.14],.005,4.6],
  ["Marimba","Marimba",[1,0,0,.47,0,0,0,0,0,.18],.002,12],
  ["Bell","Campana",[1,0,.23,0,0,.8,0,0,.55],.003,3],
  ["Crystal","Cristal",[1,0,0,0,.28,0,0,0,0,0,.52],.021,2.6],
  ["8-bit","8 bits",[1,0,1/3,0,.2,0,1/7,0,1/9],.002,.65],
  ["Buzz","Zumbido",[1,.5,.33,.25,.2,.17,.14,.125,.11,.1],.003,2],
] as const;
const levels=voices.map(v=>v[2].reduce<number>((a,b)=>a+b,0));
export function wave(phase:number,voice:number){
  const weights=voices[voice][2];
  let value=0;
  for(let j=0;j<weights.length;j++)if(weights[j])value+=weights[j]*Math.sin((j+1)*phase);
  return value/levels[voice];
}
export function envelope(t:number,voice:number){
  return Math.min(1,t/voices[voice][3])*Math.exp(-voices[voice][4]*t);
}
export const drums=[
  ["Drum","Bombo"],["Clap","Palmas"],["Snare","Tarola"],["Hi-hat","Hi-hat"],
  ["Conga","Conga"],["Bongo","Bongó"],["Tom","Tom"],["Shaker","Sonaja"],
  ["Clave","Clave"],["Cowbell","Cencerro"],["Gong","Gong"],["Laser","Láser"]
];
export function percussion(id:number){
  const samples=new Float32Array(11025);
  let last=0,seed=4367;
  for(let i=0;i<samples.length;i++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const t=i/22050, p=2*Math.PI*t, noise=seed/2147483648-1, high=noise-last;
    last=noise;
    const hit=(hz:number,fall:number)=>Math.sin(p*hz)*Math.exp(-fall*t);
    let x=0;
    switch(id){
      case 0:{
        const k=2*Math.PI*(73*t+3*(1-Math.exp(-45*t)));
        x=.25*Math.exp(-13*t)*(Math.sin(k)+.36*Math.sin(2*k));break;
      }
      case 1:x=.11*high*(t<.036?Math.exp(-110*(t%.012)):Math.exp(-28*(t-.036)));break;
      case 2:x=.19*noise*Math.exp(-18*t)+.15*hit(185,26);break;
      case 3:x=.13*high*Math.exp(-53*t)+.04*(hit(4160,40)+hit(6380,36));break;
      case 4:x=.24*hit(211,15)+.11*hit(327,30);break;
      case 5:x=.21*hit(394,26)+.13*hit(607,40);break;
      case 6:x=.24*hit(132+38*Math.exp(-22*t),10)+.08*hit(222,22);break;
      case 7:x=.13*high*Math.min(1,t*25)*Math.exp(-15*t);break;
      case 8:x=.25*hit(1280,54)+.09*hit(2190,74);break;
      case 9:x=.15*hit(540,11)+.14*hit(800,14)+.06*hit(1620,25);break;
      case 10:x=.14*hit(155,4)+.12*hit(231,5)+.09*hit(412,7);break;
      case 11:x=.2*Math.sin(2*Math.PI*(80*t+80*(1-Math.exp(-14*t))))*Math.exp(-9*t);break;
    }
    samples[i]=x*Math.min(1,i/32,(samples.length-i)/150);
  }
  return samples;
}
