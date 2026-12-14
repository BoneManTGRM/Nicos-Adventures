import { memo, useId } from "react";

// All illustrations share the experiment's 216 × 276 coordinate space.
// Keep the center lane quiet so the moving object stays readable on a phone.
const colors: Record<string, string[]> = {
  Earth:    ["#0073da","#4ee3ff","#ffefab","#4395bd","#12687e","#0d493d","#3fc68a","#beed64"],
  Moon:     ["#070e32","#313580","#c280db","#8787d9","#66679e","#40467f","#8589ba","#d7e2ff"],
  Mercury:  ["#060921","#281c3b","#ff843e","#edaa7e","#ae6e64","#422940","#86615f","#ffcb91"],
  Venus:    ["#9d2a26","#f87124","#ffe462","#e57e13","#be5027","#5f1e2c","#d5461e","#ffb51e"],
  Mars:     ["#a33757","#ff8264","#ffe288","#e4745c","#b34337","#6c2534","#da5633","#ffb259"],
  Jupiter:  ["#621e52","#ed7064","#ffeb9b","#da4c4f","#a83443","#6c2344","#f1664c","#ffe097"],
  Saturn:   ["#26346a","#b273b7","#ffd682","#e88168","#aa5472","#6b3865","#ff9b50","#fff0b0"],
  Uranus:   ["#102b70","#056cb3","#89ffea","#3cb8ce","#3465a8","#273c92","#1acfd4","#a7ffe7"],
  Neptune:  ["#0c1049","#222f9c","#21c2ed","#3066d9","#2834a5","#101659","#295bff","#7eefff"],
  Europa:   ["#041334","#175198","#42fffa","#71bdd9","#3484cd","#114886","#5fdcf4","#d8ffff"],
  Io:       ["#170c41","#70255a","#ff8b52","#e74927","#8a2f36","#461834","#df6321","#ffe650"],
  Ganymede: ["#091c39","#154e70","#d296ed","#8a7aad","#5c5595","#233766","#5796bc","#c0eff8"],
  Titan:    ["#823125","#ef7b23","#ffe590","#cd7333","#8b3940","#391c49","#703155","#ffd777"],
  Pluto:    ["#07082b","#243887","#4adfff","#5496bd","#5066ad","#2a285d","#b3758f","#f6d1bd"],
};

function Stars() {
  return <>
    {Array.from({length:39},(_,i)=>
      <circle key={i} cx={(i*173+7)%217} cy={(i*i*13 + 6*i+8)%144} r={.45+(i%4)*.27}
        fill={i%2 ? "#c5eeff":"#fff"} opacity={.45+.1*(i%6)}/>)}
    <path fill="#fff9d2" d="M29 30l1.5 7L35 39l-4.5 1.5L29 47l-1.5-6.5L23 39l4.5-2ZM188 105l1 6 4 1-4 1-1 6-1-6-4-1 4-1ZM73 12l1 4 3 1-3 1-1 4-1-4-3-1 3-1Z"/>
    <path d="M5 110l65-28-28 16Z" fill="#ffe9d2" opacity=".45"/>
    <circle cx="69" cy="83" r="1.8" fill="white"/>
  </>;
}

function Satellite({name,id}:{name:string;id:string}) {
  const earth=name==="Moon";
  const charon=name==="Pluto";
  const saturn=name==="Titan";
  const x=name==="Ganymede"||charon ? 49:173;
  const radius=earth?34:charon?25:saturn?26:name==="Io"?49:name==="Europa"?37:32;
  return <g transform={`translate(${x} ${name==="Io"?41:57}) rotate(${saturn?-22:16}) scale(${radius/40})`}>
    <defs>
      <clipPath id={id+"disk"}><circle r="40"/></clipPath>
      <radialGradient id={id+"dim"} cx=".2" cy=".22" r=".84">
        <stop stopColor="white" stopOpacity=".48"/><stop offset=".45" stopColor="white" stopOpacity="0"/>
        <stop offset=".72" stopColor="#291a76" stopOpacity=".14"/><stop offset=".77" stopColor="#160f54" stopOpacity=".58"/>
        <stop offset=".95" stopColor="#160f54" stopOpacity=".87"/><stop offset="1" stopColor="#adaaff" stopOpacity=".65"/>
      </radialGradient>
    </defs>
    <circle r="47" fill="#b2f8ff" opacity=".12"/>
    {saturn && <ellipse rx="79" ry="14" fill="none" stroke="#ffd999" strokeWidth="11"/>}
    <g clipPath={`url(#${id}disk)`}>
      <circle r="40" fill={earth?"#199aff":charon?"#b49ac3":"#ffe2a1"}/>
      {earth ? <>
        <path d="M-45-31l21 3 3 6 15-4 7 10-8 8-5 1-6 11 9 6 15 1 6 6-3 6-7 4-4 16-8-7-1-11-4-6 2-9-21-12Zm79-2-20 12 6 5 13-7-3 8-13 5 4 11-9 8 10 10 12 1 9 15 4-57Z" fill="#79e460"/>
        <path d="M-38-30q19 12 39 3t37 2M-48 10q29 8 40 5M-27-6q11 4 34-1M-9 32q25 1 47-3" fill="none" stroke="white" strokeWidth="3" opacity=".75"/>
      </> : charon ? <>
        <path fill="#693965" d="M-42-24l12 3 5 12 24-11 9-12 29 4L21-48h-66Z"/>
        <circle cx="12" cy="12" r="12" fill="#856c9b"/><circle cx="-16" cy="18" r="7" fill="#8674ad"/>
      </> : <>
        <path fill="none" stroke={saturn?"#da9d53":"#d9784d"} strokeWidth="9" d="M-44-22Q-4-13 45-21M-45-9Q-6-1 45-9M-44 9Q2 18 44 8M-41 27Q8 33 44 23"/>
        <path d="M-44-28Q0-20 44-30M-44 1Q-3 9 44 0M-40 18Q0 27 40 17" fill="none" stroke="#fffbdb" strokeWidth="4"/>
        {!saturn&&<><ellipse cx="-12" cy="12" rx="15" ry="8" fill="#ffce7b"/><ellipse cx="-12" cy="12" rx="10" ry="5" fill="#d73f30"/></>}
      </>}
      <circle r="40" fill={`url(#${id}dim)`}/>
    </g>
    {saturn && <>
      <path d="M-79 0a79 14 0 0 0 158 0" fill="none" stroke="#fff1ae" strokeWidth="11"/>
      <path d="M-87 0a87 21 0 0 0 174 0" fill="none" stroke="#fff8e8" strokeWidth="3"/>
    </>}
  </g>;
}

function Ground({name,tones}:{name:string;tones:string[]}) {
  const [,,,far,near,shade,tone,light]=tones;
  const ice=name==="Europa"||name==="Ganymede"||name==="Pluto";
  return <>
    <path fill={far} d="M0 166l24-16 14 5 34-21 33 23 12-2 29 14 26-40 12-3 35 30v120H0Z"/>
    <path fill={light} d="M34 158l38-24 31 21-26-10-9 5-3-7Zm112 11 26-40 12-3 35 30-38-20-12 17-2-5Z"/>
    <path d="M0 126l35 23 19 5 22 20 17 4 17 10 54-25 13-2 41-20v130H0Z" fill={near}/>
    <path d="M0 138l33 20-4 4 20 7-10 2 32 15-30 5-41 13Zm216 14-47 21 11 1-42 20 78-8Z" fill={shade} opacity=".62"/>
    <path d="M0 192q49-19 98-5t118-11v100H0Z" fill={tone}/>
    <path d="M0 206q46-25 115-10t101-11v86H0Z" fill={light}/>
    <path d="M0 211q47-10 83 3t133-8v64H0Z" fill={tone}/>
    <path d="M0 245q41-18 89-7t127-12V276H0Z" fill={light}/>
    {ice&&<>
      <path fill={near} d="m0 219 18-4 18-56 24 50 17 5 13-32 28 42-79 7Zm143 8 14-21 33-52 15 63 11 1v39Z"/>
      <path fill={light} d="m36 159 24 50 17 5-33-5Zm54 23 28 42-24-12Zm100-28 15 63-28-16Z"/>
      <path fill={shade} d="m0 256 85-22-9-3 61-13-44 13 12 5-68 20Zm165 0-36-11 30-6-22 7 65 10Z"/>
    </>}
    {["Moon","Mercury","Ganymede"].includes(name)&&[[40,192,15],[177,240,26],[202,206,10],[58,235,24],[121,212,8]].map(([x,y,r])=>
      <g key={x}>
        <ellipse cx={x} cy={y+3} rx={r+3} ry={r*.36} fill={light}/>
        <ellipse cx={x} cy={y} rx={r} ry={r*.31} fill={shade}/>
        <ellipse cx={x+3} cy={y+2} rx={r*.78} ry={r*.21} fill={near}/>
      </g>)}
    {name==="Moon"&&<>
      <path d="M43 226V146" stroke="#212c55" strokeWidth="4"/>
      <path d="M45 146q8-7 20-1t21 1l-5 10 5 12q-10 4-21-1t-20 1Z" fill="#ff514f"/>
      <path d="m59 145 2 7 7 2-6 3 2 7-6-5-6 3 2-6-4-5 6 1Z" fill="#fff4b5"/>
    </>}
    {name==="Earth"&&<>
      <path fill="#fff" d="m20 153 52-19 33 23-32-10-8 6-5-6Zm126 16 26-40 12-3 35 30-34-12-10 6-3-8Z"/>
      <path d="M0 231q53 7 94-18t122-4v49H0Z" fill="#10a566"/>
      {[[37,157,1],[16,133,1.5],[71,184,.56],[184,152,1.12],[212,120,1.7]].map(([x,y,s])=>
        <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
          <path fill={shade} d="M0 0l-16 31h7l-13 19h8l-11 18H-3v8h6v-8h22L14 50h8L9 31h7Z"/>
          <path fill="#22a770" d="m0 0-16 31h7l-13 19h8l-11 18L1 56l-7-1L1 39h-6l5-14Z"/>
        </g>)}
      <path d="M0 231q30-16 87 3t129-2V276H0Z" fill="#82da48"/>
      <path fill="#fffba0" d="M57 236l-3-9 8 6 4-12 1 14Zm119 8 5-12 1 10 13-5-10 8Z"/>
    </>}
    {name==="Titan"&&<>
      <path fill="#2b275a" d="M0 216q72 0 128-13t88 0V276H0Z"/>
      <path stroke="#ebaf76" strokeWidth="3" strokeLinecap="round" d="M36 227h26m-7 7h34m-49 11h17m91-23h32m-19-5h31"/>
      <path d="m0 237 36 9 44 4 18 7H0Zm216-27-31 14-48 18 78-9Z" fill="#ec7b3a"/>
    </>}
    {name==="Mars"&&<>
      <path d="M0 119h42l4 31 14 3 6 32 29 21-95 5Zm216 28h-30l-9 29-18 3-4 26-21 18 82-9Z" fill={shade}/>
      <path d="M0 119h42l4 31 14 3 6 32 29 21-35-8-24-34-12-2-4-35Zm216 28h-30l-9 29-18 3-4 26-21 18 34-14 5-20 19-12 6-24Z" fill="#ff8041"/>
      <path d="m0 242 19-11 24-4 11 10 29 8Zm200 7-43-6 17-6 17-1Z" fill="#933330"/>
    </>}
    {(name==="Io"||name==="Venus")&&<>
      <path d="M0 140l30-11 16-26h22l30 45 39 19 79-7v40H0Z" fill={shade}/>
      <path d="m0 168 30-16 21-49h13l9 33-10-10-5 34-9 9 3-39-11 27Zm66-65 28 40 26 19-25-1-21-25Z" fill="#fa481b"/>
      <path stroke="#ffe945" strokeWidth="4" fill="none" d="M46 103h22m-11 0-3 34-10 24m19-57 10 18 4 11M1 192q23-19 70-4t157-14"/>
      <path d="M55 102Q32 44-10 73q48-45 67 19Q64 41 103 67q-40-11-43 34Z" fill="#ff8746"/>
      <path d="M57 104Q40 72 35 76q16-5 21 14Q63 68 78 74q-14 3-17 30Z" fill="#fff48c"/>
      <path d="M4 253l11-29 20-8 44 28 88-24 12 3 37-13V276H0Z" fill={shade}/>
      <path d="m0 244 61 6-9-6 42 6 56-11-36 14 99-7-46 12H0Z" fill="#ff9534"/>
    </>}
  </>;
}

function Clouds({tones,name}:{tones:string[];name:string}) {
  const [,,,far,near,shade,tone,light]=tones;
  return <>
    {name==="Saturn"&&<g transform="rotate(-25 110 65)" fill="none" stroke="#ffefc5">
      <ellipse cx="104" cy="-80" rx="392" ry="131" strokeWidth="21" opacity=".75"/>
      <ellipse cx="104" cy="-80" rx="392" ry="149" strokeWidth="5"/>
      <ellipse cx="104" cy="-80" rx="392" ry="158" strokeWidth="2" opacity=".7"/>
    </g>}
    {name==="Uranus"&&<path d="M0 0h164Q20 44 193 65T78 133Q249 91 93 74T0 0Z" fill="#74ffd3" opacity=".45"/>}
    <path d="M0 90Q111 118 216 72v24Q82 127 0 90Zm0 18q48 25 133 2T216 113v44H0Z" fill={light} opacity=".54"/>
    <path d="M0 148q60-4 109-22t109-4v151H0Z" fill={far}/>
    <path d="M0 149q58 20 114-4t102 9v109H0Z" fill={near}/>
    {(name==="Jupiter"||name==="Neptune")&&
      <g transform={name==="Jupiter"?"translate(166 131) rotate(-13)":"translate(44 147) rotate(14)"}>
        <ellipse rx="65" ry="34" fill={light}/>
        <ellipse rx="54" ry="28" fill={name==="Jupiter"?"#ee3d17":"#121157"}/>
        <path d="M-47 2C-32-27 54-31 43 2S-43 28-23 1C-8-17 33-4 16 4" fill="none" stroke={tone} strokeWidth="7"/>
      </g>}
    {[[0,164,1],[166,170,.8],[-34,203,1.6],[117,234,1.4]].map(([x,y,size],index)=>
      <g key={index} transform={`translate(${x} ${y}) scale(${size})`}>
        <path d="M-12 22q0-38 31-29Q40-48 70-9q27-10 31 14 22-10 28 23v48H-19Z" fill={index%2?tone:light}/>
        <path d="M-10 48q8-44 43-25 36-42 53-4 37-15 43 25v40H-14Z" fill={index>1?shade:near}/>
        <path fill="#fff" opacity=".64" d="M21-7q12-22 33-13Q36-22 21-7Zm48 1q19-7 28 7Q83-9 69-6Z"/>
      </g>)}
    <path d="M0 243q75-21 121 0t95-8V276H0Z" fill={shade}/>
  </>;
}

export default memo(function Terrain({name}:{name:string}) {
  const id=useId().replace(/[^a-zA-Z0-9]/g,"");
  const tones=colors[name] ?? colors.Earth;
  const giant=["Jupiter","Saturn","Uranus","Neptune"].includes(name);
  const sun=name==="Mercury"?42:name==="Earth"?24:name==="Mars"?16:name==="Venus"?29:10;
  return <g>
    <defs>
      <linearGradient id={id+"sky"} x1="0" x2="0" y1="0" y2="1">
        <stop stopColor={tones[0]}/><stop offset=".4" stopColor={tones[1]}/><stop offset=".78" stopColor={tones[2]}/>
      </linearGradient>
      <radialGradient id={id+"halo"}>
        <stop stopColor="#fffdd1"/><stop offset=".44" stopColor="#ffe577" stopOpacity=".6"/><stop offset="1" stopColor="#ffe577" stopOpacity="0"/>
      </radialGradient>
    </defs>
    <rect width="216" height="276" fill={`url(#${id}sky)`}/>
    {!["Earth","Venus","Mars","Titan"].includes(name)&&<Stars/>}
    {["Moon","Europa","Io","Ganymede","Titan","Pluto"].includes(name)
      ? <Satellite name={name} id={id}/>
      : <g transform={`translate(${name==="Mars"?50:178} ${name==="Mercury"?35:51})`}>
          <circle r={sun*2.6} fill={`url(#${id}halo)`}/>
          <circle r={sun} fill={name==="Earth"?"#ffe55c":"#fff6c2"} stroke="white" strokeWidth="2"/>
        </g>}
    {["Earth","Venus","Mars","Titan"].includes(name)&&<g fill="#fffdea" opacity={name === "Earth" ? .96 : .46}>
      <path d="M-14 70q5-22 23-15 16-29 40 1 17-6 23 8 16-3 20 9H-14ZM125 103q6-11 15-7 9-23 30-12 21-20 37 5l9-5v19Z"/>
      <path d="M37 90h25m-12 8h36m83 16h46" stroke="#fff" strokeWidth="4" strokeLinecap="round"/>
    </g>}
    {giant?<Clouds tones={tones} name={name}/>:<Ground tones={tones} name={name}/>}
  </g>;
});
