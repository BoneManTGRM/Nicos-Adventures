import { useId, useState, type CSSProperties } from "react";
import type { Pair } from "./species";
import "./field.css";

type Test = {
  ask: Pair;
  choices: [Pair, Pair];
  observations: [Pair, Pair];
  sky: [string, string];
};

// The two pictures compare one variable. They show direction and relative
// change, never a measurement of a real animal's speed or strength.
const tests: Test[] = [
  {
    ask: ["Can the bird stay by the flower?", "¿Puede quedarse junto a la flor?"],
    choices: [["Fold wings", "Cerrar alas"], ["Trace an 8", "Trazar un 8"]],
    observations: [
      ["With folded wings, the hummingbird drops below the flower.", "Con las alas cerradas, el colibrí baja y se aleja de la flor."],
      ["Both strokes help hold it up. Follow the sideways 8 with your finger.", "Los dos movimientos lo mantienen en el aire. Sigue el ocho acostado con el dedo."],
    ],
    sky: ["#195379", "#16b499"],
  },
  {
    ask: ["Where is the same tail harder to see?", "¿Dónde cuesta más ver la misma cola?"],
    choices: [["Pale rock", "Roca clara"], ["Dry leaves", "Hojas secas"]],
    observations: [
      ["The brown tail stands out against the pale rock.", "La cola café resalta sobre la roca clara."],
      ["Look left of the gecko. Its tail has the shape and color of a leaf.", "Mira a la izquierda del geco. La cola y las hojas se parecen en color y forma."],
    ],
    sky: ["#a7c8d7", "#eefaff"],
  },
  {
    ask: ["Which echo gets back first?", "¿Qué eco regresa antes?"],
    choices: [["Far moth", "Polilla lejos"], ["Near moth", "Polilla cerca"]],
    observations: [
      ["Follow the dot out and back. The sound has a long trip.", "Sigue el punto de ida y vuelta. El sonido recorre un camino largo."],
      ["The sound moves just as fast. The echo returns sooner because the trip is shorter.", "El sonido va igual de rápido. El eco llega antes porque recorre menos distancia."],
    ],
    sky: ["#201b56", "#6553a5"],
  },
  {
    ask: ["How can an axolotl get oxygen?", "¿Cómo consigue oxígeno el ajolote?"],
    choices: [["In water", "En el agua"], ["At the surface", "En la superficie"]],
    observations: [
      ["The dots show oxygen dissolved in water. It passes into the feathery gills.", "Los puntos son oxígeno disuelto en agua. Entra por las branquias con penachos."],
      ["At the surface it can gulp air into its lungs. It still has gills!", "En la superficie puede tomar aire para sus pulmones. ¡Aún tiene branquias!"],
    ],
    sky: ["#0887bb", "#103867"],
  },
  {
    ask: ["Can a sucker taste in the dark?", "¿Puede saborear una ventosa a oscuras?"],
    choices: [["Stay back", "Sin tocar"], ["Touch crab", "Tocar al cangrejo"]],
    observations: [
      ["There is a gap. The suckers cannot taste the crab by touch yet.", "Las ventosas aún no tocan al cangrejo. Por eso no pueden saborearlo."],
      ["Touch! The same suckers can taste the crab and hold it.", "¡Contacto! Las mismas ventosas pueden saborear al cangrejo y sujetarlo."],
    ],
    sky: ["#101838", "#054170"],
  },
  {
    ask: ["What slows the fish down?", "¿Qué frena al pez?"],
    choices: [["No jolt", "Sin descarga"], ["Send a jolt", "Dar una descarga"]],
    observations: [
      ["The fish can swim past the waiting ray.", "El pez puede pasar nadando junto a la raya."],
      ["A nearby fish can be stunned for a moment. The ray has a chance to catch it.", "El pez cercano puede quedar aturdido un momento. La raya tiene tiempo de atraparlo."],
    ],
    sky: ["#07285a", "#147994"],
  },
  {
    ask: ["What changes the sound of a wing?", "¿Qué cambia el sonido de un ala?"],
    choices: [["Plain edge", "Borde liso"], ["Soft fringe", "Con flecos"]],
    observations: [
      ["The curved lines stand for sound. More lines mean a louder wing.", "Las curvas representan el sonido. Más curvas indican un ala más ruidosa."],
      ["Soft fringes quiet the passing air. A barn owl can glide with less noise.", "Los flecos suavizan el ruido del aire. Una lechuza puede planear con menos ruido."],
    ],
    sky: ["#292266", "#7256a1"],
  },
  {
    ask: ["Same robot, same weight. Will it sink?", "Mismo robot, mismo peso. ¿Se hundirá?"],
    choices: [["Narrow feet", "Pies angostos"], ["Wide feet", "Pies anchos"]],
    observations: [
      ["Little feet push on a small patch of snow. The robot sinks deeper.", "Los pies pequeños presionan poca nieve. El robot se hunde más."],
      ["Wide feet spread the push over more snow, like a snowshoe hare’s paws.", "Los pies anchos reparten el peso sobre más nieve, como las patas de la liebre."],
    ],
    sky: ["#2664aa", "#7de1fa"],
  },
  {
    ask: ["Which robot foot fits a bumpy rock?", "¿Qué pie se adapta a la roca irregular?"],
    choices: [["Hard sole", "Suela dura"], ["Soft pads", "Almohadillas"]],
    observations: [
      ["A flat, hard sole only touches the highest bump. Look for the gaps.", "Una suela plana y dura solo toca la parte más alta. Busca los huecos."],
      ["Soft pads bend around the rock. More contact helps a mountain goat grip.", "Las almohadillas se amoldan a la roca. Más contacto ayuda a la cabra a sujetarse."],
    ],
    sky: ["#2d80aa", "#b0e6ff"],
  },
  {
    ask: ["Which ears let more heat escape?", "¿Qué orejas dejan salir más calor?"],
    choices: [["Small ears", "Orejas chicas"], ["Big ears", "Orejas grandes"]],
    observations: [
      ["The arrows show heat moving out. Little ears have less skin in the cool air.", "Las flechas muestran el calor que sale. Las orejas chicas exponen menos piel al aire fresco."],
      ["Big ears give heat more ways out when the air is cooler than the fox.", "Por las orejas grandes puede salir más calor si el aire está más fresco que el zorro."],
    ],
    sky: ["#834274", "#fe9160"],
  },
  {
    ask: ["Tilt the beetle. Where does water go?", "Inclina al escarabajo. ¿Adónde va el agua?"],
    choices: [["Head up", "Cabeza arriba"], ["Head down", "Cabeza abajo"]],
    observations: [
      ["The drop runs downhill, away from its mouth.", "La gota baja por el lomo y se aleja de la boca."],
      ["Now gravity pulls the drop toward its mouth. A drink from the fog!", "Ahora la gravedad lleva la gota hacia la boca. ¡Agua de la niebla!"],
    ],
    sky: ["#367799", "#a1e9ed"],
  },
  {
    ask: ["Can the robot snake climb this dune?", "¿Puede la serpiente robot subir la duna?"],
    choices: [["Less contact", "Menos contacto"], ["More contact", "Más contacto"]],
    observations: [
      ["The yellow marks show where it touches sand. Small patches can slip.", "Las marcas amarillas muestran dónde toca la arena. Si son pequeñas, puede resbalar."],
      ["More body on the sand spreads the weight. The robot can climb like a sidewinder.", "Al apoyar más cuerpo, reparte el peso. El robot puede subir como un crótalo."],
    ],
    sky: ["#744563", "#ffb96a"],
  },
];

const ink = "#12213f";
function Eye({x,y,r=5}:{x:number;y:number;r?:number}) {
  return <g stroke="none"><circle cx={x} cy={y} r={r} fill={ink}/><circle cx={x-r*.3} cy={y-r*.35} r={r*.34} fill="white"/></g>;
}

function Leaf({x,y,angle}:{x:number;y:number;angle:number}) {
  return <g transform={`translate(${x} ${y}) rotate(${angle})`} stroke="#73391f" strokeWidth="2">
    <path d="M-43 0Q-10-39 24-13L18-7L29-9L43 0Q-6 38-43 0" fill="#ce7c34"/>
    <path d="M-36 0H45M-5 0L-16-10M7 0L-5 12" stroke="#83461d" fill="none"/>
  </g>;
}

function Scene({id,b}:{id:number;b:boolean}) {
  switch(id) {
    case 0:return <>
      <path d="M335 145Q342 43 275 47" stroke="#86e595" fill="none" strokeWidth="9"/>
      <path d="M332 115Q270 116 274 83Q320 78 332 115" fill="#54ef93"/>
      <path d="M292 47C250 36 248 4 227 20Q214 29 232 47Q212 63 225 74C246 90 255 56 292 47" fill="#fa587b"/>
      <ellipse cx="236" cy="46" rx="10" ry="16" fill="#8a2d61"/>
      <g transform={b?"translate(0 0)":"translate(0 49)"}>
        <path d="M139 56L81 60L91 69L79 80L139 68" fill="#4fb5e9"/>
        <path d="M186 44L236 46L186 51" fill="#fff7c5"/>
        <path d="M123 55Q146 58 157 37C173 9 205 27 196 49Q199 78 153 77L116 72Z" fill="#22c9aa"/>
        <path d="M138 73Q175 54 195 51Q184 81 138 73" stroke="none" fill="#fff6cf"/>
        <path d="M168 59L195 50Q195 71 168 59" fill="#ff7350" stroke="none"/>
        <Eye x={180} y={39}/>
        <path d={b?"M157 57C104-12 92 0 105 27Q117 59 157 57":"M157 57Q102 52 113 68Q141 82 157 57"} fill="#54e1fe"/>
        <path d={b?"M153 54L110 18M146 54L110 29":"M152 58L120 66"} stroke="#22618e"/>
      </g>
      {b?<path d="M50 55C0 9 0 101 50 55S100 101 50 55" fill="none" stroke="#ffeb87" strokeDasharray="7 6" strokeWidth="4" className="cfld-stream"/>:
        <path d="M63 41V82M51 71L63 83L75 71" stroke="#ffe485" strokeWidth="6" fill="none"/>}
    </>;
    case 1:return <>
      {!b&&<path d="M20 0L48 16L28 42M48 16L91 12M315 132L302 109L323 80L360 84M323 80L335 50" stroke="#91bcd0" strokeWidth="4" fill="none"/>}
      {b && <><rect width="360" height="134" fill="#a95426"/>
        {Array.from({length:25},(_,i)=><Leaf key={i} x={i%5*77+(i%3)*8} y={Math.floor(i/5)*32} angle={i*47}/>)}</>}
      <g fill="#ce7c34" stroke="#73391f">
        {[1,-1].map(sign=><g key={sign} transform={`translate(0 65) scale(1 ${sign})`}>
          <path d="M187 6L163 32L145 30M222 7L240 32L259 26" strokeWidth="11" fill="none"/>
          <path d="M145 30L137 24M145 30L134 31M145 30L138 37M259 26L263 18M259 26L270 24M259 26L268 31" fill="none" strokeWidth="4"/>
        </g>)}
        <ellipse cx="206" cy="65" rx="52" ry="20"/>
        <path d="M240 65Q251 18 300 65Q251 112 240 65"/>
        <path d="M179 65L192 55L205 72L218 56L231 65" stroke="#faae65" strokeWidth="5" fill="none"/>
        <Eye x={267} y={54}/><Eye x={267} y={76}/>
        <Leaf x={113} y={65} angle={0}/>
      </g>
    </>;
    case 2:{
      const distance=b?92:220;
      return <>
        <path d="M15 79Q6 50 25 37L38 18L48 43Q68 40 83 57L69 66Q62 85 29 94Z" fill="#aa8bff"/>
        <path d="M21 50Q40 22 37 62" fill="#e3c4f0"/>
        <Eye x={62} y={53} r={6}/>
        <g transform={`translate(${distance+103} 65)`}>
          <path d="M0 0C-55-63-34 23-6 9Q-26 37 0 15Q26 37 6 9C34 23 55-63 0 0" fill="#ffdc93"/>
          <path d="M0-5Q-1-17-12-19M0-5Q1-17 12-19M0-5V14" fill="none" stroke="#ef985a" strokeWidth="4"/>
        </g>
        <path d={`M86 51h${distance-24}l-8 -7m8 7l-8 7M${86+distance-24} 79H86l8 -7m-8 7l8 7`} fill="none" stroke="#9cbcff" strokeWidth="3"/>
        <circle className="cfld-echo" cx="81" cy="65" r="7" fill="#fff398" stroke="white"
          style={{"--trip":distance+"px",animationDuration:distance/100+"s"} as CSSProperties}/>
      </>;
    }
    case 3:return <>
      <path d="M0 34Q45 25 91 34T181 34T271 34T361 34V0H0Z" fill="#abeafe" stroke="#8cffff"/>
      <g transform={b?"translate(0 -44)":"translate(0 0)"}>
        <path d="M157 81Q218 41 260 80Q287 97 340 58Q327 120 172 108" fill="#fa89b9"/>
        <path d="M233 100L247 114M198 101L193 116" stroke="#f99fbe" strokeWidth="13"/>
        {[-1,0,1].map(i=><g key={i} transform={`translate(157 80) rotate(${i*33})`} stroke="#f0699b">
          <path d="M0 0L43-15" strokeWidth="7"/><path d="M18 -6l1 -9m5 8l9 4m-1-9l1 -9m5 7l7 3" fill="none" strokeWidth="4"/>
        </g>)}
        <path d="M91 78Q101 45 149 54Q178 60 168 97Q95 118 91 78" fill="#ffb4cf"/>
        <Eye x={120} y={74} r={7}/>
        <path d="M91 78Q103 84 108 78" fill="none"/>
        {b&&<path d="M83 66Q86 90 215 89" stroke="white" fill="none" strokeDasharray="4 8" strokeWidth="4" className="cfld-stream"/>}
      </g>
      <path d={b?"M78 10Q60 23 84 29":"M276 39Q243 37 207 65"} strokeDasharray="2 13" strokeWidth="6" stroke="#c6ffef" className="cfld-stream" fill="none"/>
    </>;
    case 4:return <>
      <path d="M165 120L213 85L309 90L361 38V135H0V123Z" fill="#365577"/>
      <g transform="translate(255 76)">
        <path d="M-20 -4L-33-22M-15 0L-39 7M-10 4L-26 14M20 -4L33-22M15 0L39 7M10 4L26 14" stroke="#ffa175" strokeWidth="6"/>
        <circle cx="-34" cy="-20" r="9" fill="#ff8966"/><circle cx="34" cy="-20" r="9" fill="#ff8966"/>
        <ellipse rx="21" ry="14" fill="#ff986f"/><Eye x={-9} y={-5} r={3}/><Eye x={9} y={-5} r={3}/>
      </g>
      <g transform={b?"translate(0 0)":"translate(-93 0)"}>
        <path d="M-10 101C43 44 91 128 181 47Q248-1 294 46Q265 36 247 37Q218 32 191 67C105 166 40 98 -10 137" fill="#6be9db"/>
        {[0,1,2,3,4].map(i=><ellipse key={i} cx={206+i*17} cy={[53,43,39,41,42][i]} rx="8" ry="5" fill="#ffb2b9"/>)}
        <path d="M20 91Q109 124 169 61" stroke="#c7fff7" strokeWidth="5" fill="none" strokeDasharray="3 13"/>
      </g>
      {b&&<path d="M217 14L211 4M261 14L267 5M239 14V4" fill="none" stroke="#ffe882" strokeWidth="4"/>}
    </>;
    case 5:return <>
      <path d="M111 83Q71 59 50 86Q29 105 9 79" fill="none" stroke="#65c6ff" strokeWidth="7"/>
      <path d="M90 81Q121 27 155 56Q194 79 159 108Q118 127 90 81" fill="#509bfd"/>
      <path d="M101 73Q121 52 144 63M101 90Q118 107 144 95" fill="none" stroke="#ffe462" strokeWidth="5"/>
      <Eye x={156} y={75}/><Eye x={156} y={89}/>
      <g transform={b?"translate(236 56) rotate(-10)":"translate(303 42)"}>
        <path d="M-19 0L-42-16Q-34 0-42 16L-19 5Q-3 31 30 0Q-3-29-19 0" fill="#ff9663"/>
        <Eye x={15} y={-3} r={4}/>
      </g>
      {b?<path d="M166 55L191 32L188 52L209 46M181 90L213 68L209 87L242 74M143 33L161 15L170 21L188 8" fill="none" stroke="#fff07a" strokeWidth="5" className="cfld-pulse"/>:
      <path d="M198 36H242M205 47H230M183 58H214" stroke="#a2f1ff" fill="none" strokeWidth="4"/>}
    </>;
    case 6:return <>
      <path d="M20 111Q61 5 205 25Q232 85 20 111" fill="#d4dff7"/>
      <path d="M29 106Q74 14 205 25Q101 55 29 106" fill="#fff8df" stroke="none"/>
      <path d="M12 119Q70 69 199 28" fill="none" stroke="#96724f" strokeWidth="5"/>
      {b&&Array.from({length:22},(_,i)=><path key={i} d="M-1 0l9 8" stroke="#fffbe3" strokeWidth="3"
        transform={`translate(${29+346*(i/22)-168*(i/22)**2} ${109-42*(i/22)-36*(i/22)**2})`}/>)}
      {[0,1,2].map(i=><path key={i} d="M0 0Q40-10 79 1" fill="none" stroke="#b1eeff" strokeWidth="3"
        transform={`translate(12 ${17+i*13}) rotate(-8)`} className="cfld-stream" strokeDasharray="19 9"/>)}
      {Array.from({length:b?1:4},(_,i)=><path key={i} d="M0 -14Q13 0 0 14" stroke="#ffdf80" strokeWidth={5/(1+i*.45)} fill="none"
        transform={`translate(${240+i*24} 65) scale(${1+i*.55})`}/>)}
    </>;
    case 7:return <>
      <path d="M-10 92L57 28L107 80L137 51L190 87L285 21L374 89V139H-10Z" stroke="none" fill="#96caed"/>
      <path d="M20 65L57 28L89 61L70 54L59 65L48 52ZM238 54L285 21L326 52L295 44L271 58L261 45" stroke="none" fill="#ecffff"/>
      <rect y="93" width="360" height="46" fill="#c7edff" stroke="none"/>
      <g transform={b?"translate(0 0)":"translate(0 29)"}>
        {[151,209].map(x=><g key={x}>
          <rect x={x-7} y="58" width="14" height="30" fill="#657395"/>
          <rect x={x-(b?26:10)} y="79" rx="5" width={b?52:20} height="14" fill="#ffc653"/>
        </g>)}
        <rect x="139" y="18" width="82" height="49" rx="16" fill="#f7eee8"/>
        <path d="M180 17V9" strokeWidth="4"/><circle cx="180" cy="8" r="5" fill="#ff9e68"/>
        <rect x="148" y="25" width="64" height="34" rx="12" fill="#203961"/>
        <path d="M164 36V45M196 36V45M176 47Q180 52 184 47" stroke="#86ffff" fill="none" strokeWidth="4"/>
      </g>
      <path d="M0 94H123M237 94H360" stroke="white" strokeWidth="5"/>
      <path d={b?"M96 96H266":"M96 96H132Q153 149 174 96H186Q209 149 229 96H266"} fill="none" stroke="#4b9ecd" strokeDasharray="4 6"/>
    </>;
    case 8:return <>
      <path d="M29 97L94 24L163 103M205 97L296 14L366 84" fill="#7198b8" stroke="none"/>
      <path d="M-20 121L106 98Q136 89 153 72Q175 50 198 86Q214 109 244 101L365 90V140H-20Z" fill="#b98a74"/>
      <path d="M136 117l29-25 25 20 27 7" fill="none" stroke="#845d54" strokeWidth="5"/>
      <path d="M161-6V41H190V-6" fill="#667a8d"/>
      <rect x="107" y="25" width="138" height="24" rx="8" fill="#ffbd5c"/>
      <path d="M115 33H198" stroke="#ffefb8" strokeWidth="5"/>
      {b?<g fill="#85fae3">
        <path d="M108 49H172V63Q162 63 153 72Q136 89 106 98Q82 72 108 49Z"/>
        <path d="M179 49H242Q255 82 244 101Q214 109 198 86Q189 71 179 66Z"/>
        <path d="M107 98Q136 89 153 72L168 64M181 66Q192 73 198 86Q214 109 244 101" fill="none" stroke="#006859" strokeWidth="5"/>
      </g>:<>
        <rect x="103" y="49" width="146" height="14" rx="4" fill="#7095c2"/>
        <path d="M163 64h14" stroke="#036c61" strokeWidth="5"/>
      </>}
    </>;
    case 9:return <>
      <path d="M-10 109Q60 59 146 94T370 76V140H-10Z" fill="#ffcc7b" stroke="none"/>
      <g fill="#ffc269">
        {[-1,1].map(sign=><g transform={`translate(180 0) scale(${sign} 1)`} key={sign}>
          <g transform={`translate(29 72) scale(${b?1:.48})`}>
            <path d="M-19-2Q-17-39 46-61Q51-7 8 20Z"/>
            <path d="M-10 -5Q-6 -27 35 -45Q36 -15 10 5Z" fill="#f37267" stroke="none"/>
          </g>
          {Array.from({length:b?3:1},(_,i)=><path key={i}
            transform={`translate(${(b?84:59)+i*3} ${(b?17:44)+i*22})`}
            d="M0 0H36M28 -7L36 0L28 7" fill="none" stroke="#ffe79c" strokeWidth="4" className="cfld-pulse"/>)}
        </g>)}
        <path d="M121 91Q180 9 239 91Q181 152 121 91"/>
        <path d="M129 93Q145 82 180 99Q213 82 231 93Q180 144 129 93" fill="#fff2ce" stroke="none"/>
        <Eye x={154} y={82}/><Eye x={206} y={82}/>
        <path d="M173 97H187L180 102Z" fill={ink}/>
      </g>
    </>;
    case 10:return <>
      <path d="M14 24H131M55 38H111M239 17H366M304 38H358" fill="none" stroke="#d6ffff" strokeWidth="7" opacity=".6"/>
      <g transform={`translate(180 75) rotate(${b?20:-20})`}>
        <path d="M-232 29H232V185H-232Z" fill="#f2ad6e"/>
        <path d="M-164 44h87M-61 50h36M52 40h67" stroke="#ffd698" strokeWidth="5"/>
        <path d="M-72 13Q-55-34 48-25L56 12Z" fill="#277cea"/>
        <path d="M-54 5Q-31-18 37-16" fill="none" stroke="#7df2ff" strokeWidth="6"/>
        <path d="M-50 11l-12 18M-13 11l-4 18M26 11l6 18" fill="none" strokeWidth="6"/>
        <ellipse cx="66" cy="-3" rx="21" ry="22" fill="#1a4479"/>
        <path d="M79 -18Q76-41 97-35M82 -15Q92-31 105-25" fill="none" strokeWidth="3"/>
        <circle cx="72" cy="-8" r="7" fill="white" stroke="none"/><Eye x={74} y={-8} r={4}/>
        <path d="M78 4l8 -1" stroke="#fbdea7"/>
        <path d={b?"M-31-29L44-35L36-41M44-35L36-28":"M25-34L-49-26L-39-20M-49-26L-42-33"} stroke="white" strokeWidth="3" fill="none"/>
        <path d="M0-17Q-19 6 0 7Q19 6 0-17" fill="#49dcff" stroke="#1e608e" transform={b?"translate(62 -33)":"translate(-65 -20)"}/>
      </g>
    </>;
    case 11:{
      const body=b?"M-123-4H-70C-55-4-52-38-38-38S-14-4 3-4H40C74-4 66-28 99-28":"M-123-23Q-103 15-77-24Q-54-61-26-24Q-4 14 24-24Q45-57 65-26L99-28";
      const touches=b?"M-123 10H-70M3 10H40":"M-107 10H-94M-7 10H5";
      return <>
      <g transform="translate(180 77) rotate(-14)">
        <rect x="-220" y="7" width="440" height="170" fill="#ffc87a" stroke="none"/>
        <path d="M-152 33h70m8 10h131m8 -12h68m-65 21h68" fill="none" stroke="#e89452" strokeWidth="3"/>
        <path d={body}
          fill="none" stroke={ink} strokeWidth="22"/>
        <path d={body}
          fill="none" stroke="#6be8df" strokeDasharray="9 13" strokeWidth="15"/>
        <rect x="86" y="-43" width="45" height="31" rx="12" fill="#dcfeff"/>
        <Eye x={115} y={-31}/>
        <path d={touches} stroke="#81511c" strokeWidth="10"/>
        <path d={touches} stroke="#fff075" strokeWidth="6"/>
        <path d={b?"M68 17H126L116 7M126 17L116 27":"M126 17H68L78 7M68 17L78 27"} stroke={ink} strokeWidth="5" fill="none"/>
      </g>
    </>;
    }
  }
}

export default function FieldLab({id,es}:{id:number;es:boolean}) {
  const [chosen, setChosen] = useState({id,pick:0});
  const pick = chosen.id === id ? chosen.pick : 0;
  const sky = "cfld"+useId().replace(/[^a-z0-9]/gi,"");
  const test = tests[id];
  if(!test) return null;
  const l = +es;
  return <div className="cfld" data-field={id}>
    <div className="cfld-ask">{test.ask[l]}</div>
    <svg aria-hidden="true" viewBox="0 0 360 132" className="cfld-scene" stroke={ink} strokeWidth="2.5"
      strokeLinecap="round" strokeLinejoin="round">
      <defs><linearGradient id={sky} x2="0" y2="1">
        <stop stopColor={test.sky[0]}/><stop offset="1" stopColor={test.sky[1]}/>
      </linearGradient></defs>
      <rect width="360" height="132" stroke="none" fill={"url(#"+sky+")"}/>
      <g key={id+"-"+pick} className="cfld-change">
        <Scene id={id} b={!!pick}/>
      </g>
    </svg>
    <div className="cfld-pair" role="group" aria-label={test.ask[l]}>
      {test.choices.map((choice,i)=><button type="button" key={i} data-field-control={i}
        aria-pressed={pick===i} onClick={()=>setChosen({id,pick:i})}>{choice[l]}</button>)}
    </div>
    <div className="cfld-answer" role="status">{test.observations[pick][l]}</div>
    <small>{es?"Modelo simplificado · Compara las dos opciones":"Simple model · Compare both settings"}</small>
  </div>;
}
