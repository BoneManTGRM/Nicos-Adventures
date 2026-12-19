import type { Town } from "./city";
import regions from "../../assets/atlas/nl-xp-regions.webp";
import village from "../../assets/atlas/nl-xp-village.webp";
type Island = {
  turn: number;
  homes: number;
  energy: number;
  water: number;
  trees: number;
  animals: number;
};
const list = (count: number) => Array.from({ length: count }, (_, i) => i);
function Mini({
  index,
  x,
  y,
  width,
}: {
  index: number;
  x: number;
  y: number;
  width: number;
}) {
  return (
    <svg
      x={x - width / 2}
      y={y - (width * 8) / 9}
      width={width}
      height={(width * 8) / 9}
      viewBox={`${(index % 4) * 300} ${(Math.floor(index / 4) * 800) / 3} 300 266.6667`}
      overflow="hidden"
    >
      <image href={village} width="1200" height="800" />
    </svg>
  );
}
function Rain({ event }: { event: number }) {
  return event === 3 || event === 2 ? (
    <g pointerEvents="none">
      <path
        d="M0 0h600v300H0Z"
        fill="#172c59"
        opacity={event === 3 ? 0.29 : 0.13}
      />
      <g className="atlas-rain">
        {list(88).map((i) => (
          <path
            key={i}
            d={`M${(i * 53) % 640} ${((i * 79) % 388) - 66}l-5 14`}
            stroke="#def6ff"
            opacity=".6"
            strokeWidth="1.3"
          />
        ))}
      </g>
    </g>
  ) : event === 1 ? (
    <rect width="600" height="300" fill="#ffab48" opacity=".18" />
  ) : null;
}
export function Landscape({
  town: w,
  event,
  region,
}: {
  town: Town;
  event: number;
  region: number;
}) {
  const c = w.counts;
  return (
    <svg viewBox="0 0 600 300" className="city-view" aria-hidden="true">
      <image
        href={regions}
        width="1200"
        height="600"
        x={region === 1 ? -600 : 0}
        y={region === 2 ? -300 : 0}
      />
      <path
        d="M48 180 Q256 132 425 191 M170 141L103 245 M305 148L287 256"
        fill="none"
        stroke="#a26039"
        strokeWidth="11"
        opacity=".5"
      />
      <path
        d="M48 180 Q256 132 425 191 M170 141L103 245 M305 148L287 256"
        fill="none"
        stroke="#f2cb86"
        strokeWidth="7"
        opacity=".84"
      />
      {list(w.trees).map((i) => (
        <Mini
          key={i}
          index={region === 2 ? 10 : i % 2 ? 8 : 9}
          x={i < 9 ? 40 + i * 41 : 42 + (i - 9) * 43}
          y={i < 9 ? 126 + 7 * Math.cos(i) : 272 + 4 * Math.cos(i)}
          width={i < 9 ? 54 : 67}
        />
      ))}
      {list(Math.min(c[3], 4)).map((i) => (
        <Mini key={i} index={7} x={80 + 54 * i} y={136} width={115} />
      ))}
      {c[4] > 0 && <Mini index={3} x={278} y={151} width={119} />}
      {list(Math.min(c[1], 2)).map((i) => (
        <Mini key={i} index={6} x={385 - 45 * i} y={154} width={84} />
      ))}
      {c[7] > 0 && (
        <path
          d="M391 116Q460 130 416 165T436 248"
          fill="none"
          stroke="#856d58"
          strokeWidth="9"
        />
      )}
      <Mini index={11} x={468} y={218} width={123} />
      {list(Math.min(w.homes, 12)).map((i) => (
        <Mini
          key={i}
          index={[0, 1, 2, 0, 2, 1][i % 6]}
          x={75 + (i % 6) * 57 + (i >= 6 ? 18 : 0)}
          y={173 + Math.floor(i / 6) * 38 + 7 * Math.cos(i)}
          width={78}
        />
      ))}
      {c[5] > 0 && <Mini index={4} x={383} y={222} width={91} />}
      {list(Math.min(c[0], 4)).map((i) => (
        <Mini
          key={i}
          index={5}
          x={115 + i * 75}
          y={259 + 4 * Math.sin(i)}
          width={102}
        />
      ))}
      <Rain event={event} />
      {event === 4 && (
        <g className="atlas-sparks">
          {list(40).map((i) => (
            <circle
              key={i}
              cx={((i * 83) % 550) + 25}
              cy={50 + ((i * 37) % 166)}
              r={1 + (i % 3)}
              fill={i % 2 ? "#ffd66c" : "#fff9b0"}
            />
          ))}
        </g>
      )}
    </svg>
  );
}
export function IslandView({ w, built }: { w: Island; built: number }) {
  return (
    <svg viewBox="0 0 600 300" className="city-view" aria-hidden="true">
      <image href={regions} x="-600" y="-300" width="1200" height="600" />
      {list(w.trees).map((i) => (
        <Mini
          index={i % 2 ? 9 : 10}
          key={i}
          x={135 + 33 * (i % 10)}
          y={128 + Math.floor(i / 10) * 70 + 10 * Math.sin(i)}
          width={60}
        />
      ))}
      {list(Math.ceil(w.energy / 3)).map((i) => (
        <Mini key={i} index={7} x={154 + i * 40} y={162} width={94} />
      ))}
      {list(w.homes).map((i) => (
        <Mini
          key={i}
          index={i % 3}
          x={260 + (i % 6) * 38}
          y={161 + Math.floor(i / 6) * 34 + 4 * Math.cos(i)}
          width={61}
        />
      ))}
      {w.water > 0 && (
        <Mini index={6} x={461} y={185} width={50 + w.water / 2} />
      )}
      {list(w.animals).map((i) => (
        <g
          key={i}
          transform={`translate(${163 + (i % 10) * 26} ${216 + Math.floor(i / 10) * 18 + 4 * Math.cos(i)})`}
        >
          <ellipse rx="9" ry="3" fill="#193633" opacity=".4" />
          <path
            d="M-8 -6 Q-8 -14 1 -10 Q0 -23 4 -20 L6 -13 Q12 -22 11 -17 L8 -11 Q16 -2 2 -3 Q0 3 -7 -2Z"
            fill="#fff3cd"
            stroke="#85634c"
            strokeWidth="1.2"
          />
          <circle cx="7" cy="-8" r="1.6" />
          <circle cx="-7" cy="-7" r="3.5" fill="white" />
        </g>
      ))}
      <Rain
        event={
          w.turn && w.turn % 4 === 0 ? 3 : w.turn && w.turn % 3 === 0 ? 1 : 0
        }
      />
      <g className="atlas-sparks">
        {list(built).map((i) => (
          <path
            key={i}
            d={`M${22 + i * 26} 12l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z`}
            fill="#ffdf77"
            stroke="#93551d"
          />
        ))}
      </g>
    </svg>
  );
}
