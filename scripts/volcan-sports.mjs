// Node 22.18+ or 24. Default: exercise the real referee with isolated in-memory rooms.
// To include routing and Durable Object storage: node scripts/volcan-sports.mjs http://127.0.0.1:8787
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {volcan} from '../worker/volcan.ts';
import {startSoloSport,playSoloShot} from '../web/public/games/nico-volcan-cup/solo-sports.js';

const worker = process.argv[2] && new URL(process.argv[2]);
if (worker) assert.equal(worker.hostname, '127.0.0.1');
const settings = {fighter:0, level:2, rank:2, arena:1};
const players = Array.from({length:3}, () => randomBytes(24).toString('hex'));
const reply = (body, status=200) => ({body,status});
let requests = 0;

function roomClient() {
  let code, room, alarm;
  const store = {
    get: () => structuredClone(room),
    put: (_,data) => {room = structuredClone(data)},
    setAlarm: expires => {alarm = expires}
  };
  return async (action, side, data={}, expected=200) => {
    const input = {token:players[side], action:'volcan-'+action, code, ...data};
    let result;
    if (worker) {
      const res = await fetch(new URL('/api/school',worker), {
        method:'POST', redirect:'error', headers:{Origin:worker.origin, 'Content-Type':'application/json'},
        body:JSON.stringify(input)
      });
      assert.match(res.headers.get('cache-control'), /no-store/);
      result = reply(await res.json(),res.status);
    } else {
      result = await volcan(store,{...input,code:'ABCD2345'},reply);
    }
    requests++;
    const {body,status} = result;
    assert.equal(status,expected,action + ': ' + JSON.stringify(body));
    for (const token of players) assert(!JSON.stringify(body).includes(token));
    if (status !== 200) return body;
    if (!worker) assert.equal(alarm,body.expires);
    if (action === 'create') code = body.code;
    assert.equal(body.code,code);
    assert.match(code,/^[A-HJ-NP-Z2-9]{8}$/);
    assert.equal(body.side,side);
    if (body.question) assert.deepEqual(Object.keys(body.question).sort(),['choices','prompt']);
    return body;
  };
}

// Independent solution of the public card, including missing operands.
function solve({prompt,choices}) {
  const op = {'+':(x,y)=>x+y,'−':(x,y)=>x-y,'×':(x,y)=>x*y,'÷':(x,y)=>x/y};
  const valid = choices.filter(value => {
    const [a,sign,b,,answer] = prompt.replace('?',value).split(' ');
    return op[sign](Number(a),Number(b)) === Number(answer);
  });
  assert.equal(valid.length,1,prompt);
  return choices.indexOf(valid[0]);
}

// Expected scores are given in first and second shooter order, independent
// of the opening coin toss. Each 1 is correct, each 0 a missed shot.
async function match(sport, sequence, scores, level, rank) {
  const api = roomClient();
  const waiting = await api('create',0,{...settings,level,rank,sport});
  assert.equal(waiting.sport,sport);
  assert.equal(waiting.phase,'waiting');
  assert.deepEqual(waiting.points,[0,0]);
  let state = await api('join',1,{fighter:3,sport:'fight'});
  const first = state.active;
  // Solo always starts on the child's side. Compare each local shot to
  // the matching room turn, accounting for the room's coin toss.
  const order = values => [values[first],values[1-first]];
  let solo = startSoloSport({...state,ids:[3,3]},()=>.4);
  assert.notEqual(solo.ids[0],solo.ids[1]);
  assert([0,1].includes(first));
  assert.equal(state.sport,sport);
  assert.deepEqual(state.ids,[0,3]);
  await api('join',2,{fighter:7},409);
  await api('state',2,{},403);
  await api('finish',first,{turn:0,skip:true},409);
  await api('play',1-first,{turn:0,choice:0},409);
  const total = [0,0], correct = [0,0], streaks = [0,0];
  let rally = 0;
  for (let turn=0;turn<sequence.length;turn++) {
    const side = (first+turn)%2;
    assert.equal(state.phase,'playing');
    assert.equal(state.active,side);
    assert.equal(state.turn,turn);
    assert.equal(state.winner,null);
    const right = sequence[turn] === '1';
    const answer = solve(state.question);
    const choice = (answer + Number(!right)) % 3;
    const previous = state.question;
    // Browser-supplied score, winner, mode and correctness are ignored.
    const input = {turn,choice,correct:!right,points:[99,99],winner:1-side,sport:'fight'};
    state = await api('play',side,input);
    assert.equal(state.sport,sport);
    assert.equal(state.turn,turn+1);
    assert.deepEqual(state,await api('play',side,input));
    await api('play',side,{...input,choice:(choice+1)%3},409);
    assert.deepEqual({...state,side:1-side},await api('state',1-side));
    total[side]++;
    correct[side]+=Number(right);
    streaks[side] = right ? streaks[side]+1 : 0;
    assert.deepEqual(state.total,total);
    assert.deepEqual(state.correct,correct);
    assert.deepEqual(state.streaks,streaks);
    assert.deepEqual(state.hp,[100,100]);
    assert(!state.retry);
    const tennis = sport === 'tennis';
    rally = tennis && right ? rally+1 : 0;
    assert.deepEqual(state.last,{
      ...previous,answer:previous.choices[answer],turn,side,choice,correct:right,
      move:tennis?'return':'throw',bonus:false,style:null,shared:rally===6
    });
    rally %= 6;
    assert.equal(state.rally,rally);
    if (!tennis) assert.deepEqual(state.points,correct);

    assert.equal(solo.active,turn%2);
    assert.equal(solo.question.prompt.split(' ').indexOf('?'),previous.prompt.split(' ').indexOf('?'));
    const key = (solve(solo.question)+Number(!right))%3;
    assert.equal(playSoloShot(solo,solo.active ? key : undefined),solo);
    solo = playSoloShot(solo,solo.active ? undefined : key,()=>right ? 0 : .99);
    assert.equal(solo.last.correct,right);
    assert.equal(solo.last.shared,state.last.shared);
    assert.equal(solo.rally,state.rally);
    for (const field of ['points','total','correct']) assert.deepEqual(solo[field],order(state[field]));
    assert.equal(solo.phase,state.phase);
  }
  assert.equal(state.phase,'done');
  assert.equal(solo.winner,state.winner===null ? null : Number(state.winner!==first));
  assert.equal(playSoloShot(solo,0),solo);
  assert.equal(solo.question,null);
  assert.equal(state.active,null);
  assert.equal(state.question,null);
  assert.deepEqual(state.points,first ? [...scores].reverse() : scores);
  assert.equal(state.winner,scores[0]===scores[1] ? null : scores[0]>scores[1] ? first : 1-first);
  await api('play',0,{turn:state.turn,choice:2},409);
  assert.deepEqual(await api('state',1),{...state,side:1});
}

for (const sport of [null,1,'baseball',['tennis']]) {
  const result = await volcan({get:()=>null},{...settings,sport,action:'volcan-create'},reply);
  assert.deepEqual(result,reply({error:'settings'},400));
}
// Old rooms without a sport field and old clients keep the original behavior.
const old = await volcan({get:()=>({expires:Date.now()+10000,tokens:players})},
  {action:'volcan-state',token:players[0]},reply);
assert.equal(old.body.sport,'fight');
const legacy = roomClient();
assert.equal((await legacy('create',0,settings)).sport,'fight');
await legacy('leave',0);
for (const sport of ['tennis','basketball']) {
  const api = roomClient();
  await api('create',0,{...settings,sport});
  await api('join',1,{fighter:1});
  await api('leave',0);
  assert.equal((await api('state',1)).phase,'left');
  await api('play',1,{turn:0,choice:0},409);
}

await match('tennis','101010',[3,0],0,0);
await match('tennis','00000',[2,3],1,1);
await match('tennis','111110111111111111',[3,2],2,2);
await match('tennis','1'.repeat(18),[3,3],1,2);
await match('basketball','10'.repeat(5),[5,0],2,0);
await match('basketball','1'.repeat(10)+'01',[5,6],0,2);
await match('basketball','0'.repeat(10)+'110010',[2,1],1,1);
await match('basketball','1'.repeat(16),[8,8],2,2);
await match('basketball','0'.repeat(16),[0,0],2,1);
console.log('PASS: 9 solo and 9 paired matches, '+requests+' requests via '+(worker?'local Worker':'in-memory referee')+
  ', two sports, private turns, ties, shared rallies, overtime, duplicate delivery, reconnect and leave.');
