import { useMemo, useSyncExternalStore } from 'react';

// Home and the arcade can both show a game. Keep their heart buttons in sync,
// including when the local save is open in another tab.
const changed = 'nico-arcade-favorites';
const sessionOnly = new Map<string, string>();
const favoritesKey = (id: string) => `nicos-world.arcade-favorites.v1.${id}`;

export function clearArcadeFavorites(profileId: string) {
  const key = favoritesKey(profileId);
  sessionOnly.delete(key);
  try { localStorage.removeItem(key); }
  catch { /* No persistent storage is available. */ }
  window.dispatchEvent(new Event(changed));
}

function read(key: string): string {
  const fallback = sessionOnly.get(key);
  if (fallback !== undefined) return fallback;
  try { return localStorage.getItem(key) ?? '[]'; }
  catch { return '[]'; }
}

function parse(value: string): string[] {
  try {
    const items: unknown = JSON.parse(value);
    if (Array.isArray(items)) return [...new Set(items.filter((item): item is string => typeof item === 'string'))];
  } catch { /* A corrupt preference shouldn't prevent launching a game. */ }
  return [];
}

function subscribe(refresh: () => void) {
  window.addEventListener('storage', refresh);
  window.addEventListener(changed, refresh);
  return () => {
    window.removeEventListener('storage', refresh);
    window.removeEventListener(changed, refresh);
  };
}

export function useArcadeFavorites(profileId: string) {
  const key = favoritesKey(profileId);
  const value = useSyncExternalStore(subscribe, () => read(key), () => '[]');
  const favorites = useMemo(() => parse(value), [value]);

  function toggle(id: string) {
    const list = parse(read(key));
    const next = JSON.stringify(list.includes(id) ? list.filter(item => item !== id) : [...list, id]);
    try {
      localStorage.setItem(key, next);
      sessionOnly.delete(key);
    } catch {
      sessionOnly.set(key, next);
    }
    window.dispatchEvent(new Event(changed));
  }

  return { favorites, toggle };
}
