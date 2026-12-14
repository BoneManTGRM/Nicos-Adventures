import { paintEffect, tint, type Power } from "./powers";
import type { photoPowers } from "./photoPowers";

type Artwork = typeof photoPowers[number][0];
export type Stamp = {
  power: Power | Artwork;
  x: number;
  y: number;
  size: number;
  angle: number;
  glow: number;
  color?: string;
  flip?: boolean;
};

const lightColors: Record<Stamp["power"], string> = {
  sunring: "#ff8125", plasma: "#529cff", firedragon: "#ff671d", skywings: "#9fafff",
  crystals: "#69dfff", quasar: "#d455ff", phoenix: "#ff9529", wave: "#15b7ff",
  tornado: "#77ff2c", meteor: "#ff630d", crown: "#ffc656", prism: "#fc85ff",
  portal: "#22f5dd", bolt: "#359eff", fire: "#ff6914", stars: "#ffce6d",
  orb: "#ef61ff", ice: "#4cdfff", wings: "#88c8ff", lasers: "#ff1044",
  aura: "#138fff", galaxy: "#bb76ff", rainbow: "#f877ff", eclipse: "#ff912c",
  comet: "#ff782c", water: "#23acff", magic: "#ffb324", butterfly: "#e67aff",
};

// Only the built-in art is cached. The full-size background stays in the editor.
const tinted = new Map<string, HTMLCanvasElement>();
const lights = new Map<string, HTMLCanvasElement>();
function tile(cache: typeof tinted, key: string, size: number, limit: number, paint: (c: CanvasRenderingContext2D) => void) {
  const cached = cache.get(key);
  if (cached) return cached;
  if (cache.size >= limit) {
    const [first, old] = cache.entries().next().value!;
    old.width = old.height = 1;
    cache.delete(first);
  }
  const result = document.createElement("canvas");
  result.width = result.height = size;
  paint(result.getContext("2d")!);
  cache.set(key, result);
  return result;
}

export function drawStamp(c: CanvasRenderingContext2D, stamp: Stamp, image?: HTMLImageElement) {
  const { width, height } = c.canvas;
  const side = Math.min(width, height) * stamp.size / 200;
  const angle = stamp.flip ? -stamp.angle : stamp.angle;
  const key = [stamp.power, stamp.color, !!image].join("/");
  // The space cat can appear before the painted Thunderball has decoded.
  const power = (stamp.power === "plasma" ? "orb" : stamp.power) as Power;
  c.save();
  if (stamp.flip) {
    c.translate(stamp.x * width * 2, 0);
    c.scale(-1, 1);
  }
  c.save();
  c.translate(stamp.x * width, stamp.y * height);
  c.rotate(angle * Math.PI / 180);
  if (stamp.glow) {
    // Blur the actual silhouette at two radii. Offset the silhouette off the
    // tile so only its light remains, and screen it onto the layers below.
    const light = tile(lights, key, 128, 24, t => {
      t.translate(-128, 0);
      t.shadowOffsetX = 128;
      t.shadowColor = stamp.color ?? lightColors[stamp.power];
      for (const blur of [23, 11]) {
        t.shadowBlur = blur;
        if (image) t.drawImage(image, 32, 32, 64, 64);
        else paintEffect(t, { power, x: .5, y: .5, size: 100, angle: 0 });
      }
    });
    c.globalCompositeOperation = "screen";
    c.globalAlpha = stamp.glow / 100;
    c.drawImage(light, -side, -side, side * 2, side * 2);
    c.globalCompositeOperation = "source-over";
    c.globalAlpha = 1;
  }
  if (image) {
    const color = stamp.color;
    const art = color ? tile(tinted, key, image.naturalWidth, 8, t => {
      t.drawImage(image, 0, 0);
      tint(t, color);
    }) : image;
    c.drawImage(art, -side / 2, -side / 2, side, side);
  }
  c.restore();
  if (!image) paintEffect(c, { ...stamp, power, angle });
  c.restore();
}
