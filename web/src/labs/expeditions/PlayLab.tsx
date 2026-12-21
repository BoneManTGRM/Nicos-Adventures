import { useEffect, useState } from "react";
import { local } from "../../school/course";
import { Listen, useReader } from "../WordTools";
import { models, measure } from "./models";
import { Scene } from "./Scene";
import "./play.css";

// The first dial is the only one shown in the youngest mode.
// The second starts at its middle setting.
type Dial = [string, number[], string];
type Game = [string, string, string, boolean, Dial, Dial, string, string];
export const games: Game[] = [
  ["tower","🏙️ Tower~🏙️ Torre","Can your tower survive a shake?~¿Aguantará tu torre el temblor?",false,
    ["Base~Base",[5,15,30],"Slim|Medium|Wide~Angosta|Mediana|Ancha"],
    ["Height~Altura",[30,40,50],"Low|Tall|Taller~Baja|Alta|Más alta"],
    "A wider base helps the tower stay up.~Una base más ancha evita que se caiga.",
    "Stack three blocks. Turn them on their wide sides. Which stack tips more easily?~Apila tres bloques. Ponlos sobre su lado ancho. ¿Cuál torre se cae más fácil?"],
  ["bridge","🌉 Bridge~🌉 Puente","Keep the box from dipping too low!~¡Que la caja no baje tanto!",false,
    ["Beam~Viga",[10,20,40],"Thin|Medium|Thick~Delgada|Mediana|Gruesa"],
    ["River~Río",[4,8,6],"Narrow|Wide|Medium~Angosto|Ancho|Mediano"],
    "A thicker beam bends less.~Una viga más gruesa se dobla menos.",
    "Lay paper across two books. Add a toy. Fold the paper like a fan and try again.~Pon papel entre dos libros. Agrega un juguete. Dobla el papel como abanico y repite."],
  ["orbit","🪐 Planet~🪐 Planeta","Make one lap last 4 years!~¡Haz que una vuelta dure 4 años!",false,
    ["Path~Camino",[2,4,8],"Near|Middle|Far~Cerca|Medio|Lejos"],
    ["Star~Estrella",[1,4,2],"Light|Heavy|Medium~Ligera|Pesada|Mediana"],
    "Farther planets take longer to go around.~Los planetas más lejanos tardan más en dar la vuelta.",
    "Draw two circles around a dot. Trace each with a finger at the same speed. Which takes longer?~Dibuja dos círculos alrededor de un punto. Recórrelos con el dedo a la misma velocidad. ¿Cuál tarda más?"],
  ["lever","⚖️ Lift~⚖️ Palanca","Push down to lift the box!~¡Empuja para levantar la caja!",true,
    ["Where to push~Dónde empujar",[3,6,12],"Near|Middle|Far~Cerca|Medio|Lejos"],
    ["Box position~Posición de la caja",[2,3,4],"Near|Middle|Far~Cerca|Medio|Lejos"],
    "Push farther from the middle to lift more easily.~Cuesta menos empujar lejos del apoyo.",
    "Balance a ruler on an eraser. Lift a paper ball by pressing near and far from the eraser.~Equilibra una regla sobre una goma. Levanta una bolita de papel empujando cerca y lejos de la goma."],
  ["pulley","🏗️ Crane~🏗️ Grúa","Pull the treasure out of the harbor!~¡Saca el tesoro del puerto!",false,
    ["Rope supports~Tramos de cuerda",[1,5,3],"1|5|3~1|5|3"],
    ["Treasure~Tesoro",[60,100,120],"Light|Heavy|Heavier~Ligero|Pesado|Más pesado"],
    "More ropes share the weight. Each pulls less.~Más cuerdas se reparten el peso. Cada una carga menos.",
    "Hold a book with one hand. Now share the weight with both hands.~Sostén un libro con una mano. Ahora reparte el peso entre las dos."],
  ["gear","⚙️ Gears~⚙️ Engranes","Make the right wheel spin twice as fast!~¡Haz que la rueda derecha gire al doble!",false,
    ["Right wheel~Rueda derecha",[10,20,40],"Tiny|Medium|Big~Chica|Mediana|Grande"],
    ["Left wheel~Rueda izquierda",[10,20,40],"Tiny|Medium|Big~Chica|Mediana|Grande"],
    "A smaller right wheel spins faster.~Una rueda derecha más chica gira más rápido.",
    "Roll two different lids the same distance. Which turns more times?~Rueda dos tapas de distinto tamaño la misma distancia. ¿Cuál da más vueltas?"],
  ["grid","☀️ Solar~☀️ Sol","Power all ten homes!~¡Dale luz a diez casas!",true,
    ["Panels~Paneles",[2,6,12],"2|6|12~2|6|12"],
    ["Hours of sun~Horas de sol",[3,4,6],"3|4|6~3|4|6"],
    "More panels catch more sunlight.~Más paneles captan más luz del sol.",
    "Cover half of a sunny sheet with a book. How much paper still catches light?~Tapa la mitad de una hoja al sol con un libro. ¿Cuánto papel recibe luz?"],
  ["wind","🌬️ Wind~🌬️ Viento","Make enough power for the lighthouse!~¡Genera energía para el faro!",false,
    ["Blades~Aspas",[2,6,12],"Short|Medium|Long~Cortas|Medianas|Largas"],
    ["Wind~Viento",[5,6,8],"Soft|Steady|Strong~Suave|Medio|Fuerte"],
    "Longer blades catch wind over a bigger area.~Las aspas largas captan viento en un área mayor.",
    "Wave a small paper fan, then a big one. Which moves more air?~Agita un abanico de papel chico y luego uno grande. ¿Cuál mueve más aire?"],
  ["motor","🧲 Motor~🧲 Motor","Give the motor a big twist!~¡Dale un giro fuerte al motor!",true,
    ["Wire loops~Vueltas de alambre",[4,12,8],"4|12|8~4|12|8"],
    ["Magnet~Imán",[40,80,100],"Soft|Strong|Super~Débil|Fuerte|Súper"],
    "More loops give a stronger twist.~Más vueltas dan un giro más fuerte.",
    "Twist a washcloth gently, then harder. Feel the difference in your hands.~Tuerce una toalla pequeña con poca fuerza y luego con más. Siente la diferencia."],
  ["circuit","💡 Signal~💡 Señal","Light the signal just right!~¡Dale a la señal el brillo justo!",true,
    ["Battery push~Empuje de la pila",[1,3,6],"Low|Medium|High~Bajo|Medio|Alto"],
    ["Resistance~Resistencia",[100,200,400],"Low|Medium|High~Baja|Media|Alta"],
    "More push sends more current through the same path.~Más empuje manda más corriente por el mismo camino.",
    "Trace a loop with your finger. Leave a gap. Can you finish without crossing it?~Traza un círculo con el dedo. Deja un hueco. ¿Puedes completar la vuelta sin cruzarlo?"]
];

export function PlayLab({es,open}:{es:boolean;open:(id:string)=>void}) {
  const t = (s:string) => local(s,es);
  const [age,level] = useState(0);
  const [index,pick] = useState(0);
  const [wins,mark] = useState<string[]>([]);
  const [id,title] = games[index];
  return <div className="kit">
    <div className="kit-row">
      <strong>{t("Build & play~Construye y juega")}</strong>
      <span>⭐ {wins.length}/{games.length}</span>
      <select aria-label={t("Age~Edad")} value={age} onChange={e=>level(+e.target.value)}>
        {[t("5–7 · Play~5–7 · Juega"),t("8–10 · Explore~8–10 · Explora"),t("11+ · Design~11+ · Diseña")].map((label,i)=>
          <option key={i} value={i}>{label}</option>)}
      </select>
    </div>
    <div className="kit-row">
      <button aria-label={t("Previous~Anterior")} onClick={()=>pick((index+games.length-1)%games.length)}>←</button>
      <select aria-label={t("Experiment~Experimento")} value={index} onChange={e=>pick(+e.target.value)}>
        {games.map(([key,label],i)=><option key={key} value={i}>{wins.includes(key)?"★ ":""}{t(label)}</option>)}
      </select>
      <button aria-label={t("Next~Siguiente")} onClick={()=>pick((index+1)%games.length)}>→</button>
    </div>
    {age===2 ? <button className="kit-go" onClick={()=>open(id)}>{t(title)} · {t("Open full workbench~Abrir taller completo")} →</button> :
      <Trial key={id+age+String(es)} es={es} game={games[index]} explore={age===1}
        win={()=>{if(!wins.includes(id)) mark([...wins,id])}} next={()=>pick((index+1)%games.length)}/>}
  </div>;
}

function Trial({game,es,explore,win,next}:{game:Game;es:boolean;explore:boolean;win:()=>void;next:()=>void}) {
  const t = (s:string)=>local(s,es);
  const reader = useReader(es);
  const [id,,goal,first,x,y,why,home] = game;
  const s = models.find(m=>m.id===id)!;
  const [i,setI] = useState(0), [j,setJ] = useState(1);
  const [run,start] = useState<number|null>(null);
  const [last,remember] = useState("");
  const [previous,compare] = useState("");
  const [a,b] = first?[x[1][i],y[1][j]]:[y[1][j],x[1][i]];
  const v = measure(s,a,b);
  const ok = s.pass(a,b,v);
  const busy = run!==null && run<1;
  useEffect(()=>{
    if(!busy) return;
    const begin = performance.now();
    let frame = 0;
    function tick(now:number){
      const f = Math.min(1,Math.max(0,(now-begin)/1600));
      start(f);
      if(f<1) frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
    return ()=>cancelAnimationFrame(frame);
  },[busy]);
  useEffect(()=>{
    if(run===1 && ok) win();
  },[run,ok,win]);
  const constraint = id==="tower" && a<40 ? "Build at least as high as Tall.~Usa una torre alta o más alta." :
    id==="bridge" && a<8 ? "Cross the wide river.~Cruza el río ancho." :
    id==="lever" && b<3 ? "Move the box away from the middle pivot.~Aleja la caja del apoyo central." :
    id==="pulley" && a<100 ? "Pick a heavier treasure.~Elige un tesoro más pesado." :
    id==="grid" && b>4 ? "Use at most 4 hours of sun.~Usa 4 horas de sol o menos." :
    id==="wind" && a>6 ? "Try a gentler wind.~Prueba con menos viento." : "";
  const result = t(constraint || (ok?"★ You did it!~★ ¡Lo lograste!":
    id==="gear" && v>120 || id==="orbit" && v<4 ? "Too fast!~¡Muy rápido!":
    id==="gear" || id==="orbit" ? "Too slow!~¡Muy lento!":
    id==="circuit" ? v>15?"Too bright!~¡Mucho brillo!":"Too dim!~¡Poca luz!":
    id==="tower" && v<0.6?"Wobble!~¡Se tambalea!":
    id==="bridge" && v>1?"Too much bend!~¡Se dobla mucho!":
    "Try another design!~¡Prueba otro diseño!"));
  const label = (d:Dial,n:number)=>t(d[2]).split("|")[n];
  const values = label(x,i)+(explore?" · "+label(y,j):"");
  const score = v+" "+t(s.unit);
  const showNumber = explore || id==="orbit";
  function test(){
    reader.stop();
    compare(last);
    remember(values+" → "+(showNumber?score:result));
    start(matchMedia("(prefers-reduced-motion: reduce)").matches?1:0);

  }
  function dial(d:Dial,n:number,set:(k:number)=>void){
    return <div className="kit-dial">
      <strong>{t(d[0])}</strong>
      <div className="kit-row">{t(d[2]).split("|").map((name,k)=>
        <button key={k} disabled={busy} aria-pressed={n===k} onClick={()=>{reader.stop();start(null);set(k)}}>
          <span aria-hidden="true" style={{width:(15+35*d[1][k]/Math.max(...d[1]))+"%"}}/>{name}
        </button>)}</div>
    </div>;
  }
  const message = run===1?result+" "+t(why):t(goal);
  return <>
    <div className="kit-row"><b>{t(goal)}</b><Listen es={es} reader={reader} lines={[message,t(x[0]),...t(x[2]).split("|"),...(explore?[t(y[0]),...t(y[2]).split("|")]:[])]}/></div>
    <div className="kit-body">
      <div className="kit-stage">
        <Scene s={s} a={a} b={b} trial={run??0}/>
        {run===1 && ok && <div className="kit-stars" aria-hidden="true">✨ ⭐ ✨</div>}
      </div>
      <div>
        {dial(x,i,setI)}
        {explore && dial(y,j,setJ)}
        <button className="kit-go" disabled={busy} onClick={test}>
          {busy?t("Testing…~Probando…"):run===1?t("↻ Test again~↻ Probar otra vez"):t("▶ Test it!~▶ ¡A probar!")}
        </button>
      </div>
    </div>
    <div role="status">{run===1 && <>
      <p><strong>{result}</strong> {t(why)}</p>
      {ok && <button onClick={next}>{t("Next experiment →~Siguiente experimento →")}</button>}
      {showNumber && <p>{values} → {score}</p>}
      {previous && <p>{t("Last time~Antes")} · {previous}</p>}
    </>}</div>
    {explore && constraint && run!==1 && <p>{t(constraint)}</p>}
    {explore && <details><summary>{t("See the numbers~Ver los números")}</summary>
      <p>{t(s.a[0])} · {a} / {t(s.b[0])} · {b}</p><p>{t(s.brief)}</p></details>}
    <details><summary>{t("Try it at home~Pruébalo en casa")}</summary><p>{t(home)}</p></details>
  </>;
}
