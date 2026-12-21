import gallery from "./gallery.webp";
import workshops from "../../assets/atlas/nl-xp-workshops.webp";
const sets: Record<string, number> = {
  lever: 1,
  gear: 1,
  pulley: 0,
  circuit: 2,
  grid: 3,
  tower: 4,
  heart: 5,
  farm: 6,
  water: 0,
  forest: 7,
  market: 8,
  evidence: 1,
  robot: 2,
  classifier: 2,
  motor: 2,
  wind: 3,
  savings: 8,
  chance: 1,
  recipe: 8,
  selection: 7,
};
import { useId, useState } from "react";
import { measure, type Model } from "./models";
const dots = (n: number) => Array.from({ length: n }, (_, i) => i);
const mint = "#5bf5cf",
  gold = "#ffce69",
  blue = "#5caaff";
export function Scene({ s, a, b, trial }: { s: Model; a: number; b: number; trial?: number }) {
  const uid = useId();
  const panel = sets[s.id];
  const v = measure(s, a, b),
    w = a * 12,
    h = Math.min(60, 8 * Math.sqrt(v)),
    r = 9 + b * 8;
  const progress = trial ?? 0;
  const shake = Math.sin(progress * Math.PI * 10) * (1-progress);
  const lift = progress * (v <= 20 ? 58 : 9);
  const bend = trial === undefined ? h : h * Math.min(1, progress * 2);
  const count = Math.max(
    0,
    Math.min(40, s.id === "evidence" ? a + b : s.id === "market" ? a : v),
  );
  const scale = count <= 5 ? 2 : count <= 8 ? 1.33 : 1;
  function wheel(x: number, n: number, speed: number) {
    return (
      <g transform={`translate(${x} 100)`}>
        <g
          style={{
            animation: `xp-spin ${speed}s linear infinite ${x === 120 ? "normal" : "reverse"}`,
          }}
        >
          <circle
            r={n * 1.32}
            fill={`url(#${uid}glass)`}
            stroke={`url(#${uid}metal)`}
            strokeWidth="6"
          />
          {dots(n).map((i) => (
            <rect
              key={i}
              x="-2"
              y={-n * 1.32 - 6}
              width="4"
              height="7"
              fill={`url(#${uid}steel)`}
              transform={`rotate(${(360 * i) / n})`}
            />
          ))}
          {dots(6).map((i) => (
            <path
              key={i}
              d={`M0 0 V${n * 1.32}`}
              stroke={`url(#${uid}steel)`}
              strokeWidth="4"
              transform={`rotate(${60 * i})`}
            />
          ))}
          <circle r="9" fill={`url(#${uid}metal)`} stroke="#512412"/><circle r="4" fill="#162637" stroke="#fff4cc"/>
          <circle cy={-n} r="4" fill={gold} />
        </g>
      </g>
    );
  }
  return (
    <svg
      viewBox="0 0 380 200"
      className={
        "xp-scene " +
        (s.id === "bridge"
          ? "atlas-canyon"
          : s.id === "orbit"
            ? "atlas-space"
            : "")
      }
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={uid+"steel"} x2="1" y2=".25">
          <stop stopColor="#41576b"/><stop offset=".22" stopColor="#f9ffff"/>
          <stop offset=".46" stopColor="#92a4af"/><stop offset=".63" stopColor="#475665"/>
          <stop offset=".82" stopColor="#d4e2ec"/><stop offset="1" stopColor="#617084"/>
        </linearGradient>
        <linearGradient id={uid+"copper"} x2=".85" y2=".45">
          <stop stopColor="#a33e1b"/><stop offset=".32" stopColor="#ffa454"/>
          <stop offset=".47" stopColor="#ffe9ad"/><stop offset=".6" stopColor="#ed763d"/>
          <stop offset="1" stopColor="#9c3b22"/>
        </linearGradient>
        <radialGradient id={uid+"halo"}>
          <stop stopColor="#fffdeb"/><stop offset=".26" stopColor="#ffdc66" stopOpacity=".84"/>
          <stop offset="1" stopColor="#ff901e" stopOpacity="0"/>
        </radialGradient>
        <clipPath id={uid+"earth"}><circle r="9"/></clipPath>
        <linearGradient id={uid + "stone"}>
          <stop stopColor="#eadbc3" />
          <stop offset=".56" stopColor="#aa9986" />
          <stop offset=".6" stopColor="#6e6056" />
          <stop offset="1" stopColor="#493f43" />
        </linearGradient>
        <linearGradient id={uid + "metal"} x2="0" y2="1">
          <stop stopColor="#ffffca" />
          <stop offset=".48" stopColor="#e29935" />
          <stop offset="1" stopColor="#ffda6f" />
        </linearGradient>
        <linearGradient id={uid + "glass"} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#35628a" />
          <stop offset=".55" stopColor="#18335d" />
          <stop offset="1" stopColor="#046684" />
        </linearGradient>
        <radialGradient id={uid + "sun"}>
          <stop stopColor="#ffffd7" />
          <stop offset=".65" stopColor="#ffe66e" />
          <stop offset="1" stopColor="#fa7715" />
        </radialGradient>
        <pattern
          id={uid + "glasshouse"}
          width="9"
          height="12"
          patternUnits="userSpaceOnUse"
        >
          <path d="M1 1h6v8H1Z" fill="#83effa" opacity=".8" />
        </pattern>
        <pattern id={uid} width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M0 20V0H20" stroke="#6bcaee" opacity=".2" fill="none" />
        </pattern>
      </defs>
      {s.id !== "bridge" && s.id !== "orbit" && (
        <g>
          <image
            href={workshops}
            width="1200"
            height="600"
            x={-10 - (panel % 3) * 400}
            y={-Math.floor(panel / 3) * 200}
            preserveAspectRatio="none"
          />
          <rect
            width="380"
            height="200"
            fill="#061535"
            opacity={
              [
                "evidence",
                "robot",
                "classifier",
                "chance",
                "selection",
              ].includes(s.id)
                ? 0.54
                : 0.25
            }
          />
          <rect width="380" height="200" fill={`url(#${uid})`} />
        </g>
      )}
      {trial !== undefined && <rect x="12" y="191" width={356*progress} height="5" fill={mint} rx="2"/>}
      {s.id === "bridge" ? (
        <>
          <rect width="380" height="200" fill="#072340" opacity=".2" />
          {[-1, 1].map((side) => (
            <g key={side} transform={`translate(${190 + side * w} 68)`}>
              <ellipse cy="111" rx="22" ry="6" fill="#083646" opacity=".7" />
              <path
                d="M-8 0H8L13 108H-13Z"
                fill={`url(#${uid}stone)`}
                stroke="#392c2b"
              />
              {dots(7).map((i) => (
                <path
                  key={i}
                  d={`M${-8 - i * 0.6} ${i * 14 + 9}h${16 + i * 1.2}`}
                  stroke="#544640"
                  opacity=".65"
                />
              ))}
              <rect
                x="-17"
                y="102"
                width="34"
                height="9"
                rx="2"
                fill={`url(#${uid}stone)`}
                stroke="#433636"
              />
              <rect
                x="-14"
                y="0"
                width="28"
                height="9"
                rx="2"
                fill={`url(#${uid}stone)`}
                stroke="#433636"
              />
            </g>
          ))}
          <path
            d={`M${190 - w} 68H${190 + w}`}
            stroke="#fff"
            strokeDasharray="4 3"
            strokeWidth="1.7"
          />
          {["#271b24", "#c64324", "#ff9b42"].map((color, i) => (
            <path
              key={color}
              d={`M${190 - w} ${68 - i * b * 0.085} q${w} ${bend * 2} ${w * 2} 0`}
              stroke={color}
              strokeWidth={[b * 0.48 + 3, b * 0.48, 2][i]}
              fill="none"
            />
          ))}
          <g transform={`translate(190 ${68 + bend - b * 0.24 - 33 * Math.max(0,1-progress*2) * Number(trial !== undefined)})`}>
            <path
              d="M-18 0V-23H18V0Z"
              fill="#ffbc48"
              stroke="#402015"
              strokeWidth="2"
            />
            <path
              d="M-15 -20L15 -3M-15 -3L15 -20M-15 -21H15V-3H-15Z"
              fill="none"
              stroke="#a35928"
              strokeWidth="3"
            />
            <path
              d="M0 -57v21m-8 -7 8 8 8 -8"
              stroke="#142c40"
              strokeWidth="8"
              fill="none"
            />
            <path
              d="M0 -57v21m-8 -7 8 8 8 -8"
              stroke={gold}
              strokeWidth="4"
              fill="none"
            />
          </g>
        </>
      ) : s.id === "lever" ? (
        <>
          <path
            d="M180 95l-35 62h70Z"
            fill={`url(#${uid}metal)`}
            stroke="#7e401b"
            strokeWidth="3"
          />
          <circle cx="180" cy="132" r="8" fill="#733318" />
          <g transform={`rotate(${progress * (v<=8 ? -16 : -3)} 180 90)`}>
          <path
            d={`M${180 - 13 * a} 90H${180 + 13 * b}`}
            stroke={`url(#${uid}steel)`}
            strokeWidth="10"
          />
          <rect x={164 + 13 * b} y="53" width="32" height="32" fill={`url(#${uid}metal)`} />
          <path
            d={`M${168 + 13 * b} 56l24 26m0 -26l-24 26`}
            stroke="#a46324"
            strokeWidth="4"
          />
          <path
            d={`M${180 - 13 * a} 43v31m-9 -9 9 9 9 -9`}
            fill="none"
            stroke={gold}
            strokeWidth="5"
          />
          </g>
        </>
      ) : s.id === "gear" ? (
        <>
          {wheel(120, a, 3)}
          {wheel(124 + (a + b) * 1.32, b, (3 * b) / a)}
        </>
      ) : s.id === "tower" ? (
        <>
          <g transform={`translate(${12*shake} 0) rotate(${shake*6+(v<0.6 ? 78*progress**3 : 0)} ${190+b*1.8} 172)`}>
          <rect
            x={190 - b * 1.8}
            y={172 - a * 2.5}
            width={b * 3.6}
            height={a * 2.5}
            fill={`url(#${uid}glass)`}
            stroke="#bddbe9"
            strokeWidth="3"
          />
          <rect
            x={192 - b * 1.8}
            y={174 - a * 2.5}
            width={b * 3.6 - 4}
            height={a * 2.5 - 4}
            fill={`url(#${uid}glasshouse)`}
          />
          <rect x={190+b*.4} y={172-a*2.5} width={b*1.4} height={a*2.5} fill="#071e49" opacity=".46"/>
          <path d={`M190 ${172-a*2.5}v-13`} stroke="#eaf5ff" strokeWidth="1.8"/>
          <circle cx="190" cy={159-a*2.5} r="2.4" fill="#ff6351"/>
          <circle cx="190" cy={172 - a * 1.25} r="5" fill={gold} stroke="#74471a"/>
          </g>
          <path d="M70 177H310" stroke={`url(#${uid}steel)`} strokeWidth="9" />
          <text x="190" y="196">
            ↔
          </text>
        </>
      ) : s.id === "pulley" ? (
        <>
          <path d="M50 24H330" stroke={`url(#${uid}steel)`} strokeWidth="9" />
          {dots(b).map((i) => (
            <g
              key={i}
              transform={`translate(${190 + (i - (b - 1) / 2) * 34} 0)`}
            >
              <path d={`M0 24V${120-lift}`} stroke={gold} strokeWidth="4" />
              <circle
                cy={109-lift}
                r="12"
                fill={`url(#${uid}steel)`}
                stroke={`url(#${uid}metal)`}
                strokeWidth="4"
              />
              <circle cy={109-lift} r="4" fill="#1e3853"/>
            </g>
          ))}
          <rect
            x="85"
            y={120-lift}
            width="210"
            height={a * 0.4 + 10}
            fill={`url(#${uid}metal)`}
            stroke="#442913"
            strokeWidth="2"
            rx="6"
          />
          {dots(13).map(i=><rect key={i} x={93+i*15.4} y={125-lift} width="7" height={a*.4} rx="2" fill="#642713" opacity=".46"/>)}
        </>
      ) : s.id === "circuit" ? (
        <>
          <path
            d="M76 100V42H304V158H76Z"
            fill="none"
            stroke="#418aa9"
            strokeWidth="6"
          />
          <path
            d="M76 100V42H304V158H76Z"
            fill="none"
            stroke={gold}
            strokeWidth="6"
            strokeDasharray="9 18"
            style={{ animation: `xp-current ${8 / v}s linear infinite` }}
          />
          <rect
            x="57"
            y="70"
            width="38"
            height="60"
            fill={`url(#${uid}glass)`}
            stroke={mint}
            strokeWidth="3"
            rx="5"
          />
          <path
            d="M69 83h14m-7 -7v14m-7 25h14"
            stroke="white"
            strokeWidth="3"
          />
          <rect x="139" y="26" width="102" height="32" rx="8" fill={`url(#${uid}copper)`} />
          {trial !== undefined && <g>
            <circle cx="190" cy="102" r="25" stroke="#deefff" strokeWidth="2" fill="#629ac4" fillOpacity=".45"/>
            <path d="M183 129L178 95L184 101L190 95L196 101L202 95L197 129" stroke="#fff6b8" strokeWidth="2" fill="none"/>
            <rect x="177" y="126" width="26" height="15" rx="4" fill={`url(#${uid}steel)`}/>
            <circle cx="190" cy="102" r={12+Math.min(40,v)*progress} fill={`url(#${uid}halo)`} opacity={.15+.85*progress}/>
          </g>}
          <text x="190" y="48">
            {trial === undefined ? b+" Ω" : ""}
          </text>
          <text x="77" y="151">
            {trial === undefined ? a+" V" : ""}
          </text>
        </>
      ) : s.id === "grid" ? (
        <>
          <circle cx="310" cy="45" r={14 + b * 3} fill={`url(#${uid}sun)`} />
          {trial !== undefined && dots(10).map(i=><path key={i} transform={`translate(${18+35*i} 23)`} d="M0 0L12 -10L24 0V17H0Z" fill={i<Math.floor(progress*v)?"#fff26b":"#243651"} stroke="white"/>)}
          {dots(a).map((i) => (
            <g
              key={i}
              transform={`translate(${45 + (i % 4) * 65} ${60 + Math.floor(i / 4) * 44}) skewX(-12)`}
            >
              <path d="M6 34V39H54V34" stroke="#424a56" strokeWidth="3" fill="none"/>
              <rect
                width="56"
                height="34"
                fill={`url(#${uid}glass)`}
                stroke={mint}
                strokeWidth="2"
              />
              <path d="M0 8H56M0 17H56M0 26H56M7 0V34M14 0V34M21 0V34M28 0V34M35 0V34M42 0V34M49 0V34" stroke="#b1dbed" strokeWidth=".7" />
            </g>
          ))}
        </>
      ) : s.id === "orbit" ? (
        <g transform="translate(190 100)">
          <circle r={14+a*5} fill={`url(#${uid}halo)`}/><circle r={5 + a * 2} fill={`url(#${uid}sun)`} />
          <circle r={r} stroke={mint} fill="none" />
          <g
            style={{
              animation: `xp-spin ${Math.max(1, v * 1.5)}s linear infinite`,
            }}
          >
            <g transform={`translate(${r} 0)`} clipPath={`url(#${uid}earth)`}><image href={gallery} width="100" height="40" x="-50" y="-9.5"/></g>
          </g>
        </g>
      ) : s.id === "heart" ? (
        <g transform="translate(190 100)">
          <path
            d="M0 65 C-135 -21 -42 -102 0 -43 C42 -102 135 -21 0 65"
            fill="#ff617a"
            style={{ animation: `xp-beat ${60 / a}s infinite` }}
          />
          <text y="8">{b} mL</text>
        </g>
      ) : s.id === "classifier" ? (
        <>
          <path d="M30 100H350" stroke="white" strokeWidth="3" />
          {[a, b, v].map((n, i) => (
            <g key={i}>
              <circle
                cx={30 + 16 * n}
                cy="100"
                r="8"
                fill={[mint, gold, "#fff"][i]}
              />
              <text x={30 + 16 * n} y={i === 2 ? 140 : 75}>
                {n}
              </text>
            </g>
          ))}
        </>
      ) : s.id === "wind" ? (
        <>
          <path
            d="M186 95L182 190H198L194 95Z"
            fill={`url(#${uid}steel)`}
            stroke="#597487"
            strokeWidth="2"
          />
          {trial !== undefined && <g>
            <path d="M293 180L303 94H324L335 180Z" fill="#fff2d0" />
            <path d="M300 120H327L330 144H297Z" fill="#e44042"/>
            <circle cx="313" cy="86" r="12" fill={v>=400 && progress>0.5?"#fff583":"#587090"}/>
            <path d="M313 86L379 56V116Z" fill="#fff583" opacity={progress*Math.min(0.85,v/500)}/>
          </g>}
          <g transform="translate(190 95)">
            <g style={{ animation: `xp-spin ${10 / a}s linear infinite` }}>
              {[0, 120, 240].map((i) => (
                <path
                  key={i}
                  d={`M0 0L-5 -15Q-3 -21 1 ${-24 * Math.sqrt(b)}Q5 -20 3 -12Z`}
                  transform={`rotate(${i})`}
                  fill={`url(#${uid}steel)`} stroke="#effbff" strokeWidth="1"
                />
              ))}
            </g>
            <circle r="7" fill={`url(#${uid}steel)`} stroke="#34576c"/>
          </g>
        </>
      ) : s.id === "motor" ? (
        <>
          <rect x="25" y="38" width="62" height="125" rx="9" fill="#ba3757" />
          <rect x="294" y="38" width="62" height="125" rx="9" fill="#286ec1" />
          <text x="55" y="105">
            N
          </text>
          <text x="325" y="105">
            S
          </text>
          {dots(b / 10).map((i) => (
            <path
              key={i}
              d={`M88 ${45 + i * 12}h202l-6 -5m6 5 -6 5`}
              stroke={mint}
              fill="none"
            />
          ))}
          <g transform={`rotate(${progress*Math.min(75,v/14)} 190 100)`}>
          {dots(a).map((i) => (
            <rect
              key={i}
              x={120 + i * 3}
              y="26"
              width={140 - i * 6}
              height="148"
              rx="14"
              fill="none"
              stroke={`url(#${uid}copper)`}
              strokeWidth="2.6"
            />
          ))}
          </g>
        </>
      ) : s.id === "savings" ? (
        <>
          {dots(a + 1).map((i) => (
            <rect
              key={i}
              x={178 + (i - a / 2) * 31}
              y={180 - 60 * (1 + b / 100) ** i}
              width="24"
              height={60 * (1 + b / 100) ** i}
              fill={i === 0 ? gold : mint}
            />
          ))}
        </>
      ) : s.id === "recipe" ? (
        <>
          {dots(a).map((i) => (
            <g
              key={i}
              transform={`translate(${170 + ((i % 6) - (Math.min(6, a) - 1) / 2) * 55} ${(a <= 6 ? 62 : 18) + Math.floor(i / 6) * 89})`}
            >
              <rect y={75 - b / 4} width="40" height={b / 4} fill={gold} />
              <path
                d="M0 0V75H40V0"
                fill="none"
                stroke="white"
                strokeWidth="3"
              />
            </g>
          ))}
        </>
      ) : s.id === "selection" ? (
        <>
          {dots(100).map((i) => (
            <circle
              key={i}
              cx={38 + (i % 20) * 16}
              cy={36 + Math.floor(i / 20) * 32}
              r="7"
              fill={i < Math.round(v) ? gold : blue}
            />
          ))}
        </>
      ) : s.id === "chance" ? (
        <>
          {dots(a + b).map((i) => (
            <circle
              key={i}
              r="14"
              cx={190 + ((i % 8) - (Math.min(a + b, 8) - 1) / 2) * 44}
              cy={
                100 +
                (Math.floor(i / 8) - (Math.ceil((a + b) / 8) - 1) / 2) * 54
              }
              fill={i < a ? gold : blue}
            />
          ))}
        </>
      ) : s.id === "water" ? (
        <>
          <path
            d={`M${190 - a * 8} 60L190 15L${190 + a * 8} 60Z`}
            fill={gold}
          />
          <path
            d="M105 76V180H275V76"
            stroke={mint}
            strokeWidth="5"
            fill="none"
          />
          <rect
            x="109"
            y={177 - v * 0.4}
            width="162"
            height={v * 0.4}
            fill={blue}
          />
          {dots(b).map((i) => (
            <path
              key={i}
              d={`M${116 + i * 10} 65v14`}
              stroke={blue}
              strokeWidth="4"
            />
          ))}
        </>
      ) : (
        <>
          {dots(count).map((i) => (
            <g
              key={i}
              transform={`translate(${190 + ((i % 10) - (Math.min(10, count - 10 * Math.floor(i / 10)) - 1) / 2) * 34 * scale} ${100 + (Math.floor(i / 10) - (Math.ceil(count / 10) - 1) / 2) * 39 * scale}) scale(${scale})`}
            >
              {s.id === "evidence" ? (
                <circle r="11" fill={i < a ? mint : gold} />
              ) : s.id === "market" ? (
                <g>
                  <circle
                    r="13"
                    fill={`url(#${uid}metal)`}
                    stroke="#ffa937"
                    strokeWidth="2"
                  />
                  <circle r="9" stroke="#a05b16" fill="none" />
                  <path d="M0 -6L5 0L0 6L-5 0Z" fill="#b66c25" />
                </g>
              ) : s.id === "farm" ? (
                <g>
                  <path
                    d="M0 7Q-19 -13 -13 -13Q0 -13 0 1Q2 -13 14 -10Q12 2 0 7"
                    fill="#89ee66"
                    stroke="#258246"
                  />
                  <path
                    d="M-11 4H11L8 14H-8Z"
                    fill="#ff9550"
                    stroke="#843f2a"
                  />
                  <path d="M-12 4H12" stroke="#ffdc88" strokeWidth="4" />
                </g>
              ) : s.id === "forest" ? (
                <g>
                  <path
                    d="M-13 -13L-3 -7H3L13 -13L12 4L0 13L-12 4Z"
                    fill="#ff922e"
                    stroke="#762a17"
                  />
                  <path d="M-12 2Q-4 1 0 8Q4 1 12 2L0 13Z" fill="#fff4d6" />
                  <path
                    d="M-6 -1v3M6 -1v3M-2 9H2"
                    stroke="#302421"
                    strokeWidth="3"
                  />
                </g>
              ) : (
                <g>
                  <rect
                    x="-11"
                    y="-11"
                    width="22"
                    height="22"
                    rx="7"
                    fill={mint}
                  />
                  <path
                    d="M-5 -5L2 0L-5 5M3 -5L9 0L3 5"
                    strokeWidth="2.5"
                    fill="none"
                    stroke="#103049"
                  />
                </g>
              )}
            </g>
          ))}
        </>
      )}
    </svg>
  );
}
export function trace(program: string) {
  let x = 0,
    y = 3,
    d = 0;
  const path = [[x, y]];
  for (const op of program) {
    if (op === "F") {
      x += [1, 0, -1, 0][d];
      y += [0, 1, 0, -1][d];
      if (x < 0 || x > 4 || y < 0 || y > 3 || (x === 2 && y === 3))
        return { path, state: 0 };
      path.push([x, y]);
    } else d = (d + (op === "R" ? 1 : 3)) % 4;
  }
  return { path, state: x === 4 && y === 0 ? 2 : 1 };
}
export function Rover({ es }: { es: boolean }) {
  const [code, set] = useState("");
  const [run, execute] = useState("");
  const { path, state } = trace(run);
  return (
    <div>
      <p>
        {es
          ? "Empieza hacia la derecha. Llega a la estrella sin tocar la roca."
          : "Start facing right. Reach the star without hitting the rock."}
      </p>
      <svg className="xp-scene" viewBox="0 0 250 160">
        {dots(20).map((i) => (
          <rect
            key={i}
            x={27 + (i % 5) * 40}
            y={2 + Math.floor(i / 5) * 40}
            width="36"
            height="36"
            fill="#225371"
            rx="5"
          />
        ))}
        <polyline
          points={path
            .map(([x, y]) => [45 + x * 40, 20 + y * 40].join(","))
            .join(" ")}
          fill="none"
          stroke={mint}
          strokeWidth="4"
        />
        <path
          d="M205 5l4 9 11 1-8 7 2 11-9-5-9 5 2-11-8-7 11-1Z"
          fill="#ffcf44"
          stroke="#fff6ab"
        />
        <path
          d="M110 146L113 135 122 127 134 131 140 146Z"
          fill="#ab9687"
          stroke="#473a38"
        />
        <path d="M113 135L122 127 134 131 123 135 118 146Z" fill="#f8c690" />
        <g
          transform={`translate(${45 + path.at(-1)![0] * 40} ${20 + path.at(-1)![1] * 40})`}
        >
          <rect x="-14" y="-10" width="28" height="21" rx="8" fill="#fff5da" />
          <rect x="-11" y="-7" width="22" height="13" rx="6" fill="#0e214b" />
          <path
            d="M-5 -3v4M5 -3v4"
            stroke={mint}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cy="-12" r="3" fill={gold} />
        </g>
      </svg>
      <p>
        {Array.from(code, (c) =>
          c === "F" ? "↑" : c === "L" ? "↶" : "↷",
        ).join(" ") || "…"}
      </p>
      {["F", "L", "R"].map((c, i) => (
        <button
          key={c}
          disabled={code.length >= 30}
          onClick={() => set(code + c)}
        >
          {
            (es
              ? ["↑ Avanza", "↶ Izquierda", "↷ Derecha"]
              : ["↑ Forward", "↶ Left", "↷ Right"])[i]
          }
        </button>
      ))}
      <button onClick={() => set(code.slice(0, -1))}>⌫</button>
      <button onClick={() => execute(code)}>▶ {es ? "Ejecutar" : "Run"}</button>
      <button
        onClick={() => {
          set("");
          execute("");
        }}
      >
        {es ? "Reiniciar" : "Reset"}
      </button>
      <p role="status">
        {run &&
          run === code &&
          (es
            ? ["Choque. Cambia la ruta.", "Sigue adelante.", "¡Llegaste!"]
            : ["Blocked. Change the route.", "Keep going.", "Docked!"])[state]}
      </p>
    </div>
  );
}

