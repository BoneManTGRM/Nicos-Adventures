import type {Drive} from './save';

type Position = Pick<Drive, 'x' | 'y' | 'a' | 't'>;
type StandTest = 'rev' | 'bounce' | undefined;

// Visual samples only. Never write an interpolated pose into physics or a checkpoint.
export function truckFrame(from: Position, to: Drive, fraction: number): Drive {
  const k = Math.min(1, Math.max(0, fraction));
  if (k === 1) return to;
  const turn = to.a - from.a;
  return {
    ...to,
    x: from.x + (to.x - from.x) * k,
    y: from.y + (to.y - from.y) * k,
    a: from.a + Math.atan2(Math.sin(turn), Math.cos(turn)) * k,
    t: from.t + (to.t - from.t) * k,
  };
}

export function standMotion(test: StandTest, age: number, spring: number, damping: number, reduced: boolean) {
  if (reduced) return {rev: 0, compression: 0, pitch: 0};
  const t = Math.max(0, age);
  const fade = Math.min(1, Math.max(0, (1.65 - t) / .3));
  const rev = test === 'rev' ? Math.sin(Math.PI * Math.min(1, t / 1.55)) ** 2 : 0;
  const bounce = test === 'bounce'
    ? Math.sin(t * 16 * Math.sqrt(spring)) * Math.exp(-t * 2.6 * damping) * fade / Math.sqrt(spring)
    : 0;
  return {
    rev,
    compression: bounce * 14 + Math.sin(t * 38) * rev * 1.2,
    pitch: bounce * .045 - rev * .062,
  };
}
