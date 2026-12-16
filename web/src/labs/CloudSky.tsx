import {useId} from "react";
import type {CloudKind} from "./skyGuide";

type Sky = CloudKind | "clear";
const repeat = (count:number) => Array.from({length:count},(_,i)=>i);

// The view stays fixed so the silhouette, altitude and shading can be compared.
function Valley({prefix}:{prefix:string}) {
  return <g>
    <defs>
      <linearGradient id={prefix+"lake"} x2="0" y2="1"><stop stopColor="#adf8ed"/><stop offset="1" stopColor="#1493bf"/></linearGradient>
      <linearGradient id={prefix+"field"} x2=".1" y2="1"><stop stopColor="#c6ef64"/><stop offset="1" stopColor="#56b862"/></linearGradient>
      <path id={prefix+"tree"} d="M0 0l-2-12-13-1 9-11-6 1 8-12-4 1L0-53 8-33l-4-2 8 12-6-1 9 11-13 1L1 0Z"/>
      <g id={prefix+"cabin"}>
        <path fill="#fcddb5" d="M-13 0v-17L0-28l13 11V0Z"/><path fill="#fff4c6" d="M13 0v-17h19V0Z"/>
        <path fill="#d74934" d="M-17-15L0-31h21l16 16H11L0-25l-12 10Z"/><path d="M0-31h21l16 16H14Z" fill="#ff8444"/>
        <path d="M-5 0v-13h9V0m14-12h8v7h-8z" fill="#334776"/>
      </g>
    </defs>
    <path d="M0 256l33-27 44 34 24-21 50 39 28-9 67 33 42-47 13 4 30-21 52 40 69-24 77 7 34-30 14 5 63-62v162H0Z" fill="#71aecf"/>
    <path d="M180 316Q338 279 416 197l25-3 19 6Q514 266 645 300v24Z" fill="#5882ad"/>
    <path d="M258 297l152-82-33 45 45-30-31 43 63-36 70 57-147 17Z" fill="#436799"/>
    <path d="M452 207l9 23-16-15-12 21-7-23-18 13-40 25 48-54 25-3 19 6 47 49Z" fill="#d5f5ff"/>
    <path d="M416 197l25-3 19 6 50 50-35-20-25-23-3 8-10-11-12 9-10-3-20 12Z" fill="#fffefa"/>
    <path d="M0 256q66-3 114 23t111 15q73-18 124 1t92-12q75-25 199-1v64H0Z" fill="#268a93"/>
    <path d="M0 305q86-40 176-9t171 9q92-27 147 2l146-16v46H0Z" fill="#166f78"/>
    <path d="M0 316H640V396H0Z" fill={`url(#${prefix}lake)`}/>
    <g stroke="white" strokeWidth="2.5" opacity=".67" strokeLinecap="round">
      {repeat(36).map(i=><path key={i} d={`M${(i*41)%619} ${319+(i*21)%76}h${6+(i*7)%41}`}/>)}
    </g>
    <path d="M648 260Q586 302 498 312t-145 28q4 5 119 9l178-6Z" fill="#0f755b"/>
    <path d="M645 293Q565 310 510 317t-158 23q128-7 279 3Z" fill={`url(#${prefix}field)`}/>
    {repeat(13).map(i=><use key={i} href={"#"+prefix+"tree"} transform={`translate(${536+i*9} ${317-i*1.6}) scale(${.33+i%5*.13})`} fill={i%2?"#136154":"#139766"}/>)}
    <use href={"#"+prefix+"cabin"} transform="translate(499 324) scale(.8)"/>
    <use href={"#"+prefix+"cabin"} transform="translate(553 322) scale(1.04)"/>
    <use href={"#"+prefix+"cabin"} transform="translate(472 328) scale(.54)"/>
    <path d="M0 271Q94 298 198 354t161 47H0Z" fill={`url(#${prefix}field)`}/>
    <path d="M0 274q44 12 117 63t205 61H0Z" fill="#208858"/>
    <path d="M655 307Q600 340 533 358T411 396H655Z" fill="#35a368"/>
    {[5,36,74,99,130,551,589,628].map((x,i)=>
      <g key={i} transform={`translate(${x} ${365+i%5*8}) scale(${[2.5,1.47,1.9,1.04,.74,1,1.6,2.57][i]})`}>
        <use href={"#"+prefix+"tree"} fill="#075466"/>
        <path d="M0-53l-8 19 5-2-9 13 7-2-10 12 14-4Z" fill="#0c7964"/>
      </g>)}
    <path d="M0 337q133 36 250 60H0Zm640 14-146 46h146Z" fill="#094e54"/>
    {repeat(46).map(i=><circle key={i} cx={i%2?i*19%151:635-i*17%87} cy={375+i*7%21} r={1+i%3} fill={["#ffdf67","#fffbeb","#ff9883"][i%3]}/>)}
  </g>;
}

function CloudShape({kind,p}:{kind:Sky;p:string}){
  const puff="#"+p+"puff";
  switch(kind){
    case "clear":return null;
    case "cumulus":return <>
      <use href={puff} transform="translate(490 99) scale(.57)"/>
      <use href={puff} transform="translate(-38 158) scale(.54)"/>
      <use href={puff} transform="translate(101 46) scale(1.23)"/>
      <use href={puff} transform="translate(315 179) scale(.32)"/>
    </>;
    case "cirrus":return <g fill="white">
      {[[19,120,.78],[165,139,.99],[327,169,.73],[-114,64,.65]].map(([x,y,s],i)=>
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
          <path opacity=".75" d="M0 23Q82 20 189-53T322-83Q284-94 216-38T0 23Z"/>
          <path opacity=".84" d="M66 15Q146 7 245-63Q293-100 302-58Q287-73 254-53T66 15Z"/>
          {repeat(8).map(j=><path key={j} opacity={.3+j*.064} transform={`translate(${-j*6} ${j*3})`} d="M-8 8Q111 11 231-81Q275-116 288-92Q271-105 232-77Q110 18-8 8Z"/>)}
        </g>)}
    </g>;
    case "cirrostratus":return <g>
      <path d="M0 0H640V215L0 294Z" fill="#f7ffff" opacity=".19"/>
      {repeat(12).map(i=><path key={i} d={`M0 ${i*23}q305 -98 640 -119v18Q334 ${i*26-73} 0 ${i*23+22}`} fill="#fff" opacity=".08"/>)}
      <circle cx="282" cy="122" r="91" fill="none" stroke="#fff6d8" opacity=".47" strokeWidth="8"/>
      <circle cx="282" cy="122" r="97" fill="none" stroke="#c2fcff" opacity=".4" strokeWidth="5"/>
      <circle cx="282" cy="122" r="79" fill={`url(#${p}shine)`}/>
      <circle cx="282" cy="122" r="24" fill="#fffef0"/>
      <g fill="#bccce5" opacity=".6"><circle cx="277" cy="110" r="6"/><circle cx="269" cy="122" r="4"/><circle cx="293" cy="132" r="7"/><circle cx="287" cy="126" r="3"/></g>
    </g>;
    case "stratus":
    case "altostratus":
    case "nimbostratus": {
      const high=kind==="altostratus", wet=kind==="nimbostratus", edge=high?136:wet?186:222;
      return <g transform={`translate(0 ${edge})`}>
        <path d="M0-250H640V-1C462-13 293 7 0 0Z" fill={`url(#${p}sheet)`}/>
        {repeat(6).map(i=><path key={i} transform={`translate(0 ${-i*24})`} fill="#effaff" opacity={.1+i*.022} d={`M0 -48Q232 ${i*4-6} 640 -42V-15Q270 -3 0 -4Z`}/>)}
        {high?<><circle cx="211" cy="-57" r="76" fill={`url(#${p}shine)`} opacity=".6"/><circle fill="#fffbe6" cx="211" cy="-57" r="25" opacity=".4"/></>:
          <path d="M0-14Q235-19 430-12T650-16V4Q307 17 0 8Z" fill={wet?"#344464":"#a0b8c7"} opacity=".86"/>}
      </g>;
    }
    case "stratocumulus":
    case "altocumulus":
    case "cirrocumulus": {
      const low=kind==="stratocumulus", high=kind==="cirrocumulus";
      const size=low?158:high?39:84;
      return <g>
        {repeat(low?3:high?7:4).map(row=>
          <g key={row} transform={`translate(${row%2?-size*.4:0} ${(low?210:high?161:184)-row*size*.46}) rotate(-5)`}>
            {repeat(Math.ceil(694/size)+1).map(i=>
              <use href={"#"+p+"roll"} key={i} fill={high?"#fffeef":`url(#${p}rollTint)`} transform={`translate(${i*size} ${Math.sin(row*7+i*3)*size*.064}) scale(${size*(low?1.2:high?.82:1)/100} ${size*(.5+(i*row+3)%4*.1)/100})`}/>)}
          </g>)}
      </g>;
    }
    case "cumulonimbus":return <>
      <path fill={`url(#${p}tower)`} d="M176 231C135 205 155 157 200 144Q217 90 146 76Q83 63 68 37L200 31Q242 0 310 27L571 22Q536 65 453 73Q387 80 391 108Q435 127 422 159Q499 209 441 227Z"/>
      <path fill="#fffef6" d="M68 37L200 31Q242 0 310 27L571 22Q514 42 422 38Q360 47 315 43Q289 60 253 45Q221 57 195 46Q155 58 68 37Z"/>
      <use href={puff} transform="translate(178 59) scale(.77 .88)" opacity=".8"/>
      <use href={puff} transform="translate(249 103) scale(.89 .77)" opacity=".84"/>
      <use href={puff} transform="translate(66 110) scale(1.37 .8)"/>
      <path fill="#3b4569" d="M78 214Q97 177 149 192Q168 159 227 183Q262 135 325 174Q370 166 393 188Q455 150 498 208Q466 240 78 228Z"/>
      <path d="M309 206l-30 41 26-3-46 63 21-49-25 5 28-57Z" stroke="#fffdd1" strokeWidth="3" fill="#ffcc20"/>
    </>;
  }
}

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

export function CloudSky({kind,mini=false,lift}:{kind:Sky;mini?:boolean;lift?:{stage:number;dry:boolean}}) {
  const p="nc"+useId().replace(/[^a-zA-Z0-9]/g,"");
  const storm=kind==="cumulonimbus", rain=kind==="nimbostratus", gray=storm||rain;
  const night=kind==="cirrostratus";
  const sun=kind==="cumulus"||kind==="clear";
  return <svg className="sky-scene" viewBox={mini?"0 0 640 270":"0 0 640 396"} preserveAspectRatio={mini?"xMidYMid slice":"xMidYMid meet"} aria-hidden="true">
    <defs>
      <linearGradient id={p+"sky"} x2=".15" y2="1">
        <stop stopColor={night?"#0f184b":gray?"#384676":"#1566cc"}/><stop offset=".6" stopColor={night?"#374f99":gray?"#7d9fc3":"#60cdfc"}/><stop offset="1" stopColor="#fffbc8"/>
      </linearGradient>
      <radialGradient id={p+"shine"}><stop stopColor="#fff9aa"/><stop offset=".4" stopColor="#fff7bc" stopOpacity=".68"/><stop offset="1" stopColor="#fff" stopOpacity="0"/></radialGradient>
      <linearGradient id={p+"sheet"} x2="0" y2="1">
        <stop stopColor={rain?"#7f92ae":"#f0f8ff"}/><stop offset="1" stopColor={rain?"#283a5c":"#95b0c5"}/>
      </linearGradient>
      <linearGradient id={p+"rollTint"} x2=".2" y2="1"><stop stopColor="#fffeee"/><stop offset=".47" stopColor="#ecf5fe"/><stop offset="1" stopColor={kind==="stratocumulus"?"#687e9c":"#9daec8"}/></linearGradient>
      <linearGradient id={p+"tower"} x2="0" y2="1"><stop stopColor="#fffbf2"/><stop offset="1" stopColor="#566593"/></linearGradient>
      <linearGradient id={p+"light"} x2=".3" y2="1"><stop stopColor="#fffef6"/><stop offset=".59" stopColor="#fff"/><stop offset="1" stopColor={storm?"#697fa5":"#cceaff"}/></linearGradient>
      <path id={p+"roll"} d="M-49-9Q-50-31-30-32Q-23-53-9-49Q5-64 21-41Q46-42 48-16Q46-4 25-3Q-26 5-49-9Z"/>
      <g id={p+"puff"}>
        <path fill={`url(#${p}light)`} d="M6 144Q-7 119 17 107Q18 85 50 86Q59 51 90 61Q85 30 120 27Q129 2 161 7Q193-5 210 26Q243 26 243 69Q275 63 288 93Q332 91 333 117Q362 122 347 145Q254 149 6 144Z"/>
        <path fill={storm?"#7f94ac":"#c2e2fa"} d="M6 144Q12 125 32 127Q43 111 63 119Q86 95 116 112Q128 74 165 88Q205 63 222 95Q252 85 263 109Q291 108 303 127Q337 116 347 145Q241 149 6 144Z"/>
        <path fill={storm?"#5c759e":"#92bfea"} d="M9 144Q87 139 109 130Q136 97 174 121Q204 100 238 123Q278 114 291 135L347 145Q273 150 9 144Z"/>
        <path fill="#fff" d="M28 113Q45 83 78 96Q87 68 109 85Q140 51 161 79Q137 68 129 98Q98 91 87 112Q59 105 54 118Z"/>
        <path fill="#e2f4fc" d="M179 23Q207 28 208 57Q241 43 242 83Q212 62 190 78Q210 41 179 23Z"/>
      </g>
    </defs>
    <rect width="640" height="396" fill={`url(#${p}sky)`}/>
    {sun&&<g><circle cx="85" cy="73" r="107" fill={`url(#${p}shine)`}/><circle cx="85" cy="73" r="35" fill="#fff9b2"/></g>}
    {night&&repeat(65).map(i=><circle key={i} cx={i*149%640} cy={i*17%204} r={.6+(i%3)*.4} fill="#ffffe0"/>)}
    {!mini&&<Valley prefix={p}/>}
    {!mini&&night&&<g>
      <rect width="640" height="396" fill="#0c1149" opacity=".57"/>
      <path d="M495 320h7m10-3h8m28 0h9m14-4h9m-110 12h5" stroke="#ffdb78" strokeWidth="4"/>
      <path d="M258 323h63m-38 6h13m-33 5h42m-59 11h65m-40 8h24" stroke="#ffeab9" strokeWidth="3" strokeLinecap="round" opacity=".56"/>
    </g>}
    {!mini&&gray&&<rect width="640" height="396" fill="#263659" opacity=".32"/>}
    {(storm||rain)&&<g stroke="#cbfaff" strokeLinecap="round" strokeWidth={mini?5:3}>
      {repeat(rain?85:46).map(i=><path key={i} opacity={.38+(i%7)/12} d={`M${rain?i*131%680:105+i*103%360} ${(rain?185:222)+i*31%128}l-13 39`}/>)}
    </g>}
    <CloudShape kind={kind} p={p}/>
    {lift&&<Lift {...lift}/>}
  </svg>;
}
