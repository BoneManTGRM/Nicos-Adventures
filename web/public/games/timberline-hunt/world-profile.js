'use strict';

const WorldHuntProfile = (() => {
  let player;
  try {
    const world = JSON.parse(localStorage.getItem('nicos-world-local-save-v4'));
    player = world?.profiles?.find(p => p.id === world.activeProfileId);
  } catch { /* Guest play also works with browser storage disabled. */ }
  const spanish = /^es(-|$)/i.test(new URLSearchParams(location.search).get('lang') || player?.language || 'en');
  if (spanish && !window.NicoLocale) {
    document.getElementById('arcade-return').textContent = '‹ Volver a la sala de juegos de Nico';
  }
  function key(name) {
    const guest = 'nicos-world.' + name;
    if (!player) return guest;
    const personal = guest + '.' + player.id;
    try {
      const saved = localStorage.getItem(guest);
      if (saved !== null && localStorage.getItem(personal) === null) {
        localStorage.setItem(personal, saved);
        localStorage.removeItem(guest);
      }
    } catch { /* The game handles unavailable storage on its own. */ }
    return personal;
  }
  // Keep the original labels available to switch both ways during a trip.
  function t(en, es) {
    if (!window.NicoLocale) return spanish ? es : en;
    if (Array.isArray(en)) {
      window.NicoLocale.add(Object.fromEntries(en.map((label,i) => [label, es[i]])));
    } else if (typeof en === 'string') window.NicoLocale.add({[en]:es});
    return en;
  }
  // Postcards, plaques and records follow the game even on a phone set to another locale.
  const format = {month:'short',day:'numeric',year:'numeric'};
  const enDate = new Intl.DateTimeFormat('en-US', format), esDate = new Intl.DateTimeFormat('es-MX', format);
  function date(timestamp) {
    const when = new Date(timestamp);
    if (!Number.isFinite(when.getTime())) return '—';
    return t(enDate.format(when), esDate.format(when));
  }
  return { key, t, date };
})();
