import {mateoClose} from './mateo-close.js';
import {sofiaClose} from './sofia-close.js';

const styles=`
.meet{display:grid;gap:12px;align-items:center}
#content .meet .portrait{
  position:relative;isolation:isolate;overflow:hidden;display:block;padding:0;
  width:100%;aspect-ratio:1;max-height:49dvh;border:0;
  background:linear-gradient(155deg,#93d1ff,#ffcf91);box-shadow:0 2px 8px #0004;
}
.meet .portrait::before{
  content:'';position:absolute;inset:-12px;z-index:-1;
  background:url(/games/everything-remote/plaza.webp) center/cover;
  filter:blur(6px) saturate(.8);
}
.meet canvas{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;object-position:bottom}
.meet .prompt{
  position:absolute;inset:auto 0 0;display:flex;align-items:center;justify-content:space-between;
  padding:38px 14px 13px;font-size:13px;text-shadow:0 1px 4px #000;color:white;
  background:linear-gradient(transparent,#10161ecf);
}
.meet .frames{display:flex;gap:4px}
.meet .frames span{width:6px;height:6px;border-radius:6px;background:#fff8}
.meet .frames .current{width:16px;background:var(--gold)}
.meet .reply{display:grid;gap:12px}
.meet .line{font-size:clamp(17px,4vw,20px);line-height:1.18;letter-spacing:-.02em;text-align:center;
  display:grid;align-items:center;min-height:2.36em;text-wrap:balance}
.meet .primary:active{filter:brightness(.9)}
@media(max-height:500px) and (min-width:460px){
  .meet{grid-template-columns:1fr 1fr}
  .meet .prompt{justify-content:center;padding:26px 6px 9px}
  .meet .frames{display:none}
}
`;

export function meet(id,tr,container,onGreet){
  const roller=id==='roller';
  const frames=roller?sofiaClose:mateoClose;
  const lines=roller?[
    tr('Hey! Want to skate?','¡Hola! ¿Patinamos?'),
    tr('Did you just stop time?','¿Acabas de parar el tiempo?'),
    tr('Let’s try that in slow motion!','¡Ahora en cámara lenta!'),
    tr('High five, director!','¡Choca esos cinco!'),
  ]:[
    tr('Hey! Ready to roll?','¡Hola! ¿Nos damos una vuelta?'),
    tr('Wait, can you rewind that?','¿Puedes rebobinar eso?'),
    tr('Let’s film that jump again!','¡Grabemos otra vez ese salto!'),
    tr('You nailed that shot!','¡Te quedó genial esa toma!'),
  ];
  const poses=['neutral','surprise','smile','cheer'];
  const card=document.createElement('div');
  card.className='meet';
  card.innerHTML=`<style>${styles}</style>
    <button type="button" class="portrait">
      <canvas width="640" height="640" aria-hidden="true"></canvas>
      <span class="prompt"><span></span><span class="frames" aria-hidden="true"></span></span>
    </button>
    <div class="reply"><strong class="line" role="status"></strong><button type="button" class="primary"></button></div>`;
  const portrait=card.querySelector('.portrait');
  const line=card.querySelector('.line');
  const wave=card.querySelector('.primary');
  card.querySelector('.prompt span').textContent=tr('Tap for another pose','Toca para otra pose');
  wave.textContent=tr('Wave back','Devolver el saludo');
  wave.onclick=()=>onGreet();
  const dots=poses.map(()=>card.querySelector('.frames').appendChild(document.createElement('span')));
  const ctx=card.querySelector('canvas').getContext('2d');
  const photo=new Image();
  let index=0;
  function show(){
    line.textContent=lines[index];
    dots.forEach((dot,i)=>dot.classList.toggle('current',i===index));
    if(!photo.naturalWidth||!ctx)return;
    const [x,y,w,h,scale]=frames[poses[index]];
    const height=612*scale,width=height*w/h;
    ctx.clearRect(0,0,640,640);
    ctx.drawImage(photo,x,y,w,h,(640-width)/2,640-height,width,height);
  }
  portrait.onclick=()=>{index=(index+1)%poses.length;show()};
  container.append(card);
  show();
  photo.onload=show;
  photo.onerror=()=>{portrait.hidden=true};
  photo.src='/games/everything-remote/'+(roller?'sofia':'mateo')+'-close.webp';
}
