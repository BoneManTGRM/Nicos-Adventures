// Node 22.18+ or 24.  Run: node web/scripts/check-volcan-math.mjs
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const dir = process.argv[2] || resolve(import.meta.dirname, '../public/games/nico-volcan-cup');
const {MathMatch} = await import(pathToFileURL(resolve(dir,'math.js')));
const {STATS} = await import(pathToFileURL(resolve(dir,'engine.js')));
const {rects} = await import(pathToFileURL(resolve(dir,'frames.js')));
const {rival,route,thresholds,auras,createJourney}=await import(pathToFileURL(resolve(dir,'journey.js')));

function checkJourney() {
  const opponents=[3,4,1,5,2,0,6,7];
  assert.deepEqual(route,[0,1,2,3,1,0,2,3]);
  assert.deepEqual(auras,['none','ember','tide','cosmos','gold']);
  assert.deepEqual(thresholds,[0,1,6,12,18]);
  for(let player=0;player<STATS.length;player++){
    const actual=opponents.map((_,i)=>rival(player,i));
    actual.forEach((id,i)=>{
      assert(Number.isInteger(id) && id>=0 && id<STATS.length);
      assert.notEqual(id,player);
      assert.notEqual(id,actual[(i+1)%actual.length]);
      if(opponents[i]!==player)assert.equal(id,opponents[i]);
    });
  }
  const profile='nicos-world-local-save-v4', data=new Map();
  const store={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
  const switchTo=id=>data.set(profile,JSON.stringify({activeProfileId:id}));
  switchTo('player-1');
  const parentSave=data.get(profile);
  let j=createJourney(store);
  assert(j.saved);
  assert.equal(j.total,0);
  assert.equal(j.next,0);
  assert.equal(j.cycle(),'none');
  const none={earned:0,unlocked:null,crown:false};
  for(const index of [-1,'2',.5,8,NaN])assert.deepEqual(j.record(index,true,4,true),none);
  assert.deepEqual(j.record(0,false,8,true),none);
  assert.deepEqual(j.record(0,true,2,false),{earned:1,unlocked:'ember',crown:false});
  assert.equal(j.next,1);
  assert.equal(j.aura,'ember');
  assert.equal(j.cycle(),'none');
  assert.equal(j.cycle(),'ember');
  assert.equal(j.record(0,true,3,false).earned,2);
  assert.equal(j.record(0,true,1,true).earned,3);
  assert.equal(j.record(0,true,2,false).earned,1);
  assert.equal(j.total,3);
  j.stars[0]=0;
  assert.equal(j.stars[0],3);
  for(let i=1;i<8;i++) {
    const unlocked=({1:'tide',3:'cosmos',5:'gold'})[i]??null;
    assert.deepEqual(j.record(i,true,6,true),{earned:3,unlocked,crown:i===7});
    if(unlocked)assert.equal(j.aura,unlocked);
    assert.equal(j.next,Math.min(i+1,7));
    assert.equal(j.total,3*(i+1));
  }
  assert.equal(j.total,24);
  assert.equal(j.cycle(),'none');
  assert.equal(j.cycle(),'ember');
  j=createJourney(store);
  assert.equal(j.aura,'ember');
  assert.equal(j.total,24);
  assert.deepEqual(j.record(7,true,5,true),{earned:3,unlocked:null,crown:false});
  assert.equal(data.get(profile),parentSave);
  switchTo('player-2');
  j=createJourney(store);
  assert.equal(j.total,0);
  j.record(2,true,3,false);
  assert.equal(j.next,0);
  switchTo('player-1');
  assert.equal(createJourney(store).total,24);
  data.set(profile,'bad json');
  createJourney(store).record(0,true,1,false);
  data.delete(profile);
  assert.equal(createJourney(store).total,1);
  const corrupted={getItem:k=>k===profile?null:JSON.stringify({
    stars:[-1,'2',1.5,4,null,2,true,0,3],aura:'gold'
  }),setItem:()=>{}};
  j=createJourney(corrupted);
  assert.deepEqual(j.stars,[0,0,0,0,0,2,0,0]);
  assert.equal(j.aura,'none');
  const deny=()=>{throw new Error('Storage unavailable')};
  for(const storage of [null,{getItem:deny},{getItem:()=>null,setItem:deny}]){
    j=createJourney(storage);
    assert(!j.saved);
    assert.equal(j.record(0,true,3,true).earned,3);
    assert.equal(j.total,3);
    assert.equal(j.cycle(),'none');
    assert(!j.saved);
  }
}
checkJourney();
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
const questHP = [60,80,95,120,90,100,110,150];
const counters = [15,20,15,15,15,15,25,20];
const patterns = [[2],[2],[1],[2,1],[0],[0,1],[2,0,1],[2,0,1]];
const termsSeen = patterns.map(()=>new Set());
let blocks=0, powered=0;

function checkCard(q,level) {
  const {prompt,choices,answer} = q;
  assert.equal(choices.length,3);
  assert.equal(new Set(choices).size,3);
  assert(choices.every(n=>Number.isInteger(n) && n>=0));
  assert(choices.includes(answer));
  const parts = /^(\d+|\?) ([+−×÷]) (\d+|\?) = (\d+|\?)$/.exec(prompt);
  assert(parts && prompt.split('?').length===2,prompt);
  const terms=[parts[1],parts[3],parts[4]], hidden=terms.indexOf('?'), op=parts[2];
  const fill=n=>terms.map(t=>t==='?'?n:Number(t));
  const [a,b,c]=fill(answer);
  assert(['+','+−','×÷'][level].includes(op));
  assert.deepEqual(choices.filter(n=>{
    const [x,y,z]=fill(n);
    if(op==='÷')assert(y>0);
    return z==={'+':x+y,'−':x-y,'×':x*y,'÷':x/y}[op];
  }),[answer]);
  if(level<2) assert(Math.max(a,b,c) <= [20,50][level]);
  else {
    assert(b>=1 && b<=12);
    assert(op==='×'?a<=12:c<=12);
  }
  operations.add(level+op);
  positions.add(choices.indexOf(answer));
  return hidden;
}

function advanceUntil(m,condition,dt,seconds) {
  for(let i=0;i<Math.ceil(seconds/dt) && !condition();i++)m.step(dt,manual,manual);
  assert(condition(), 'No transition for '+JSON.stringify([m.ids,m.phase,m.round,m.feedback,m.play]));
}

function submit(m,side,right,dt,choice='power') {
  const q=m.question;
  assert(m.asking);
  const hidden=checkCard(q,m.level);
  if(m.quest===null)assert.equal(hidden,2);
  else {
    const pattern=patterns[m.quest];
    if(m.quest===5||m.quest===7)assert(pattern.includes(hidden));
    else assert.equal(hidden,pattern[m.total[0]%pattern.length]);
    termsSeen[m.quest].add(hidden);
  }
  const index=q.choices.findIndex(n=>(n===q.answer)===right);
  const attacker=right?side:1-side;
  const startHP=m.fighters.map(f=>f.hp);
  const attempts=[...m.total], successes=[...m.correct], streak=[...m.streaks];
  const best=[...m.bestStreak], shield=m.shield;
  const move=right?actions[streak[side]%3]:actions[(attempts[side]-successes[side])%2];
  assert.equal(m.nextMove(side),actions[streak[side]%3]);
  const canChoose=m.boosts && !shield && streak[0]%3===2;
  assert.equal(m.canChoose,canChoose);
  assert.equal(m.specialChoice,'power');
  assert.equal(m.chooseSpecial('invalid'),false);
  assert.equal(m.chooseSpecial('shield'),canChoose);
  assert.equal(m.chooseSpecial(choice),canChoose);
  assert.equal(m.specialChoice,canChoose?choice:'power');
  const boost=m.boosts && move==='special'?m.specialChoice:null;
  const blocked=shield && !right;
  assert.equal(m.answer(side,index),true);
  assert(!m.asking);
  assert(!m.canChoose);
  assert.equal(m.chooseSpecial('power'),false);
  assert.equal(m.answer(1-side,index),false); // simultaneous second tap
  assert.equal(m.answer(side,index),false);
  assert.deepEqual(m.feedback,{side,choice:index,correct:right,move,boost,blocked});
  const feedback=m.feedback;
  assert.equal(m.shield,(shield && !blocked)||boost==='shield');
  attempts[side]++;
  if(right) successes[side]++;
  streak[side]=right?streak[side]+1:0;
  best[side]=Math.max(best[side],streak[side]);
  assert.deepEqual(m.total,attempts);
  assert.deepEqual(m.correct,successes);
  assert.deepEqual(m.streaks,streak);
  assert.deepEqual(m.bestStreak,best);
  const events=[];
  let seconds=0, guarded=false;
  while(!m.asking && m.phase==='fight' && seconds<6) {
    assert.equal(m.question,q);
    assert.equal(m.feedback.correct,right);
    assert.equal(m.answer(0,index),false);
    events.push(...m.step(dt,manual,manual));
    guarded ||= m.fighters[0].action==='guard';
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
  const guards=events.filter(e=>e.type==='block');
  if(blocked) {
    blocks++;
    assert(guarded);
    assert.equal(hits.length,0);
    assert.equal(guards.length,1);
    assert(guards[0].perfect && guards[0].side===1 && guards[0].damage===0);
  } else {
    assert(hits.length);
    assert.equal(guards.length,0);
  }
  assert(hits.every(e=>e.side===attacker&&e.move===move&&e.damage>0));
  if(right && streak[side]%6===2)assert(events.some(e=>e.type==='jump'&&e.side===side));
  const damage=blocked?0:!right?(counters[m.quest]??15):
    {punch:m.boosts?16:15,kick:17,special:boost==='power'?34:21}[move];
  if(boost==='power')powered++;
  assert.equal(m.fighters[attacker].hp,startHP[attacker]);
  assert.equal(m.fighters[1-attacker].hp,Math.max(0,startHP[1-attacker]-damage));
  allMoves.add(m.ids[attacker]+'-'+move);
  submissions++;
  return feedback;
}

function play(i,j,level,kind,dt,random,options) {
  const duel=kind==='duel';
  const m=new MathMatch(i,j,level,duel,random,options);
  assert.equal(m.boosts,false);
  assert.equal(m.quest,null);
  assert.equal(m.winsNeeded,2);
  assert.deepEqual(m.fighters.map(f=>f.maxHp),[100,100]);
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

// Solo campaigns, normal versus and cup matches all use the same boosted rules.
function boosted(id,level,quest,strategy) {
  const dt=1/60, hp=questHP[quest]??100;
  const m=new MathMatch(id,(id+3)%STATS.length,level,false,seed(43+matches),{boosts:true,quest});
  m.decide=()=>assert.fail('Autonomous decision');
  assert.equal(m.boosts,true);
  assert.equal(m.quest,quest);
  assert.equal(m.winsNeeded,quest===null?2:1);
  const winner=Number(strategy==='lose');
  let previous='';
  for(let r=0;r<m.winsNeeded;r++) {
    const best=[...m.bestStreak];
    advanceUntil(m,()=>m.asking,dt,6);
    assert.equal(m.shield,false);
    assert.deepEqual(m.fighters.map(f=>f.maxHp),[100,hp]);
    assert.deepEqual(m.fighters.map(f=>f.hp),[100,hp]);
    assert.deepEqual(m.bestStreak,best);
    assert.deepEqual(m.streaks,[0,0]);
    let n=0;
    while(m.asking) {
      assert(n<20,'Round never finishes');
      assert.notEqual(m.question.prompt,previous);
      previous=m.question.prompt;
      // Aim for a shield, then miss twice to check one-use behavior, or hold
      // through another special to verify that a second shield cannot stack.
      const right=strategy!=='lose' && !(strategy==='shield' && (n===3 || n===4)) &&
        !(strategy==='hold' && n===6) && !(strategy==='miss' && n===2);
      const choice=['shield','hold','miss'].includes(strategy)?'shield':'power';
      if(strategy==='hold' && n===5)assert(m.shield && !m.canChoose);
      const feedback=submit(m,0,right,dt,choice);
      if(strategy==='shield' && n===3)assert.equal(m.fighters[0].hp,100);
      if(strategy==='shield' && n===4)assert.equal(m.fighters[0].hp,100-(counters[quest]??15));
      if(strategy==='miss' && n===2)assert(!m.shield && !feedback.blocked);
      if(strategy==='hold' && n===5)assert(m.shield && feedback.boost==='power');
      n++;
    }
    assert.equal(m.phase,'round');
    assert.equal(m.winner,winner);
    if(strategy==='power' && quest===null)assert.equal(n,5);
    if(strategy==='lose')assert.equal(n,Math.ceil(100/(counters[quest]??15)));
  }
  advanceUntil(m,()=>m.phase==='end',dt,5);
  assert.equal(m.wins[winner],m.winsNeeded);
  assert.equal(m.wins[1-winner],0);
  assert.equal(m.answer(0,0),false);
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
const legacy=matches;
for(let i=0;i<STATS.length;i++)for(let level=0;level<3;level++){
  play(i,(i+1)%STATS.length,level,'duel',1/60,seed(77+i),{boosts:true,quest:7});
  for(const quest of [null,...patterns.keys()]){
    for(const strategy of ['power','shield','hold','miss','lose'])boosted(i,level,quest,strategy);
  }
}
for(const [i,pattern] of patterns.entries())assert.deepEqual(termsSeen[i],new Set(pattern));
assert.equal(operations.size,5);
assert.equal(positions.size,3);
assert.equal(allMoves.size,3*STATS.length);
console.log('PASS:',matches,'matches including',legacy,'legacy,',submissions,'answers,',
  allMoves.size,'fighter/move combinations,',blocks,'shield blocks,',powered,'power specials, eight quests, five frame rates.');
