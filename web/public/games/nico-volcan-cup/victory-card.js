// A collectible still is separate from the live match. The cameo in each
// illustration is fixed, while the live arena always shows the two players.
import { signatures } from './signatures.js';
import { poly, star } from './sig-art.js';

export function drawVictoryCard(canvas, image, id, name, es) {
  const c=canvas.getContext('2d');
  const { names, palette }=signatures[id];
  const accent=palette[2], night='#0b0a26';
  c.save();
  c.setTransform(canvas.width/1600,0,0,canvas.height/900,0,0);
  c.drawImage(image,0,0,1600,900);
  // Keep the skyline, faces and power free of type. The same illustration
  // carries both languages, using a separate live arcade ribbon at its foot.
  const shade=c.createLinearGradient(0,640,0,900);
  shade.addColorStop(0,'#07092000');
  shade.addColorStop(1,'#060622bb');
  c.fillStyle=shade;
  c.fillRect(0,640,1600,260);
  c.translate(0,786);
  c.transform(1,-.009,-.20,1,0,0);
  poly(c,night,-90,-35,996,-40,945,113,-90,124);
  poly(c,accent,-80,-35,1015,-43,945,-21,-80,-23);
  poly(c,accent,18,-16,35,-16,35,100,18,100);
  poly(c,accent,953,-5,974,-5,974,105,953,105);
  poly(c,accent,988,-5,1000,-5,1000,105,988,105);
  const metal=c.createLinearGradient(0,-14,0,111);
  metal.addColorStop(0,'#fff8b6');metal.addColorStop(.32,'#ffe335');metal.addColorStop(1,'#ffac16');
  poly(c,night,1012,-14,1680,-16,1680,125,989,121);
  poly(c,metal,1024,-5,1690,-8,1690,104,1024,105);
  c.fillStyle='#fffdf4';
  c.textBaseline='middle';c.textAlign='left';
  c.font='700 104px Dash,Impact,sans-serif';
  c.fillText(names[Number(es)].toUpperCase(),62,32,852);
  c.fillStyle=night;
  c.font='700 74px Dash,Impact,sans-serif';
  c.textAlign='center';
  c.fillText((es?'¡Gana '+name+'!':name+' wins!').toUpperCase(),1331,44,428);
  star(c,1079,46,25,night);
  star(c,1580,46,25,night);
  c.restore();
}
