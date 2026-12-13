export const titanFighters = ['cinderjaw', 'frostfang', 'voidveil'];
export const challengers = ['axel', 'crocwing', 'pip', 'nico'];
export const fighters = ['skullwing', 'nacho', 'gingerbread', ...titanFighters, ...challengers];
export const isFighter = value => fighters.includes(value);

// Distinct rigs share reach and carry positions with the same body type.
export function bodyType(id) {
  if (id === 'crocwing') return 'frostfang';
  if (id === 'axel' || id === 'pip') return 'cinderjaw';
  return id;
}

const sheets = new Map();
export function challengerImage(id, retry = false) {
  if ((id !== 'nico-ninja' && !challengers.includes(id)) || typeof Image !== 'function') return null;
  let image = sheets.get(id);
  if (!image || (retry && image.complete && !image.naturalWidth)) {
    image = new Image();
    image.decoding = 'async';
    image.src = new URL('./' + id + '.webp', import.meta.url).href;
    sheets.set(id, image);
  }
  return image;
}
