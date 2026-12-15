// Stateless drawing primitives shared by the victory animations.
export const PI=Math.PI, TAU=2*PI, ink='#120e34', gold='#ffdf38', snow='#fffef0';
export const clamp=x=>Math.max(0,Math.min(1,x));
export const progress=(t,start,length)=>clamp((t-start)/length);
export const smooth=x=>x*x*(3-2*x);
export const out=x=>1-(1-x)**3;
export function poly(c,color,...points) {
  c.beginPath();
  for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
  c.closePath();
  c.fillStyle=color;
  c.fill();
}
export function glow(c,x,y,r,color) {
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);
  g.addColorStop(1,color+'00');
  c.fillStyle=g;
  c.fillRect(x-r,y-r,2*r,2*r);
}
export function oval(c,x,y,w,h,color) {
  c.beginPath(); c.ellipse(x,y,w,h,0,0,TAU);
  c.fillStyle=color; c.fill();
}
export function star(c,x,y,r,color,a=0) {
  c.beginPath();
  for(let i=0;i<10;i++) {
    const theta=a+i*PI/5,d=i%2 ? r*.49 : r;
    c.lineTo(x+Math.sin(theta)*d,y-Math.cos(theta)*d);
  }
  c.closePath(); c.fillStyle=color; c.fill();
}
export function spark(c,x,y,r,color=snow) {
  poly(c,color,x-r,y,x-.21*r,y-.19*r,x,y-1.5*r,x+.21*r,y-.19*r,
    x+r,y,x+.21*r,y+.19*r,x,y+1.5*r,x-.21*r,y+.19*r);
}
