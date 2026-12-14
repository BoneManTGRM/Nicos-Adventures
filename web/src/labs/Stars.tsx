import { useEffect, useRef, useState } from "react";
import "./stars.css";

const W = 1200, H = 950;
const limit = 120;
const colors = [
  ["#ffdd64", "Gold", "Dorado"],
  ["#6cfaff", "Aqua", "Turquesa"],
  ["#ff91cc", "Pink", "Rosa"],
  ["#d5a1ff", "Violet", "Violeta"],
  ["#ffffff", "White", "Blanco"],
];
type Point = { x: number; y: number };
type Star = Point & { color: string };
const shapes = [
  { en: "Big Dipper", es: "El Carro", points: [[194,208],[322,195],[454,249],[565,356],[620,529],[867,543],[924,327],[565,356]] },
  { en: "Heart", es: "Corazón", points: [[588,233],[440,131],[309,169],[242,318],[327,460],[588,643],[836,459],[916,312],[856,174],[721,132],[588,233]] },
  { en: "Rocket", es: "Cohete", points: [[451,428],[446,292],[570,211],[654,227],[750,144],[931,98],[880,276],[800,378],[808,471],[727,587],[587,572],[451,428],[391,461],[298,596],[421,573],[523,509]] },
];

function landscape(c: CanvasRenderingContext2D) {
  let seed = 714;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  function circle(x: number, y: number, r: number, fill: string | CanvasGradient) {
    c.fillStyle = fill;
    c.beginPath();
    c.arc(x, y, r, 0, 2 * Math.PI);
    c.fill();
  }
  function mist(x: number, y: number, r: number, fill: string) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, fill);
    g.addColorStop(1, fill.slice(0, 7) + "00");
    circle(x, y, r, g);
  }
  const sky = c.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, "#080f35");
  sky.addColorStop(.48, "#202469");
  sky.addColorStop(.73, "#6e419a");
  sky.addColorStop(.84, "#ff867b");
  sky.addColorStop(1, "#ffe199");
  c.fillStyle = sky;
  c.fillRect(0, 0, W, H);
  for (let i = 0; i < 65; i++) {
    const x = random() * W;
    mist(x, 580 - x * .38 + random() * 150, 70 + random() * 235, i % 2 ? "#1a86e31c" : "#d067f31a");
  }
  for (let i = 0; i < 1000; i++) {
    const x = random() * W, y = random() * 806;
    circle(x, y, random() * 1.8 + .25, ["#ffffffb8", "#b5f6ff9e", "#eec3ff90"][i % 3]);
    if (i % 34 === 0) {
      mist(x, y, 16, "#a0e7ff88");
      circle(x, y, 3, "#fff");
    }
  }
  mist(1058, 142, 125, "#ffc88059");
  c.fillStyle = "#ffefba";
  c.fill(new Path2D("M1050 84 A57 57 0 1 0 1115 163 Q1035 181 1050 84"));
  // Twin ridges, snow-capped volcano and a forest at dusk.
  mist(719, 815, 288, "#ffc47b9a");
  function path(d: string, color: string) {
    c.fillStyle = color;
    c.fill(new Path2D(d));
  }
  path("M0 731 L93 784 196 751 251 764 335 724 442 803 620 825 880 773 980 735 1040 748 1200 688 V950 H0Z", "#75498d");
  path("M0 781 L212 835 415 790 555 758 647 720 723 655 755 661 791 657 847 702 982 764 1200 803 V950 H0Z", "#352862");
  path("M723 655 L755 661 791 657 847 702 982 764 817 722 757 687 707 729Z", "#5b4389");
  path("M647 720 L723 655 755 661 791 657 847 702 792 685 809 703 765 682 724 694 735 678Z", "#e5ccff");
  path("M0 770 Q130 780 310 867 Q670 831 834 841 Q1080 757 1200 761 V950 H0Z", "#16204b");
  for (let x = 0; x <= W; x += 5) {
    const edge = Math.pow(Math.abs(x - 600) / 600, 2);
    const y = 906 - edge * 53 + Math.sin(x / 80) * 16;
    const size = (random() * .7 + .4) * (.48 + edge * 1.7);
    c.save();
    c.translate(x, y);
    c.scale(size, size);
    path("M0 -111 L-16 -64 -8 -67 -24 -31 -13 -35 -28 0 H28 L13 -35 24 -31 8 -67 16 -64Z", "#09142e");
    c.restore();
    c.fillStyle = "#09142e";
    c.fillRect(x - 5, y - 4, 10, H - y + 4);
  }
}

function draw(c: CanvasRenderingContext2D, stars: Star[], join: boolean) {
  if (join) {
    c.lineCap = "round";
    c.lineWidth = 5;
    for (let i = 1; i < stars.length; i++) {
      const from = stars[i - 1], to = stars[i];
      const line = c.createLinearGradient(from.x, from.y, to.x, to.y);
      line.addColorStop(0, from.color);
      line.addColorStop(1, to.color);
      c.strokeStyle = line;
      c.beginPath();
      c.moveTo(from.x, from.y);
      c.lineTo(to.x, to.y);
      c.stroke();
    }
  }
  for (const { x, y, color } of stars) {
    const halo = c.createRadialGradient(x, y, 0, x, y, 65);
    halo.addColorStop(0, color);
    halo.addColorStop(.22, color + "99");
    halo.addColorStop(1, color + "00");
    c.fillStyle = halo;
    c.fillRect(x - 65, y - 65, 130, 130);
    c.save();
    c.translate(x, y);
    c.fillStyle = color;
    c.fill(new Path2D("M0 -31 Q3 -4 27 0 Q3 4 0 31 Q-3 4 -27 0 Q-3 -4 0 -31"));
    c.fillStyle = "white";
    c.beginPath();
    c.arc(0, 0, 8, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }
}

export default function Stars({ es }: { es: boolean }) {
  const t = (en: string, mx: string) => es ? mx : en;
  const background = useRef<HTMLCanvasElement>(null);
  const artwork = useRef<HTMLCanvasElement>(null);
  const [history, setHistory] = useState<Star[][]>([[]]);
  const [join, setJoin] = useState(true);
  const [color, setColor] = useState(colors[0][0]);
  const [cursor, setCursor] = useState<Point | null>(null);
  const last = useRef<Point | null>(null);
  const stars = history[history.length - 1];
  const replace = (points: Star[]) => setHistory(prev => [...prev.slice(-limit), points]);
  function add(point: Point) {
    setHistory(prev => {
      const current = prev[prev.length - 1];
      if (current.length >= limit) return prev;
      const snap = current.find(star => Math.hypot(point.x - star.x, point.y - star.y) < 30);
      if (snap && snap === current[current.length - 1]) return prev;
      return [...prev.slice(-limit), [...current, { ...(snap || point), color }]];
    });
  }
  const bound = (x: number, y: number) => ({
    x: Math.max(28, Math.min(W - 28, x)),
    y: Math.max(28, Math.min(H - 28, y)),
  });
  function point(e: React.PointerEvent<HTMLButtonElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    return bound((e.clientX - rect.left) / rect.width * W, (e.clientY - rect.top) / rect.height * H);
  }
  useEffect(() => {
    const c = background.current?.getContext("2d");
    if (c) landscape(c);
  }, []);
  useEffect(() => {
    const c = artwork.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, W, H);
    draw(c, stars, join);
  }, [stars, join]);
  function save() {
    const output = document.createElement("canvas");
    output.width = W;
    output.height = H;
    const c = output.getContext("2d");
    if (!background.current || !c) return;
    c.drawImage(background.current, 0, 0);
    draw(c, stars, join);
    const link = document.createElement("a");
    link.download = t("My-constellation.png", "Mi-constelacion.png");
    link.href = output.toDataURL("image/png");
    link.click();
  }

  const hint = t("Tap or drag to add stars. Use the arrow keys and Enter on a keyboard.",
    "Toca o desliza para agregar estrellas. Con teclado usa las flechas y Enter.");
  return (
    <div className="nl-stars">
      <div className="nl-stars-view">
        <button type="button" className="nl-stars-sky" aria-label={hint}
          onPointerDown={e => {
            if (!e.isPrimary || e.button !== 0) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            setCursor(null);
            last.current = point(e);
            add(last.current);
          }}
          onPointerMove={e => {
            if (!e.isPrimary || !last.current || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
            const next = point(e);
            if (Math.hypot(next.x - last.current.x, next.y - last.current.y) >= 78) {
              add(next);
              last.current = next;
            }
          }}
          onLostPointerCapture={() => { last.current = null; }}
          onFocus={e => { if (e.currentTarget.matches(":focus-visible")) setCursor({ x: W/2, y: 406 }); }}
          onBlur={() => setCursor(null)}
          onKeyDown={e => {
            const move: Record<string, number[]> = { ArrowUp: [0, -50], ArrowDown: [0, 50], ArrowLeft: [-50, 0], ArrowRight: [50, 0] };
            if (!move[e.key]) return;
            e.preventDefault();
            const [dx, dy] = move[e.key];
            setCursor(prev => bound((prev?.x ?? W/2) + dx, (prev?.y ?? 406) + dy));
          }}
          onClick={e => {
            if (e.detail === 0) add(cursor ?? { x: W/2, y: 406 });
          }}
        >
          <canvas ref={background} width={W} height={H} />
          <span className="nl-stars-spark" aria-hidden="true" />
          <canvas ref={artwork} width={W} height={H} />
          {cursor && <span className="nl-stars-pen" style={{ left: cursor.x / W * 100 + "%", top: cursor.y / H * 100 + "%" }} />}
        </button>
        <div className="nl-stars-hint" role="status">
          {stars.length === limit ? t("Sky full! Undo a star or save your picture.", "¡Cielo lleno! Quita una estrella o guarda tu imagen.")
            : cursor ? t("Move with the arrows. Press Enter to add a star.", "Usa las flechas. Presiona Enter para poner una estrella.")
            : t("Tap to place a star, or drag to draw a trail.", "Toca para poner una estrella o desliza para dibujar un camino.")}
        </div>
      </div>
      <div className="nl-stars-tools">
        <div>{t("Star color", "Color de estrella")}</div>
        <div className="nl-stars-colors">
          {colors.map(([hex, en, mx]) => <button key={hex} type="button" aria-label={t(en, mx)} aria-pressed={color === hex}
            style={{ background: hex }} onClick={() => setColor(hex)}>{color === hex && "✓"}</button>)}
        </div>
        <button type="button" aria-pressed={join} onClick={() => setJoin(!join)}>{join && "✓ "}{t("Connect stars", "Unir estrellas")}</button>
        <div>{t("Try a shape", "Prueba una figura")}</div>
        <div className="nl-stars-shapes">
          {shapes.map(shape => <button type="button" key={shape.en}
            onClick={() => replace(shape.points.map(([x,y]) => ({x, y, color})))}>
            <svg aria-hidden="true" viewBox="100 0 900 720"><polyline points={shape.points.join(" ")} fill="none" stroke="currentColor" strokeWidth="42" strokeLinejoin="round"/></svg>
            {t(shape.en, shape.es)}
          </button>)}
        </div>
        <div className="nl-stars-edit">
          <button type="button" disabled={history.length === 1} onClick={() => setHistory(prev => prev.slice(0, -1))}>{t("Undo", "Deshacer")}</button>
          <button type="button" disabled={!stars.length} onClick={() => replace([])}>{t("Clear", "Borrar")}</button>
        </div>
        <button type="button" onClick={save}>{t("Save picture", "Guardar imagen")}</button>
      </div>
    </div>
  );
}
