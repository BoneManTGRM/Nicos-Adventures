// Synthesized on-device. Start only from a user gesture.
export function chimes(isMuted:()=>boolean) {
  let ctx:AudioContext | undefined;
  return (...notes:number[]) => {
    if (isMuted() || !window.AudioContext) return;
    try {
      ctx ??= new AudioContext();
      if (ctx.state === "suspended") void ctx.resume().catch(()=>{});
      const audio = ctx;
      notes.forEach((frequency,i) => {
        const tone = audio.createOscillator(), volume = audio.createGain();
        const start = audio.currentTime+i*0.078;
        tone.frequency.value = frequency;
        volume.gain.setValueAtTime(0.001,start);
        volume.gain.exponentialRampToValueAtTime(0.055,start+0.008);
        volume.gain.exponentialRampToValueAtTime(0.001,start+0.19);
        tone.connect(volume).connect(audio.destination);
        tone.start(start);
        tone.stop(start+0.2);
      });
    } catch { /* Audio is optional in embedded browsers. */ }
  };
}
