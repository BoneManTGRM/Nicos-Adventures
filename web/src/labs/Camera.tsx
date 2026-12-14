import { useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import "./camera.css";

type Paint = CanvasRenderingContext2D;
type Ink = string | CanvasGradient;
type Power = "portal" | "bolt" | "fire" | "stars";
type Effect = { power: Power; x: number; y: number; size: number; angle: number };

const powers = [
  ["portal", "Portal", "Portal", "M12 2a8 10 20 1 1-.1 0M12 6a4 6 20 1 0 .1 0"],
  ["bolt", "Bolt", "Rayo", "M14 2 4 14h7l-1 8 10-13h-7z"],
  ["fire", "Fire", "Fuego", "M10 2c7 4 4 10 7 8l1-3c10 18-17 20-14 6l3-5 1 4Q12 9 10 2Zm2 13q-5 6 0 7 5-1 0-7Z"],
  ["stars", "Stars", "Estrellas", "M10 5q1 8 8 9-7 1-8 8-1-7-8-8 7-1 8-9ZM19 2v6m-3-3h6"],
] as const;
const start: Effect = { power: "portal", x: .73, y: .46, size: 100, angle: 0 };

function fill(c: Paint, d: string, color: Ink) {
  c.fillStyle = color;
  c.fill(new Path2D(d));
}

function oval(c: Paint, x: number, y: number, w: number, h: number, color: Ink) {
  c.beginPath();
  c.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
  c.fillStyle = color;
  c.fill();
}

function fade(c: Paint, y: number, bottom: number, ...colors: string[]) {
  const gradient = c.createLinearGradient(0, y, 0, bottom);
  colors.forEach((color, index) => gradient.addColorStop(index / (colors.length - 1), color));
  return gradient;
}

function shine(c: Paint, x: number, y: number, size: number, color: string) {
  const light = c.createRadialGradient(x, y, 0, x, y, size);
  light.addColorStop(0, color);
  light.addColorStop(1, color.slice(0, 7) + "00");
  oval(c, x, y, size, size, light);
}

function star(c: Paint, x: number, y: number, size: number, color = "#fffce3") {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  fill(c, "M0 -1 Q.1 -.1 .8 0 Q.1 .1 0 1 Q-.1 .1 -.8 0 Q-.1 -.1 0 -1", color);
  c.restore();
}

// Draw the sample once so moving a power never regenerates the scenery.
function illustration() {
  const scene = document.createElement("canvas");
  scene.width = 1440;
  scene.height = 1080;
  const c = scene.getContext("2d")!;
  c.scale(1.8, 1.8);
  c.fillStyle = fade(c, 0, 505, "#091945", "#35318a", "#b657ac", "#ff9e77", "#ffef9a");
  c.fillRect(0, 0, 800, 600);
  shine(c, 690, 420, 250, "#fff8ad");
  for (let i = 0; i < 110; i++) {
    const x = (i * 97) % 800, y = (i * i * 31) % 375;
    if (i % 8 === 0) star(c, x, y, 6 + i % 11);
    else oval(c, x, y, 1.4, 1.4, "#ffeee1bf");
  }
  c.save();
  c.translate(133, 102);
  c.rotate(-.33);
  oval(c, 0, 0, 108, 18, "#ffd4a999");
  oval(c, 0, 0, 57, 57, fade(c, -55, 55, "#fff2a7", "#fc8a84", "#be469e"));
  fill(c, "M-108 0 Q0 30 108 0 Q100 47 -108 0", "#ffedad");
  c.restore();
  fill(c, "M0 423 L127 366 296 453 457 403 587 450 800 369 V600 H0Z", "#b8598e");
  fill(c, "M241 521 L420 448 498 380 547 380 661 469 800 506 V600 H241Z", "#663c88");
  fill(c, "M448 424 L498 380 547 380 615 434 566 412 557 428 521 395 488 435 478 414Z", "#ffc1ad");
  fill(c, "M0 439 Q205 484 429 533 L628 478 800 451 V600 H0Z", "#36336e");
  fill(c, "M0 494 Q167 480 437 568 Q704 543 800 512 V600 H0Z", "#151d4c");
  for (let i = 0; i < 92; i++) {
    c.fillStyle = i % 4 ? "#ffc07c" : "#a3faff";
    c.fillRect(i * 47 % 800, 517 + i * 73 % 81, 4 + i % 9, 3);
  }
  // Rocket, bubble helmet and pilot.
  c.translate(258, 310);
  c.rotate(-.22);
  fill(c, "M-111 49 Q-235 30 -352 58 Q-216 113 -115 94Z", "#ff9342");
  fill(c, "M-116 55 L-265 66 -119 87Z", "#fff9a3");
  fill(c, "M-68 51 Q-107 -14 -175 3 L-146 58 L-143 96 -166 132 Q-93 137 -70 86Z", "#ff5755");
  oval(c, 0, -29, 124, 126, "#c0fbff");
  oval(c, 0, -29, 118, 120, fade(c, -150, 100, "#6bc6f1", "#4356a8", "#272051"));
  fill(c, "M-107 -53 Q-97 -123 -24 -135 Q-75 -115 -107 -53", "#fff");
  fill(c, "M-67 -38 Q-77 -124 -64 -116 L-19 -84 36 -81 Q97 -129 88 -103 L80 -30Z", "#ffb54b");
  fill(c, "M-56 -51 L-60 -98 -20 -62 M38 -65 L76 -99 72 -43Z", "#f07975");
  oval(c, 9, -23, 87, 67, fade(c, -90, 36, "#ffce6c", "#ff963b"));
  fill(c, "M-20 -84 L-10 -57 -5 -89 15 -89 24 -57 31 -84", "#d76933");
  oval(c, 18, 7, 58, 34, "#fff2c8");
  for (const x of [-20, 56]) {
    oval(c, x, -30, 13, 18, "#251c42");
    oval(c, x + 4, -37, 5, 5, "#fff");
    oval(c, x < 0 ? -44 : 70, -6, 10, 5, "#ff8b72");
  }
  fill(c, "M9 -12 Q18 -20 27 -12 L18 -4Z M4 1 Q18 7 32 1 Q17 28 4 1", "#452144");
  fill(c, "M-143 36 Q105 -9 187 69 Q82 147 -143 103Z", fade(c, 26, 115, "#fffde4", "#c3e9f9", "#7692da"));
  fill(c, "M110 31 Q161 38 196 69 Q169 95 117 104 Q139 68 110 31", "#ff5748");
  fill(c, "M-25 71 Q-68 56 -172 76 L-143 101 Q-47 99 -25 71", "#22b6c0");
  oval(c, 53, 70, 31, 31, "#18235c");
  oval(c, 53, 70, 23, 23, "#2e9cba");
  star(c, 53, 70, 21);
  return scene;
}

function paintEffect(c: Paint, effect: Effect) {
  const { width, height } = c.canvas;
  const scale = Math.min(width, height) * effect.size / 60000;
  c.save();
  c.translate(effect.x * width, effect.y * height);
  c.scale(scale, scale);
  c.rotate(effect.angle * Math.PI / 180);
  if (effect.power === "portal") {
    shine(c, 0, 0, 207, "#00fffc");
    c.rotate(.22);
    c.scale(.78, 1);
    oval(c, 0, 0, 131, 131, "#26fddd");
    oval(c, 0, 0, 123, 123, "#e2ffff");
    oval(c, 0, 0, 115, 115, fade(c, -110, 114, "#243ea4", "#120634", "#7b2ccc"));
    for (let i = 0; i < 40; i++) {
      const r = i * 2.68;
      star(c, Math.cos(i * 16) * r, Math.sin(i * 16) * r, 1.5 + i % 7);
    }
    for (let i = 0; i < 30; i++) {
      c.rotate(.94);
      const r = 40 + (i * 23) % 116;
      c.beginPath();
      c.ellipse(0, 0, r, r, 0, 0, .25 + i % 4 * .32);
      c.strokeStyle = r > 113 ? "#c4ffff" : "#cd8bff93";
      c.lineWidth = 1 + i % 3;
      c.stroke();
      if (!(i % 3)) star(c, r + 11, 0, 9 + i % 11);
    }
  } else if (effect.power === "bolt") {
    shine(c, 0, 0, 175, "#527cffd6");
    const ray = new Path2D("M68 -165 L-28 -50 -8 -47 -78 32 -19 25 -77 167 65 -20 10 -12Z M-36 -19 L-102 -35 -98 -66 -134 -83 -87 -71 -91 -43 -22 -37 M19 35 L80 53 107 24 145 34 109 17 76 43 33 23");
    c.lineJoin = "round";
    for (const [width, color] of [[27, "#4d33ea66"], [15, "#008fff"], [7, "#5ffaef"]] as const) {
      c.lineWidth = width;
      c.strokeStyle = color;
      c.stroke(ray);
    }
    c.fillStyle = "#fff";
    c.fill(ray);
    star(c, -76, 160, 51);
    star(c, 68, -165, 28);
  } else if (effect.power === "fire") {
    shine(c, 0, 36, 187, "#ff5700");
    fill(c, "M-65 102 Q-146 51 -81 -57 Q-90 -7 -65 -10 Q-18 -81 -46 -155 Q35 -111 51 -20 Q69 -22 73 -71 Q172 46 60 113 Q-11 142 -65 102", fade(c, -150, 100, "#ffcb20", "#ff562c", "#eb2955"));
    fill(c, "M-25 114 Q-83 89 -57 14 Q-36 65 -12 -69 Q29 -39 30 46 L57 8 Q93 126 -25 114", "#ffda42");
    fill(c, "M-9 115 Q-46 90 2 19 Q52 119 -9 115", "#fffde3");
    for (let i = 0; i < 11; i++) star(c, i * 47 % 210 - 116, -150 + i * 31 % 95, 5 + i % 8, "#ffea6c");
  } else {
    for (const [x, y, size] of [[0, 0, 103], [-93, -71, 44], [85, -94, 56], [113, 17, 30], [-90, 76, 38], [70, 97, 22], [-37, -110, 15]]) {
      shine(c, x, y, size * 1.35, "#ffb316e5");
      star(c, x, y, size, "#ffda44");
      star(c, x, y, size * .68, "#fffef3");
    }
  }
  c.restore();
}

const clamp = (n: number) => Math.min(.98, Math.max(.02, n));

export default function Camera({ es }: { es: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const chooser = useRef<HTMLInputElement>(null);
  const [sample] = useState(illustration);
  const [photo, setPhoto] = useState<HTMLCanvasElement | null>(null);
  const [stamps, setStamps] = useState<Effect[]>([]);
  const [active, setActive] = useState(start);
  const [status, setStatus] = useState<"loading" | "error" | "large" | null>(null);
  const background = photo ?? sample;
  const label = (en: string, mx: string) => es ? mx : en;

  useLayoutEffect(() => {
    const c = canvas.current!.getContext("2d")!;
    c.clearRect(0, 0, c.canvas.width, c.canvas.height);
    c.drawImage(background, 0, 0);
    for (const stamp of stamps) paintEffect(c, stamp);
    paintEffect(c, active);
  }, [background, active, stamps]);

  function changeBackground(next: HTMLCanvasElement | null) {
    setPhoto(next);
    setStamps([]);
    setActive(next ? { ...start, x: .5, y: .5 } : start);
    setStatus(null);
  }

  async function open(file: File) {
    if (file.size > 24 * 1024 * 1024) return setStatus("large");
    if (!/^image\/(jpeg|png|webp|gif|avif|heic|heif)$/i.test(file.type)) return setStatus("error");
    setStatus("loading");
    const url = URL.createObjectURL(file);
    try {
      const picture = new Image();
      picture.src = url;
      await picture.decode();
      const { naturalWidth: w, naturalHeight: h } = picture;
      if (!w || !h || Math.max(w / h, h / w) > 5) throw new Error();
      const layer = document.createElement("canvas");
      const fit = Math.min(1, 1440 / Math.max(w, h));
      layer.width = Math.round(w * fit);
      layer.height = Math.round(h * fit);
      layer.getContext("2d")!.drawImage(picture, 0, 0, layer.width, layer.height);
      changeBackground(layer);
    } catch {
      setStatus("error");
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  function move(event: PointerEvent<HTMLCanvasElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    setActive({ ...active, x: clamp((event.clientX - rect.left) / rect.width), y: clamp((event.clientY - rect.top) / rect.height) });
  }

  function save() {
    const link = document.createElement("a");
    link.download = "nico-powers.png";
    link.href = canvas.current!.toDataURL("image/png");
    link.click();
  }

  const busy = status === "loading";
  const hint = label("Tap or drag to move your power.", "Toca o arrastra para mover tu poder.");
  return <div className="nl-camera">
    <div className="nl-cam-preview">
      <div className="nl-cam-frame">
        <canvas ref={canvas} width={background.width} height={background.height}
          tabIndex={0} aria-label={hint + label(" Or use the arrow keys.", " O usa las flechas del teclado.")}
          onPointerDown={e => {
            if (e.isPrimary) { e.currentTarget.setPointerCapture(e.pointerId); move(e); }
          }}
          onPointerMove={e => { if (e.currentTarget.hasPointerCapture(e.pointerId)) move(e); }}
          onKeyDown={e => {
            const dx = Number(e.key === "ArrowRight") - Number(e.key === "ArrowLeft");
            const dy = Number(e.key === "ArrowDown") - Number(e.key === "ArrowUp");
            if (!dx && !dy) return;
            e.preventDefault();
            setActive({ ...active, x: clamp(active.x + .025 * dx), y: clamp(active.y + .025 * dy) });
          }} />
      </div>
      <span>{hint}</span>
    </div>
    <div className="nl-cam-tools">
      <div className="nl-cam-row">
        <input hidden ref={chooser} type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif,image/heic,image/heif"
          aria-label={label("Choose a photo", "Elige una foto")}
          onChange={e => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (file) void open(file);
          }} />
        <button type="button" className="nl-cam-pick" disabled={busy} onClick={() => chooser.current?.click()}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 7H7L9 4H15L17 7H22V20H2Z"/><circle cx="12" cy="13" r="4"/></svg>
          {label("My photo", "Mi foto")}
        </button>
        {photo && <button type="button" disabled={busy} onClick={() => changeBackground(null)}>{label("Space cat", "Gato espacial")}</button>}
      </div>
      <small role="status">{busy ? label("Opening…", "Abriendo…")
        : status === "error" ? label("Try a different JPG or PNG.", "Prueba con otro JPG o PNG.")
        : status === "large" ? label("Pick a photo under 24 MB.", "Elige una foto de menos de 24 MB.")
        : label("Your photo stays on this device.", "Tu foto se queda en este dispositivo.")}</small>
      <div className="nl-cam-powers">
        {powers.map(([power, en, mx, path]) =>
          <button type="button" key={power} aria-pressed={active.power === power} onClick={() => setActive({ ...active, power })}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={path}/></svg>{label(en, mx)}
          </button>)}
      </div>
      <label>{label("Size", "Tamaño")}<input type="range" min={25} max={175} step={5} value={active.size}
        onChange={e => setActive({ ...active, size: e.target.valueAsNumber })}/></label>
      <label>{label("Turn", "Giro")}<input type="range" min={-180} max={180} step={5} value={active.angle}
        onChange={e => setActive({ ...active, angle: e.target.valueAsNumber })}/></label>
      <div className="nl-cam-row">
        <button type="button" disabled={stamps.length >= 11} onClick={() => {
          setStamps([...stamps, active]);
          setActive({ ...active, x: active.x > .5 ? .24 : .76, power: active.power === "stars" ? "bolt" : "stars" });
        }}>{label("+ Add power", "+ Otro poder")}</button>
        <button type="button" disabled={!stamps.length} onClick={() => {
          setActive(stamps[stamps.length - 1]);
          setStamps(stamps.slice(0, -1));
        }}>{label("Undo", "Deshacer")}</button>
      </div>
      <button type="button" className="nl-cam-save" disabled={busy} onClick={save}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2V15M6 9L12 15L18 9M3 15V21H21V15"/></svg>
        {label("Save picture", "Guardar imagen")}
      </button>
    </div>
  </div>;
}
