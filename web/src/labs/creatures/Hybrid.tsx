import {useId,useState} from "react";
import "./hybrid.css";

const colors = [
  ["Mango", "Mango", "#fff497", "#ffac37", "#ef5733", "#a32d56"],
  ["Mint", "Menta", "#e0ffac", "#52f3bc", "#00aeb6", "#4653a9"],
  ["Berry", "Mora", "#ffd5fd", "#c090ff", "#8459e7", "#462e95"],
  ["Rose", "Rosa", "#fff2be", "#ff95b7", "#f34082", "#a43580"],
  ["Sky", "Cielo", "#b9f7ff", "#57c7fc", "#4175ed", "#4e31a7"],
];
const traits = {
  ears: [["Ears", "Orejas"], ["Cat", "Gato"], ["Rabbit", "Conejo"], ["Deer", "Venado"], ["Axolotl gills", "Branquias de ajolote"]],
  wings: [["Wings", "Alas"], ["Dragon", "Dragón"], ["Bird", "Pájaro"], ["Butterfly", "Mariposa"], ["Flying fish", "Pez volador"]],
  feet: [["Feet", "Patas"], ["Paws", "Garras"], ["Duck", "Pato"], ["Dinosaur", "Dinosaurio"], ["Octopus", "Pulpo"]],
  mood: [["Mood", "Ánimo"], ["Happy", "Feliz"], ["Sleepy", "Con sueño"], ["Surprised", "Con sorpresa"], ["Playful", "Juguetón"]],
};
type Trait = keyof typeof traits;
const parts = Object.keys(traits) as Trait[];
import type {Recipe} from "../labProgress";
export type {Recipe} from "../labProgress";
const initial:Recipe = {ears:0,wings:2,feet:0,mood:0,color:0};

export function describe(recipe:Recipe,es:boolean) {
  return parts.map(part=>traits[part][1+recipe[part]][+es]).concat(colors[recipe.color][+es]).join(", ");
}

// Gradients live inside each card so the exported SVG also works on its own.
// Each swatch uses the same part geometry as the finished creature.
type Paint = (key:string)=>string;
const paint = (id:string):Paint=>key=>"url(#"+id+key+")";
const ink="#211742";
const mirror="translate(440 0) scale(-1 1)";
function Pigments({id,color}:{id:string;color:number}){
  const [,,glint,light,warm,dark] = colors[color];
  return <defs>
    <radialGradient id={id+"fur"} cx=".43" cy=".16" r=".87">
      <stop stopColor={glint}/><stop offset=".48" stopColor={light}/><stop offset=".82" stopColor={warm}/><stop offset="1" stopColor={dark}/>
    </radialGradient>
    <radialGradient id={id+"cream"} cx=".52" cy=".28" r=".8">
      <stop stopColor="#fff"/><stop offset=".6" stopColor="#fff1bf"/><stop offset=".87" stopColor="#ffc593"/><stop offset="1" stopColor="#d86d75"/>
    </radialGradient>
    <linearGradient id={id+"gold"} x1=".1" x2=".4" y2="1">
      <stop stopColor="#fffab2"/><stop offset=".35" stopColor="#ffb131"/><stop offset=".56" stopColor="#fff18b"/><stop offset=".8" stopColor="#ff9d29"/><stop offset="1" stopColor="#d34730"/>
    </linearGradient>
    <linearGradient id={id+"pearl"} x2=".15" y2="1">
      <stop stopColor="white"/><stop offset=".38" stopColor="#fffce1"/><stop offset=".68" stopColor="#98edff"/><stop offset="1" stopColor="#6b79e0"/>
    </linearGradient>
    <linearGradient id={id+"indigo"} x2=".05" y2="1">
      <stop stopColor="#e5b3ff"/><stop offset=".28" stopColor="#9843e4"/><stop offset=".63" stopColor="#3c23a6"/><stop offset="1" stopColor="#216ed8"/>
    </linearGradient>
    <linearGradient id={id+"jade"} x2=".35" y2="1">
      <stop stopColor="#dcffb6"/><stop offset=".28" stopColor="#43fff7"/><stop offset=".7" stopColor="#008cc1"/><stop offset="1" stopColor="#372678"/>
    </linearGradient>
    <linearGradient id={id+"rose"} x2=".3" y2="1">
      <stop stopColor="#ffdaa0"/><stop offset=".3" stopColor="#ff899f"/><stop offset=".7" stopColor="#e63573"/><stop offset="1" stopColor="#89155e"/>
    </linearGradient>
    <linearGradient id={id+"iris"} x2=".28" y2="1">
      <stop stopColor="#230f45"/><stop offset=".58" stopColor="#6c35b4"/><stop offset=".86" stopColor="#05bcf1"/><stop offset="1" stopColor="#87ffef"/>
    </linearGradient>
    <radialGradient id={id+"blush"}><stop stopColor="#ff628a" stopOpacity=".9"/><stop offset="1" stopColor="#ff5672" stopOpacity="0"/></radialGradient>
    <radialGradient id={id+"halo"}><stop stopColor="#fff"/><stop offset=".26" stopColor="#6dfff6" stopOpacity=".78"/><stop offset="1" stopColor="#55cefa" stopOpacity="0"/></radialGradient>
    <radialGradient id={id+"sky"} cx=".55" cy=".57" r=".74">
      <stop stopColor="#ffd58e"/><stop offset=".38" stopColor="#fa8da7"/><stop offset=".65" stopColor="#7646be"/><stop offset=".88" stopColor="#263282"/><stop offset="1" stopColor="#180932"/>
    </radialGradient>
  </defs>;
}

function Stars({points}:{points:number[][]}){
  return <g fill="#fffed0" stroke="none">
    {points.map(([x,y,r],i)=><path key={i} transform={`translate(${x} ${y}) scale(${r/10})`}
      d="M0-12Q1-1 9 0Q1 1 0 12Q-1 1-9 0Q-1-1 0-12"/>)}
  </g>;
}

function Shrine({p}:{p:Paint}) {
  return <>
    <rect width="440" height="340" fill={p("sky")}/>
    <path d="M0 131Q42 66 159 84T440 0V56Q312 129 147 106Q47 95 0 161Z" fill="#feb7fa" opacity=".2"/>
    <path d="M0 106Q107 49 203 49Q357 45 382 0H311Q282 32 187 37Q50 49 0 66Z" fill="#8ffefd" opacity=".24"/>
    <circle cx="220" cy="160" r="140" fill={p("halo")}/>
    <circle cx="220" cy="160" r="121" stroke="#fffbc4" strokeWidth="1.4" fill="#fff3bf" fillOpacity=".26"/>
    <circle cx="220" cy="160" r="127" stroke="#ffe6b9" strokeWidth="2.5" strokeDasharray="2 7" fill="none"/>
    <circle cx="220" cy="160" r="133" stroke="#fff" strokeOpacity=".58" fill="none"/>
    {[0,1].map(i=><g key={i} transform={i?mirror:undefined}>
      <path d="M0 122L45 165 90 151 184 219H0Z" fill="#502f9f"/>
      <path d="M0 144L46 183 58 182 150 228H0Z" fill="#241c61"/>
      <path d="M0 207Q42 197 92 226L220 251V340H0Z" fill="#17204e"/>
      <circle cx="46" cy="61" r="33" fill={p("halo")}/>
      <path d="M46 44L53 60 46 78 39 60Z" stroke="#fffbba" fill={p("gold")}/>
      <path d="M46 47V74L40 60Z" fill="#fffdd3"/>
    </g>)}
    <Stars points={[[13,73,5],[37,24,10],[62,39,4],[78,67,8],[98,22,4],[175,28,6],[267,49,5],[305,12,7],[345,60,5],[372,31,3],[397,12,7],[422,69,9],[433,119,5]]}/>
    {Array.from({length:41},(_,i)=><circle key={i} cx={(i*83)%440} cy={(i*113+7)%118} r={i%3*.43+.65} fill="#fffdca" opacity={i%2?.9:.45}/>)}
    <ellipse cx="220" cy="296" rx="235" ry="78" fill={p("indigo")}/>
    <ellipse cx="220" cy="299" rx="180" ry="43" fill="#23175c" stroke="#8fe5ff" strokeWidth="2"/>
    <ellipse cx="220" cy="294" rx="166" ry="35" fill={p("halo")} stroke="#bffff5" strokeWidth="3" strokeDasharray="2 7"/>
    <ellipse cx="220" cy="294" rx="150" ry="30" fill="none" stroke="#54fff9" strokeWidth="1.6"/>
    <ellipse cx="220" cy="291" rx="108" ry="21" fill="#190c46" opacity=".75"/>
    {[0,1].map(i=><g key={i} transform={i?mirror:undefined}>
      <ellipse cx="29" cy="264" rx="68" ry="77" fill={p("halo")} opacity=".72"/>
      {[[24,319,-18,1.38],[29,321,14,1],[47,329,43,.74],[96,354,28,.5]].map(([x,y,r,s],i)=>
        <g key={i} transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
          <path d="M-13-50L0-81 13-50 11-5 0 13-15-5Z" fill={p("jade")} stroke="#67feff" strokeWidth="1.6"/>
          <path d="M-13-50L0-81-4-43-5 5-15-5Z" fill="#f6feff" opacity=".67"/>
          <path d="M-4-43L13-50 10-5-5 5Z" fill="#324dc2" opacity=".53"/>
          <path d="M-13-50L-4-43 13-50 0-81-4-43-5 5" fill="none" stroke="#cfffff"/>
        </g>)}
      <path d="M0 291Q30 293 42 310L41 285Q61 304 63 326Q98 298 121 315Q89 320 82 339L0 346Z" fill="#1b1543"/>
      <path d="M11 307L43 323 51 338M61 329L86 316" stroke="#7564ea" strokeWidth="2" fill="none"/>
      <Stars points={[[15,225,9],[66,278,6],[69,323,8],[111,284,5]]}/>
    </g>)}
  </>;
}

function Ears({n,p}:{n:number;p:Paint}) {
  switch(n) {
    case 0: return <g>
      <path d="M139 134Q109 108 106 67Q98 70 96 75Q101 51 110 44L106 23Q105 15 115 17Q162 29 193 86Z" fill={p("fur")}/>
      <path d="M117 40Q121 94 150 108L173 87Q156 53 117 40Z" fill={p("rose")} stroke="#7b245c" strokeWidth="2"/>
      <path d="M113 22Q158 39 173 66Q135 39 117 35L118 50Z" fill="#fffbb9" stroke="none"/>
      <path d="M133 93L128 68Q141 74 150 87L151 71Q163 83 165 98Z" fill={p("cream")} stroke="none"/>
      <path d="M126 36L135 41M143 43L149 49" stroke="#fff" strokeWidth="3"/>
    </g>;
    case 1: return <g transform="translate(0 8)">
      <path d="M152 124C123 91 103 24 131 10C159-5 186 67 184 102Z" fill={p("fur")}/>
      <path d="M159 96C146 82 117 34 137 26C154 22 173 74 173 95Z" fill={p("rose")} stroke="#881445" strokeWidth="2"/>
      <path d="M124 24Q131 9 145 16M132 58L137 69" stroke="#fffbdf" strokeWidth="4" fill="none"/>
      <path d="M144 88L142 68L153 83L156 73L164 90Z" fill={p("cream")} stroke="none"/>
    </g>;
    case 2: return <g transform="translate(0 8)">
      <path d="M149 118C148 75 125 60 104 52C84 44 93 23 105 30L127 44Q114 11 129 10Q138 8 141 25L150 52L163 68Q157 28 171 27Q186 27 181 48Q178 73 192 88Z" fill={p("gold")}/>
      <path d="M104 37Q143 51 160 85M131 19L142 53M171 34L172 56" stroke="#fffcd5" strokeWidth="4" fill="none"/>
      <path d="M102 32L121 50M125 15L135 35M169 34L173 40" fill="none" stroke="white" strokeWidth="2"/>
      <Stars points={[[109,29,7],[146,37,6],[172,24,7]]}/>
    </g>;
    default: return <g>
      {[-33,4,42].map(a=><g key={a} transform={`rotate(${a} 155 116)`}>
        <path d="M160 120Q103 142 76 80L90 84L85 71L106 83L108 73Q129 82 160 120Z" fill={p("rose")} strokeWidth="3"/>
        <path d="M98 89Q110 113 157 116M122 110L102 105M133 114L121 96" fill="none" stroke="#ffaeb5" strokeWidth="3"/>
        <circle cx="105" cy="94" r="3" fill="#fff9c6" stroke="none"/>
      </g>)}
    </g>;
  }
}

function Wings({n,p}:{n:number;p:Paint}) {
  switch(n) {
    case 0: return <g>
      <path d="M174 210Q135 89 27 89Q59 133 16 199Q82 178 66 235Q97 203 127 259Q128 220 168 250Z" fill={p("indigo")}/>
      <path d="M149 206Q107 113 39 99Q59 146 32 187Q93 172 78 221Q114 202 124 241Q127 217 158 232Z" stroke="none" fill={p("rose")}/>
      <path d="M161 233Q93 164 22 196M162 229Q121 179 69 231M124 251Q143 217 45 106M162 230Q100 110 39 100" fill="none" stroke={p("indigo")} strokeWidth="9"/>
      <path d="M153 224Q84 160 30 193M138 216Q99 182 75 224M37 96Q95 112 112 143" fill="none" stroke="#faafff" strokeWidth="2.1"/>
      <path d="M39 104Q14 91 16 66Q25 82 48 84Z" fill={p("gold")} strokeWidth="3"/>
      <Stars points={[[67,134,7],[46,166,4],[95,155,5],[101,203,4]]}/>
    </g>;
    case 1: return <g transform="translate(30 14) scale(.82 .91)">
      {[5,4,3,2,1,0].map(i=><g key={i} transform={`rotate(${-i*10} 155 213)`}>
        <path d="M168 198Q63 137 36 76Q3 155 94 192Q142 220 169 231Z" fill={p("pearl")} strokeWidth="3.3"/>
        <path d="M38 99Q52 148 112 177Q55 161 38 99Z" fill="#d1aefc" stroke="none"/>
        <path d="M48 123Q67 163 146 187" stroke="white" strokeWidth="3" fill="none"/>
      </g>)}
      <path d="M166 235Q133 267 108 245L114 237Q69 232 75 194L90 198Q62 164 76 146Q124 180 179 194Z" fill={p("pearl")} stroke="#38467a" strokeWidth="2.5"/>
      <path d="M89 166Q112 199 146 203M88 206Q113 224 136 218M120 238L147 230" stroke="white" fill="none" strokeWidth="5"/>
      <Stars points={[[57,170,6],[82,137,7],[82,238,8]]}/>
    </g>;
    case 2: return <g>
      <path d="M173 186Q115 96 49 83Q12 75 23 121Q39 174 65 191C-9 229 99 295 147 238Z" fill={p("indigo")}/>
      <path d="M153 206Q116 181 52 199Q39 236 87 247Q123 247 153 206Z" fill={p("jade")} stroke="#312774" strokeWidth="3"/>
      <path d="M150 193Q96 106 35 99Q38 158 91 184Z" fill={p("jade")} stroke="#95f9ff" strokeWidth="2"/>
      <path d="M33 99Q60 126 133 184Q67 151 33 99M41 139Q60 158 110 180Q76 177 41 139M139 211L103 247L124 237Z" fill="#172267" stroke="none"/>
      <path d="M53 109Q79 135 103 139Q71 112 53 109" fill="#fff" stroke="none"/>
      <circle cx="81" cy="218" r="21" fill="#331869" stroke="#8fffff" strokeWidth="2"/>
      <circle cx="81" cy="218" r="15.5" fill="#ffe32c" stroke="#fffa9d" strokeWidth="2"/>
      <path d="M67 225Q80 232 91 218Q87 233 75 231Z" fill="#fff372" stroke="none"/>
      <Stars points={[[77,212,6],[102,155,6],[101,243,4],[38,107,5],[111,208,4]]}/>
      <path d="M29 130L54 169M37 212Q50 266 105 248M47 91Q75 94 103 122" stroke="#fffbd2" strokeWidth="4" strokeDasharray="1 10" fill="none"/>
    </g>;
    default: return <g>
      <path d="M167 194C147 143 72 113 19 91Q16 139 40 171Q20 210 70 216Q75 252 118 239L150 261L170 224Z" fill={p("jade")}/>
      <path d="M149 203L40 171M151 210L70 216M156 217L118 239M154 199L27 103M147 201Q92 189 39 133" stroke="#205889" strokeWidth="4" fill="none"/>
      <path d="M24 101L44 164L106 184M42 178L68 207L116 210M79 220L116 232L136 219" stroke="#b2fff0" strokeWidth="2.5" fill="none"/>
      <path d="M46 116Q94 147 113 165Q94 133 46 116" fill="#ffffca" stroke="none"/>
      <path d="M33 125L41 144M45 182L60 202M80 222L100 230" stroke="#fff499" strokeWidth="4" strokeDasharray="1 9" fill="none"/>
    </g>;
  }
}

function Feet({n,p}:{n:number;p:Paint}){
  switch(n) {
    case 0: return <g transform="rotate(-19 173 267)">
      <path d="M145 282Q139 273 145 263Q135 244 153 239Q168 222 180 237Q197 233 202 257Q210 267 202 285Q193 301 170 299Q153 297 145 282Z" fill={p("fur")}/>
      <ellipse cx="173" cy="268" rx="24" ry="25" fill={p("cream")} stroke="none"/>
      <path d="M160 270Q173 256 186 270C199 287 157 290 157 278Q157 274 160 270Z" fill={p("rose")} stroke="none"/>
      {[158,173,188].map(x=><ellipse key={x} cx={x} cy={x===173?249:255} rx="5" ry="6.5" fill={p("rose")} stroke="none"/>)}
      <path d="M151 247L156 243M166 272L171 269" stroke="white" strokeWidth="3"/>
    </g>;
    case 1: return <g>
      <path d="M166 246Q136 253 121 282Q146 276 151 296Q173 284 191 298Q206 275 185 247Z" fill={p("gold")}/>
      <path d="M151 292Q157 273 170 260M188 293Q190 272 181 261" stroke="#b95027" strokeWidth="3" fill="none"/>
      <path d="M138 273L158 259M162 282L171 268" stroke="#fff1bb" strokeWidth="4"/>
      <path d="M153 251L150 232 200 226 197 253 188 247 181 257 169 250 164 255Z" fill={p("fur")} strokeWidth="3"/>
    </g>;
    case 2: return <g>
      <path d="M137 267Q142 229 178 237Q216 242 207 285Q174 302 142 291Z" fill={p("fur")}/>
      {[146,170,194].map((x,i)=><g key={x} transform={`translate(${x} ${i===1?298:290}) rotate(${i*15-22})`}>
        <path d="M-11-16C-15-40 15-39 13-20L0 0Z" fill={p("pearl")} strokeWidth="3.4"/>
        <path d="M0-28L4-16L-1-6Z" fill="#fff" stroke="none"/>
      </g>)}
      <path d="M157 249L166 244M173 244L176 245" stroke="#ffffcf" strokeWidth="4"/>
    </g>;
    default: return <g>
      <path d="M169 239Q184 260 150 270Q133 266 146 255Q160 242 140 238C106 237 110 315 174 289Q214 278 204 240Z" fill={p("fur")}/>
      <path d="M124 253Q111 300 164 288Q190 281 199 263" fill="none" stroke="#ffbcbe" strokeWidth="8"/>
      <path d="M123 253Q111 300 164 288Q190 281 199 263" fill="none" stroke="#a5324f" strokeWidth="4" strokeDasharray="1 9"/>
      <path d="M167 269Q185 257 180 249" fill="none" stroke="#fff8bc" strokeWidth="3"/>
    </g>;
  }
}

function Face({n,p}:{n:number;p:Paint}){
  const sleepy=n===1, surprised=n===2;
  return <g stroke="none">
    {[false,true].map(right=><g key={+right} transform={right?mirror:undefined}>
      <ellipse cx="158" cy="164" rx="23" ry="13" fill={p("blush")}/>
      <path d="M147 164L150 161M154 165L158 161" stroke="#fffade" strokeWidth="2.2"/>
      <path d="M161 105Q170 92 183 100Q168 101 161 105" fill="#671f42" transform={surprised?"translate(2 -7)":undefined}/>
      {sleepy||right&&n===3
        ? <g fill="none">
          <path d={sleepy?"M157 138Q177 155 198 138":"M157 143Q176 121 197 143"} stroke={ink} strokeWidth="7"/>
          <path d="M161 141L152 141M167 145L159 149" stroke={ink} strokeWidth="4"/>
        </g>
        : <g transform={surprised?"translate(0 -6)":undefined}>
          <path d="M156 125Q144 114 147 110Q152 115 162 115Q179 99 196 118Q203 127 201 142Q198 160 179 160Q154 160 156 125" fill={ink}/>
          <ellipse cx="179" cy="134" rx="20" ry="23" fill={p("iris")}/>
          <ellipse cx="180" cy="129" rx="15.5" ry="18" fill="#160d32"/>
          <path d="M164 143Q181 163 195 144Q181 168 164 143" fill="#9fffff"/>
          <g transform={right?"translate(358) scale(-1 1)":undefined}>
            <ellipse cx="170" cy="121" rx="7.6" ry="8.3" fill="#fff"/>
            <ellipse cx="191" cy="135" rx="3.2" ry="4.2" fill="#ffc4fd"/>
            <Stars points={[[179,146,5]]}/>
          </g>
        </g>}
    </g>)}
    <path d="M212 152Q219 148 228 152Q227 159 220 160Q213 158 212 152Z" fill={ink}/>
    <path d="M217 153L220 153" stroke="#dc8cc2" strokeWidth="2"/>
    {n===0&&<>
      <path d="M199 166Q220 173 241 166Q238 190 220 190Q202 190 199 166Z" fill="#47113e" stroke={ink} strokeWidth="3.2"/>
      <path d="M205 181Q219 172 234 181Q219 195 205 181" fill="#ff7791"/>
      <path d="M203 169L210 170 207 175Z" fill="white"/>
    </>}
    {sleepy&&<path d="M207 174Q213 178 220 171Q227 178 233 174" fill="none" stroke={ink} strokeWidth="4"/>}
    {surprised&&<>
      <circle cx="220" cy="177" r="13" fill={ink}/>
      <path d="M212 184Q220 178 228 184Q220 191 212 184" fill="#ff6988"/>
    </>}
    {n===3&&<>
      <path d="M200 169Q213 178 221 167Q228 174 240 166" stroke={ink} strokeWidth="4" fill="none"/>
      <path d="M218 171Q225 194 237 183L238 169Q231 173 221 167Z" fill={p("rose")} stroke={ink} strokeWidth="3"/>
      <path d="M228 172L230 177" stroke="#eb636d" strokeWidth="2.5"/>
    </>}
  </g>;
}

function Familiar({recipe,p}:{recipe:Recipe;p:Paint}){
  return <g stroke={ink} strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round">
    {[0,1].map(i=><g key={i} transform={i?mirror:undefined}>
      <Wings n={recipe.wings} p={p}/>
      <Ears n={recipe.ears} p={p}/>
    </g>)}
    <path d="M160 207C140 282 174 298 220 298C269 298 296 274 280 207Z" fill={p("fur")}/>
    <path d="M178 249L187 254 195 220H250L252 251 263 245Q268 287 220 294Q175 289 178 249" fill={p("cream")} stroke="none"/>
    <path d="M218 200Q137 167 82 254L120 248 107 278Q160 277 158 238Q167 222 218 218" fill={p("jade")} strokeWidth="3"/>
    <path d="M116 240Q146 204 187 208Q145 213 116 240" fill="#b8ffec" stroke="none"/>
    {[0,1].map(i=><g key={i} transform={i?mirror:undefined}>
      <path d="M156 198Q120 210 126 241L132 234C127 250 151 270 165 246L171 251Q179 232 169 218" fill={p("fur")}/>
      <path d="M126 237Q145 232 167 241Q160 266 142 253Z" fill={p("cream")} stroke="none"/>
      <path d="M135 223L139 216" stroke="#fffbbe" strokeWidth="4"/>
      <Feet n={recipe.feet} p={p}/>
    </g>)}
    <path d="M150 183Q220 202 295 183L290 202Q269 224 220 228Q163 220 150 205Z" fill={p("jade")}/>
    <path d="M162 208Q215 227 258 216" stroke="#6efffe" fill="none" strokeWidth="3"/>
    <path d="M220 196L240 216 220 241 200 216Z" fill={p("gold")} strokeWidth="3.3"/>
    <path d="M220 203L233 216 220 233 207 216Z" fill={p("jade")} stroke="#822948" strokeWidth="2"/>
    <path d="M220 205L211 216 220 214 226 211Z" fill="white" stroke="none"/>
    <path d="M126 146Q116 99 165 82L154 74Q173 68 197 72Q189 56 175 50Q194 43 217 59Q218 45 240 35Q233 53 245 66Q257 57 281 62L270 76Q321 89 314 143L329 139Q326 154 313 165L323 171Q285 212 220 210Q152 212 117 171L127 165Q114 151 111 139Z" fill={p("fur")}/>
    <path d="M130 147Q136 115 166 123Q188 126 201 145Q219 134 239 145Q254 122 275 122Q299 121 311 146L303 164L315 161Q285 199 261 197L270 193Q219 219 170 193L178 197Q151 194 126 161L136 166Z" fill={p("cream")} stroke="none"/>
    {[0,1].map(i=><g key={i} transform={i?mirror:undefined} stroke="none">
      <path d="M124 149L128 141L143 146L149 153M130 154L137 153L142 158Z" fill={p("fur")}/>
      <path d="M134 115Q141 90 171 87Q151 92 134 115M157 80Q181 75 195 78L174 84Z" fill="#fffbc0"/>
      <path d="M194 79Q199 98 211 100Q204 92 202 80ZM187 76L191 89L180 79Z" fill="#802052" opacity=".4"/>
      <path d="M133 169Q143 184 177 195Q153 184 133 169" fill="#fffbeb"/>
    </g>)}
    <path d="M190 53Q207 59 213 70L199 63Z" fill="#fffab2" stroke="none"/>
    <path d="M220 68L231 87 220 106 209 87Z" fill={p("gold")} stroke="#ae3e49" strokeWidth="1.8"/>
    <path d="M220 74L226 86 220 99 214 86Z" fill={p("jade")} stroke="none"/>
    <Stars points={[[218,81,4],[144,106,5],[203,218,6]]}/>
    <Face n={recipe.mood} p={p}/>
  </g>;
}

export function CreatureArt({recipe=initial,label}:{recipe?:Recipe;label?:string}) {
  const id="hyb-"+useId().replace(/[^a-z0-9]/gi,"");
  const p=paint(id);
  return <svg xmlns="http://www.w3.org/2000/svg" width="440" height="340" viewBox="0 0 440 340" role="img"
    aria-label={label} aria-hidden={!label} className="hyb-art">
    <Pigments id={id} color={recipe.color}/>
    <Shrine p={p}/>
    <Familiar recipe={recipe} p={p}/>
  </svg>;
}

const samples={
  ears: {view:"62 0 135 135",Draw:Ears},wings: {view:"5 71 182 198",Draw:Wings},
  feet: {view:"110 214 104 104",Draw:Feet},mood: {view:"131 86 178 112",Draw:Face}
};
type Props={es:boolean;start?:Recipe;onDraft?:(recipe:Recipe)=>void;onForge:(recipe:Recipe)=>void};
export default function Hybrid({es,onForge,start,onDraft}:Props){
  const [recipe,select]=useState(start??initial);
  function setRecipe(next:Recipe){select(next);onDraft?.(next);}
  const [line,setLine]=useState(false);
  const id="hybs-"+useId().replace(/[^a-z0-9]/gi,"");
  const p=paint(id), l=+es;
  function shuffle(){
    const next={...recipe};
    for(const key of parts) next[key]=Math.floor(Math.random()*(traits[key].length-1));
    next.color=(recipe.color+1+Math.floor(Math.random()*(colors.length-1)))%colors.length;
    setRecipe(next);
  }
  return <div className="hyb-wrap"><div className="hyb-mixer">
    <div className="hyb-stage">
      <div className="hyb-portrait" aria-live="polite">
        <CreatureArt recipe={recipe} label={describe(recipe,es)}/>
        {line&&<div className="hyb-guide" aria-hidden/>}
        <button type="button" className="hyb-fold" aria-label={es?"Línea de simetría":"Symmetry line"}
          title={es?"Línea de simetría":"Symmetry line"} aria-pressed={line} onClick={()=>setLine(!line)}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M12 1V23" strokeDasharray="2 3"/><path d="M8 5L2 18H8ZM16 5L22 18H16Z"/>
          </svg>
        </button>
      </div>
      <div className="hyb-buttons">
        <button type="button" onClick={shuffle} data-hyb-shuffle>
          <svg width="19" height="19" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" aria-hidden>
            <path d="M2 5h3c6 0 7 14 13 14h4m-3-3 3 3-3 3M2 19h3q2 0 4-3m5-8q2-3 4-3h4m-3-3 3 3-3 3"/>
          </svg>{es?"Mezclar":"Shuffle"}
        </button>
        <button type="button" onClick={()=>onForge(recipe)} data-hyb-forge>
          <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <rect x="4" y="2" width="16" height="20" rx="3"/><path d="M8 18H16M12 6L15 10 12 14 9 10Z"/>
          </svg>{es?"Crear carta":"Make card"}
        </button>
      </div>
    </div>
    <div className="hyb-controls">
      <svg width="0" height="0" aria-hidden style={{position:"absolute"}}><Pigments id={id} color={recipe.color}/></svg>
      {parts.map(key=>{
        const [title,...options]=traits[key];
        const {view,Draw}=samples[key];
        return <div key={key} className="hyb-row" role="group" aria-label={title[l]}>
          <div><strong>{title[l]}</strong><small>{options[recipe[key]][l]}</small></div>
          {options.map((option,i)=><button type="button" key={i} data-hyb-part={key} data-choice-index={i}
            aria-pressed={recipe[key]===i} title={option[l]} aria-label={option[l]} onClick={()=>setRecipe({...recipe,[key]:i})}>
            <svg width="48" height="44" viewBox={view} stroke={ink} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" aria-hidden>
              <Draw p={p} n={i}/>
            </svg>
          </button>)}
        </div>;
      })}
      <div role="group" className="hyb-row hyb-colors" aria-label="Color">
        <div><strong>Color</strong><small>{colors[recipe.color][l]}</small></div>
        {colors.map((c,i)=><button key={c[0]} type="button" data-hyb-part="color" data-choice-index={i}
          aria-label={c[l]} title={c[l]} aria-pressed={recipe.color===i} onClick={()=>setRecipe({...recipe,color:i})}
          style={{background:`radial-gradient(circle at 30% 10%,${c[2]},${c[3]} 40%,${c[4]} 90%)`}}>
          {recipe.color===i&&<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M4 12L10 18L20 6"/>
          </svg>}
        </button>)}
      </div>
    </div>
  </div></div>;
}
