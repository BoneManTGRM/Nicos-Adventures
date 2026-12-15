import { signatures, signatureFor, signatureStyle, paintPreview } from './signatures.js';

// Follow a linked calculation in order. Work is displayed as an example after
// a second miss, and the victory is never taken away.
const names = [
  ['Star Rush','Ráfaga estelar'],
  ['Rainbow Wave','Ola arcoíris'],
  ['Volcano Pop','Fiesta volcánica']
];
const art = [
  '<path d="m8 39 37-22-10 13-29 16 30-10-9 8-19 7Z" fill="#fff3ae"/><path d="m51 3 6 13 15 1-11 10 3 15-13-8-13 8 3-15-11-10 15-1Z" fill="#ffdb25" stroke="#fff9bb" stroke-width="3"/>',
  '<g fill="none" stroke-width="6" stroke-linecap="round"><path d="M9 39Q39 -20 71 39" stroke="#ff6195"/><path d="M14 42Q39 -9 66 42" stroke="#ffdc48"/><path d="M21 43Q39 3 59 43" stroke="#6bfafb"/></g><path d="M2 45Q10 33 21 36Q41 39 44 21Q64 26 59 36Q49 30 51 39L76 45Z" fill="#f9ffff"/>',
  '<path d="m5 46 18-22h28l24 22Z" fill="#fe7254"/><path d="m11 46 14-17 3 13 11-12 15 16Z" fill="#68255a"/><path fill="#ffe45c" d="M34 28 24 7l11 9 6-15 3 15 15-9-14 20Z"/><path fill="white" d="m10 9 2 5 5 2-5 2-2 5-2-5-5-2 5-2Zm52 13 3 5 5 2-5 2-3 5-2-5-5-2 5-2Z"/>'
];
export const styleName = (style,t)=>t(...(signatureFor(style)?.names ?? names[style]));
export function workedSteps(prompt) {
  const [first,...later] = prompt.split(' = ')[0].split(' → ');
  const [a,op,b] = first.split(' ');
  let value = Number(a);
  return [[op,b],...later.map(x=>x.split(' '))].map(([sign,num])=>{
    const before = value, n = Number(num);
    value = sign==='+' ? before+n : sign==='−' ? before-n : sign==='×' ? before*n : before/n;
    return before+' '+sign+' '+n+' = '+value;
  });
}

export function comboPicker({panel,show,t,choose,skip,player,fighter}) {
  const style=signatureStyle(fighter), palette=signatures[fighter].palette;
  const featured='<button class="signature-card" data-style="'+style+'" style="--hue:'+palette[1]+';--edge:'+palette[2]+'">'+
    '<canvas width="480" height="292" aria-hidden="true"></canvas>'+
    '<span><small>★ '+t('Signature combo','Combo exclusivo')+'</small><b>'+styleName(style,t)+'</b></span>'+
    '<i aria-hidden="true">›</i></button>';
  const styles = art.map((shape,i)=>'<button class="effect-card" data-style="'+i+'"><svg viewBox="0 0 80 52" aria-hidden="true">'+shape+'</svg>'+styleName(i,t)+'</button>').join('');
  show(t('Victory combo','Combo de victoria'),
    '<p class="combo-intro"><strong>'+player+'</strong> · '+t('Choose a power and solve the chain.','Elige un poder y resuelve la cadena.')+'</p>'+
    featured+'<div class="effect-cards">'+styles+'</div>',
    [[t('Skip bonus','Omitir el reto'),skip,'minor']],skip);
  panel.dataset.page='combo';
  paintPreview(panel.querySelector('.signature-card canvas'),fighter);
  for (const b of panel.querySelectorAll('[data-style]')) b.onclick=()=>choose(Number(b.dataset.style));
  panel.querySelector('[data-style]').focus({preventScroll:true});
}

export function comboChallenge({panel,show,t,send,skip,style,question,retry}) {
  const steps = workedSteps(question.prompt);
  show(styleName(style,t),'<div class="chain-hint">'+t('Solve left to right','Resuelve de izquierda a derecha')+
    '</div><div id="combo-equation">'+question.prompt+'</div>'+
    (retry?'<p class="clue" role="status">'+t('Try again. Start here','Inténtalo otra vez. Empieza aquí')+' · '+steps[0]+'</p>':'')+
    '<div class="combo-options">'+question.choices.map((n,i)=>'<button data-combo-value="'+n+'" class="answer key'+i+'"><span class="key">'+(i+1)+'</span><strong>'+n+'</strong></button>').join('')+'</div>',
    [[t('Skip bonus','Omitir el reto'),skip,'minor']],skip);
  panel.dataset.page='combo';
  for (const [i,b] of panel.querySelectorAll('[data-combo-value]').entries()) b.onclick=()=>send(i);
  panel.querySelector('[data-combo-value]').focus({preventScroll:true});
}
