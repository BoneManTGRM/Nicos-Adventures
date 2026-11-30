// Window centers use building-local x and height above the street. The same
// room drives the artwork, punch contact, grab targeting and extraction path.
export function makeRooms(building, district, index) {
  const rooms = [];
  const inset = Math.min(18, building.w * .21);
  const first = Math.min(63, building.h - 17);
  const top = building.h - 20;
  const rows = Math.max(1, Math.floor((top - first) / 61) + 1);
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

function roomInReach(actor, building, handY, handX) {
  if (building.hp <= 0 || actor.dive) return null;
  const side = -actor.face;
  if (actor.cling && (actor.cling.building !== building || actor.cling.side !== side)) return null;
  const outside = (actor.x - building.x)*side - building.w / 2;
  if (outside < -7 || outside > 70) return null;
  let nearest = null, gap = 26;
  for (const room of building.rooms) {
    if (room.side !== side || !room.resident) continue;
    if (handX !== undefined && Math.abs(building.x + room.x - handX) > 30) continue;
    const distance = Math.abs(handY - room.y);
    if (distance < gap) {nearest = room; gap = distance;}
  }
  return nearest;
}

export function reachableRoom(city) {
  const actor = city.actor;
  if (actor.haul || actor.dive) return null;
  const handY = actor.y + 54;
  if (actor.cling) return roomInReach(actor,actor.cling.building,handY);
  let nearest = null, best = Infinity;
  for (const building of city.buildings) {
    const room = roomInReach(actor,building,handY);
    if (!room) continue;
    const distance = Math.hypot(building.x+room.x-actor.x,room.y-handY);
    if (distance < best) {nearest = room; best = distance;}
  }
  return nearest;
}

export function residentTarget(city) {
  const room = reachableRoom(city);
  return room?.open ? room : null;
}

export function openRoom(city, building, worldX, height) {
  const room = roomInReach(city.actor,building,height,worldX);
  if (!room || room.open) return;
  room.open = true;
  city.events.push({kind:'roomOpen', building, room, x:building.x+room.x, y:room.y});
}

export function clearRooms(building) {
  for (const room of building.rooms) room.resident = null;
}
