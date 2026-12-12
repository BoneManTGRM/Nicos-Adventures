import {flowers,houses,trees,stalls,church,fountain,landmarks,pines,roads,bridges,limits} from './layout.js';
import './atlas.css';

// The camera is in the same X/Z coordinates as the explorable valley.
const size=limits.right-limits.left+8, middle=(limits.top+limits.bottom)/2, maxZoom=4;
const clamp=(x,min,max)=>Math.min(max,Math.max(min,x));
const icons={
  north:'<path fill="#ffc64c" d="M19 3h2v6l15 8v2H4v-2l15-8Z"/><path d="M9 20v9m7-9v9m8-9v9m7-9v9M7 30h26" stroke="#fff9d7" stroke-width="2.8"/>',
  west:'<path fill="#f5a260" d="M7 30V14l8 5v-5l8 5v-5l4 2 1-11h4l1 25Z"/><path stroke="#fff4c0" stroke-width="3" d="M11 22v5m6-5v5m6-5v5"/><circle cx="30" cy="26" r="6" fill="#864d33" stroke="#ffd053" stroke-width="2"/><path d="M25 26h10m-5-5v10" stroke="#ffd053" stroke-width="2"/>',
  east:'<path fill="#98cb69" d="M2 21 9 6l6 11 15-9 8 14Z"/><path fill="#91ebff" d="M6 12h23q-5 15 6 18H5q12-4 8-16Z"/><path d="M16 15q1 10-3 12m10-13q-1 9 3 13M7 30q5-5 9 0 6-5 10 0 4-4 6 0" stroke="#fff" fill="none" stroke-width="2.4"/>',
  south:'<use href="#mask" x="3" y="2" width="34" height="34"/>'
};

function terrain(){
  const house=([x,z,c,a])=>`<g transform="translate(${x} ${z}) rotate(${-a*180/Math.PI})">
    <rect x="-3.7" y="-2.25" width="7.4" height="6" rx=".7" fill="#875536"/>
    <rect x="-3.7" y="-3" width="7.4" height="6" rx=".7" fill="#${c.toString(16).padStart(6,'0')}" stroke="#ad683d" stroke-width=".3"/>
    <path d="M-3.6 2.7-2 0h4l1.6 2.7" fill="#8a3434" opacity=".25"/>
    <path d="M-3.6-2.7-2 0h4l1.6-2.7" fill="#fff2c5" opacity=".35"/></g>`;
  const tree=([x,z,s],i)=>`<g transform="translate(${x} ${z}) scale(${s})">
    <circle cy=".7" r="1.9" fill="#4d783c" opacity=".5"/>
    <circle r="1.9" fill="${i%3===1?'#639f56':'#a96aba'}"/>
    <circle cx="-.35" cy="-.55" r="1.3" fill="${i%3===1?'#97c55b':'#d597db'}"/></g>`;
  const bridge=x=>`<g transform="translate(${x} 20.5)">
    <rect x="-2.3" y="-5.8" width="4.6" height="11.6" fill="#ffd18e" stroke="#ba6640" stroke-width=".6"/>
    <path stroke="#dc9353" stroke-width="3.9" stroke-dasharray=".4 1" d="M0-5V5.7"/>
    <path stroke="#bc5435" stroke-width=".7" d="M-2.1-6.2V6.2M2.1-6.2V6.2"/></g>`;
  const routes='M0 30V-10 M-15-10V6H15V-6H-9V6 M-16-10H6V-19'+
    roads.map(line=>' M'+line.map(([x,z])=>x+' '+z).join('L')).join('');
  const pine=([x,z,s])=>`<path transform="translate(${x} ${z}) scale(${s})" fill="#40815d" stroke="#b0d57e" stroke-width=".25" d="M0-3 1.8 0H1l1.4 2h-4.8L-1 0h-.8Z"/>`;
  return `<svg class="terrain" viewBox="-57 -53 114 114" aria-hidden="true">
    <defs>
      <pattern id="pines" width="9" height="7" patternUnits="userSpaceOnUse">
        <path fill="#48865a" d="M0 6 2.5 1 5 6ZM5 4 7 0 9 4Z"/><path fill="#6daa58" d="M0 6 2.5 1v5ZM5 4 7 0v4Z"/>
      </pattern>
      <pattern id="ripples" width="15" height="6" patternUnits="userSpaceOnUse">
        <path stroke="#c1f6ec" stroke-linecap="round" stroke-width=".55" fill="none" d="M2 1q1 1 2 0t2 0m3 3h4"/>
      </pattern>
      <radialGradient id="meadow"><stop stop-color="#e5e693"/><stop offset="1" stop-color="#a8d17a"/></radialGradient>
    </defs>
    <rect x="-58" y="-54" width="116" height="116" fill="url(#meadow)"/>
    <path fill="#79b15b" d="M-57-53H57V61H-57ZM-44-37Q-53-29-50-9T-47 26L-48 47Q-34 58 2 53T50 39V-16Q47-48 16-42T-44-37Z" fill-rule="evenodd"/>
    <path fill="url(#pines)" fill-rule="evenodd" d="M-58-54H59V62H-58ZM-45-36Q-56-11-48 3T-46 44Q-41 61 0 54T49 36V-13Q41-41 17-42T-45-36Z"/>
    <path d="M-44-40l12-12 6 6 4-4 9 10Z M16-39l12-11h5l11 11Z" fill="#8084a4"/>
    <path d="M-39-45l7-7 6 6 4-4 5 6-5-2-6 2-4-3Z M23-45l5-5h5l5 5-7-2-4 2Z" fill="#fffce9"/>
    <path d="M28-50h5l3 5-5-3-2 1Z" fill="#ed7941"/>
    <path stroke="#d6b270" stroke-width="4.8" stroke-linejoin="round" stroke-linecap="round" fill="none" d="${routes}"/>
    <path stroke="#ffedb7" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" fill="none" d="${routes}"/>
    <rect x="-10" y="-13" width="17" height="19" rx="2" fill="#f6d89b"/>
    <path stroke="#e4eea5" stroke-width="12" d="M-57 20.5H57"/>
    <path stroke="#3ab4c1" stroke-width="10.5" d="M-57 20.5H57"/>
    <path stroke="#58d0ca" stroke-width="8.8" d="M-57 21H57"/>
    <rect x="-57" y="17" width="114" height="8" fill="url(#ripples)"/>
    ${bridges.map(bridge).join('')}
    ${pines.map(pine).join('')}${houses.map(house).join('')}${trees.map(tree).join('')}
    ${stalls.map(([x,z,a])=>`<rect x="${x-1.75}" y="${z-1}" width="3.5" height="2" fill="#f16f61" transform="rotate(${a*180/Math.PI} ${x} ${z})"/>`).join('')}
    <rect x="${church.x-7}" y="${church.z-4}" width="14" height="8" rx=".6" fill="#bf7145" stroke="#9f5535" stroke-width=".6"/>
    <path d="M-7-19v5m-1.6-3.2h3.2" stroke="#fff1cc" stroke-width="1"/>
    <circle cx="${fountain.x}" cy="${fountain.z}" r="2" fill="#48cad0" stroke="#fff0c2" stroke-width=".7"/>
  </svg>`;
}

// Use one projection for terrain, the player's direction and all click targets.
// Changing the viewBox instead of scaling the buttons keeps them thumb-sized.
export function villageMap(player,es,visit,travel) {
  const board=document.createElement('div');
  board.className='board valley';board.tabIndex=0;
  board.setAttribute('role','group');
  board.setAttribute('aria-label',es?'Mapa de Tlalmanalco':'Tlalmanalco map');
  board.innerHTML=terrain();
  const svg=board.querySelector('svg');
  const pins=[];
  let x=0,z=middle,zoom=1;
  const dimension=()=>size/zoom;
  function draw(){
    const span=dimension(),radius=span/2;
    const limit=(size-span)/2;
    x=clamp(x,-limit,limit);z=clamp(z,middle-limit,middle+limit);
    svg.setAttribute('viewBox',[x-radius,z-radius,span,span].join(' '));
    for(const [el,point] of pins){
      el.style.left=(50+100*(point.x-x)/span)+'%';
      el.style.top=(50+100*(point.z-z)/span)+'%';
    }
    board.toggleAttribute('data-zoom',zoom>1);
    minus.disabled=zoom<=1;plus.disabled=zoom>=maxZoom;
  }
  function adjust(scale,u=0,v=0){
    const before=dimension();
    zoom=clamp(scale,1,maxZoom);
    x+=u*(before-dimension());z+=v*(before-dimension());
    draw();
  }
  function makeButton(parent,label,cls,content,action){
    const b=document.createElement('button');
    b.type='button';b.className=cls;b.title=label;
    b.setAttribute('aria-label',label);b.innerHTML=content;
    b.onclick=action;parent.append(b);
    return b;
  }
  function pin(point,cls,content,action){
    const b=makeButton(board,es?point.es:point.en,cls,content,()=>action(point));
    b.onfocus=()=>{
      if(!b.matches(':focus-visible')||zoom===1)return;
      if(Math.max(Math.abs(point.x-x),Math.abs(point.z-z))>.36*dimension()){
        x=point.x;z=point.z;draw();
      }
    };
    pins.push([b,point]);
    return b;
  }
  landmarks.forEach((place,i)=>{
    const area=place.z< -20?'north':place.x<0?'west':place.x>0?'east':'south';
    const stamped=!!(player.stamps & (1<<i));
    const content=`<svg viewBox="0 0 40 40" aria-hidden="true">${icons[area]}</svg><span></span>`;
    const b=pin(place,'place-pin'+(stamped?' stamped':''),content,travel);
    b.dataset.area=area;
    b.querySelector('span').textContent=b.title;
    if(stamped)b.setAttribute('aria-description',es?'Sello conseguido':'Stamp collected');
  });
  flowers.forEach((f,i)=>{
    const done=!!(player.collected & (1<<i));
    const content=done?'<span>✓</span>':'<svg><use href="#flower"/></svg>';
    pin(f,'pin'+(done?' done':''),content,visit).disabled=done;
  });
  const marker=document.createElement('div');
  marker.className='map-player';
  marker.innerHTML=`<svg viewBox="-12 -12 24 24" role="img" aria-label="${es?'Tú':'You'}"><path transform="rotate(${-player.yaw*180/Math.PI})" d="M0-10 8 8 0 5-8 8Z" stroke-linejoin="round" stroke-width="2.2" stroke="white" fill="#1452ca"/></svg>`;
  pins.push([marker,player]);board.append(marker);
  const tools=document.createElement('div');tools.className='map-tools';board.append(tools);
  function tool(label,path,action){
    const icon=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="${path}"/></svg>`;
    return makeButton(tools,label,'',icon,action);
  }
  const minus=tool(es?'Alejar':'Zoom out','M5 12H19',()=>adjust(zoom/2));
  const plus=tool(es?'Acercar':'Zoom in','M5 12H19M12 5V19',()=>adjust(zoom*2));
  tool(es?'Mi ubicación':'My location','M12 2V5M12 19V22M2 12H5M19 12H22M12 5a7 7 0 1 0 0 14a7 7 0 1 0 0-14M11 12h2',
    ()=>{x=player.x;z=player.z;adjust(Math.max(2,zoom))});
  board.onkeydown=e=>{
    const delta=dimension()/6;
    switch(e.key){
      case 'ArrowUp':z-=delta;break;
      case 'ArrowDown':z+=delta;break;
      case 'ArrowLeft':x-=delta;break;
      case 'ArrowRight':x+=delta;break;
      case '+':case '=':adjust(zoom*2);break;
      case '-':adjust(zoom/2);break;
      case 'Home':adjust(1);break;
      default:return;
    }
    e.preventDefault();draw();
  };
  board.onwheel=e=>{
    if(e.ctrlKey||e.metaKey)return;
    const r=board.getBoundingClientRect();
    e.preventDefault();
    adjust(zoom*Math.exp(-e.deltaY*.003),(e.clientX-r.left)/r.width-.5,(e.clientY-r.top)/r.height-.5);
  };
  const pointers=new Map();
  const gesture=()=>{
    const [a,b=a]=pointers.values();
    return {x:(a.clientX+b.clientX)/2,z:(a.clientY+b.clientY)/2,
      width:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)};
  };
  let last;
  board.onpointerdown=e=>{
    if(e.target.closest('.map-tools')||e.button!==0||pointers.size===2)return;
    pointers.set(e.pointerId,e);last=gesture();
    if(pointers.size===2)for(const id of pointers.keys())board.setPointerCapture(id);
  };
  board.onpointermove=e=>{
    if(!pointers.has(e.pointerId))return;
    pointers.set(e.pointerId,e);
    const g=gesture(),dx=last.x-g.x,dz=last.z-g.z;
    if(!board.classList.contains('dragging')&&pointers.size===1&&Math.hypot(dx,dz)<5)return;
    if(!board.hasPointerCapture(e.pointerId))board.setPointerCapture(e.pointerId);
    board.classList.add('dragging');
    const rect=board.getBoundingClientRect(),scale=dimension()/rect.width;
    x+=dx*scale;z+=dz*scale;
    if(g.width&&last.width)adjust(zoom*g.width/last.width,(g.x-rect.left)/rect.width-.5,(g.z-rect.top)/rect.height-.5);
    else draw();
    last=g;
  };
  board.onpointerup=board.onpointercancel=board.onpointerleave=e=>{
    if(!pointers.delete(e.pointerId))return;
    if(pointers.size)last=gesture();
    else board.classList.remove('dragging');
  };
  draw();
  return board;
}
