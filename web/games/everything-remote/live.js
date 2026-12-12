import {advance,command,films,fps,frameOf,hold,inZone,number,performanceAt,total} from './performances.js';
import {projector} from './projector.js';
import {icon} from './icons.js';

const saveKey='nicos-world.remote.freeze.v1';
const $=id=>document.getElementById(id);
const canvas=$('scene');
const actionBar=$('moves'), rail=$('rail'), cursor=$('cursor');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;

export function liveAction({tr,sounds,sync,readout,toast,open,close,tag,button,content,change}){
  const screen=projector(canvas);
  const saved=new Map(),wins=new Set();
  try{
    const ids=JSON.parse(localStorage.getItem(saveKey));
    if(Array.isArray(ids))for(const n of ids)if(Number.isInteger(n)&&n>=0&&n<total)wins.add(n);
  }catch{}
  let reel=null,touch=null,lastFrame=-1,ready=false,failed=false;
  const title=()=>tr('Live action','Acción real');
  const points=()=>'★ '+wins.size+' / '+total;
  function leave(){
    if(reel){
      if(reel.rec)command(reel,'record');
      if(reel.tape)saved.set(reel.film.id,reel.tape);
      screen.clear();
    }
    reel=touch=null;lastFrame=-1;ready=failed=false;
    $('screen').classList.remove('cinema','waiting');
    $('timeline').hidden=true;
  }
  function start(n,play){
    leave();
    reel=performanceAt(n,play===undefined?reduced:!play);
    if(play===true)reel.once=true;
    reel.tape=saved.get(reel.film.id)||null;
    $('screen').classList.add('cinema','waiting');
    $('timeline').hidden=false;
    actionBar.replaceChildren();
    films.forEach((film,i)=>{
      if(film.station!==reel.film.station)return;
      const b=button(tr(...film.move),()=>{
        if(reel.film===film)act('jump');
        else change(film.station,i*2,true);
      },'play',actionBar);
      b.setAttribute('aria-pressed',String(film===reel.film));
    });
    const [at,radius]=reel.film.marks[reel.mark];
    const pct=f=>f*100/(reel.film.frames-1)+'%';
    $('zone').style.left=pct(at-radius);
    $('zone').style.width=pct(radius*2);
    rail.setAttribute('aria-valuemax',reel.film.frames-1);
    rail.setAttribute('aria-label',tr('Move through the action','Recorre el movimiento'));
    canvas.setAttribute('aria-label',tr('Drag the person up or right to advance. Drag back to reverse. Tap to pause.','Arrastra hacia arriba o a la derecha para avanzar. Regresa para retroceder. Toca para pausar.'));
    objective();
  }
  function objective(){
    const {film,mark,done}=reel,i=number(reel);
    const [, ,en,mx]=film.marks[mark];
    $('task').classList.toggle('done',done);
    $('taskCount').textContent=done?tr('GOT IT','¡LO LOGRASTE!')+'  ·  '+points():
      tr('FREEZE','CONGELA')+'  '+(i+1)+' / '+total+'   ·   '+tr('STOP IN GOLD','DETENTE EN EL DORADO');
    $('taskName').textContent=done?(i===total-1?tr('See your stars','Ver tus estrellas'):tr('Next challenge','Siguiente reto')):tr(en,mx);
    $('task').setAttribute('aria-label',$('taskCount').textContent+'. '+$('taskName').textContent);
    icon($('goalIcon'),done?'next':'help');
    icon($('task').firstElementChild,done?'star':'aim');
  }
  function check(){
    if(!reel||reel.done||reel.rate||!inZone(reel))return;
    reel.done=true;
    wins.add(number(reel));
    try{localStorage.setItem(saveKey,JSON.stringify([...wins]))}catch{}
    objective();sounds.cue('win');
  }
  function choose(n){
    close();change(films[Math.floor(n/2)].station,n);
  }
  function challenges(){
    open(title(),points());
    films.forEach((film,i)=>{
      const group=tag('div',content);group.className='chapter';
      tag('small',group,tr(...film.name)+'  ·  '+tr(...film.move));
      film.marks.forEach(([, ,en,mx],m)=>{
        const n=i*2+m,b=button(tr(en,mx),()=>choose(n),null,group);
        const badge=document.createElement('em');badge.textContent=wins.has(n)?'★':n+1;b.prepend(badge);
        b.classList.toggle('earned',wins.has(n));
        b.classList.toggle('active',!!reel&&n===number(reel));
      });
    });
  }
  function task(){
    const i=number(reel);
    if(reel.done)return i===total-1?challenges():choose(i+1);
    open($('taskName').textContent,title()+'  ·  '+points());
    tag('p',content,tr('Move your finger up or right on the person to advance. Slide back to reverse. Lift your finger when the white line reaches the gold zone.',
      'Mueve el dedo hacia arriba o a la derecha sobre la persona. Regresa para retroceder. Suelta cuando la línea blanca llegue a la zona dorada.'));
    tag('p',content,tr('Try Slow, then Pause. Use ← or → for one frame at a time. Hold the center key to move. Release to freeze.',
      'Prueba Lento y luego Pausa. Usa ← o → para cambiar un cuadro a la vez. Mantén pulsado el centro para mover. Suelta para congelar.'));
    button(tr('Continue','Continuar'),close).className='primary';
    button(tr('Start over','Volver a empezar'),()=>choose(i),'reset');
    button(tr('All challenges','Todos los retos'),challenges,'star');
  }
  function notify(result){
    if(result==='empty')toast(tr('Use Rec on this move first','Primero graba este movimiento'));
    if(result==='saved')toast(tr('Saved · Copy loops your move','Listo · Copiar repite tu movimiento'));
    if(result==='short')toast(tr('Record a little longer','Graba un poco más'));
    if(result==='loop')toast(tr('Playing your move','Repitiendo tu movimiento'));
  }
  function act(id){
    if(!['grow','shrink','record','mute'].includes(id))touch=null;
    notify(command(reel,id));
    sync();
    sounds.cue(({record:'record',back:'back',pause:'pause',jump:'play',reset:'reset',grow:'size',shrink:'size'})[id]||'tap');
    if(!touch)check();
  }
  // Capture the transport on contact. Deltas always refer to that same
  // frame, so backtracking a thumb traces the identical action in reverse.
  function begin(e,mode){
    if(touch||!reel||e.button!==0)return;
    const node=e.currentTarget;
    e.preventDefault();node.setPointerCapture(e.pointerId);
    touch={id:e.pointerId,mode,at:e.timeStamp,x:e.clientX,y:e.clientY,rect:(mode==='rail'?rail.firstElementChild:node).getBoundingClientRect(),
      frame:frameOf(reel),rate:reel.rate,axis:null};
    if(mode==='trigger'){
      command(reel,'trigger');sync();sounds.cue('play');return;
    }
    if(mode==='rail')move(e);
    else if(mode==='person')reel.rate=0;
  }
  function move(e){
    if(!touch||touch.id!==e.pointerId)return;
    const t=touch,dx=e.clientX-t.x,dy=t.y-e.clientY;
    const moved=!!t.axis;
    if(!moved&&t.mode!=='rail'&&Math.hypot(dx,dy)<5)return;
    if(!moved)t.axis=t.mode==='person'&&Math.abs(dy)>Math.abs(dx)?'y':'x';
    let f=t.frame;
    if(t.mode==='rail')f=(e.clientX-t.rect.left)/t.rect.width*(reel.film.frames-1);
    else if(t.mode==='lcd')f+=dx*fps*4/t.rect.width;
    else f+=(t.axis==='y'?dy/t.rect.height:dx/t.rect.width)*reel.film.frames*1.55;
    hold(reel,f);
    if(!moved)sync();
    return true;
  }
  function end(e){
    if(!touch||touch.id!==e.pointerId)return false;
    if(touch.mode==='trigger'){
      const held=e.timeStamp-touch.at;
      touch=null;
      if(e.type!=='pointerup'||held>=230)act('pause');
      return true;
    }
    if(e.type==='pointerup')move(e);
    const {mode,axis,rate}=touch;touch=null;
    if(!axis&&mode==='person'){
      reel.rate=rate;
      if(e.type==='pointerup')act(rate?'pause':'play');
      return true;
    }
    if(axis){sync();if(e.type==='pointerup')check()}
    return !!axis;
  }
  rail.onpointerdown=e=>begin(e,'rail');
  rail.onpointermove=move;
  rail.onlostpointercapture=rail.onpointercancel=rail.onpointerup=end;
  function cancel(){
    if(touch?.mode==='trigger')command(reel,'pause');
    if(touch?.mode==='person'&&!touch.axis)reel.rate=touch.rate;
    touch=null;
  }
  function frame(dt){
    if(failed)return false;
    const r=reel,id=r.film.id;
    if(ready){
      const zoom=r.size,result=advance(r,dt);
      if(result){notify(result);sync()}
      else if(zoom!==r.size)readout(r);
    }
    const f=frameOf(r);
    if(r.rec)$('recording').querySelector('time').textContent=(6-r.rec.elapsed).toFixed(1)+'s';
    try{ready=screen.draw(id,f,r.size)}
    catch{
      failed=true;
      open(tr('The action didn’t load','No se cargó la acción'),title());
      button(tr('Try again','Reintentar'),()=>choose(number(r)),'reset').className='primary';
      button(tr('Play in the plaza','Jugar en la plaza'),()=>{close();change(0)},'world');
      return;
    }
    if(!ready)return false;
    if(lastFrame===-1)$('screen').classList.remove('waiting');
    if(lastFrame!==f){
      const hit=r.film.hit;
      if(hit&&lastFrame>=0&&Math.abs(f-lastFrame)<12&&(lastFrame<hit&&f>=hit||lastFrame>hit&&f<=hit))sounds.contact(id);
      cursor.style.left=f*100/(r.film.frames-1)+'%';
      rail.setAttribute('aria-valuenow',f);
      rail.classList.toggle('matched',inZone(r));
      lastFrame=f;
    }
    return true;
  }
  return {get current(){return reel},start,leave,task,title,points,challenges,act,begin,move,end,cancel,frame};
}
