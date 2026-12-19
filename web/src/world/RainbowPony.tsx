import { useId } from "react";
import { paints } from "./rainbows";
export const charms = ["♥", "★", "✿", "☾", "◆", "❄", "♛", "♫", "✦", "☀"];
export function Pony({
  breed,
  item,
  run = false,
  wings = false,
}: {
  breed: number;
  item: number;
  run?: boolean;
  wings?: boolean;
}) {
  const id = useId();
  const hue = [
    303, 343, 10, 24, 350, 49, 37, 41, 83, 145, 163, 175, 297, 209, 232, 240,
    222, 188, 198, 249, 262, 277, 291, 325, 357, 261, 44, 241, 179, 321,
  ][breed];
  const coat = [14, 16, 25].includes(breed) ? 35 : 94;
  const fill = (n: string) => "url(#" + id + n + ")";
  return (
    <svg
      aria-hidden="true"
      className={"rr-pony " + (run ? "rr-running" : "")}
      viewBox="0 0 270 200"
    >
      <defs>
        <radialGradient id={id + "coat"} cx=".45" cy=".28" r=".8">
          <stop stopColor={"hsl(" + hue + " 80% " + coat + "%)"} />
          <stop
            offset=".64"
            stopColor={"hsl(" + hue + " 63% " + (coat - 9) + "%)"}
          />
          <stop
            offset="1"
            stopColor={"hsl(" + hue + " 49% " + (coat - 32) + "%)"}
          />
        </radialGradient>
        <linearGradient id={id + "hair"} x2=".18" y2="1">
          {[0, 38, 75, 161, 220].map((k, i) => (
            <stop
              key={i}
              offset={i / 4}
              stopColor={"hsl(" + (hue + k) + " 91% 72%)"}
            />
          ))}
        </linearGradient>
      </defs>
      <g
        stroke="#643369"
        strokeWidth="2"
        strokeLinejoin="round"
        fill={fill("coat")}
      >
        <path
          className="rr-tail"
          d="M96 110C51 62 37 144 5 109Q9 157 63 134L43 150Q79 151 96 110"
          fill={fill("hair")}
        />
        {[0, 1, 2, 3].map((i) => (
          <g key={i} transform={"translate(" + (i % 2 ? 161 : 96) + " 123)"}>
            <g className={"rr-leg rr-leg" + i}>
              <path
                d="M-12 -4Q-17 15 -6 30L-8 53Q1 58 9 53L6 25Q16 12 12 -4"
                fill={i < 2 ? "#ba95d6" : fill("coat")}
              />
              <path d="M-9 46H9L14 56Q2 60 -11 56Z" fill="#ffba77" />
            </g>
          </g>
        ))}
        <path d="M80 132Q66 95 106 94L143 97Q165 94 172 58L205 68Q202 100 184 120Q177 150 132 139Q94 147 80 132Z" />
        <path
          className="rr-mane"
          d="M179 46Q131 30 137 70T108 95Q126 111 155 92L140 109Q181 106 185 58"
          fill={fill("hair")}
        />
        {wings && (
          <path
            className="rr-wing"
            fill="#ffe8a4"
            d="M144 109Q145 75 72 39Q75 60 98 74L70 63Q75 82 103 92L81 90Q114 123 144 109"
          />
        )}
        <path d="M174 63Q168 17 214 29Q241 35 237 63Q266 78 247 93Q232 104 194 86Q171 83 174 63" />
        <path
          className="rr-ear"
          d="M188 46Q161 39 166 10Q190 15 195 38"
          fill="#ffb5cf"
        />
        <path d="M207 34L231 2L224 40Z" fill="#ffd679" />
        <path d="M215 23L225 29M219 16L228 20" stroke="#c48735" />
        <path
          d="M176 61Q163 24 202 21Q235 20 237 47Q221 48 206 35Q193 58 176 61"
          fill={fill("hair")}
        />
        <g className="rr-eye">
          <ellipse cx="208" cy="60" rx="13" ry="16" fill="#361650" />
          <circle cx="210" cy="64" r="9" fill="#8045af" />
          <circle cx="213" cy="54" r="5" fill="white" stroke="none" />
          <circle cx="204" cy="65" r="2" fill="white" />
        </g>
        <ellipse cx="242" cy="74" rx="3" ry="2" fill="#5d3054" />
        <path d="M227 83Q236 91 248 83" fill="none" />
        <ellipse cx="190" cy="76" rx="8" ry="4" stroke="none" fill="#ff92ac" />
        <path d="M166 88Q172 99 192 102" stroke="#ffbf48" strokeWidth="7" />
        <circle
          cx="180"
          cy="102"
          r="12"
          fill={paints[Math.floor(item / 10)]}
          stroke="#ffefac"
        />
        <text
          x="180"
          y="108"
          textAnchor="middle"
          fontSize="16"
          fill="#461a5d"
          stroke="none"
        >
          {charms[item % 10]}
        </text>
      </g>
    </svg>
  );
}
