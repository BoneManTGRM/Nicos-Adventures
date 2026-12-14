import { useEffect, useMemo, useRef, useState } from "react";
import "./planet.css";

const palettes = [
  { en: "Lagoon", es: "Laguna", colors: [0x254ac4, 0x138cec, 0x27dedb, 0xffeb96, 0xb1ef4b, 0x47cc68, 0x109f76, 0xfffbe2] },
  { en: "Candy", es: "Dulce", colors: [0x5734ae, 0x9954ed, 0xdf97ff, 0xffe8be, 0xff93cb, 0xf75c93, 0xca3e7b, 0xfffaff] },
  { en: "Sunset", es: "Atardecer", colors: [0x9f2249, 0xea4d35, 0xffad31, 0xffef8a, 0xe88947, 0x994450, 0x68395a, 0xffd09d] },
  { en: "Ice", es: "Hielo", colors: [0x284a87, 0x2c9bca, 0x5ae6e8, 0xf1fdff, 0xd0fcff, 0x97ccff, 0x8989ed, 0xffffff] },
];

type World = {
  map: number;
  spin: number;
  sea: number;
  clouds: number;
  colors: number;
  rings: boolean;
  moons: number;
};

const moons = [
  { x: 940, y: 605, r: 59, color: "#ffbb60" },
  { x: 178, y: 130, r: 43, color: "#f28dcb" },
  { x: 945, y: 80, r: 32, color: "#92f2cf" },
];

const tau = Math.PI * 2;
const width = 1024;
const height = width / 2;
const radius = 280;
const unit = (n: number) => Math.max(0, Math.min(1, n));

function generator(seed: number) {
  let n = seed;
  return () => ((n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296);
}

// Make a wrapping map of heights. Increasing sea level uncovers the same
// coastline in reverse when the child lowers the slider again.
function terrain(seed: number) {
  const random = generator(seed);
  const field = new Float32Array(width * height);
  for (let size = 256; size >= 4; size /= 2) {
    const count = width / size;
    const grid = Float32Array.from({ length: count * (height / size + 1) }, () => random() - 0.5);
    const strength = Math.pow(size / 256, 0.68);
    const smooth = (t: number) => t * t * (3 - 2 * t);
    for (let y = 0; y < height; y++) {
      const row = Math.floor(y / size) * count;
      const v = smooth(y % size / size);
      for (let col = 0; col < count; col++) {
        const i = row + col, j = row + (col + 1) % count;
        const a = grid[i] + (grid[i + count] - grid[i]) * v;
        const b = grid[j] + (grid[j + count] - grid[j]) * v;
        for (let x = 0; x < size; x++) {
          field[y * width + col * size + x] += strength * (a + (b - a) * smooth(x / size));
        }
      }
    }
  }
  // Convert heights to percentiles weighted by the area of each latitude.
  const bins = new Float64Array(4096);
  const bin = (n: number) => Math.floor(unit(n / 3 + 0.5) * (bins.length - 1));
  for (let y = 0; y < height; y++) {
    const area = Math.sin(Math.PI * (y + 0.5) / height);
    for (let x = 0; x < width; x++) bins[bin(field[y * width + x])] += area;
  }
  for (let i = 1; i < bins.length; i++) bins[i] += bins[i - 1];
  return field.map(value => 100 * bins[bin(value)] / bins[bins.length - 1]);
}

function paint(canvas: HTMLCanvasElement, world: World, land: Float32Array, sky: Float32Array) {
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return;
  const c = ctx;
  const random = generator(148);
  const disk = (x: number, y: number, r: number, fill: string | CanvasGradient) => {
    c.fillStyle = fill;
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    c.fill();
  };
  const space = c.createLinearGradient(0, 0, 1120, 800);
  space.addColorStop(0, "#21194d");
  space.addColorStop(0.6, "#101b4a");
  space.addColorStop(1, "#331559");
  c.fillStyle = space;
  c.fillRect(0, 0, 1120, 800);
  for (let i = 0; i < 300; i++) {
    const x = random() * 1120, y = random() * 800;
    disk(x, y, random() * 2.5 + 0.5, ["#fff", "#71d6ff", "#b29bfe", "#fff4b0"][i % 4]);
    if (i % 23 === 0) {
      c.fill(new Path2D(`M${x} ${y - 14} l3 11 9 3 -9 3 -3 11 -3 -11 -9 -3 9 -3Z`));
    }
  }
  for (const { x, y, r, color } of moons.slice(0, world.moons)) {
    c.save();
    c.translate(x, y);
    c.scale(r, r);
    const glow = c.createRadialGradient(-0.5, -0.5, 0, -0.45, -0.5, 1.72);
    glow.addColorStop(0, "#fffee1");
    glow.addColorStop(0.52, color);
    glow.addColorStop(0.9, "#463976");
    glow.addColorStop(1, "#977ae5");
    disk(0, 0, 1, glow);
    for (const [a, b, s] of [[-0.5, 0.1, 0.2], [0.25, -0.56, 0.16], [0.1, 0.48, 0.1], [-0.04, -0.28, 0.07]]) {
      disk(a, b + 0.04, s, "#ffedd740");
      disk(a, b, s, "#55295755");
    }
    c.restore();
  }
  c.save();
  c.translate(560, 400);
  const halo = c.createRadialGradient(0, 0, radius, 0, 0, radius + 155);
  halo.addColorStop(0, "#9cfeff");
  halo.addColorStop(0.07, "#45c9ff90");
  halo.addColorStop(1, "#3287ff00");
  disk(0, 0, radius + 155, halo);
  function rings(front: boolean) {
    if (!world.rings) return;
    c.save();
    c.rotate(-0.32);
    for (const [r, w, color] of [[400, 10, "#ff8d6e"], [427, 31, "#ffba53"], [439, 13, "#fff698"], [466, 8, "#ffd993"]] as const) {
      c.beginPath();
      c.ellipse(0, 0, r, r / 4, 0, 0, Math.PI, !front);
      c.strokeStyle = color;
      c.lineWidth = w;
      c.stroke();
    }
    c.restore();
  }
  rings(false);

  // Orthographic projection. Rotate the map under a fixed light source.
  const image = c.getImageData(560 - radius, 400 - radius, radius * 2, radius * 2);
  const colors = palettes[world.colors].colors;
  const offset = Math.round(world.spin * width);
  for (let y = -radius; y < radius; y++) {
    const b = y / radius;
    const row = Math.floor((Math.asin(b) / Math.PI + 0.5) * height) * width;
    for (let x = -radius; x < radius; x++) {
      const a = x / radius;
      const z2 = 1 - a * a - b * b;
      if (z2 < 0) continue;
      const z = Math.sqrt(z2);
      const lon = Math.round(width * Math.atan2(a, z) / tau) - offset;
      const h = land[row + (lon & (width - 1))] - world.sea;
      const band = h <= -30 ? 0 : h <= -9 ? 1 : h <= 0 ? 2
        : h < 3 ? 3 : h < 14 ? 4 : h < 28 ? 5 : h < 42 || h + world.sea < 94 ? 6 : 7;
      const color = colors[band];
      const moisture = sky[row + (lon & (width - 1))];
      const cloud = moisture <= world.clouds ? 0.88 - moisture * 0.003 : 0;
      const sun = -0.52 * a - 0.55 * b + 0.66 * z;
      const light = 0.28 + unit((sun + 0.15) * 1.8) * 0.42 + unit(sun) * 0.45;
      const rim = Math.pow(1 - z, 3);
      const pixel = 4 * ((y + radius) * radius * 2 + x + radius);
      const shade = light * (1 - cloud);
      const haze = 250 * cloud * light;
      image.data[pixel] = (color >> 16) * shade + haze + 125 * rim;
      image.data[pixel + 1] = ((color >> 8) & 255) * shade + haze + 205 * rim;
      image.data[pixel + 2] = (color & 255) * shade + haze + 215 * rim + 55 * (1 - light);
      image.data[pixel + 3] = 255;
    }
  }
  c.putImageData(image, 560 - radius, 400 - radius);
  rings(true);
  c.restore();
}

export default function Planet({ es }: { es: boolean }) {
  const t = (en: string, mx: string) => es ? mx : en;
  const [world, setWorld] = useState<World>({ map: 713, spin: 0, sea: 60, clouds: 13, colors: 0, moons: 2, rings: true });
  const change = (patch: Partial<World>) => setWorld(previous => ({ ...previous, ...patch }));
  const canvas = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{ x: number; spin: number; moved: boolean } | null>(null);
  const land = useMemo(() => terrain(world.map), [world.map]);
  const sky = useMemo(() => terrain(world.map + 121), [world.map]);
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (canvas.current) paint(canvas.current, world, land, sky);
    });
    return () => cancelAnimationFrame(frame);
  }, [world, land, sky]);

  const fact = world.sea === 100
    ? t("All the land is underwater! Lower the sea to find it.", "¡Todo está bajo el agua! Baja el nivel del mar para encontrar tierra.")
    : world.sea === 0
      ? t("Dry planet! Add water and watch the lowest places fill up first.", "¡Planeta seco! Agrega agua y mira cómo se llenan primero las partes más bajas.")
      : world.sea >= 80
        ? t("Those islands are the tops of mountains. Can you make them bigger?", "Esas islas son las cimas de las montañas. ¿Puedes hacerlas más grandes?")
        : t("Raise the sea. Can you turn a mountain into an island?", "Sube el nivel del mar. ¿Puedes convertir una montaña en isla?");
  const turn = t("Turn the planet", "Gira el planeta");
  return (
    <div className="nl-planet">
      <div className="nl-planet-view">
        <button type="button" aria-label={turn} className="nl-planet-sky"
          onPointerDown={event => {
            if (!event.isPrimary) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            drag.current = { x: event.clientX, spin: world.spin, moved: false };
          }}
          onPointerMove={event => {
            if (!event.isPrimary || !drag.current) return;
            const dx = event.clientX - drag.current.x;
            if (Math.abs(dx) > 4) drag.current.moved = true;
            if (drag.current.moved) change({ spin: drag.current.spin + dx / event.currentTarget.clientWidth });
          }}
          onPointerCancel={() => { drag.current = null; }}
          onClick={event => {
            if (!drag.current?.moved || !event.detail) change({ spin: world.spin + 0.125 });
            drag.current = null;
          }}
          onKeyDown={event => {
            if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
              event.preventDefault();
              change({ spin: world.spin + (event.key === "ArrowLeft" ? -0.0625 : 0.0625) });
            }
          }}
        >
          <canvas ref={canvas} width={1120} height={800} />
          <span>↔ {t("Spin", "Gira")}</span>
        </button>
        <div className="nl-planet-tip" aria-live="polite">{fact}</div>
      </div>
      <div className="nl-planet-panel">
        {(["sea", "clouds"] as const).map(key =>
          <label key={key}>
            {key === "sea" ? t("Water", "Agua") : t("Clouds", "Nubes")}
            <b>{world[key]}%</b>
            <input type="range" aria-label={key === "sea" ? t("Water", "Agua") : t("Clouds", "Nubes")}
              aria-valuetext={`${world[key]}%`} min={0} max={100} value={world[key]} onChange={e => change({ [key]: Number(e.target.value) })} />
          </label>
        )}
        <div className="nl-planet-row">
          {t("Colors", "Colores")}
          <div>
            {palettes.map(({ en, es: mx, colors }, i) => (
              <button type="button" key={en} aria-label={t(en, mx)} title={t(en, mx)} aria-pressed={i === world.colors}
                onClick={() => change({ colors: i })} className="nl-planet-swatch">
                <span style={{ background: `linear-gradient(150deg, #${colors[4].toString(16)} 50%, #${colors[1].toString(16)} 51%)` }}>
                  {world.colors === i && "✓"}
                </span>
              </button>
            ))}
          </div>
        </div>
        <div className="nl-planet-row">
          {t("Moons", "Lunas")}
          <div>
            {[0, 1, 2, 3].map(n => <button type="button" key={n} aria-label={`${n} ${n === 1 ? t("moon", "luna") : t("moons", "lunas")}`}
              aria-pressed={world.moons === n} onClick={() => change({ moons: n })}>{n}</button>)}
          </div>
        </div>
        <div className="nl-planet-actions">
          <button type="button" aria-pressed={world.rings} onClick={() => change({ rings: !world.rings })}>
            {world.rings && "✓ "}{t("Rings", "Anillos")}
          </button>
          <button type="button" onClick={() => change({ map: world.map + 1, spin: 0 })}>
            {t("New map", "Otro mapa")}
          </button>
          <button type="button" onClick={() => {
            if (!canvas.current) return;
            paint(canvas.current, world, land, sky);
            const link = document.createElement("a");
            link.download = t("My-planet.png", "Mi-planeta.png");
            link.href = canvas.current.toDataURL("image/png");
            link.click();
          }}>{t("Save picture", "Guardar imagen")}</button>
        </div>
      </div>
    </div>
  );
}
