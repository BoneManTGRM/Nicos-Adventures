// One worker per tab. Only the model is cached by the browser, never story text.
let worker:Worker|undefined, serial=0, idle=0;
let pending:{id:number; resolve:(samples:Float32Array|null)=>void; progress:(n:number)=>void; timer:number}|undefined;
function reset(){
  worker?.terminate(); worker=undefined;
  if(pending){clearTimeout(pending.timer);pending.resolve(null);pending=undefined}
}
function synth(text:string,mx:boolean,progress:(n:number)=>void){
  clearTimeout(idle);
  if(pending)reset();
  return new Promise<Float32Array|null>(resolve=>{
    try{
      const target=worker??=new Worker('/luna-worker.mjs',{type:'module'});
      const id=++serial;
      pending={id,resolve,progress,timer:window.setTimeout(reset,85000)};
      target.onerror=()=>{if(worker===target)reset()};
      target.onmessage=({data})=>{
        if(target!==worker||!pending)return;
        if(data.progress){pending.progress(data.progress);return}
        if(data.id!==pending.id)return;
        if(data.error||!data.pcm?.length){reset();return}
        clearTimeout(pending.timer);
        pending.resolve(data.pcm);pending=undefined;
        idle=window.setTimeout(reset,120000);
      };
      target.postMessage({id,text,mx});
    }catch{reset();resolve(null)}
  });
}

export function startLuna(lines:string[],mx:boolean,rate:number,events:{
  loading:(label:string)=>void; playing:(i:number)=>void; fallback:(i:number)=>void; done:()=>void
}){
  // Create and unlock Web Audio in the original tap, before any download.
  const ctx=new AudioContext();
  let ended=false, source:AudioBufferSourceNode|undefined, paused=false;
  const stop=()=>{
    if(ended)return;
    ended=true;
    if(source){source.onended=null;source.stop()}
    if(pending)reset();
    void ctx.close().catch(()=>{});
  };
  const label=mx?'Preparando a Luna…':'Getting Luna ready…';
  const generate=(i:number)=>synth(lines[i],mx,n=>events.loading('Luna · '+n+'/9'));
  const fail=(i:number)=>{if(!ended){stop();events.fallback(i)}};
  const play=async(i:number,ready:Promise<Float32Array|null>)=>{
    try{
      events.loading(label);
      const pcm=await ready;
      if(ended)return;
      if(!pcm||(!paused&&ctx.state!=='running')){fail(i);return}
      const buffer=ctx.createBuffer(1,pcm.length,24000);
      buffer.getChannelData(0).set(pcm);
      source=ctx.createBufferSource();source.buffer=buffer;
      source.playbackRate.value=rate/.92;
      source.connect(ctx.destination);
      const next=i+1<lines.length?generate(i+1):null;
      source.onended=()=>{
        if(ended)return;
        source=undefined;
        if(next)void play(i+1,next);
        else{stop();events.done()}
      };
      events.loading('');events.playing(i);source.start();
    }catch{fail(i)}
  };
  events.loading(label);
  void ctx.resume().then(()=>{if(!ended)void play(0,generate(0))}).catch(()=>fail(0));
  return {stop,pause:()=>{paused=true;void ctx.suspend().catch(()=>{})},resume:()=>{paused=false;void ctx.resume().catch(()=>{})}};
}
