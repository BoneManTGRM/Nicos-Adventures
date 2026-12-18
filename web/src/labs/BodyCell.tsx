import {useId} from "react";
import type {Layer} from "./bodyParts";

const plates = {
 heart: ["Heart muscle cell","Célula del músculo cardiaco",
  "Short, branching cells meet at dark seams so heart muscle can contract together.",
  "Las células ramificadas se unen en líneas oscuras para que el músculo cardiaco se contraiga en conjunto."],
 brain: ["Neuron","Neurona",
  "The branches receive signals. The long axon carries a signal away from the cell body.",
  "Las ramas reciben señales. El axón largo lleva la señal desde el cuerpo de la célula."],
 lungs: ["Air sac and blood cells","Alvéolo y células de la sangre",
  "The thin wall between an air sac and a tiny blood vessel lets oxygen pass into the blood.",
  "La pared delgada entre un alvéolo y un vaso sanguíneo permite que el oxígeno pase a la sangre."],
 bone: ["Bone cell","Célula ósea",
  "A bone cell called an osteocyte lives inside hard bone. Its tiny extensions reach through channels.",
  "Una célula llamada osteocito vive dentro del hueso duro. Sus prolongaciones pasan por canales diminutos."],
 muscle: ["Skeletal muscle fiber","Fibra de músculo esquelético",
  "A muscle fiber is a long cell. When it contracts, tiny filaments slide past each other, making the fiber shorter.",
  "Una fibra muscular es una célula larga. Cuando se contrae, unos filamentos diminutos se deslizan unos sobre otros y la fibra se acorta."],
} as const;

type Plate = keyof typeof plates;
export function plateFor(layer: Layer, part: string): Plate | null {
 if (layer === "bones") return "bone";
 if (layer === "muscles") return "muscle";
 return part === "heart" || part === "brain" || part === "lungs" ? part : null;
}

export function BodyCell({plate,es}:{plate:Plate;es:boolean}){
 const id=useId(), p=plates[plate], lang=es?1:0;
 const palette=plate==="brain"?["#ffe49b","#b64383"]:plate==="bone"?["#c8fff5","#239798"]:["#ffc0a4","#c13a61"];
 const fill="url(#"+id+"-tissue)";
 return <figure className="nb-micro" data-body-micro={plate}>
  <svg viewBox="0 0 280 154" role="img" aria-labelledby={id+"-title"}>
   <title id={id+"-title"}>{p[lang]}</title>
   <defs>
    <linearGradient id={id+"-tissue"} x2="85%" y2="100%">
     <stop stopColor={palette[0]}/><stop offset=".55" stopColor={palette[1]}/><stop offset="1" stopColor="#3b2858"/>
    </linearGradient>
    <pattern id={id+"-grid"} width="14" height="14" patternUnits="userSpaceOnUse"><path d="M14 0H0V14" fill="none" stroke="#67bdc6" strokeOpacity=".14"/></pattern>
   </defs>
   <rect width="280" height="154" fill="#0b1927"/><rect width="280" height="154" fill={"url(#"+id+"-grid)"}/>
   {(plate==="heart"||plate==="muscle")&&<>
    {[37,77,117].map((y,i)=><g key={y} transform={"translate(0 "+y+")"}>
      {plate==="heart"&&i!==1&&<path d={i===0?"M164 0L212 39":"M97 0L149 -39"} stroke={fill} strokeWidth="20" strokeLinecap="round"/>}
      <rect x="23" y="-12" width="234" height="24" rx="12" fill={fill} stroke="#efaaa9" strokeOpacity=".7"/>
      {Array.from({length:22},(_,j)=><path key={j} d={"M"+(34+j*10)+" -8v16"} stroke="#622040" strokeOpacity=".7" strokeWidth={j%4===0?3:1}/>)}
      {plate==="heart"?<><ellipse cx={i===0?94:158} cy="0" rx="9" ry="4" fill="#392442"/><path d="M130 -12l3 6 -3 6 3 6 -3 6" stroke="#4c2141" fill="none" strokeWidth="3"/></>:
      [44,120,222].map(x=><ellipse key={x} cx={x} cy={i===1?8:-8} rx="7" ry="2.5" fill="#45204d"/>)}
    </g>)}
   </>}
   {plate==="brain"&&<>
    <path d="M100 73L74 48 38 42 22 25M74 48L56 20M105 73L110 46 134 23 152 18M111 46L100 20M91 87L62 103 34 98 17 111M61 103L44 131M105 91L119 112 108 136" fill="none" stroke={fill} strokeWidth="4" strokeLinecap="round"/>
    <path d="M102 76c60-14 71 31 111 18l38-15m-39 15 34 18m-34-18 24 28" fill="none" stroke="#ffad9d" strokeWidth="4" strokeLinecap="round"/>
    {[136,156,177].map((x,i)=><rect key={x} x={x} y={75+i*5} width="17" height="8" rx="4" fill="#ffc778" transform={"rotate(19 "+x+" "+(78+i*5)+")"}/>)}
    <path d="M81 81Q86 66 104 60Q114 72 127 80Q109 83 107 102Q95 89 81 81Z" fill={fill} stroke="#ffd59a"/>
    <ellipse cx="104" cy="80" rx="8" ry="9" fill="#572756" stroke="#f6a8a5"/>
   </>}
   {plate==="lungs"&&<>
    <path d="M23 91C46 55 76 122 106 95s43-30 66-11 47 38 88-4" fill="none" stroke="#e972a5" strokeWidth="25" strokeLinecap="round"/>
    <path d="M23 91C46 55 76 122 106 95s43-30 66-11 47 38 88-4" fill="none" stroke="#682c59" strokeWidth="18" strokeLinecap="round"/>
    {[[58,86],[87,101],[122,86],[165,81],[202,107],[237,93]].map(([x,y],i)=><ellipse key={x} cx={x} cy={y} rx="8" ry="4" fill="#ef646b" stroke="#ffb1a4" transform={"rotate("+ (i%2?18:-18)+" "+x+" "+y+")"}/>)}
    <path d="M106 20v25c-15-11-37-1-34 18 3 15 30 18 41 7 9 15 43 13 51-4 8-21-13-36-34-27V20" fill={fill} fillOpacity=".55" stroke="#ffbead" strokeWidth="3"/>
    {[99,118,137].map((x,i)=><path key={x} d={"M"+x+" 59v"+(14+i*5)+"m-3-3 3 4 3-4"} stroke="#8df3ee" strokeWidth="2" fill="none"/>)}
   </>}
   {plate==="bone"&&<>
    {[21,39,58].map(r=><ellipse key={r} cx="141" cy="76" rx={r*1.51} ry={r} fill="none" stroke="#469ca3" strokeWidth="7" opacity=".43"/>)}
    {Array.from({length:12},(_,j)=>{const a=j*Math.PI/6;return <path key={j} d={"M140 76L"+(140+79*Math.cos(a))+" "+(76+47*Math.sin(a))} stroke="#8ad7cc" strokeWidth="2"/>;})}
    <path d="M113 76q17-9 26-20 9 15 27 20-17 4-25 23-11-15-28-23z" fill={fill} stroke="#b2f6e7"/>
    <ellipse cx="140" cy="77" rx="10" ry="7" fill="#224b66" stroke="#90e4db"/>
   </>}
  </svg>
  <figcaption><strong>{p[lang]}</strong><p>{p[lang+2]}</p>
   <small>{es?"Ilustración simplificada, no está a escala.":"Simplified illustration, not to scale."}</small>
  </figcaption>
 </figure>;
}
