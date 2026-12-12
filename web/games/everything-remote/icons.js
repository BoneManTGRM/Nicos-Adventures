const paths={
 world:'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20 M2 12h20M12 2Q3 12 12 22Q21 12 12 2',
 aim:'M3 8V4Q3 3 4 3H8M16 3h4q1 0 1 1v4M3 16v4q0 1 1 1h4m8 0h4q1 0 1-1v-4M12 8a4 4 0 1 0 0 8 4 4 0 1 0 0-8',
 next:'M4 12h15m-6-6 6 6-6 6M22 5v14',
 down:'M6 9l6 6 6-6',
 menu:'M3 5h18M3 12h18M3 19h18',
 camera:'M2 8q0-2 2-2h3l2-3h6l2 3h3q2 0 2 2v11q0 2-2 2H4q-2 0-2-2ZM12 9a4.25 4.25 0 1 0 0 8.5 4.25 4.25 0 1 0 0-8.5',
 sound:'M2 9h4l6-5v16l-6-5H2ZM16 8q3 4 0 8m3-12q6 8 0 16',
 silent:'M2 9h4l6-5v16l-6-5H2ZM16 9l6 6m0-6-6 6',
 take:'M2 10v10a1 1 0 0 0 1 1h18V10H2L1 6l19-4 1 4-19 4m4-5 4 3m3-4 3 3m-9 3-3 4m10-4-3 4m10-4-3 4M2 14h19',
 help:'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20M9 9a3.05 3.05 0 1 1 5 2.3q-2 1.1-2 2.8m0 3.1v.1',
 plus:'M4 12h16M12 4v16',minus:'M4 12h16',
 slow:'M3 5v14m4-14v14m5-14 10 7-10 7Z',
 copy:'M5 9H4q-2 0-2-2V4q0-2 2-2h10q2 0 2 2v1M10 8h10q2 0 2 2v10q0 2-2 2H10q-2 0-2-2V10q0-2 2-2ZM13 12l5 3-5 3Z',
 reset:'M3 4v6h6M3 10a9 9 0 1 1 1.4 7',
 close:'M5 5l14 14M5 19 19 5',check:'M4 13l5 5L20 6',
 jump:'M3 17C6 2 18 1 20 14m-5-3 5 4 2-6M3 21h18',
 home:'M2 12 12 3l10 9m-17-2v11h5v-6h4v6h5V10',
 list:'M4 5h1m-1 7h1m-1 7h1M10 5h11m-11 7h11m-11 7h11',
 stop:'!M5 5H19V19H5Z',record:'!M12 5a7 7 0 1 0 0 14 7 7 0 1 0 0-14',
 arrow:'!M12 7l8 9H4Z',play:'!M6 4v16l14-8Z',pause:'!M5 4h4v16H5Zm10 0h4v16h-4Z',
 fast:'!M2 5v14l10-7ZM12 5v14l10-7Z',back:'!M22 5v14l-10-7ZM12 5v14L2 12Z',
 star:'!M12 2l3 6.3 7 1-5 5 1 7-6-3.3-6 3.3 1-7-5-5 7-1Z'
};
export function icon(node,name){
  const p=paths[name],fill=p.startsWith('!');
  node.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" fill="'+(fill?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(fill?1.4:2)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+p.replace('!','')+'"/></svg>';
}
