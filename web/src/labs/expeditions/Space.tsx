import { Panorama } from "./Art";
import { useState, useEffect } from "react";
import { local } from "../../school/course";
import type { LabId } from "../workshops";
type Body = {
  x: number;
  y: number;
  dx: number;
  dy: number;
  mass: number;
  r: number;
  fill: string;
};
const colors = [
  "#60e5ff",
  "#f7ae6f",
  "#82f7a5",
  "#ff92dd",
  "#aea2ff",
  "#afdf4f",
];
export function launch(
  radius: number,
  speed: number,
  mass: number,
  angle: number,
): Body {
  const v = (speed / 100) * Math.sqrt((4000 * mass) / radius);
  return {
    x: radius * Math.cos(angle),
    y: radius * Math.sin(angle),
    dx: -v * Math.sin(angle),
    dy: v * Math.cos(angle),
    mass: 1,
    r: 4,
    fill: colors[Math.round((angle * 3) / Math.PI) % 6],
  };
}
// Test particles in a fixed central field. Semi-implicit Euler, small fixed steps.
export function step(bodies: Body[], star: number) {
  const out: Body[] = [];
  for (const p of bodies) {
    const d = Math.hypot(p.x, p.y);
    if (d < 10 + p.r || d > 235) continue;
    const f = ((-4000 * star) / d ** 3) * 0.025;
    const dx = p.dx + p.x * f,
      dy = p.dy + p.y * f;
    const x = p.x + dx * 0.025,
      y = p.y + dy * 0.025;
    const q = out.find((b) => Math.hypot(b.x - x, b.y - y) < b.r + p.r);
    if (!q) out.push({ ...p, x, y, dx, dy });
    else {
      const m = q.mass + p.mass;
      q.dx = (q.dx * q.mass + dx * p.mass) / m;
      q.dy = (q.dy * q.mass + dy * p.mass) / m;
      q.x = (q.x * q.mass + x * p.mass) / m;
      q.y = (q.y * q.mass + y * p.mass) / m;
      q.mass = m;
      q.r = 4 * Math.cbrt(m);
    }
  }
  return out;
}
export function Space({
  es,
  visit,
}: {
  es: boolean;
  visit: (lab: LabId, n: number) => void;
}) {
  const t = (s: string) => local(s, es);
  const [star, S] = useState(2),
    [radius, R] = useState(65),
    [speed, V] = useState(100),
    [angle, A] = useState(0);
  const [run, play] = useState(false),
    [bodies, set] = useState([
      launch(42, 100, 2, 0),
      launch(83, 100, 2, Math.PI),
    ]);
  useEffect(() => {
    if (!run) return;
    const timer = setInterval(
      () => set((prev) => step(step(prev, star), star)),
      32,
    );
    return () => clearInterval(timer);
  }, [run, star]);
  const candidate = launch(radius, speed, star, (angle * Math.PI) / 3);
  return (
    <section>
      <Panorama kind="cosmos" /><h2>{t("Build a solar system~Crea un sistema solar")}</h2>
      <p>
        {t(
          "Launch a world at 100% of circular speed. Try 60% or 150%. Predict a crash, an orbit or an escape. Change the star after launch.~Lanza un mundo al 100% de la velocidad circular. Prueba 60% o 150%. Predice un choque, una órbita o un escape. Cambia la estrella después del lanzamiento.",
        )}
      </p>
      <div className="xp-split">
        <div>
          <svg
            viewBox="-150 -150 300 300"
            className="xp-scene atlas-space"
            aria-hidden="true"
            style={{ maxHeight: 420 }}
          >
            <defs>
              <radialGradient id="corona">
                <stop stopColor="#fff4b0" />
                <stop offset=".36" stopColor="#ffc648" stopOpacity=".94" />
                <stop offset=".65" stopColor="#ff8520" stopOpacity=".34" />
                <stop offset="1" stopColor="#ff5e05" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="starcore" cx=".4" cy=".35" r=".7">
                <stop stopColor="#ffffee" />
                <stop offset=".68" stopColor="#ffe682" />
                <stop offset="1" stopColor="#ff780f" />
              </radialGradient>
              <radialGradient id="night" cx=".28" cy=".23" r=".8">
                <stop stopColor="white" stopOpacity=".55" />
                <stop offset=".42" stopColor="white" stopOpacity="0" />
                <stop offset="1" stopColor="#000b2a" stopOpacity=".85" />
              </radialGradient>
            </defs>
            {Array.from({ length: 90 }, (_, i) => (
              <circle
                key={i}
                cx={((i * 109) % 299) - 149}
                cy={((i * i * 47) % 283) - 140}
                r={i % 3 ? 0.55 : 1}
                fill="white"
                opacity=".65"
              />
            ))}
            {[40, 80, 120].map((r) => (
              <circle
                key={r}
                r={r}
                stroke="#6c94bc"
                fill="none"
                strokeWidth=".5"
              />
            ))}
            <circle r={21 + star * 2} fill="url(#corona)" />
            <circle r="10" fill="url(#starcore)" />
            <circle
              r={radius}
              stroke="#fff"
              strokeDasharray="3 5"
              opacity=".55"
              fill="none"
            />
            <circle
              cx={candidate.x}
              cy={candidate.y}
              r="7"
              fill="none"
              stroke="white"
            />
            {bodies.map((p, i) => (
              <g key={i}>
                <circle cx={p.x} cy={p.y} r={p.r} fill={p.fill} />
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={p.r}
                  fill="url(#night)"
                  stroke={p.fill}
                  strokeWidth=".35"
                />
                <path
                  d={`M${p.x} ${p.y}l${-p.dx * 1.7} ${-p.dy * 1.7}`}
                  stroke={p.fill}
                  opacity=".45"
                />
              </g>
            ))}
          </svg>
          <p>
            {t("Worlds~Mundos")} · {bodies.length} / 12 ·{" "}
            {t("Merged~Fusionados")} · {bodies.filter((p) => p.mass > 1).length}
          </p>
          <button className="xp-primary" onClick={() => play(!run)}>
            {run ? t("Pause~Pausa") : t("▶ Play~▶ Iniciar")}
          </button>
          <button
            onClick={() => set((prev) => step(prev, star))}
            disabled={run}
          >
            {t("Step~Paso")}
          </button>
          <button
            onClick={() => {
              play(false);
              set([]);
            }}
          >
            {t("Clear sky~Vaciar cielo")}
          </button>
        </div>
        <div>
          <label>
            {t("Star mass~Masa estelar")} · {star}
            <input
              type="range"
              min="1"
              max="6"
              value={star}
              onChange={(e) => S(+e.target.value)}
            />
          </label>
          <label>
            {t("Launch distance~Distancia de lanzamiento")} · {radius}
            <input
              type="range"
              min="22"
              max="125"
              value={radius}
              onChange={(e) => R(+e.target.value)}
            />
          </label>
          <label>
            {t("Speed~Velocidad")} · {speed}%
            <input
              type="range"
              min="0"
              max="180"
              step="5"
              value={speed}
              onChange={(e) => V(+e.target.value)}
            />
          </label>
          <label>
            {t("Position~Posición")} · {angle * 60}°
            <input
              type="range"
              min="0"
              max="5"
              value={angle}
              onChange={(e) => A(+e.target.value)}
            />
          </label>
          <button
            disabled={bodies.length >= 12}
            onClick={() => {
              set((prev) => step([...prev, candidate], star));
              play(true);
            }}
          >
            {t("Launch world~Lanzar mundo")}
          </button>
        </div>
      </div>
      <p>
        {t(
          "The white ring marks the launch radius. Only the fixed star attracts planets. Touching worlds merge. Worlds that hit the star or go beyond 235 model units leave the simulation. Sizes are exaggerated.~El anillo blanco marca el radio inicial. Solo la estrella fija atrae planetas. Al tocarse se fusionan. Al chocar con la estrella o superar 235 unidades salen del modelo. Los tamaños están exagerados.",
        )}
      </p>
      {(["blackhole", "planet", "gravity", "stars", "moon"] as const).map(
        (id, i) => (
          <button key={id} onClick={() => visit(id, 1)}>
            {t(
              [
                "Black hole~Agujero negro",
                "Build a planet~Crea un planeta",
                "Gravity~Gravedad",
                "Stars~Estrellas",
                "Moon~Luna",
              ][i],
            )}{" "}
            →
          </button>
        ),
      )}
    </section>
  );
}
