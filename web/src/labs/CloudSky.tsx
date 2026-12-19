import day from "../assets/sky/day.webp";
import weather from "../assets/sky/weather.webp";
import type {CloudKind} from "./skyGuide";

type Sky = CloudKind | "clear";
const repeat = (count:number) => Array.from({length:count},(_,i)=>i);

function Lift({stage,dry}:{stage:number;dry:boolean}) {
  const wet=stage===2&&!dry;
  const y=[291,202,126][stage], r=[38,56,76][stage];
  return <>
    <path d={`M309 346V${y+r-6}`} stroke="#0a74a9" strokeWidth="10" strokeLinecap="round" strokeDasharray="7 16"/>
    <path d={`M309 346V${y+r-6}`} stroke="#fffecc" strokeWidth="6" strokeLinecap="round" strokeDasharray="7 16"/>
    <g transform={`translate(309 ${y})`}>
      <circle r={r} stroke="#165989" strokeWidth="5" fill={wet?"#0563a1":"#b5f4ff"} fillOpacity=".75"/>
      <circle r={r-3} stroke="white" strokeWidth="3" fill="none" strokeDasharray="9 5"/>
      {repeat(12).map(i=><g key={i} transform={`translate(${(i%4-1.5)*r*.385} ${(Math.floor(i/4)-1)*r*.45+i%2*4})`}>
        {wet&&<><circle r="11.5" fill="#65daff" stroke="white" strokeWidth="2"/><circle cx="-5" cy="-5" r="2.4" fill="#fff"/></>}
        <circle r="3" fill="#534170"/>
      </g>)}
      {stage<2&&<path d={`M-19 ${-r-23}l19-20 19 20M0 ${-r-42}v31`} stroke="#fff" fill="none" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round"/>}
    </g>
  </>;
}

const scenes:Record<Sky|"sunset",number>={
  cumulus:0,stratus:1,cirrus:2,stratocumulus:3,altocumulus:4,altostratus:5,
  cirrocumulus:6,cirrostratus:7,nimbostratus:8,cumulonimbus:9,clear:10,sunset:11
};

export function CloudSky({kind,mini=false,lift,zoom=false}:{kind:Sky|"sunset";mini?:boolean;zoom?:boolean;lift?:{stage:number;dry:boolean}}) {
  const n=scenes[kind],x=n%2*627+3,y=Math.floor(n%6/2)*418+4;
  const crop=zoom?[x+109,y+8,403,261]:[x,y,621,410];
  return <svg width="640" height={mini?285:396} className="sky-scene" viewBox={mini?"0 0 640 285":"0 0 640 396"} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <svg width="640" height="396" viewBox={crop.join(" ")} preserveAspectRatio="none" overflow="hidden">
      <image href={n<6?day:weather} width="1254" height="1254"/>
    </svg>
    {lift&&<Lift {...lift}/>}
  </svg>;
}
