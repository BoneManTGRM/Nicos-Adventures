// Air patrols fly across the monster's last position. A pass stays on its route
// while the player climbs, jumps or moves out of the way.
function flyby(x, dir, targetX, altitude) {
  return {x, y:altitude+32, targetX, altitude, dir, vx:dir*105, vy:0,
    width:44, angle:0, state:'flying', age:0, fired:false};
}

export function makeAirPatrol() {
  return {planes:[flyby(242,-1,77,90)], flashes:[], next:5.7, passes:1};
}

export function planeTarget(s) {
  const a=s.actor;
  if (a.haul || a.dive) return null;
  let nearest=null, best=Infinity;
  for (const plane of s.air.planes) {
    if (plane.state!=='flying') continue;
    const dx=plane.x-a.x, dy=plane.y-(a.y+87);
    const distance=(dx/76)**2+(dy/64)**2;
    if (distance<=1 && distance<best) {nearest=plane;best=distance;}
  }
  return nearest;
}

function nextPass(s) {
  const {air,actor:a}=s;
  // Take the long approach at the ends of the city.
  const side=a.x<275?1:a.x>s.length-275?-1:air.passes%2?-1:1;
  const altitude=Math.min(330,a.y)+91+(air.passes%2)*17;
  air.planes.push(flyby(a.x+side*260,-side,a.x,altitude));
  air.passes++;
}

function advancePass(s,p,dt) {
  p.x+=p.vx*dt;
  const distance=Math.abs(p.x-p.targetX);
  p.y=p.altitude+Math.min(52,distance*.18)+Math.sin(p.age*3)*3;
  p.angle=(p.x-p.targetX)*p.dir<0?.12*p.dir:-.12*p.dir;
  if (!s.defense && !p.fired && distance<140) {
    // Easy shows a pair of arcade pulses. Only Hard uses the health system.
    p.fired=true;
    for (const offset of [0,12]) s.air.flashes.push({
      x:p.x+p.dir*(19-offset), y:p.y-3+offset*.4, vx:p.dir*182,vy:-83,age:0
    });
  }
  return p.x < -80 || p.x > s.length+80 || p.age>6.2;
}

function advanceThrow(s,p,dt,hitBuilding) {
  const oldX=p.x, oldY=p.y;
  p.x+=p.vx*dt; p.y+=p.vy*dt; p.vy-=440*dt; p.angle+=p.dir*6.8*dt;
  // Cross either the front of a tower or its roof. A plane hurled from a high
  // ledge can fall onto a building, even if it started above the skyline.
  const wall=s.buildings.find(b=>b.hp>0 && Math.min(oldY,p.y)-6<=b.h &&
    Math.max(p.x,oldX)+8>=b.x-b.w/2 && Math.min(p.x,oldX)-8<=b.x+b.w/2);
  if (wall) {
    hitBuilding(s,wall,2,p.dir,p.x,p.y,'crash');
    s.score+=60;
  }
  if (!wall && p.y>6 && p.x>=-18 && p.x<=s.length+18) return false;
  s.events.push({kind:'planeCrash',x:p.x,y:Math.max(6,p.y),hit:!!wall});
  return true;
}

export function stepPlanes(s,dt,hitBuilding) {
  const air=s.air;
  if (s.finishWait>0 || s.outcome) return;
  air.next-=dt;
  if (air.next<=0) {nextPass(s);air.next=5.7;}
  for (let i=air.planes.length-1;i>=0;i--) {
    const p=air.planes[i];
    if (p.state==='held') continue;
    p.age+=dt;
    const done=p.state==='thrown'?advanceThrow(s,p,dt,hitBuilding):advancePass(s,p,dt);
    if (done) {p.state='gone';air.planes.splice(i,1);}
  }
  for (let i=air.flashes.length-1;i>=0;i--) {
    const f=air.flashes[i];
    f.age+=dt; f.x+=f.vx*dt; f.y+=f.vy*dt;
    if (f.y<4 || f.age>.7) air.flashes.splice(i,1);
  }
}
