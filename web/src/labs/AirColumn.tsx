import {useId} from "react";

function Satellite() {
  return <g transform="translate(172 53) rotate(-13)" strokeLinejoin="round">
    <path d="M-85 0H85" stroke="#9db9e0" strokeWidth="7"/>
    {[-1, 1].map(side => <g key={side} transform={`scale(${side} 1)`}>
      <rect x="32" y="-17" width="61" height="34" rx="2" fill="#1849a6" stroke="#bbeaff" strokeWidth="3"/>
      <path d="M33-16H74L49 16H33Z" fill="#307ee8"/>
      <path d="M47-16V16M62-16V16M77-16V16M33-5H92M33 6H92" fill="none" stroke="#70cfff" strokeWidth="1.6"/>
      <path d="M33-16H91" stroke="white" strokeWidth="2"/>
    </g>)}
    <path d="M-21-17H16L22-10V19L14 26H-15L-21 20Z" fill="#cd6031" stroke="#ffbf50" strokeWidth="2"/>
    <path d="M-21-17H16V18H-21Z" fill="#ffc341"/>
    <path d="M-21-17H16L-21 8Z" fill="#fff09b"/>
    <path d="M-11 19V29M-4 19V29M3 19V29" stroke="#b3d4e6" strokeWidth="4"/>
    <rect x="-10" y="-7" width="19" height="16" rx="3" fill="#10285b" stroke="#fefefe" strokeWidth="3"/>
    <circle cx="-1" cy="1" r="4" fill="#42dffc"/>
    <g transform="translate(-3 -26) rotate(30)">
      <path d="M-24 0Q0 34 24 0Z" fill="#90bdea"/>
      <path d="M-24 0Q-4 25 10 0Z" fill="white"/>
      <ellipse rx="24" ry="4.5" fill="#daeaff"/>
      <path d="M0 0V-13" stroke="#f9fcff" strokeWidth="3"/>
      <circle cy="-13" r="4.2" fill="#ff9c4d"/>
    </g>
  </g>;
}

function WeatherBalloon() {
  return <g transform="translate(167 340) scale(.93)">
    <path d="M0 21V40" stroke="#114177" strokeWidth="2"/>
    <path d="M0 27C-5 18-26 13-26-5A26 26 0 0 1 26-5C26 13 5 18 0 27Z" fill="#ffb443" stroke="#ffeab1" strokeWidth="1.5"/>
    <path d="M0 26Q-23 2-10-24Q-3-33 4-27Q18-15 0 26Z" fill="#fff6c4"/>
    <path d="M0 26Q17 3 6-27Q25-22 24-4Q25 9 0 26Z" fill="#f68039"/>
    <path d="M-23-10Q-17-29 4-28Q-6-22-5-15Z" fill="white" opacity=".8"/>
    <path d="M-4 26H4" stroke="#995036" strokeWidth="4" strokeLinecap="round"/>
    <rect x="-10" y="39" width="20" height="15" rx="3" fill="#173674" stroke="white" strokeWidth="2"/>
    <circle cy="46" r="3.5" fill="#50fce7"/>
    <path d="M10 44L16 32" stroke="#173674" strokeWidth="2.5"/>
  </g>;
}

function Mountains() {
  return <g>
    <path d="M0 454L36 441L52 447L106 427L203 465L276 432L310 446L351 435L424 468L567 439L592 450L670 427L700 442V500H0Z" fill="#66acda"/>
    <path d="M0 481Q103 449 150 412L169 411Q210 448 325 482Z" fill="#596ac0"/>
    <path d="M0 481Q93 450 150 412L164 412L139 436L146 434L87 475Z" fill="#f09b79"/>
    <path d="M0 481L126 435L102 452L132 444L93 476Z" fill="#b6778a"/>
    <path d="M98 446L150 412L169 411L218 446L184 433L199 450L170 430L167 439L155 426L138 442L140 432L122 441L124 434Z" fill="#fff6da"/>
    <path d="M164 412L169 411L218 446L184 433L199 450L170 430L167 439L155 426Z" fill="#b7d9ff"/>
    <path d="M0 465Q68 450 134 469T267 459Q320 443 371 471T560 467Q656 442 700 463V500H0Z" fill="#3178a7"/>
    <path d="M0 471Q34 453 87 474T216 479Q283 452 358 471T532 474T700 457V500H0Z" fill="#18868c"/>
    <path d="M0 484Q92 453 175 490Q290 456 362 477T553 480T700 471V500H0Z" fill="#115572"/>
    {Array.from({length: 14}, (_, i) => <path key={i} d="M-10 0L-4-10H-7L0-27L7-10H4L10 0Z"
      transform={`translate(${i * 26} 503) scale(${.3 + (i * 19 % 11) / 13})`} fill="#0a415a"/>)}
    {[[34,442,.78],[271,449,1],[93,465,.53]].map(([x,y,s]) =>
      <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
        <path d="M-61 6Q-61-6-41-6Q-30-26-10-15C4-49 45-31 43-9Q63-10 67 6Z" fill="white"/>
        <path d="M-61 6Q-43-3-25 1Q-13-10 2-4Q18-20 34-11Q39-20 33-28Q44-21 43-9Q63-10 67 6Z" fill="#ceebff"/>
      </g>)}
  </g>;
}

// Schematic bands match the five layer controls, with the ground at the bottom.
export function AirColumn({selected}: {selected: number}) {
  const id = useId();
  return <svg aria-hidden="true" width="100%" height="100%" style={{display:"block"}} viewBox="0 0 700 500" preserveAspectRatio="none">
    <defs>
      <linearGradient id={id+"sky"} x2="0" y2="1">
        <stop stopColor="#05091f"/><stop offset=".2" stopColor="#0c1948"/>
        <stop offset=".4" stopColor="#283887"/><stop offset=".55" stopColor="#664eb9"/>
        <stop offset=".67" stopColor="#356ed2"/><stop offset=".81" stopColor="#40b6f5"/>
        <stop offset=".9" stopColor="#ffebc0"/><stop offset="1" stopColor="#f1a67f"/>
      </linearGradient>
      <linearGradient id={id+"curtain"} x2="0" y2="1">
        <stop stopColor="#ae76ff" stopOpacity="0"/><stop offset=".55" stopColor="#47f4ff" stopOpacity=".35"/>
        <stop offset="1" stopColor="#69ffd2"/>
      </linearGradient>
      <linearGradient id={id+"fade"}>
        <stop offset=".7" stopColor="white"/><stop offset="1" stopColor="white" stopOpacity="0"/>
      </linearGradient>
      <mask id={id+"edge"}>
        <rect y="100" width="339" height="100" fill={`url(#${id}fade)`}/>
      </mask>
      <linearGradient id={id+"ozone"} x2="0" y2="1">
        <stop stopColor="#11ffef" stopOpacity="0"/><stop offset=".5" stopColor="#37fff2" stopOpacity=".38"/>
        <stop offset="1" stopColor="#adebff" stopOpacity="0"/>
      </linearGradient>
      <radialGradient id={id+"glow"}>
        <stop stopColor="#fff7a9"/><stop offset=".34" stopColor="#ff8c4a" stopOpacity=".8"/>
        <stop offset="1" stopColor="#ff5892" stopOpacity="0"/>
      </radialGradient>
      <path id={id+"star"} d="M0-11L2-2L9 0L2 2L0 11L-2 2L-9 0L-2-2Z"/>
    </defs>
    <rect width="700" height="500" fill={`url(#${id}sky)`}/>
    <g fill="#e3f6ff">
      {Array.from({length:96}, (_, i) => <circle key={i} cx={i * 251 % 697} cy={i * (79 + i) % 293}
        r={.8 + i % 4 * .36} opacity={.3 + i % 6 * .12}/>)}
      {[[34,55],[117,17],[293,76],[255,125],[50,171],[95,221],[308,274]].map(([x,y]) =>
        <use key={x} href={"#"+id+"star"} x={x} y={y}/>)}
    </g>
    <Satellite/>
    <g mask={`url(#${id}edge)`} fill={`url(#${id}curtain)`}>
      <path d="M0 100H339V187Q246 136 179 171C96 208 88 104 0 159Z" opacity=".64"/>
      <path d="M0 100H339V159C247 214 203 110 136 154Q65 210 0 169Z"/>
      {Array.from({length:38}, (_, i) => {
        const x = 9 * i, y = 160 + Math.sin(i * .25) * 16;
        return <path key={i} d={`M${x} ${y}l3 -${32 + i * 17 % 32}L${x+4} ${y}Z`} opacity=".47"/>;
      })}
      <path d="M0 169Q65 210 136 154C203 110 247 214 339 159" stroke="#a4ffce" strokeWidth="2.5" fill="none"/>
    </g>
    <g transform="translate(105 266) rotate(-16)">
      <circle r="40" fill={`url(#${id}glow)`}/>
      <path d="M-5-15L190-7L113 1L157 4L-5 16Z" fill="#ff7462"/>
      <path d="M-3-13L87-9L59-5L163-4L-3 13Z" fill="#ffcd4b"/>
      <path d="M0-9L87-2L0 10Z" fill="#fffde1"/>
      <circle r="12" fill="#fffce4"/>
      <path d="M36 19L73 15M12-24L41-21M98 10H123" stroke="#ffe194" strokeWidth="3" strokeLinecap="round"/>
    </g>
    <path d="M0 355Q240 279 700 329V392Q240 340 0 411Z" fill={`url(#${id}ozone)`}/>
    <path d="M0 375Q240 299 700 349M0 391Q240 315 700 365" fill="none" stroke="#aafff5" strokeWidth="2" opacity=".45"/>
    <WeatherBalloon/>
    <Mountains/>
    {[100,200,300,400].map(y => <path key={y} d={`M0 ${y}H700`} stroke="white" opacity=".48" strokeWidth="2" strokeDasharray="8 7"/>)}
    <g transform={`translate(0 ${(4 - selected) * 100})`} fill="#ffe078">
      <rect width="700" height="100" opacity=".09"/>
      <rect y="7" x="5" width="8" height="86" rx="4" stroke="#50381e" strokeOpacity=".5" strokeWidth="2"/>
      <path d="M17 42L28 50L17 58Z" stroke="#50381e" strokeOpacity=".5" strokeWidth="2"/>
    </g>
  </svg>;
}
