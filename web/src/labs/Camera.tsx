import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import { powers, paintEffect } from "./powers";
import { drawStamp, type Stamp as PowerStamp } from "./powerLight";
import { frameAstronaut, photoSubject, portraitGuide, paintMask, type BrushStroke, type Point, type Subject } from "./cameraDepth";
import { photoPowers } from "./photoPowers";
import sampleArt from "../assets/atlas/nl-astronaut.webp";
import "./camera.css";

type Stamp = PowerStamp & { behind?: boolean };
type Picture = { stamps: Stamp[]; selected: number; edits?: BrushStroke[] };
type Scene = { image: HTMLCanvasElement; subject?: Subject };
type Panel = "powers" | "style" | "layers";
const start: Stamp = { power: "plasma", x: .84, y: .408, size: 91, angle: 0, glow: 55 };
const isWing = (power: Stamp["power"]) => power === "wings" || power === "skywings" || power === "butterfly";
const noEdits: BrushStroke[] = [];
const samplePicture: Picture = { stamps: [start], selected: 0 };
const emptyPicture: Picture = { stamps: [], selected: -1 };
const limit = 12;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const angle = (value: number) => Math.round((value + 540) % 360 - 180);
const colors = [
  ["", "Original", "Original"], ["#00dfff", "Ice", "Hielo"], ["#8cff57", "Lime", "Lima"],
  ["#ffc327", "Gold", "Oro"], ["#ff542a", "Lava", "Lava"], ["#ff4cc2", "Pink", "Rosa"], ["#aa68ff", "Purple", "Morado"],
];
const icons = {
  photo: "M2 7H7L9 4H15L17 7H22V20H2Z M16 13A4 4 0 1 1 8 13 4 4 0 1 1 16 13",
  save: "M12 2V15M6 9L12 15L18 9M3 15V21H21V15",
  delete: "M3 6H21M9 6V3H15V6M5 6L6 21H18L19 6M10 10V17M14 10V17",
  undo: "M3 4V11H10M3 11C7 1 22 4 21 13Q20 21 9 20",
  redo: "M21 4V11H14M21 11C17 1 2 4 3 13Q4 21 15 20",
  duplicate: "M3 16V3H16M8 8H21V21H8ZM14.5 11V18M11 14.5H18",
  up: "M12 21V4M5 11L12 4L19 11", down: "M12 3V20M5 13L12 20L19 13",
  add: "M12 3V21M3 12H21",
  brush: "M8 14L18 3C21 1 23 4 21 6L11 17 M8 14C2 14 7 20 2 21C11 23 14 16 8 14Z",
  next: "M8 5L15 12L8 19", prev: "M16 5L9 12L16 19",
};
function Icon({ name }: { name: keyof typeof icons }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24"><path d={icons[name]}/></svg>;
}
function blankSky() {
  const sky = document.createElement("canvas");
  sky.width = 1440;
  sky.height = 1080;
  const c = sky.getContext("2d")!;
  const gradient = c.createLinearGradient(0,0,0,1080);
  gradient.addColorStop(0,"#031934");
  gradient.addColorStop(1,"#534a9d");
  c.fillStyle = gradient;
  c.fillRect(0,0,1440,1080);
  return sky;
}

type ImageBank = Map<string, HTMLImageElement>;
const options: ReadonlyArray<readonly [Stamp["power"], string, string, string?]> = [
  photoPowers[0], powers[1], ...photoPowers.slice(1,4), powers[0], powers[2], powers[3],
  ...photoPowers.slice(4), ...powers.slice(4),
];

function thumbnails() {
  const mini = document.createElement("canvas");
  mini.width = mini.height = 128;
  const ctx = mini.getContext("2d")!;
  return new Map(powers.map(([power]) => {
    ctx.clearRect(0, 0, 128, 128);
    paintEffect(ctx, { power, x: .5, y: .5, size: 178, angle: 0 });
    return [power as string, mini.toDataURL()];
  }));
}

// The preview uses a smaller canvas. Recompose from the original layer for export.
function compose(target: HTMLCanvasElement, background: HTMLCanvasElement, picture: Picture, images: ImageBank,
  mask?: HTMLCanvasElement, editing = false) {
  const c = target.getContext("2d")!;
  const { width, height } = target;
  c.clearRect(0, 0, width, height);
  if (mask) {
    // Punch out the subject from *all* the rear light, including bloom,
    // before drawing the original picture. Transparent PNGs stay transparent.
    for (const stamp of picture.stamps) if (stamp.behind) drawStamp(c, stamp, images.get(stamp.power));
    c.globalCompositeOperation = "destination-out";
    c.drawImage(mask, 0, 0, width, height);
    c.globalCompositeOperation = "destination-over";
  }
  c.drawImage(background, 0, 0, width, height);
  c.globalCompositeOperation = "source-over";
  for (const stamp of picture.stamps) if (!stamp.behind) drawStamp(c, stamp, images.get(stamp.power));
  if (editing && mask) {
    c.save();
    c.globalAlpha = .34;
    c.drawImage(mask,0,0,width,height);
    c.restore();
  }
}

function change(picture: Picture, patch: Partial<Stamp>) {
  const { stamps, selected } = picture;
  return { ...picture, stamps: stamps.map((s, index) => index !== selected ? s : { ...s, ...patch }) };
}

function place(picture: Picture, stamp: Stamp) {
  const {stamps} = picture;
  // Start at a free edge so the middle of a new photo stays clear.
  const spots = [
    [.77, .73], [.22, .26], [.77, .26], [.22, .73], [.5, .84], [.5, .16],
    [.84, .5], [.16, .5], [.31, .84], [.69, .84], [.31, .16], [.69, .16],
  ];
  const gap = ([x,y]: number[]) => Math.min(...stamps.map(s => Math.hypot(s.x - x, s.y - y)));
  const [x, y] = spots.reduce((best, point) => gap(point) > gap(best) ? point : best);
  return { ...picture, stamps: [...stamps, { ...stamp, x, y }], selected: stamps.length };
}

function measure(points: Map<number, Point>) {
  const [a,b = a] = points.values();
  return { x: (a.x + b.x)/2, y: (a.y + b.y)/2, distance: Math.hypot(b.x-a.x, b.y-a.y),
    degrees: Math.atan2(b.y-a.y, b.x-a.x)*180/Math.PI };
}

export default function Camera({ es }: { es: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const chooser = useRef<HTMLInputElement>(null);
  const [sample, setSample] = useState<Scene>(() => ({image:blankSky(),subject:{mask:document.createElement("canvas")}}));
  const [sampleReady, setSampleReady] = useState(false);
  const [photo, setPhoto] = useState<Scene | null>(null);
  const [images, setImages] = useState<ImageBank>(new Map());
  const [failed, setFailed] = useState<string[]>([]);
  const [iconsByID] = useState(thumbnails);
  const [status, setStatus] = useState<"loading" | "error" | "large" | "save" | null>(null);
  const [panel, setPanel] = useState<Panel>("powers");
  const [page, setPage] = useState(0);
  const [values, setValues] = useState([samplePicture]);
  const [index, setIndex] = useState(0);
  const [draft, setDraft] = useState<Picture | null>(null);
  const [editing, setEditing] = useState(false);
  const [hide, setHide] = useState(true);
  const [diameter, setDiameter] = useState(10);
  const painting = useRef<{pointer:number; stroke:BrushStroke} | null>(null);
  const gesture = useRef<{ before: Picture; origin: ReturnType<typeof measure>; base: Picture; tap?: Point } | null>(null);
  const points = useRef(new Map<number, Point>());
  const sliding = useRef(false);
  const picture = draft ?? values[index];
  const { stamps, selected } = picture;
  const active = stamps[selected];
  const {image:background, subject} = photo ?? sample;
  const rear = stamps.some(s=>s.behind);
  const edits = picture.edits ?? noEdits;
  const [scratch] = useState(()=>document.createElement("canvas"));
  const mask = rear && subject ? (editing || edits.length ? scratch : subject.mask) : undefined;
  const wingSize = Math.min(254,Math.round(200*background.width/Math.min(background.width,background.height)));
  const detecting = rear && !!photo && !subject;
  const previewScale = Math.min(1, 1120 / Math.max(background.width, background.height));
  const t = (en: string, mx: string) => es ? mx : en;
  const name = (power: string) => options.find(p => p[0] === power)![es ? 2 : 1];
  const activePage = active ? Math.floor(options.findIndex(o => o[0] === active.power)/8) : 0;
  const pages = Math.ceil(options.length / 8);
  const busy = status === "loading";
  const preparing = detecting || (!sampleReady && !photo) ||
    (stamps.some(s => s.power === "plasma") && !images.has("plasma") && !failed.includes("plasma"));

  useEffect(() => {
    let live = true;
    const scene = new Image();
    scene.src = sampleArt;
    scene.decode().then(() => {
      if (live) {
        const {image,mask} = frameAstronaut(scene);
        setSample({image,subject:{mask}});
      }
    }).catch(() => { /* Keep the plain color sky when the sample is unavailable. */ })
      .finally(() => { if (live) setSampleReady(true); });
    for (const [power,,,src] of photoPowers) {
      const image = new Image();
      image.src = src;
      image.decode().then(() => {
        if (live) setImages(old => new Map(old).set(power, image));
      }).catch(() => { if (live) setFailed(old => [...old,power]); });
    }
    return () => { live = false; };
  }, []);

  useEffect(() => {
    if (!photo || !detecting) return;
    let current = true;
    void photoSubject(photo.image).catch(()=>portraitGuide(photo.image)).then(subject => {
      if (current) setPhoto(old => old === photo ? { ...old, subject } : old);
    });
    return () => { current = false; };
  }, [photo,detecting]);

  useLayoutEffect(() => {
    // Reuse one scratch surface for every brush move on memory-limited phones.
    if (mask === scratch && subject) paintMask(scratch,subject.mask,edits,editing,background);
  }, [mask,scratch,subject,edits,editing,background]);

  useLayoutEffect(() => {
    compose(canvas.current!, background, picture, images, mask, editing);
  }, [background, picture, images, mask, editing]);

  function cancelDraft() {
    points.current.clear();
    painting.current = null;
    gesture.current = null;
    sliding.current = false;
    setDraft(null);
  }

  function commit(next: Picture) {
    cancelDraft();
    // A stable sort keeps the layers panel and hit tests in actual draw order.
    const chosen = next.stamps[next.selected];
    const ordered = next.stamps.slice().sort((a,b)=>Number(!!b.behind)-Number(!!a.behind));
    next = {...next, stamps:ordered, selected:ordered.indexOf(chosen)};
    const history = [...values.slice(Math.max(0, index - 38), index + 1), next];
    setValues(history);
    setIndex(history.length - 1);
    if (!next.stamps.length) setPanel("powers");
    setPage(next.selected < 0 ? 0 : Math.floor(options.findIndex(o => o[0] === next.stamps[next.selected].power)/8));
  }

  function restore(next: number) {
    cancelDraft();
    const state = values[next];
    setIndex(next);
    if (!state.stamps.length) setPanel("powers");
    else setPage(Math.floor(options.findIndex(o => o[0] === state.stamps[state.selected].power)/8));
  }

  function select(chosen: number) {
    cancelDraft();
    setValues(values.map((value, i) => i === index ? { ...value, selected: chosen } : value));
    setPage(Math.floor(options.findIndex(o => o[0] === stamps[chosen].power)/8));
  }

  function changeBackground(next: HTMLCanvasElement | null) {
    cancelDraft();
    setEditing(false);
    setPhoto(next ? {image:next} : null);
    setValues([next ? emptyPicture : samplePicture]);
    setIndex(0);
    setPage(0);
    setPanel("powers");
    setStatus(null);
  }

  async function open(file: File) {
    if (file.size > 24 * 1024 * 1024) return setStatus("large");
    if (!/^image\/(jpeg|png|webp|gif|avif|heic|heif)$/i.test(file.type)) return setStatus("error");
    setStatus("loading");
    const url = URL.createObjectURL(file);
    try {
      const source = new Image();
      source.src = url;
      await source.decode();
      const { naturalWidth: w, naturalHeight: h } = source;
      if (!w || !h || Math.max(w/h, h/w) > 5) throw new Error();
      const layer = document.createElement("canvas");
      const fit = Math.min(1, 3072 / Math.max(w, h), Math.sqrt(7500000 / (w*h)));
      layer.width = Math.round(w * fit);
      layer.height = Math.round(h * fit);
      layer.getContext("2d")!.drawImage(source, 0, 0, layer.width, layer.height);
      changeBackground(layer);
    } catch { setStatus("error"); }
    finally { URL.revokeObjectURL(url); }
  }

  function save() {
    try {
      const output = document.createElement("canvas");
      output.width = background.width;
      output.height = background.height;
      compose(output, background, picture, images, mask);
      output.toBlob(blob => {
        output.width = output.height = 1;
        if (!blob) return setStatus("save");
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.href = url;
        link.download = "nico-powers.png";
        document.body.append(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 30000);
      }, "image/png");
    } catch { setStatus("save"); }
  }

  function remove() {
    const remaining = stamps.filter((_, i) => i !== selected);
    commit({ ...picture, stamps: remaining, selected: Math.min(selected, remaining.length - 1) });
  }
  function choose(power: Stamp["power"], add = false) {
    if (!add && active?.power === power) return;
    let next = add || !active ? place(picture,{...start,power,size:84}) : picture;
    const sameWings = active && !add && isWing(active.power) && isWing(power);
    const patch: Partial<Stamp> = {power,color:undefined,behind:isWing(power)};
    if (isWing(power) && !sameWings) {
      // Anchor the roots near the shoulders. Size uses the shorter photo edge.
      Object.assign(patch,{
        x:photo ? .5 : .486, y:photo ? .5 : .59, angle:0, flip:false,
        size:wingSize,glow:60,
      });
    } else if (!sameWings && !photo && power === "lasers") {
      Object.assign(patch,{x:.496,y:.456,size:68,angle:-13,flip:false});
    } else if (!sameWings && active && !add && (isWing(active.power) || (!photo && active.power === "lasers"))) {
      // Don't carry a full-frame feather span over to a small effect.
      const placed = place({...picture,stamps:stamps.filter((_,i)=>i!==selected)},start);
      const home = !photo && stamps.length===1 ? start : placed.stamps[placed.selected];
      Object.assign(patch,{x:home.x,y:home.y,angle:0,size:91,flip:false});
    }
    next = change(next,patch);
    commit(next);
  }
  function reorder(by: number) {
    const next = stamps.slice();
    next.splice(selected, 1);
    next.splice(selected + by, 0, active);
    commit({ ...picture, stamps: next, selected: selected + by });
  }

  function pointerDown(event: PointerEvent<HTMLCanvasElement>) {
    if (!active || points.current.size >= 2 || painting.current || event.button !== 0) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const point = { x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
    if (editing) {
      const stroke = { hide, size:diameter, points:[{
        x:(point.x-rect.left)/rect.width, y:(point.y-rect.top)/rect.height
      }] };
      painting.current = {pointer:event.pointerId,stroke};
      setDraft({...picture,edits:[...edits,stroke]});
      return;
    }
    points.current.set(event.pointerId, point);
    if (points.current.size === 2) {
      gesture.current = { before: gesture.current!.before, base: picture, origin: measure(points.current) };
      return;
    }
    const x = point.x - rect.left, y = point.y - rect.top;
    let found = -1;
    for (let i = stamps.length - 1; i >= 0; i--) {
      const s = stamps[i];
      const radius = Math.max(18, Math.min(rect.width, rect.height) * s.size / 410);
      if (Math.hypot(x - s.x * rect.width, y - s.y * rect.height) < radius) {
        found = i;
        break;
      }
    }
    const base = found < 0 ? picture : { ...picture, selected: found };
    gesture.current = { before: base, base, origin: measure(points.current), tap: found < 0
      ? { x: clamp(x/rect.width,.02,.98), y: clamp(y/rect.height,.02,.98) } : undefined };
    setDraft(base);
  }

  function pointerMove(event: PointerEvent<HTMLCanvasElement>) {
    const brush = painting.current;
    if (brush?.pointer === event.pointerId) {
      const rect = event.currentTarget.getBoundingClientRect();
      const point = { x:(event.clientX-rect.left)/rect.width, y:(event.clientY-rect.top)/rect.height };
      brush.stroke.points.push(point);
      const previous = values[index];
      setDraft({...previous,edits:[...(previous.edits ?? []),brush.stroke]});
      return;
    }
    const g = gesture.current;
    if (!g || !points.current.has(event.pointerId)) return;
    points.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const { width, height } = event.currentTarget.getBoundingClientRect();
    const m = measure(points.current);
    if (g.tap && Math.hypot(m.x - g.origin.x, m.y - g.origin.y) < 5) return;
    g.tap = undefined;
    const s = g.base.stamps[g.base.selected];
    const patch: Partial<Stamp> = {
      x: clamp(s.x + (m.x - g.origin.x) / width, .02, .98),
      y: clamp(s.y + (m.y - g.origin.y) / height, .02, .98),
    };
    if (g.origin.distance > 0) {
      patch.size = clamp(Math.round(s.size * m.distance / g.origin.distance), 15, isWing(s.power) ? 320 : 240);
      patch.angle = angle(s.angle + m.degrees - g.origin.degrees);
    }
    setDraft(change(g.base, patch));
  }

  function pointerUp(event: PointerEvent<HTMLCanvasElement>) {
    if (painting.current?.pointer === event.pointerId) {
      const previous = values[index];
      commit({...previous,edits:[...(previous.edits ?? []),painting.current.stroke]});
      return;
    }
    const g = gesture.current;
    if (!g || !points.current.delete(event.pointerId)) return;
    if (points.current.size) {
      gesture.current = { ...g, base: picture, origin: measure(points.current) };
      return;
    }
    if (g.tap) commit(change(picture,g.tap));
    else if (g.before.stamps === picture.stamps) select(picture.selected);
    else commit(picture);
  }

  const hint = editing ? t("Paint green to hide powers. Erase green to reveal them.", "Pinta de verde para ocultar poderes. Borra el verde para mostrarlos.")
    : !active ? t("Pick your first power below.", "Elige tu primer poder abajo.")
    : active.behind && subject?.fallback && !edits.length
      ? t("Use the brush to trace who goes in front.", "Usa el pincel para marcar quién va delante.")
    : active.behind ? t("Drag to fit. Pinch to resize.", "Arrastra o ajusta con dos dedos.")
    : t("Drag to move. Pinch or twist with two fingers.", "Arrastra para mover. Usa dos dedos para girar o ampliar.");
  const title = (p: Panel) => ({
    powers: t("Powers", "Poderes"), style: t("Style", "Estilo"), layers: t("Layers", "Capas") + " " + stamps.length,
  })[p];
  const preview = (id: string) => iconsByID.get(id) ?? images.get(id)?.src ??
    (id === "plasma" && failed.includes(id) ? iconsByID.get("orb") : undefined);
  const atLimit = stamps.length >= limit;
  const canShift = (by:number) => !!stamps[selected+by] && !!active.behind === !!stamps[selected+by].behind;
  const depthControl = active && (isWing(active.power) || active.behind || panel !== "powers");
  const frontLabel = t("In front","Delante");
  const rearLabel = t("Behind","Detrás");
  const historyButtons = <>
    <button type="button" data-action="undo" aria-label={t("Undo","Deshacer")}
      disabled={!index || (editing && values[index-1].edits===values[index].edits)}
      onClick={() => restore(index-1)}><Icon name="undo"/></button>
    <button type="button" data-action="redo" aria-label={t("Redo","Rehacer")}
      disabled={index === values.length-1 || (editing && values[index+1].edits===values[index].edits)}
      onClick={() => restore(index+1)}><Icon name="redo"/></button>
  </>;

  return <div className="nl-camera">
    <div className="nl-cam-preview">
      <div className="nl-cam-row" hidden={editing}>
        <input hidden ref={chooser} type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif,image/heic,image/heif"
          aria-label={t("Choose a photo", "Elige una foto")}
          onChange={e => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (file) void open(file);
          }} />
        <button type="button" className="nl-cam-pick" disabled={busy} onClick={() => chooser.current?.click()}>
          <Icon name="photo" />{t("My photo", "Mi foto")}
        </button>
        {photo && <button type="button" disabled={busy} onClick={() => changeBackground(null)}>{t("Space cat", "Gato espacial")}</button>}
        <button type="button" className="nl-cam-save" disabled={busy || preparing} onClick={save}>
          <Icon name="save" />{t("Save", "Guardar")}
        </button>
      </div>
      <div className="nl-cam-frame" data-editing={editing}>
        <canvas ref={canvas} tabIndex={0} width={Math.round(background.width * previewScale)} height={Math.round(background.height * previewScale)}
          aria-label={hint + (!editing && active ? " " + name(active.power) + t(". Use arrow keys to move.", ". Usa las flechas para mover.") : "")}
          onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp}
          onPointerCancel={cancelDraft} onLostPointerCapture={e => {
            if (points.current.has(e.pointerId) || painting.current?.pointer===e.pointerId) cancelDraft();
          }}
          onKeyDown={e => {
            if (editing) {
              if (e.key === "Escape") { cancelDraft(); setEditing(false); }
              return;
            }
            if (!active) return;
            if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); remove(); return; }
            const dx = Number(e.key === "ArrowRight") - Number(e.key === "ArrowLeft");
            const dy = Number(e.key === "ArrowDown") - Number(e.key === "ArrowUp");
            if (!dx && !dy) return;
            e.preventDefault();
            commit(change(picture, { x: clamp(active.x + .025 * dx, .02, .98), y: clamp(active.y + .025 * dy, .02, .98) }));
          }} />
      </div>
      {!editing && depthControl && <div className="nl-cam-row nl-cam-depth" role="group"
        aria-label={t("Place the power","Coloca el poder")}>
        <button type="button" data-depth="behind" aria-pressed={!!active.behind}
          onClick={()=>{if (!active.behind) commit(change(picture,{behind:true}));}}>{rearLabel}</button>
        <button type="button" data-depth="front" aria-pressed={!active.behind}
          onClick={()=>{if (active.behind) commit(change(picture,{behind:false}));}}>{frontLabel}</button>
        {active.behind && <button type="button" data-depth="brush" disabled={!mask}
          onClick={()=>{cancelDraft();setHide(true);setEditing(true);}}>
          <Icon name="brush"/>{t("Brush","Pincel")}
        </button>}
      </div>}
      <small role="status">{detecting ? t("Finding the person on this device…", "Buscando a la persona en este dispositivo…")
        : busy || preparing ? t("Opening…", "Abriendo…")
        : status === "error" ? t("Try a different JPG or PNG.", "Prueba con otro JPG o PNG.")
        : status === "large" ? t("Pick a photo under 24 MB.", "Elige una foto de menos de 24 MB.")
        : status === "save" ? t("Try saving a smaller photo.", "Intenta guardar una foto más pequeña.")
        : hint}</small>
    </div>

    <div className="nl-cam-tools">
      {editing ? <div className="nl-cam-brush">
        <div className="nl-cam-row">
          <button type="button" data-brush="hide" aria-pressed={hide} onClick={()=>setHide(true)}>
            <Icon name="brush"/>{t("Hide powers","Ocultar poderes")}
          </button>
          <button type="button" data-brush="reveal" aria-pressed={!hide} onClick={()=>setHide(false)}>
            {t("Reveal powers","Ver poderes")}
          </button>
        </div>
        <label>{t("Brush size","Tamaño")}
          <input type="range" min="1" max="32" value={diameter} onChange={e=>setDiameter(e.target.valueAsNumber)}/>
          <b>{diameter}%</b>
        </label>
        <div className="nl-cam-actions">
          {historyButtons}
          <button type="button" data-brush="reset" disabled={!edits.length}
            onClick={()=>commit({...picture,edits:[]})}>{t("Reset","Reiniciar")}</button>
          <button type="button" data-brush="done" onClick={()=>{cancelDraft();setEditing(false);}}>{t("Done","Listo")}</button>
        </div>
      </div> : <>
      <div className="nl-cam-actions">
        {historyButtons}
        <button type="button" data-action="add" disabled={atLimit} onClick={() => {
          const next = options.find(o => preview(o[0]) && !stamps.some(s => s.power === o[0]));
          choose(next?.[0] ?? "stars",true);
          setPanel("powers");
        }}><Icon name="add"/>{atLimit ? t("12 powers", "12 poderes") : t("Add power", "Otro poder")}</button>
        <button type="button" data-action="delete" aria-label={t("Remove power","Quitar poder")} disabled={!active} onClick={remove}><Icon name="delete"/></button>
      </div>
      <div className="nl-cam-panels">
        {(["powers", "style", "layers"] as const).map(p =>
          <button type="button" key={p} data-panel={p} aria-pressed={panel === p} disabled={p !== "powers" && !active}
            onClick={() => { setPanel(p); if (p === "powers") setPage(activePage); }}>{title(p)}</button>)}
      </div>
      {panel === "powers" && <>
        <div className="nl-cam-powers">
          {options.slice(page * 8, page * 8 + 8).map(([id, en, mx]) => <button type="button" key={id}
            disabled={!preview(id)} aria-label={t(en, mx)} aria-pressed={active?.power === id} data-power={id}
            onClick={() => choose(id)}>
            {preview(id) ? <img src={preview(id)} alt="" /> : <span>{failed.includes(id) ? "×" : "…"}</span>}
            {t(en, mx).replace("Thunderball", "Thunder\u00adball")}
          </button>)}
        </div>
        <div className="nl-cam-pages">
          <button type="button" aria-label={t("Previous powers", "Poderes anteriores")} onClick={() => setPage((page + pages - 1) % pages)}><Icon name="prev"/></button>
          <span>{page + 1} / {pages}</span>
          <button type="button" onClick={() => setPage((page + 1) % pages)}>{t("More powers", "Más poderes")}<Icon name="next"/></button>
        </div>
      </>}
      {panel === "style" && active && <div className="nl-cam-style">
        <div className="nl-cam-colors" role="group" aria-label="Color">
          {colors.map(([hex,en,mx]) => <button type="button" key={hex} aria-label={t(en,mx)}
            style={{background:hex || "conic-gradient(#ff667a,#ffd44e,#50ecc7,#6f80ff,#ff667a)"}}
            aria-pressed={(active.color ?? "") === hex}
            onClick={() => commit(change(picture, { color: hex || undefined }))}>{(active.color ?? "") === hex && "✓"}</button>)}
        </div>
        {(["size","angle","glow"] as const).map(key => <label key={key}>
          {key === "size" ? t("Size","Tamaño") : key === "angle" ? t("Turn","Giro") : t("Glow","Brillo")}
          <input type="range" min={key === "size" ? 15 : key === "angle" ? -180 : 0} max={key === "size" ? (isWing(active.power)?320:240) : key === "angle" ? 180 : 100} value={active[key]}
            onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); sliding.current = true; }}
            onChange={e => {
              const next = change(picture, { [key]: e.target.valueAsNumber });
              if (sliding.current) setDraft(next);
              else commit(next);
            }}
            onPointerUp={() => { if (draft) commit(draft); else sliding.current = false; }}
            onPointerCancel={cancelDraft} onBlur={() => { if (draft && sliding.current) commit(draft); }}/>
          <b>{active[key]}{key === "angle" ? "°" : "%"}</b>
        </label>)}
        <div className="nl-cam-row">
          <button type="button" aria-pressed={!!active.flip} onClick={() => commit(change(picture, {flip:!active.flip}))}>{t("Mirror","Reflejar")}</button>
          <button type="button" onClick={() => commit(change(picture, {flip:false, color:undefined, angle:0, size:isWing(active.power)?wingSize:100, glow:start.glow}))}>{t("Reset style","Restablecer")}</button>
        </div>
      </div>}
      {panel === "layers" && active && <>
        <div className="nl-cam-layers">
          {stamps.map((stamp, i) => <button type="button" key={i} aria-pressed={selected === i}
            aria-label={(i+1) + " " + name(stamp.power) + (stamp.behind ? " · "+rearLabel : "")} onClick={() => select(i)}>
            <img src={preview(stamp.power)} alt="" /><b>{i+1}</b>
          </button>)}
        </div>
        <div className="nl-cam-row">
          <button type="button" data-action="down" disabled={!canShift(-1)} onClick={() => reorder(-1)}><Icon name="down"/>{t("Lower", "Bajar")}</button>
          <button type="button" data-action="up" disabled={!canShift(1)} onClick={() => reorder(1)}><Icon name="up"/>{t("Raise", "Subir")}</button>
          <button type="button" data-action="duplicate" disabled={atLimit} onClick={() => commit(place(picture, active))}><Icon name="duplicate"/>{t("Copy", "Copiar")}</button>
        </div>
        <small>{selected + 1} · {name(active.power)}</small>
      </>}
      </>}
      <small>{t("Your photo stays on this device.", "Tu foto se queda en este dispositivo.")}</small>
    </div>
  </div>;
}
