import { CanvasTexture, Mesh, MeshStandardMaterial, RepeatWrapping, SphereGeometry, SRGBColorSpace } from 'three';

const pi = Math.PI, width = 1536, height = width / 2;
const clamp = n => Math.max(0, Math.min(1, n));
let leather;

function canvas() {
  const c = document.createElement('canvas');
  c.width = width; c.height = height;
  return c.getContext('2d');
}

function brand(ctx) {
  const unit = width / (2 * pi);
  ctx.save();
  ctx.translate(width / 4 + 1.1 * unit, height / 2 - .272 * unit);
  ctx.scale(unit / 210, unit / 210);
  ctx.transform(1, 0, -.13, 1, 0, 0);
  ctx.globalAlpha = .91;
  ctx.fillStyle = '#211418';
  // Cut lettering stamped across a single leather panel.
  ctx.fill(new Path2D(
    'M-100 23V-21H-84L-63 3V-21H-48V23H-64L-85 -1V23Z ' +
    'M-40 -21H-24V23H-40Z ' +
    'M34 -21H-8L-17 -12V14L-8 23H34V11H2L-1 8V-6L2 -9H34Z ' +
    'M50 -21H88L98 -11V13L88 23H50L40 13V-11Z M59 -9H79L82 -6V8L79 11H59L56 8V-6Z'
  ), 'evenodd');
  ctx.fillRect(-100, -31, 54, 2.4); ctx.fillRect(44, -31, 54, 2.4);
  ctx.textAlign = 'center';
  ctx.font = 'bold 10px sans-serif';
  ctx.fillText('C O U R T   0 7', 0, -27);
  ctx.font = 'bold 9px sans-serif';
  ctx.fillText('PRO COMPOSITE    •    SIZE 7    •    8 PSI', 0, 37);
  ctx.restore();
}

function cover() {
  const paint = canvas(), relief = canvas();
  const color = paint.createImageData(width, height), bump = relief.createImageData(width, height);
  const rgb = color.data, h = bump.data;
  const longitude = Float64Array.from({ length: width }, (_, i) => Math.abs(Math.cos(2*pi*(i+.5)/width)));
  for (let j = 0; j < height; j++) {
    const latitude = pi * (.5 - (j + .5) / height);
    const y = Math.sin(latitude), r = Math.cos(latitude);
    // Stagger the pebbles and taper the count toward the poles.
    const row = (j + .5) / 4.8, k = Math.floor(row);
    const count = Math.max(1, Math.round(285 * Math.sin((k + .5) * pi / 160)));
    const stagger = (k * .471 + .13 * Math.sin(k * 1.48)) % 1;
    for (let i = 0; i < width; i++) {
      const x = r * longitude[i];
      // Two perpendicular great circles and two curved seams. Around the
      // X axis the curves vary as cos(2a), enclosing equal-area panels.
      const arc = .5 - .19 * (1 - 2 * y * y / (1 - x*x));
      const d = Math.min(x, Math.abs(y), Math.abs(x - arc) * 1.12);
      const u = count * (i + .5) / width + stagger;
      const seed = Math.imul(Math.floor(u) % count + k * 313, 0x9e3779b1) >>> 0;
      const dx = u % 1 - .42 - (seed & 255) / 1600;
      const dy = row % 1 - .42 - (seed >>> 24) / 1600;
      const pebble = clamp(1.29 - 5.8 * (dx*dx + dy*dy));
      const edge = clamp((d - .019) * 220);
      const lip = clamp(1 - Math.abs(d - .034) * 118);
      const grain = 33 * pebble + ((seed >> 12) & 15) - 23 + lip * 34 - 60 * clamp(1 - d * 27);
      const rubber = 17 + 13 * clamp(1 - d * 68);
      const p = (j * width + i) * 4;
      rgb[p] = rubber + edge * (204 + grain);
      rgb[p+1] = rubber - 4 + edge * (74 + grain * .84);
      rgb[p+2] = rubber - 5 + edge * (17 + grain * .49);
      h[p] = h[p+1] = h[p+2] = 24 + 146 * clamp((d - .011) * 42) + 41 * pebble * edge;
      rgb[p+3] = h[p+3] = 255;
    }
  }
  paint.putImageData(color, 0, 0); relief.putImageData(bump, 0, 0);
  brand(paint);
  const map = new CanvasTexture(paint.canvas), bumpMap = new CanvasTexture(relief.canvas);
  map.colorSpace = SRGBColorSpace;
  map.wrapS = bumpMap.wrapS = RepeatWrapping;
  return new MeshStandardMaterial({ map, bumpMap, bumpScale: .003, roughness: .51 });
}

export function basketball() {
  leather ??= cover();
  const geometry = new SphereGeometry(.12, 72, 48);
  geometry.rotateY(-1.03).rotateX(.12).rotateZ(.16);
  return new Mesh(geometry, leather);
}
