import { useId, useRef, useState } from "react";
import "./creature.css";

// The buttons and the postcard use the exact same tiny illustrations.
const ink = "#202642";
const vanilla = "#fff3ce";
const colors = [
  ["Mango", "Mango", "#ffd96b", "#ff924f", "#ec574a"],
  ["Mint", "Menta", "#bdffcc", "#3aded0", "#2d9ac5"],
  ["Berry", "Mora", "#ffc4f1", "#ad86ff", "#7556ca"],
  ["Rose", "Rosa", "#ffe7ac", "#ff83aa", "#e84582"],
  ["Sky", "Cielo", "#a3f7fd", "#51b9ff", "#5273dc"],
];
const traits = {
  ears: [["Ears", "Orejas"], ["Cat", "Gato"], ["Rabbit", "Conejo"], ["Deer", "Venado"], ["Axolotl gills", "Branquias de ajolote"]],
  wings: [["Wings", "Alas"], ["Dragon", "Dragón"], ["Bird", "Pájaro"], ["Butterfly", "Mariposa"], ["Flying fish", "Pez volador"]],
  feet: [["Feet", "Patas"], ["Paws", "Garras"], ["Duck", "Pato"], ["Dinosaur", "Dinosaurio"], ["Octopus", "Pulpo"]],
  mood: [["Mood", "Ánimo"], ["Happy", "Feliz"], ["Sleepy", "Con sueño"], ["Surprised", "Con sorpresa"], ["Playful", "Juguetón"]],
};
type Trait = keyof typeof traits;
type Recipe = Record<Trait | "color", number>;
const initial: Recipe = {ears: 0, wings: 2, feet: 0, mood: 0, color: 0};
const crops = {ears: "85 3 111 121", wings: "27 100 150 160", feet: "119 222 98 84", mood: "149 99 142 103"};

function ear(n: number, fill: string) {
  switch (n) {
    case 0: return <g fill={fill}>
      <path d="M133 129Q105 89 113 44Q115 32 126 37Q169 51 189 90Z"/>
      <path d="M143 109Q127 85 129 57Q152 65 171 93Z" stroke="none" fill="#fc7988"/>
      <path d="M129 57Q148 63 157 77" fill="none" stroke="#b94774" strokeWidth="6"/>
    </g>;
    case 1: return <g fill={fill}>
      <path d="M156 115C78 55 111 4 131 10Q168 16 181 92Z"/>
      <path d="M163 91C94 34 142 -18 167 89" fill="#ff86aa" stroke="none"/>
    </g>;
    case 2: return <g fill="#ffcc72">
      <path d="M159 113Q153 78 116 61Q91 48 102 38Q110 30 127 44Q122 11 135 14Q145 14 146 54L160 66Q164 32 177 41Q184 45 175 80L183 102Z"/>
      <path d="M111 44L139 60L157 77" stroke="#fff2ad" fill="none"/>
    </g>;
    default: return <g fill="#ff7595">
      <path d="M157 129C74 129 75 103 97 101C52 71 87 64 111 78C86 22 135 34 149 79L177 93Z"/>
      <path d="M126 67L154 108L102 88M117 112L154 108" fill="none" stroke="#bd386d"/>
    </g>;
  }
}

function wing(n: number) {
  switch (n) {
    case 0: return <g fill="#a99afa">
      <path d="M170 197Q134 116 59 115Q83 137 43 203Q96 184 85 239Q133 222 163 260Z"/>
      <path d="M158 220Q117 140 63 120M158 229Q81 154 49 199M163 240Q103 193 86 235" fill="none"/>
    </g>;
    case 1: return <g fill="#fffdee">
      <path d="M170 189Q95 190 50 121Q33 152 63 186Q34 183 79 223Q70 249 166 248Z"/>
      <path d="M64 186Q77 202 95 204M80 223L111 230" fill="none"/>
    </g>;
    case 2: return <g fill="#44c9d5">
      <path d="M161 191C83 73 5 107 69 199C30 242 99 280 159 218Z"/>
      <path d="M132 199Q64 183 67 135Q99 144 132 199" fill="#afffde" stroke="none"/>
      <path d="M154 204Q106 213 69 199" fill="none"/>
      <circle cx="89" cy="225" r="12" fill="#ffe976" stroke="none"/>
      <circle cx="58" cy="145" r="4" fill="#fff" stroke="none"/>
      <circle cx="65" cy="163" r="3" fill="#fff" stroke="none"/>
    </g>;
    default: return <g fill="#88eac1">
      <path d="M158 195Q93 126 50 134Q31 145 57 178Q35 192 65 217Q60 247 155 242Z"/>
      <path d="M58 178L133 214L66 217" stroke="#229995" fill="none"/>
    </g>;
  }
}

function foot(n: number, fill: string) {
  switch (n) {
    case 0: return <g transform="rotate(-22 174 268)" fill={fill}>
      <ellipse cx="174" cy="268" rx="29" ry="34"/>
      <ellipse cx="174" cy="277" rx="16" ry="12" stroke="none" fill="#ff8798"/>
      {[160,174,188].map(x => <ellipse key={x} cx={x} cy={x===174?249:255} rx="5" ry="6" fill="#ff8798" stroke="none"/>)}
    </g>;
    case 1: return <g fill="#ffb450">
      <path d="M169 249C147 252 110 275 140 282Q143 298 160 291Q198 310 198 282Q193 246 169 249Z"/>
      <path d="M140 282l16 -11M160 291l11 -13"/>
    </g>;
    case 2: return <g fill={fill}>
      <path d="M146 277Q148 223 192 247Q218 276 198 293Q143 303 146 277Z"/>
      {[147,169,191].map(x=><path key={x} transform={`translate(${x} 0)`} d="M-12 292Q-4 251 12 290Q6 302 -12 292Z" fill={vanilla}/>)}
    </g>;
    default: return <g fill={fill}>
      <path d="M167 245C173 266 143 283 144 262Q162 259 148 246C99 245 131 334 196 278Q211 260 197 249Z"/>
      <path d="M145 284Q164 299 191 271" stroke="#ffec94" strokeWidth="8" strokeDasharray="1 12" fill="none"/>
    </g>;
  }
}

function Face({mood}: {mood:number}) {
  return <g fill={ink}>
    {[false,true].map(right => <g key={String(right)} transform={right?"translate(440) scale(-1 1)":undefined}>
      <ellipse cx="162" cy="164" rx="14" ry="8" fill="#ff99a2" stroke="none"/>
      <path d="M168 112Q174 106 184 108" fill="none" strokeWidth="4"/>
      {mood===1 || (mood===3 && right)
        ? <path d={mood===1 ? "M164 143Q178 158 193 143" : "M164 149Q178 130 193 149"} fill="none" strokeWidth="7"/>
        : <g stroke="none">
          <ellipse cx="180" cy="141" rx="17" ry="20"/>
          <path d="M168 148Q181 154 192 148Q181 166 168 148" fill="#6764af"/>
          <circle cx={right?186:174} cy="133" r="6.5" fill="white"/>
          <circle cx={right?174:186} cy="145" r="3.5" fill="white"/>
        </g>}
    </g>)}
    <path d="M214 155Q220 153 226 155L220 160Z" strokeWidth="3"/>
    {mood===0 && <g>
      <path d="M202 168Q220 173 238 168Q220 208 202 168Z" strokeWidth="4"/>
      <path d="M211 180Q220 174 229 180Q220 193 211 180" fill="#ff8698" stroke="none"/>
    </g>}
    {mood===1 && <path d="M210 171Q220 179 230 171" fill="none"/>}
    {mood===2 && <ellipse cx="220" cy="177" rx="10" ry="11"/>}
    {mood===3 && <g>
      <path d="M217 172C213 196 240 195 233 171Z" fill="#ff779b"/>
      <path d="M202 168Q220 179 238 168" fill="none"/>
    </g>}
  </g>;
}

function Meadow() {
  return <>
    <rect width="440" height="340" fill="#a6edea"/>
    <circle cx="220" cy="169" r="157" fill="#d3fbde"/>
    <circle cx="220" cy="169" r="138" fill="#f5ffd6"/>
    <path fill="#f8fffc" d="M0 54q15 -23 37 -10q25 -32 45 5q24 1 23 15H0M440 88q-12 -22 -33 -13q-20 -33 -44 -3q-23 -4 -27 16Z"/>
    <path fill="#5ccbbb" d="M0 152Q37 175 89 263L356 280Q390 137 440 141V340H0"/>
    <path fill="#9defa2" d="M0 242Q176 214 440 244V340H0"/>
    <ellipse cx="220" cy="290" rx="137" ry="21" fill="#64cea3"/>
    <path d="M0 340V270q29 -30 33 20q48 -44 38 14q35 -37 40 17q20 -13 50 19ZM440 340V284q-16 -29 -39 -9q-42 -31 -39 25q-45 -18 -57 40Z" fill="#23b599"/>
    {[ [43,103,1],[370,51,1.3],[398,190,.7],[84,24,.6],[322,25,.45],[64,259,.6],[69,85,.45],[395,56,.52] ].map(([x,y,s]) =>
      <path key={x} transform={`translate(${x} ${y}) scale(${s})`} d="M0 -15Q2 0 12 0Q1 1 0 15Q-2 1 -12 0Q-2 0 0 -15" fill="#fffbc0" stroke="#fff" strokeWidth="2"/>)}
    {[[33,295],[85,322],[394,279],[366,316],[422,305]].map(([x,y]) => <g key={x} transform={`translate(${x} ${y})`}>
      {[0,72,144,216,288].map(a => <circle key={a} transform={`rotate(${a})`} cy="-7" r="5" fill="#fff9da"/>)}
      <circle r="5" fill="#ffae2e"/>
    </g>)}
  </>;
}

export function CreatureArt({recipe=initial, label}: {recipe?:Recipe; label?:string}) {
  const id = "pet-" + useId().replace(/[^\w-]/g,"");
  const fill = `url(#${id})`;
  const color = colors[recipe.color];
  return <svg xmlns="http://www.w3.org/2000/svg" width="440" height="340" viewBox="0 0 440 340"
    role="img" aria-label={label} aria-hidden={!label} className="nl-creature-picture">
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="0.25" y2="1">
        <stop stopColor={color[2]}/><stop offset=".5" stopColor={color[3]}/><stop offset="1" stopColor={color[4]}/>
      </linearGradient>
    </defs>
    <Meadow/>
    <g stroke={ink} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill={fill}>
      {[false,true].map(right => <g key={String(right)} transform={right?"translate(440) scale(-1 1)":undefined}>
        {wing(recipe.wings)}
        {ear(recipe.ears,fill)}
      </g>)}
      <path d="M164 213C135 278 180 298 220 298C275 298 300 262 275 210Q220 164 164 213Z"/>
      <ellipse cx="220" cy="259" rx="41" ry="34" fill={vanilla} stroke="none"/>
      {[false,true].map(right => <g key={String(right)} transform={right?"translate(440) scale(-1 1)":undefined}>
        <path d="M151 200C122 226 155 254 179 246Q196 231 172 213"/>
        {foot(recipe.feet,fill)}
      </g>)}
      <path d="M129 147Q130 92 192 75Q183 64 177 62Q194 58 210 67Q207 55 203 53Q224 52 234 71C312 72 333 165 292 196Q267 215 220 215Q92 214 129 147Z"/>
      <path d="M144 142C157 104 189 125 203 144Q220 136 237 144C290 85 319 172 280 192Q257 204 220 204Q131 203 144 142Z" stroke="none" fill={vanilla}/>
      <path d="M204 83l7 14m9 -15l4 12m10 -10v7" stroke={color[4]} strokeWidth="7"/>
      <path d="M148 119Q156 103 169 98" fill="none" stroke="#fff" strokeOpacity=".76" strokeWidth="7"/>
      <Face mood={recipe.mood}/>
    </g>
  </svg>;
}

function Sample({trait, n, color}: {trait:Trait; n:number; color:string}) {
  return <svg aria-hidden="true" viewBox={crops[trait]} width="42" height="40" fill={color} stroke={ink} strokeWidth="7" strokeLinejoin="round" strokeLinecap="round">
    {trait==="ears" && ear(n, color)}
    {trait==="wings" && wing(n)}
    {trait==="feet" && foot(n, color)}
    {trait==="mood" && <Face mood={n}/>}
  </svg>;
}

async function postcard(svg: SVGSVGElement) {
  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], {type:"image/svg+xml"}));
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = 1320;
    canvas.height = 1020;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("canvas");
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    const link = document.createElement("a");
    link.href = canvas.toDataURL("image/png");
    link.download = "nico-creature.png";
    document.body.appendChild(link);
    link.click();
    link.remove();
  } finally {
    URL.revokeObjectURL(url);
  }
}

export default function Creature({es}:{es:boolean}) {
  const [recipe,setRecipe] = useState(initial);
  const [error,setError] = useState(false);
  const picture = useRef<HTMLDivElement>(null);
  const lang = es ? 1 : 0;
  const parts = Object.keys(traits) as Trait[];
  const label = parts.map(key => traits[key][1+recipe[key]][lang]).concat(colors[recipe.color][lang]).join(", ");
  function mix() {
    const next = {...recipe};
    for (const key of parts) next[key] = Math.floor(Math.random() * (traits[key].length-1));
    next.color = (recipe.color+1+Math.floor(Math.random() * (colors.length-1)))%colors.length;
    setRecipe(next);
  }
  async function save() {
    setError(false);
    const svg = picture.current?.querySelector("svg");
    if (!svg) return;
    try { await postcard(svg); } catch { setError(true); }
  }
  return <div className="nl-creature">
    <div className="nc-stage">
      <div className="nc-picture" ref={picture} aria-live="polite">
        <CreatureArt recipe={recipe} label={label}/>
      </div>
      <div className="nc-actions">
        <button type="button" onClick={mix}>
          <svg width="21" height="21" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" aria-hidden="true">
            <path d="M2 5h3c6 0 7 14 13 14h4m-3-3 3 3-3 3M2 19h3q2 0 4-3m5-8q2-3 4-3h4m-3-3 3 3-3 3"/>
          </svg>
          {es?"Mezclar":"Shuffle"}
        </button>
        <button type="button" onClick={save}>
          <svg width="21" height="21" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" aria-hidden="true">
            <path d="M12 2v13m-5-5 5 5 5-5M3 16v4q0 1 1 1h16q1 0 1-1v-4"/>
          </svg>
          {es?"Guardar":"Save picture"}
        </button>
      </div>
      {error && <div role="alert">{es?"No se pudo guardar. Prueba con una captura de pantalla.":"Couldn’t save. Try a screenshot."}</div>}
    </div>
    <div className="nc-controls">
      {parts.map(key => {
        const [title, ...options] = traits[key];
        return <div className="nc-row" key={key} role="group" aria-label={title[lang]}>
          <strong>{title[lang]}</strong>
          {options.map((option,i) => <button key={i} type="button" aria-pressed={recipe[key]===i}
            title={option[lang]} aria-label={option[lang]} onClick={()=>setRecipe({...recipe,[key]:i})}>
            <Sample trait={key} n={i} color={colors[recipe.color][3]}/>
          </button>)}
        </div>;
      })}
      <div className="nc-colors" role="group" aria-label="Color">
        {colors.map(([en,mx,light,tone,shadow],i) => <button key={en} type="button" aria-pressed={recipe.color===i}
          title={es?mx:en} aria-label={es?mx:en} onClick={()=>setRecipe({...recipe,color:i})}
          style={{background:`linear-gradient(155deg, ${light}, ${tone} 65%, ${shadow})`}}>
          {recipe.color===i && <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
            <path d="m4 12 6 6L21 6" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>}
        </button>)}
      </div>
    </div>
  </div>;
}
