import { useId, useState, type CSSProperties } from "react";
import "./light.css";

type RGB = [number, number, number];
const channels = [
  ["Red", "Rojo", "#ff5658"],
  ["Green", "Verde", "#29d887"],
  ["Blue", "Azul", "#4894ff"],
];
const presets: RGB[] = [[255,255,0], [0,255,255], [255,0,255], [255,255,255], [0,0,0]];
const hex = (rgb:RGB) => "#" + rgb.map(value=>value.toString(16).padStart(2,"0")).join("").toUpperCase();

// Match a friendly color name to hue. Very dim and nearly neutral mixes
// need separate names because their hue is hard to distinguish.
function colorName([r,g,b]: RGB, es: boolean) {
  const max = Math.max(r,g,b);
  const min = Math.min(r,g,b);
  const delta = max-min;
  if (max < 12) return es?"Negro":"Black";
  if (delta < 12) {
    if (max > 243) return es?"Blanco":"White";
    return es?"Gris":"Gray";
  }
  const hue = (360 + 60 * (max===r ? (g-b)/delta : max===g ? 2+(b-r)/delta : 4+(r-g)/delta))%360;
  if (hue < 16 || hue >= 342) return min>110 ? (es?"Rosa":"Pink") : channels[0][+es];
  if (hue < 46) return es?"Naranja":"Orange";
  if (hue < 72) return es?"Amarillo":"Yellow";
  if (hue < 95) return es?"Verde lima":"Lime";
  if (hue < 151) return channels[1][+es];
  if (hue < 170) return es?"Turquesa":"Turquoise";
  if (hue < 195) return es?"Cian":"Cyan";
  if (hue < 217) return es?"Azul cielo":"Sky blue";
  if (hue < 253) return channels[2][+es];
  if (hue < 286) return es?"Morado":"Purple";
  if (hue < 318) return "Magenta";
  return es?"Rosa":"Pink";
}

function discovery([r,g,b]:RGB, es:boolean) {
  if (!(r||g||b)) return es?"¡A oscuras! Toca un foco para encenderlo.":"Lights out! Tap a bulb to switch it on.";
  if (r===g && g===b) return r===255
    ? (es?"¡Los tres focos al máximo dan luz blanca!":"Three bulbs at full power make white light!")
    : (es?"Las tres luces al mismo nivel forman gris. Súbelas al máximo.":"Equal, dim lights make gray. Try all three at full power.");
  if (r===g && !b) return es?"¡La luz roja y la verde juntas dan amarillo!":"Red and green light together make yellow!";
  if (g===b && !r) return es?"¡La luz verde y la azul juntas dan cian!":"Green and blue light together make cyan!";
  if (r===b && !g) return es?"¡La luz roja y la azul juntas dan magenta!":"Red and blue light together make magenta!";
  if (!g && !b) return es?"¿Qué pasa si enciendes también el foco verde?":"What if you switch on the green bulb too?";
  if (!r || !b) return es?"¿Puedes hacer blanco con los tres focos?":"Can you make white with all three bulbs?";
  return es?"Aquí mezclas luz. ¿Qué pasa si apagas el foco azul?":"You’re mixing light. What if you switch off the blue bulb?";
}

function Flask({rgb}: {rgb:RGB}) {
  const id = "glow-" + useId().replace(/[^\w-]/g,"");
  const paint = (name:string) => `url(#${id}-${name})`;
  const color = hex(rgb);
  const power = Math.max(...rgb)/255;
  const glass = "M187 51V93C71 126 91 292 220 292S369 126 253 93V51Z";
  return <svg className="nl-flask" viewBox="0 0 440 340" width="440" height="340" aria-hidden="true">
    <defs>
      <linearGradient id={id+"-sky"} x2="0" y2="1">
        <stop stopColor="#101331"/><stop offset="1" stopColor="#332564"/>
      </linearGradient>
      <linearGradient id={id+"-steel"} x2="0" y2="1">
        <stop stopColor="#adacd4"/><stop offset=".16" stopColor="#7872aa"/>
        <stop offset=".3" stopColor="#434578"/><stop offset=".82" stopColor="#232444"/><stop offset="1" stopColor="#181934"/>
      </linearGradient>
      <radialGradient id={id+"-glow"}>
        <stop stopColor={color} stopOpacity=".95"/><stop offset="1" stopColor={color} stopOpacity="0"/>
      </radialGradient>
      <radialGradient id={id+"-liquid"} cx=".5" cy=".22" r=".8">
        <stop stopColor={color}/><stop offset=".67" stopColor={color}/>
        <stop offset="1" stopColor="#101331"/>
      </radialGradient>
      <linearGradient id={id+"-glass"}>
        <stop stopColor="#d9f7ff" stopOpacity=".64"/><stop offset=".08" stopColor="#d9f7ff" stopOpacity=".2"/>
        <stop offset=".4" stopColor="white" stopOpacity="0"/><stop offset=".6" stopColor="white" stopOpacity="0"/>
        <stop offset=".95" stopColor="#d9f7ff" stopOpacity=".26"/><stop offset="1" stopColor="#d9f7ff" stopOpacity=".8"/>
      </linearGradient>
      <clipPath id={id+"-inside"}><path d={glass} transform="translate(220 190) scale(.94) translate(-220 -190)"/></clipPath>
    </defs>
    <rect width="440" height="340" fill={paint("sky")}/>
    {Array.from({length:42}, (_,i)=><circle key={i} cx={(i*103)%431+5} cy={(i*i*11)%277+5} r={i%3===0?1.8:1} fill="#fff" opacity=".48"/>)}
    <g fill="none" stroke="#968dff" opacity=".25" strokeWidth="2">
      <circle cx="220" cy="171" r="148" strokeDasharray="10 7"/>
      <circle cx="220" cy="171" r="157"/>
      <ellipse cx="220" cy="171" rx="214" ry="74" transform="rotate(-22 220 171)"/>
    </g>
    <ellipse cx="220" cy="190" rx="220" ry="192" fill={paint("glow")} opacity={power*.82}/>
    {[[64,87,1],[95,51,.5],[363,58,1.3],[391,192,.76],[47,219,.8],[345,238,.56]].map(([x,y,k])=>
      <path key={x} transform={`translate(${x} ${y}) scale(${k})`} fill={x%2?"#ffed98":"#fff"}
        d="M0 -15Q2 -2 12 0Q2 2 0 15Q-2 2 -12 0Q-2 -2 0 -15"/>)}
    <ellipse cx="220" cy="308" rx="168" ry="17" fill="#11112b" opacity=".72"/>
    <rect x="99" y="268" width="242" height="44" rx="18" fill={paint("steel")} stroke="#0e1027" strokeWidth="4"/>
    <ellipse cx="220" cy="274" rx="116" ry="18" fill="#141932" stroke="#8078bc" strokeWidth="4"/>
    <ellipse cx="220" cy="274" rx="104" ry="13" fill={color} opacity=".8"/>
    <path d="M190 57L185 22Q185 17 191 17H249Q255 17 255 22L250 57Z" fill="#ea9053" stroke="#5a3455" strokeWidth="4"/>
    <rect x="185" y="18" width="70" height="9" rx="4.5" fill="#ffdb8a"/>
    <path d="M200 30v5m13 5v3m23 -13v8" stroke="#af5c47" strokeWidth="5" strokeLinecap="round"/>
    <path d={glass} fill="#131a44" stroke="#b3dbff" strokeWidth="4"/>
    <g clipPath={paint("inside")}>
      <circle cx="220" cy="165" r="128" fill={paint("glow")} opacity=".58"/>
      <path d="M92 146Q146 126 220 143T349 133V311H92Z" fill={paint("liquid")}/>
      <path d="M99 144Q146 126 220 143T349 133" stroke={color} strokeWidth="10" fill="none"/>
      <path d="M99 144Q146 126 220 143T349 133" stroke="#fff" opacity=".6" strokeWidth="4" fill="none"/>
      {[[170,218,9],[187,254,4],[237,236,13],[267,194,7],[209,199,6],[135,185,5],[291,232,9],[201,269,8],[247,160,4],[221,103,9],[185,129,5],[253,121,4]].map(([x,y,r],i)=>
        <g key={x} className="nl-bubble" style={{animationDelay:-i*.4+"s"}} opacity={power}>
          <circle cx={x} cy={y} r={r} fill={color} stroke="#162642" strokeOpacity=".28" strokeWidth="2"/>
          <circle cx={x} cy={y} r={r*.85} fill="#fff" fillOpacity=".25" stroke="#fff" strokeOpacity=".68" strokeWidth="1.5"/>
          <circle cx={x-r*.27} cy={y-r*.33} r={r*.24} fill="white"/>
        </g>)}
    </g>
    <path d={glass} fill={paint("glass")}/>
    <rect x="174" y="45" width="92" height="17" rx="8.5" fill="#a5d8ff" stroke="#eefbff" strokeWidth="3"/>
    <path d="M185 51h26m-13 20v17M161 124q-20 16-24 37m-3 17v6" stroke="#fff" strokeWidth="8" strokeLinecap="round" fill="none" opacity=".86"/>
    <path d="M292 229Q271 263 239 265" stroke="#fff" strokeWidth="5" strokeLinecap="round" fill="none" opacity=".4"/>
    {rgb.map((value,i)=><circle key={i} cx={194+i*26} cy="301" r="6" fill={channels[i][2]} fillOpacity={value/255} stroke="#111735" strokeWidth="2"/>)}
  </svg>;
}

export default function Light({es}:{es:boolean}) {
  const [rgb,setRGB] = useState<RGB>([0,255,255]);
  function change(index:number, value:number) {
    const next:RGB = [...rgb];
    next[index] = value;
    setRGB(next);
  }
  return <div className="nl-light">
    <div className="nl-light-stage">
      <Flask rgb={rgb}/>
      <div className="nl-light-readout" role="status">
        <span aria-hidden="true" style={{background:hex(rgb)}}/>
        <strong>{colorName(rgb,es)}</strong>
        <code>{hex(rgb)}</code>
      </div>
    </div>
    <div className="nl-light-panel">
      {rgb.map((value,i)=>{
        const name = channels[i][+es];
        return <div className="nl-light-channel" key={i} style={{"--lamp":channels[i][2]} as CSSProperties}>
          <button type="button" aria-label={es?"Foco · "+name:name+" lamp"} aria-pressed={value>0} onClick={()=>change(i,value?0:255)}>
            <svg width="32" height="36" viewBox="0 0 32 36" aria-hidden="true" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M11 25C11 20 5 19 5 12A11 11 0 0 1 27 12C27 19 21 20 21 25Z" fill={value?"var(--lamp)":"#eff1f4"}/>
              <path d="M12 29H20M14 33H18M16 24V16L13 13M16 16L19 13" fill="none"/>
            </svg>
          </button>
          <label>
            <span>{name} <b>{value}</b></span>
            <input type="range" aria-label={name} min={0} max={255} value={value} onChange={e=>change(i,e.currentTarget.valueAsNumber)}/>
          </label>
        </div>;
      })}
      <div className="nl-light-presets" role="group" aria-label={es?"Mezclas":"Mixes"}>
        {presets.map(color=><button type="button" key={hex(color)} aria-label={colorName(color,es)}
          title={colorName(color,es)} aria-pressed={hex(color)===hex(rgb)} style={{background:hex(color)}} onClick={()=>setRGB(color)}>
          {hex(color)===hex(rgb) && <svg aria-hidden="true" viewBox="0 0 24 24" width="25" height="25">
            <path d="m4 12 6 6L21 6" fill="none" stroke={color.some(Boolean)?"#162642":"#fff"} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>}
        </button>)}
      </div>
      <div className="nl-light-hint">{discovery(rgb,es)}</div>
    </div>
  </div>;
}
