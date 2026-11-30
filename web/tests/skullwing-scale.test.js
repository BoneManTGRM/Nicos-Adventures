import {afterAll, expect, it, vi} from 'vitest';
import {Matrix3} from 'three';
import {newCity, press, step} from '../public/games/skullwing/simulation.mjs';
import {climbWall} from '../public/games/skullwing/climb.mjs';
import {parts} from '../public/games/skullwing/motion/joints.mjs';
import {crowdFrames} from '../public/games/skullwing/monster-frames.mjs';
import {drawMonster, jointPose} from '../public/games/skullwing/jointed-motion.mjs';
import {drawGingerbread} from '../public/games/skullwing/gingerbread-art.mjs';
import {drawRooms} from '../public/games/skullwing/window-art.mjs';
import {drawHeld} from '../public/games/skullwing/held-art.mjs';
import {drawPerson, drawStreetPeople} from '../public/games/skullwing/pedestrian-art.mjs';

vi.hoisted(() => {
  vi.stubGlobal('Image', class { complete = true; naturalWidth = 1024; naturalHeight = 1024; });
  vi.stubGlobal('Path2D', class {});
});
afterAll(() => vi.unstubAllGlobals());

// Project texture rectangles into world units. Translation changes placement only.
function traceImages(draw) {
  const images = [], stack = [];
  let transform = new Matrix3();
  const ctx = {
    save() { stack.push(transform.clone()); },
    restore() { transform = stack.pop(); },
    translate(x,y) { transform.multiply(new Matrix3().makeTranslation(x,y)); },
    scale(x, y) { transform.multiply(new Matrix3().makeScale(x, y)); },
    rotate(angle) { transform.multiply(new Matrix3().makeRotation(angle)); },
    drawImage(image, sx, sy, sw, sh, x, y, w, h) {
      const [a,b,,c,d,,tx,ty] = transform.elements;
      images.push({src:image.src, crop:[sx,sy,sw,sh], at:(u,v)=>({x:tx+a*(x+u*w)+c*(y+v*h),y:ty+b*(x+u*w)+d*(y+v*h)}),width:Math.hypot(a,b)*w,
        height:Math.hypot(c,d)*h, area:Math.abs(transform.determinant()*w*h)});
    },
    fill() {}, stroke() {}, beginPath() {}, ellipse() {}, moveTo() {}, lineTo() {},
    fillRect() {}, closePath() {}, clip() {}, rect() {}
  };
  draw(ctx);
  expect(stack).toHaveLength(0);
  return images;
}

function advance(city, seconds, input = {}) {
  for (let i=0; i<Math.round(120*seconds); i++) step(city, input, 1/120);
}

it.each(['skullwing','nacho','gingerbread'])('%s keeps its body and limb proportions across the climb and ledge', monster => {
  const city = newCity(0, 'easy', monster), tower = city.buildings[0], actor = city.actor;
  function sample() {
    const pose = jointPose(actor, monster, city.time, true);
    const sizes = [pose.body.scale ?? 1];
    for (const limb of pose.limbs) {
      for (const {start, mid, end} of [limb.arm, limb.leg]) {
        sizes.push(Math.hypot(mid.x-start.x, mid.y-start.y), Math.hypot(end.x-mid.x, end.y-mid.y));
      }
    }
    if (monster === 'gingerbread') {
      const draws = traceImages(ctx => drawGingerbread(ctx, actor, city.time, actor.face, true));
      const coat = draws.find(part => part.src.endsWith('/gingerbread-joints.webp') && part.crop[0] === 516 && part.crop[1] === 4);
      expect(coat).toBeDefined();
      sizes.push(coat.width, coat.height);
    } else {
      const images = traceImages(ctx => drawMonster(ctx, actor, city.time, monster, true));
      for (const part of ['body','upper','fore','thigh','shin','foot']) {
        const rect = parts[monster][part].rect;
        const tile = images.find(image => image.src.endsWith('/'+monster+'-joints.webp') &&
          rect.every((v,i) => v === image.crop[i]));
        expect(tile, part).toBeDefined();
        sizes.push(tile.area);
        if (part === 'body') sizes.push(tile.width, tile.height);
      }
    }
    return sizes;
  }
  const street = sample();
  function sameSize() { sample().forEach((v,i) => expect(v).toBeCloseTo(street[i], 5)); }
  press(city, 'up');
  advance(city, .5, {up:true});
  sameSize();
  press(city, 'attack');
  advance(city, .12);
  sameSize();
  press(city, 'up');
  advance(city, (tower.h - actor.y - 10)/68, {up:true});
  expect(actor.cling?.building).toBe(tower);
  sameSize();
  advance(city, .4, {up:true});
  expect(actor.support).toBe(tower);
  sameSize();
});

it('paints the cookie opening his hands on the wall, punching, and opening his mouth for a resident', () => {
  const city = newCity(0,'easy','gingerbread'), actor = city.actor;
  const tiles = () => traceImages(ctx => drawGingerbread(ctx,actor,city.time,actor.face,true))
    .filter(part => part.src.endsWith('/gingerbread-joints.webp'))
    .map(part => part.crop.slice(0,2).join(','));
  expect(tiles()).toContain('4,4');       // frown
  expect(tiles()).toContain('516,260');   // fist
  press(city,'climb');
  expect(tiles()).toContain('516,516');   // open hand
  press(city,'attack'); advance(city,.12);
  expect(tiles().some(tile => tile === '516,260' || tile === '516,772')).toBe(true);
  press(city,'grab'); advance(city,.55);
  expect(actor.haul?.kind).toBe('resident');
  press(city,'grab'); advance(city,.23);
  expect(tiles()).toContain('260,4');     // open mouth
  advance(city,1);
  expect(tiles()).toContain('4,4');
});

it.each(['street-right','street-left','wall-right','wall-left'])('feeds the full-sized person into the painted opening on %s', scene => {
  const city=newCity(0,'easy','gingerbread'),actor=city.actor,face=scene.endsWith('left')?-1:1;
  const wall=scene.startsWith('wall');
  actor.face=actor.yaw=face;
  if(wall){
    const tower=city.buildings[0];
    actor.x=tower.x-face*(tower.w/2+12);
    press(city,'climb'); press(city,'attack');
  }else city.people[0].x=actor.x+face*22;
  press(city,'grab'); advance(city,.55);
  expect(actor.haul?.kind).toBe(wall?'resident':'person');
  press(city,'grab');
  // Exercise the same body lean and neck rotation as eating during a roar.
  press(city,'roar');
  const inspect=()=>{
    const images=traceImages(ctx=>drawGingerbread(ctx,actor,city.time,actor.face));
    const faceImage=images.find(p=>p.src.endsWith('/gingerbread-joints.webp')&&p.crop[0]===260&&p.crop[1]===4);
    const person=images.find(p=>p.src.endsWith('/street-people.webp'));
    expect(faceImage).toBeDefined();
    expect(person).toBeDefined();
    const mouth=faceImage.at(145/248,190/242),center=person.at(.5,.5);
    return {distance:Math.hypot(center.x-mouth.x,center.y-mouth.y),height:person.height};
  };
  advance(city,.25);
  // The person must be visibly delivered to the lips before getting smaller.
  expect(inspect().height).toBeCloseTo(18,4);
  expect(inspect().distance).toBeLessThan(3);
  advance(city,.10);
  const seated=inspect();
  expect(seated.distance).toBeLessThan(1);
  expect(seated.height).toBeGreaterThan(4);
  expect(seated.height).toBeLessThan(12);
  advance(city,.05);
  expect(actor.haul.bit).toBe(true);
  expect(traceImages(ctx=>drawGingerbread(ctx,actor,city.time,face)).some(p=>p.src.endsWith('/street-people.webp'))).toBe(false);
});

it('keeps both knees between hip and boot throughout wall travel and the roof transition', () => {
  const city=newCity(1,'easy','gingerbread'),actor=city.actor;
  press(city,'climb');
  const tower=actor.cling.building, heights=[];
  for(let y=1;y<tower.h;y+=2)heights.push(y);
  const ranges=[[180,0],[180,0]];
  for(const y of [...heights,...heights.reverse()]){
    climbWall(city,y-actor.y);
    const pose=jointPose(actor,'gingerbread',city.time,true);
    pose.limbs.forEach(({leg:{start:hip,mid:knee,end:ankle}},i)=>{
      const a=Math.hypot(knee.x-hip.x,knee.y-hip.y),b=Math.hypot(ankle.x-knee.x,ankle.y-knee.y);
      const dot=(hip.x-knee.x)*(ankle.x-knee.x)+(hip.y-knee.y)*(ankle.y-knee.y);
      const angle=Math.acos(dot/(a*b))*180/Math.PI;
      ranges[i]=[Math.min(ranges[i][0],angle),Math.max(ranges[i][1],angle)];
      expect(knee.y).toBeGreaterThan(hip.y);
      expect(ankle.y).toBeGreaterThan(knee.y);
      expect(a).toBeCloseTo(28,5);
      expect(b).toBeCloseTo(33,5);
    });
  }
  for(const [min,max] of ranges){
    expect(min).toBeGreaterThan(94);
    expect(max).toBeLessThan(166);
    expect(max-min).toBeGreaterThan(25);
  }
});

it.each([0,1,2,3])('preserves crowd outfit and world height from window to hand to street in district %i', district => {
  const city = newCity(district), tower = city.buildings[0], room = tower.rooms[0];
  const resident = room.resident;
  const renderRoom = (view = {targetRoom:room}) => traceImages(ctx => drawRooms(ctx, { ...tower, rooms:[room] }, view));
  const first = renderRoom();
  const reduced = renderRoom({reduced:true});
  const passerbyTime = .4;
  const passerby = renderRoom({time:passerbyTime});
  const insideRow = Math.sin(passerbyTime*5 + resident.stride) >= 0 ? 0 : 1;
  press(city, 'climb'); press(city, 'attack');
  expect(room.open).toBe(true);
  const exposed = renderRoom();
  press(city, 'grab'); advance(city, .65);
  expect(city.actor.haul.target).toBe(resident);
  const held = traceImages(ctx => drawHeld(ctx, city.actor, city.actor.face, city.time, true));
  press(city, 'attack'); advance(city, .21);
  expect(resident.toss).toBeTruthy();
  const thrown = traceImages(ctx => drawPerson(ctx, resident, 0, 'alert'));
  advance(city, 2);
  expect(resident.onStreet).toBe(true);
  const ordinary = city.people.find(p => !p.isResident && p.style === resident.style);
  const street = person => traceImages(ctx => drawStreetPeople(ctx, [person], null, person.x-50, 100, city.time, true));
  const baseline = street(ordinary)[0];
  expect(baseline.height).toBeCloseTo(18, 5);
  // The street atlas groups four outfits per row: two strides and an arms-up pose.
  const runningRow = Math.sin(resident.stride) >= 0 ? 0 : 1;
  for (const [snapshot, row] of [[first,2], [reduced,2], [passerby,insideRow], [exposed,2], [held,2], [thrown,2], [street(resident),runningRow]]) {
    expect(snapshot).toHaveLength(1);
    const image = snapshot[0];
    expect(image.src).toBe(baseline.src);
    expect(image.src).toMatch(/\/street-people\.webp$/);
    const frame = crowdFrames.findIndex(r => r.every((v,i) => v === image.crop[i]));
    expect(frame).toBe(row * 4 + resident.style % 4);
    expect(image.height).toBeCloseTo(baseline.height, 4);
  }
});
