import { animals, places } from './field-guide.js';
import { camera, draw, download, poster, frame, inspect, prepare, subjectAt, subjects } from './landscape.js';

const $ = id => document.getElementById(id);
const ids = Object.keys(animals), trails = ['savanna','forest','ice'];
const icon = name => '<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
const canvas = $('viewfinder');
const records = new Map();
let sound = true, audio;
let place = 'savanna', mission, shot, currentPhoto;
let pending = 0, ready = false, hint = false, pointer;
let sessionOnly = false;

function owner() {
  const world = JSON.parse(localStorage.getItem('nicos-world-local-save-v4'));
  const profile = world?.profiles?.find(p => p.id === world.activeProfileId);
  return 'nicos-world.photo-safari.v1.'+(profile?.id ?? 'guest');
}
function unavailable() {
  sessionOnly = true;
  $('storage').hidden = false;
}
let key;
try {
  key = owner();
  const saved = JSON.parse(localStorage.getItem(key));
  sound = saved?.sound !== false;
  for (const id of ids) {
    const r = saved?.photos?.[id];
    if (!r || ![r.x,r.y,r.zoom].every(Number.isFinite)) continue;
    records.set(id, {...camera(r.x,r.y,r.zoom,Number(r.light===1)), star:r.star===true});
  }
} catch { unavailable(); }
function persist() {
  if (sessionOnly) return;
  try {
    if (owner() !== key) return unavailable();
    localStorage.setItem(key, JSON.stringify({sound, photos:Object.fromEntries(records)}));
  } catch { unavailable(); }
}
function chime(notes) {
  if (!sound || !window.AudioContext) return;
  try {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') audio.resume().catch(()=>{});
    notes.forEach((frequency,index)=>{
      const time = audio.currentTime + index * .095;
      const osc = audio.createOscillator(), gain = audio.createGain();
      osc.frequency.value = frequency;
      gain.gain.setValueAtTime(.0001,time);
      gain.gain.exponentialRampToValueAtTime(.08,time+.018);
      gain.gain.exponentialRampToValueAtTime(.0001,time+.28);
      osc.connect(gain); gain.connect(audio.destination);
      osc.start(time); osc.stop(time+.29);
    });
  } catch { /* Silent play works without Web Audio. */ }
}
function volume() {
  $('sound').setAttribute('aria-pressed',String(sound));
  $('sound').innerHTML = icon(sound ? 'sound-on' : 'sound-off');
}
$('sound').onclick = () => { sound=!sound; volume(); persist(); chime([659,880]); };

const hasStar = region => subjects(region).some(id=>records.get(id)?.star);
const islandOpen = () => trails.every(hasStar);
const expert = () => ids.every(id=>records.get(id)?.star);
const ratio = list => list.filter(id=>records.has(id)).length + '/' + list.length;
function updateProgress() {
  $('count').textContent = ratio(ids);
  for(const zone of trails) {
    const b = document.querySelector('[data-zone="'+zone+'"]');
    b.setAttribute('aria-pressed',String(place===zone));
    b.querySelector('small').innerHTML=(hasStar(zone) ? icon('spark') : '') + ratio(subjects(zone));
  }
  const unlocked = islandOpen();
  $('island').setAttribute('aria-pressed',String(place==='island'));
  $('island').classList.toggle('unlocked',unlocked);
  $('island').querySelector('use').setAttribute('href',unlocked?'#paw':'#locked');
  $('island').querySelector('strong').textContent = unlocked ? places.island.name : 'Secret island';
  $('island').querySelector('small').textContent = !unlocked ? 'Earn a quiz star on each trail.' :
    expert() ? 'Wildlife expert' : 'A hidden bear awaits!';
  $('keys').textContent = unlocked ? ratio(['kodiak']) : trails.filter(hasStar).length+'/3';
  for(const btn of $('lineup').children) {
    const data = records.get(btn.dataset.animal);
    btn.querySelector('span').innerHTML = data?.star ? icon('spark') : data ? icon('camera') : '';
  }
}

function nextClue(region, skip) {
  const all = subjects(region);
  const fresh = all.filter(id => id !== skip);
  // Unseen animals come first. After the first round, revisit unearned stars.
  const pool = fresh.filter(id => !records.has(id));
  if (pool.length) return pool[0];
  const review = fresh.filter(id => !records.get(id)?.star);
  const options = review.length ? review : fresh;
  return options[Math.floor(Math.random()*options.length)] || all[0];
}
function request(id, show=false) {
  mission = id; hint = show;
  $('clue').textContent = hint ? animals[id].name : animals[id].clue;
  $('hint').textContent = hint ? 'Hide' : 'Hint';
  $('hint').setAttribute('aria-pressed',String(hint));
  for(const btn of $('lineup').children) btn.classList.toggle('reveal', hint && btn.dataset.animal===id);
}
$('hint').onclick=()=>request(mission,!hint);

function paint(next) {
  shot = next;
  draw(canvas,place,shot);
  $('zoom').textContent = shot.zoom.toFixed(1)+'×';
  $('plus').disabled = shot.zoom>=3.5;
  $('minus').disabled = shot.zoom<=1;
  const match = inspect(place,shot);
  $('caption').textContent = match.fits ? '' : 'Tap an animal to fit it in the frame.';
  for(const btn of $('lineup').children)
    btn.setAttribute('aria-pressed',String(match.fits && match.id===btn.dataset.animal));
}

async function enter(region, target, light=0, keep=false) {
  if(region==='island' && !islandOpen()) {
    $('island').querySelector('small').textContent='Answer one question on each trail to open the island.';
    return;
  }
  const token = ++pending;
  ready = false; pointer = null;
  $('loading').hidden = false; $('retry').hidden=true;
  $('loading').querySelector('span').textContent='Opening the trail…';
  for (const btn of document.querySelectorAll('#camera-body button:not(#retry)')) btn.disabled=true;
  try { await prepare(region,light); }
  catch {
    if(token!==pending)return;
    $('loading').querySelector('span').textContent='Trail unavailable. Please reconnect.';
    $('retry').hidden=false;
    $('retry').onclick=()=>enter(region,target,light,keep);
    return;
  }
  if(token!==pending)return;
  $('loading').hidden = true;
  for (const btn of document.querySelectorAll('#camera-body button')) btn.disabled=false;
  place=region;
  const list=subjects(place).sort((a,b)=>animals[a].x-animals[b].x);
  $('screen').dataset.habitat = place;
  $('lineup').replaceChildren(...list.map(id=>{
    const btn = document.createElement('button');
    btn.dataset.animal = id; btn.setAttribute('aria-label',animals[id].name);
    btn.innerHTML='<img alt="" src="assets/deluxe/'+id+'.webp"><span></span>';
    btn.onclick=()=>{paint(frame(id,shot.light));chime([554]);};
    return btn;
  }));
  $('light').setAttribute('aria-pressed',String(Boolean(light)));
  request(target || nextClue(place),keep && hint);
  // Start fresh trails with an easy first photo. For later clues, explore
  // the scene instead of automatically revealing the answer.
  const first = subjects(place)[0];
  const start = frame(first, light);
  if(place==='island') start.zoom = 1.25;
  paint(keep ? {...shot,light} : start);
  updateProgress();
  ready = true;
}
for(const zone of trails) {
  const b = document.createElement('button');
  b.dataset.zone = zone;
  b.innerHTML = '<img alt="" src="assets/'+places[zone].banner+'.webp"><strong>'+places[zone].name+'</strong><small></small>';
  $('trails').append(b);
}
for(const b of document.querySelectorAll('[data-zone]')) b.onclick = () => {
  enter(b.dataset.zone);
  if(b.dataset.zone==="island" && !islandOpen())return;
  $('camera-body').scrollIntoView({block:'nearest'});
};
$('light').onclick=()=>enter(place,mission,1-shot.light,true);
function zoom(delta) {
  paint(camera(shot.x,shot.y,shot.zoom+delta,shot.light));
}
$('minus').onclick=()=>zoom(-.25);
$('plus').onclick=()=>zoom(.25);

canvas.onpointerdown=e=>{
  if(!ready || !e.isPrimary || e.button!==0)return;
  canvas.setPointerCapture(e.pointerId);
  pointer={x:e.clientX, y:e.clientY, shot, id:e.pointerId, moved:false};
};
canvas.onpointermove=e=>{
  if(!pointer || pointer.id!==e.pointerId)return;
  const dx=e.clientX-pointer.x, dy=e.clientY-pointer.y;
  if(!pointer.moved && Math.hypot(dx,dy)<5)return;
  pointer.moved=true;
  const s=pointer.shot, k=1086 / canvas.clientWidth / s.zoom;
  paint(camera(s.x-dx*k,s.y-dy*k,s.zoom,s.light));
};
canvas.onpointerup=e=>{
  if(!pointer || pointer.id!==e.pointerId)return;
  if(!pointer.moved) {
    const r=canvas.getBoundingClientRect();
    const id=subjectAt(place,shot,(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);
    if(id) paint(frame(id,shot.light));
  }
  pointer=null;
};
canvas.onlostpointercapture=()=>{pointer=null;};
canvas.onkeydown=e=>{
  if(!ready)return;
  const code=e.key;
  const delta={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[code];
  if(delta) paint(camera(shot.x+delta[0]*55,shot.y+delta[1]*55,shot.zoom,shot.light));
  else if(code==='+'||code==='-')zoom(code==='+' ? .25 : -.25);
  else if(code==='Enter'||code===' ')takePhoto();
  else return;
  e.preventDefault();
};

function takePhoto() {
  if(!ready || $('picture').open)return;
  const {id,fits}=inspect(place,shot);
  if(!fits) {
    paint(frame(id,shot.light));
    $('caption').textContent='Camera ready!';
    return;
  }
  records.set(id,{...shot,star:records.get(id)?.star===true});
  persist();updateProgress();
  chime(id===mission?[523,659,784]:[440,554]);
  openPhoto(id,false);
}
$('snap').onclick=takePhoto;

function openPhoto(id, album) {
  currentPhoto=id;
  const a = animals[id];
  const matched = id===mission;
  $('verdict').textContent = album ? 'Photo saved' : records.size===ids.length ? 'Poster in your album!' : matched ? 'Found it!' : 'Another friend!';
  $('species').textContent = a.name;
  draw($('photo'),a.place,records.get(id));
  $('photo').setAttribute('aria-label',a.name);
  $('fact').textContent = a.fact;
  $('ask').querySelector('span').textContent = a.question;
  $('reply').textContent = '';
  $('reply').dataset.star = 'false';
  $('next').textContent = album ? 'Back to album' : !matched ? 'Keep looking' :
    place==='island' ? 'Return to the savanna' : 'Next clue';
  let bonus=false;
  $('answers').replaceChildren(...a.options.map((label,i)=>{
    const btn=document.createElement('button');
    btn.dataset.answer=String(i); btn.textContent=label;
    btn.onclick=()=>{
      if(i!==a.correct) {
        btn.disabled = true;
        $('reply').textContent='Read the fact and try again.';
        return;
      }
      const locked=!islandOpen();
      records.get(id).star=true;
      bonus=locked && islandOpen();
      persist(); updateProgress();
      for(const answer of $('answers').children) answer.disabled=true;
      btn.classList.add('win');
      $('reply').dataset.star='true';
      $('reply').innerHTML = icon('spark')+'<span>'+(bonus ? 'Island unlocked!' : expert() ? 'All 12 stars! Wildlife expert!' : 'Star earned!')+'</span>';
      if(bonus && !album) $('next').textContent='Visit the island';
      chime(bonus || expert() ? [523,659,784,1046,1318] : [659,830,988]);
      if(album) updateAlbum();
      $('next').scrollIntoView({block:'nearest'});
    };
    return btn;
  }));
  $('next').onclick=()=>{
    $('picture').close();
    if(album)return;
    if(bonus) enter('island');
    else if(place==='island') enter('savanna');
    else if(matched) request(nextClue(place,id));
    $('camera-body').scrollIntoView({block:'nearest'});
  };
  $('picture').showModal();
  $('picture').scrollTop=0;
}
$('save-photo').onclick=()=>download($('photo'),currentPhoto,records.get(currentPhoto).star);

function updateAlbum() {
  $('album-copy').textContent = records.size===ids.length ? 'Your album is full! Try new light for your photos.' : 'Tap a blank spot to explore its trail.';
  $('save-album').hidden = records.size!==ids.length;
  $('save-album').disabled = true;
  $('collection').replaceChildren(...ids.map(id=>{
    const a=animals[id], r=records.get(id);
    const card=document.createElement('button');
    card.dataset.card=id;
    const name=document.createElement('span');
    const locked=a.place==='island' && !islandOpen();
    name.textContent=locked ? 'Secret island' : a.name;
    card.append(name);
    if(!r) {
      card.insertAdjacentHTML('afterbegin', icon(locked ? 'locked' : 'paw'));
      card.disabled=locked;
      card.onclick=()=>{
        $('album-page').close(); enter(a.place,id);
        $('camera-body').scrollIntoView({block:'nearest'});
      };
      return card;
    }
    card.className='printed';
    const small=document.createElement('canvas');
    small.width=360; small.height=240;
    card.prepend(small); card.disabled=true;
    if(r.star)card.insertAdjacentHTML('beforeend',icon('spark'));
    prepare(a.place,r.light).then(()=>{
      if(!card.isConnected)return;
      draw(small,a.place,r);
      card.disabled=false;
      if(!$('collection').querySelector('button:disabled')) $('save-album').disabled=false;
      card.onclick=()=>openPhoto(id,true);
    }).catch(()=>{name.textContent='Trail unavailable. Please reconnect.';});
    return card;
  }));
}
$('save-album').onclick=()=>poster(records);
$('album').onclick=()=>{updateAlbum();$('album-page').showModal();};
for(const close of document.querySelectorAll('[data-close]')) close.onclick=()=>close.closest('dialog').close();

volume();
updateProgress();
enter('savanna');
