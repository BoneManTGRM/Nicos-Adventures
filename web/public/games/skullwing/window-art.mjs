import {drawPerson} from './pedestrian-art.mjs';
// Each occupied apartment is a small stage: warm rear wall, resident, glass,
// and sill. Smashing removes the glass while leaving the same room in place.
const ink='#262839', paths=new Map();
function shape(c,d,fill,stroke,width=1) {
  let path=paths.get(d);
  if(!path){path=new Path2D(d);paths.set(d,path);}
  if(fill){c.fillStyle=fill;c.fill(path);}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(path);}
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
    c.save();
    if(room.open){c.scale(1,.92);tornWindow(c,!room.resident);}
    else{c.scale(.86,.86);windowFrame(c);}
    c.restore();
    if(room.resident){
      const p=room.resident;
      c.save();
      if(!room.open){
        // The jamb masks passing sleeves and the sill covers the soles.
        c.beginPath();c.rect(-8.6,-10,17.7,18.4);c.clip();
      }
      if(room.open||room===targetRoom||reduced){
        // Facing the monster, the resident braces on the sill. The shoulders
        // and feet stay at the same height on the first frame of the extraction.
        c.translate(0,8);drawPerson(c,p,0,'alert',room.side);
      }else{
        // People in the other apartments pass the window in short strides.
        const phase=time*1.3+p.stride+room.y*.035;
        c.translate(Math.sin(phase)*3,9.5);
        drawPerson(c,p,time*5+p.stride,'run',Math.cos(phase)>0?1:-1);
      }
      c.restore();
    }
    if(!room.open){
      c.save();c.scale(.86,.86);
      // Reflections stay against the glass edges to leave the figure visible.
      shape(c,'M-10 -11 L-7 -11 L-9 -6 L-10 -5Z M9 1 L10 -2 L10 3 L9 6Z','#e8efc8');
      shape(c,'M-9 -11 L-9 10',null,'#806653',.65);
      shape(c,'M-13 9.7 L13 9.7 L14.5 12 L13 13 L-13 13 L-14 11Z','#cfab82',ink,1.1);
      shape(c,'M-12 10.6 L12 10.6',null,'#fff0c4',.85);
      c.restore();
    }
    if(room===targetRoom&&room.resident){c.scale(.85,.85);markWindow(c,room.open);}
    c.restore();
  }
}
