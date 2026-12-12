// Low resolution skyline tiles are baked once per viewport, beneath the articulated cast.
const skies = [
  ['#14104c', '#892cb0', '#ff5781', '#ffb05d'],
  ['#331550', '#d63763', '#fb7355', '#ffe183'],
  ['#141663', '#276cdc', '#5ee1fc', '#fff2b4'],
  ['#290e49', '#87204f', '#f84826', '#ffbb2c'],
  ['#230f54', '#802092', '#ef4d99', '#ffd7a5'],
  ['#112256', '#077e9c', '#77c1aa', '#ffe765'],
  ['#131952', '#454fd6', '#ff68a8', '#ffde79'],
  ['#1f1647', '#157575', '#3fe5ab', '#c0f399'],
  ['#08062a', '#271781', '#6236bf', '#f874e3'],
];
let sky;
function skyline(district, w, h) {
  const palette = skies[district],
    cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const c = cv.getContext('2d'),
    g = c.createLinearGradient(0, 0, 0, h);
  palette.forEach((color, i) => g.addColorStop(i * 0.3, color));
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  const rect = (x, y, width, height, color) => {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), width, height);
  };
  let seed = 827 + district * 12345;
  function r(n) {
    seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
    return Math.floor(((seed >>> 0) / 4294967296) * n);
  }
  for (let i = 0; i < w / 3; i++) {
    const x = r(w),
      y = r(h * 0.45);
    rect(x, y, 1, 1, '#fff9e2');
    if (i % 11 === 0) {
      rect(x - 1, y, 3, 1, '#ffffff98');
      rect(x, y - 1, 1, 3, '#ffffff98');
    }
  }
  const cx = Math.floor(w * (district % 2 ? 0.32 : 0.69)),
    cy = Math.floor(h * 0.31),
    rad = Math.max(12, Math.round(Math.min(w * 0.12, h * 0.18)));
  const sun = c.createLinearGradient(0, cy - rad, 0, cy + rad);
  sun.addColorStop(0, '#fffbc0');
  sun.addColorStop(0.57, '#ffbd42');
  sun.addColorStop(1, '#ff6380');
  for (let y = -rad; y < rad; y++) {
    if ((y > 0 && y % 5 === 0) || (y > rad * 0.6 && y % 5 === 1)) continue;
    const x = Math.round(Math.sqrt(rad * rad - y * y));
    rect(cx - x, cy + y, x * 2, 1, sun);
  }
  for (let i = 0; i < 19; i++) {
    const x = r(w + 44) - 22,
      y = r(h * 0.38) + h * 0.23;
    rect(x, y, r(60) + 9, 1, '#ffcfb155');
    rect(x + 8, y - 1, 15, 1, '#ffdeac47');
  }
  for (let layer = 0; layer < 3; layer++) {
    const color = ['#49236370', '#301c5aca', '#171342'][layer];
    for (let x = -3; x < w;) {
      const size = 6 + r(15),
        top = Math.floor(h * (0.4 + layer * 0.14) + r(h * 0.24));
      rect(x, top, size, h - top, color);
      if (r(3) === 0) {
        rect(x + 2, top - 4, size - 4, 4, color);
        rect(x + 4, top - 11, 1, 7, color);
        rect(x + 4, top - 12, 1, 1, '#ff8756');
      }
      for (let col = x + 1; col < x + size - 2; col += 3)
        for (let y = top + 2; y < h - 1; y += 4) {
          if (r(10) > 6) rect(col, y, 2, 1, r(3) ? '#ffaf8f80' : '#7ff5ffb0');
        }
      x += size + r(4);
    }
  }
  return cv;
}
export function blockSky(c, v, zoom) {
  const w = Math.round((v.width * zoom) / 2.1),
    h = Math.round((v.ground * zoom) / 2.1);
  const k = [v.district, w, h].join('-');
  if (sky?.k !== k) sky = { k, cv: skyline(v.district, w, h) };
  c.save();
  c.imageSmoothingEnabled = false;
  c.drawImage(sky.cv, -6, -6, v.width + 12, v.ground + 12);
  c.restore();
}
const art = {
  burger: [
    '...oooooo...',
    '..oyyyyyyo..',
    '.oyywywyyyo.',
    'oyyyyyyyyyyo',
    'oggggggggggo',
    '.rrrrrrrrrr.',
    'oddyyddddddo',
    'odddyydddddo',
    '.oyyyyyyyyo.',
    '..oooooooo..',
  ],
  gem: [
    '...cccccc...',
    '..cwwwwwwc..',
    '.cwwcwwcbbc.',
    'cwwcwwwwcbbc',
    'cbbccccccbbc',
    '.cbbcwwcbbc.',
    '..cbbccbbc..',
    '...cbbbbc...',
    '....cbbc....',
    '.....cc.....',
  ],
  zap: [
    '....rrrr....',
    '...rrwwrr...',
    '..rrwwwrrr..',
    '.rrrwwrrrrr.',
    'rrrwwwwwwrrr',
    'rrrwwwwwwrrr',
    '.rrrrrwwrrr.',
    '..rrrwwrrr..',
    '...rrwrrr...',
    '....rrrr....',
  ],
};
const colors = {
  o: '#db6526',
  w: '#ffffea',
  y: '#ffce3e',
  d: '#94351a',
  r: '#ff3453',
  c: '#40fbff',
  b: '#2e74ff',
  g: '#8ef334',
};
const frames = { burger: '#ffe450', gem: '#65fcff', zap: '#ff496c' };
export function drawPrizes(c, b, t) {
  const hp = b.hp / b.maxHp;
  c.fillStyle = '#12112a';
  c.fillRect(-b.w / 2 + 3, -b.h + 4, b.w - 6, 10);
  c.fillStyle = hp < 0.25 ? '#ff385a' : hp < 0.5 ? '#ffb73a' : '#6effaf';
  c.fillRect(-b.w / 2 + 5, -b.h + 6, (b.w - 10) * hp, 6);
  for (const p of b.pickups) {
    const x = -20,
      y = -p.y - 18;
    c.fillStyle = '#110e2d';
    c.fillRect(x - 2, y - 2, 44, 40);
    if (p.used) continue;
    c.fillStyle = frames[p.type];
    c.fillRect(x, y, 40, 36);
    c.fillStyle = '#191132';
    c.fillRect(x + 2, y + 2, 36, 32);
    const bob = Math.round(Math.sin(t * 5 + b.x) * 1.5);
    art[p.type].forEach((row, j) => {
      for (let i = 0; i < row.length; i++)
        if (row[i] !== '.') {
          c.fillStyle = colors[row[i]];
          c.fillRect(x + 5 + i * 2.5, y + 5 + j * 2.5 + bob, 2.7, 2.7);
        }
    });
  }
}
export function playerTag(c, a, index) {
  const x = a.x,
    y = -a.y - 171;
  c.fillStyle = index === 1 ? '#6ef6ff' : '#ffda54';
  c.fillRect(x - 22, y - 16, 44, 22);
  c.beginPath();
  c.moveTo(x - 7, y + 6);
  c.lineTo(x, y + 13);
  c.lineTo(x + 7, y + 6);
  c.fill();
  c.fillStyle = '#17132c';
  c.textAlign = 'center';
  c.font = '14px Block,monospace';
  c.fillText('P' + index, x, y + 2);
}
