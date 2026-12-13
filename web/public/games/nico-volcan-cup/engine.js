// Fixed-step simulation. Coordinates are in a 1200 × 675 arena, time in seconds.
// Match.step(seconds, p1, p2) accepts snapshots of the held buttons and returns
// just this frame's events. Call it only while playing (pause needs no timers).
export const DT = 1 / 120;
const FLOOR = 557, G = 2440, LEFT = 102, RIGHT = 1098;
const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const approach = (v, target, rate) => v + clamp(target - v, -rate * DT, rate * DT);

export const STATS = [
  { speed:5, power:2, reach:2, pose:'punch', special:'Star Rush',     specialEs:'Ráfaga estelar' },
  { speed:2, power:5, reach:4, pose:'punch', special:'Thunder Break', specialEs:'Golpe de trueno' },
  { speed:4, power:3, reach:4, pose:'kick',  special:'Solar Arc',     specialEs:'Arco solar' },
  { speed:3, power:3, reach:5, pose:'punch', special:'Twin Comets',   specialEs:'Cometas gemelos' },
  { speed:2, power:4, reach:5, pose:'punch', special:'Tidal Wave',    specialEs:'Maremoto' },
  { speed:5, power:3, reach:2, pose:'kick',  special:'Flash Step',    specialEs:'Paso relámpago' },
  { speed:3, power:4, reach:3, pose:'kick',  special:'Jaguar Pounce', specialEs:'Salto jaguar' },
  { speed:5, power:2, reach:3, pose:'kick',  special:'Orbit Blitz',   specialEs:'Ataque orbital' },
  { speed:1, power:5, reach:5, pose:'punch', special:'Lava Surge',    specialEs:'Oleada de lava' }
];

// Each dash has a travel distance, start and end (fractions of the move).
// Projectile entries specify release, speed, height above ground and radius.
const SUPERS = [
  { duration:.84, damage:10, dash:[365,.11,.55], reach:222, hits:3 },
  { duration:.82, damage:29, dash:[244,.12,.34], reach:242, breaker:true },
  { duration:.89, damage:26, dash:[264,.12,.40], reach:234, leap:[.18,825], launch:true },
  { duration:.79, damage:14, shots:[[.27,875,92,31], [.53,875,160,31]] },
  { duration:.91, damage:27, shots:[[.27,600,93,66]] },
  { duration:.72, damage:24, dash:[556,.13,.37], reach:218, slip:true },
  { duration:.82, damage:14, dash:[386,.075,.48], reach:221, leap:[.095,690], hits:2 },
  { duration:.85, damage:10, shots:[[.27,1080,90,23], [.40,1100,164,23], [.54,1120,99,23]] },
  { duration:.98, damage:26, shots:[[.34,510,77,74]], breaker:true }
];

function fighter(id, side) {
  const { speed, power, reach } = STATS[id];
  const arm = 156 + 11 * reach;
  return {
    id, side, x: side ? 811 : 389, y:FLOOR, dir:side ? -1 : 1, vx:0, vy:0,
    hp:100, energy:50, action:'idle', progress:0, walk:0, air:false, combo:0,
    height:id === 0 ? 245 : 300, speed:225 + 33 * speed, radius:id === 0 ? 57 : 69,
    moves:{
      punch:{ duration:.37 - .018 * speed, damage:4 + power, reach:arm,      dash:[16,.08,.33] },
      kick: { duration:.57 - .024 * speed, damage:8 + power, reach:arm + 58, dash:[27,.12,.36] },
      special:SUPERS[id]
    },
    age:0, move:null, contact:0, fired:0, comboTime:0, stun:0, push:0, airUsed:false,
    keys:{}, held:{}, queue:null, buffer:0, leap:0, think:0
  };
}

function pose(f, action) {
  if (f.action === action) return;
  f.action = action;
  f.age = f.progress = 0;
}

function input(f, keys) {
  // Preserve short taps even on screens faster than the simulation.
  if (keys.jump && !f.held.jump) f.leap = .15;
  for (const button of ['special','kick','punch']) {
    if (keys[button] && !f.held[button]) {
      f.queue = button;
      f.buffer = .16;
      break;
    }
  }
  f.keys = keys;
  f.held = { jump:keys.jump, punch:keys.punch, kick:keys.kick, special:keys.special };
}

function face(f, other) {
  if (f.x !== other.x) f.dir = f.x < other.x ? 1 : -1;
}

export class Match {
  // difficulty: -1 for two people, 0–2 for a computer rival.
  constructor(id1, id2, difficulty = 1, random = Math.random) {
    this.ids = [id1, id2];
    this.difficulty = difficulty;
    this.random = random;
    this.timed = true;
    this.roundDuration = 2.2;
    this.wins = [0, 0];
    this.round = 0;
    this.remainder = 0;
    this.events = [];
    this.startRound();
  }

  startRound() {
    this.fighters = this.ids.map((id, i) => fighter(id, i));
    this.shots = [];
    this.winner = null;
    this.phase = 'intro';
    this.round++;
    this.phaseTime = this.freeze = this.ticks = 0;
    this.time = 60;
    this.fighters[1].think = .08 + (2 - this.difficulty) * .11;
  }

  emit(type, f, extra = {}) {
    this.events.push({
      type, side:f?.side ?? -1, id:f?.id ?? null, dir:f?.dir ?? 0,
      x:f?.x ?? 600, y:f ? f.y - f.height * .55 : 330, ...extra
    });
  }

  step(seconds, p1 = {}, p2 = {}) {
    this.events = [];
    input(this.fighters[0], p1);
    if (this.difficulty === -1) input(this.fighters[1], p2);
    // Don't simulate a long catch-up after a hidden or suspended tab.
    this.remainder += clamp(Number(seconds) || 0, 0, .2);
    while (this.remainder + 1e-10 >= DT) {
      this.remainder -= DT;
      this.tick();
    }
    return this.events;
  }

  tick() {
    this.phaseTime += DT;
    const [a,b] = this.fighters;
    if (this.phase === 'intro') {
      if (this.phaseTime >= 2 - 1e-8) {
        this.phase = 'fight';
        this.phaseTime = 0;
        this.emit('fight');
      } else if (this.phaseTime < 1.84) {
        for (const f of this.fighters) f.leap = f.buffer = 0;
      }
      return;
    }
    if (this.phase !== 'fight') {
      for (const f of this.fighters) {
        if (this.phase === 'round') f.progress = Math.min(1, this.phaseTime * 2);
        this.gravity(f);
      }
      if (this.phase === 'round' && this.phaseTime >= this.roundDuration - 1e-8) {
        if (this.wins.includes(2)) {
          this.phase = 'end';
          this.phaseTime = 0;
          this.emit('end', this.fighters[this.winner]);
        } else this.startRound();
      }
      return;
    }
    if (this.freeze > 0) {
      this.freeze -= DT;
      return;
    }
    if (this.timed) this.time = 60 - ++this.ticks * DT;
    if (this.difficulty !== -1) this.decide(b,a);
    this.advance(a,b);
    this.advance(b,a);
    this.separate(a,b);

    // Collect both contacts before applying stun so simultaneous hits can trade.
    const contacts = [];
    this.melee(a,b,contacts);
    this.melee(b,a,contacts);
    this.shots = this.shots.filter(s => {
      s.x += s.dir * s.speed * DT;
      const f = this.fighters[s.side], target = this.fighters[1-s.side];
      if (target.move?.slip && target.progress > .12 && target.progress < .39) return true;
      // Check the round projectile against the nearest point on the fighter.
      // A leaping player can narrowly clear the curved edge of a large wave.
      const dx = Math.max(0, Math.abs(target.x - s.x) - target.radius);
      const dy = Math.max(0, target.y - target.height - s.y, s.y - target.y);
      if (dx * dx + dy * dy < s.r * s.r) {
        contacts.push({f,target,move:'special',data:SUPERS[f.id],dir:s.dir,y:s.y});
        return false;
      }
      return s.x > -s.r && s.x < 1200 + s.r;
    });
    for (const c of contacts) this.resolve(c);
    if (a.hp <= 0 || b.hp <= 0 || this.time <= 0) {
      this.winner = a.hp === b.hp ? -1 : a.hp > b.hp ? 0 : 1;
      if (this.winner !== -1) this.wins[this.winner]++;
      this.phase = 'round';
      this.phaseTime = 0;
      this.shots = [];
      for (const f of this.fighters) {
        f.move = null;
        f.vx = 0;
        f.combo = 0;
        pose(f, this.winner < 0 ? 'idle' : f.side === this.winner ? 'win' : 'lose');
      }
      this.emit('round', this.fighters[this.winner]);
    }
  }

  charge(f, amount) {
    if (f.energy >= 100) return;
    f.energy = Math.min(100, f.energy + amount);
    if (f.energy === 100) this.emit('ready',f);
  }

  gravity(f) {
    if (!f.air) return;
    f.vy += G * DT;
    f.y += f.vy * DT;
    if (f.y >= FLOOR) {
      f.y = FLOOR;
      f.vy = 0;
      f.air = f.airUsed = false;
      this.emit('land',f,{y:FLOOR});
    }
  }

  advance(f, other) {
    f.age += DT;
    if ((f.comboTime -= DT) <= 0) f.combo = 0;
    this.charge(f, DT * 2);
    if (f.move && f.age >= f.move.duration) {
      f.move = null;
      pose(f,'idle');
    }
    if (!f.move && f.stun <= 0) face(f,other);
    const keys = f.keys;
    const axis = Number(!!keys.right) - Number(!!keys.left);
    if (f.stun > 0) {
      f.progress = f.age / (f.age + f.stun);
      f.stun -= DT;
      f.vx = approach(f.vx, 0, 3200);
    } else {
      if (!f.move && !f.air && f.leap > 0) {
        f.leap = 0;
        f.air = true;
        f.vy = f.id === 0 ? -1180 : -1120;
        f.vx = axis * f.speed;
        this.emit('jump', f, {y:FLOOR});
      }
      // A connected punch cancels into a kick. Both can cancel into a super.
      const tap = f.buffer > 0 ? f.queue : null;
      const move = tap || (!keys.guard && (keys.special && f.energy === 100 ? 'special' :
                     keys.kick ? 'kick' : keys.punch ? 'punch' : null));
      const cancel = f.contact && f.progress > .41 && f.action !== 'special' &&
        (move === 'special' || (move === 'kick' && f.action === 'punch'));
      if (move && (!f.move || cancel) && !f.airUsed &&
          (move !== 'special' || (!f.air && f.energy === 100))) {
        pose(f,move);
        f.move = f.moves[move];
        f.age = f.progress = f.buffer = f.contact = f.fired = 0;
        if (!f.air) f.vx = 0;
        else f.airUsed = true;
        if (move === 'special') f.energy = 0;
        this.emit(move === 'special' ? 'special' : 'strike', f, {move});
      }
      if (f.move) {
        this.animateMove(f);
      } else if (f.air) {
        pose(f,'jump');
        f.progress = clamp(.5 + f.vy / 2300, 0, 1);
        f.vx = approach(f.vx, axis * f.speed, axis ? 1750 : 430);
      } else if (keys.guard) {
        pose(f,'guard');
        f.progress = Math.min(1, f.age * 10);
        f.vx = 0;
      } else {
        f.vx = approach(f.vx, axis * f.speed, 3650);
        pose(f, f.vx ? 'walk' : 'idle');
        if (f.vx) f.walk = (f.walk + Math.abs(f.vx) * DT / 128) % 1;
        f.progress = f.vx ? f.walk : f.age % 1;
      }
    }
    f.buffer -= DT;
    f.leap -= DT;
    f.x = clamp(f.x + (f.vx + f.push) * DT, LEFT, RIGHT);
    f.push = approach(f.push, 0, 3200);
    this.gravity(f);
  }

  animateMove(f) {
    const {duration,dash,leap,shots} = f.move;
    const p = f.progress = f.age / duration;
    if (dash && (!f.air || leap)) {
      const [distance, start, end] = dash;
      const t = clamp((p-start)/(end-start),0,1);
      // Derivative of smoothstep. Dashes accelerate then plant the feet.
      f.vx = f.dir * distance * 6 * t * (1-t) / ((end-start)*duration);
    }
    if (leap && p >= leap[0] && !f.fired) {
      f.air = f.airUsed = true;
      f.vy = -leap[1];
      f.fired++;
      this.emit('jump', f, {y:FLOOR});
    }
    if (shots && f.fired < shots.length && p >= shots[f.fired][0]) {
      const [,speed,height,r] = shots[f.fired++];
      this.shots.push({side:f.side, id:f.id, dir:f.dir, speed, r,
        x:f.x + f.dir * 99, y:FLOOR - height});
    }
  }

  separate(a,b) {
    if (Math.abs(a.y-b.y) > Math.min(a.height,b.height) * .68) return;
    const [l,r] = a.x <= b.x ? [a,b] : [b,a];
    const space = l.radius + r.radius;
    if (r.x - l.x >= space) return;
    const mid = clamp((l.x+r.x)/2, LEFT + space/2, RIGHT - space/2);
    l.x = mid - space/2;
    r.x = mid + space/2;
  }

  melee(f,target,contacts) {
    const data = f.move, p = f.progress;
    if (!data || data.shots || p < .27 || p > .54) return;
    const window = Math.min(data.hits || 1, 1 + Math.floor((p-.27) / .115));
    if (window <= f.contact) return;
    const dx = (target.x - f.x) * f.dir;
    const y = f.y - f.height * (f.air ? .33 : .51);
    if (dx < -12 || dx > data.reach || y < target.y-target.height-18 || y > target.y+10) return;
    f.contact = window;
    contacts.push({f,target,move:f.action,data,dir:f.dir,y});
  }

  damageForHit(f,data) {
    return Math.max(1, Math.round(data.damage * Math.max(.7, 1 - f.combo * .07)));
  }

  resolve({f,target,move,data,dir,y}) {
    const special = move === 'special';
    const perfect = target.action === 'guard' && target.age < .11;
    const block = target.action === 'guard' && (!data.breaker || perfect);
    let damage;
    if (block) {
      damage = perfect ? 0 : special ? 4 : move === 'kick' ? 1 : 0;
      target.push = dir * (perfect ? 90 : 365);
      if (!data.shots) f.push = -dir * (perfect ? 620 : 220);
      f.combo = 0;
      this.charge(target, perfect ? 18 : 7);
      if (!special) this.charge(f, 5);
    } else {
      damage = this.damageForHit(f,data);
      f.combo++;
      f.comboTime = .76;
      target.combo = 0;
      target.move = null;
      target.vx = 0;
      target.action = 'hurt';
      target.age = target.progress = 0;
      target.stun = data.hits ? .17 : special ? .32 : move === 'kick' ? .24 : .21;
      target.push = dir * (data.hits && f.contact < data.hits ? 190 : special ? 785 : move === 'kick' ? 550 : 320);
      if (data.launch) {
        target.air = target.airUsed = true;
        target.vy = -610;
      }
      this.charge(target, damage * .9);
      if (!special) this.charge(f, move === 'kick' ? 18 : 14);
    }
    target.hp = Math.max(0, target.hp - damage);
    this.freeze = Math.max(this.freeze, block ? .034 : special ? .075 : .05);
    this.emit(block ? 'block' : 'hit',f,{
      move, damage, combo:f.combo, perfect, dir, x:target.x - dir * target.radius, y
    });
  }

  decide(f,other) {
    if ((f.think -= DT) > 0) return;
    const level = this.difficulty, rand = this.random;
    f.think = [.30,.21,.11][level] * (.8 + rand() * .6);
    const dx = Math.abs(f.x - other.x);
    const toward = f.x < other.x ? 'right' : 'left';
    const back = toward === 'left' ? 'right' : 'left';
    const keys = {};
    const inRange = dx < f.moves.kick.reach + 20;
    const incoming = this.shots.some(s => s.side !== f.side &&
      (f.x-s.x)*s.dir > 0 && Math.abs(s.x-f.x) < 375);
    // All decisions use already visible threats and the same inputs as a player.
    if (f.move && f.contact && !f.air && rand() < [.06,.33,.75][level]) {
      if (f.energy === 100) keys.special = true;
      else if (f.action === 'punch') keys.kick = true;
    } else if ((incoming || (other.move && other.progress <= .54 && dx < 290)) && rand() < [.09,.36,.69][level]) {
      if (incoming && dx > 220 && rand() < .45) keys.jump = keys[toward] = true;
      else keys.guard = true;
    } else if (inRange && other.move && other.progress > .54 && rand() < [0,.21,.63][level]) {
      keys[dx < f.moves.punch.reach ? 'punch' : 'kick'] = true;
    } else if (f.energy === 100 && (dx < 388 || f.moves.special.shots) && rand() < [.28,.44,.61][level]) {
      keys.special = true;
    } else if (!inRange) {
      if (rand() < [.72,.86,.97][level]) keys[toward] = true;
      if (dx < 420 && rand() < .10) keys.jump = true;
    } else {
      const choice = rand();
      if (choice < [.35,.52,.6][level]) {
        if (dx < f.moves.punch.reach + 10 && rand() < .59) keys.punch = true;
        else keys.kick = true;
      } else if (choice < .67 && level > 0) keys.guard = true;
      else if (choice < .79) keys[back] = true;
      else if (choice < .9) keys[toward] = true;
    }
    input(f, keys);
  }
}
