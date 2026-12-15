// Fighter order matches the selection screen. Styles 0–2 are the three
// shared powers. Starting at 3 each style belongs to just one fighter.
import { nico, cody } from './sig-sky.js';
import { sara, mimi } from './sig-flame.js';
import { paco, jaguar } from './sig-wild.js';
import { nova, volcan } from './sig-cosmic.js';

const signature = (paint, en, es, palette, dash, jump, moves) =>
  ({paint, names:[en,es], palette,dash,jump,moves});
export const signatures = [
  signature(nico, 'Star Dragon', 'Dragón estelar', ['#130e45','#0455b9','#55f9ff','#ffdb38'],128,86,['punch','kick','special']),
  signature(cody, 'Thunder Titan', 'Titán del trueno', ['#080c34','#183fad','#56dfff','#e2ffff'],107,20,['guard','punch','special']),
  signature(sara, 'Solar Phoenix', 'Fénix solar', ['#240b37','#9c1954','#ff7cba','#ffd454'],120,116,['kick','jump','special']),
  signature(mimi, 'Comet Hearts', 'Corazones de luz', ['#290e42','#9e1844','#ff8c9f','#53fff6'],93,58,['punch','punch','special']),
  signature(paco, 'Axolotl Cyclone', 'Ciclón de ajolote', ['#041c3b','#027ca0','#53fff7','#ff92b0'],75,34,['guard','kick','special']),
  signature(jaguar, 'Jade Roar', 'Rugido de jade', ['#031d25','#008851','#75ffbd','#ffe55d'],143,133,['punch','jump','special']),
  signature(nova, 'Galaxy Spin', 'Giro galáctico', ['#0c0634','#532196','#c79aff','#51fff6'],103,112,['kick','punch','special']),
  signature(volcan, 'Magma Crown', 'Corona de magma', ['#230824','#9a1931','#ff9149','#ffdf35'],70,18,['punch','guard','special'])
];
export const signatureStyle = id => 3 + id;
export const signatureFor = style => signatures[style-3];
export const finaleDuration = (style,reduced) => reduced ? 1.6 : signatureFor(style) ? 4.9 : 3.8;

// Draw an actual frame of the power on the selection card. No duplicate
// thumbnail downloads and no moving animation until the math is solved.
export function paintPreview(canvas, id) {
  const c=canvas.getContext('2d');
  c.save();
  c.scale(canvas.width/960,canvas.height/585);
  c.translate(-135,6);
  signatures[id].paint(c,.84);
  c.restore();
}
