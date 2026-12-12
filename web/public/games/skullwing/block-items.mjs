export function drain(s) {
  const d = s.defense;
  if (s.outcome || s.finishWait) return;
  d.hp = Math.max(0, d.hp - 1);
  if (d.hp === 0) {
    s.outcome = 'defeat';
    s.downTime = 0;
    d.attacks = [];
    s.events.push({ kind: 'knockout', x: s.actor.x, y: s.actor.y });
  }
}
export function punchBlock(s, b, y) {
  const a = s.actor;
  const elevated = a.cling || a.support;
  const hitY = a.support === b ? b.h - 15 : Math.min(b.h - 18, y);
  const pick = b.pickups.find((p) => !p.used && Math.abs(p.y - hitY) < 29);
  if (pick) {
    pick.used = true;
    const d = s.defense;
    let points = 0;
    if (pick.type === 'zap') {
      if (d.hurt <= 0) {
        drain(s);
        d.hurt = 1;
      }
    } else {
      if (pick.type === 'burger') {
        s.run.food++;
        d.hp = Math.min(d.maxHp, d.hp + 2);
        points = 150;
      } else {
        points = 500;
        s.run.loot++;
      }
      s.score += points;
    }
    s.events.push({ kind: 'pickup', item: pick.type, x: b.x, y: pick.y, points });
  }
  if (a.y < 30) {
    const room = b.rooms.find((r) => r.resident);
    if (room) {
      room.open = true;
      room.resident = null;
    }
  }
  return { damage: elevated ? 2 : 1, hitY };
}
