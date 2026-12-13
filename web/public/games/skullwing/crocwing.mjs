import { catPose } from './frostfang.mjs';

let parts;

// All coordinates are in the original atlas. Cache the cutouts and the far
// side's indigo shadow once, leaving only pose transforms on the draw path.
function prepare(image) {
  function part(x, y, w, h, mask, dark = false) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const c = canvas.getContext('2d');
    c.translate(-x, -y);
    if (mask) c.clip(new Path2D(mask));
    c.drawImage(image, x, y, w, h, x, y, w, h);
    if (dark) {
      c.globalCompositeOperation = 'source-atop';
      c.fillStyle = '#19093672';
      c.fillRect(x, y, w, h);
    }
    return { canvas, x, y };
  }

  function side(dark) {
    // Separate the wing along a line through the elbow and third wingtip.
    // The inner membrane can then flex while the outer fingers swing.
    return {
      fingers: part(836, 0, 378, 316, 'M836 0H1214V146L836 289Z', dark),
      membrane: part(862, 139, 392, 275, 'M862 275L1254 126V414H862Z', dark),
      shoulder: part(46, 836, 310, 418,
        'M46 836H356V1180L221 1200L226 1215L196 1204L202 1221L163 1206L165 1218L46 1164Z', dark),
      hip: part(878, 836, 324, 418,
        'M878 836H1202V1160L1081 1177L1026 1212L1026 1206L991 1225L996 1213L962 1227L878 1194Z', dark),
      shin: part(499, 836, 215, 365,
        'M499 836H714V1150L690 1151L659 1184Q602 1146 553 1178L499 1178Z', dark),
      paw: part(848, 467, 406, 323, 'M854 605Q913 469 1001 548L1254 565V790H848Z', dark),
    };
  }
  const lip = 'M113 267L144 258L141 213L174 216L206 221L222 238L240 226L254 228L276 243L294 242L322 250L362 245';
  return {
    near: side(false), far: side(true),
    body: part(0, 466, 416, 292, 'M0 466H416V644Q340 678 237 708L0 750Z'),
    mane: part(418, 0, 417, 415),
    skull: part(12, 80, 398, 242, lip + 'L410 249V80H12V318H113Z'),
    jaw: part(98, 203, 267, 130, lip + 'V333H98V265Z'),
    tail: part(570, 570, 258, 240),
    tuft: part(424, 421, 257, 174),
  };
}

function stamp(c, part, x, y, angle, sx, sy, pivotX, pivotY) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(sx, sy);
  c.drawImage(part.canvas, part.x - pivotX, part.y - pivotY);
  c.restore();
}

function glow(c, x, y, radius, color) {
  const g = c.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, color);
  g.addColorStop(1, color.slice(0, 7) + '00');
  c.fillStyle = g;
  c.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function wing(c, near, a, pose, time, power, reduced) {
  const { socket, tilt, leap, dive, sway, breath, roar } = pose;
  const { fingers, membrane } = near ? parts.near : parts.far;
  const root = socket(near ? -8 : 8, near ? -12 : -8);
  const phase = time * 9.4 + (near ? 0 : .24);
  // Gather the tips on takeoff, drive them down during the impulse, then
  // ease into a shallower stroke as the player holds a glide.
  const flap = a.flap ?? 0, glide = a.glide ?? 0;
  const impulse = Math.sin(Math.PI * flap) ** 2;
  const cruise = Math.sin(phase) * (1 - .78 * glide);
  const beat = leap * (cruise + impulse * (Math.cos((1 - flap) * 6.4) - cruise)) * (reduced ? .25 : 1);
  const spread = Math.min(1, leap + roar + power);
  const sweep = (near ? -.13 : .35) + .48 * beat + .05 * sway + .045 * breath
    + .4 * tilt + .18 * dive;
  const fold = (reduced ? 0 : .18 * leap * Math.cos(phase)) + .06 * breath - .09 * dive;
  c.save();
  c.translate(root.x, root.y);
  c.rotate(sweep);
  c.scale((near ? .205 : .173) + .055 * spread, .19 + .035 * spread);
  c.translate(1169 - 1195, 160 - 361);
  // The elbow is now at the origin. On the vertex joining the third claw
  // to the elbow (-279,106), match the fingers' rotation exactly. The edge
  // from the elbow to the shoulder (26,201) stays fixed under this transform.
  const cs = Math.cos(fold), sn = Math.sin(fold);
  const dx = -279 * (cs - 1) - 106 * sn, dy = -279 * sn + 106 * (cs - 1);
  const det = -279 * 201 - 106 * 26;
  c.save();
  c.transform(1 + dx * 201 / det, dy * 201 / det, -dx * 26 / det, 1 - dy * 26 / det, 0, 0);
  c.drawImage(membrane.canvas, membrane.x - 1169, membrane.y - 160);
  c.restore();
  c.rotate(fold);
  c.drawImage(fingers.canvas, fingers.x - 1169, fingers.y - 160);
  const charge = Math.max(roar, power, leap * impulse);
  if (charge > .02) {
    c.globalAlpha *= charge;
    glow(c, -145, -92, 100, '#f430ffad');
    glow(c, -158, 3, 84, '#ff62ffe0');
    glow(c, 0, 0, 32, '#f9c5ff');
  }
  c.restore();
}

function tail(c, pose, time, reduced, power) {
  const { socket, tilt, leap, sway } = pose;
  const root = socket(-43, 6);
  const swing = reduced ? 0 : Math.sin(time * 3.8 - .6);
  c.save();
  c.translate(root.x, root.y);
  const hang = Math.max(0, Math.min(1, (root.y + 38) / 25));
  c.rotate(-.58 + .18 * tilt + .02 * leap + .17 * swing + .16 * sway + .75 * hang);
  c.scale(.165, .165);
  c.drawImage(parts.tail.canvas, parts.tail.x - 798, parts.tail.y - 752);
  c.translate(654 - 798, 576 - 752);
  c.rotate((reduced ? 0 : .23 * Math.sin(time * 3.8 - 1.4)) - .22 * sway);
  c.drawImage(parts.tuft.canvas, parts.tuft.x - 654, parts.tuft.y - 576);
  glow(c, 7, -27, 26 + 29 * power, '#ffadffe8');
  c.restore();
}

function limb(c, pose, front, near, power = 0) {
  const { joint, paw, kneeX, kneeY, upperAngle, lowerAngle, upperLength, lowerLength } = pose.limb(front, near);
  const tiles = near ? parts.near : parts.far;
  const scale = (near ? 1 : .9) * (front ? 1 : .95);
  // Register both ends of the bones. Only their lengths follow the reach.
  stamp(c, tiles.paw, paw.x, paw.y, paw.angle, .104 * scale, .098 * scale, 965, 611);
  stamp(c, tiles.shin, kneeX, kneeY, lowerAngle - 1.54, .144 * scale, lowerLength / 274, 622, 891);
  if (front) stamp(c, tiles.shoulder, joint.x, joint.y, upperAngle - 1.78, .164 * scale, upperLength / 213, 221, 962);
  else stamp(c, tiles.hip, joint.x, joint.y, upperAngle - 1.79, .161 * scale, upperLength / 212, 1046, 973);
  if (near && power > .01) {
    c.save();
    c.globalAlpha *= power;
    glow(c, kneeX * .25 + paw.x * .75, kneeY * .25 + paw.y * .75, 10, '#ff9bff');
    c.restore();
  }
}

function head(c, pose, reduced, power) {
  const { tilt, breath, socket, walk, bounce, roar, feed, sway, leap, attack } = pose;
  const mane = socket(21, -23);
  const ripple = .215 + .006 * breath + .019 * roar;
  stamp(c, parts.mane, mane.x, mane.y, tilt * .65 - .09 * sway + .06 * breath, ripple + .026 * leap, ripple, 642, 204);
  const jaw = socket(29, -28);
  const nod = tilt * .79 - .2 * roar + .1 * feed + .022 * breath + .04 * walk * bounce - .1 * attack;
  c.save();
  c.translate(jaw.x, jaw.y);
  c.rotate(nod);
  c.scale(.223, .223);
  c.translate(-109, -204);
  // Hinge the lower jaw under the gold cheek plate.
  const gape = .36 * roar + .23 * attack - .12 * feed + .035 * breath;
  c.save();
  const palate = c.createLinearGradient(122, 200, 229, 238);
  palate.addColorStop(0, '#6c1221');
  palate.addColorStop(.35, '#1c030b');
  palate.addColorStop(1, '#340612');
  c.fillStyle = palate;
  c.beginPath();
  c.moveTo(102, 210);
  c.quadraticCurveTo(175, 166, 234, 209);
  c.quadraticCurveTo(223, 217 + gape * 42, 229, 233 + gape * 109);
  c.lineTo(102, 278);
  c.fill();
  c.translate(125, 242);
  c.rotate(gape);
  c.drawImage(parts.jaw.canvas, parts.jaw.x - 125, parts.jaw.y - 242);
  c.restore();
  c.drawImage(parts.skull.canvas, parts.skull.x, parts.skull.y);
  glow(c, 195, 161, 39 + 26 * roar + 25 * power, '#bfff0090');
  if (!reduced) glow(c, 185, 157, 11, '#ffffbc');
  c.restore();
}

function talons(c, pose) {
  const t = (pose.strike - .1) / .72;
  if (t <= 0 || t >= 1) return;
  c.save();
  c.translate(pose.wall ? pose.edge + 8 : 84, -82 + t * 50);
  c.globalAlpha *= Math.sin(t * Math.PI);
  c.fillStyle = '#efa4ff';
  for (let i = 0; i < 3; i++) {
    c.beginPath();
    c.moveTo(-12, -32);
    c.quadraticCurveTo(22, 0, -7, 29);
    c.quadraticCurveTo(10, 1, -12, -32);
    c.fill();
    c.translate(7, 2);
  }
  c.restore();
}

export function drawCrocwing(c, a, time, reduced, image, s) {
  parts ??= prepare(image);
  const pose = catPose(a, time, reduced);
  const power = s?.cast?.monster === 'crocwing' ? Math.sin(Math.PI * s.ultimate) : 0;
  const aura = Math.max(power, pose.roar, pose.dive);
  tail(c, pose, time, reduced, power);
  wing(c, false, a, pose, time, power, reduced);
  limb(c, pose, false, false);
  limb(c, pose, true, false);
  stamp(c, parts.body, pose.bodyX, pose.bodyY, pose.tilt, .247, .266, 225, 618);
  wing(c, true, a, pose, time, power, reduced);
  limb(c, pose, false, true, aura);
  head(c, pose, reduced, power);
  limb(c, pose, true, true, Math.max(aura, pose.attack));
  if (!reduced) talons(c, pose);
}
