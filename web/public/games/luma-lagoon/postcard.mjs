import { destinations, journey, discoveries } from './expeditions.mjs';
import { life, roles, level } from './life.mjs';

async function load(src) {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
}

// Compose from local art so a blink or an active game never obscures a keepsake.
export async function postcard(canvas, p, lang, pose) {
  const j = journey(p),
    v = life(p),
    route = destinations[j.home - 1],
    es = Number(lang !== 'en');
  const [scene, pet, items, hats] = await Promise.all([
    load(route?.art || 'lagoon.webp'),
    load(p.color + '.webp'),
    load('charms.webp'),
    load('accessories.png'),
  ]);
  const place = route?.name[es] || ['Moonwater Cove', 'Bahía de la Luna'][es];
  canvas.width = 960;
  canvas.height = 920;
  const c = canvas.getContext('2d');
  c.fillStyle = '#fff3db';
  c.fillRect(0, 0, 960, 920);
  c.save();
  c.beginPath();
  c.roundRect(24, 24, 912, 718, 22);
  c.clip();
  const ratio = Math.max(912 / scene.width, 718 / scene.height);
  c.drawImage(
    scene,
    480 - (scene.width * ratio) / 2,
    383 - (scene.height * ratio) / 2,
    scene.width * ratio,
    scene.height * ratio,
  );
  for (const [i, id] of v.slots.entries()) {
    if (!id) continue;
    const cell = items.width / 4,
      n = id + 7;
    const [x, y, size] = [
      [40, 525, 180],
      [424, 279, 112],
      [739, 535, 180],
    ][i];
    c.drawImage(items, (n % 4) * cell, Math.floor(n / 4) * cell, cell, cell, x, y, size, size);
  }
  c.fillStyle = '#08325d66';
  c.strokeStyle = '#c9fff5c4';
  c.lineWidth = 4;
  c.beginPath();
  c.ellipse(480, 655, 164, 31, 0, 0, 2 * Math.PI);
  c.fill();
  c.stroke();
  const frame = pet.width / 6;
  c.drawImage(pet, pose * frame, 0, frame, pet.height, 230, 256, 500, 427);
  if (j.wear && pose !== 2 && pose !== 3)
    c.drawImage(hats, ((j.wear - 1) * hats.width) / 4, 0, hats.width / 4, hats.height, 490, 267, 145, 107);
  if (discoveries(j) === 12) {
    c.strokeStyle = '#ffedac';
    c.beginPath();
    c.ellipse(550, 278, 70, 17, 0, 0, Math.PI * 2);
    c.stroke();
  }
  c.fillStyle = '#20163aa8';
  c.beginPath();
  c.roundRect(53, 52, 300, 57, 28);
  c.fill();
  c.fillStyle = '#fff4cf';
  c.font = '800 36px Baloo, sans-serif';
  c.textAlign = 'center';
  c.fillText(es ? 'Laguna Luma' : 'Luma Lagoon', 203, 92, 263);
  c.restore();
  c.textAlign = 'left';
  c.fillStyle = '#392751';
  c.font = '800 65px Baloo, sans-serif';
  c.fillText(p.name, 52, 827, 620);
  c.font = '800 33px Nunito,sans-serif';
  c.fillStyle = '#78557c';
  c.fillText(place + '   ·   ' + roles[level(p)][es], 55, 876, 670);
  c.textAlign = 'right';
  c.font = '800 40px Baloo,sans-serif';
  c.fillText('♥ ' + p.bond, 906, 844, 182);
}
