import { memo, useEffect, useId, useState } from "react";
import "./gravity.css";

const worlds = [
  { en: "Earth", es: "Tierra", g: 9.81, sky: ["#48c9fa", "#fff7bd"], ground: "#19776c" },
  { en: "Moon", es: "Luna", g: 1.62, sky: ["#101c4d", "#6257bc"], ground: "#6c76ad" },
  { en: "Mars", es: "Marte", g: 3.71, sky: ["#e46a6a", "#ffdd8a"], ground: "#aa3f3f" },
];
const groundY = 256;
const step = 21; // ViewBox units per meter, shared between both worlds.
const impactTime = (height: number, g: number) => Math.sqrt(2 * height / g);

// All worlds have the same idealized springy floor. At each impact the ball
// rebounds at 60% of the incoming speed, so the flight time also scales by 0.6.
function flight(height: number, g: number, time: number) {
  const hit = impactTime(height, g);
  if (time < hit) return { altitude: height - g * time * time / 2, sinceHit: Infinity };
  let remaining = time - hit;
  for (let rise = hit * .6; rise > .04; rise *= .6) {
    if (remaining < rise * 2) {
      return { altitude: g * remaining * (rise - remaining / 2), sinceHit: remaining };
    }
    remaining -= 2 * rise;
  }
  return { altitude: 0, sinceHit: Infinity };
}

function Earth() {
  return <>
    <circle cx="174" cy="49" r="38" fill="#fffcd6" opacity=".3"/>
    <circle cx="174" cy="49" r="24" fill="#ffdc58" stroke="#fff8cb" strokeWidth="4"/>
    <path fill="#fff" d="M-5 79v-9q5-9 12-7a18 18 0 0 1 36 1q18-6 21 11h9q6 0 6 4ZM136 112q0-7 14-7 2-15 19-12 14-32 38-9l14 4v24Z"/>
    <path d="M30 98q7 1 9 6 2-6 9-8m-27 20q4 0 6 4 3-5 7-5" stroke="#296095" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
    <path d="M0 175 35 147 71 180 106 159 125 164 172 124 221 169V265H0" fill="#6db4be"/>
    <path d="M0 197 32 170 49 162 72 132 84 133 95 140 124 175 168 203V255H0" fill="#5269a0"/>
    <path d="m72 132 12 1 11 7 29 35-33-15-16 3-13-9-30 16 17-8Z" fill="#fff"/>
    <path d="m-4 190 36-20 30-16-14 19-14 2-13 18Zm77-28 18-2 33 15-4 5-12-2-8 6Z" fill="#7d94c3"/>
    <path d="M0 182Q30 180 72 199T216 172V260H0Z" fill="#369993"/>
    <path d="M0 198Q72 220 150 193T216 185V260H0Z" fill="#7dc759"/>
    {[[-3,176,1.1],[31,195,.69],[174,195,.66],[200,161,1.22]].map(([x,y,s]) =>
      <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
        <path fill="#125458" d="M-4 72V56H-25l12-17h-7l12-17h-5L0 0l13 22H8l12 17h-7l12 17H4v16Z"/>
        <path fill="#268a68" d="M0 0v47l-18 3 11-15h-6l11-17h-7Z"/>
      </g>
    )}
    <path fill="#23ab77" d="M0 223q55 13 100 6t116-8v48H0Z"/>
    <path fill="#9ae260" d="M0 234q70-8 124 5t92-4v32H0Z"/>
    <path fill="none" stroke="#449554" strokeWidth="3" d="m25 235 4 4 6-8m109 7 4 4 4-5m12 8 3 3 3-4"/>
  </>;
}

function Moon() {
  return <>
    {[[46,59],[19,27],[77,32],[23,149],[141,83],[178,122],[153,25],[209,83],[60,153],[22,92],[195,158],[129,134],[81,106],[144,167]].map(([x,y],i) =>
      i % 3 ? <circle key={i} cx={x} cy={y} r={i%2 ? 1.4 : 2} fill="#fffbda"/> :
        <path key={i} transform={`translate(${x} ${y})`} d="M0-8 2-2 6 0 2 2 0 8-2 2-6 0-2-2Z" fill="#ffe899"/>
    )}
    <circle cx="171" cy="56" r="39" fill="#45deff" opacity=".14"/>
    <circle cx="171" cy="56" r="29" fill="#44caf7" stroke="#a9f6ff" strokeWidth="2"/>
    <path fill="#84de71" d="M144 47q5-12 18-17l9 6-4 6 2 5-13 4 3 9-8-2Zm27 26-8-7 6-7 8 2 9-9 12-2q2 20-19 31l-8-4Z"/>
    <path fill="#23378c" opacity=".45" d="M157 31a28 28 0 0 1 27 50q19-49-27-50"/>
    <path d="M-5 185 20 161 37 162 62 187 97 192 141 163 174 156 216 180V260H0Z" fill="#7574ae"/>
    <path d="m0 202 79-22 48 10 55-28 34 25v69H0Z" fill="#a4a9e2"/>
    <path fill="#d6d9fa" d="M0 202q70-20 132 0t84-1v59H0Z"/>
    <path d="M0 204q47-16 116-5l-73 6-43 16Zm146 8q23 9 70-3v35Z" fill="#b2bbe6"/>
    {[[36,210,18],[170,239,29],[10,245,33],[73,225,8],[203,218,9]].map(([x,y,rx]) =>
      <g key={x}>
        <ellipse cx={x} cy={y+3} rx={rx+3} ry={rx*.3} fill="#fff"/>
        <ellipse cx={x} cy={y} rx={rx} ry={rx*.27} fill="#777ab3"/>
        <ellipse cx={x+2} cy={y+2} rx={rx*.85} ry={rx*.2} fill="#a6ade0"/>
      </g>
    )}
    <path stroke="#626397" strokeWidth="4" d="M45 232v-84"/>
    <path fill="#ff6c51" d="M47 150q13-8 34 1l-6 10 5 10q-21-9-33-1Z"/>
    <path fill="#fff6ba" d="m60 151 2 5 6 1-4 4 1 5-5-3-5 3 1-5-4-4 6-1Z"/>
  </>;
}

function Mars() {
  return <>
    <circle cx="47" cy="56" r="32" fill="#ffda96" opacity=".4"/>
    <circle cx="47" cy="56" r="19" fill="#fffae3"/>
    <path d="M142 68h45M20 86h38M154 77h62M0 95h37" stroke="#ffdda1" strokeWidth="5" strokeLinecap="round"/>
    <path fill="#db7660" d="M0 158 26 151 71 141 95 139 122 149 193 164 218 160V270H0Z"/>
    <path fill="#b9534d" d="M0 132h23l5 13 12 4 9 36 55 24 38-24 9-35 14-2 4-27h37l10 51v98H0Z"/>
    <path fill="#ef8554" d="M0 132h23l5 13 12 4 9 36 55 24-51-7-32-39-15-3Zm142 53 9-35 14-2 4-27h30l-17 7-3 31-10 1-11 26-44 20Z"/>
    <path fill="#ffb662" d="M0 202Q106 171 216 198v65H0Z"/>
    <path d="M0 208Q70 189 160 208t56 0v51H0Z" fill="#ef8550"/>
    <path d="M0 227q49 11 86 0t130-4v36H0Z" fill="#ffab59"/>
    <path fill="#af463b" d="m-2 229 9-17 26 1 10 12 10 6H0Zm158 12 6-20 15-9 18 3 17 9 6 16Z"/>
    <path fill="#d35e43" d="m-2 227 9-15 26 1-18 7-4 7Zm158 14 6-20 15-9 18 3-22 10-9 15ZM46 248l6-6 8 2 2 5Z"/>
  </>;
}

const Landscape = memo(function Landscape({ world }: { world: number }) {
  const id = useId();
  const { sky, ground } = worlds[world];
  return <>
    <defs>
      <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
        <stop stopColor={sky[0]}/><stop offset=".78" stopColor={sky[1]}/>
      </linearGradient>
    </defs>
    <rect width="216" height="276" fill={`url(#${id})`}/>
    {world === 0 ? <Earth/> : world === 1 ? <Moon/> : <Mars/>}
    <path d="M0 256h216v20H0Z" fill={ground}/>
    <path d="M0 256h216" stroke="#162642" strokeWidth="4"/>
    <path d="M-10 276 6 260m8 16 16-16m8 16 16-16m8 16 16-16m8 16 16-16m8 16 16-16m8 16 16-16m8 16 16-16m8 16 16-16m8 16 16-16" stroke="#fff" strokeWidth="9" opacity=".2"/>
    <rect x="-8" y="24" width="30" height="239" fill="#152643" opacity=".82" rx="9"/>
    {Array.from({ length: 11 }, (_, i) => <path key={i} stroke="#fffaf0" strokeWidth={i%5 ? 2 : 3} d={`M0 ${groundY - step*i}h${i%5 ? 9 : 16}`}/>)}
  </>;
});

function Scene({ world, height, time }: { world: number; height: number; time: number }) {
  const { altitude, sinceHit } = flight(height, worlds[world].g, time);
  const line = groundY - height * step;
  const y = groundY - altitude * step;
  return (
    <svg aria-hidden="true" viewBox="0 0 216 276">
      <Landscape world={world}/>
      <path stroke="#fff" strokeWidth="3" strokeDasharray="6 6" d={`M22 ${line}h90`}/>
      <path fill="#ffbe37" stroke="#172643" strokeWidth="2" d={`M7 ${line-7}h13l8 7-8 7H7Z`}/>
      <ellipse cx="110" cy="255" rx={21+altitude} ry="5" fill="#0c2046" opacity={.55/(1+altitude*.3)}/>
      {sinceHit < .24 && <path d="m-26 0-14-1m17-11-11-7m60 18 14-1m-17-10 11-7" transform={`translate(110 249) scale(${1+sinceHit*2})`} stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity={1-sinceHit/.24}/>}
      <g transform={`translate(110 ${y-20})`}>
        <circle r="20" fill="#d7fa30"/>
        <path d="M-18-9q5 16 20 15T19-6A20 20 0 0 1-18-9" fill="#94cb21"/>
        <path d="M-19-6Q1-9-3-20M6 19Q1 2 20 1" stroke="#fff" strokeWidth="3.5" fill="none"/>
        <ellipse cx="5" cy="-10" rx="5" ry="3" fill="#fff" opacity=".55"/>
        <circle r="20" fill="none" stroke="#162642" strokeWidth="3"/>
      </g>
    </svg>
  );
}

export default function Gravity({ es }: { es: boolean }) {
  const [pair, setPair] = useState([0, 1]);
  const [height, setHeight] = useState(7);
  const [start, setStart] = useState<number | null>(null);
  const [time, setTime] = useState(0);
  const [left, right] = pair.map(i => worlds[i]);
  const lang = es ? "es" : "en";
  const lastHit = impactTime(height, Math.min(left.g, right.g));
  const first = left.g > right.g ? left : right;
  const landed = time >= lastHit;

  useEffect(() => {
    if (start === null) return;
    let frame: number;
    const tick = (now: number) => {
      const seconds = Math.max(0, now - start) / 1000;
      setTime(seconds);
      // Rebound flight times form a geometric series. Both balls rest by 4t.
      if (seconds < lastHit * 4) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [start, lastHit]);

  const reset = () => {
    setStart(null);
    setTime(0);
  };
  const drop = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setStart(null);
      setTime(lastHit * 4);
    } else {
      setTime(0);
      setStart(performance.now());
    }
  };
  const status = !time
    ? es ? "¿Qué pelota tocará el suelo primero?" : "Which ball will land first?"
    : !landed
      ? es ? "¡Fíjate en los relojes!" : "Watch the clocks!"
      : left === right
        ? es ? "¡Al mismo tiempo! La gravedad es igual." : "Together! Both feel the same gravity."
        : es ? `¡Primero en ${first.en === "Mars" ? "" : "la "}${first.es}! Ahí la gravedad es más fuerte.` : `${first.en} first! Gravity pulls harder there.`;

  return (
    <div className="nl-gravity">
      <div className="nl-gravity-layout">
        <div className="nl-gravity-scenes">
          {pair.map((index, side) => {
            const hit = impactTime(height, worlds[index].g);
            return (
              <div key={side} className="nl-gravity-window">
                <div className="nl-gravity-choice">
                  <select value={index}
                    aria-label={es ? (side ? "Lugar derecho" : "Lugar izquierdo") : (side ? "Right world" : "Left world")}
                    onChange={event => {
                      reset();
                      setPair(pair.map((old, i) => side === i ? Number(event.target.value) : old));
                    }}>
                    {worlds.map((planet, i) => <option key={planet.en} value={i}>{planet[lang]}</option>)}
                  </select>
                  <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m4 7 6 6 6-6" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/></svg>
                </div>
                <Scene world={index} time={time} height={height}/>
                <div className="nl-gravity-clock" data-landed={time >= hit}>
                  <svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" fill="none">
                    <circle cx="12" cy="14" r="8.5"/>
                    <path d="M10 2h4M12 2v3M18 8l2-2m-8 4v4l3 1"/>
                  </svg>
                  {Math.min(hit, time).toFixed(2)} s
                </div>
              </div>
            );
          })}
        </div>
        <div className="nl-gravity-controls">
          <div role="status">
            {status}
            {landed && <span className="nl-gravity-summary"> {pair.map(i =>
              `${worlds[i][lang]} ${impactTime(height, worlds[i].g).toFixed(2)} s`
            ).join(", ")}</span>}
          </div>
          <label>
            <span>{es ? "Altura" : "Height"} <b>{height} m</b></span>
            <input type="range" min="1" max="10" step="1" value={height} aria-valuetext={`${height} m`}
              onChange={event => { reset(); setHeight(Number(event.target.value)); }}/>
          </label>
          <div className="nl-gravity-actions">
            <button className="nl-gravity-drop" type="button" onClick={drop}>
              <svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" fill="none" strokeWidth="3">
                <path d="M12 2v14m-6-6 6 6 6-6M4 21h16"/>
              </svg>
              {es ? "Soltar las dos" : "Drop both"}
            </button>
            <button className="nl-gravity-reset" type="button" onClick={reset} aria-label={es ? "Volver a subir las pelotas" : "Lift both balls back up"}>
              <svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" fill="none" strokeWidth="2.5">
                <path d="M3 4v6h6m-6 0a9 9 0 1 1 2 8"/>
              </svg>
            </button>
          </div>
          <p>{es ? "Cambia de lugar tocando los nombres. Cada reloj se detiene al primer rebote." : "Tap the names to switch worlds. Each clock stops at the first bounce."}</p>
          <details>
            <summary>{es ? "¿Cómo funciona?" : "How does it work?"}</summary>
            <p>{es
              ? "La gravedad jala la pelota hacia abajo. En esta prueba simulada usamos el mismo piso elástico y no hay aire que frene la caída."
              : "Gravity pulls the ball down. This model uses the same springy floor everywhere and no air to slow the fall."}</p>
            <ul>{worlds.map(place => <li key={place.en}>{place[lang]} · {place.g} m/s²</li>)}</ul>
          </details>
        </div>
      </div>
    </div>
  );
}
