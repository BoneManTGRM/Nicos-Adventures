// Six eighth notes per bar. The strums can accent two groups of three
// or three groups of two without moving the melody off the beat.
const chords={
  D:[38,45,57,62,66], G:[43,38,59,62,67], A:[45,40,57,61,64],
  Bm:[47,42,59,62,66], Em:[40,47,55,59,64]
};
const tune=[
  ['D',69,0,66,62,0,64], ['G',67,0,71,69,67,0],
  ['A',64,0,61,64,66,67], ['D',66,0,0,0,0,69],
  ['Bm',71,69,66,62,0,66], ['Em',67,0,64,0,59,62],
  ['A',61,0,64,69,0,67], ['D',66,0,62,0,0,0],
  ['G',0,62,67,71,0,69], ['D',66,0,69,74,0,0],
  ['Em',71,0,67,64,0,62], ['A',61,0,64,0,0,0],
  ['Bm',66,0,71,69,66,0], ['G',67,0,0,62,0,67],
  ['A',69,0,64,67,66,64], ['D',62,0,0,0,0,0],
];
const stepLength={town:.248,trails:.308,church:.357,fiesta:.194,cup:.155,flight:.205,grotto:.384};
const hz=key=>440*2**((key-69)/12);

export function song(){
  let ctx,master,timer,next,pluck,bass,shaker;
  let step=0,place='town';
  function init(Audio){
    ctx=new Audio();
    const wave=values=>ctx.createPeriodicWave(new Float32Array(values.length),new Float32Array(values));
    pluck=wave([0,1,.34,.14,.06,.02,.03,.025]);
    bass=wave([0,1,.39,.1,.035]);
    // A short, high-passed grain of noise for the shaker.
    shaker=ctx.createBuffer(1,Math.round(.068*ctx.sampleRate),ctx.sampleRate);
    const samples=shaker.getChannelData(0);
    let last=0;
    for(let i=0;i<samples.length;i++){
      const n=Math.random()-.5;
      samples[i]=(n-last)*Math.sin(Math.PI*i/samples.length)**2;
      last=n;
    }
  }
  function tone(at,key,vol,len,voice=pluck,slide=0,attack=.009){
    if(!master)return;
    const osc=ctx.createOscillator(),amp=ctx.createGain();
    if(voice)osc.setPeriodicWave(voice);
    osc.frequency.setValueAtTime(hz(key),at);
    if(slide)osc.frequency.exponentialRampToValueAtTime(hz(key+slide),at+len*.73);
    const env=amp.gain;
    env.setValueAtTime(0,at);
    env.linearRampToValueAtTime(vol,at+attack);
    env.exponentialRampToValueAtTime(vol*.23,at+len*.37);
    env.exponentialRampToValueAtTime(.00001,at+len);
    osc.connect(amp);amp.connect(master);
    osc.start(at);osc.stop(at+len+.015);
  }
  function shake(at,volume){
    const src=ctx.createBufferSource(),amp=ctx.createGain();
    src.buffer=shaker;amp.gain.value=volume;
    src.connect(amp);amp.connect(master);src.start(at);
  }
  function beat(at,d){
    const bar=Math.floor(step/6)%tune.length,i=step%6;
    const phrase=tune[bar],c=chords[phrase[0]];
    const lively=place==='fiesta'||place==='cup';
    const rest=step>=6*tune.length&&bar>=4&&bar<8;
    const note=rest?(i===0?c[3]:i===3?c[4]:0):phrase[i+1];
    const strum=(length,strength)=>{
      for(let j=2;j<=4;j++)tone(at+.014*(j-2),c[j],strength,length);
    };
    if(place==='grotto'){
      if(!i)tone(at,c[0],.077,3.2,null,0,.19);
      if(i%2===0){
        const k=c[2+i/2]+12;
        tone(at,k,.06,1.8,null,0,.005);
        tone(at+.28,k+12,.018,1.2,null,0,.005);
        tone(at+.56,k,.009,1,null,0,.005);
      }
      return;
    }
    if(place==='flight'){
      if(!i)tone(at,c[1],.08,1.5,bass);
      if(note)tone(at,note+12,.051,.9,null,0,.049);
      tone(at,c[[2,3,4,2,4,3][i]],.038,.81);
      if(i===3)shake(at,.04);
      return;
    }
    if(place==='church'){
      if(!i){
        tone(at,c[0]+12,.064,3.1,bass,0,.16);
        for(const k of c.slice(2))tone(at,k,.026,3.4,null,0,.19);
      }
      if(i%3===0&&note){
        tone(at,note,.059,2.45,null,0,.09);
        tone(at+.17,note+12,.013,2.1,null,0,.15);
      }
      return;
    }
    if(place==='trails'){
      if(!i)tone(at,c[0],.074,1.9,bass);
      if(i===2||i===4)tone(at,c[i],.045,1.6);
      if(note&&i%3===0)tone(at,note,.06,1.65);
      if(i===1&&(bar===3||bar===10)){
        const k=bar===3?89:86;
        tone(at,k,.019,.14,null,6);
        tone(at+.21,k+7,.016,.22,null,-8);
      }
      return;
    }
    if(note)tone(at,note,.103,lively?.63:1.05);
    // Alternate a plucked bass fifth with a softer answering chord.
    const cross=lively&&bar%4===2;
    if(!i||i===(cross?4:3))tone(at,c[i===0?0:1],i?.096:.124,lively?.66:1.12,bass);
    if(lively){
      if(cross?i%2===0:i===1||i===4||i===5)strum(.26,i===5?.022:.034);
      if(i%3===0)tone(at,44,.09,.16,null,-13,.003);
      if(i%2||place==='cup')shake(at,i%3===0?.068:.038);
      if(note&&i===0&&bar%2===0)tone(at+.012,c[3],.039,d*3);
    }else{
      if(i===1||i===4)tone(at,c[i===1?2:4],.041,.83);
      if(i===3&&bar%2===1)strum(.62,.018);
    }
  }
  // Audio time keeps the rhythm steady even when rendering frames takes longer.
  function schedule(){
    if(!master)return;
    const now=ctx.currentTime;
    if(next<now)next=now+.012;
    const d=stepLength[place];
    while(next<now+.21){
      beat(next,d);
      next+=d;step=(step+1)%(12*tune.length);
    }
  }
  function toggle(on){
    if(!on){
      if(!master)return false;
      clearInterval(timer);
      const old=master,audio=ctx;
      master=null;
      old.gain.setTargetAtTime(0,audio.currentTime,.006);
      setTimeout(()=>{
        old.disconnect();
        if(!master&&ctx===audio&&audio.state==='running')audio.suspend().catch(()=>{});
      },45);
      return false;
    }
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio)return false;
    if(!ctx||ctx.state==='closed'){
      clearInterval(timer);master=null;
      try{init(Audio)}catch{return false}
    }
    if(ctx.state!=='running')ctx.resume().catch(()=>{});
    if(master)return true;
    master=ctx.createGain();master.gain.value=.74;master.connect(ctx.destination);
    next=ctx.currentTime+.015;
    schedule();timer=setInterval(schedule,70);
    return true;
  }
  function chime(notes,gap=.088){
    if(!master)return;
    const at=ctx.currentTime;
    notes.forEach((key,i)=>tone(at+gap*i,key,.119,.62));
  }
  return {
    toggle,
    mode(name){if(Object.hasOwn(stepLength,name))place=name},
    jump:()=>chime([69,76],.071),
    pick:win=>chime(win?[74,78,81,86,81,83,86]:[74,78,81]),
    crystal:i=>chime([[74,81,86],[76,83,88],[78,85,90]][i],.12),
    ring:count=>chime([69+count%7,76+count%7],.074),
    hit:()=>chime([66,62,57],.073),
    medal(){
      if(!master)return;
      chime([62,66,69,74,78,81,86],.102);
      for(const k of chords.D.slice(2))tone(ctx.currentTime+.6,k,.054,1.7);
    },
    bark(){
      if(!master)return;
      const t=ctx.currentTime;
      for(const at of [t,t+.19]){
        tone(at,77,.1,.124,pluck,-12,.006);
        tone(at,65,.059,.115,bass,-9,.006);
      }
    },
    bells(){
      if(!master)return;
      const start=ctx.currentTime;
      [50,57,62].forEach((n,i)=>{
        const t=start+.38*i;
        tone(t,n,.13,3.5,null);
        tone(t,n+12.05,.054,2.65,null);
        tone(t,n+19.54,.031,1.39,null);
      });
    }
  };
}
