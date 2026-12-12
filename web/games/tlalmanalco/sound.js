// A quiet plucked-string loop with short responses for jumps and pickups.
export function song(){
  let ctx,master,timer,beat=0;
  const notes=[64,67,71,72,71,67,64,62,60,64,67,69,67,64,62,0,
    65,69,72,76,74,72,69,65,64,67,71,74,72,0,67,0];
  function play(note,delay=0,volume=.07,len=.55){
    if(!master||!note)return;
    const t=ctx.currentTime+delay;
    const osc=ctx.createOscillator(),gain=ctx.createGain();
    osc.type='triangle';osc.frequency.value=440*2**((note-69)/12);
    gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(volume,t+.012);
    gain.gain.exponentialRampToValueAtTime(.0001,t+len);
    osc.connect(gain);gain.connect(master);osc.start(t);osc.stop(t+len+.02);
  }
  function toggle(on){
    if(!on){
      clearInterval(timer);master?.disconnect();master=null;return false;
    }
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio)return false;
    ctx??=new Audio();ctx.resume().catch(()=>{});
    if(master)return true;
    master=ctx.createGain();master.connect(ctx.destination);
    const tick=()=>{
      play(notes[beat],0,.065,1.08);
      if(beat%4===0)play([48,43,45,40,41,45,43,48][beat/4],0,.084,1.3);
      beat=(beat+1)%notes.length;
    };
    tick(); timer=setInterval(tick,304);return true;
  }
  const chime=notes=>notes.forEach((n,i)=>play(n,.095*i,.13,.53));
  return {toggle,bells:()=>{
    [55,62,67].forEach((n,i)=>{play(n,.36*i,.16,2.5);play(n+12,.36*i,.05,1.4)});
  },jump:()=>chime([72,79]),pick:win=>chime(win?[72,76,79,84,79,84,88,91]:[76,81,84])};
}
