// Node 22.18+ or 24. Run with node web/scripts/check-volcan-coach.mjs.
// On Node 22.12–22.17 use --experimental-strip-types to load the Labs importer.
import assert from 'node:assert/strict';
import { createCoach, practiceLevel, readFact } from '../public/games/nico-volcan-cup/coach.js';
import { normalizeDailyMissions, putCheck, finish, emptyCheck, suggest } from '../src/labs/dailyMissions.ts';
import { MathMatch } from '../public/games/nico-volcan-cup/math.js';
import { deck, makeCombo, problem } from '../public/games/nico-volcan-cup/questions.js';

const ops = {'+':'add','−':'sub','×':'mul','÷':'div'};
const random = () => .42;
let facts = 0;
for (const level of [0,1,2]) for (const rank of [0,1,2]) {
  for (const card of deck(level,rank)) for (const blank of [0,1,2]) {
    const [a,sign,b] = card;
    assert.deepEqual(readFact(problem(card,level,random,blank,rank)),{op:ops[sign],a,b,blank});
    facts++;
  }
  assert.equal(readFact(makeCombo(level,rank,random)),undefined);
}
for (const prompt of ['? + ? = 6','3 + 3 = 6','3 + 3 = ?','3 ÷ 0 = ?','? ÷ 2 = 2.5','? × 0 = 0','50 + ? = 55','65 ÷ 13 = ?']) {
  assert.equal(readFact({prompt,answer:5}),undefined);
}
assert.deepEqual(['add','sub','mul','div','__proto__','constructor','',null].map(practiceLevel),
  [0,1,2,2,undefined,undefined,undefined,undefined]);

const key = 'nicos-world-local-save-v4';
let world = {activeProfileId:'a',profiles:[{id:'a',dailyMissions:{other:true}},{id:'b'}]};
const storage = {
  getItem(k) { assert.equal(k,key); return JSON.stringify(world); },
  setItem(k,v) { assert.equal(k,key); world = JSON.parse(v); }
};
const cup = () => world.profiles[0].dailyMissions.cup;
const track = createCoach(storage);
function game(track,dual=false,seat) {
  const match = new MathMatch(0,5,2,dual,random,{rank:2});
  const coach = track(match,seat);
  function play(card,blank=2,correct=false,side=0,turn) {
    match.phase = 'fight';
    match.asking = true;
    const q = match.question = problem(card,2,random,blank,2);
    const choice = q.choices.findIndex(n => (n === q.answer) === correct);
    if (turn !== undefined) Object.assign(q,{turn,side,correct,choice,bonus:false});
    assert.equal(match.answer(side,choice),true);
    coach.answered();
    assert.equal(match.answer(side,choice),false);
    coach.answered(); // Duplicate callbacks never count the question twice.
  }
  return {play,coach,match};
}

const divide = [42,'÷',7,6], multiply = [7,'×',5,35];
const solo = game(track);
solo.play(divide,0);
solo.play(multiply);
assert.equal(solo.coach.suggestion(false),undefined);
world.profiles[0].name = 'Changed in another tab';
solo.play(divide,1);
solo.play([36,'÷',9,4],2,true);
const example = cup().div;
assert.ok(example.at > 0);
assert.deepEqual(example,{tries:3,correct:1,misses:2,at:example.at,rank:2,a:42,b:7,blank:1});
assert.equal(world.profiles[0].name,'Changed in another tab');
assert.equal(world.profiles[0].dailyMissions.other,true);
assert.deepEqual(world.profiles[1],{id:'b'});
solo.match.winner = 0;
assert.deepEqual(solo.coach.suggestion(false),{label:'Practice dividing',href:'/?play=nico-labs&topic=math&coach=div&lang=en'});
solo.match.winner = 1;
assert.deepEqual(solo.coach.suggestion(true),{label:'Practica divisiones',href:'/?play=nico-labs&topic=math&coach=div&lang=es-MX'});

const shared = game(track,true);
shared.play(divide);
shared.play(divide,2,false,1);
assert.equal(shared.coach.suggestion(false),undefined);
assert.equal(cup().div.tries,3);
const online = game(track,true,1);
online.play(multiply,2,false,0,4); // Opponent
online.play(multiply,2,false,1,5);
online.play(multiply,2,false,1,5); // Re-sent server snapshot
assert.equal(cup().mul.tries,2);
assert.ok(online.coach.suggestion(false).href.includes('coach=mul'));
// The real Labs importer accepts Cup evidence and completing a fresh check
// clears only the reviewed operation, retaining its accuracy totals.
const imported = normalizeDailyMissions(world.profiles[0].dailyMissions);
assert.equal(imported.cup.mul.misses,2);
assert.equal(suggest(imported,100,'a').reason,'assist');
const reviewed = putCheck(imported,'math:mul',finish(emptyCheck(),100,2,2));
assert.deepEqual(reviewed.cup.mul,{...cup().mul,misses:0});
assert.deepEqual(reviewed.cup.div,cup().div);
world.profiles[0].dailyMissions = reviewed;
const fresh = game(track);
fresh.play(multiply);
assert.equal(fresh.coach.suggestion(false),undefined);
assert.equal(cup().mul.misses,1);
world.activeProfileId = 'b';
const before = structuredClone(world);
solo.play(divide);
assert.deepEqual(world,before);
assert.equal(solo.coach.suggestion(false),undefined);
const second = game(createCoach(storage));
second.play(divide);
assert.equal(world.profiles[1].dailyMissions.cup.div.tries,1);
Object.assign(world.profiles[1].dailyMissions.cup.div,{tries:10000,correct:9999,misses:1});
second.play(divide);
assert.equal(world.profiles[1].dailyMissions.cup.div.tries,10000);

for (const store of [null, {getItem:()=>'{bad json'}, {...storage,setItem(){throw new Error('quota');}}]) {
  const guest = game(createCoach(store));
  guest.play(divide);
  guest.play(divide);
  assert.ok(guest.coach.suggestion(false).href.includes('coach=div'));
}
console.log('PASS',facts,'Cup facts, bilingual practice links, local, guest, shared and private room attribution.');
