import { useEffect, useMemo, useState } from "react";
import "./drawbot.css";

type Block = "step" | "left" | "right" | "pen" | "color";
type Program = { blocks: Block[]; angle: number; repeat: number };
const samples: Program[] = [
  { blocks: ["step", "right", "step", "right", "step", "left", "color"], angle: 150, repeat: 12 },
  { blocks: ["step", "right", "color"], angle: 144, repeat: 5 },
  { blocks: ["step", "pen", "step", "pen", "right", "color"], angle: 60, repeat: 6 },
];
const angles = [15, 30, 36, 45, 60, 72, 90, 108, 120, 135, 144, 150, 165, 180];
const inks = ["#0977dc", "#814edd", "#e64287", "#f36530", "#efa211", "#009c88"];
const limit = 10;

// Keep a pose after every instruction, even a turn or an ink change. Fit the
// whole route only once, so the paper stays still while the robot moves.
function trace({ blocks, angle, repeat }: Program) {
  const steps = [{ x: 0, y: 0, heading: 0, down: true, ink: 0, draws: false }];
  for (let loop = 0; loop < repeat; loop++) {
    for (const block of blocks) {
      const next = { ...steps.at(-1)!, draws: false };
      switch (block) {
        case "step": {
          const radians = next.heading * Math.PI / 180;
          next.x += Math.cos(radians);
          next.y += Math.sin(radians);
          next.draws = next.down;
          break;
        }
        case "left": next.heading -= angle; break;
        case "right": next.heading += angle; break;
        case "pen": next.down = !next.down; break;
        case "color": next.ink = (next.ink + 1) % inks.length; break;
      }
      steps.push(next);
    }
  }
  const xs = steps.map(s => s.x), ys = steps.map(s => s.y);
  const x0 = Math.min(...xs), y0 = Math.min(...ys);
  const width = Math.max(...xs) - x0, height = Math.max(...ys) - y0;
  const zoom = Math.min(480 / width, 300 / height, 280);
  return steps.map(s => ({
    ...s,
    x: 300 + (s.x - x0 - width / 2) * zoom,
    y: 250 + (s.y - y0 - height / 2) * zoom,
  }));
}

function saveDrawing(route: ReturnType<typeof trace>) {
  const canvas = document.createElement("canvas");
  canvas.width = 1800;
  canvas.height = 1320;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.scale(3, 3);
  ctx.fillStyle = "#fffcf4";
  ctx.fillRect(0, 0, 600, 440);
  ctx.lineWidth = 8;
  ctx.lineCap = "round";
  route.forEach((s, i) => {
    if (!s.draws) return;
    ctx.strokeStyle = inks[s.ink];
    ctx.beginPath();
    ctx.moveTo(route[i - 1].x, route[i - 1].y - 30);
    ctx.lineTo(s.x, s.y - 30);
    ctx.stroke();
  });
  const a = document.createElement("a");
  a.href = canvas.toDataURL();
  a.download = "nico-draw-bot.png";
  a.click();
}

const icons = {
  step: "M4 12h16m-7-7 7 7-7 7",
  left: "M10 4 4 10l6 6M5 10h8q7 0 7 7v3",
  right: "M14 4l6 6-6 6m5-6h-8q-7 0-7 7v3",
  pen: "m4 15 11-11q2-2 4 0l1 1q2 2 0 4L9 20l-6 1zM13 6l5 5M4 15l5 5",
  color: "M3 18a9 9 0 1 1 18 0M7 18a5 5 0 1 1 10 0m-6 0a1 1 0 1 1 2 0",
  save: "M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5",
  undo: "M8 4 3 9l5 5M3 9h12a5 5 0 1 1 0 10h-4",
  clear: "M3 6h18m-12 0V3h6v3M6 6l1 15h10l1-15m-8 5v5m4-5v5",
  run: "m6 4 14 8-14 8z",
  stop: "M5 5h14v14H5z",
};
function Icon({ name }: { name: keyof typeof icons }) {
  return <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" fill={name === "run" || name === "stop" ? "currentColor" : "none"}>
    <path d={icons[name]} />
  </svg>;
}

function PenBot({ pose }: { pose: ReturnType<typeof trace>[number] }) {
  const ink = inks[pose.ink];
  return (
    <g className="db-robot" style={{ transform: `translate(${pose.x}px,${pose.y}px)` }} stroke="#162642" strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round">
      <g style={{ transform: `rotate(${pose.heading}deg)` }} className="db-arrow">
        <path d="M17 -8 34 0 17 8 20 0Z" fill="#ffc43a" />
      </g>
      <g transform={pose.down ? undefined : "translate(0 -10)"}>
        <path fill="#ffce45" d="M-12-31h24v17L0 0l-12-14Z" />
        <path d="M-11-14h22L0 0Z" fill={ink} />
        <rect x="-40" y="-57" width="80" height="26" rx="10" fill="#2dd6bd"/>
        <path d="M0-65v-11" />
        <circle cy="-79" r="7" fill={ink}/>
        <rect x="-33" y="-68" width="66" height="48" rx="17" fill="#ffcc38" />
        <path d="M-26-56q2-7 11-7h17" stroke="#fff5bd" />
        <rect x="-25" y="-56" width="50" height="28" rx="12" fill="#162642" />
        <path d="M-13-46v6m26-6v6M-4-39q4 5 8 0" stroke="#83ffeb" fill="none" />
        <path d="M-20-37h3m34 0h3" stroke="#fe9089" />
      </g>
    </g>
  );
}

function Dial({ label, value, values, suffix, onChange }: {
  label: string; value: number; values: number[]; suffix: string; onChange: (n: number) => void;
}) {
  const index = values.indexOf(value);
  return <div className="db-dial" role="group" aria-label={label}>
    <span>{label}</span>
    <button type="button" disabled={!index} aria-label={label + " −"} onClick={() => onChange(values[index - 1])}>−</button>
    <strong aria-live="polite">{value}{suffix}</strong>
    <button type="button" disabled={index === values.length - 1} aria-label={label + " +"} onClick={() => onChange(values[index + 1])}>+</button>
  </div>;
}

export default function DrawBot({ es }: { es: boolean }) {
  const [history, setHistory] = useState<Program[]>([samples[0]]);
  const [frame, setFrame] = useState<number | null>(null);
  const program = history.at(-1)!;
  const { blocks, angle, repeat } = program;
  const route = useMemo(() => trace(program), [program]);
  const end = route.length - 1;
  const running = frame !== null;
  const shown = frame ?? end;
  const labels = es
    ? { step: "Paso", left: "Izq.", right: "Der.", pen: "Lápiz", color: "Color" }
    : { step: "Step", left: "Left", right: "Right", pen: "Pen", color: "Color" };
  const designs = es ? ["Flor", "Estrella", "Rayas"] : ["Flower", "Star", "Dashes"];
  const help = es
    ? "Toca un bloque para agregarlo. Tócalo en tu tira para quitarlo. Usa el lápiz para subir o bajar la punta."
    : "Tap a block to add it. Tap it in your strip to take it out. Use Pen to lift or lower the tip.";

  function edit(change: Partial<Program>) {
    setFrame(null);
    setHistory([...history.slice(-31), { ...program, ...change }]);
  }

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setFrame(f => f === null || f >= end ? null : f + 1);
    }, Math.min(350, 10500 / end));
    return () => window.clearInterval(timer);
  }, [running, end]);

  return (
    <div className="nl-drawbot">
      <div className="db-paper">
        <svg className="db-sheet" data-running={running} viewBox="0 0 600 440" role="img" aria-label={es ? "Dibujo del robot" : "Robot drawing"}>
          {route.slice(0, shown + 1).map((s, i) => s.draws && (
            <line key={i} x1={route[i - 1].x} y1={route[i - 1].y} x2={s.x} y2={s.y}
              stroke={inks[s.ink]} strokeWidth="8" strokeLinecap="round" pathLength="1" />
          ))}
          <PenBot pose={route[shown]} />
        </svg>
        <div className="db-player">
          <button type="button" data-action="run" disabled={!end} onClick={() => setFrame(running ? null : 0)}>
            <Icon name={running ? "stop" : "run"}/>
            {running ? (es ? "Detener" : "Stop") : (es ? "Dibujar" : "Run")}
          </button>
          <button type="button" data-action="save" disabled={!route.some(s => s.draws) || running} onClick={() => saveDrawing(route)}>
            <Icon name="save"/>{es ? "Guardar" : "Save picture"}
          </button>
        </div>
      </div>
      <div className="db-editor">
        <div className="db-designs">
          {samples.map((sample, i) => (
            <button type="button" key={i} onClick={() => edit(sample)} aria-pressed={blocks === sample.blocks && angle === sample.angle && repeat === sample.repeat}>
              <span aria-hidden="true">{["✿", "★", "✺"][i]}</span>{designs[i]}
            </button>
          ))}
        </div>
        <div className="db-code">
          <div className="db-actions">
            <strong>{es ? "Mi tira" : "My strip"} {blocks.length}/{limit}</strong>
            <button type="button" data-action="undo" disabled={history.length === 1} onClick={() => { setFrame(null); setHistory(history.slice(0, -1)); }}>
              <Icon name="undo"/>{es ? "Deshacer" : "Undo"}
            </button>
            <button type="button" data-action="clear" disabled={!blocks.length} onClick={() => edit({ blocks: [], angle: 90, repeat: 1 })}>
              <Icon name="clear"/>{es ? "Borrar" : "Clear"}
            </button>
          </div>
          <div className="db-strip">
            {!blocks.length && <span>{es ? "¡Agrega un paso!" : "Add a step!"}</span>}
            {blocks.map((b, i) => (
              <button type="button" data-code={b} key={i} aria-label={`${es ? "Quitar" : "Remove"} ${i + 1}. ${labels[b]}`}
                aria-current={running && shown > 0 && (shown - 1) % blocks.length === i ? "step" : undefined}
                onClick={() => edit({ blocks: blocks.filter((_, j) => i !== j) })}>
                <Icon name={b} />
              </button>
            ))}
          </div>
        </div>
        <div className="db-palette">
          {(Object.keys(labels) as Block[]).map(b => (
            <button type="button" key={b} data-block={b} data-code={b} disabled={blocks.length === limit}
              onClick={() => edit({ blocks: [...blocks, b] })}>
              <Icon name={b} />{labels[b]}
            </button>
          ))}
        </div>
        <div className="db-dials">
          <Dial label={es ? "Repetir" : "Repeat"} values={Array.from({ length: 12 }, (_, i) => i + 1)} value={repeat} suffix="×" onChange={n => edit({ repeat: n })} />
          <Dial label={es ? "Giro" : "Turn"} values={angles} value={angle} suffix="°" onChange={n => edit({ angle: n })} />
        </div>
        <p>{help}</p>
      </div>
    </div>
  );
}
