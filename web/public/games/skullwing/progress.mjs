import { skins } from './hunt.mjs';
const value = (x, max = 1e9) => (Number.isFinite(x) ? Math.max(0, Math.min(max, Math.floor(x))) : 0);
export function career(raw) {
  const medals = Array.from({ length: 18 }, (_, i) => value(raw?.medals?.[i], 3));
  const total = medals.reduce((a, b) => a + b, 0),
    skin = value(raw?.skin, skins.length - 1);
  return { medals, total, skin: total >= skins[skin][3] ? skin : 0 };
}
export function objectives(s) {
  const clear = s.outcome === 'clear';
  if (s.hunt)
    return [
      [clear, 'Win', 'Gana'],
      [
        s.hunt.life >= Math.ceil(s.hunt.maxLife / 2),
        'Keep half your hearts',
        'Conserva la mitad de tu vida',
        s.hunt.life + '/' + s.hunt.maxLife,
      ],
      [s.time <= 30, 'Finish in 30s', 'Vence en 30 s', s.time.toFixed(1) + 's'],
    ];
  const wrecks = s.wrecks.car + s.wrecks.police + s.wrecks.tank;
  return [
    [clear, 'Clear the city', 'Despeja la ciudad', s.cleared + '/' + s.buildings.length],
    [s.maxCombo >= 3, 'Chain 3 towers', 'Encadena 3 torres', '×' + s.maxCombo],
    [wrecks >= 4, 'Wreck 4 vehicles', 'Destroza 4 vehículos', String(wrecks)],
  ];
}
export function grade(s) {
  return s.outcome === 'clear' ? objectives(s).filter((row) => row[0]).length : 0;
}
export function award(data, s) {
  const i = s.district + (s.hunt ? 9 : 0),
    old = data.total;
  const n = grade(s);
  data.total += Math.max(0, n - data.medals[i]);
  data.medals[i] = Math.max(n, data.medals[i]);
  return skins.findIndex((row) => row[3] > old && row[3] <= data.total);
}
