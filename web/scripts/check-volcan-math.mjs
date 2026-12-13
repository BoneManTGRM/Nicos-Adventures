// Node 22.18+ or 24.  Run: node web/scripts/check-volcan-math.mjs
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const dir = process.argv[2] || resolve(import.meta.dirname, '../public/games/nico-volcan-cup');
const {MathMatch} = await import(pathToFileURL(resolve(dir,'math.js')));
const {STATS} = await import(pathToFileURL(resolve(dir,'engine.js')));
const {rects} = await import(pathToFileURL(resolve(dir,'frames.js')));
assert.deepEqual(STATS.map(f=>f.special),[
  'Star Rush','Thunder Break','Solar Arc','Twin Comets',
  'Tidal Wave','Jaguar Pounce','Orbit Blitz','Lava Surge'
]);
assert.equal(rects.length,STATS.length);
assert(rects.every(r=>r.length===16));
const seed = x => () => ((x = (1664525*x + 1013904223) >>> 0) / 4294967296);
const actions = ['punch','kick','special'];
const manual = {punch:true,kick:true,special:true,left:true,jump:true,guard:true};
let matches=0, submissions=0;
const operations = new Set(), positions = new Set(), allMoves = new Set();

function checkCard(q,level) {
  const {prompt,choices,answer} = q;
  assert.equal(choices.length,3);
  assert.equal(new Set(choices).size,3);
  assert(choices.every(n=>Number.isInteger(n) && n>=0));
  assert(choices.includes(answer));
  const parts = /^(\d+) ([+−×÷]) (\d+) = \?$/.exec(prompt);
  assert(parts,prompt);
  const a=+parts[1], op=parts[2], b=+parts[3];
  assert(['+','+−','×÷'][level].includes(op));
  assert.equal(answer,{'+':a+b,'−':a-b,'×':a*b,'÷':a/b}[op]);
  if(level<2) assert(Math.max(a,b,answer) <= [20,50][level]);
  else {
    assert(b>=1 && b<=12);
    assert(op==='×'?a<=12:answer<=12);
  }
  operations.add(level+op);
  positions.add(choices.indexOf(answer));
}

function advanceUntil(m,condition,dt,seconds) {
  for(let i=0;i<Math.ceil(seconds/dt) && !condition();i++)m.step(dt,manual,manual);
  assert(condition(), 'No transition for '+JSON.stringify([m.ids,m.phase,m.round,m.feedback,m.play]));
}

function submit(m,side,right,dt) {
  const q=m.question;
  assert(m.asking);
  checkCard(q,m.level);
  const index=q.choices.findIndex(n=>(n===q.answer)===right);
  const attacker=right?side:1-side;
  const startHP=m.fighters.map(f=>f.hp);
  const attempts=[...m.total], successes=[...m.correct], streak=[...m.streaks];
  const move=right?actions[streak[side]%3]:actions[(attempts[side]-successes[side])%2];
  assert.equal(m.nextMove(side),actions[streak[side]%3]);
  assert.equal(m.answer(side,index),true);
  assert(!m.asking);
  assert.equal(m.answer(1-side,index),false); // simultaneous second tap
  assert.equal(m.answer(side,index),false);
  assert.deepEqual(m.feedback,{side,choice:index,correct:right,move});
  attempts[side]++;
  if(right) successes[side]++;
  streak[side]=right?streak[side]+1:0;
  assert.deepEqual(m.total,attempts);
  assert.deepEqual(m.correct,successes);
  assert.deepEqual(m.streaks,streak);
  const events=[];
  let seconds=0;
  while(!m.asking && m.phase==='fight' && seconds<6) {
    assert.equal(m.question,q);
    assert.equal(m.feedback.correct,right);
    assert.equal(m.answer(0,index),false);
    events.push(...m.step(dt,manual,manual));
    for(const f of m.fighters) {
      assert.equal(f.energy,(streak[f.side]%3)*50);
      assert(f.y>0 && f.y<=557 && f.x>=100 && f.x<=1100);
    }
    assert.equal(m.time,60);
    seconds+=dt;
  }
  assert(m.asking || m.phase==='round',JSON.stringify([m.ids,m.feedback,m.play]));
  if(!right && m.phase==='round'){
    while(seconds<3){
      assert.equal(m.feedback.correct,false);
      assert.equal(m.question,q);
      m.step(dt);
      seconds+=dt;
    }
  }
  if(!right)assert(seconds>=3,'Short correction');
  assert.equal(events.filter(e=>e.type==='strike'||e.type==='special').length,1);
  const hits=events.filter(e=>e.type==='hit');
  assert(hits.length);
  assert(hits.every(e=>e.side===attacker&&e.move===move&&e.damage>0));
  if(right && streak[side]%6===2)assert(events.some(e=>e.type==='jump'&&e.side===side));
  assert(!events.some(e=>e.type==='block'));
  const damage=!right?15:{punch:15,kick:17,special:21}[move];
  assert.equal(m.fighters[attacker].hp,startHP[attacker]);
  assert.equal(m.fighters[1-attacker].hp,Math.max(0,startHP[1-attacker]-damage));
  allMoves.add(m.ids[attacker]+'-'+move);
  submissions++;
}

function play(i,j,level,kind,dt,random) {
  const duel=kind==='duel';
  const m=new MathMatch(i,j,level,duel,random);
  m.decide=()=>assert.fail('Autonomous decision');
  let last='';
  for(let r=0;r<(duel?3:2);r++) {
    assert.equal(m.answer(0,0),false);
    advanceUntil(m,()=>m.asking,dt,6);
    assert.equal(m.round,r+1);
    assert.deepEqual(m.streaks,[0,0]);
    assert.equal(m.answer(-1,0),false);
    assert.equal(m.answer(2,0),false);
    if(!duel)assert.equal(m.answer(1,0),false);
    for(const bad of [-1,3,.1,'0',null,NaN])assert.equal(m.answer(0,bad),false);
    // Duel builds two independent meters and tests counterattacking with
    // a charged fighter. Alternate round winners to force a deciding round.
    const a=r%2,b=1-a;
    const plan=duel?
      [[a,true],[a,true],[b,false],[b,true],[b,true],[a,true],[b,true],
       [b,false],[b,true],[a,true],[a,true]]:
      Array.from({length:kind==='perfect'?6:7},()=>[0,kind==='perfect']);
    for(const [side,right] of plan) {
      assert(m.asking);
      assert.notEqual(m.question.prompt,last);
      last=m.question.prompt;
      submit(m,side,right,dt);
    }
    assert.equal(m.phase,'round');
    assert.equal(m.winner,duel?a:Number(kind==='wrong'));
    assert.equal(m.answer(0,0),false);
  }
  advanceUntil(m,()=>m.phase==='end',dt,5);
  assert.deepEqual(m.wins,duel?[2,1]:kind==='perfect'?[2,0]:[0,2]);
  assert.equal(m.answer(0,0),false);
  if(!duel){
    assert.deepEqual(m.correct,[kind==='perfect'?12:0,0]);
    assert.deepEqual(m.total,[kind==='perfect'?12:14,0]);
  }
  matches++;
}

for(const dual of [false,true]){
  const m=new MathMatch(0,STATS.length-1,0,dual,seed(4));
  advanceUntil(m,()=>m.asking,1/60,3);
  const q=m.question;
  for(let i=0;i<1500;i++)assert.deepEqual(m.step(.2,manual,manual),[]);
  assert.equal(m.question,q);
  assert.equal(m.time,60);
  assert.deepEqual(m.fighters.map(f=>[f.hp,f.energy,f.action]),[[100,0,'idle'],[100,0,'idle']]);
  assert.deepEqual(m.total,[0,0]);
}
for(let i=0;i<STATS.length;i++)for(let j=0;j<STATS.length;j++)for(let level=0;level<3;level++) {
  for(const kind of ['perfect','wrong','duel']) {
    const rate=[30,60,90,120,144][matches%5];
    const random=i===0&&j===0?()=>0:seed(47863+matches);
    play(i,j,level,kind,1/rate,random);
  }
}
assert.equal(operations.size,5);
assert.equal(positions.size,3);
assert.equal(allMoves.size,3*STATS.length);
console.log('PASS:',matches,'matches,',submissions,'answers,',allMoves.size,'fighter/move combinations, five frame rates.');
