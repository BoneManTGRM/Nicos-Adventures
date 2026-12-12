import * as T from 'three';
import {bake, beam, box, drum, paint, place} from './static.js';
import {pine} from './gardens.js';

const tau = Math.PI * 2, level = 0.17;
const rock = new T.IcosahedronGeometry(1), gem = new T.OctahedronGeometry(1);
const ledge = a => 11.2 + 0.23 * Math.sin(5 * a) + 0.15 * Math.sin(9 * a + 0.5);
function pebble(group, geo, color, x, y, z, w, h, d, yaw = 0) {
  const mesh = place(group, new T.Mesh(geo, paint(color)), x, y, z, 1, yaw);
  mesh.scale.set(w, h, d);
  return mesh;
}

// All rings share vertices. The shallows follow the rocky edge while the
// deeper, blue-green part of the lake sits closer to the wooded bank.
function water(root) {
  const geometry = new T.BufferGeometry();
  const points = [0, level, -1], indices = [], colors = new T.Color(0x167ea4).toArray();
  const n = 56;
  const bands = [[0.33, 0x1787ab], [0.6, 0x179bb7], [0.78, 0x23b9bc],
    [0.91, 0x40c9ba], [0.976, 0x87dfbf], [1, 0xc2ebc8], [1.03, 0x9cba74]];
  bands.forEach(([r, tint], row) => {
    for (let i = 0; i < n; i++) {
      const a = i * tau / n, radius = ledge(a) * r;
      const x = radius * Math.cos(a), z = radius * Math.sin(a) - (1 - r);
      points.push(x, r > 1 ? 0 : level, z);
      const shade = 1 - Math.max(0, -z - 5) * (0.049 + 0.02 * Math.sin(x * 4));
      colors.push(...new T.Color(tint).multiplyScalar(shade).toArray());
      const k = 1 + row * n + i, next = 1 + row * n + (i + 1) % n;
      if (row) indices.push(k - n, next, k, next - n, next, k - n);
      else indices.push(0, next, k);
    }
  });
  geometry.setAttribute('position', new T.Float32BufferAttribute(points, 3));
  geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  root.add(new T.Mesh(geometry, new T.MeshBasicMaterial({vertexColors: true})));
}

function pier(bank) {
  const dock = place(bank, new T.Group(), 0, 0, 0, 1, -0.52);
  const planks = [0xb56e44, 0xe2a05c, 0xd68c4d, 0xce8344];
  for (const sign of [-1, 1]) {
    box(dock, 0x77442d, sign * 0.71, 0.27, 9.56, 0.14, 0.19, 4.36);
    for (const z of [7.54, 10.96]) {
      const x = sign * 0.91;
      drum(dock, 0x805044, x, 0.39, z, 0.098, 0.13, 0.78, 7);
      drum(dock, 0xe5b56d, x, 0.674, z, 0.11, 0.11, 0.086, 7);
      drum(dock, 0xefbc7b, x, 0.787, z, 0.092, 0.092, 0.018, 7);
    }
  }
  for (let i = 0; i < 13; i++) {
    box(dock, planks[(i * 3) % 4], 0, 0.414, 7.47 + 0.34 * i, 1.79, 0.13, 0.316)
      .rotation.y = 0.013 * Math.sin(i);
  }
  // A narrow painted canoe, tied to the outer post with a slack line.
  const canoe = place(dock, new T.Group(), 1.99, 0, 8.57, 1, -0.16);
  const positions = [[0, -1.85], [0.58, -0.82], [0.63, 0.81], [0, 1.85]];
  for (let i = 0; i < 3; i++) {
    const [ax, az] = positions[i], [bx, bz] = positions[i + 1];
    for (const s of [-1, 1]) {
      const side = place(canoe, new T.Group(), (ax + bx) * 0.5 * s, 0, (az + bz) * 0.5, 1,
        Math.atan2((bx - ax) * s, bz - az));
      const length = Math.hypot(bx - ax, bz - az) + 0.04;
      box(side, 0xc64437, 0, 0.366, 0, 0.09, 0.42, length);
      box(side, 0xffcb65, 0, 0.583, 0, 0.122, 0.078, length);
      box(side, 0x128a98, s * 0.02, 0.45, 0, 0.09, 0.075, length);
    }
  }
  pebble(canoe, rock, 0x844635, 0, 0.226, 0, 0.74, 0.13, 1.78);
  for (const z of [-0.7, 0.61]) box(canoe, 0xe3a85c, 0, 0.47, z, 1.17, 0.1, 0.34);
  beam(canoe, 0x985c2c, [-0.48, 0.59, 0.88], [0.39, 0.59, -0.97], 0.046);
  pebble(canoe, rock, 0xd78235, 0.43, 0.59, -1.06, 0.133, 0.052, 0.36, -0.42);
  beam(dock, 0xffdda3, [0.91, 0.65, 7.54], [1.53, 0.4, 7.22], 0.031);
  beam(dock, 0xffdda3, [1.53, 0.4, 7.22], [2.28, 0.6, 6.75], 0.031);
}

export function lake() {
  const root = new T.Group(), bank = new T.Group();
  let seed = 6034;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const pick = a => a[Math.floor(random() * a.length)];
  const grey = [0x646173, 0x7b7580, 0x8c8591, 0x847f80, 0xaa9987];
  const moss = [0x73a947, 0x7bb642, 0x97c64f, 0x569541];
  water(root);
  pier(bank);
  for (let i = 0; i < 68; i++) {
    const a = i * tau / 68, d = ledge(a) - 0.04;
    if (Math.abs(a - 2.09) < 0.1) continue;
    const tall = 0.22 + 0.22 * random() + Math.max(0, -Math.sin(a)) * 0.55;
    pebble(bank, rock, pick(grey), d * Math.cos(a), 0.11, d * Math.sin(a),
      0.41 + 0.27 * random(), tall, 0.59 + random() * 0.37, -a);
  }
  // Mossy outcrops and highland pines, kept on the far side of the water.
  const ridge = [[-9.6, -1.8, 1.2, 0.74], [-8.2, -4.4, 2.3, 1], [-6.4, -7.06, 1.3, 0.81],
    [-4.46, -8.78, 1.1, 0.69], [-1.2, -9.33, 1.8, 1.13], [1.1, -9.5, 1.2, 0.7],
    [4.34, -8.83, 2.5, 0.91], [6.69, -6.88, 2, 1.17], [8.65, -4.41, 1.13, 0.71]];
  ridge.forEach(([x, z, h, s], i) => {
    pebble(bank, rock, pick(grey), x, 0.18, z, 2.15, h, 2.08, i);
    pebble(bank, rock, pick(moss), x, 0.18 + h * 0.64, z, 1.58, 0.44, 1.48, i);
    place(bank, pine(i + 1), x, 0.18 + h * 0.64, z, s, i);
    pebble(bank, rock, pick(grey), x * 0.85, 0.23, z * 0.84, 1.11, 0.66, 0.96, i);
  });
  // Cattails and little clusters of mountain wildflowers.
  for (const a of [0.06, 0.37, 0.74, 1.12, 1.86, 2.41, 2.72, 3.09, 3.79, 4.44, 5.05, 5.9]) {
    const dx = Math.cos(a), dz = Math.sin(a);
    for (let k = 0; k < 10; k++) {
      const d = 9.85 + random(), along = random() * 1.32 - 0.66;
      const x = dx * d - dz * along, z = dz * d + dx * along;
      const h = 0.25 + random() * 0.66;
      const blade = pebble(bank, gem, pick(moss), x, level + 0.45 * h, z, 0.073, h * 0.51, 0.058, k);
      blade.rotation.z = (random() - 0.5) * 0.92;
      if (k < 2) {
        drum(bank, 0x688228, x, 0.69, z, 0.017, 0.028, 1.09, 4);
        drum(bank, 0x9f522b, x, 1.24, z, 0.055, 0.066, 0.29, 5);
      }
    }
    const color = pick([0xff6e94, 0xffaa16, 0xffc331, 0xc479ff]);
    for (let i = 0; i < 6; i++) {
      const along = random() * 1.74 - 0.87;
      const x = dx * 11.48 - dz * along, z = dz * 11.48 + dx * along;
      const h = 0.46 + random() * 0.4;
      pebble(bank, gem, pick(moss), x, h * 0.5, z, 0.122, h * 0.53, 0.113);
      pebble(bank, gem, color, x, h, z, 0.148, 0.124, 0.148);
    }
  }
  for (const [x, z] of [[3.5, 8.51], [1.77, 9.31], [6.46, 5], [8, 1.2], [-6, 5.31], [-7.9, 1.99], [-3.71, -4.66]]) {
    for (let i = 0; i < 3; i++) {
      const a = i * 2.41, r = i ? 0.31 : 0.48;
      const pad = new T.CircleGeometry(r, 11, 0.38, tau - 0.38);
      const mesh = place(bank, new T.Mesh(pad, paint(pick(moss))),
        x + (i ? 0.78 * Math.cos(a) : 0), level + 0.026 + 0.004 * i, z + (i ? 0.78 * Math.sin(a) : 0));
      mesh.rotation.set(-Math.PI / 2, 0, a);
    }
    for (let i = 0; i < 7; i++) {
      const a = i * tau / 7;
      const petal = pebble(bank, gem, i % 2 ? 0xff91b9 : 0xffdaeb, x + Math.cos(a) * 0.128,
        level + 0.139, z + Math.sin(a) * 0.128, 0.189, 0.112, 0.091, -a);
      petal.rotation.z = 0.44;
    }
    pebble(bank, gem, 0xffbf23, x, level + 0.184, z, 0.135, 0.121, 0.135);
  }
  const shore = new T.Group();
  bake(bank, shore, true);
  const p = shore.children[0].geometry.attributes.position;
  for (let i = 0; i < p.count; i++) if (p.getY(i) < 0) p.setY(i, 0);
  root.add(shore);

  // A single shared fish silhouette sits just above the surface. The soft
  // blue tint suggests depth without a second render pass for refraction.
  const model = new T.Group(), baked = new T.Group();
  pebble(model, rock, 0xffb24d, 0, 0, 0.04, 0.111, 0.047, 0.264);
  pebble(model, gem, 0xff7643, 0, 0, -0.22, 0.14, 0.024, 0.147);
  pebble(model, gem, 0xffecbb, 0, 0.018, 0.12, 0.103, 0.04, 0.088);
  bake(model, baked, true);
  const fish = new T.InstancedMesh(baked.children[0].geometry, new T.MeshBasicMaterial({vertexColors: true}), 9);
  const glints = new T.InstancedMesh(gem, new T.MeshBasicMaterial({color: 0xb2f9ee}), 55);
  const rings = new T.InstancedMesh(new T.RingGeometry(0.957, 1, 26),
    new T.MeshBasicMaterial({color: 0xc8fff7, transparent: true, opacity: 0.69}), 6);
  for (const mesh of [fish, glints, rings]) {
    mesh.boundingSphere = new T.Sphere(new T.Vector3(), 11);
    root.add(mesh);
  }
  const sparkles = Array.from({length: glints.count}, () => {
    const a = random() * tau, r = 9.27 * Math.sqrt(random());
    return [r * Math.cos(a), r * Math.sin(a), random() * tau, 0.12 + random() * 0.36];
  });
  const temp = new T.Object3D(), ripple = new T.Color(), white = new T.Color(0xffffff);
  function animate(t) {
    for (let i = 0; i < fish.count; i++) {
      const a = 0.226 * t + i * 0.235 + Math.floor(i / 3) * 1.46;
      const r = 4.95 + (i % 3) * 0.59;
      temp.position.set(Math.sin(a) * r, level + 0.008, Math.cos(a) * r + 1.32);
      temp.rotation.set(0, a + Math.PI / 2 + 0.175 * Math.sin(5 * t + i), 0);
      temp.scale.setScalar(0.92 + 0.13 * (i % 3));
      temp.updateMatrix();
      fish.setMatrixAt(i, temp.matrix);
    }
    temp.rotation.set(0, 0, 0);
    sparkles.forEach(([x, z, a, w], i) => {
      temp.position.set(x + Math.cos(a + t * 0.45) * 0.19, level + 0.021, z);
      temp.scale.set(w, 0.012, 0.052).multiplyScalar(0.54 + 0.46 * Math.sin(a + t * 1.27));
      temp.updateMatrix();
      glints.setMatrixAt(i, temp.matrix);
    });
    temp.rotation.x = -Math.PI / 2;
    for (let i = 0; i < rings.count; i++) {
      const u = (t * 0.289 + i * 0.5 + Math.floor(i / 2) * 0.249) % 1;
      const a = Math.floor(i / 2) * 2.25 + 0.48;
      temp.position.set(4.7 * Math.sin(a), level + 0.029, 2 + 4.7 * Math.cos(a));
      temp.scale.setScalar(0.054 + u * 0.94);
      temp.updateMatrix();
      rings.setMatrixAt(i, temp.matrix);
      const intensity = Math.sin(u * Math.PI);
      rings.setColorAt(i, ripple.setHex(0x168baa).lerp(white, intensity));
    }
    for (const mesh of [fish, glints, rings]) mesh.instanceMatrix.needsUpdate = true;
    rings.instanceColor.needsUpdate = true;
  }
  animate(0);
  return {root, animate};
}
