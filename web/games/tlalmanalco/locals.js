import * as T from 'three';

// One vertex-colored mesh per joint keeps the small embroidered details cheap.
const cloth = new T.MeshLambertMaterial({ vertexColors: true });
const bubble = new T.SphereGeometry(1, 8, 5);
const oval = new T.SphereGeometry(1, 12, 8);
const bead = new T.SphereGeometry(1, 6, 4);
const cube = new T.BoxGeometry();
const rod = new T.CylinderGeometry(1, 1, 1, 6);
const ear = new T.ConeGeometry(1, 1, 5);
const ink = 0x2a1c2c, white = 0xfff9df, gold = 0xffc246, coral = 0xe33451;
const brown = 0x49253a, tan = 0xb5612b, blue = 0x125579, aqua = 0x00a99c;
const halfPi = Math.PI / 2;

function joint(parent, x, y, z, draw) {
  const parts = [], normals = [], colors = [], indices = [];
  const v = new T.Vector3(), p = new T.Vector3(), scale = new T.Vector3();
  const rot = new T.Quaternion(), mat = new T.Matrix4(), normal = new T.Matrix3();
  function shape(g, color, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
    if (rx.isQuaternion) rot.copy(rx);
    else rot.setFromEuler(new T.Euler(rx, ry, rz));
    mat.compose(p.set(x, y, z), rot, scale.set(w, h, d));
    normal.getNormalMatrix(mat);
    const c = new T.Color(color), start = parts.length / 3;
    const a = g.attributes;
    for (let i = 0; i < a.position.count; i++) {
      v.fromBufferAttribute(a.position, i).applyMatrix4(mat);
      parts.push(v.x, v.y, v.z);
      v.fromBufferAttribute(a.normal, i).applyNormalMatrix(normal);
      normals.push(v.x, v.y, v.z);
      colors.push(c.r, c.g, c.b);
    }
    for (const index of g.index.array) indices.push(index + start);
  }
  function line(c, width, x1, y1, z1, x2, y2, z2) {
    const dir = new T.Vector3(x2 - x1, y2 - y1, z2 - z1);
    const length = dir.length();
    const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize());
    shape(rod, c, (x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2, width, length, width, q);
  }
  function flare(c, y, top, base, height, depth = 1) {
    const g = new T.CylinderGeometry(top, base, height, 16);
    shape(g, c, 0, y, 0, 1, 1, depth);
    g.dispose();
  }
  draw(shape, line, flare);
  const geometry = new T.BufferGeometry();
  for (const [name, array] of [['position', parts], ['normal', normals], ['color', colors]]) {
    geometry.setAttribute(name, new T.Float32BufferAttribute(array, 3));
  }
  geometry.setIndex(indices);
  const mesh = new T.Mesh(geometry, cloth);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

function face(s, skin, musician, accent) {
  s(oval, skin, 0, 0, 0, .322, .322, .296);
  s(oval, ink, 0, .034, -.066, .356, .347, .317);
  for (const side of [-1, 1]) {
    s(bubble, skin, side * .307, -.036, 0, .052, .07, .054);
    s(bead, gold, side * .319, -.096, .044, .026, .035, .026);
    s(bubble, ink, side * .138, -.023, .266, .042, .059, .024);
    s(bead, white, side * .138 - .009, -.002, .288, .013, .015, .008);
    s(bead, brown, side * .141, .067, .266, .059, .016, .012, 0, .36 * side, -.09 * side);
    s(bead, 0xe67b66, side * .19, -.093, .22, .054, .028, .017, 0, .65 * side);
    s(bubble, ink, side * .163, .216, .154, .19, .086, .133, 0, 0, -.38 * side);
    if (musician) {
      s(bubble, ink, side * .061, -.137, .274, .086, .033, .043, 0, .15 * side, -.23 * side);
    }
  }
  s(bead, 0xc76b48, 0, -.087, .287, .035, .027, .027);
  s(bubble, brown, 0, -.153, .255, .057, .037, .02);
  s(bead, coral, 0, -.17, .265, .039, .016, .01);
  if (!musician) {
    // Woven crown with a pair of flowers and two trailing plaits.
    for (let i = -3; i <= 3; i++) {
      s(bubble, i % 2 ? brown : ink, i * .092, .342 - .014 * i * i, .11,
        .087, .074, .081, 0, 0, -.16 * i);
    }
    for (const side of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        s(bubble, i % 2 ? brown : ink, side * (.297 + .018 * (i % 2)), -.127 - .084 * i,
          -.029 - .022 * i, .082 - .006 * i, .079, .078);
      }
      s(bead, accent, side * .298, -.486, -.123, .085, .038, .068);
      for (let i = 0; i < 5; i++) {
        const a = 2 * Math.PI * i / 5;
        s(bead, side === 1 ? coral : 0xff8412, side * .244 + .072 * Math.sin(a), .236 + .072 * Math.cos(a), .235,
          .042, .056, .036, 0, 0, -a);
      }
      s(bubble, gold, side * .244, .236, .265, .047, .043, .034);
    }
  }
}

function guitar(s, line) {
  // The whole instrument sits at an angle, with its neck in the left hand.
  s(oval, 0x8e351d, -.122, 0, 0, .177, .184, .092);
  s(oval, 0xf3932a, -.122, 0, .038, .169, .178, .07);
  s(bubble, 0x8e351d, .058, 0, 0, .145, .143, .09);
  s(bubble, 0xf3932a, .058, 0, .041, .14, .133, .067);
  s(cube, brown, .256, 0, .058, .342, .067, .041);
  s(cube, tan, .474, 0, .059, .113, .096, .06);
  s(bubble, white, .014, 0, .094, .07, .07, .017);
  s(bubble, ink, .014, 0, .107, .055, .055, .012);
  s(cube, brown, -.152, 0, .102, .027, .113, .021);
  for (let i = -1; i <= 1; i++) {
    line(white, .003, -.156, .019 * i, .124, .428, .019 * i, .087);
    for (const side of [-1, 1]) s(bead, gold, .475 + .035 * i, .056 * side, .067, .012, .018, .013);
  }
}

function person(root, musician, seed) {
  const skin = seed % 2 ? 0xe79761 : 0xd47d53;
  const accent = seed % 2 ? aqua : 0xd63786;
  const body = joint(root, 0, .594, 0, (s, line, flare) => {
    flare(musician ? 0x273043 : white, .224, .228, .185, .415, .78);
    if (musician) {
      for (const side of [-1, 1]) {
        line(gold, .011, .18 * side, .41, .108, 0, .205, .171);
        s(bubble, coral, side * .067, .404, .18, .085, .056, .051, 0, 0, .24 * side);
      }
      s(bead, 0xb31b32, 0, .4, .222, .042, .039, .027);
      flare(coral, .032, .2, .2, .091, .836);
    } else {
      flare(accent, -.168, .191, .351, .521);
      flare(gold, -.367, .331, .345, .042);
      flare(white, -.32, .318, .322, .015);
      flare(coral, -.26, .3, .309, .03);
      flare(coral, .05, .194, .207, .09, .928);
      flare(accent, .373, .236, .229, .078, .813);
      for (let i = -2; i <= 2; i++) {
        s(cube, i % 2 ? gold : coral, i * .072, .23 + .028 * Math.abs(i), .164 - .009 * i * i,
          .054, .054, .019, 0, .24 * i, Math.PI / 4);
      }
    }
    s(bubble, skin, 0, .465, 0, .102, .113, .103);
  });
  const head = joint(body, 0, .738, 0, (s, line, flare) => {
    face(s, skin, musician, accent);
    if (!musician) return;
    flare(ink, .249, .552, .48, .068);
    flare(gold, .292, .559, .552, .02);
    flare(0x2e3046, .381, .162, .278, .17);
    flare(gold, .332, .261, .282, .029);
    for (let i = 0; i < 18; i++) {
      const a = 2 * Math.PI * i / 18;
      s(cube, gold, .52 * Math.sin(a), .245, .52 * Math.cos(a), .037, .037, .029, 0, a, Math.PI / 4);
    }
  });
  if (musician) joint(body, 0, .174, .263, guitar).rotation.z = .322;
  const legs = [], arms = [];
  for (const side of [-1, 1]) {
    legs.push(joint(root, side * .104, .594, 0, (s, line) => {
      line(musician ? ink : skin, .082, 0, -.017, 0, 0, -.514, 0);
      s(bubble, musician ? brown : tan, 0, -.516, .048, .094, .081, .144);
      if (musician) {
        for (let i = 0; i < 5; i++) s(bead, gold, side * .071, -.097 * i - .052, .035, .024, .023, .023);
      }
    }));
    arms.push(joint(body, side * .22, .375, 0, (s, line) => {
      s(bubble, musician ? ink : white, 0, -.067, 0, .098, .138, .112);
      if (!musician) {
        line(accent, .094, 0, -.119, 0, 0, -.157, 0);
        line(skin, .064, 0, -.134, 0, 0, -.306, 0);
        s(bubble, skin, 0, -.328, 0, .079, .091, .084);
      } else {
        const left = side === 1;
        const x = left ? .125 : .075, y = left ? -.096 : -.171, z = left ? .35 : .399;
        line(ink, .074, 0, -.107, .01, x, y, z - .065);
        line(gold, .075, x * .8, y, z - .1, x * .85, y, z - .069);
        s(bubble, skin, x, y, z, .065, .068, .063);
      }
    }));
  }
  return (time, walking, greet) => {
    const t = time + seed * 3, step = walking ? Math.sin(t * 7) : 0;
    body.position.y = .594 + Math.abs(step) * .038 + .009 * Math.sin(t * 2.4);
    head.rotation.y = .16 * Math.sin(t * 1.9);
    head.rotation.z = greet ? .115 : .045 * Math.sin(t * 2);
    head.rotation.x = (greet ? .111 : .036) * Math.sin(t * 4);
    legs[0].rotation.x = step * .42;
    legs[1].rotation.x = -step * .42;
    if (musician) {
      body.rotation.z = .043 * Math.sin(t * 3);
      arms[0].rotation.x = (greet ? .24 : .137) * Math.sin(t * 11);
    } else {
      arms[0].rotation.z = greet ? -2.29 + .25 * Math.cos(t * 9) : -.28;
      arms[1].rotation.z = .28;
      arms[0].rotation.x = greet ? -.43 : -step * .45;
      arms[1].rotation.x = step * .45;
    }
  };
}

function pet(root, cat, seed) {
  const fur = cat ? 0xd47135 : 0xd88a45;
  const body = joint(root, 0, .257, 0, (s) => {
    s(oval, fur, 0, 0, -.053, .176, .168, .266);
    s(bubble, white, 0, -.021, .098, .151, .144, .143);
    if (!cat) {
      s(bubble, coral, 0, .094, .12, .184, .061, .165);
      s(bead, gold, 0, .055, .271, .047, .055, .029);
    } else {
      for (let i = 0; i < 3; i++) s(bubble, tan, 0, .008, -.034 - i * .076, .179 - .015 * i, .164, .029);
    }
  });
  const head = joint(body, 0, .215, .191, (s, line) => {
    s(oval, fur, 0, 0, 0, .239, .214, .203);
    if (!cat) s(bubble, white, 0, .022, .135, .064, .16, .082);
    for (const side of [-1, 1]) {
      s(bubble, white, .051 * side, -.066, .17, .094, .076, .08);
      if (!cat) {
        s(bubble, tan, side * .208, .029, -.007, .091, .17, .092, .216, 0, .26 * side);
        s(bubble, ink, side * .107, .022, .179, .039, .047, .027);
        s(bead, white, side * .107 - .01, .038, .204, .012, .012, .006);
      } else {
        s(ear, fur, side * .155, .175, 0, .102, .219, .096, 0, 0, -.264 * side);
        s(ear, 0xf88879, side * .155, .177, .042, .064, .139, .066, 0, 0, -.264 * side);
        line(ink, .009, .061 * side, .004, .201, .105 * side, -.013, .189);
        line(ink, .009, .105 * side, -.013, .189, .155 * side, .007, .153);
        for (let i = 0; i < 2; i++) line(white, .004, side * .086, -.06, .225, side * .273, -.048 - .053 * i, .175);
      }
    }
    s(bubble, cat ? coral : ink, 0, -.046, .244, .037, .026, .022);
    if (!cat) s(bubble, 0xff6186, 0, -.122, .218, .043, .057, .028);
  });
  const tail = joint(body, 0, 0, -.248, (s, line) => {
    line(fur, .049, 0, 0, 0, 0, .111, -.153);
    line(fur, .054, 0, .105, -.15, 0, .216, -.167);
    s(bubble, white, 0, .233, -.166, .058, .088, .059);
  });
  const paws = [];
  for (const side of [-1, 1]) {
    for (const end of [-1, 1]) {
      paws.push(joint(root, .1 * side, .24, .136 * end - .019, (s, line) => {
        line(fur, .061, 0, 0, 0, 0, -.155, 0);
        s(bubble, white, 0, -.174, .029, .067, .066, .087);
      }));
    }
  }
  return (time, walking, greet) => {
    const t = time + seed * .88, rest = cat && !walking && !greet;
    const step = walking ? Math.sin(t * 12) : 0;
    for (let i = 0; i < paws.length; i++) paws[i].rotation.x = (i === 1 || i === 2 ? .64 : -.64) * step;
    body.position.y = (rest ? .176 : .257) + .036 * Math.abs(step) + .008 * Math.sin(t * 2.4);
    head.position.y = rest ? .092 : .215;
    head.rotation.x = rest ? .33 : greet ? -.363 : .056 * Math.cos(3 * t);
    head.rotation.z = rest ? .166 : (greet ? .239 : .078) * Math.sin(t * 2.5);
    tail.rotation.y = rest ? 1.133 : (greet ? 1.21 : .72) * Math.sin(t * (greet ? 13 : 6));
    tail.rotation.x = rest ? -1.094 : -.28 * Math.abs(Math.cos(t * 5));
  };
}

export function makeLocal(kind, seed = 1) {
  const root = new T.Group();
  const animate = kind === 'cat' || kind === 'dog'
    ? pet(root, kind === 'cat', seed)
    : person(root, kind === 'musician', seed);
  animate(0, false, false);
  return { root, animate };
}
