import { animatedPose } from './jointed-motion.mjs';

// Atlas rectangle, joint anchors and thickness. Both sides share a painting,
// with a cool shadow on the far side to separate the limbs during a stride.
const sleeve = [78, 423, 249, 360, 209, 519, 171, 716, .152];
const forearm = [474, 415, 225, 412, 582, 470, 591, 755, .151];
const thigh = [852, 425, 256, 346, 978, 485, 976, 737, .134];
const calf = [72, 806, 205, 436, 181, 866, 165, 1190, .125];
let shade;
function shadedSheet(image) {
  if (!shade) {
    shade = document.createElement('canvas');
    // The shadow pass is only drawn at limb scale. A half-resolution sheet
    // still has room for over 3x zoom and saves mobile canvas memory.
    shade.width = image.naturalWidth / 2;
    shade.height = image.naturalHeight / 2;
    const c = shade.getContext('2d');
    c.drawImage(image, 0, 0, shade.width, shade.height);
    c.globalCompositeOperation = 'source-atop';
    c.fillStyle = '#1f0d443c';
    c.fillRect(0, 0, shade.width, shade.height);
  }
  return shade;
}
function segment(c, image, [x,y,w,h,sx,sy,tx,ty,width], start, end, charge) {
  const dx = end.x - start.x, dy = end.y - start.y;
  c.save();
  c.translate(start.x, start.y);
  c.rotate(Math.atan2(dy, dx));
  c.scale(Math.hypot(dx, dy) / Math.hypot(tx - sx, ty - sy), width);
  c.rotate(-Math.atan2(ty - sy, tx - sx));
  const ratio = image === shade ? .5 : 1;
  c.drawImage(image, x * ratio, y * ratio, w * ratio, h * ratio, x - sx, y - sy, w, h);
  if (charge) glow(c, 559 - sx, 638 - sy, 67, charge * .85);
  c.restore();
}
function arm(c, image, {start, mid, end}, charge) {
  segment(c, image, forearm, mid, end, charge);
  segment(c, image, sleeve, start, mid);
}
function leg(c, image, {leg:{start, mid, end}, roll}, leap) {
  // Extend the leading hoof and trail the other as he springs off the street.
  // Rotate the chain at the hip so both bones keep their physical length.
  c.save();
  c.translate(start.x, start.y);
  c.rotate(leap);
  c.translate(-start.x, -start.y);
  segment(c, image, calf, mid, end);
  segment(c, image, thigh, start, mid);
  c.translate(end.x, end.y);
  c.rotate(roll - leap * .35);
  const ratio = image === shade ? .5 : 1;
  c.drawImage(image, 372 * ratio, 905 * ratio, 362 * ratio, 305 * ratio, -15, -21, 39, 30);
  c.restore();
}
function glow(c, x, y, radius, opacity) {
  const g = c.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, '#d4ffff');
  g.addColorStop(.36, '#0bffcf');
  g.addColorStop(1, '#00eaff00');
  c.save();
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha *= opacity;
  c.fillStyle = g;
  c.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  c.restore();
}
const ornaments = new WeakMap();
function charm(c, a, image, body, far, time, reduced, charge) {
  // The rune charm rides on his back when both hands are occupied.
  const tucked = Number(!!(a.cling || a.haul || a.throwPose));
  const state = ornaments.get(a);
  const dt = time - (state?.time ?? -1);
  const pack = !state || dt > .1 || dt < 0 || reduced ? tucked :
    tucked + (state.pack - tucked) * Math.exp(-dt * 16);
  ornaments.set(a, {pack, time});
  const sway = reduced ? 0 : .09 * Math.sin(a.stride + .7) * a.walk + .035 * Math.sin(time * 3);
  c.save();
  c.translate(far.x + (body.x - 32 - far.x) * pack, far.y + (body.y - 71 - far.y) * pack);
  c.rotate(.33 + sway + .19 * a.flight - .92 * pack);
  c.scale(.168, .168);
  c.translate(-962, -1092);
  c.beginPath();
  c.moveTo(856, 794);
  c.lineTo(1061, 794);
  c.lineTo(1095, 766);
  c.lineTo(1215, 766);
  c.lineTo(1215, 1254);
  c.lineTo(856, 1254);
  c.closePath();
  c.clip();
  c.drawImage(image, 856, 766, 359, 488, 856, 766, 359, 488);
  glow(c, 1113, 918, 64 + charge * 76, .26 + charge * .65);
  c.restore();
}
function face(c, image, open, charge) {
  // Separate the beard and lower teeth at the lip seam. Everything above
  // that line follows the skull, while the jaw rotates about the cheek.
  c.beginPath();
  c.moveTo(54, 0);
  c.lineTo(610, 0);
  c.lineTo(610, 389);
  c.lineTo(502, 411);
  c.lineTo(500, 454);
  c.lineTo(340, 454);
  c.lineTo(320, 401);
  c.lineTo(54, 401);
  c.closePath();
  c.clip();
  c.drawImage(image, 54, 0, 556, 454, 54, 0, 556, 454);
  if (open > .01) {
    const chin = new Path2D('M386 276 Q422 272 485 280 L494 300 Q474 353 421 390 L378 323 Z');
    c.fillStyle = '#3b1026';
    c.beginPath();
    c.moveTo(386, 275);
    c.quadraticCurveTo(420, 272, 485, 278);
    c.lineTo(484 - 8 * open, 291 + 38 * open);
    c.lineTo(382, 301 + 9 * open);
    c.closePath();
    c.fill();
    c.fillStyle = '#dc3458';
    c.beginPath();
    c.ellipse(423, 288 + 20 * open, 30 * open, 11 * open, .22, 0, Math.PI * 2);
    c.fill();
    c.save();
    c.translate(383,276);
    c.rotate(open * .44);
    c.translate(-383,-276);
    c.clip(chin);
    c.drawImage(image, 370, 270, 130, 122, 370, 270, 130, 122);
    c.restore();
  }
  glow(c, 402, 181, 25 + 36 * charge, .46 + .5 * charge);
  glow(c, 481, 195, 15 + 21 * charge, .42 + .4 * charge);
}
export function drawAxel(c, a, time, reduced, image, s) {
  if (!image?.naturalWidth) return;
  const { limbs, body, root, jaw } = animatedPose(a, 'cinderjaw', time, reduced);
  const roar = Math.sin(Math.PI * a.roar);
  const power = s?.cast?.monster === 'axel' ? s.ultimate : 0;
  const charge = Math.max(roar * .58, Math.sin(Math.PI * power));
  const far = shadedSheet(image);
  const leap = a.flight * (1 - a.slamDrive);
  c.save();
  c.translate(root.x, root.y);
  c.rotate(root.angle);
  c.translate(0, 66);
  charm(c, a, image, body, limbs[0].arm.end, time, reduced, charge);
  leg(c, far, limbs[0], -.45 * leap);
  arm(c, far, limbs[0].arm, charge);
  leg(c, image, limbs[1], .54 * leap);
  c.save();
  c.translate(body.x, body.y - 66);
  c.rotate(body.tilt);
  c.drawImage(image, 698, 0, 459, 414, -38, -53, 78, 69);
  c.restore();

  if (jaw) arm(c, image, limbs[1].arm, charge);
  c.save();
  c.translate(body.x, body.y - 66);
  c.rotate(body.tilt);
  c.translate(8, -42);
  const bounce = reduced ? 0 : .052 * a.walk * Math.sin(2 * a.stride) + .018 * Math.cos(time * 3);
  c.rotate(bounce - .23 * roar + .075 * Math.sin(Math.PI * a.land) + .12 * jaw);
  c.scale(.169, .169);
  c.translate(-281, -326);
  face(c, image, Math.max(jaw, roar), charge);
  c.restore();
  if (!jaw) arm(c, image, limbs[1].arm, charge);
  c.restore();
}
