import { useId } from "react";

export type Friend = "cat" | "robot" | "fox" | "frog";
export type Place = "beach" | "woods" | "moon" | "snow";
export type Action = "sing" | "jump" | "read" | "dance";

const fur = {cat:"#feae48", fox:"#f47540", frog:"#93d955", robot:"#f5fcff"};
const shade = {cat:"#ea7937", fox:"#b84424", frog:"#33a16e", robot:"#8cc3dc"};
const ink = "#162642";

function Notes() {
  return <g fill="#ffcc38" stroke={ink} strokeWidth="2.5" strokeLinejoin="round">
    <path d="M10 18 38 9V40a10 8 0 1 1-7-8v-9l-14 5v18a10 8 0 1 1-7-8Z"/>
    <path d="M52 13q7 9 17 9l-3 9-7-2v16a10 8 0 1 1-7-8Z"/>
  </g>;
}

function Book(){
  return <g stroke={ink} strokeWidth="2.6" strokeLinejoin="round">
    <path d="M0 4Q17 1 34 10Q51 1 68 4V43Q50 40 34 47Q17 40 0 43Z" fill="#fff7eb"/>
    <path d="M0 11 34 17 68 11V46L34 52 0 46Z" fill="#6f64e7"/>
    <path d="M34 17V52" fill="none"/>
    <path d="m51 19 3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1Z" fill="#ffdf57" stroke="none"/>
  </g>;
}

function Buddy({who,action}:{who:Friend;action:Action}){
  const robot=who==="robot", frog=who==="frog";
  const jump=action==="jump", dance=action==="dance", read=action==="read";
  const base=fur[who], dark=shade[who];
  return <g stroke={ink} strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" fill={base}>
    {!frog&&!robot&&<path d="M38 112Q12 120 7 94T27 85Q28 99 43 97" fill={who==="fox"?"#fff2dc":dark}/>}
    <g fill={dark}>
      <path d={jump?"M39 105 19 120Q14 132 29 130L53 115Z":"M37 107 33 120Q16 132 48 131L54 112Z"}/>
      <path d={dance||jump?"M63 103 89 112Q95 126 82 126L59 116Z":"M58 110 62 131Q94 133 77 120L72 109Z"}/>
    </g>
    <path d="M37 70Q19 118 51 119Q88 120 71 72Z"/>
    <ellipse cx="54" cy="98" rx="16" ry="14" stroke="none" fill={robot?"#76f3ea":"#fff2de"}/>
    <path d={jump||dance?"M33 97Q2 80 14 68Q22 63 39 85":"M37 85Q18 90 19 100Q25 111 37 98"}/>
    <path d={jump?"M73 99Q105 80 95 68Q86 62 67 85":"M70 85Q92 90 89 101Q84 112 71 98"}/>
    {robot?<g>
      <path d="M54 25V12"/><circle cx="54" cy="9" r="6" fill="#ffcc38"/>
      <rect x="3" y="34" width="102" height="30" rx="11" fill="#44dccc"/>
      <rect x="12" y="19" width="84" height="62" rx="22"/>
      <rect x="20" y="29" width="68" height="43" rx="16" fill={ink}/>
    </g>:frog?<g>
      <path d="M13 44A20 20 0 0 1 48 24H60A20 20 0 0 1 95 44Q109 83 54 83Q-1 83 13 44Z"/>
      <circle cx="31" cy="36" r="14" fill="#fff" stroke="none"/>
      <circle cx="77" cy="36" r="14" fill="#fff" stroke="none"/>
    </g>:<g>
      <path d="M11 40 13 7Q17 2 39 21Q53 17 68 21Q90 2 95 7L98 40Q111 82 54 82Q-3 82 11 40Z"/>
      <path d="M18 33 20 16 32 25ZM90 33 88 16 76 25Z" fill="#ffd5af" stroke="none"/>
      <path d={who==="fox"?"M11 46Q35 43 54 58Q73 43 97 46Q99 79 54 80Q9 79 11 46Z":"M38 22 41 31M54 22V34M69 22 66 31"} stroke={who==="fox"?"none":dark} fill="#fff2de"/>
      <path d="M49 53H59L54 57Z" fill={ink} strokeWidth="2"/>
    </g>}
    {[0,1].map(i=><g key={i} stroke="none" transform={`translate(${54+(i?1:-1)*(frog?23:19)} ${frog?36:45})`}>
      <ellipse cy="0" rx="5.7" ry="8.1" fill={robot?"#89fff3":ink}/>
      <circle cx="-1.5" cy="-3" r="2.2" fill="white"/>
      <ellipse cx={i?6:-6} cy={frog?19:13} rx="6" ry="3" fill={robot?"#67dedc":"#fc9178"}/>
    </g>)}
    {action==="sing"?<ellipse cx="54" cy="65" rx="6" ry="6" fill="#ef6482" strokeWidth="2.5"/>:
      <path d="M47 61Q54 69 61 61" stroke={robot?"#89fff3":ink} fill="none"/>}
    {read&&<g transform="translate(26 80) scale(.84)"><Book/></g>}
    {action==="sing"&&<g transform="translate(82 0) scale(.59)"><Notes/></g>}
  </g>;
}

export function ActionDrawing({action}:{action:Action}){
  return <svg aria-hidden="true" viewBox="0 0 80 66">
    {action==="sing"?<g transform="translate(6 0)"><Notes/></g>:
      action==="read"?<g transform="translate(6 5)"><Book/></g>:
      <g transform="translate(17 0) scale(.43)"><Buddy who={action==="dance"?"fox":"frog"} action={action}/></g>}
    {action==="dance"&&<g transform="translate(56 4) scale(.33)"><Notes/></g>}
    {action==="jump"&&<path d="M9 29V9m-6 7 6-7 6 7M71 29V9m-6 7 6-7 6 7M24 63H56" stroke={ink} strokeWidth="3" strokeLinecap="round" fill="none"/>}
  </svg>;
}

export function FriendDrawing({who}:{who:Friend}){
  return <svg aria-hidden="true" viewBox="-4 -1 116 88"><Buddy who={who} action="read"/></svg>;
}

function Palm(){
  return <g>
    <path d="M21 125Q47 55 15 10Q63 43 42 125Z" fill="#c07448"/>
    <path d="M17 14Q-15-40-58 6Q-18-2 3 15Q-48 3-57 59Q-24 22 16 23Q-9 34 4 74L26 23Q65 34 74 57Q80 18 34 15Q48-2 88 10Q67-32 27 6Q31-30-16-35Z" fill="#0e9176"/>
    <path d="M17 14Q-23-18-58 6Q-10-30 17 14Q21-12-16-35Q28-26 27 6Q67-32 88 10Q59-14 17 14Z" fill="#68c96e"/>
    <circle cx="17" cy="20" r="8" fill="#804336"/>
    <circle cx="29" cy="23" r="7" fill="#8a4e2b"/>
  </g>;
}

function Backdrop({place}:{place:Place}){
  const id=useId(), moon=place==="moon", snow=place==="snow";
  const hills=place==="woods"||snow;
  return <>
    <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
      <stop stopColor={moon?"#100946":snow?"#6f8ee6":"#42ccee"}/><stop offset="1" stopColor={moon?"#7356be":snow?"#e3fbff":"#fff9ba"}/>
    </linearGradient></defs>
    <rect width="460" height="206" fill={`url(#${id})`}/>
    {moon?<g>
      {Array.from({length:45},(_,i)=><circle key={i} cx={(i*289)%460} cy={(i*i*41)%155} r={1+i%3*.4} fill="#fff9d6"/>)}
      <circle cx="82" cy="61" r="38" fill="#379cee"/>
      <path d="M54 37Q91 32 79 43L65 55 86 68 78 88 59 78 61 61 47 49M107 35Q89 58 106 68L118 70Q124 53 107 35" fill="#75e398"/>
      <path d="M48 45Q71 114 118 56Q115 98 83 99Q35 98 48 45" fill="#193085" opacity=".53"/>
      <path d="M0 118 75 134 113 125 160 142 320 148 354 127 379 133 417 103 460 126V206H0Z" fill="#9697d4"/>
      <path d="M0 158Q175 125 460 157V206H0Z" fill="#cac7eb"/>
      {[40,126,405].map((x,i)=><g key={x} transform={`translate(${x} ${i===1?189:166})`}>
        <ellipse rx="29" ry="8" fill="#ebe9ff"/><ellipse cy="-2" rx="27" ry="8" fill="#9c97ce"/>
      </g>)}
    </g>:<>
      <circle fill="#fff1b3" cx="118" cy="46" r="38" opacity=".4"/>
      <circle fill="#ffdc5f" cx="118" cy="46" r="29"/>
      <path d="M-20 58Q0 33 26 46C28 12 71 21 72 42Q98 43 101 58ZM294 44Q295 28 315 28C325-4 359 13 355 27Q378 21 385 44Z" fill="#fff" opacity=".92"/>
      {hills?<g>
        <path d="M0 110 53 57 79 68 151 17 229 97 258 71 279 80 362 23 460 108V190H0Z" fill={snow?"#8397d5":"#71c2bb"}/>
        <path d="M104 50 151 17 188 56 162 47 148 56 140 45ZM315 55 362 23 397 54 364 42 355 54 341 45Z" fill="#effaff"/>
        <path d="M0 119Q123 78 207 119T460 93V206H0Z" fill={snow?"#c4ddff":"#76bb6e"}/>
        {[0,38,105,352,397,449].map((x,i)=><g key={x} transform={`translate(${x} ${133+6*(i%3)}) scale(${[1.2,.96,.6,.7,1,.85][i]})`}>
          <rect x="-6" y="-30" width="12" height="46" fill="#81483a"/>
          <path d="M0-118-33-68H-21L-46-34H-30L-56 0H56L30-34H46L21-68H33Z" fill={i%2?"#167869":"#159576"}/>
          <path d="M0-118-33-68-12-76 0-70 9-82 33-68Z" fill={snow?"#f3ffff":"#64bd65"}/>
        </g>)}
        <path d="M0 132Q116 161 238 143T460 146V206H0Z" fill={snow?"#effbff":"#bbe269"}/>
        {Array.from({length:22},(_,i)=><circle key={i} cx={(137*i)%460} cy={snow?(i*i*31)%191:162+i*17%42} r={1.8+(i%2)} fill={snow||i%2?"#fff":"#ff9e25"}/>)}
      </g>:<g>
        <rect y="92" width="460" height="75" fill="#1ea5be"/>
        <path d="M0 110Q42 124 132 112T318 110T460 116V153H0Z" fill="#1fe1ce"/>
        <path d="M0 147Q128 118 249 137T460 129V206H0Z" fill="#ffda81" stroke="#fff9da" strokeWidth="5"/>
        <g transform="translate(32 40) scale(.83)"><Palm/></g>
        <g transform="translate(434 73) scale(-.61 .61)"><Palm/></g>
        <path d="M126 101H177M138 107H172M273 123H363M34 120H107" stroke="#fff" strokeWidth="2.2" strokeLinecap="round"/>
        <path d="m72 163 4 11 13 3-11 6 1 12-9-9-12 4 6-11-9-9 12 2Z" fill="#ff7a55"/>
      </g>}
    </>}
  </>;
}

export function WordScene({who,place,action,pair=false}:{who?:Friend;place:Place;action?:Action;pair?:boolean}){
  const jumping=action==="jump";
  return <svg className="nw-scene" aria-hidden="true" viewBox="0 0 460 206">
    <Backdrop place={place}/>
    {who&&action&&(pair?[153,307]:[230]).map(x=><g key={x} transform={`translate(${x} 0)`}>
      <ellipse cx="0" cy="179" rx={jumping?41:66} ry="8" opacity=".2" fill="#1d1757"/>
      {jumping&&<path d="M-51 169 51 169M-71 161l6-17M71 161l-6-17" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round"/>}
      <g transform={`translate(0 ${jumping?10:33}) rotate(${action==="dance"?(x>230?11:-11):0} 0 70) scale(1.1) translate(-54 0)`}>
        <Buddy who={who} action={action}/>
      </g>
    </g>)}
  </svg>;
}
