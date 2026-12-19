import { useId, useState } from "react";
import { measure, type Model } from "./models";
const dots = (n: number) => Array.from({ length: n }, (_, i) => i);
const mint = "#5bf5cf",
  gold = "#ffce69",
  blue = "#5caaff";
export function Scene({ s, a, b }: { s: Model; a: number; b: number }) {
  const uid = useId();
  const v = measure(s, a, b),
    w = a * 12,
    h = Math.min(60, 8 * Math.sqrt(v)),
    r = 9 + b * 8;
  function wheel(x: number, n: number, speed: number) {
    return (
      <g transform={`translate(${x} 100)`}>
        <g
          style={{
            animation: `xp-spin ${speed}s linear infinite ${x === 120 ? "normal" : "reverse"}`,
          }}
        >
          <circle r={n * 1.32} fill="#163e60" stroke={mint} strokeWidth="6" />
          {dots(n).map((i) => (
            <rect
              key={i}
              x="-2"
              y={-n * 1.32 - 6}
              width="4"
              height="7"
              fill={mint}
              transform={`rotate(${(360 * i) / n})`}
            />
          ))}
          {dots(6).map((i) => (
            <path
              key={i}
              d={`M0 0 V${n * 1.32}`}
              stroke={mint}
              strokeWidth="4"
              transform={`rotate(${60 * i})`}
            />
          ))}
          <circle r="7" fill={gold} />
          <circle cy={-n} r="4" fill={gold} />
        </g>
      </g>
    );
  }
  return (
    <svg viewBox="0 0 380 200" className="xp-scene" aria-hidden="true">
      <defs>
        <pattern id={uid} width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M0 20V0H20" stroke="#6bcaee" opacity=".2" fill="none" />
        </pattern>
      </defs>
      <rect width="380" height="200" fill={`url(#${uid})`} />
      {s.id === "bridge" ? (
        <>
          <path d="M0 164 Q80 151 180 168T380 160V200H0Z" fill="#148ac1" />
          {[-1, 1].map((i) => (
            <rect
              key={i}
              x={180 + i * w}
              y="69"
              width="20"
              height="115"
              fill="#7aa9bf"
            />
          ))}
          <path
            d={`M${190 - w} 68 Q190 ${68 + h * 2} ${190 + w} 68`}
            fill="none"
            stroke={mint}
            strokeWidth={b * 0.48}
          />
          <path
            d="M190 10v34m-10-10 10 10 10-10"
            stroke={gold}
            strokeWidth="5"
            fill="none"
          />
          <rect
            x="169"
            y={46 + h - b * 0.24}
            width="42"
            height="22"
            rx="4"
            fill={gold}
          />
        </>
      ) : s.id === "lever" ? (
        <>
          <path d="M180 95l-35 62h70Z" fill={blue} />
          <path
            d={`M${180 - 13 * a} 90H${180 + 13 * b}`}
            stroke={mint}
            strokeWidth="10"
          />
          <rect x={164 + 13 * b} y="53" width="32" height="32" fill={gold} />
          <text x={180 - 13 * a} y="74">
            ↓
          </text>
        </>
      ) : s.id === "gear" ? (
        <>
          {wheel(120, a, 3)}
          {wheel(124 + (a + b) * 1.32, b, (3 * b) / a)}
        </>
      ) : s.id === "tower" ? (
        <>
          <rect
            x={190 - b * 1.8}
            y={172 - a * 2.5}
            width={b * 3.6}
            height={a * 2.5}
            fill="#27658e"
            stroke={mint}
            strokeWidth="3"
          />
          <circle cx="190" cy={172 - a * 1.25} r="7" fill={gold} />
          <path d="M70 177H310" stroke={blue} strokeWidth="9" />
          <text x="190" y="196">
            ↔
          </text>
        </>
      ) : s.id === "pulley" ? (
        <>
          <path d="M50 24H330" stroke={blue} strokeWidth="9" />
          {dots(b).map((i) => (
            <g
              key={i}
              transform={`translate(${190 + (i - (b - 1) / 2) * 34} 0)`}
            >
              <path d="M0 24V120" stroke={gold} strokeWidth="4" />
              <circle
                cy="109"
                r="12"
                fill="#285478"
                stroke={mint}
                strokeWidth="4"
              />
            </g>
          ))}
          <rect
            x="85"
            y="120"
            width="210"
            height={a * 0.4 + 10}
            fill={mint}
            rx="6"
          />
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
          <rect x="57" y="70" width="38" height="60" fill={mint} rx="5" />
          <rect x="139" y="26" width="102" height="32" rx="8" fill="#ab5932" />
          <text x="190" y="48">
            {b} Ω
          </text>
          <text x="77" y="151">
            {a} V
          </text>
        </>
      ) : s.id === "grid" ? (
        <>
          <circle cx="310" cy="45" r={14 + b * 3} fill={gold} />
          {dots(a).map((i) => (
            <g
              key={i}
              transform={`translate(${45 + (i % 4) * 65} ${60 + Math.floor(i / 4) * 44}) skewX(-12)`}
            >
              <rect
                width="56"
                height="34"
                fill="#255cad"
                stroke={mint}
                strokeWidth="2"
              />
              <path d="M0 17H56M14 0V34M28 0V34M42 0V34" stroke="#8dceeb" />
            </g>
          ))}
        </>
      ) : s.id === "orbit" ? (
        <g transform="translate(190 100)">
          <circle r={5 + a * 2} fill={gold} />
          <circle r={r} stroke={mint} fill="none" />
          <g
            style={{
              animation: `xp-spin ${Math.max(1, v * 1.5)}s linear infinite`,
            }}
          >
            <circle cx={r} r="6" fill={blue} />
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
          <path d="M190 95V190" stroke={mint} strokeWidth="10" />
          <g transform="translate(190 95)">
            <g style={{ animation: `xp-spin ${10 / a}s linear infinite` }}>
              {[0, 120, 240].map((i) => (
                <path
                  key={i}
                  d={`M0 0 Q-25 -28 0 ${-24 * Math.sqrt(b)} Q8 -27 0 0`}
                  transform={`rotate(${i})`}
                  fill={gold}
                />
              ))}
            </g>
            <circle r="9" fill={mint} />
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
          {dots(a).map((i) => (
            <rect
              key={i}
              x={120 + i * 3}
              y="26"
              width={140 - i * 6}
              height="148"
              rx="14"
              fill="none"
              stroke={gold}
              strokeWidth="2"
            />
          ))}
        </>
      ) : s.id === "savings" ? (
        <>
          {dots(a + 1).map((i) => (
            <rect
              key={i}
              x={20 + i * 31}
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
              transform={`translate(${28 + (i % 6) * 55} ${18 + Math.floor(i / 6) * 89})`}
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
              cx={36 + (i % 8) * 44}
              cy={40 + Math.floor(i / 8) * 54}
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
          {dots(
            Math.max(
              0,
              Math.min(
                40,
                s.id === "evidence" ? a + b : s.id === "market" ? a : v,
              ),
            ),
          ).map((i) => (
            <g
              key={i}
              transform={`translate(${38 + (i % 10) * 34} ${45 + Math.floor(i / 10) * 39})`}
            >
              {s.id === "evidence" ? (
                <circle r="11" fill={i < a ? mint : gold} />
              ) : (
                <text fontSize="23">
                  {
                    (
                      {
                        farm: "🌱",
                        forest: "🦊",
                        robot: "👣",
                        market: "🪙",
                      } as Record<string, string>
                    )[s.id]
                  }
                </text>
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
        <text x="205" y="26">
          ⭐
        </text>
        <text x="125" y="147">
          🪨
        </text>
        <text
          x={45 + path.at(-1)![0] * 40}
          y={147 + (path.at(-1)![1] - 3) * 40}
        >
          🤖
        </text>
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
