import {beam,hit,lever,precipitation,voltage,type Trial,type Lab} from "./scienceModel";

function Paint(){
  return <defs>
    {Object.entries({
      steel:["#5d7c9d","#d6f4ff","#91adca","#e3f6ff","#6385a1"],
      blue:["#a8f9ff","#269df6","#2467d9","#233884"],
      red:["#ffe491","#ff6549","#e7213b","#901854"],
      orange:["#fff8ae","#ffd752","#fa9227","#d54a16"],
      teal:["#b9ffea","#52dec9","#108c9c","#0b4265"],
      glass:["#f4faff","#7abbef","#3566ae","#7df5f7"],
      night:["#263e77","#182554","#121a36"],
      board:["#195074","#133459","#101f3d"]
    }).map(([id,colors])=><linearGradient key={id} id={"scx-"+id} x1="0" y1="0" x2="0" y2="1">
      {colors.map((color,i)=><stop key={color} offset={i/(colors.length-1)} stopColor={color}/>)}
    </linearGradient>)}
    <radialGradient id="scx-light">
      <stop stopColor="#fff"/><stop offset=".21" stopColor="#fffbd6"/><stop offset=".62" stopColor="#ffec83"/>
      <stop offset=".95" stopColor="#ffb933"/><stop offset="1" stopColor="#fff7b6"/>
    </radialGradient>
    <radialGradient id="scx-glow">
      <stop stopColor="#ffffc9"/><stop offset=".43" stopColor="#ffdc48" stopOpacity=".76"/>
      <stop offset="1" stopColor="#ff9520" stopOpacity="0"/>
    </radialGradient>
    <pattern id="scx-dots" width="23" height="23" patternUnits="userSpaceOnUse">
      <circle cx="11" cy="11" r="1.45" fill="#b2eaff" opacity=".22"/>
    </pattern>
    <g id="scx-screw">
      <circle r="9" strokeWidth="2.5" stroke="#162c50" fill="url(#scx-steel)"/>
      <path d="m-4 4 8-8" fill="none" stroke="#526681" strokeWidth="3.3" strokeLinecap="round"/>
    </g>
    <g id="scx-star">
      <path d="m0-25 8 16 18 2-13 13 3 18L0 15l-16 9 3-18-13-13 18-2z" strokeWidth="4" strokeLinejoin="round" />
    </g>
  </defs>;
}
function Stage({space=false}:{space?:boolean}){
  return <>
    <rect width="640" height="390" fill={space?"url(#scx-night)":"url(#scx-board)"}/>
    {space?Array.from({length:64},(_,i)=>
      <circle key={i} cx={(i*i*101)%640} cy={i*113%390} r={i%9===0?2.6:1.5} fill="#d8f3ff" opacity={.35+i%6/10}/>):
      <rect width="640" height="390" fill="url(#scx-dots)"/>}
  </>;
}
function Circuit({s}:{s:Trial}){
  const glow=s.cells===2;
  const cable="M257 98H119Q66 98 66 151V271Q66 313 116 313H542Q574 313 574 271V255M574 177V136Q574 98 534 98H383";
  return <>
    <Stage/>
    <path d={cable} fill="none" stroke="#061530" strokeWidth="21" transform="translate(0 5)"/>
    <path d={cable} fill="none" stroke="#2274ca" strokeWidth="15"/>
    <path d={cable} fill="none" stroke="#65dbff" strokeWidth="5" transform="translate(0 -3)"/>
    <rect x="535" y="139" width="78" height="152" rx="19" fill="#132342" stroke="#51779d" strokeWidth="4"/>
    <path d="M574 254V177" className="scx-switch" style={{transform:s.closed?"rotate(0deg)":"rotate(-53deg)"}}
      stroke="url(#scx-orange)" strokeWidth="19" strokeLinecap="round"/>
    <g stroke="#0b1c3d" strokeWidth="4" fill="url(#scx-orange)">
      <circle cx="574" cy="254" r="18"/><circle cx="574" cy="177" r="18"/>
    </g>
    <use href="#scx-screw" x="574" y="254"/><use href="#scx-screw" x="574" y="177"/>
    {s.closed&&<path d={cable} stroke="#e1ffff" strokeWidth="8" strokeLinecap="round" strokeDasharray="4 30" fill="none" className="scx-flow"/>}
    <rect x="238" y="66" width="164" height="74" rx="21" fill="url(#scx-steel)" stroke="#132948" strokeWidth="4"/>
    <g transform="rotate(180 320 105)">
      {s.closed&&<circle cx="320" cy="48" r={glow?162:122} opacity={glow?1:.62} fill="url(#scx-glow)"/>}
      {s.closed&&Array.from({length:13},(_,i)=>
        <path key={i} d={glow?"M320-44V-76":"M320-43V-61"} transform={"rotate("+(-131+22*i)+" 320 41)"}
          stroke={glow?"#fffeb7":"#ffc155"} strokeWidth={glow?9:6} strokeLinecap="round"/>)}
      <path d="M286 103Q285 98 269 82C220 20 265-43 320-43S420 20 371 82Q355 98 354 103Z"
        fill={s.closed?"url(#scx-light)":"url(#scx-glass)"} stroke={s.closed?"#fffad1":"#c7edff"}
        strokeWidth="5" opacity={s.closed&&!glow?.86:1}/>
      <path d="M306 103 292 33l14 12 13-16 15 16 13-12-14 70" stroke={s.closed?"#ff9424":"#344771"} strokeWidth="6" fill="none"/>
      <path d="M276 50Q261 18 283-1" stroke="white" opacity=".86" strokeWidth="10" fill="none" strokeLinecap="round"/>
      <rect x="279" y="95" width="82" height="41" rx="9" fill="url(#scx-steel)" stroke="#4c678a" strokeWidth="4"/>
      {[0,1,2].map(i=><path key={i} d={"M280 "+(106+i*11)+"l80 -5"} stroke="#374f72" strokeWidth="6" strokeLinecap="round"/>)}
    </g>
    <use href="#scx-screw" x="259" y="98"/><use href="#scx-screw" x="381" y="98"/>
    <g transform={"translate("+(s.cells===1?246:171)+" 314)"}>
      {Array.from({length:s.cells},(_,i)=><g key={i} transform={"translate("+i*149+" 0)"}>
        <rect x="130" y="-14" width="22" height="28" rx="6" fill="url(#scx-steel)" stroke="#172543" strokeWidth="3"/>
        <rect x="2" y="-37" width="136" height="74" rx="13" fill="url(#scx-orange)" stroke="#15264a" strokeWidth="4"/>
        <path d="M17-35H98V35H17Q4 35 4 21V-21Q4-35 17-35" fill="url(#scx-teal)"/>
        <path d="M14 0h16m78 0h18m-9-9v18" stroke="#14264c" strokeWidth="5"/>
        <path d="M29-23H122" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity=".4"/>
        <text x="65" y="9" fill="#fff" textAnchor="middle" fontWeight="900" fontSize="24">1.5 V</text>
      </g>)}
    </g>
    <rect x="101" y="170" width="111" height="56" rx="13" fill="#0b1a37" stroke="#457ca3" strokeWidth="3"/>
    <text x="157" y="208" textAnchor="middle" fontSize="31" fill="#72fddf" fontWeight="900">{voltage(s)} V</text>
  </>;
}

function Magnets({s,released}:{s:Trial;released:boolean}){
  const x=243+(s.gap-1)*70;
  const dest=released?(s.flip?457:192):x;
  const arrow=s.flip?1:-1;
  const length=120-s.gap*23;
  return <>
    <Stage/>
    <path d="M0 286H640V390H0Z" fill="#2c5770"/>
    <path d="M0 301H640" stroke="url(#scx-steel)" strokeWidth="20"/>
    <path d="M0 289H640" stroke="#c4e5fb" strokeWidth="6"/>
    {Array.from({length:31},(_,i)=><path key={i} d={"M"+(20+20*i)+" 330v"+(i%5===0?25:13)} stroke="#90e5ee" strokeWidth="4"/>)}
    <rect x="20" y="208" width="174" height="74" rx="11" fill="url(#scx-steel)" stroke="#102b46" strokeWidth="5"/>
    <rect x="40" y="230" width="135" height="38" rx="11" fill="#163453"/>
    <path d="M82 247v-9a24 17 0 0 1 48 0v9" fill="none" stroke="#ecefff" strokeWidth="6"/>
    <rect x="85" y="239" width="43" height="22" rx="5" fill="#ffcf57"/>
    {(!released&&!s.flip)&&[0,1,2,3,4].map(i=><path key={i} d={"M188 "+(152+i*14)+"Q"+((x+188)/2)+" "+(120+i*30)+" "+x+" "+(152+i*14)} stroke="#98ecfb" opacity={.92-s.gap*.17} strokeWidth="3" fill="none"/>)}
    {s.flip&&[0,1,2].map(i=><g key={i} stroke="#89d4f8" strokeWidth="3" fill="none" opacity=".74">
      <path d={"M178 "+(145+i*25)+" Q"+(223+i*15)+" "+(100+i*9)+" 172 "+(72-i*13)}/>
      <path d={"M"+(dest+8)+" "+(145+i*25)+" q"+(-43-i*15)+" "+(-45-i*16)+" 6 "+(-73-i*38)}/>
    </g>)}
    {[false,true].map((cart,i)=>{
      const flipped=cart&&s.flip;
      return <g key={i} className={cart?"scx-cart":""} style={{transform:"translate("+(cart?dest:26)+"px, 135px)"}}>
        {cart&&<>
          {[38,121].map(n=><g key={n}>
            <circle cx={n} cy="128" r="22" fill="#121e36" stroke="#6689ad" strokeWidth="3"/>
            <circle cx={n} cy="128" r="12" fill="url(#scx-steel)"/>
            <circle cx={n} cy="128" r="5" fill="#263655"/>
          </g>)}
          <rect x="-6" y="79" rx="10" width="172" height="35" fill="url(#scx-orange)" stroke="#1c3558" strokeWidth="4"/>
          <use href="#scx-screw" x="12" y="98"/><use href="#scx-screw" x="149" y="98"/>
        </>}
        <rect width="160" height="82" rx="9" fill="url(#scx-red)" stroke="#101b37" strokeWidth="5"/>
        <path d={flipped?"M81 0H9Q0 0 0 9V73Q0 82 9 82H81Z":"M79 0H151Q160 0 160 9V73Q160 82 151 82H79Z"} fill="url(#scx-blue)"/>
        <path d="M10 11H150" stroke="white" strokeWidth="6" strokeLinecap="round" opacity=".6"/>
        <g fill="white" fontWeight="900" fontSize="45" textAnchor="middle"><text x="40" y="60">{flipped?"S":"N"}</text><text x="120" y="60">{flipped?"N":"S"}</text></g>
        {cart&&!released&&<g transform={"translate(80 -56) scale("+arrow+" 1)"}>
          <path d={"M-36 0H"+(length-36)+"m-22-20 22 20-22 20"} stroke="#ffdc57" strokeWidth="14" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
        </g>}
      </g>;
    })}
  </>;
}

function Weather({s}:{s:Trial}){
  const weather=precipitation(s),winter=s.degrees<=2;
  return <>
    <defs>
      <linearGradient id="scx-sky" x2="0" y2="1">
        <stop stopColor={s.wet?"#506fa0":"#269ff0"}/><stop offset="1" stopColor={winter?"#b0e8ff":"#fff8b3"}/>
      </linearGradient>
      <linearGradient id="scx-cloud" x2=".2" y2="1">
        <stop stopColor="#fff"/><stop offset=".7" stopColor="#c4ddff"/><stop offset="1" stopColor="#7896c6"/>
      </linearGradient>
      <g id="scx-pine">
        <path d="M0 10V-12" stroke="#683826" strokeWidth="8"/>
        <path d="M-27 0 -15-23H-23L-10-45H-17L0-84 17-45H10L23-23H15L27 0Z" fill={winter?"#29628b":"#11624a"}/>
        <path d="M-27 0 -15-23H-23L-10-45H-17L0-84 1-6Z" fill={winter?"#55b6c6":"#45a85c"}/>
        <path d="M-20-45 0-84 20-45 2-56 -6-48 -8-55ZM-26-21 -11-44 0-37 10-43 25-21 5-31 -3-25 -12-32" fill={winter?"#faffff":"#73ca5e"}/>
      </g>
      <path id="scx-cloud-shape" d="M0 101C-29 75-13 32 25 37Q60-26 116 16C178-25 216 7 222 42Q293 32 301 89C330 121 249 133 189 117Q127 139 85 116Q33 134 0 101" fill="url(#scx-cloud)"/>
      <path id="scx-flake" d="M-6 0H6M-4-5L4 5M-4 5L4-5" stroke="#fff" strokeWidth="3" strokeLinecap="round"/>
    </defs>
    <rect width="640" height="390" fill="url(#scx-sky)"/>
    <g transform="translate(138 84)">
      <circle r="107" fill="url(#scx-glow)"/>
      <circle r="46" fill="#ffde52" stroke="#fff29a" strokeWidth="5"/>
      {Array.from({length:12},(_,i)=><path key={i} d="M0-62V-74" transform={"rotate("+i*30+")"} stroke="#fff8b7" strokeWidth="7" strokeLinecap="round"/>)}
    </g>
    <path d="M0 304V201L84 135 164 226 265 71 367 195 452 132 531 193 617 83 680 133V320Z" fill="#7399c2"/>
    <path d="M265 71 223 255 371 247 312 157ZM452 132 418 224 544 254ZM84 135 62 251 166 228ZM617 83 576 233H657Z" fill="#406797"/>
    <path d="M265 71 326 145 290 132 281 156 249 119 209 156ZM617 83 652 129 621 120 608 141 590 120 571 143Z" fill="#f0feff"/>
    <path d="M0 182Q154 260 385 211Q603 154 660 192V390H0Z" fill={winter?"#91bada":"#4f974f"}/>
    {Array.from({length:12},(_,i)=><use key={i} href="#scx-pine" transform={"translate("+(i*17)+" "+(237+i*4)+") scale("+(.39+(i*7%4)*.06)+")"}/>)}
    <path d="M0 245Q132 266 301 243T640 229V390H0Z" fill={winter?"#e8f8ff":"#96ce49"}/>
    <g transform="translate(174 302)">
      <path d="M-87 13Q0 37 112 11L70-8Z" fill="#104763" opacity=".22"/>
      <rect x="-67" y="-61" width="133" height="74" rx="6" fill="#9d513c"/>
      <path d="M-67-60 -24-112 17-60V14H-67Z" fill="#ffca66"/>
      <rect x="12" y="-106" width="22" height="42" rx="3" fill="#744051"/>
      <path d="M-86-59 -26-119 46-119 91-59H17L-26-93 -67-59Z" fill={winter?"#fcfdff":"#e25534"} stroke="#814037" strokeWidth="5" strokeLinejoin="round"/>
      <path d="M-45 14V-25a18 18 0 0 1 36 0V14Z" fill="#68334a"/><circle cx="-16" cy="-6" r="3" fill="#fff29a"/>
      <rect x="23" y="-39" width="32" height="30" fill="#a8f0ff" stroke="#4d3858" strokeWidth="4"/>
      <path d="M39-37V-8M23-24H55" stroke="#734442" strokeWidth="3"/>
    </g>
    <path d="M0 317Q244 350 426 291Q510 256 640 268V390H0Z" fill={winter?"#c8ebff":"#68b945"}/>
    <path d="m150 314Q113 327 112 390H230Q166 351 164 314" fill={winter?"#9fc9e6":"#ffd478"}/>
    {[41,70,300,596,639].map((x,i)=><use key={i} href="#scx-pine" transform={"translate("+x+" "+[324,362,354,289,327][i]+") scale("+[1.35,.89,1.3,.79,1.61][i]+")"}/>)}
    {s.wet&&<>
      <use href="#scx-cloud-shape" transform="translate(83 12) scale(1.21 .93)"/>
      <use href="#scx-cloud-shape" transform="translate(344 -29) scale(1.1 .9)"/>
      <use href="#scx-cloud-shape" transform="translate(2 7) scale(.79 .81)"/>
      <g transform={s.windy?"translate(100 0) skewX(-26)":"translate(0 0)"}>
        {Array.from({length:72},(_,i)=>{
          const snow=weather==="snow"||weather==="mix"&&i%2===0;
          return <g key={i} transform={"translate("+(i*191%660)+" "+(120+i*99%247)+")"}>
            <g className={snow?"scx-flake":"scx-rain"} style={{animationDelay:-i*.567+"s"}}>
              {snow?<use href="#scx-flake"/>:<path d="M0 -12V2" stroke="#dbffff" strokeWidth="4" strokeLinecap="round"/>}
            </g>
          </g>;
        })}
      </g>
    </>}
    {s.windy&&<g stroke="white" strokeWidth="5" fill="none" opacity=".75" strokeLinecap="round" className="scx-wind">
      <path d="M170 165h151q35 0 22-23q-15-20-26 0M240 184h139q32 7 15 26q-19 12-24-4M302 273h100M92 136h52"/>
    </g>}
    <g transform="translate(490 176)">
      <ellipse cy="153" rx="62" ry="8" fill="#173674" opacity=".23"/>
      <path d="M-6-6H6L17 154H-17Z" fill="url(#scx-steel)" stroke="#466488" strokeWidth="3"/>
      <g className={s.windy?"scx-turbine":undefined}>
        {[0,120,240].map(angle=><g key={angle} transform={"rotate("+angle+")"}>
          <path d="M-4 0Q-23-67-1-105Q18-102 9-45L5 0Z" stroke="#385781" strokeWidth="3" fill="#fffcf3"/>
          <path d="M-12-77Q0-125 10-77Z" fill="#ff5b50"/>
        </g>)}
      </g>
      <circle r="16" fill="url(#scx-red)" stroke="#fff" strokeWidth="4"/>
    </g>
  </>;
}

function Mirror({s}:{s:Trial}){
  const [dx,dy]=beam(s.angle);
  const [starX,starY]=beam(s.target);
  const lit=hit(s);
  return <>
    <Stage space/>
    <g transform="translate(320 298)">
      <rect x="-248" width="496" height="48" rx="10" fill="url(#scx-glass)" stroke="#a9f6ff" strokeWidth="4"/>
      {Array.from({length:16},(_,i)=><path key={i} d={"M"+(-238+30*i)+" 40l24-32"} stroke="#d0faff" strokeWidth="5" opacity=".5"/>)}
      <path d="M-239 1H239" stroke="white" strokeWidth="7"/>
      <path d="M0 0V-269" stroke="#7cd2fd" strokeDasharray="10 7" strokeWidth="4"/>
      {Array.from({length:29},(_,i)=><path key={i} d={i%2===0?"M0-244V-265":"M0-248V-260"} transform={"rotate("+(i*5-70)+")"}
        stroke="#7894cd" strokeWidth="3" fill="none"/>)}
      <path d={"M"+(-dx)+" "+(-dy)+" 0 0 "+dx+" "+(-dy)} stroke="#ffcf70" strokeWidth="23" fill="none" opacity=".22"/>
      <path d={"M"+(-dx)+" "+(-dy)+" 0 0 "+dx+" "+(-dy)} stroke="#ffd850" strokeWidth="7" fill="none"/>
      <path d={"M"+(-dx)+" "+(-dy)+" 0 0 "+dx+" "+(-dy)} stroke="#fff" strokeWidth="4" fill="none" strokeDasharray="18 16" className="scx-flow"/>
      {[-1,1].map(sign=><g key={sign} transform={"scale("+sign+" 1)"}>
        <path d={"M0 0V-74A74 74 0 0 1 "+dx*74/255+" "+(-dy*74/255)+"Z"} fill="#ffcd54" opacity=".2"/>
        <path d={"M0-74A74 74 0 0 1 "+dx*74/255+" "+(-dy*74/255)} fill="none" stroke="#ffeb92" strokeWidth="4"/>
        <g transform={"rotate("+s.angle+") translate(0 -152) scale(1 "+sign+")"}>
          <path d="M-15 8 0-9 15 8" fill="none" stroke="#fff6a2" strokeWidth="8" strokeLinejoin="round" strokeLinecap="round"/>
        </g>
      </g>)}
      <g transform={"translate("+(-dx)+" "+(-dy)+") rotate("+(-s.angle)+")"}>
        <rect x="-19" y="-33" width="38" height="56" rx="9" fill="url(#scx-teal)" stroke="#0e1d38" strokeWidth="4"/>
        <circle r="7" cy="-16" fill="#ffcb4d"/>
        <path d="M-19 0 -30 20V33H30V20L19 0Z" fill="url(#scx-steel)" stroke="#132145" strokeWidth="4"/>
        <path d="M-22 33H22" stroke="#fff9ab" strokeWidth="8" strokeLinecap="round"/>
      </g>
      <g transform={"translate("+starX+" "+(-starY)+")"}>
        {lit&&<circle r="65" fill="url(#scx-glow)"/>}
        <use href="#scx-star" stroke={lit?"#fff":"#fcda65"} fill={lit?"#ffda40":"#563878"}/>
      </g>
      <circle r="21" fill="url(#scx-glow)"/>
      {[-1,1].map(sign=><g key={sign} transform={"translate("+sign*120+" 25)"}>
        <rect x="-55" y="-20" width="110" height="40" rx="9" fill="#1b3160"/>
        <text y="11" fill="white" textAnchor="middle" fontSize="31" fontWeight="900">{s.angle}°</text>
      </g>)}
    </g>
  </>;
}

function Lever({s}:{s:Trial}){
  return <>
    <Stage/>
    <path d="M0 334H640V390H0Z" fill="#1d3657"/>
    <ellipse cx="320" cy="344" rx="263" ry="21" fill="#0a152b" opacity=".61"/>
    <path d="M320 203L395 343H245Z" fill="url(#scx-teal)" stroke="#0d2846" strokeWidth="6" strokeLinejoin="round"/>
    <path d="M320 203V342H395Z" fill="#1a5075" opacity=".5"/>
    <rect x="229" y="333" width="182" height="22" rx="8" fill="url(#scx-steel)"/>
    <g transform="translate(320 230)">
      <g className="scx-plank" style={{transform:"rotate("+(-lever(s)*12)+"deg)"}}>
        <rect x="-286" y="-17" width="572" height="38" rx="11" fill="url(#scx-orange)" stroke="#141f42" strokeWidth="5"/>
        <path d="M-273-10H273" stroke="#ffed8a" strokeWidth="5" strokeLinecap="round"/>
        {[-1,1].map(sign=>{
          const red=sign<0,pos=(red?s.left:s.right)*sign*61,count=red?s.red:s.blue;
          return <g key={sign}>
            {[1,2,3,4].map(n=><text key={n} fill="#263049" fontSize="25" fontWeight="900" textAnchor="middle" x={sign*61*n} y="12">{n}</text>)}
            {Array.from({length:count},(_,i)=><g key={i} transform={"translate("+pos+" "+(-41-i*43)+")"}>
              <rect x="-28" y="-21" width="56" height="42" rx="8" fill={red?"url(#scx-red)":"url(#scx-blue)"} stroke="#172a49" strokeWidth="3"/>
              <path d="M-20-14H18" stroke="#fff" opacity=".6" strokeWidth="4" strokeLinecap="round"/>
              {red?<circle r="7" cy="2" fill="#ffe8b3"/>:<path d="M-8 9 0-6 8 9Z" fill="#d5ffff"/>}
            </g>)}
          </g>;
        })}
        <circle r="26" fill="url(#scx-steel)" stroke="#102446" strokeWidth="4"/>
        <circle r="12" fill="#31416f"/>
      </g>
    </g>
    {[s.red*s.left,s.blue*s.right].map((v,i)=><g key={i} transform={"translate("+(i===0?149:491)+" 39)"}>
      <rect x="-76" y="-24" width="152" height="48" rx="14" fill="#0b1937" stroke={i===0?"#ff827b":"#70dcff"} strokeWidth="3"/>
      <text fill="#fff" fontWeight="900" fontSize="28" textAnchor="middle" y="10">{(i===0?s.red:s.blue)+" × "+(i===0?s.left:s.right)+" = "+v}</text>
    </g>)}
  </>;
}

export function ScienceArt({lab,s,released}:{lab:Lab;s:Trial;released:boolean}){
  return <svg viewBox="0 0 640 390" aria-hidden="true" className="scx-art">
    <Paint/>
    {lab==="circuit"?<Circuit s={s}/>:lab==="magnets"?<Magnets s={s} released={released}/>:lab==="weather"?<Weather s={s}/>:lab==="mirror"?<Mirror s={s}/>:<Lever s={s}/>}
  </svg>;
}
