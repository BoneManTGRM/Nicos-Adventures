// Node 22.18+ or 24. Start Wrangler locally, then run node scripts/volcan-duel.mjs.
// All requests use synthetic room data on loopback only.
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {volcan} from '../worker/volcan.ts';

const host = new URL(process.env.URL ?? 'http://127.0.0.1:8787');
assert.equal(host.hostname, '127.0.0.1');
const key = () => randomBytes(24).toString('hex');
const players = [key(), key(), key()];
let count = 0;
async function api(action, side, params, expected=200, origin=host.origin) {
  const res = await fetch(new URL('/api/school', host), {
    method:'POST', redirect:'error', headers:{Origin:origin, 'Content-Type':'application/json'},
    body: JSON.stringify({token:players[side], action:'volcan-'+action, ...params})
  });
  const data = await res.json();
  count++;
  assert([expected].flat().includes(res.status), res.status+" "+action+' '+JSON.stringify(data));
  assert.match(res.headers.get('cache-control'), /no-store/);
  for (const token of players) assert(!JSON.stringify(data).includes(token));
  if (res.ok) {
    assert.equal(data.side, side);
    if (data.question) assert.deepEqual(Object.keys(data.question).sort(), ['choices', 'prompt']);
  } else assert.equal(typeof data.error, 'string');
  return data;
}

// Solve the displayed problem independently. Exactly one option must fit.
const op = {'+':(x,y)=>x+y, '−':(x,y)=>x-y, '×':(x,y)=>x*y, '÷':(x,y)=>x/y};
function solve({choices,prompt}) {
  const valid = choices.filter(n => {
    const [left,right] = prompt.replace('?', n).split(' = ');
    const [a,...terms] = left.replaceAll(' → ', ' ').split(' ');
    let value = Number(a);
    for (let i=0; i<terms.length; i+=2) value = op[terms[i]](value,Number(terms[i+1]));
    return value === Number(right);
  });
  assert.equal(valid.length, 1, prompt);
  return choices.indexOf(valid[0]);
}

const settings = {fighter:0, level:1, rank:0, arena:2};
await api('create', 0, settings, 403, 'https://example.invalid');
for (const bad of [{rank:3},{fighter:-1},{arena:1.2},{level:'0'}]) {
  const response = await volcan({get:async()=>null},
    {action:'volcan-create',token:players[0],...settings,...bad}, (body,status)=>({body,status}));
  assert.equal(response.status,400);
}
const {code} = await api('create', 0, settings);
await api('join', 1, {code,fighter:8}, 400);
await api('state', 2, {code}, 403);
await api('play', 0, {code,turn:0,choice:1}, 409);
await api('state', 0, {code,action:'board'}, 404); // classroom names are isolated
assert.equal((await api('leave', 0, {code})).phase, 'left');
await api('join', 1, {code,fighter:1}, 404);
const abandoned = await api('create', 0, settings);
const joined = await Promise.all([1,2].map(side=>api('join', side, {code:abandoned.code, fighter:5}, [200,409])));
const joinedBy = joined.findIndex(s => s.phase === 'playing') + 1;
assert.equal(joined.filter(s => s.error === 'full').length,1);
await api('leave', joinedBy, {code:abandoned.code});
assert.equal((await api('state', 0, {code:abandoned.code})).phase, 'left');

async function duel(level, rank) {
  // Cover all eight signatures in the existing nine duels. When both players
  // solve perfectly, a mirror match keeps the tested fighter independent of
  // the coin toss. The other duels rotate host and guest victories.
  const scenario = level * 3 + rank;
  const fighter = scenario % 8, rival = (fighter + 1) % 8;
  const ids = rank === 0 ? [fighter,fighter] : rank === 1 ? [rival,fighter] : [fighter,rival];
  const waiting = await api('create', 0, {...settings,level,rank,fighter:ids[0]});
  const {code} = waiting;
  assert.match(code,/^[A-HJ-NP-Z2-9]{8}$/);
  assert.equal(waiting.phase, 'waiting');
  assert.equal(waiting.question,null);
  let state = await api('join', 1, {code,fighter:ids[1]});
  assert.deepEqual(state,await api('join', 1, {code,fighter:(ids[1]+1)%8}));
  assert.deepEqual(state.ids,ids);
  await api('join', 2, {code,fighter:1}, 409);
  await api('leave', 2, {code}, 403);
  const first = state.active;
  assert([0,1].includes(first));
  await api('play', 1-first, {code,turn:0,choice:2}, 409);
  await api('play', 0, {code,turn:0,choice:3}, 400);
  await api('finish', 0, {code,turn:0,skip:true}, 409);
  const hp = [100,100], hits = [0,0], total = [0,0];
  let turn = 0;
  while (state.phase === 'playing') {
    const side = (turn + first) % 2;
    assert.equal(state.active,side);
    assert.equal(state.turn,turn);
    assert(turn < 14);
    const hidden = [[2],[2,1],[2,1,0]][rank];
    assert.equal(state.question.prompt.split(' ').indexOf('?'), 2*hidden[Math.floor(turn/2) % hidden.length]);
    const solution = solve(state.question);
    const right = rank === 0 || (rank === 1 ? side === 1 : side === 0);
    const choice = (solution + Number(!right)) % 3;
    const form = {code,turn,choice};
    const [a,b] = await Promise.all([api('play', side, form),api('play', side, form)]);
    assert.deepEqual(a,b);
    await api('play', side, {...form,choice:(choice+1)%3},409);
    assert.equal(a.last.answer,state.question.choices[solution]);
    assert.equal(a.last.correct,right);
    const target = right ? 1-side : side;
    const index = right ? hits[side] % 3 : total[side] % 2;
    assert.equal(a.last.move,['punch','kick','special'][index]);
    hp[target] = Math.max(0,hp[target] - (right ? [15,17,21][index] : 15));
    total[side]++;
    if (right) hits[side]++;
    assert.deepEqual(a.hp,hp);
    assert.deepEqual(a.total,total);
    assert.deepEqual(a.correct,hits);
    assert.deepEqual(await api('state', 1-side, {code}), {...a,side:1-side});
    state = a;
    turn++;
  }
  const winner = hp[1] === 0 ? 0 : 1;
  assert.equal(state.phase,'bonus');
  assert.equal(state.winner,winner);
  assert.equal(state.active,winner);
  assert.equal(state.ids[winner],fighter);
  const choice = solve(state.question);
  const style = 3 + fighter;
  const form = {code,turn,choice,style};
  await api('finish', 1-winner, form, 409);
  // A client-supplied fighter ID cannot substitute for the room's roster.
  await api('finish', winner, {...form,style:3+rival,fighter:rival}, 400);
  await api('finish', winner, {...form,style:String(style)}, 400);
  await api('finish', winner, {...form,style:11}, 400);
  await api('play', winner, form, 409);
  const keep = await api('leave', 1-winner, {code});
  assert.equal(keep.phase,'bonus');
  if (scenario === 8) {
    state = await api('finish', winner, {code,turn,skip:true});
    assert.equal(state.last.bonus,false);
  } else {
    const miss = {...form,choice:(choice+1)%3};
    const retry = await api('finish', winner, miss);
    assert.equal(retry.retry,true);
    assert.deepEqual(retry.question,state.question);
    assert.deepEqual(retry.last,state.last);
    assert.deepEqual(retry, await api('finish', winner, miss));
    await api('finish', winner, form, 409);
    const final = {...form,turn:turn+1};
    await api('finish', 1-winner, final, 409);
    await api('finish', winner, {...final,style:3+rival}, 400);
    assert.deepEqual(retry, await api('state', winner, {code}));
    state = await api('finish', winner, final);
    assert.deepEqual(state, await api('finish', winner, final));
    await api('finish', winner, {...final,style:level}, 409);
    assert.equal(state.last.bonus,true);
    assert.equal(state.last.style,style);
    assert.equal(state.last.correct,true);
    assert.equal(state.last.answer,retry.question.choices[choice]);
  }
  assert.equal(state.phase,'done');
  assert.equal(state.active,null);
  assert.equal(state.winner,winner);
  assert.deepEqual(state.hp,hp);
  assert.deepEqual(state.total,total);
  assert.deepEqual(state.correct,hits);
  assert.equal(state.question,null);
  assert.deepEqual(await api('state', 1-winner, {code}), {...state,side:1-winner});
}
for (let level=0;level<3;level++) for (let rank=0;rank<3;rank++) await duel(level,rank);

// Test the shared choices and second-miss resolution without opening extra
// live rooms. Include each signature from both seats, with and without a hit.
for (const winner of [0,1]) for (let style=0;style<=10;style++) {
  const fighter = style < 3 ? 7 : style-3;
  const ids = [(fighter+1)%8,(fighter+1)%8];
  ids[winner] = fighter;
  for (const correct of [true,false]) {
    let room = {
      tokens:players.slice(0,2), ids, receipts:[null,null], expires:Date.now()+60000,
      phase:'bonus', turn:9, winner, active:winner, retry:true,
      question:{prompt:'2 + 1 → + 2 = ?',choices:[5,6,7],answer:5}
    };
    const store = {get:()=>structuredClone(room),put:(_,next)=>{room=next}};
    const input = {action:'volcan-finish', code, token:players[winner], turn:9, style, choice:correct?0:1};
    const result = await volcan(store,input,(body,status=200)=>({body,status}));
    assert.equal(result.status,200);
    assert.equal(result.body.phase,'done');
    assert.equal(result.body.winner,winner);
    assert.equal(result.body.last.style,style);
    assert.equal(result.body.last.correct,correct);
    assert.equal(result.body.last.answer,5);
    assert.equal(room.phase,'done');
  }
}

// A delayed alarm must not allow access to a still-stored but expired room.
const expired = await volcan({get:async()=>({expires:Date.now()-1})},
  {token:players[0], action:'volcan-state',code}, (body,status)=>({body,status}));
assert.deepEqual(expired, {body:{error:'expired'},status:404});
console.log('PASS: 9 paired math duels, '+count+' requests, 8 signatures, 3 shared combos, joins, private answers, turn locks, duplicate replay, bonus retry, skips, disconnects and expiry guard.');
