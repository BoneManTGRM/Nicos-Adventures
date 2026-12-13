// English and Mexican Spanish for the standalone Nico's World games.
// Native bilingual games use preferred/choose. The older canvas games also
// register dictionaries so a language change can keep the current run alive.
(() => {
  'use strict';
  const worldKey = 'nicos-world-local-save-v4';
  const guestKey = 'nicos-world-guest-language';
  const normalize = value => /^es(?:-|$)/i.test(value) ? 'es-MX'
    : /^en(?:-|$)/i.test(value) ? 'en' : null;
  const player = world => Array.isArray(world?.profiles)
    ? world.profiles.find(p => p?.id === world.activeProfileId) : null;
  const query = normalize(new URLSearchParams(location.search).get('lang'));
  let owner, saved, carryLanguage = false;
  try {
    const profile = player(JSON.parse(localStorage.getItem(worldKey)));
    owner = profile?.id;
    saved = normalize(profile ? profile.language : localStorage.getItem(guestKey));
  } catch { carryLanguage = true; }
  const preferred = query || saved;
  let lang = preferred || normalize(navigator.language) || 'en';
  const labels = new Map(), patterns = [], cache = new Map();
  const originals = new WeakMap();
  let button, observer;
  const attributes = ['aria-label','aria-description','aria-valuetext','title','alt','placeholder'];
  const skip = 'script, style, textarea, [translate="no"], [data-nico-language]';

  function add(dictionary, rules = []) {
    for (const [key, value] of Object.entries(dictionary)) labels.set(key.trim().replace(/\s+/g,' '),value);
    patterns.push(...rules);
    cache.clear();
  }
  function text(input) {
    if (lang !== 'es-MX' || typeof input !== 'string' || !/[a-z]/i.test(input)) return input;
    const raw = input.trim(), key = raw.replace(/\s+/g,' ');
    let value = labels.get(key) ?? cache.get(key);
    if (value === undefined) {
      value = key;
      for (const [pattern, translation] of patterns) {
        if (!pattern.test(key)) continue;
        value = key.replace(pattern, translation);
        break;
      }
      if (cache.size >= 1800) cache.clear();
      cache.set(key, value);
    }
    return value === key ? input : input.replace(raw, () => value);
  }

  // Remember the English source separately. Game logic can replace a counter,
  // hint or whole screen at any time. Never serialize translated markup.
  function render(node, name) {
    const current = name ? node.getAttribute(name) : node.data;
    if (!current) return;
    let record = originals.get(node);
    const old = record?.[name];
    const source = old && old.output === current ? old.source : current;
    const output = text(source);
    if (output === current) {
      if (old && output !== old.output) delete record[name];
      return;
    }
    if (!record) originals.set(node, record = Object.create(null));
    record[name] = { source, output };
    if (name) node.setAttribute(name, output);
    else node.data = output;
  }
  function walk(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      if (!node.parentElement?.closest(skip)) render(node, '');
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE || node.matches(skip)) return;
    if (node.tagName === 'OPTION' && !node.hasAttribute('value')) node.value = node.textContent;
    for (const attr of attributes) if (node.hasAttribute(attr)) render(node, attr);
    for (const child of node.childNodes) walk(child);
  }
  function refresh() {
    document.documentElement.lang = lang;
    if (!button) return;
    const spanish = lang === 'es-MX';
    button.lang = spanish ? 'en' : 'es-MX';
    button.textContent = spanish ? 'EN' : 'ES';
    button.title = spanish ? 'Switch to English' : 'Cambiar a español';
    button.setAttribute('aria-label', button.title);
    button.hidden = false;
    observer.disconnect();
    walk(document.body);
    const title = document.querySelector('title');
    if (title) walk(title);
    const description = document.querySelector('meta[name="description"]');
    if (description) render(description, 'content');
    if (spanish) observer.observe(document.body, {
      subtree:true, childList:true, characterData:true, attributes:true, attributeFilter:attributes
    });
  }
  function choose(next) {
    const choice = normalize(next);
    if (!choice) return;
    lang = choice;
    const url = new URL(location.href);
    url.searchParams.set('lang', lang);
    try { history.replaceState(history.state, '', url); } catch { /* Embedded view. */ }
    // Read again at click time. A different profile may now own another tab.
    try {
      const world = JSON.parse(localStorage.getItem(worldKey));
      const current = player(world);
      if (current && owner && current.id === owner) {
        current.language = lang;
        localStorage.setItem(worldKey, JSON.stringify(world));
      } else if (!current && !owner) localStorage.setItem(guestKey, lang);
    } catch { carryLanguage = true; }
    refresh();
  }
  window.NicoLocale = {add, text, choose, preferred, get language(){ return lang; }};
  // Preserve the return destination when storage is disabled or this is a guest link.
  document.addEventListener('click', event => {
    const link = event.target.closest?.('a[href]');
    if (!link || link.download || (!carryLanguage && (owner || !query))) return;
    const url = new URL(link.href);
    if (url.origin !== location.origin || url.pathname !== '/') return;
    url.searchParams.set('lang', lang);
    link.href = url.href;
  }, true);
  document.addEventListener('DOMContentLoaded', () => {
    button = document.querySelector('[data-nico-language]');
    if (!button) return;
    // Only these three games draw English labels directly onto canvases.
    // Match layout measurement and painting without changing engine inputs.
    const proto = window.CanvasRenderingContext2D?.prototype;
    if (proto) for (const method of ['fillText','strokeText','measureText']) {
      const original = proto[method];
      proto[method] = function (label, ...args) {
        return original.call(this, text(label), ...args);
      };
    }
    observer = new MutationObserver(changes => {
      for (const change of changes) {
        if (!change.target.isConnected) continue;
        if (change.type === 'childList') {
          for (const item of change.addedNodes) if (item.isConnected) walk(item);
        } else if (change.type === 'characterData') walk(change.target);
        else if (!change.target.closest(skip)) render(change.target, change.attributeName);
      }
    });
    button.addEventListener('click', () => choose(lang === 'en' ? 'es-MX' : 'en'));
    refresh();
  }, {once:true});
})();
