// A set of slice indices lets a student shade any pieces, not just an initial arc.
export type Pizza = { pieces: number; filled: number[] };
export function pizza(n: number, pieces: number): Pizza {
  return { pieces, filled: Array.from({length: n}, (_, i) => i) };
}
export function toggleSlice(p: Pizza, i: number): Pizza {
  return { ...p, filled: p.filled.includes(i) ? p.filled.filter(slice => slice !== i) : [...p.filled, i] };
}
export function changeAmount(p: Pizza, by: number): Pizza {
  if (by < 0) return { ...p, filled: p.filled.slice(0, -1) };
  for (let i = 0; i < p.pieces; i++) if (!p.filled.includes(i)) return toggleSlice(p, i);
  return p;
}
export function compare(a: Pizza, b: Pizza) {
  const diff = a.filled.length * b.pieces - b.filled.length * a.pieces;
  return diff === 0 ? "=" : diff > 0 ? ">" : "<";
}

export const matches = [
  [1,2,4], [1,3,6], [3,4,8], [2,3,9], [2,5,10], [5,6,12], [2,4,6], [4,6,3], [3,9,12], [2,8,4],
];
export const comparisons = [
  [1,3,1,2], [3,4,2,4], [2,6,1,3], [2,5,3,5], [3,6,5,10], [2,3,3,8], [3,4,7,8], [5,6,5,8],
];

export const units = [100,10,1];
export function digits(n: number) {
  return units.map(unit => Math.floor(n / unit) % 10);
}
export function regroup(n: number, by: number) {
  // Indicate the largest exchange that just happened. 99 + 1 exchanges twice.
  if (Math.abs(by) < 100 && Math.floor(n / 100) !== Math.floor((n + by) / 100)) return 100;
  if (Math.abs(by) < 10 && Math.floor(n / 10) !== Math.floor((n + by) / 10)) return 10;
  return 0;
}
export const buildTasks = [124, 307, 83, 250, 501, 99, 400, 712, 630, 909, 100, 55];
export const arrayTasks = [[3,4], [2,5], [5,3], [4,4], [6,2], [5,5], [3,9], [4,6], [7,5], [8,4], [10,9], [12,6]];
