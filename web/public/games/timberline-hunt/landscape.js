import { animals, places } from './field-guide.js';

// Store lens settings, not bitmap data. A saved photo is the exact same crop
// of the panorama and subjects even after a refresh or language change.
const width = 2172, height = 724;
const images = new Map();
export const subjects = place => Object.keys(animals).filter(id => animals[id].place === place);
export const limit = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
const animalArt = id => 'deluxe/' + id;

async function load(path) {
  if (!images.has(path)) {
    const img = new Image();
    img.src = 'assets/' + path + '.webp';
    images.set(path, img);
  }
  const image = images.get(path);
  try { await image.decode(); }
  catch (error) {
    if (images.get(path) === image) images.delete(path);
    throw error;
  }
}
export function prepare(place, light) {
  return Promise.all([load(places[place].scenes[light]), ...subjects(place).map(id => load(animalArt(id)))]);
}

function bounds(id) {
  const a = animals[id], image = images.get(animalArt(id));
  const h = a.w * image.naturalHeight / image.naturalWidth;
  return { x:a.x, y:a.feet - h/2, w:a.w, h };
}
export function camera(x, y, zoom, light) {
  const z = limit(zoom, 1, 3.5), w = 1086 / z, h = 724 / z;
  return {x:limit(x, w/2, width-w/2), y:limit(y, h/2, height-h/2), zoom:z, light};
}
export function frame(id, light) {
  const {x,y,w,h} = bounds(id);
  return camera(x, y - h*.07, Math.min(1086 * .63 / w, 724 * .70 / h), light);
}
export function inspect(place, shot) {
  const list = subjects(place);
  const w = 1086 / shot.zoom, h = 724 / shot.zoom;
  const distance = id => Math.abs(bounds(id).x - shot.x);
  const id = list.sort((a,b) => distance(a)-distance(b))[0];
  const box = bounds(id);
  const fits = distance(id) + box.w/2 <= w/2 && Math.abs(box.y-shot.y)+box.h/2 <= h/2;
  return {id, fits};
}
export function subjectAt(place, shot, u, v) {
  const x = shot.x + (u-.5) * 1086 / shot.zoom, y = shot.y + (v-.5) * 724 / shot.zoom;
  return subjects(place).find(id => {
    const box = bounds(id);
    return Math.abs(box.x-x) < box.w/2+12 && Math.abs(box.y-y) < box.h/2+12;
  });
}

export function draw(canvas, place, shot) {
  const ctx = canvas.getContext('2d');
  const scene = images.get(places[place].scenes[shot.light]);
  const scale = canvas.width * shot.zoom / 1086;
  ctx.save();
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.scale(scale,scale);
  ctx.translate(-shot.x, -shot.y);
  ctx.imageSmoothingQuality = 'high';
  // Center crop different panorama aspect ratios without stretching.
  const fill = Math.max(width / scene.naturalWidth, height / scene.naturalHeight);
  const sw = scene.naturalWidth * fill, sh = scene.naturalHeight * fill;
  ctx.drawImage(scene, (width-sw)/2, (height-sh)/2, sw, sh);
  for (const id of subjects(place)) {
    const a = animals[id], b = bounds(id);
    if (Math.abs(shot.x-a.x) > 543/shot.zoom + a.w*.7) continue;
    ctx.save();
    ctx.translate(a.x, a.feet);
    ctx.save();
    ctx.scale(a.w*.6,a.w*.083);
    const shadow = ctx.createRadialGradient(0,0,.1,0,0,1);
    shadow.addColorStop(0,place === 'ice' ? '#17274994' : '#1d1308ab');
    shadow.addColorStop(1,'transparent');
    ctx.fillStyle=shadow;
    ctx.fillRect(-1,-1,2,2);
    ctx.restore();
    if(a.flip) ctx.scale(-1,1);
    ctx.drawImage(images.get(animalArt(id)), -a.w/2,-b.h,a.w,b.h);
    ctx.restore();
  }
  ctx.restore();
  // Let a little of the evening sky and reflected ice color the scene.
  if (shot.light) {
    ctx.fillStyle = place === 'ice' ? '#245bcc2e' : '#ae4c1017';
    ctx.fillRect(0,0,canvas.width,canvas.height);
  }
  const shade = ctx.createRadialGradient(canvas.width/2,canvas.height/2,canvas.width*.35,canvas.width/2,canvas.height/2,canvas.width*.64);
  shade.addColorStop(0,'transparent');
  shade.addColorStop(1,'rgba(4,16,30,.34)');
  ctx.fillStyle=shade;
  ctx.fillRect(0,0,canvas.width,canvas.height);
}

export function download(photo, id, star) {
  const card = document.createElement('canvas');
  card.width = 1152; card.height = 1008;
  const c = card.getContext('2d'), a = animals[id];
  c.fillStyle = '#fff6df'; c.fillRect(0,0,1152,1008);
  c.drawImage(photo,36,36);
  c.fillStyle = '#14373b'; c.font='800 68px Baloo, sans-serif';
  c.fillText(a.name, 40, 850, 715);
  const fact = NicoLocale.text(a.fact);
  c.font='800 32px Nunito, sans-serif';
  let line='', y=908;
  for(const word of fact.split(' ')){
    const next=line ? line+' '+word : word;
    if(c.measureText(next).width > 1056){ c.fillText(line,42,y); y+=40; line=word; }
    else line=next;
  }
  c.fillText(line,42,y);
  c.textAlign='right'; c.fillStyle='#13614c';
  c.fillText('Nico’s World',1110,810);
  c.fillText(places[a.place].name,1110,852);
  if(star) {
    c.translate(1040,112); c.fillStyle='#ffd051';c.strokeStyle='#fff6d0';c.lineWidth=7;c.lineJoin='round';
    c.beginPath();
    for(let i=0;i<10;i++){
      const r=i%2 ? 27 : 58;
      c.lineTo(Math.sin(i*Math.PI/5)*r,-Math.cos(i*Math.PI/5)*r);
    }
    c.closePath(); c.fill(); c.stroke();
  }
  savePng(card,id);
}

// A 4:5 print is the reward for visiting all four places. Reuse a single
// tile so even a complete 12-picture sheet fits comfortably on a phone.
export function poster(records) {
  const page = document.createElement('canvas'), tile = document.createElement('canvas');
  page.width=1800; page.height=2250;
  tile.width=540; tile.height=360;
  const c=page.getContext('2d');
  c.fillStyle='#fff5dc'; c.fillRect(0,0,page.width,page.height);
  c.fillStyle='#103c3d'; c.fillRect(0,0,page.width,240);
  c.fillRect(0,2050,page.width,200);
  c.textAlign='center'; c.fillStyle='#ffdc75';
  c.font='800 114px Baloo, sans-serif';
  c.fillText('Wildlife Photo Safari',900,130);
  c.fillStyle='#c4ffdd'; c.font='900 44px Nunito, sans-serif';
  c.fillText('Nico’s World',900,191);
  let stars=0;
  Object.keys(animals).forEach((id,i)=>{
    const a=animals[id], record=records.get(id);
    draw(tile,a.place,record);
    const x=60+(i%3)*570, y=278+Math.floor(i/3)*445;
    c.drawImage(tile,x,y);
    c.fillStyle='#103c3d'; c.font='800 47px Baloo, sans-serif';
    c.fillText(a.name,x+270,y+414,535);
    if(record.star) {
      stars++;
      c.fillStyle='#103c3d'; c.beginPath(); c.arc(x+491,y+49,36,0,2*Math.PI);c.fill();
      c.fillStyle='#ffda61'; c.font='900 45px system-ui';c.fillText('★',x+491,y+64);
    }
  });
  c.fillStyle='#ffdc75'; c.font='800 82px Baloo, sans-serif';
  c.fillText(stars===12?'Wildlife expert':'My photo album',900,2155);
  c.fillStyle='#c4ffdd'; c.font='900 44px system-ui';
  c.fillText('★ '+stars+' / 12',900,2210);
  savePng(page,'album');
}

function savePng(canvas,id) {
  canvas.toBlob(blob=>{
    if(!blob)return;
    const a=document.createElement('a'); a.href=URL.createObjectURL(blob);
    a.download='Nico-Safari-'+id+'.png';
    document.body.append(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),60000);
  });
}
