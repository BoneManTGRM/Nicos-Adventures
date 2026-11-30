// Each occupied apartment is a small stage: warm rear wall, resident, glass,
// and sill. Smashing removes the glass while leaving the same room in place.
const ink='#262839', paths=new Map();
function shape(c,d,fill,stroke,width=1) {
  let path=paths.get(d);
  if(!path){path=new Path2D(d);paths.set(d,path);}
  if(fill){c.fillStyle=fill;c.fill(path);}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(path);}
}
const looks=[
  {shirt:'#55b8ac',skin:'#c78254',hair:'#543b35'}, {shirt:'#db675b',skin:'#f1bb82',hair:'#623d42'},
  {shirt:'#91a1e1',skin:'#965b42',hair:'#332e3b'}, {shirt:'#7ebd72',skin:'#efbb95',hair:'#bb764a'},
  {shirt:'#e87591',skin:'#cf9266',hair:'#43333c'}, {shirt:'#619fd8',skin:'#be865c',hair:'#604547'}
];

export function drawWindowResident(c,p,time,reduced,pose='inside',facing=p.dir) {
  const style=p.style%looks.length,{shirt,skin,hair}=looks[style];
  const wave=reduced?.35:Math.sin(time*(pose==='inside'?3.4:6.4)+p.stride);
  const held=pose==='held';
  c.save();c.scale(facing,1);c.lineCap='round';c.lineJoin='round';
  // Loose trouser legs and shoes retain the figure's silhouette in a giant hand.
  c.save();
  if(pose==='street'){
    c.translate(0,3);c.rotate(wave*.19);c.scale(1+Math.abs(wave)*.24,1);c.translate(0,-3);
  }
  shape(c,'M-3 2 L3 2 L4 8 L5 9 L5 10 L1 10 L0 5 L-1 9 L-4 10 L-5 9 L-4 7Z','#394760',ink,.85);
  c.restore();
  c.save();c.translate(2,-1.9);c.rotate((held?-.13:pose==='open'?-.54:-.76)+wave*.26);
  if(pose==='open'){
    shape(c,'M0 -1 L4 -1.3 L8 -2.4 L9 -4 Q10 -4.6 10 -3 L11.2 -3.4 Q12 -3.2 11.2 -2 L9.6 -.5 L5 1.2 L.5 1.4Z',skin,ink,.88);
  }else{
    shape(c,'M0 -1 Q2 -1.4 4 -.6 L5.4 -4 Q6 -5.5 7 -4.3 L7.2 -2.5 L6 2 Q5.5 3 4 2.8 L0 1.2Z',skin,ink,.85);
  }
  c.restore();
  shape(c,'M-3 -3 Q0 -4.5 3 -3 L4 -1 L3 3.8 Q-1 5 -3.7 3.3 L-4 -.6 L-4.8 2.2 Q-6 3 -6.2 1.4 L-5.3 -1.7Z',shirt,ink,.9);
  shape(c,'M-2 -3 L0 -1.5 L2 -3 M.2 -.2 L.5 1.5',null,'#f5e1cd',.7);
  shape(c,'M-3.7 -8 Q-3.4 -11 .1 -10.9 Q3.6 -11 4.1 -8.7 L4.5 -5.2 Q3.6 -3.4 1 -3 Q-1.8 -2.8 -3 -4.9 L-3.9 -5.4 Q-5 -6.8 -3.7 -7Z',skin,ink,1);
  if(style%3===0){
    shape(c,'M-4 -7.6 Q-5 -10 -3.5 -11 Q-2.2 -12.2 -.5 -11.2 Q1.8 -13 3.2 -11.2 Q4.8 -10.4 4 -9.2 Q2.6 -8.6 1.2 -9.3 L-1 -7.9 L-2 -6.8Z',hair,ink,.75);
  }else if(style%3===1){
    shape(c,'M-4 -7.7 L-3.8 -10.8 Q-.5 -13.1 3.5 -10.8 L4 -9.8 L6 -9.3 L6 -8.5 L1 -8.6 L-3.2 -7.5Z',shirt,ink,.8);
    shape(c,'M-2.7 -10 Q0 -11 2.3 -10.4',null,'#fff0d7',.55);
  }else{
    shape(c,'M-3.6 -5.6 Q-6.5 -8.5 -4.4 -10.5 Q-3 -12.3 -1.5 -11.7 Q1.3 -13.2 3 -11.1 Q5.5 -10.4 4 -8.7 L1.2 -9 L-2 -7Z',hair,ink,.85);
  }
  c.fillStyle=ink;c.fillRect(1.8,-7.4,1,1.3);
  shape(c,'M1.4 -4.6 L2.6 -4.7',null,'#884f4e',.65);
  c.restore();
}

function windowFrame(c) {
  shape(c,'M-12 -12 L-10 -14 L11 -14 L13 -12 L13 13 L-12 13Z','#564453',ink,1.5);
  shape(c,'M-10 -11 L11 -11 L11 10 L-10 10Z','#f0aa59');
  shape(c,'M-10 -11 L-6 -8 L-6 7 L-10 10Z','#b77349');
  shape(c,'M-6 -8 L11 -8 L11 -11 L-10 -11Z','#ffe2a1');
  // A framed picture and the edge of a sofa give the room an interior scale.
  shape(c,'M5 -5 L9 -5 L9 -.5 L5 -.5Z','#b67552');
  shape(c,'M6 -4 L8 -4 L8 -2 L6 -2Z','#f7cb82');
  shape(c,'M-10 7 L-7 4 L-4 4 L-3 10 L-10 10Z','#a95c44');
}

function tornWindow(c,empty) {
  shape(c,'M-13 -9 L-10 -11 L-12 -15 L-6 -13 L-2 -16 L1 -13 L7 -14 L9 -12 L14 -13 L12 -7 L15 -4 L12 -.5 L15 4 L11 8 L12 13 L6 12 L1 15 L-4 12 L-11 14 L-11 9 L-15 6 L-12 2 L-15 -2 L-12 -4Z','#8f7171',ink,1.3);
  shape(c,'M-10 -9 L-7 -10 L-7 -12.5 L-3 -11 L0 -13 L4 -10.5 L8 -11 L11 -9 L10 -5 L12 -3 L10 .5 L11 5 L8 9 L6 11 L1 10 L-3 12 L-6 10 L-9 10 L-9 6 L-12 4 L-10 1 L-12 -2 L-10 -4Z',empty?'#40404d':'#89564c',ink,1.1);
  shape(c,'M-7 -9 L-3 -8 L-.5 -10 L4 -8.2 L7 -8.6 L7 6 L3 8.4 L-2 8 L-6 6Z',empty?'#59515b':'#d38e51');
  shape(c,'M2.8 -4 L6 -4 L6 .3 L2.8 .3Z',empty?'#756268':'#ac724d');
  shape(c,'M-11 -10 L-9 -11.7 L-7.8 -7.6Z M7 9 L10 6 L9.3 10Z','#a9dcdc',ink,.55);
  shape(c,'M-12 8 L-9 11 L-5.8 10 M1 13 L5.9 11 L8 11.4 M7 -13 L10 -11',null,'#eab981',1);
  shape(c,'M-11 -12 L-15 -14 L-14.5 -17 M12 4 L15 6 L15.5 9',null,'#483845',1.05);
}

function markWindow(c,open) {
  // Short corner brackets leave the glass, the person and the punch visible.
  const d=open?'M-20 -10 v-8 h8 M12 -18 h8 v8 M20 11 v7 h-8 M-12 18 h-8 v-7':
    'M-16 -9 v-7 h7 M9 -16 h7 v7 M16 9 v7 h-7 M-9 16 h-7 v-7';
  shape(c,d,null,'#24303c',3);
  shape(c,d,null,open?'#96ffe2':'#ffdf77',1.5);
}

export function drawRooms(c,b,{ground,height,time=0,reduced=false,targetRoom=null}={}) {
  if(!b.rooms)return;
  for(const room of b.rooms){
    if(ground!==undefined&&(room.y>ground+20||room.y<ground-height-20))continue;
    c.save();c.translate(room.x,-room.y);c.lineJoin='round';c.lineCap='round';
    if(room.open){
      c.save();c.scale(1.36,1.18);tornWindow(c,!room.resident);c.restore();
    }else windowFrame(c);
    if(room.resident)drawWindowResident(c,room.resident,time,reduced,room.open?'open':'inside',room.side);
    if(!room.open){
      // Reflections and glazing bars frame the face without hiding it.
      shape(c,'M-10 -11 L-6 -11 L-9 -4 L-10 -3Z M8 0 L10 -4 L10 3 L8 8Z','#e8efc8');
      shape(c,'M-8 -11 L-8 10 M-10 -9.7 L11 -9.7',null,'#806653',.88);
      shape(c,'M-13 9.7 L13 9.7 L14.5 12 L13 13 L-13 13 L-14 11Z','#cfab82',ink,1.1);
      shape(c,'M-12 10.6 L12 10.6',null,'#fff0c4',.85);
    }
    if(room===targetRoom&&room.resident)markWindow(c,room.open);
    c.restore();
  }
}
