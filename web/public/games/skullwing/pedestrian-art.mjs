import {crowdFrames} from './monster-frames.mjs';
const atlas=typeof Image==='function'?new Image():null;
if(atlas)atlas.src=new URL('./street-people.webp',import.meta.url).href;
// All four painted neighbors have two running strides and one startled pose.
const personHeight = 18;
const outfits = [
  ['#408b82','#285e5a','#ba8058','#303853'],
  ['#eaa344','#ad5d32','#d6a16e','#3d5068'],
  ['#c14964','#88384d','#be876b','#674153'],
  ['#52825f','#345544','#be8968','#79573b']
];

// Every pose is measured from the soles. Facing is relative to the caller's
// canvas, which may already be mirrored underneath the monster's hand.
export function drawPerson(c, p, stride, pose = 'run', facing = p.dir) {
  const style = p.style % outfits.length;
  const running = pose === 'run', alert = pose === 'alert';
  const gait = running ? Math.sin(stride) : 0;
  if (atlas?.complete && atlas.naturalWidth) {
    const row = alert ? 2 : running && gait >= 0 ? 0 : 1;
    const [x,y,w,h] = crowdFrames[row * outfits.length + style];
    const width = w * personHeight / h;
    c.save(); c.scale(facing,1);
    if (running) {
      c.translate(0, -Math.abs(Math.cos(stride)) * (p.panic ? .75 : .32));
      c.rotate(gait * (p.panic ? .038 : .018));
    }
    c.drawImage(atlas,x,y,w,h,-width/2,-personHeight,width,personHeight);
    c.restore(); return;
  }
  const [shirt, shade, skin, pants] = outfits[style];
  c.save(); c.scale(facing * personHeight / 20,personHeight / 20);
  c.lineCap = 'round'; c.lineJoin = 'round';
  function limb(x, y, kneeX, kneeY, tipX, tipY, color, width) {
    c.beginPath(); c.moveTo(x,y); c.lineTo(kneeX,kneeY); c.lineTo(tipX,tipY);
    c.strokeStyle = '#1b2034'; c.lineWidth = width + 1.5; c.stroke();
    c.strokeStyle = color; c.lineWidth = width; c.stroke();
  }
  for (const side of [-1,1]) {
    const swing = side * gait;
    limb(side, -7.6, side + swing * 1.7, -4.3, side + swing * 3.6,
      -.4 - Math.max(0,-swing) * 1.8, pants, 2);
  }
  c.fillStyle = '#202539'; c.fillRect(-3,-14,6.4,7.4);
  c.fillStyle = shade; c.fillRect(-2.5,-13.8,5.6,6.2);
  c.fillStyle = shirt; c.fillRect(-1.7,-13.5,4.7,5.1);
  c.fillStyle = skin; c.fillRect(-1,-15,2.3,2);
  for (const side of [-1,1]) {
    const swing = side * gait;
    limb(side * 2, -12.7, side * (alert ? 4.4 : 2.7) + swing, alert ? -14 : -10.5,
      side * (alert ? 5.2 : 2.5) + swing * 2, alert ? -16.3 + swing * 2 : -9.5 - swing * 1.3, skin, 1.35);
  }
  c.fillStyle = '#292133'; c.fillRect(-2.5,-19,5.9,5.5);
  c.fillStyle = skin; c.fillRect(-1.6,-18,4.3,3.7);
  c.fillStyle = style % 2 ? '#543944' : '#352f41'; c.fillRect(-2.5,-19.3,5.4,1.9);
  if (style === 1 || style === 3) { c.fillStyle = shirt; c.fillRect(-3,-19.8,5.6,2); c.fillRect(-2,-18.5,6.2,1); }
  c.restore();
}

export function drawStreetPeople(c, people, target, camera, width, time, reduced) {
  for (const p of people) {
    if (!p.onStreet || p.x < camera - 15 || p.x > camera + width + 15) continue;
    c.save(); c.translate(p.x, 3);
    c.fillStyle = '#17172766'; c.beginPath(); c.ellipse(0,0,4.7,1.2,0,0,Math.PI*2); c.fill();
    drawPerson(c,p,p.stride);
    if (p === target) {
      c.translate(0, -personHeight - 4 + (reduced ? 0 : Math.sin(time * 5)));
      c.beginPath(); c.moveTo(-3.5,-2); c.lineTo(0,1.5); c.lineTo(3.5,-2);
      c.lineCap = 'round'; c.lineJoin = 'round';
      c.strokeStyle = '#302b45'; c.lineWidth = 4; c.stroke();
      c.strokeStyle = '#ffe47d'; c.lineWidth = 2; c.stroke();
    }
    c.restore();
  }
}
