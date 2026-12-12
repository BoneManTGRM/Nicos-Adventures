import {flowers,houses,trees,stalls,church,fountain,landmarks,pines,roads,bridges,limits} from './layout.js';
import {trails,stops,trailhead,forest} from './highlands.js';
import './atlas.css';

// The camera is in the same X/Z coordinates as the explorable valley.
const size=limits.right-limits.left+8, maxZoom=4;
const clamp=(x,min,max)=>Math.min(max,Math.max(min,x));
const paths=lines=>lines.map(line=>' M'+line.map(([x,z])=>x+' '+z).join('L')).join('');
const icons={
  lake:'<path d="M4 21 14 9l5 7 7-10 11 15Z" fill="#97e3ca"/><path d="m10 14 4-5 4 5-4-1ZM22 12l4-6 5 7-4-2-2 2Z" fill="#fff"/><path d="M5 24q4 3 8 0t8 0 8 0 6 0M10 30q5 3 10 0t10 0" fill="none" stroke="#7ce6ff" stroke-width="2.8" stroke-linecap="round"/>',
  cabin:'<path d="M8 17h24v14H8ZM26 8h4v9h-4Z" fill="#ffbf74"/><path d="M5 19 20 6l15 13Z" fill="#f47744"/><path d="M5 19 20 6l15 13" fill="none" stroke="#fff7db" stroke-width="2.8"/><path d="M11 21h6v10h-6ZM21 21h8v7h-8Z" fill="#713f34"/><path d="M22 22h6v5h-6Z" fill="#fff2a6"/>',
  sky:'<circle cx="27" cy="12" r="6" fill="#ffd551"/><path d="M3 27 15 9l9 13 4-4 10 10Z" fill="#8fc5e7"/><path d="m9 18 6-9 6 9-5-2-2 3-2-3Z" fill="#fff"/><path d="M8 29h24M13 29v5m14-5v5" fill="none" stroke="#ffda8b" stroke-width="2.5"/>',
  trailhead:'<path d="M20 6v28" fill="none" stroke="#ffeab6" stroke-width="4"/><path fill="#ffb127" d="M6 9h24l6 4-6 4H6Z"/><path fill="#90e6d5" d="M33 20H10l-6 4 6 4h23Z"/>',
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
  const routes='M0 30V-10 M-15-10V6H15V-6H-9V6 M-16-10H6V-19 M0-42V-52'+paths(roads);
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
    <path d="M-1.4-47 0-48.5 1.4-47M-1.4-49.5 0-51 1.4-49.5" fill="none" stroke="#416357" stroke-linecap="round" stroke-width=".8"/>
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
export function villageMap(player,es,visit,travel,high=false,hike) {
  const middle=high?-96:4;
  const onSheet=Math.abs(player.z-middle)<=size/2-2.5;
  const board=document.createElement('div');
  board.className=high?'board valley highlands':'board valley';board.tabIndex=0;
  board.setAttribute('role','group');
  board.setAttribute('aria-label',high?(es?'Mapa de la montaña':'Mountain map'):(es?'Mapa de Tlalmanalco':'Tlalmanalco map'));
  board.innerHTML=high?highlandTerrain():terrain();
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
  function destination(place,area,stamped,action){
    const content=`<svg viewBox="0 0 40 40" aria-hidden="true">${icons[area]}</svg><span></span>`;
    const b=pin(place,'place-pin'+(stamped?' stamped':''),content,action);
    b.dataset.area=area;
    b.querySelector('span').textContent=b.title;
    if(stamped)b.setAttribute('aria-description',high?(es?'Animal observado':'Animal spotted'):(es?'Sello conseguido':'Stamp collected'));
  }
  if(high){
    stops.forEach((place,i)=>{
      destination(place,['lake','cabin','sky'][i],player.sightings & (1<<i),travel);
    });
    destination(trailhead,'trailhead',false,()=>hike());
  }else{
    landmarks.forEach((place,i)=>{
      const area=place.z< -20?'north':place.x<0?'west':place.x>0?'east':'south';
      destination(place,area,player.stamps & (1<<i),travel);
    });
    flowers.forEach((f,i)=>{
      const done=!!(player.collected & (1<<i));
      const content=done?'<span>✓</span>':'<svg><use href="#flower"/></svg>';
      pin(f,'pin'+(done?' done':''),content,visit).disabled=done;
    });
  }
  const marker=document.createElement('div');
  marker.className='map-player';
  marker.innerHTML=`<svg viewBox="-12 -12 24 24" role="img" aria-label="${es?'Tú':'You'}"><path transform="rotate(${-player.yaw*180/Math.PI})" d="M0-10 8 8 0 5-8 8Z" stroke-linejoin="round" stroke-width="2.2" stroke="white" fill="#1452ca"/></svg>`;
  if(onSheet){pins.push([marker,player]);board.append(marker)}
  const tools=document.createElement('div');tools.className='map-tools';board.append(tools);
  function tool(label,path,action){
    const icon=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="${path}"/></svg>`;
    return makeButton(tools,label,'',icon,action);
  }
  const minus=tool(es?'Alejar':'Zoom out','M5 12H19',()=>adjust(zoom/2));
  const plus=tool(es?'Acercar':'Zoom in','M5 12H19M12 5V19',()=>adjust(zoom*2));
  if(onSheet)tool(es?'Mi ubicación':'My location','M12 2V5M12 19V22M2 12H5M19 12H22M12 5a7 7 0 1 0 0 14a7 7 0 1 0 0-14M11 12h2',
    ()=>{x=player.x;z=player.z;adjust(Math.max(2,zoom))});
  else tool(es?'Ver mapa completo':'Fit map','M4 10V4H10M14 4H20V10M20 14V20H14M10 20H4V14',()=>adjust(1));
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

// The alpine sheet overlaps the northern road on the town sheet. The paths
// and tree clearings use the same coordinates as the walkable 3D terrain.
function highlandTerrain(){
  const route=paths(trails);
  const pine=({x,z,scale})=>`<g transform="translate(${x} ${z}) scale(${scale})">
    <ellipse cy="1.5" rx="2.15" ry="1.1" fill="#1a5252" opacity=".21"/>
    <path fill="${z< -114?'#508297':'#247661'}" d="M0-3.9 1.6-.8H1l1.4 2.6h-4.8L-1-.8h-.6Z"/>
    <path fill="${z< -114?'#f8fffa':'#70b058'}" d="M0-3.9 1.1-1.6 0-2v2.2l-1.8 1.2 1.1-2.2h-.9Z"/></g>`;
  return `<svg class="terrain" viewBox="-57 -153 114 114" aria-hidden="true">
    <defs>
      <linearGradient id="altitude" x2="0" y2="1">
        <stop stop-color="#719daa"/><stop offset=".6" stop-color="#80bb80"/><stop offset="1" stop-color="#b5d36c"/>
      </linearGradient>
      <radialGradient id="lagoon"><stop stop-color="#1988bb"/><stop offset=".78" stop-color="#26bbc4"/><stop offset="1" stop-color="#a0f4dd"/></radialGradient>
    </defs>
    <rect x="-58" y="-154" width="116" height="116" fill="url(#altitude)"/>
    <path fill="#abd882" d="M-57-103Q-46-77-29-84T8-94Q29-111 57-93V-56Q25-74 5-60T-57-72Z"/>
    <path fill="#a2c9bc" d="M-57-153H57V-106L40-101 25-106 14-101 7-108-8-100-21-104-42-95-57-106Z"/>
    <path fill="#d3e9eb" d="M-57-153H57V-114L43-109 38-114 23-109 11-114-1-107-16-112-33-106-40-110-57-101Z"/>
    <path fill="#f5fbfc" d="M-57-153H57V-124L44-115 32-121 24-114 13-124 0-117-12-120-23-111-40-116-57-112Z"/>
    <path fill="none" stroke="#a5d6dc" stroke-width=".65" d="M-55-139Q-32-125-26-134T-4-139M16-142Q33-131 52-140M-48-119Q-34-123-25-116M18-122Q33-116 37-125"/>
    <path fill="#aedaef" d="M-57-154H57V-141L38-138 13-142 0-146-19-140-32-144-57-136Z"/>
    <path fill="#8292ad" d="M-57-128-48-139-43-135-33-148-24-141-20-144-9-134-24-128-36-131Z M8-136 23-149H30L50-134 46-128 24-136Z"/>
    <path fill="#adbad0" d="M-57-128-48-139-49-134-43-135-33-148-36-131Z M8-136 23-149H26L22-139Z"/>
    <path fill="#fff" d="M-40-139-33-148-24-141-20-144-14-138-21-140-25-137-31-141-33-139-35-142Z M15-142 23-149H30L41-141 34-143 31-141 25-146 24-143 21-145Z"/>
    <path fill="#f0703c" d="M23-149H30L36-144 30-146 28-141 26-147 21-144Z"/>
    <path stroke="#fff4e7" stroke-width="2.8" fill="none" stroke-linecap="round" d="M27-151Q29-154 33-152T40-154"/>
    ${forest.filter(tree=>tree.z> -131).map(pine).join('')}
    <g stroke-linecap="round" stroke-linejoin="round" fill="none">
      <path d="${route}" stroke="#aa794c" stroke-width="3.7"/>
      <path d="${route}" stroke="#ffe2a3" stroke-width="3"/>
      <path d="${route}" stroke="#d09a5b" stroke-dasharray=".9 2.3" stroke-width=".65"/>
    </g>
    <g transform="translate(-29 -91)">
      <circle r="12.1" fill="url(#lagoon)" stroke="#f3e2ae" stroke-width="1.4"/>
      <path fill="none" stroke="#b0f9f7" stroke-linecap="round" stroke-width=".7" d="M-8-5q1 1 2 0t2 0M2-8h4M2 6q1 1 2 0t2 0M-7 4h3M2-1h8"/>
      <path d="M-4 10v5H4v-5Z" stroke="#98552f" fill="#f4a45e" stroke-width=".65"/>
      <path stroke="#98552f" stroke-width=".35" d="M-2 10v5m2 0v-5m2 0v5"/>
    </g>
    <g transform="translate(31 -91)">
      <rect x="-5.8" y="-3.7" width="11.6" height="8.5" rx=".5" fill="#a95530"/>
      <path fill="#e67b40" d="M-5.8-3.7H5.8V0H-5.8Z"/>
      <path d="M-6 0H6M-6-4H6" stroke="#ffdd99" stroke-width=".7"/>
      <rect x="2" y="-2.7" width="2" height="2" fill="#753b2c"/>
      <path d="M3-3Q0-5 3-6T3-10" fill="none" stroke="#fffbdf" opacity=".8" stroke-width="1.3" stroke-linecap="round"/>
    </g>
    <circle cx="0" cy="-132" r="5" fill="#e8bc7d" stroke="#95613a" stroke-width=".9"/>
    <g transform="translate(-28 -91) rotate(-13)" stroke="#392742" stroke-linejoin="round">
      ${[-1,1].map(s=>`<g transform="scale(${s} 1)" stroke-width=".8">
        <path fill="#ff9f25" d="M0 1Q.6-3 6-5Q8-3 4.5 1Q6 6 2 5Z"/>
        <path fill="none" d="M.5.8 5 1M.5 1 4-2M.5 1 3 4M0 0 1.6-3.5"/>
        <circle fill="#fff" stroke="none" cx="5.2" cy="-2.7" r=".6"/></g>`).join('')}
      <path d="M0-1V4" stroke-width="1.5"/>
    </g>
    <g transform="translate(41 -96)">
      <path fill="#ab633e" stroke="#693c36" stroke-width=".65" d="M3 5Q7 2 3-1Q5-8 2-7Q1-7 0-2Q-3-9-4-6Q-5-5-3-1Q-7 3-3 5Q0 7 3 5Z"/>
      <ellipse cy="3.4" rx="3" ry="2.1" fill="#ffe9c1"/>
      <path d="M-2.1 1h.1M2.1 1h.1M0 3h.1" stroke="#392a35" stroke-linecap="round" stroke-width="1.4"/>
    </g>
    <g transform="translate(-18 -124) rotate(-12)">
      <path d="M3-2 10-2.4 3-.5Z" fill="#603047"/>
      <path d="M-2 2-8 6-4 1-9-6Q-1-6 0-1Q5-7 5-1Q4 3-2 2Z" fill="#138972" stroke="#14515e" stroke-width=".65"/>
      <path d="M-2 0-9-6Q-1-6 0-1Z" fill="#55cdd2"/><path fill="#e84178" d="M4 0Q3 3-1 2L1 0Z"/>
      <circle cx="3.2" cy="-1.9" r=".75" fill="#fff"/>
    </g>
  </svg>`;
}
