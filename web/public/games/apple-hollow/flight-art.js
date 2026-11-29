(() => {
  'use strict';
  const ready = new Map();
  if (typeof Image === 'function') {
    for (const type of ['apple', 'gold', 'thorn', 'home']) {
      const image = new Image();
      image.decoding = 'async';
      image.onload = () => { if (image.naturalWidth) ready.set(type, image); };
      image.src = 'assets/pickup-' + type + '.webp';
    }
  }
  window.HollowFlightArt = { get(type) { return ready.get(type) || null; } };
})();
