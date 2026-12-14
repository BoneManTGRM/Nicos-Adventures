// All worlds share a continuous, longitude-wrapped elevation field. Keep the
// map independent of its pigments and water level for reversible experiments.
export const mapWidth = 1024;
export const mapHeight = mapWidth / 2;
export const tau = 2 * Math.PI;
export const clamp = (x: number) => x <= 0 ? 0 : x >= 1 ? 1 : x;
export const smooth = (x: number) => { const n = clamp(x); return n*n*(3-2*n); };
export function randomSource(seed: number) {
  let n = seed;
  return () => ((n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296);
}

const w = mapWidth, h = mapHeight, count = w * h;
export const at = (x: number, y: number) => Math.min(h - 1, Math.max(0, y | 0)) * w + ((x | 0) & (w - 1));

// Periodic fractal noise, sampled in rows to keep generation quick on phones.
function field(seed: number, scale: number, falloff: number) {
  const random = randomSource(seed);
  const data = new Float32Array(count);
  for (let size = scale; size >= 1; size /= 2) {
    const cols = w / size;
    const strength = Math.pow(size / scale, falloff);
    const grid = Float32Array.from({ length: cols * (h / size + 1) }, () => (random() - .5) * strength);
    const ease = Float32Array.from({ length: size }, (_, i) => smooth(i / size));
    for (let y = 0; y < h; y++) {
      const row = Math.floor(y / size) * cols;
      const v = ease[y % size];
      for (let col = 0; col < cols; col++) {
        const i = row + col, j = row + (col + 1) % cols;
        const a = grid[i] + (grid[i + cols] - grid[i]) * v;
        const b = grid[j] + (grid[j + cols] - grid[j]) * v;
        const start = y * w + col * size;
        for (let x = 0; x < size; x++) data[start + x] += a + (b - a) * ease[x];
      }
    }
  }
  return data;
}

// Weight the histogram by area so "60% water" continues to mean 60% of the
// sphere, even though a rectangular map stretches the high latitudes.
function rank(data: Float32Array) {
  const bins = new Float64Array(8192);
  const bin = (v: number) => Math.floor(clamp(.5 + v * .32) * (bins.length - 1));
  for (let y = 0; y < h; y++) {
    const area = Math.sin(Math.PI * (y + .5) / h);
    for (let x = 0; x < w; x++) bins[bin(data[y * w + x])] += area;
  }
  for (let i = 1; i < bins.length; i++) bins[i] += bins[i - 1];
  const factor = 99.999 / bins[bins.length - 1];
  for (let i = 0; i < count; i++) data[i] = .0005 + bins[bin(data[i])] * factor;
}

export function makeSurface(seed: number) {
  const rock = field(seed, 128, .56);
  const wind = field(seed + 87, 64, .75);
  const detail = field(seed + 1731, 32, .5);
  const level = new Float32Array(count), sky = new Float32Array(count);
  const relief = new Float32Array(count), belts = new Float32Array(count);
  const storm = new Float32Array(count);
  // Long tongues of land, broken ridges, and wisps of cloud shaped by wind.
  for (let y = 0, i = 0; y < h; y++) {
    const latitude = Math.abs(y / h * 2 - 1);
    const cap = smooth((latitude - .87) / .13);
    for (let x = 0; x < w; x++, i++) {
      const warp = wind[at(x + 254, y)], grit = detail[i];
      const ridge = 1 - Math.abs(2.2 * grit);
      const elevation = rock[at(x + wind[i]*28 + w, y + warp*20)] + ridge*.087 + detail[at(x + 73, y)]*.054;
      level[i] = elevation * (1-cap) + cap * .43;
      const curl = wind[at(x + 420, y)];
      const streaks = detail[at(x + 81*curl + w, y + 57*wind[i])];
      sky[i] = wind[at(x + 56*curl + w, y + 33*warp)] * .7 + streaks * .42 + grit * .09;
      // Bend the cloud belts around a large oval storm. Wrap its tail over
      // longitude zero, making it visible in the initial view.
      const dx = ((x + w / 2 - 570 + w) % w - w/2) / 64;
      const dy = (y - 306) / 35;
      const d = dx * dx + dy * dy;
      const vortex = smooth(1 - d / 3);
      const phase = 4.25 * vortex;
      const flow = y + (dx * Math.sin(phase) + dy * (Math.cos(phase)-1)) * 35;
      const t = flow + curl*13 + streaks*5 + grit*1.5;
      belts[i] = Math.sin(t*.107) * .19 + Math.sin(t*.211) * .085 + Math.sin(t*.59) * .056 +
        Math.cos(t*.041) * .18 + grit*.18 + streaks*.16 + wind[i]*.07;
      storm[i] = smooth((.77 - d + grit*.12) * 4) * (.81 + .19 * Math.cos(d * 15 + 3*grit));
    }
  }
  for (let y = 0, i = 0; y < h; y++) {
    for (let x = 0; x < w; x++, i++) {
      const slope = level[at(x+1,y+1)] - level[at(x-1,y-1)];
      const slope2 = level[at(x+3,y+3)] - level[at(x-3,y-3)];
      relief[i] = clamp(.5 + slope*3.3 + slope2*1.6) - .5;
    }
  }
  rank(level);
  rank(sky);
  return { level, sky, relief, detail, storm, belts };
}
export type Surface = ReturnType<typeof makeSurface>;
