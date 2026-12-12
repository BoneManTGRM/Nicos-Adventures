// An orthographic view of a leather ball. Its panels roll about the axle
// facing the camera. The sun and the reflected street light stay put.
const side = 256;
let ball;

function panels() {
  // The twelve vertices of an icosahedron become pentagons after cutting
  // one third off each edge. The twenty triangular faces become hexagons.
  const vertices = [[0, 0, 1], [0, 0, -1]];
  for (let i = 0; i < 10; i++) {
    const a = (i + .25) * Math.PI / 5;
    vertices.push([2 * Math.cos(a), 2 * Math.sin(a), i % 2 ? -1 : 1].map(v => v / Math.sqrt(5)));
  }
  const dot = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
  // Each supporting plane is stored as n · p = 1. On the unit sphere
  // the plane with the largest dot product is the first one hit from inside.
  const normals = vertices.map(v => v.map(n => 3*n / (2 + 1/Math.sqrt(5))));
  for (let i = 0; i < 12; i++) for (let j = 0; j < i; j++) for (let k = 0; k < j; k++) {
    const a = vertices[i], b = vertices[j], c = vertices[k];
    if (dot(a,b) > 0 && dot(b,c) > 0 && dot(c,a) > 0)
      normals.push(a.map((v,d) => (v + b[d] + c[d]) / (1 + 2/Math.sqrt(5))));
  }
  return normals;
}

function layer() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = side;
  return canvas.getContext('2d');
}

function makeBall() {
  const shell = layer(), sun = layer(), frame = layer();
  const leather = shell.createImageData(side,side), light = sun.createImageData(side,side);
  const faces = panels();
  const tilt = .22, sin = Math.sin(tilt), cos = Math.cos(tilt);
  let seed = 17;
  for (let j = 0; j < side; j++) for (let i = 0; i < side; i++) {
    const x = (2*i+1)/side - 1, y = (2*j+1)/side - 1;
    const d = x*x + y*y;
    if (d >= 1) continue;
    const z = Math.sqrt(1-d), u = x*cos + z*sin, v = z*cos - x*sin;
    let first = -1, second = -1, index = 0;
    for (let k = 0; k < faces.length; k++) {
      const n = faces[k], t = n[0]*u + n[1]*y + n[2]*v;
      if (t > first) { second = first; first = t; index = k; }
      else if (t > second) second = t;
    }
    // Two nearly equal plane distances mark a seam. Layer a rounded lip,
    // a narrow recess and deterministic leather grain onto the panels.
    const seam = Math.min(1, (first-second)*23);
    seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
    const grain = (seed / 4294967296 - .5) * 17;
    const black = index < 12;
    const base = (black ? 24 : 239) * (1 - .70 * (1-seam)**8)
      + grain - 24*(1-seam)**2 + 10*Math.exp(-((seam-.31)**2)*85);
    const p = 4*(j*side+i), a = leather.data, b = light.data;
    a[p] = base; a[p+1] = base + (black ? 5 : -1); a[p+2] = base + (black ? 12 : -7);
    a[p+3] = Math.min(1, (1-d)*side/4 + .5) * 255;

    const diffuse = -.53*x - .74*y + .42*z;
    const glint = Math.max(0, -.32*x - .44*y + .839*z);
    const bounce = Math.max(0, y)**12;
    const shade = Math.max(0, .60-diffuse)*.50 - .14*bounce;
    const glow = .07*Math.max(0,diffuse) + .32*glint**35 + .25*(1-z)**2;
    b[p] = glow > shade ? 255 : 13 + 158*bounce;
    b[p+1] = glow > shade ? 249 : 24 + 69*bounce;
    b[p+2] = glow > shade ? 223 : 45 + 23*bounce;
    b[p+3] = 255*Math.abs(shade-glow);
  }
  shell.putImageData(leather,0,0);
  sun.putImageData(light,0,0);
  return { shell:shell.canvas, sun:sun.canvas, frame };
}

export function drawBall(ctx, x, y, r, angle = 0) {
  if (!(r > 0)) return;
  ball ??= makeBall();
  const { frame, shell, sun } = ball;
  if (ball.angle !== angle) {
    frame.clearRect(0,0,side,side);
    frame.save();
    frame.translate(side/2,side/2);
    frame.rotate(angle);
    frame.drawImage(shell,-side/2,-side/2);
    frame.restore();
    frame.globalCompositeOperation = 'source-atop';
    frame.drawImage(sun,0,0);
    frame.globalCompositeOperation = 'source-over';
    ball.angle = angle;
  }
  // Single draw preserves the caller's path, transform, filters and alpha.
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "medium";
  ctx.drawImage(frame.canvas,x-r,y-r,2*r,2*r);
  ctx.restore();
}
