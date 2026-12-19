import {voices,drums,percussion,wave,envelope} from "./soundBank";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import "./sound.css";
import {MusicStudio} from "./MusicStudio";

const pads = [
  { name: ["Drum", "Bombo"], color: "#ff9664", hz: 0 },
  { name: ["Clap", "Palmas"], color: "#ffcf48", hz: 0 },
  { name: ["Do", "Do"], color: "#65e7c3", hz: 261.63 },
  { name: ["Mi", "Mi"], color: "#70cdff", hz: 329.63 },
  { name: ["Sol", "Sol"], color: "#bea2ff", hz: 392 },
  { name: ["Do ↑", "Do ↑"], color: "#ff9ad0", hz: 523.25 },
];
const scores = [
  ["10001000", "00100010", "10000000", "01000100", "00010010", "00001000"],
  ["10010100", "00100010", "10100000", "00001000", "00000101", "00010000"],
  ["10101010", "00010001", "00000011", "00001100", "00110000", "11000000"],
];
const steps = Array.from({ length: 8 }, (_, i) => i);
const rate = 22050;

// The four melody pads span one octave. Change their timbre without changing the tune.
function makePad(row: number, voice: number) {
  if(row<2)return percussion(voice);
  const samples=new Float32Array(rate/2);
  for(let i=0;i<samples.length;i++){
    const t=i/rate;
    samples[i]=.15*wave(2*Math.PI*pads[row].hz*t,voice)*envelope(t,voice)*Math.min(1,(samples.length-i)/160);
  }
  return samples;
}

// Wrap note tails across the bar line. Playback and the downloaded WAV use the same mix.
function mixBar(score: string[], bank: Float32Array[], bpm: number) {
  const mix = new Float32Array(Math.round(4 * 60 * rate / bpm));
  score.forEach((line, row) => steps.forEach(step => {
    if (line[step] !== "1") return;
    const start = Math.round(step * mix.length / steps.length);
    const sound = bank[row];
    for (let i = 0; i < sound.length; i++) mix[(start + i) % mix.length] += sound[i];
  }));
  let peak=.94;
  for(const sample of mix)peak=Math.max(peak,Math.abs(sample));
  if(peak>.94)for(let i=0;i<mix.length;i++)mix[i]*=.94/peak;
  return mix;
}

function download(bar: Float32Array) {
  const frames = bar.length * 4;
  const wav = new DataView(new ArrayBuffer(44 + frames * 2));
  function text(at: number, value: string) {
    for (let i = 0; i < value.length; i++) wav.setUint8(at + i, value.charCodeAt(i));
  }
  text(0, "RIFF");
  wav.setUint32(4, wav.byteLength - 8, true);
  text(8, "WAVEfmt ");
  wav.setUint32(16, 16, true);
  wav.setUint16(20, 1, true);
  wav.setUint16(22, 1, true);
  wav.setUint32(24, rate, true);
  wav.setUint32(28, rate * 2, true);
  wav.setUint16(32, 2, true);
  wav.setUint16(34, 16, true);
  text(36, "data");
  wav.setUint32(40, frames * 2, true);
  for (let i = 0; i < frames; i++) {
    const fade = Math.min(1, i / 50, (frames - i) / 400);
    wav.setInt16(44 + i * 2, Math.max(-1, Math.min(1, bar[i % bar.length])) * fade * 32767, true);
  }
  const a = document.createElement("a");
  const url = URL.createObjectURL(new Blob([wav.buffer], { type: "audio/wav" }));
  a.download = "Nico-Labs.wav";
  a.href = url;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

function sourceFor(ctx: AudioContext, samples: Float32Array) {
  const source = ctx.createBufferSource();
  const audio = ctx.createBuffer(1, samples.length, rate);
  audio.getChannelData(0).set(samples);
  source.buffer = audio;
  source.connect(ctx.destination);
  return source;
}

function Instrument({ row }: { row: number }) {
  return <svg aria-hidden="true" viewBox="0 0 36 32" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinejoin="round" strokeLinecap="round">
    {row === 0 ? <>
      <path fill="#fff7" d="M4 12v13c0 6 28 6 28 0V12z" />
      <ellipse cx="18" cy="12" rx="14" ry="4.5" fill="#fffc" />
      <path d="M5 14l5 13 5-10 6 11 5-12 5 9M5 2l10 9M31 2l-9 10" />
    </> : row === 1 ? <>
      <path d="M6 24l-3-9q0-3 3-1l3 4-1-9q1-3 3 0l2 7V7q1-3 3 0l1 10 4-7q3-2 3 2l-3 8 5-3q3 0 1 3l-8 8Q12 33 6 24Z" fill="#fff8" />
      <path d="M21 5l1-3M26 8l4-4M29 12l4-1" />
    </> : <>
      <path d="M13 24V7l16-4v18M13 12l16-4" />
      <ellipse cx="9" cy="24" rx="4.6" ry="3.6" fill="currentColor" />
      <ellipse cx="25" cy="21" rx="4.6" ry="3.6" fill="currentColor" />
    </>}
  </svg>;
}

export default function Sound({ es }: { es: boolean }) {
  const [mode,select]=useState(0);
  const solo=useRef<AudioBufferSourceNode|null>(null);
  const [saved,keep]=useState<{pattern:string[];sounds:number[];bpm:number}|null>(null);
  function playSolo(samples:Float32Array){
    const c=speaker();
    if(!c)return;
    solo.current?.stop();
    const source=sourceFor(c,samples);
    solo.current=source;
    source.onended=()=>{source.disconnect();if(solo.current===source)solo.current=null};
    source.start();
  }
  const [score, setScore] = useState(scores[0]);
  const [sounds,setSounds]=useState([0,1,3,3,3,3]);
  const [target,aim]=useState(6);
  const choices=target<2?drums:voices;
  const selected=target===6?(sounds.slice(2).every(v=>v===sounds[2])?sounds[2]:-1):sounds[target];
  const label=(row:number)=>row<2?drums[sounds[row]][es?1:0]:pads[row].name[0];
  const [bpm, setBpm] = useState(108);
  const [playing, setPlaying] = useState(false);
  const [step, setStep] = useState(-1);
  const [unavailable, setUnavailable] = useState(false);
  const ctx = useRef<AudioContext | null>(null);
  const phase = useRef(0);
  const demo = useRef(0);
  const bank = useMemo(() => pads.map((_, i) => makePad(i, sounds[i])), [sounds]);
  const bar = useMemo(() => mixBar(score, bank, bpm), [score, bank, bpm]);
  const empty = !score.some(line => line.includes("1"));

  // Only unlock the speaker on a direct tap. No microphone or media files.
  function speaker() {
    const failed = () => { setUnavailable(true); setPlaying(false); };
    try {
      const c = ctx.current ??= new AudioContext();
      setUnavailable(false);
      if (c.state !== "running") void c.resume().catch(() => { if (ctx.current === c) failed(); });
      return c;
    } catch { failed(); }
  }

  useEffect(() => {
    function release() {
      const c = ctx.current;
      solo.current=null;
      ctx.current = null;
      if (c && c.state !== "closed") void c.close();
    }
    function hide() {
      if (document.hidden) { setPlaying(false); release(); }
    }
    document.addEventListener("visibilitychange", hide);
    return () => { document.removeEventListener("visibilitychange", hide); release(); };
  }, []);

  useEffect(() => {
    const c = ctx.current;
    if (!playing || !c) { phase.current = 0; setStep(-1); return; }
    const source = sourceFor(c, bar);
    const duration = bar.length / rate;
    const start = c.currentTime - phase.current * duration;
    const position = () => ((c.currentTime - start) / duration) % 1;
    source.loop = true;
    source.start(0, phase.current * duration);
    let frame = 0;
    function tick() {
      setStep(Math.floor(position() * steps.length));
      frame = requestAnimationFrame(tick);
    }
    tick();
    return () => {
      // Keep the beat in place across live pattern and tempo edits.
      phase.current = position();
      cancelAnimationFrame(frame);
      source.stop();
      source.disconnect();
    };
  }, [bar, playing]);

  function hit(row: number) {
    const c = speaker();
    if (c) sourceFor(c, bank[row]).start();
  }

  function toggle(row: number, beat: number) {
    const next = [...score];
    const line = next[row];
    const add = line[beat] === "0";
    next[row] = line.slice(0, beat) + (add ? "1" : "0") + line.slice(beat + 1);
    if (add && !playing) hit(row);
    if (!next.some(s => s.includes("1"))) setPlaying(false);
    setScore(next);
  }

  return <div className="nl-sound">
    <div className="mu-tabs" role="group" aria-label={es?"Estudio musical":"Music studio"}>
      {(es?["Ritmo","Melodía","Vibraciones","Ecos y usos","Oído"]:["Beats","Melody","Vibrations","Echoes & uses","Ear training"]).map((name,i)=>
        <button type="button" key={i} data-music-tab={i} aria-pressed={mode===i} onClick={()=>{
          setPlaying(false);solo.current?.stop();solo.current=null;select(i);
        }}>{name}</button>)}
    </div>
    {unavailable&&<p role="status">{es?"El audio no se pudo iniciar. Prueba otra vez.":"Audio could not start. Try again."}</p>}
    <div hidden={mode===0}>
      <MusicStudio es={es} mode={mode} sound={playSolo} save={download}/>
    </div>
    <div hidden={mode!==0}>
    <p>{es ? "Toca los sonidos de la izquierda. Enciende los cuadros para crear un ritmo." : "Tap the sounds on the left. Light up squares to build a beat."}</p>
    <div className="nl-sound-box">
      <div className="nl-sound-deck">
        <button className="nl-sound-play" disabled={empty} onClick={() => {
          if (playing) setPlaying(false);
          else if (speaker()) setPlaying(true);
        }}>
          <span aria-hidden="true">{playing ? "■" : "▶"}</span> {playing ? es ? "Parar" : "Stop" : es ? "Tocar" : "Play"}
        </button>
        <div className="nl-sound-meter" aria-hidden="true">
          {steps.map(i => <i key={i} data-on={step === i} style={{ height: [16, 25, 20, 33, 20, 28, 15, 10][i] }} />)}
        </div>
        <button onClick={() => {
          demo.current = (demo.current + 1) % scores.length;
          setScore(scores[demo.current]);
          if (speaker()) setPlaying(true);
        }}>{es ? "Otro ritmo" : "New beat"}</button>
        <button disabled={empty} onClick={() => {
          setPlaying(false);
          setScore(pads.map(() => "00000000"));
        }}>{es ? "Borrar" : "Clear"}</button>
      </div>
      <div className="nl-sound-line nl-sound-count" aria-hidden="true">
        <span>♫</span>
        {steps.map(i => <span key={i} data-now={step === i}>{i + 1}</span>)}
      </div>
      {pads.map((pad, row) => {
        const name = label(row);
        return <div className="nl-sound-line" key={row} style={{ "--pad": pad.color } as CSSProperties}>
          <button className="nl-sound-pad" onClick={() => hit(row)} aria-label={name}>
            <Instrument row={row<2?sounds[row]:row} /><span>{name}</span>
          </button>
          {steps.map(i => <button key={i} className="nl-sound-step" data-now={step === i}
            aria-pressed={score[row][i] === "1"} aria-label={name + (es ? ", paso " : ", step ") + (i + 1)}
            onClick={() => toggle(row, i)} />)}
        </div>;
      })}
      <div className="nl-sound-controls">
        <label>{es ? "Velocidad" : "Speed"}
          <input type="range" min="60" max="160" value={bpm} onChange={e => setBpm(Number(e.target.value))} />
          <span>{bpm} BPM</span>
        </label>
      </div>
      <div className="mu-bank">
        <strong>{es?"Elige una fila y prueba sonidos":"Pick a row and try sounds"}</strong>
        <div className="mu-target" role="group" aria-label={es?"Fila":"Row"}>
          {[6,0,1,2,3,4,5].map(r=><button type="button" key={r} aria-pressed={r===target}
            onClick={()=>{aim(r);playSolo(bank[r===6?4:r])}}>
            {r===6?(es?"Todas las notas":"All notes"):r<2?(es?"Ritmo ":"Beat ")+(r+1):label(r)}
            <small>{r===6?(es?"4 filas":"4 rows"):r<2?label(r):voices[sounds[r]][es?1:0]}</small>
          </button>)}
        </div>
        <div className="mu-options" role="group" aria-label={target<2?(es?"Percusión":"Percussion"):(es?"Sonido de las notas":"Note sound")}>
          {choices.map((v,i)=><button type="button" key={i} aria-pressed={selected===i} onClick={()=>{
            setSounds(sounds.map((old,r)=>r===target||(target===6&&r>=2)?i:old));
            playSolo(makePad(target===6?4:target,i));
          }}>{v[es?1:0]}</button>)}
        </div>
      </div>
    </div>
    <div className="mu-row mu-beat">
      <button type="button" onClick={()=>keep({pattern:score,sounds,bpm})}>{es?"Guardar toma":"Keep take"}</button>
      <button type="button" disabled={!saved} onClick={()=>{if(saved){setScore(saved.pattern);setBpm(saved.bpm);setSounds(saved.sounds)}}}>{es?"Recuperar toma":"Restore take"}</button>
      <button type="button" onClick={()=>setScore(score.map(line=>line.slice(-1)+line.slice(0,7)))}>{es?"Mover un paso":"Shift one step"}</button>
    </div>
    <p className="mu-tip">{es?"Cuenta 1 y 2 y 3 y 4 y. Cada par de cuadros es un pulso. Prueba la fila 1 en los pasos 1 y 5, y la fila 2 en 3 y 7. Guarda una toma antes de cambiarla. Se conserva mientras este taller siga abierto.":"Count 1 and 2 and 3 and 4 and. Two squares make one beat. Try row one on steps 1 and 5, row two on 3 and 7. Keep a take before experimenting. It lasts while this workshop stays open."}</p>
    <div className="nl-sound-foot">
      <p>{es ? "Toca los dos Do. El más agudo vibra el doble de rápido." : "Tap both Do pads. The higher one vibrates twice as fast."}</p>
      <button disabled={empty} onClick={() => download(bar)}>{es ? "Descargar música" : "Download song"} ↓</button>
    </div>
    </div>
  </div>;
}

