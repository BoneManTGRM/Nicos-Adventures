import * as T from 'three';
import {bake, drum, place, paint} from './static.js';
import {pine, agave} from './gardens.js';

export function falls() {
  const root = new T.Group(), bank = new T.Group();
  let seed = 7341;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const tau = 2 * Math.PI;
  const pebble = new T.IcosahedronGeometry(1);
  function stone(parent, color, x, y, z, w, h, d) {
    const mesh = place(parent, new T.Mesh(pebble, paint(color)), x, y, z);
    mesh.scale.set(w, h, d);
    return mesh;
  }
  const basalt = [0x4c5265, 0x626575, 0x69667a, 0x7a7888, 0x777683];
  const moss = [0x659339, 0x8db536, 0x71a839];
  const pick = list => list[Math.floor(rnd() * list.length)];
  const oval = (color, x, y, z, w, d, height, n = 12) => {
    const disc = drum(bank, color, x, y - height / 2, z, 1, 1, height, n);
    disc.scale.set(w, 1, d);
    return disc;
  };

  // The two terraces have different cliff lines. Keep the water clear of the
  // rock face so that it can be seen spilling over the sides from the trail.
  function crag(x, z, w, d, h, tree = 0) {
    const yaw = rnd() * 0.6;
    const rock = drum(bank, pick(basalt), x, h / 2, z, 0.84, 1, h, 7);
    rock.scale.set(w, 1, d);
    rock.rotation.y = yaw;
    oval(pick(moss), x, h + 0.08, z, w * 0.86, d * 0.86, 0.24, 7).rotation.y = yaw;
    if (tree) place(bank, pine(x * 91), x, h + 0.07, z, tree, yaw);
    for (let i = 0; i < 3; i++) {
      stone(bank, pick(moss), x + (rnd() - 0.5) * w, h, z + d * 0.57,
        w * 0.31, 0.22 + rnd() * 0.24, d * 0.32);
    }
  }
  crag(0, -4.09, 2.62, 1.8, 7.84);
  crag(-2.46, -4.1, 1.54, 1.56, 8.85, 0.4);
  crag(2.43, -3.85, 1.7, 1.62, 6.26);
  crag(3.65, -4, 1.42, 1.37, 7.54, 0.53);
  crag(-4.44, -3.72, 1.69, 1.86, 6.16, 0.79);
  crag(5.46, -3.66, 1.7, 1.67, 5.1, 0.81);
  crag(0, -1.7, 3.84, 2.26, 3.12);
  for (const side of [-1, 1]) {
    crag(side * 3.64, -1.62, 1.23, 1.51, 4.29, 0.59);
    crag(side * 5, -0.9, 1.44, 1.63, 2.65, 0.66);
    crag(side * 6.46, -2.23, 1.45, 1.64, 2.16, 0.95);
    crag(side * 6.47, 0.24, 1.33, 1.46, 1.15, 0.61);
    place(bank, pine(side + 5), side * 5.9, 0, 2.2, 0.67);
    for (let i = 0; i < 5; i++) {
      const x = side * (5.65 + rnd() * 1.13);
      const z = 0.6 + i * 0.66;
      stone(bank, pick(basalt), x, 0.17, z, 0.91, 0.48 + rnd() * 0.69, 0.74);
      stone(bank, pick(moss), x, 0.54, z, 0.77, 0.4, 0.63);
    }
    place(bank, agave(side + 2), side * 4.78, 0.21, 3.6, 0.94);
    place(bank, agave(side + 4), side * 3.48, 0.2, 4.75, 0.71);
  }

  oval(0x2fbac9, 0, 8, -3.69, 1.44, 1.21, 0.12);
  oval(0x2fbac9, 2.43, 6.43, -3.39, 1.14, 1.1, 0.12);
  oval(0x32c7cd, 0.13, 3.32, -1.2, 3.32, 1.78, 0.15, 18);
  oval(0x87dfc3, 0, 0.23, 1.65, 5.41, 3.69, 0.23, 36);
  oval(0x36c8bf, 0, 0.24, 1.65, 4.98, 3.32, 0.04, 32);
  oval(0x199cb7, -0.2, 0.25, 1.53, 4.04, 2.49, 0.04, 26);
  for (let i = 0; i < 27; i++) {
    const a = i * Math.PI / 26;
    const x = 5.31 * Math.cos(a), z = 1.65 + 3.63 * Math.sin(a);
    stone(bank, pick(basalt), x, 0.11, z, 0.41 + rnd() * 0.29, 0.24 + rnd() * 0.29, 0.51)
      .rotation.y = -a;
  }
  for (const [x, z] of [[-3.3, 3.07], [3.53, 2.66], [2.02, 4.08]]) {
    oval(0x5db44f, x, 0.282, z, 0.34, 0.31, 0.033, 8);
    oval(0x76c54a, x - 0.42, 0.27, z + 0.16, 0.21, 0.18, 0.024, 8);
    for (let i = 0; i < 6; i++) {
      const a = i * tau / 6;
      stone(bank, i % 2 ? 0xff8bc2 : 0xffbed4, x + Math.cos(a) * 0.11, 0.325,
        z + Math.sin(a) * 0.11, 0.112, 0.083, 0.059).rotation.y = -a;
    }
    stone(bank, 0xffd750, x, 0.425, z, 0.077, 0.075, 0.077);
  }

  // Parameter u is flight time. Both the curved sheet and its moving
  // glints follow the same trajectory, accelerating as the water falls.
  const jets = [
    {x: -0.13, y: 8, z: -2.98, end: 3.32, dz: 1.95, width: 2.09},
    {x: 2.13, y: 6.43, z: -2.58, end: 3.32, dz: 1.45, width: 0.87},
    {x: -1.16, y: 3.32, z: -0.32, end: 0.25, dz: 2.13, width: 2.13},
    {x: 1.28, y: 3.32, z: -0.32, end: 0.25, dz: 2.01, width: 1.46}
  ];
  const ribbon = [0x76e6ec, 0x43cde4, 0x37badb, 0x50d8e7, 0x7be4ed, 0x41c4da, 0x46d9eb, 0x8decf2];
  for (const jet of jets) {
    const {x, y, z, end, dz, width} = jet;
    for (let strip = 0; strip < ribbon.length; strip++) {
      const positions = [], indices = [];
      for (let k = 0; k <= 10; k++) {
        const u = k / 10;
        for (let i = strip; i <= strip + 1; i++) {
          const lateral = i / ribbon.length - 0.5;
          positions.push(x + lateral * width * (1 + 0.14 * u), y - (y - end) * u * u,
            z + dz * u - 0.28 * lateral * lateral);
        }
        const n = k * 2;
        if (k) indices.push(n - 2, n, n - 1, n - 1, n, n + 1);
      }
      const sheet = new T.BufferGeometry();
      sheet.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
      sheet.setIndex(indices);
      bank.add(new T.Mesh(sheet, paint(ribbon[strip])));
    }
    for (let i = 0; i < 9; i++) {
      stone(bank, i % 2 ? 0xe2fffd : 0xaffaff, x + (i / 8 - 0.5) * width,
        end + 0.04, z + dz + rnd() * 0.16, 0.36, 0.18 + rnd() * 0.16, 0.35);
    }
  }
  bake(bank, root, true);
  // Flatten the boulder bases to match the walkable terrain.
  const vertices = root.children[0].geometry.attributes.position;
  for (let i = 0; i < vertices.count; i++) {
    if (vertices.getY(i) < 0) vertices.setY(i, 0);
  }

  // One dynamic draw call for the spray, streamers and lagoon reflections.
  const flecks = new T.InstancedMesh(new T.OctahedronGeometry(1), new T.MeshBasicMaterial(), 108);
  const phases = Array.from({length: flecks.count}, (_, i) => {
    flecks.setColorAt(i, new T.Color(i % 3 ? 0xe6ffff : 0x93fafa));
    return {p: rnd(), offset: rnd() - 0.5, speed: 0.77 + rnd() * 0.52};
  });
  flecks.boundingSphere = new T.Sphere(new T.Vector3(0, 4, 0), 9);
  root.add(flecks);
  const temp = new T.Object3D();
  function animate(t) {
    phases.forEach(({p, offset, speed}, i) => {
      const {x, y, z, end, dz, width} = jets[i % jets.length];
      const u = (p + t * speed * 1.42) % 1;
      temp.rotation.x = 0;
      if (i < 48) {
        const h = y - end;
        temp.position.set(x + offset * width * (1 + 0.14 * u), y - h * u * u + 0.018,
          z + dz * u - 0.28 * offset * offset + 0.038);
        temp.rotation.x = -Math.atan2(dz, 2 * h * u);
        temp.scale.set(0.033, 0.1 + 0.41 * u * (1 - u * u), 0.023);
      } else if (i < 88) {
        temp.position.set(x + offset * (width + 0.64 * u), end + 2.85 * u * (1 - u) * speed,
          z + dz + 0.65 * u);
        temp.scale.set(0.05, 0.09, 0.05);
      } else {
        temp.position.set(offset * 7.1, 0.271, 2.13 + p * 1.77 + u * 0.36);
        temp.scale.set(0.33, 0.01, 0.045).multiplyScalar(Math.sin(u * Math.PI));
      }
      temp.updateMatrix();
      flecks.setMatrixAt(i, temp.matrix);
    });
    flecks.instanceMatrix.needsUpdate = true;
  }
  animate(0);
  return {root, animate};
}
