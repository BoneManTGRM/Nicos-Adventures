import {flowers,houses,trees,stalls,church,fountain} from './layout.js';

// The diagram uses the same metre coordinates as the village.
export function villageMap(player,es,visit) {
  const board=document.createElement('div');board.className='board';
  const house=([x,z,c,a])=>'<g transform="translate('+x+' '+z+') rotate('+(-a*180/Math.PI)+')"><rect x="-3.7" y="-3" width="7.4" height="6" rx=".7" fill="#'+c.toString(16)+'"/><path d="M-3 0H3" stroke="#fff4b2" stroke-width=".6"/></g>';
  const tree=([x,z,s],i)=>'<circle cx="'+x+'" cy="'+z+'" r="'+1.65*s+'" fill="'+(i%3===1?'#79aa54':'#ac85de')+'"/>';
  const t=player;
  board.innerHTML='<svg viewBox="-27 -25 54 57" preserveAspectRatio="none" aria-hidden="true">'+
    '<path fill="#8bbc5d" d="M-27-25h54v5l-9-2-6 3-9-2-12 2-18-1ZM-27 32h54v-5l-8 3-14-2-16 3-16-4Z"/>'+
    '<path stroke="#fae1ae" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round" fill="none" d="M0 32V-19H6 M-15-10V6H14V-6H-9V6 M-16-10H6"/>'+
    '<path fill="#ebd398" d="M-10-12H7V7H-10Z"/>'+
    '<path stroke="#47bec8" stroke-width="10" fill="none" d="M-30 20.5H30"/>'+
    '<path stroke="#adf5da" stroke-width=".4" stroke-dasharray="3 5" d="M-30 19h60m-56 3h57"/>'+
    '<path fill="#e89455" stroke="#ae5735" stroke-width=".5" d="M-2.4 14.6h4.8v11.8h-4.8z"/>'+
    houses.map(house).join('')+trees.map(tree).join('')+
    stalls.map(([x,z,a])=>'<rect x="'+(x-1.75)+'" y="'+(z-1)+'" width="3.5" height="2" fill="#f16f61" transform="rotate('+a*180/Math.PI+' '+x+' '+z+')"/>').join('')+
    '<rect x="'+(church.x-7)+'" y="'+(church.z-4)+'" width="14" height="8" rx=".6" fill="#d88853"/>'+
    '<path d="M-7-19v5m-1.6-3.2h3.2" stroke="#fff1cc" stroke-width="1"/>'+
    '<circle cx="'+fountain.x+'" cy="'+fountain.z+'" r="2" fill="#48cad0" stroke="#fff0c2" stroke-width=".7"/>'+
    '<g transform="translate('+t.x+' '+t.z+') rotate('+(-t.yaw*180/Math.PI)+')">'+
    '<path d="M0-3.2 1.9 1.8 0 1-1.9 1.8Z" fill="#235699" stroke="#fff" stroke-width=".6"/></g></svg>';
  flowers.forEach((f,i)=>{
    const done=!!(t.collected&(1<<i));
    const pin=document.createElement('button');
    pin.className='pin'+(done?' done':'');
    pin.style.top=((f.z+25)*100/57)+'%';pin.style.left=((f.x+27)*100/54)+'%';
    pin.innerHTML=done?'<span>✓</span>':'<svg><use href="#flower"/></svg>';
    pin.disabled=done;pin.title=es?f.es:f.en;pin.setAttribute('aria-label',pin.title);
    pin.onclick=()=>visit(f);board.append(pin);
  });
  return board;
}
