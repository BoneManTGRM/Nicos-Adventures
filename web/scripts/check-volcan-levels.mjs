// Run with node web/scripts/check-volcan-levels.mjs. Validate the questions
// independently of the generator and the step-by-step explanation shown in play.
import assert from 'node:assert/strict';
import { deck, makeCombo, makeQuestion, problem } from '../public/games/nico-volcan-cup/questions.js';
import { workedSteps } from '../public/games/nico-volcan-cup/combos.js';
import { MathMatch } from '../public/games/nico-volcan-cup/math.js';

let seed=41225, facts=0, chains=0;
const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
function calc(a,op,b) {
  assert.ok(Number.isInteger(a)&&Number.isInteger(b)&&b>0);
  const answer={'+':a+b,'−':a-b,'×':a*b,'÷':a/b}[op];
  assert.ok(Number.isSafeInteger(answer)&&answer>0);
  return answer;
}
function check({choices,answer}, limit) {
  assert.equal(choices.length,3);
  assert.equal(new Set(choices).size,3);
  assert.ok(choices.every(n=>Number.isInteger(n)&&n>=0&&n<=limit));
  assert.ok(choices.includes(answer));
}
for(let level=0;level<3;level++) for(let rank=0;rank<3;rank++){
  const max=[[10,20,20],[20,35,50],[5,10,12]][level][rank], cap=level===2?max*max:max;
  for (const card of deck(level,rank)) for (const pos of [0,1,2]){
    const q=problem(card,level,random,pos,rank);
    check(q,cap);
    const [x,op,y,,z]=q.prompt.replace('?',q.answer).split(' ');
    assert.equal(calc(+x,op,+y),+z);
    if(level===2){
      assert.ok(+y<=max && (op==='×'?+x:+z)<=max);
    }else assert.ok(Math.max(+x,+y,+z)<=max);
    facts++;
  }
  let prior='';
  for(let turn=0;turn<1000;turn++){
    const q=makeQuestion(level,rank,turn,random,prior);
    check(q,cap);
    assert.notEqual(q.prompt,prior);
    prior=q.prompt;
    const hidden=q.prompt.split(' ').indexOf('?');
    assert.equal(hidden,4-2*(turn%(rank+1)));
    const c=makeCombo(level,rank,random);
    check(c,cap);
    const chain=c.prompt.replaceAll(' → ',' ').split(' = ')[0].split(' ');
    const steps=workedSteps(c.prompt);
    assert.equal(steps.length,rank===2?3:2);
    let total=+chain.shift();
    for(const line of steps) {
      const op=chain.shift(), n=+chain.shift();
      const next=calc(total,op,n);
      assert.ok(next<=cap);
      assert.equal(line,total+' '+op+' '+n+' = '+next);
      total=next;
    }
    assert.equal(chain.length,0);
    assert.equal(c.answer,total);
    chains++;
  }
  for(const quest of [null,0,3,7]) {
    const m = new MathMatch(0,5,level,false,random,{boosts:true,quest,rank});
    for(let i=0; i<1200 && m.phase!=='end'; i++){
      m.step(1/30);
      if(m.asking) {
        check(m.question,cap);
        assert.equal(m.answer(0,m.question.choices.indexOf(m.question.answer)),true);
        assert.equal(m.answer(0,0),false);
      }
    }
    assert.equal(m.phase,'end');
    assert.equal(m.winner,0);
  }
}
console.log('PASS',facts,'equation placements,',chains,'level questions and victory chains, 36 matches.');
