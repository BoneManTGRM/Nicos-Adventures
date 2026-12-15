// The client and server generate the same kinds of problems. Only this room
// chooses the live card, verifies the selection and awards points.
import {makeQuestion, makeCombo} from '../web/public/games/nico-volcan-cup/questions.js';

const actions = new Set([
  'volcan-create', 'volcan-join', 'volcan-state', 'volcan-play', 'volcan-finish', 'volcan-leave'
]);
export const isVolcan = (action: unknown) => typeof action === 'string' && actions.has(action);

type Input = Record<string, unknown> & {action:string; token:string; code:string};
type Card = {prompt:string; choices:number[]; answer:number};
type Move = 'punch' | 'kick' | 'special';
type SportState = {sport:'tennis'|'basketball'; points:[number,number]; rally:number};
// Existing fights may still be in progress when sports are added.
type Mode = {sport?:'fight'} | SportState;
type Phase = 'waiting' | 'playing' | 'bonus' | 'done' | 'left';
type Last = Card & {
  side:number; turn:number; choice:number; correct:boolean;
  move:Move|'return'|'throw'; bonus:boolean; style:number|null; shared?:boolean;
};
type Room = Mode & {
  tokens:string[]; ids:(number|null)[]; receipts:(string|null)[];
  level:number; rank:number; arena:number; expires:number; phase:Phase;
  hp:number[]; correct:number[]; total:number[]; streaks:number[];
  turn:number; active:number|null; winner:number|null;
  question:Card|null; last:Last|null; retry:boolean;
};
type Reply = (body:unknown, status?:number) => Response;

const inRange = (n:unknown, max:number): n is number =>
  typeof n === 'number' && Number.isInteger(n) && n >= 0 && n <= max;
// Styles 0–2 are shared. A signature is tied to the winning fighter stored by
// the referee, even on a retry or after either player reconnects.
function validStyle(room:Room, style:unknown) {
  return inRange(style, 2) || (inRange(style, 10) && room.winner !== null &&
    room.ids[room.winner] === style - 3);
}
const moves:Move[] = ['punch', 'kick', 'special'];
const points = {punch:15, kick:17, special:21};

function complete(room:Room, phase:'done'|'left') {
  room.phase = phase;
  room.active = room.question = null;
  room.retry = false;
}

function play(room:Room, side:number, choice:number, card:Card) {
  const correct = card.choices[choice] === card.answer;
  const misses = room.total[side] - room.correct[side];
  const streak = room.streaks[side];
  const last = {...card, turn:room.turn, side, choice, correct, bonus:false, style:null};
  room.total[side]++;
  if (correct) room.correct[side]++;
  room.streaks[side] = correct ? streak + 1 : 0;
  room.turn++;
  if (room.sport === 'tennis' || room.sport === 'basketball') {
    let over;
    if (room.sport === 'tennis') {
      // Six good returns complete a rally together. Two accurate players
      // should be able to finish a match without deliberately missing.
      room.rally = correct ? room.rally + 1 : 0;
      const shared = room.rally === 6;
      room.last = {...last, move:'return', shared};
      if (shared) {
        room.points[0]++;
        room.points[1]++;
        room.rally = 0;
      } else if (!correct) {
        room.points[1-side]++;
      }
      over = room.points.includes(3);
    } else {
      room.last = {...last, move:'throw', shared:false};
      if (correct) room.points[side]++;
      // Five throws each, then at most three extra pairs. Always let the
      // second shooter respond before deciding a winner.
      const [a,b] = room.total;
      over = a === b && a >= 5 && (room.points[0] !== room.points[1] || a >= 8);
    }
    if (over) {
      const [a,b] = room.points;
      room.winner = a === b ? null : a > b ? 0 : 1;
      complete(room, 'done');
      return;
    }
  } else {
    const move = moves[correct ? streak % 3 : misses % 2];
    const target = correct ? 1 - side : side;
    room.last = {...last, move};
    room.hp[target] = Math.max(0, room.hp[target] - (correct ? points[move] : 15));
    if (room.hp[target] === 0) {
      room.winner = room.active = 1 - target;
      room.phase = 'bonus';
      room.question = makeCombo(room.level, room.rank);
      return;
    }
  }
  room.active = 1 - side;
  // Both players solve the same kind of missing term. Otherwise every
  // second player would get reverse problems on the intermediate setting.
  room.question = makeQuestion(room.level, room.rank, Math.floor(room.turn / 2), Math.random, card.prompt);
}

function finish(room:Room, side:number, choice:number, style:number, card:Card) {
  const correct = card.choices[choice] === card.answer;
  const turn = room.turn++;
  if (!correct && !room.retry) {
    // Keep the solved regular move in last. The bonus answer stays private
    // during the retry, and a mistake can never reverse the win.
    room.retry = true;
    return;
  }
  room.last = {...card, turn, side, choice, correct, move:'special', bonus:true, style};
  complete(room, 'done');
}

// Runs inside the existing Durable Object's serial section, in a namespace
// disjoint from school rooms. No names, chat, free-form fields or match history.
export async function volcan(store:DurableObjectStorage, input:Input, output:Reply) {
  const {action, token, code, fighter, level, rank, arena, turn, choice, style, skip} = input;
  const fail = (error:string, status=400) => output({error}, status);
  let room = await store.get<Room>('duel');
  let changed = false;
  if (action === 'volcan-create') {
    if (room) return fail('repeat', 409);
    const {sport = 'fight'} = input;
    if ((sport !== 'fight' && sport !== 'tennis' && sport !== 'basketball') ||
        !inRange(fighter, 7) || !inRange(level, 2) || !inRange(rank, 2) || !inRange(arena, 3))
      return fail('settings');
    const mode:Mode = sport === 'fight' ? {sport} : {sport, points:[0,0], rally:0};
    room = {
      ...mode,
      tokens:[token], ids:[fighter, null], receipts:[null,null], level, rank, arena,
      expires:Date.now() + 30 * 60_000, phase:'waiting',
      hp:[100,100], correct:[0,0], total:[0,0], streaks:[0,0],
      turn:0, active:null, winner:null, question:null, last:null, retry:false
    };
    await store.setAlarm(room.expires);
    changed = true;
  }
  if (!room || room.expires <= Date.now()) return fail('expired', 404);
  let side = room.tokens.indexOf(token);
  if (action === 'volcan-join' && side === -1) {
    if (room.phase === 'left') return fail('expired', 404);
    if (room.phase !== 'waiting') return fail('full', 409);
    if (!inRange(fighter, 7)) return fail('fighter');
    side = 1;
    room.tokens.push(token);
    room.ids[1] = fighter;
    room.phase = 'playing';
    // Neither the room creator nor a faster connection should always go first.
    room.active = crypto.getRandomValues(new Uint8Array(1))[0] & 1;
    room.question = makeQuestion(room.level, room.rank, 0);
    changed = true;
  }
  if (side < 0) return fail('denied', 403);
  if (action === 'volcan-leave') {
    if (room.phase === 'playing' || room.phase === 'waiting') {
      complete(room, 'left');
      changed = true;
    } else if (room.phase === 'bonus' && side === room.winner) {
      room.turn++;
      complete(room, 'done');
      changed = true;
    }
  }
  if (action === 'volcan-play' || action === 'volcan-finish') {
    const bonus = action === 'volcan-finish';
    if (!inRange(turn, 100) || (skip !== undefined && typeof skip !== 'boolean')) return fail('input');
    if (skip ? !bonus : !inRange(choice, 2) || (bonus && !validStyle(room, style))) return fail('input');
    // One receipt per player tolerates a lost response, even if the opponent
    // is already on the next turn. A different input never replaces that turn.
    const receipt = JSON.stringify([turn, bonus, skip ? 'skip' : choice, bonus && !skip ? style : null]);
    if (room.receipts[side] !== receipt) {
      if (room.turn !== turn || room.active !== side || !room.question ||
          room.phase !== (bonus ? 'bonus' : 'playing')) return fail('turn', 409);
      if (skip) {
        room.turn++;
        complete(room, 'done');
      } else if (bonus) {
        finish(room, side, choice as number, style as number, room.question);
      } else {
        play(room, side, choice as number, room.question);
      }
      room.receipts[side] = receipt;
      changed = true;
    }
  }
  if (changed) await store.put('duel', room);
  // Explicit allowlist keeps the live solution and both private keys server-side.
  const {ids, expires, phase, hp, streaks, correct, total, active, winner, question, last, retry} = room;
  return output({
    code, side, ids, expires, phase, hp, streaks, correct, total, active, winner, last, retry,
    sport:room.sport ?? 'fight',
    ...(room.sport === 'tennis' || room.sport === 'basketball' ? {points:room.points, rally:room.rally} : {}),
    level:room.level, rank:room.rank, arena:room.arena, turn:room.turn,
    question:question && {prompt:question.prompt, choices:question.choices}
  });
}
