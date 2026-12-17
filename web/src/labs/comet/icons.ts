const icons = {
  chevrons: '<path fill="currentColor" stroke="none" d="M2 2l10 6 10-6v7l-10 6L2 9zm0 9 10 6 10-6v6l-10 6L2 17Z"/>',
  shield: '<path d="M12 2 3 6v5c0 5 4 9 9 11 5-2 9-6 9-11V6z"/><path d="m8 12 3 3 5-6"/>',
  bolt: '<path fill="currentColor" d="m13 2-10 12h8l-1 8 11-13h-9z"/>',
  book: '<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14"/>',
  hint: '<path d="M9 16c0-4-4-4-4-8a7 7 0 0 1 14 0c0 4-4 4-4 8zm1 4h4"/>',
  crown: '<path fill="#ffc641" stroke="#fff598" d="M4 18 2 6l6 5 4-8 4 8 6-5-2 12zm1 3h14"/>',
  paw: '<g fill="currentColor" stroke="none"><ellipse cx="4" cy="10" rx="2.8" ry="3.5"/><ellipse cx="9" cy="5" rx="2.6" ry="3.5"/><ellipse cx="15" cy="5" rx="2.6" ry="3.5"/><ellipse cx="20" cy="10" rx="2.8" ry="3.5"/><path d="M5 16q7-12 14 0c4 7-3 6-7 5-4 1-11 2-7-5"/></g>',
  gem: '<path fill="#ff9a19" stroke="#ffe583" d="m12 1 10 10-10 12L2 11Z"/><path fill="#ffde47" stroke="none" d="M2 11 12 1l10 10H2m0 0h10v12Z"/><path fill="white" stroke="none" d="m12 5 5 6-5 6-5-6Z"/>',
  heart: '<path fill="#ff476c" stroke="#ff9baf" stroke-width="1.2" d="M12 21C-8 9 5-3 12 6c7-9 20 3 0 15Z"/><path stroke="#fff" d="M5 9q0-2 2-2"/>',
  star: '<path fill="#ffc632" stroke="#fff39e" stroke-width="1.4" d="m12 1 3.2 6.9 7.5 1-5.5 5.3 1.4 7.6-6.6-3.7-6.6 3.7 1.4-7.6-5.5-5.3 7.5-1Z"/><path fill="#ffeb80" stroke="none" d="m12 2 0 10-9-2.6 6.5-.7Z"/>',
  pause: '<path stroke-width="5" d="M7.5 5v14m9-14v14"/>',
  play: '<path fill="currentColor" d="M6 4v16l14-8Z"/>',
  sound: '<path d="M3 9h4l5-5v16l-5-5H3zM16 9q3 3 0 6M19 5q6 7 0 14"/>',
  mute: '<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6"/>',
  map: '<path d="m2 6 7-3 6 3 7-3v15l-7 3-6-3-7 3zM9 3v15m6-12v15"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v1"/>',
  next: '<path d="M4 12h16M13 5l7 7-7 7"/>',
  retry: '<path d="M4 11a8 8 0 1 1 2 7M4 5v6h6"/>',
  yes: '<path stroke-width="3.2" d="m3 12 6 6L21 5"/>',
  no: '<path stroke-width="3.2" d="m5 5 14 14m0-14L5 19"/>',
};
export function icon(name:keyof typeof icons, dim=false) {
  return '<svg aria-hidden="true" viewBox="0 0 24 24" class="'+(dim?'dim':'')+'">'+icons[name]+'</svg>';
}
export function trio(name:"star"|"heart"|"gem"|"paw",count:number) {
  return [0,1,2].map(i=>icon(name,i>=count)).join("");
}
