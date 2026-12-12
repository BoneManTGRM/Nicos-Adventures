const paths = {
  explore: <><circle cx="12" cy="12" r="9.5"/><path d="m16.5 7.5-3 6-6 3 3-6z"/></>,
  create: <><path d="m15 5 4 4M4 16l12-12a2.83 2.83 0 1 1 4 4L8 20l-5 1z"/><path d="m5 15 4 4M6 3v5m-2.5-2.5h5M18 14v6m-3-3h6"/></>,
  home: <path d="m2 11 10-8 10 8M5 9v11h5v-6h4v6h5V9"/>,
  more: <path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>,
  game: <><path d="M7 5h10c3 0 4 4 5 11s-5 2-7-1H9c-2 3-8 8-7 1S4 5 7 5Z"/><path d="M8 8v4m-2-2h4m5 1h.1m2.5-2h.1"/></>,
  club: <><path d="M4 8v13h6v-4a2 2 0 0 1 4 0v4h6V8l-4 3-4-6-4 6zM12 5V1l4 1-4 1"/></>,
  language: <><circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.5" ry="9.5"/><path d="M3 12h18"/></>,
  heart: <path d="M12 21C9 18 2 13 2 8a5 5 0 0 1 10-1A5 5 0 0 1 22 8c0 5-7 10-10 13Z"/>,
  map: <path d="m2 5 7-2 6 3 7-2v15l-7 2-6-3-7 2zM9 3v15m6-12v15"/>,
  play: <path d="M6 4q0-2 2-1l13 8q1 1 0 2L8 21q-2 1-2-1Z" fill="currentColor" stroke="none"/>,
  star: <path d="M12 1.7 15.3 8l7 1-5.1 5 1.2 7-6.4-3.4L5.6 21l1.2-7-5.1-5 7-1z" fill="currentColor" strokeWidth="1.4"/>,
  next: <path d="m9 5 7 7-7 7"/>,
  tv: <><rect x="2" y="5" width="20" height="14" rx="3"/><path d="m10 9 5 3-5 3z" fill="currentColor"/></>,
};
export type WorldGlyph = keyof typeof paths;
export function WorldIcon({name}:{name:WorldGlyph}) {
 return <svg width="22" height="22" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}
