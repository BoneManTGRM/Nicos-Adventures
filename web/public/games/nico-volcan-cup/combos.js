import { signatures, signatureFor, signatureStyle } from './signatures.js';

// Follow a linked calculation in order. Work is displayed as an example after
// a second miss, and the victory is never taken away.
const names = [
  ['Star Rush','Ráfaga estelar'],
  ['Rainbow Wave','Ola arcoíris'],
  ['Volcano Pop','Fiesta volcánica']
];
const sharedArt = ['star-rush','rainbow-wave','volcano-pop'];
export const powerArt = style => sharedArt[style] ?? 'victory-'+(style-3);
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
    '<img src="./art/'+powerArt(style)+'.webp" alt="">'+
    '<span><small>★ '+t('Signature combo','Combo exclusivo')+'</small><b>'+styleName(style,t)+'</b></span>'+
    '<i aria-hidden="true">›</i></button>';
  const styles = sharedArt.map((key,i)=>'<button class="effect-card" data-style="'+i+'">'+
    '<img src="./art/'+key+'.webp" alt=""><b>'+styleName(i,t)+'</b></button>').join('');
  show(t('Victory combo','Combo de victoria'),
    '<p class="combo-intro"><strong>'+player+'</strong> · '+t('Choose a power and solve the chain.','Elige un poder y resuelve la cadena.')+'</p>'+
    featured+'<div class="effect-cards">'+styles+'</div>',
    [[t('Skip bonus','Omitir el reto'),skip,'minor']],skip);
  panel.dataset.page='combo';
  for (const img of panel.querySelectorAll('[data-style] img')) img.onerror=()=>img.hidden=true;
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
