// Window centers use building-local x and height above the street. The same
// room drives the artwork, punch contact, grab targeting and extraction path.
export function makeRooms(building, district, index) {
  const rooms = [];
  const inset = Math.min(18, building.w * .21);
  const first = Math.min(63, building.h - 17);
  const top = building.h - 20;
  const rows = top - first < 34 ? 1 : Math.ceil((top - first) / 66) + 1;
  for (let row = 0; row < rows; row++) {
    const y = first + (rows > 1 ? row * (top-first)/(rows-1) : 0);
    for (const side of [-1, 1]) {
      const x = side * (building.w / 2 - inset);
      const worldX = building.x + x;
      const style = (district + index + row * 2 + (side === 1 ? 1 : 0)) % 6;
      const resident = {isResident:true, x:worldX, y, home:worldX, span:21, dir:side, style,
        stride:style * 1.7, pace:8 + style % 4, onStreet:false};
      rooms.push({x, y, side, open:false, resident});
    }
  }
  return rooms;
}

// Monsters walk along the street *in front of* the painted buildings. When the
// body overlaps a facade, aim at its windows before considering the next tower.
const punchReach = 84;
const floorReach = 39;
// At full running speed the monster coasts about 38 units after the pad is released.
const followThrough = 46;
function facingBuilding(city) {
  const a = city.actor;
  if (a.haul || a.dive) return null;
  if (a.cling) return a.cling.building.hp > 0 ? a.cling.building : null;
  let nearest = null, best = punchReach + 1;
  for (const b of city.buildings) {
    if (b.hp <= 0 || a.y >= b.h) continue;
    const offset = b.x - a.x;
    const gap = Math.abs(offset) - b.w / 2;
    if (gap <= 0) return b;
    if (gap < best && Math.sign(offset) === a.face) {nearest = b; best = gap;}
  }
  return nearest;
}

function sideAt(actor, building) {
  if (actor.cling) return actor.cling.side;
  const offset = actor.x - building.x;
  // When directly in front of a tower, a punch reaches the window beside the
  // monster's leading hand. From the street outside it only reaches the near side.
  if (Math.abs(offset) < building.w / 2) return Math.sign(offset + actor.face * 12) || actor.face;
  return Math.sign(offset);
}

function handHeight(actor, building) {
  const hand = actor.y + 54;
  return actor.cling ? Math.min(hand, building.h - 20) : hand;
}

function closestRoom(building, side, handY, openOnly) {
  let nearest = null, best = floorReach;
  for (const room of building.rooms) {
    if (!room.resident || room.side !== side || (openOnly && !room.open)) continue;
    const distance = Math.abs(handY - room.y);
    if (distance <= best) {nearest = room; best = distance;}
  }
  return nearest;
}

function lastOpeningInReach(city, front) {
  const a = city.actor, opening = city.opening;
  if (!opening || a.haul || a.dive) return null;
  const {building,room} = opening;
  if (!room.resident || !room.open || building.hp <= 0 || a.y >= building.h) return null;
  if (a.cling && (a.cling.building !== building || a.cling.side !== room.side)) return null;
  const onSide = (a.x - building.x) * room.side;
  const drift = Math.abs(a.x - opening.actorX);
  // A monster can step across the midpoint of the visible FRONT after a punch.
  // The actual far edge of that facade, or a wall grip on its other side, blocks it.
  if (onSide <= -building.w/2 || (onSide < -5 && drift > followThrough)) return null;
  if (onSide > building.w/2 + punchReach + 20) return null;
  if (Math.abs(handHeight(a,building) - room.y) > floorReach + 6) return null;
  // A small backstep or turn should not hand a freshly opened window over to
  // a passing plane. A different facade in front of the monster blocks the reach.
  if (front !== building) {
    if (drift > followThrough) return null;
    const edge = building.x + room.side * building.w/2;
    const lo = Math.min(a.x, edge), hi = Math.max(a.x, edge);
    if (city.buildings.some(b => b !== building && b.hp > 0 && a.y < b.h &&
      b.x + b.w/2 > lo && b.x - b.w/2 < hi)) return null;
  }
  return room;
}

export function punchRoomTarget(city) {
  const building = facingBuilding(city);
  if (!building) return null;
  const a = city.actor;
  const room = closestRoom(building,sideAt(a,building),handHeight(a,building),false);
  return room ? {building,room} : null;
}

// HUD, highlight and Grab consult this same choice: an exposed person on the
// current floor takes precedence over nearby unbroken glass and passing planes.
export function reachableRoom(city) {
  const building = facingBuilding(city);
  const a = city.actor;
  const focus = lastOpeningInReach(city,building);
  if (focus && Math.abs(a.x-city.opening.actorX)<=followThrough && Math.abs(a.y-city.opening.actorY)<=20) return focus;
  if (building) {
    const side = sideAt(a,building), y = handHeight(a,building);
    const opened = closestRoom(building,side,y,true);
    if (opened || focus) return opened || focus;
    // In free flight, Attack dives. A closed pane can only be punched from a footing or wall grip.
    return a.grounded || a.cling ? closestRoom(building,side,y,false) : null;
  }
  return focus;
}

export function residentTarget(city) {
  const room = reachableRoom(city);
  return room?.open ? room : null;
}

export function openRoom(city, building, selected) {
  // Use the exact target that swing selected before it applied tower damage.
  if (!selected.resident || selected.open) return null;
  selected.open = true;
  city.opening = {building, room:selected, actorX:city.actor.x, actorY:city.actor.y};
  city.events.push({kind:'roomOpen', building, room:selected, x:building.x+selected.x, y:selected.y});
  return selected;
}

export function clearRooms(building) {
  for (const room of building.rooms) room.resident = null;
}
