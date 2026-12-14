// Geocentric classroom estimates, not rise/set times. Angles below are in degrees.
// Short series from J. Meeus, Astronomical Algorithms (2nd ed.), chs. 25, 47–48.
// Phase definitions and check data: https://aa.usno.navy.mil/data/MoonFraction
// https://aa.usno.navy.mil/data/MoonPhases
const radians = Math.PI / 180;
const sin = (degrees: number) => Math.sin(degrees * radians);
const cos = (degrees: number) => Math.cos(degrees * radians);
const j2000 = Date.UTC(2000, 0, 1, 12);

export function moonAt(ms: number) {
  // About a minute separates dynamical time and UTC in the modern era.
  const t = (ms + 69000 - j2000) / (36525 * 86400000);
  const d = 297.8501921 + 445267.1114034*t - .0018819*t*t; // mean elongation
  const sun = 357.5291092 + 35999.0502909*t - .0001536*t*t;
  const moon = 134.9633964 + 477198.8675055*t + .0087414*t*t;
  const f = 93.272095 + 483202.0175233*t - .0036539*t*t; // argument of latitude
  const e = 1 - .002516*t - .0000074*t*t;
  const sunOffset = (1.914602 - .004817*t)*sin(sun) + .019993*sin(2*sun) + .000289*sin(3*sun);
  const moonOffset =
    6.288774*sin(moon) + 1.274027*sin(2*d-moon) + .658314*sin(2*d) +
    .213618*sin(2*moon) - .185116*e*sin(sun) - .114332*sin(2*f) +
    .058793*sin(2*d-2*moon) + .057066*e*sin(2*d-sun-moon) +
    .053322*sin(2*d+moon) + .045758*e*sin(2*d-sun) - .040923*e*sin(sun-moon) -
    .034720*sin(d) - .030383*e*sin(sun+moon) + .015327*sin(2*d-2*f) -
    .012528*sin(moon+2*f) + .010980*sin(moon-2*f) + .010675*sin(4*d-moon) +
    .010034*sin(3*moon) + .008548*sin(4*d-2*moon) - .007888*e*sin(2*d+sun-moon);
  const angle = (((d + moonOffset - sunOffset + .0057) % 360) + 360) % 360;
  const lat = 5.128122*sin(f) + .280602*sin(moon+f) + .277693*sin(moon-f) + .173237*sin(2*d-f);
  const separation = cos(angle) * cos(lat);
  // Account for the finite Earth–Sun distance using the mean distance ratio.
  const ratio = 384400 / 149597871;
  const fraction = .5 * (1 + (ratio - separation) / Math.sqrt(1 - 2*ratio*separation + ratio*ratio));
  return { fraction, angle };
}

// A primary phase belongs to the civil day it occurs, even around midnight.
// The drawing shows local noon. Calendar dates use the device time zone, including DST.
export function moonDay(year: number, month: number, day: number) {
  const date = new Date(year, month, day, 12);
  const { angle, fraction } = moonAt(+date);
  const quarter = (n: number) => Math.floor(moonAt(+new Date(year, month, n)).angle / 90);
  const start = quarter(day);
  const end = quarter(day + 1);
  return { date, phase: start === end ? start * 2 + 1 : end * 2, fraction, waxing: angle < 180 };
}

export const monthLength = (year: number, month: number) => new Date(year, month + 1, 0, 12).getDate();

export function moveMonth(date: Date, by: number) {
  const year = date.getFullYear();
  const month = date.getMonth() + by;
  return new Date(year, month, Math.min(date.getDate(), monthLength(year, month)), 12);
}

export function idealPhase(phase: number) {
  return { phase, fraction: (1 - cos(phase * 45)) / 2, waxing: phase < 4 };
}
