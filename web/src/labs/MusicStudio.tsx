import {voices} from "./soundBank";
import {useEffect,useRef,useState} from "react";
import {echoSeconds,keys,names,pitches,renderNotes,wave} from "./musicAudio";
import artwork from "../assets/atlas/sound-studio.webp";

type Props={es:boolean;mode:number;sound:(samples:Float32Array)=>void;save:(samples:Float32Array)=>void};
function Scope({hz,level,voice,es}:{hz:number;level:number;voice:number;es:boolean}){
  const ref=useRef<HTMLCanvasElement>(null);
  const [moving,set]=useState(()=>!matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(()=>{
    const el=ref.current!,c=el.getContext("2d")!;
    let id=0,visible=true;
    function draw(ms:number){
      const phase=ms*.000019*hz;
      c.clearRect(0,0,760,265);
      c.lineWidth=1;c.strokeStyle="#799adb42";
      for(let i=0;i<760;i+=38){c.beginPath();c.moveTo(i,0);c.lineTo(i,265);c.stroke()}
      for(const y of [74,194]){c.beginPath();c.moveTo(0,y);c.lineTo(760,y);c.stroke()}
      c.beginPath();
      for(let x=0;x<760;x++){
        const y=74-58*level*wave(Math.PI*2*hz*.01*x/760-phase,voice);
        c.lineTo(x,y);
      }
      c.strokeStyle="#6effde";c.lineWidth=4;c.shadowBlur=12;c.shadowColor="#31ecff";c.stroke();c.shadowBlur=0;
      for(let i=0;i<48;i++)for(let j=0;j<5;j++){
        const x=20+i*15,dx=12*level*wave(phase-x*hz*.01*2*Math.PI/760,voice);
        c.fillStyle=i===24?"#ffce58":"#99ccff";
        c.beginPath();c.arc(x+dx,158+j*18,i===24?5:3.6,0,2*Math.PI);c.fill();
      }
    }
    const tick=(ms:number)=>{draw(ms);id=requestAnimationFrame(tick)};
    function sync(){cancelAnimationFrame(id);if(visible&&moving&&!document.hidden)id=requestAnimationFrame(tick)}
    draw(0);
    const ob=typeof IntersectionObserver!=="undefined"?new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}):null;
    ob?.observe(el);document.addEventListener("visibilitychange",sync);sync();
    return ()=>{cancelAnimationFrame(id);ob?.disconnect();document.removeEventListener("visibilitychange",sync)};
  },[moving,hz,level,voice]);
  return <div className="mu-scope"><canvas width="760" height="265" ref={ref} aria-label={es?"Onda y partículas de aire":"Wave and air particles"}/>
    <button type="button" onClick={()=>set(!moving)}>{moving?(es?"Pausa":"Pause"):(es?"Animar":"Animate")}</button></div>
}
export function MusicStudio({es,mode,sound,save}:Props){
  const t=(en:string,mx:string)=>es?mx:en;
  const [hz,tune]=useState(440),[volume,level]=useState(55),[voice,color]=useState(1);
  const [song,write]=useState<number[]>([]),[tempo,pace]=useState(96),[scene,show]=useState(0),[distance,move]=useState(100);
  const [round,go]=useState(0),[result,mark]=useState<boolean|null>(null),[points,score]=useState(0),[tried,attempt]=useState(false);
  const [first,choose]=useState(1),[offset,jump]=useState(3),[heard,listen]=useState(false);
  function play(chords:number[][],step=.55){sound(renderNotes(chords,step,voice,volume/100))}
  function tap(i:number){tune(pitches[i]);play([[pitches[i]]]);if(mode===1)write(s=>[...s.slice(-15),i])}
  const keyboard=<div className="mu-keys">{keys.map((k,i)=><button type="button" key={k} aria-pressed={hz===pitches[i]} onClick={()=>tap(i)}>{names[i]}<small>{k}</small></button>)}</div>;
  const tones=<div className="mu-options" role="group" aria-label={t("Note sound","Sonido de las notas")}>{voices.map((s,i)=>
    <button type="button" key={i} aria-pressed={voice===i} onClick={()=>{color(i);sound(renderNotes([[hz]],.75,i,volume/100))}}>{s[es?1:0]}</button>)}</div>;
  const melody=()=>renderNotes(song.map(i=>[pitches[i]]),30/tempo,voice,volume/100);
  if(mode===1)return <div className="mu-panel">
    <h3>{t("Build a melody","Crea una melodía")} · {hz.toFixed(1)} Hz</h3>
    <p>{t("Play from left to right for a C major scale. Each key adds a note. Keep up to 16 notes, two per beat.","Toca de izquierda a derecha para oír la escala de do mayor. Cada tecla añade una nota. Guarda hasta 16 notas, dos por pulso.")}</p>
    {keyboard}{tones}
    <div className="mu-roll" aria-live="polite">{song.length?song.map((n,i)=><span key={i} style={{height:28+n*6}}>{names[n]}</span>):t("Tap a key to record","Toca una tecla para grabar")}</div>
    <label>{t("Tempo","Tempo")} · {tempo} BPM<input type="range" min={55} max={165} value={tempo} onChange={e=>pace(+e.target.value)}/></label>
    <div className="mu-row">
      <button type="button" disabled={!song.length} onClick={()=>sound(melody())}>▶ {t("Play","Tocar")}</button>
      <button type="button" disabled={!song.length} onClick={()=>write(song.slice(0,-1))}>{t("Undo","Deshacer")}</button>
      <button type="button" disabled={!song.length} onClick={()=>write([])}>{t("Clear","Borrar")}</button>
      <button type="button" disabled={!song.length} onClick={()=>save(melody())}>WAV ↓</button>
    </div>
    <h3>{t("Hear harmony","Escucha la armonía")}</h3>
    <p>{t("A chord sounds notes together. An arpeggio plays those same notes one at a time. Compare both with Do, Mi and Sol.","Un acorde suena con varias notas juntas. Un arpegio las toca una por una. Compara ambos con do, mi y sol.")}</p>
    <div className="mu-row"><button type="button" onClick={()=>play([[pitches[0],pitches[2],pitches[4]]],1)}>{t("C major chord","Acorde de do mayor")}</button>
    <button type="button" onClick={()=>play([0,2,4].map(i=>[pitches[i]]))}>{t("Arpeggio","Arpegio")}</button></div>
  </div>;
  if(mode===2)return <div className="mu-panel">
    <h3>{t("See sound in slow motion","Mira el sonido en cámara lenta")}</h3>
    <p>{t("A vibrating speaker pushes and pulls air. Follow the gold dots. They move back and forth while the disturbance travels onward.","Una bocina vibra y empuja el aire de ida y vuelta. Sigue los puntos dorados. Oscilan en su lugar mientras avanza la perturbación.")}</p>
    <Scope hz={hz} level={volume/100} voice={voice} es={es}/>
    <p>{t("Top · 10 milliseconds of signal. Below · a simplified model of air motion.","Arriba · 10 milisegundos de señal. Abajo · modelo simplificado del movimiento del aire.")}</p>
    <label>{t("Frequency","Frecuencia")} · {hz.toFixed(1)} Hz<input type="range" min={110} max={880} step={.01} value={hz} onChange={e=>tune(+e.target.value)}/></label>
    <label>{t("Amplitude","Amplitud")} · {volume}%<input type="range" min={5} max={100} value={volume} onChange={e=>level(+e.target.value)}/></label>
    <div className="mu-row"><button type="button" onClick={()=>play([[hz]],1)}>▶ {t("Hear it","Escuchar")}</button>
    <button type="button" onClick={()=>{const next=hz>440?hz/2:hz*2;play([[hz],[next]]);tune(next)}}>{hz>440?t("Octave down","Bajar octava"):t("Octave up","Subir octava")}</button></div>
    {tones}{keyboard}
    <p>{t("Hz counts vibrations per second. Double the frequency to go up an octave. More amplitude usually sounds louder. Switch tones to change timbre while keeping pitch fixed.","Los Hz cuentan vibraciones por segundo. Duplica la frecuencia para subir una octava. Mayor amplitud suele sonar más fuerte. Cambia el timbre sin cambiar la altura.")}</p>
    <p>{t("In air at about 20 °C, wavelength ≈ 343 ÷ frequency = ","En aire a unos 20 °C, longitud de onda ≈ 343 ÷ frecuencia = ")}{(343/hz).toFixed(2)} m</p>
  </div>;
  if(mode===3){
    const subjects=[t("Guitar","Guitarra"),t("Speaker","Bocina"),t("Dolphin","Delfín"),t("Bat","Murciélago")];
    const notes=[t("Pluck a string. It springs back, overshoots and vibrates. The guitar body helps move more air. Halving the vibrating length raises the pitch one octave at the same tension.","Al pulsar una cuerda, regresa, pasa de largo y vibra. La caja mueve más aire. A la misma tensión, reducir la longitud a la mitad sube una octava."),
    t("A changing electric current moves a coil in a magnetic field. The attached cone vibrates and makes pressure waves. A microphone can turn vibrations back into an electrical signal.","Una corriente variable mueve una bobina en un campo magnético. Su cono vibra y crea ondas de presión. Un micrófono convierte vibraciones en una señal eléctrica."),
    t("A dolphin sends clicks through water. Reflections help locate fish. Sonar uses the same principle to measure depth.","El delfín emite chasquidos en el agua. Los ecos le ayudan a localizar peces. El sonar usa el mismo principio para medir la profundidad."),
    t("Many bats use calls above our hearing range. A returning echo helps them locate insects in the dark. Our demo uses an audible pitch.","Muchos murciélagos emiten sonidos demasiado agudos para nosotros. El eco les ayuda a localizar insectos en la oscuridad. Aquí usamos un tono audible.")];
    const delay=echoSeconds(distance,scene===2);
    return <div className="mu-panel">
      <div className="mu-row">{subjects.map((name,i)=><button type="button" key={i} aria-pressed={scene===i} onClick={()=>show(i)}>{name}</button>)}</div>
      <div role="img" aria-label={subjects[scene]} className="mu-photo" style={{backgroundImage:"url("+artwork+")",backgroundPosition:(scene%2?100:0)+"% "+(scene>1?100:0)+"%"}}/>
      <p>{notes[scene]}</p>
      {scene<2?<button type="button" onClick={()=>scene===0?play([[220],[440]],.72):play([[440],[440]],.5)}>{scene===0?t("Full string → half string","Cuerda entera → mitad"):t("Hear two pulses","Escucha dos pulsos")}</button>:<>
      <label>{t("Target distance","Distancia al objeto")} · {distance} m<input type="range" min={1} max={150} value={distance} onChange={e=>move(+e.target.value)}/></label>
      <p>{t("Round trip","Ida y vuelta")} · {distance*2} m ÷ {scene===2?1500:343} m/s ≈ {(delay*1000).toFixed(1)} ms</p>
      <button type="button" onClick={()=>{
        const ping=renderNotes([[880]],.035,0,.55),gap=Math.round(delay*22050),out=new Float32Array(gap+ping.length);
        ping.forEach((x,i)=>{out[i]+=x;out[i+gap]+=.48*x});sound(out);
      }}>{t("Send pulse + hear echo","Enviar pulso y oír el eco")}</button>
      <p>{t("Very close echoes blend with the pulse. Keep the distance and switch animals to compare air and water. These are approximate sound speeds.","Los ecos cercanos se mezclan con el pulso. Mantén la distancia y cambia de animal para comparar el aire y el agua. Las velocidades son aproximadas.")}</p></>}
    </div>
  }
  const next=first+offset;
  return <div className="mu-panel">
    <h3>{t("Ear training","Entrena el oído")} · {round+1}/10 · {points} {t("points","puntos")}</h3>
    <p>{t("Listen to two notes. Did the second go up, go down or stay the same?","Escucha dos notas. ¿La segunda subió, bajó o quedó igual?")}</p>
    <button type="button" onClick={()=>{play([[pitches[first]],[pitches[next]]],.66);listen(true)}}>▶ {heard?t("Listen again","Otra vez"):t("Listen","Escuchar")}</button>
    <div className="mu-row">{[1,0,-1].map((d,i)=><button type="button" key={d} disabled={!heard||result===true} onClick={()=>{
      const ok=d===Math.sign(offset);mark(ok);if(ok)score(points+(tried?5:10));attempt(true);
    }}>{[t("Higher","Más aguda"),t("Same","Igual"),t("Lower","Más grave")][i]}</button>)}</div>
    {result!==null&&<p role="status">{result?keys[first]+" → "+keys[next]+" · "+pitches[first].toFixed(1)+" → "+pitches[next].toFixed(1)+" Hz":t("Try again. Listen for pitch, not loudness.","Inténtalo otra vez. Escucha la altura, no el volumen.")}</p>}
    {result&&<button type="button" onClick={()=>{
      const n=Math.floor(Math.random()*8);choose(n);jump(Math.floor(Math.random()*8)-n);
      if(round===9)score(0);go((round+1)%10);mark(null);attempt(false);listen(false);
    }}>{round===9?t("Play again","Otra ronda"):t("Next pair","Otro par")}</button>}
  </div>
}
