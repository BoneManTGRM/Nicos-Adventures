import { advance, care } from './pet.mjs';
import { journey, grantWish } from './expeditions.mjs';

export const foods = [
  ['Moon berry', 'Baya lunar', 0, 26],
  ['Blueberries', 'Arándanos', 4, 18],
  ['Star cookie', 'Galleta estrella', 5, 15],
  ['Cloud shake', 'Batido de nube', 6, 22],
  ['Cupcake', 'Pastelito', 7, 30],
];
export const objects = [
  ['Lotus', 'Loto', 0],
  ['Duck', 'Patito', 3],
  ['Lantern', 'Farol', 5],
  ['Pearl shell', 'Concha', 6],
  ['Ice palace', 'Palacio', 12],
  ['Toadstool', 'Casita', 10],
  ['Sailboat', 'Velero', 8],
  ['Prince Pip', 'Príncipe Pip', 15],
];
export const milestones = [0, 8, 22, 45, 80, 120];
export const roles = [
  ['Hatchling', 'Cría'],
  ['Swimmer', 'Nadador'],
  ['Guardian', 'Guardián'],
  ['Moon dancer', 'Danzante lunar'],
  ['Star keeper', 'Guardián estelar'],
  ['Aurora spirit', 'Espíritu de aurora'],
];
export const traits = [
  ['Snuggly', 'Cariñoso'],
  ['Playful', 'Juguetón'],
  ['Explorer', 'Explorador'],
];
const num = (n, max = 9999999) => (Number.isInteger(n) && n >= 0 ? Math.min(n, max) : 0);
export function dayOf(now) {
  const d = new Date(now);
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
}
export function level(p) {
  return milestones.filter((n) => p.bond >= n).length - 1;
}
export function favorite(p) {
  return Math.abs(Math.floor(p.born / 11)) % foods.length;
}
export function life(p) {
  const v = p?.life,
    owned = num(v?.owned, 255) | 1;
  const slots = [0, 1, 2].map((_, i) => num(v?.slots?.[i], 8));
  return {
    day: num(v?.day),
    days: num(v?.days),
    tasks: num(v?.tasks, 7),
    tastes: num(v?.tastes, 31),
    affection: num(v?.affection),
    games: num(v?.games),
    trips: num(v?.trips),
    best: num(v?.best, 1000),
    owned,
    slots: slots.map((id, i) => (id && owned & (1 << (id - 1)) && slots.indexOf(id) === i ? id : 0)),
  };
}
export function trait(p) {
  const v = life(p),
    scores = [v.affection, v.games, v.trips * 2];
  const first = ['coral', 'mint', 'violet'].indexOf(p.color);
  return [first, (first + 1) % 3, (first + 2) % 3].reduce((a, b) => (scores[a] >= scores[b] ? a : b));
}
export function today(p, now) {
  const v = life(p);
  const day = Math.max(v.day, dayOf(now));
  return { day, mask: v.day === day ? v.tasks : 0 };
}
// Three different kinds of attention, in any order. No penalties for days away.
export function record(p, action, now, extra = 0) {
  const v = life(p),
    { day, mask } = today(p, now);
  const bit = action === 'love' ? 1 : ['fireflies', 'bubbles', 'trip'].includes(action) ? 4 : 2;
  const first = !(mask & bit);
  if (v.day !== day) v.days++;
  v.day = day;
  v.tasks = mask | bit;
  if (action === 'feed') v.tastes |= 1 << extra;
  if (action === 'bubbles') v.best = Math.max(v.best, extra);
  if (action === 'trip') v.trips++;
  else if (bit === 4) v.games++;
  else if (action === 'love' && first) v.affection++;
  else if (bit === 2) v.affection++;
  const daily = first && v.tasks === 7;
  const wish = grantWish(p, action);
  const next = wish || p;
  const j = journey(next);
  const pearls = (daily ? 5 : 0) + (action === 'bubbles' ? (extra >= 80 ? 3 : 2) : 0);
  if (pearls) j.pearls = Math.min(99999, j.pearls + pearls);
  return {
    pet: {
      ...next,
      life: v,
      journey: j,
      bond: next.bond + (action === 'love' && first ? 1 : 0) + (daily ? 2 : 0),
    },
    daily,
    wish: !!wish,
  };
}
export function tend(current, action, now, extra = 0) {
  if (!current) return null;
  const p = advance(current, now);
  if (p.sleeping && action !== 'nap' && action !== 'dream') return { pet: p, note: 'asleep' };
  if (action === 'dream') {
    if (!p.sleeping) return null;
    return { pet: { ...p, energy: 100, sleeping: false }, note: 'dreamed' };
  }
  if (action === 'love') {
    return { pet: { ...p, joy: Math.min(100, p.joy + 4) }, note: 'wave' };
  }
  if (action === 'feed') {
    if (!foods[extra] || p.belly > 96) return { pet: p, note: 'full' };
    const liked = extra === favorite(p);
    return {
      pet: {
        ...p,
        belly: Math.min(100, p.belly + foods[extra][3]),
        joy: Math.min(100, p.joy + (liked ? 12 : 3)),
        bond: p.bond + (liked ? 2 : 1),
      },
      note: liked ? 'favorite' : 'fed',
    };
  }
  if (action === 'bubbles' || action === 'fireflies') {
    const round = care(p, 'play', now);
    return { ...round, note: action === 'bubbles' ? 'popped' : 'played' };
  }
  return care(p, action, now);
}
// Amounts are checked again under the same storage lock used by expeditions.
export function decorate(p, item, slot) {
  if (!Number.isInteger(item) || !objects[item] || !Number.isInteger(slot) || slot < 0 || slot > 2)
    return null;
  const v = life(p),
    j = journey(p),
    bit = 1 << item;
  if (!(v.owned & bit)) {
    const cost = objects[item][2];
    if (cost > j.pearls) return null;
    j.pearls -= cost;
    v.owned |= bit;
  }
  const active = v.slots[slot] === item + 1;
  v.slots = v.slots.map((id) => (id === item + 1 ? 0 : id));
  v.slots[slot] = active ? 0 : item + 1;
  return { ...p, life: v, journey: j };
}
