// Explicitly favour enhanced English voices and avoid novelty effects.
export function pickVoice(voices:SpeechSynthesisVoice[],lang:string){
 const rank=(voice:SpeechSynthesisVoice)=>{
  const quality=/premium|natural|neural/i.test(voice.name)?9:/enhanced|siri|google/i.test(voice.name)?6:0;
  return quality+(voice.default?2:0)+(voice.localService?1:0);
 };
 const english=voices.filter(v=>/^en[-_]/i.test(v.lang)&&!/whisper|zarvox|trinoids|bubbles|bad news|good news|boing|jester|superstar|organ|bells|wobble|bahh|hysterical|albert|junior|cellos|fred|deranged/i.test(v.name));
 const accent=english.filter(v=>v.lang.replace("_","-").toLowerCase()===lang.toLowerCase());
 return (accent.length?accent:english).sort((a,b)=>rank(b)-rank(a))[0]??null;
}
