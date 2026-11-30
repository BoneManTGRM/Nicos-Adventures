// Paint the same little air racer in the sky, in a monster's hands and during a throw.
const ink='#273347', gold='#ffd878', paths=new Map();
function paint(c,d,fill,stroke,width=1.2){
  let path=paths.get(d);
  if(!path){path=new Path2D(d);paths.set(d,path);}
  if(fill){c.fillStyle=fill;c.fill(path);}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(path);}
}

export function drawAttackPlane(c,dir,time,reduced){
  c.save();c.scale(dir,1);c.lineJoin='round';c.lineCap='round';
  // Far wing, vertical fin and horizontal stabilizer behind the fuselage.
  paint(c,'M-5 0 L-12 -13 Q-13 -15 -9 -15 L-6 -15 L7 -3 Z','#40909c',ink);
  paint(c,'M-12 -12 L-4 -12 L-6 -15 L-10 -15 Q-13 -15 -12 -12Z','#f2d08e',ink,.55);
  paint(c,'M-18 1 L-23 -9 Q-24 -11 -20 -11 L-17 -11 L-8 0Z','#e14e44',ink);
  paint(c,'M-21 -8 L-15 -7 L-13 -5 L-20 -6Z','#ffdc9d');
  paint(c,'M-19 -1 L-24 4 Q-25 5 -22 5 L-12 4 L-8 0Z','#55afad',ink,.95);
  // Cream cowling and two-tone belly with a bubble canopy and a dash of reflection.
  paint(c,'M-22 -1 Q-18 -3 -7 -3 L-3 -5 Q8 -8 17 -4 Q21 -3 21 0 Q21 4 16 5 Q5 8 -6 5 L-20 2Z','#ffbb54',ink,1.55);
  paint(c,'M-21 -1 Q-12 -2 -5 -2 Q6 -6 15 -4 L17 -2 Q7 -2 -1 0 L-18 1Z','#fff0c6');
  paint(c,'M-16 1 L-6 2 Q1 2 10 0 L13 2 Q5 5 -5 4 L-15 2Z','#c64445');
  paint(c,'M-5 -4 Q-2 -12 5 -11 Q9 -11 12 -5 Q7 -3 -5 -4Z','#63d1d6',ink,1.1);
  paint(c,'M1 -9 Q4 -11 6 -9 L2 -5 L-1 -5Z','#d7ffef');
  paint(c,'M6 -10 L8 -5',null,'#325968',.75);
  // The foreshortened near wing reads as a wing even at phone scale.
  paint(c,'M2 0 L9 2 L-6 14 Q-8 16 -13 14 L-15 13 Q-16 12 -13 10Z','#69c1bf',ink,1.35);
  paint(c,'M4 2 L7 2 L-7 13 L-10 13Z','#b6e0cc');
  paint(c,'M-13 10 L-5 12 L-8 14 Q-10 15 -14 13 L-15 12Z','#e95b47',ink,.6);
  paint(c,'M14 -5 Q19 -5 21 -2 L21 2 Q20 5 15 5 Q17 1 14 -5Z','#e95643',ink,.9);
  // The elliptical prop disc collapses as its paddle passes edge-on.
  const blade=reduced?.8:.32+.68*Math.abs(Math.cos(time*25));
  c.save();c.translate(22,0);c.rotate(-.16);c.scale(1,blade);
  paint(c,'M-.8 -1 Q-3 -7 -.6 -11 Q1.2 -12 1.2 -8 L.7 -.7 Q3 5 1.4 10 Q.2 12 -.9 9Z','#f4e5bb',ink,.8);
  c.restore();paint(c,'M20 -2 Q23 -3 24 0 Q23 2.5 20 2Z',gold,ink,.8);
  c.restore();
}

export function drawPlane(c,p,time,reduced){
  c.save();c.translate(p.x,-p.y);c.rotate(p.angle||0);
  if(p.state==='flying'){
    c.save();c.scale(p.dir,1);
    const length=reduced?26:27+Math.sin(time*12+p.x*.01)*4;
    const wake=c.createLinearGradient(-length-10,0,-16,0);
    wake.addColorStop(0,'rgba(186,237,234,0)');wake.addColorStop(1,'rgba(231,248,219,.62)');
    c.strokeStyle=wake;c.lineWidth=1.6;c.lineCap='round';c.beginPath();
    c.moveTo(-length-10,2.4);c.quadraticCurveTo(-26,4,-16,2.5);
    c.moveTo(-length-5,0);c.lineTo(-17,.2);c.stroke();c.restore();
  }
  drawAttackPlane(c,p.dir,time,reduced);
  c.restore();
}

export function drawAirFlash(c,p){
  c.save();c.translate(p.x,-p.y);c.rotate(Math.atan2(-p.vy,p.vx));
  paint(c,'M-15 0 L-6 -2 L2 -2 L6 0 L2 2 L-6 2Z','#ffc967',ink,.85);
  paint(c,'M-7 0 L1 -1 L4 0 L1 1Z','#ffffcf');
  c.restore();
}
