import * as T from 'three'

// Shared prototypes keep the cost of building the town independent of repeat plantings.
const paint = new Map()
const tau = Math.PI * 2
const up = new T.Vector3(0, 1, 0)
const point = (x, y, z) => new T.Vector3(x, y, z)
const radial = (a, r, y = 0) => point(Math.cos(a) * r, y, Math.sin(a) * r)
const dome = new T.IcosahedronGeometry(1, 1)
const bud = new T.IcosahedronGeometry(1, 0)
const diamond = new T.OctahedronGeometry(1)
const spike = new T.TetrahedronGeometry(1)
const stem = new T.CylinderGeometry(0.74, 1, 1, 6, 1)
const twig = new T.CylinderGeometry(0.63, 1, 1, 4, 1)
const stalk = new T.CylinderGeometry(0.65, 1, 1, 4, 1, true)
const pineLayer = new T.ConeGeometry(1, 1, 9, 1)
function random(seed) {
  let n = (seed * 312137) | 0
  return () => {
    n = (Math.imul(1664525, n) + 1013904223) | 0
    return (n >>> 0) / 4294967296
  }
}
function part(parent, geometry, color, position, x, y = x, z = x) {
  if (!paint.has(color)) paint.set(color, new T.MeshLambertMaterial({ color, flatShading: true }))
  const mesh = new T.Mesh(geometry, paint.get(color))
  mesh.position.copy(position)
  mesh.scale.set(x, y, z)
  parent.add(mesh)
  return mesh
}
function limb(parent, a, b, radius, color, geometry = stem) {
  const dir = b.clone().sub(a)
  const mesh = part(parent, geometry, color, a.clone().lerp(b, 0.5), radius, dir.length() + radius * 0.45, radius)
  mesh.quaternion.setFromUnitVectors(up, dir.normalize())
}
function surface(positions) {
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geometry.computeVertexNormals()
  return geometry
}

const bark = [0x623d38, 0x76463b, 0x885443]
const purple = [0x8152b6, 0x9560cb, 0xab73e0, 0xbd83ed, 0xca96fa, 0xe5acff, 0xf1c9ff]
const green = [0x347553, 0x51954d, 0x71ac4e, 0x8cbe50, 0xa7cf58, 0xc8df6a, 0xe2ed8a]
function canopy(seed, lavender) {
  const tree = new T.Group()
  const rng = random(seed)
  const yaw = tau * rng()
  const colors = lavender ? purple : green
  const width = lavender ? 1 : 0.84
  const heel = radial(yaw, 0, 0)
  const bend = radial(yaw, 0.26, 1.42)
  const elbow = radial(yaw + 0.9, 0.13, 2.45)
  const heart = radial(yaw + 1.85, 0.37, 3.75)
  limb(tree, heel, bend, 0.38, bark[0])
  limb(tree, bend, elbow, 0.29, bark[1])
  limb(tree, elbow, heart, 0.23, bark[1])
  for (let i = 0; i < 5; i++) {
    const end = radial(yaw + tau * i / 5, 0.62 + rng() * 0.24, -0.03)
    limb(tree, bend.clone().multiplyScalar(0.35), end, 0.18, bark[i % 2], twig)
  }
  // An umbrella of lower limbs surrounds three taller, offset sprays.
  const outer = lavender ? 7 : 6
  const count = outer + (lavender ? 3 : 2)
  for (let i = 0; i < count; i++) {
    const high = i >= outer
    const angle = yaw + (high ? (i - outer) * tau / (count - outer) + 0.45 : i * tau / outer) + rng() * 0.27
    const distance = (high ? 0.4 + rng() * 0.48 : 1.75 + rng() * 0.5) * width
    const y = high ? 5.72 + rng() * 0.34 : 4.23 + rng() * 0.86
    const origin = high ? heart : elbow.clone().lerp(heart, rng() * 0.56)
    const fork = radial(angle - 0.16, distance * 0.66, y - 1.18)
    const crown = radial(angle, distance, y)
    limb(tree, origin, fork, high ? 0.135 : 0.159, bark[i % 2])
    limb(tree, fork, crown, 0.107, bark[1], twig)
    const r = width * (1.1 + rng() * 0.26)
    const h = high ? 1.07 : 0.92
    const base = high ? 3 : 1 + (i % 2)
    const puff = part(tree, lavender || high ? dome : bud, colors[base], crown, r, h, r * 0.91)
    puff.rotation.set(0.12 * rng(), angle, 0.16 * rng())
    for (let j = 0; j < 4; j++) {
      const a = angle + j * tau / 4
      const dy = j === 0 ? -0.33 : j === 2 ? 0.54 : rng() * 0.64 - 0.26
      const tip = crown.clone().add(radial(a, r * 0.74, dy))
      if (j === 0 || (lavender && j === 1)) limb(tree, fork, tip, 0.068, bark[2], twig)
      const s = (0.54 + rng() * 0.29) * width
      const tone = Math.min(5, base + (dy < 0 ? 0 : 1) + Math.floor(rng() * 2))
      part(tree, bud, colors[tone], tip, s, s * 0.88, s).rotation.y = a
    }
    // Drooping panicles hang beneath the canopy edge. A few green tips
    // break up the purple at the points where new leaves emerge.
    for (let j = 0; j < (lavender ? 11 : 4); j++) {
      const a = angle + j * 2.4
      const fall = rng() < 0.57
      const spot = crown.clone().add(radial(a, r * (0.72 + rng() * 0.37), fall ? -0.64 : 0.53))
      const size = (0.13 + rng() * 0.15) * width
      const tone = lavender && j === 0 ? green[3] : colors[fall ? 2 + j % 3 : 4 + j % 3]
      part(tree, diamond, tone, spot, size, size * (fall ? 1.5 : 0.8), size).rotation.z = Math.cos(a) * 0.38
      if (lavender && fall) {
        const drop = spot.clone().add(radial(a, 0.04, -1.36 * size))
        part(tree, spike, colors[4 + j % 3], drop, size * 0.64, size * 0.95, size * 0.64)
      }
    }
  }
  if (!lavender) tree.scale.y = 0.88
  return tree
}
export function jacaranda(seed = 1) {
  return canopy(seed, true)
}
export function shadeTree(seed = 1) {
  return canopy(seed, false)
}
export function pine(seed = 1) {
  const tree = new T.Group()
  const rng = random(seed)
  const r = 1.35 + rng() * 0.45
  const lean = (rng() - 0.5) * 0.57
  const tones = [0x205444, 0x28694e, 0x387f59, 0x4d9562, 0x70ae68]
  limb(tree, point(0, 0, 0), point(lean * 0.5, 3.4, 0), 0.19, 0x694938)
  for (let i = 0; i < 5; i++) {
    const base = 0.85 + i * 1.03
    const h = 3.37 - i * 0.31
    const radius = r * (1 - i * 0.155)
    part(tree, pineLayer, tones[i], point(lean * i / 4, base + h / 2, 0), radius, h, radius).rotation.y = rng() * tau
  }
  return tree
}

export function nopal(seed = 1) {
  const plant = new T.Group()
  const rng = random(seed)
  plant.rotation.y = (rng() - 0.5) * 1.55
  // Each pad starts at the end of the previous one and branches outward.
  function pad(parent, angle, length, color, fruit = false) {
    const joint = new T.Group()
    plant.add(joint)
    joint.position.copy(parent)
    joint.rotation.z = angle
    joint.rotation.y = (rng() - 0.5) * 0.64
    const width = length * 0.34
    part(joint, dome, color, point(0, 0.47 * length, 0), width, length * 0.59, width * 0.48)
    for (const side of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        const x = ((i % 2) - 0.5) * width * 0.82
        const y = (0.22 + i * 0.145) * length
        const z = side * width * (i === 0 || i === 4 ? 0.35 : 0.4)
        part(joint, diamond, 0xe9de83, point(x, y, z), 0.015)
      }
    }
    if (fruit) {
      for (const sign of [-1, 1]) {
        const x = sign * width * 0.47
        const y = length * 1.045
        part(joint, bud, sign < 0 ? 0xd62b61 : 0xf75263, point(x, y, 0), 0.051, 0.085, 0.05).rotation.z = -sign * 0.36
        part(joint, diamond, 0xffb533, point(x * 1.26, y + 0.072, 0), 0.037, 0.031, 0.037)
      }
    }
    return parent.clone().add(point(-Math.sin(angle) * length, Math.cos(angle) * length, 0))
  }
  const trunk = pad(point(0, 0, 0), 0.09, 0.5, 0x438258)
  const top = pad(trunk, -0.1, 0.5, 0x68ad56)
  pad(top, 0.24, 0.37, 0x93c554, true)
  const arm = pad(trunk.clone().multiplyScalar(0.72), -0.99, 0.49, 0x549b52)
  pad(arm, -0.2, 0.38, 0x7abb50, true)
  pad(trunk.clone().multiplyScalar(0.82), 0.89, 0.44, 0x71a94d, true)
  return plant
}

// Folded rosette leaves taper to a sharp point and have a raised centre rib.
function blade(bend) {
  const base = [0, 0, 0]
  const left = [-1, 0.38, 0]
  const right = [1, 0.38, 0]
  const middle = [0, 0.38, 0.07]
  const tip = [0, 1, bend]
  const triangles = [base, left, middle, middle, left, tip, base, middle, right, middle, tip, right]
  return surface([...triangles, ...triangles.slice().reverse()].flat())
}
const blades = [blade(0.42), blade(0.19), blade(0.05)]
export function agave(seed = 1) {
  const plant = new T.Group()
  const rng = random(seed)
  const tones = [0x287869, 0x368a7b, 0x49a68f, 0x64b99b, 0x8cce9f]
  const start = tau * rng()
  for (let i = 0; i < 24; i++) {
    const ring = i < 10 ? 0 : i < 18 ? 1 : 2
    const angle = i * 2.4 + start
    const length = 0.68 + rng() * 0.15 + ring * 0.069
    const leaf = part(plant, blades[ring], tones[ring + i % 3], radial(angle, 0, 0), 0.118 - ring * 0.014, length, length)
    leaf.rotation.set(0.85 - ring * 0.37 + rng() * 0.15, angle, 0, 'YXZ')
  }
  return plant
}

function flowerHead(pink) {
  const faces = []
  const node = i => {
    const a = i * tau / 12
    const radius = i % 2 ? 1 : pink ? 0.56 : 0.82
    return [Math.cos(a) * radius, i % 2 ? 0.17 : -0.14, Math.sin(a) * radius]
  }
  for (let i = 0; i < 12; i++) {
    faces.push(0, pink ? 0 : 0.57, 0, ...node(i + 1), ...node(i))
    faces.push(0, -0.65, 0, ...node(i), ...node(i + 1))
  }
  return surface(faces)
}
const blossoms = [flowerHead(false), flowerHead(true)]
const petal = [0xff8511, 0xffbb19, 0xf6650e, 0xffce25, 0xff9b0b, 0xf74179, 0xff79ae]
export function flowerBed(seed = 1) {
  const bed = new T.Group()
  const rng = random(seed)
  for (let i = 0; i < 18; i++) {
    const x = (i % 6 - 2.5) * 0.332 + (rng() - 0.5) * 0.13
    const z = (Math.floor(i / 6) - 1) * 0.32 + (rng() - 0.5) * 0.13
    const a = rng() * tau
    const tone = Math.floor(rng() * petal.length)
    const pink = tone > 4
    const h = 0.25 + rng() * 0.29 + (pink ? 0.14 : 0)
    const base = point(x, 0, z)
    const top = base.clone().add(radial(a, 0.068, h))
    limb(bed, base, top, 0.019, 0x618d30, stalk)
    for (let j = 0; j < 2; j++) {
      const dir = a + Math.PI * j
      const leaf = part(bed, diamond, green[2 + j], base.clone().add(radial(dir, 0.079, h * (0.34 + j * 0.22))), 0.063, 0.155, 0.044)
      leaf.quaternion.setFromUnitVectors(up, radial(dir, 0.82, 0.72).normalize())
    }
    const head = new T.Group()
    bed.add(head)
    head.position.copy(top)
    head.rotation.set(0.29 + rng() * 0.68, a, 0, 'YXZ')
    const scale = 0.101 + rng() * 0.057
    part(head, blossoms[pink ? 1 : 0], petal[tone], point(0, 0, 0), scale)
    part(head, diamond, pink ? 0xffd63f : 0xffda42, point(0, scale * (pink ? 0.12 : 0.39), 0), scale * (pink ? 0.36 : 0.65), scale * 0.39, scale * (pink ? 0.36 : 0.65))
    part(bed, spike, green[1 + i % 3], base.clone().add(radial(a + 1.6, 0.1, 0.09)), 0.127, 0.25, 0.139)
  }
  return bed
}
