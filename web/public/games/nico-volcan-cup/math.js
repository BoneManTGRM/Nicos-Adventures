import { DT, Match } from './engine.js';

const moves = ['punch','kick','special'];
const decks = [];
const pick = (random, n) => Math.min(n-1, Math.floor(random()*n));

// Each quest stage hides one term of a complete equation: 0 = first operand,
// 1 = second operand, 2 = result. Ordered lists cycle unless marked random.
const stages = [
  {hp:60,  counter:15, hide:[2]},
  {hp:80,  counter:20, hide:[2]},
  {hp:95,  counter:15, hide:[1]},
  {hp:120, counter:15, hide:[2,1]},
  {hp:90,  counter:15, hide:[0]},
  {hp:100, counter:15, hide:[0,1], random:true},
  {hp:110, counter:25, hide:[2,0,1]},
  {hp:150, counter:20, hide:[2,0,1], random:true}
];

function deck(level) {
  if (decks[level]) return decks[level];
  const cards = [], limit = [20,50,12][level];
  for (let a=1; a<=limit; a++) {
    for (let b=1; b<=limit; b++) {
      if (level === 2) {
        cards.push([a,'×',b,a*b], [a*b,'÷',b,a]);
      } else if (a+b <= limit) {
        cards.push([a,'+',b,a+b]);
        if (level === 1) cards.push([a+b,'−',b,a]);
      }
    }
  }
  return decks[level] = cards;
}

function problem(card, level, random, hidden) {
  const [a,op,b,c] = card;
  const terms = [a,b,c], answer = terms[hidden];
  terms[hidden] = '?';
  const wide = (op === '÷' && hidden === 0) || (op === '×' && hidden === 2);
  const max = level === 2 ? (wide ? 144 : 12) : [20,50][level];
  const near = wide ? [1,2,a,b] : [1,2,3];
  const pool = [...new Set(near.flatMap(d => [answer+d,answer-d]))]
    .filter(n => n >= (hidden === 2 ? 0 : 1) && n <= max);
  const choices = [answer];
  for (let i=0; i<2; i++) choices.push(pool.splice(pick(random,pool.length),1)[0]);
  for (let i=2; i>0; i--) {
    const j = pick(random,i+1);
    [choices[i],choices[j]] = [choices[j],choices[i]];
  }
  return {prompt:terms[0]+' '+op+' '+terms[1]+' = '+terms[2],answer,choices};
}

export class MathMatch extends Match {
  // Solo options: boosts enables the pre-answer power/shield decision. A quest
  // index (0–7) selects one encounter. Duels keep the symmetric base rules.
  constructor(id1,id2,level=0,dual=false,random=Math.random,options={}) {
    // Neither fighter accepts direct input. The only command is answer().
    super(id1,id2,-1,random);
    this.timed = false;
    this.level = level;
    this.dual = dual;
    this.boosts = !dual && options.boosts === true;
    this.quest = !dual && Number.isInteger(options.quest) && stages[options.quest] ? options.quest : null;
    if (this.quest !== null) {
      this.winsNeeded = 1;
      this.fighters[1].maxHp = this.fighters[1].hp = stages[this.quest].hp;
    }
    this.correct = [0,0];
    this.total = [0,0];
    this.bestStreak = [0,0];
    this.lastCard = -1;
  }

  startRound() {
    super.startRound();
    this.asking = false;
    this.question = this.feedback = this.play = null;
    this.specialChoice = 'power';
    this.shield = false;
    this.streaks = [0,0];
    this.marks = this.fighters.map(f => f.x);
    this.roundDuration = 2.2;
    for (const f of this.fighters) {
      f.energy = 0;
      f.speed = 405 + f.speed * .45;
    }
  }

  ask() {
    // Exclude the previous card without relying on an unbounded random retry.
    const cards = deck(this.level);
    let i = pick(this.random,cards.length - Number(this.lastCard >= 0));
    if (this.lastCard >= 0 && i >= this.lastCard) i++;
    this.lastCard = i;
    const stage = stages[this.quest];
    const hidden = stage ? stage.hide[stage.random ? pick(this.random,stage.hide.length) :
      this.total[0] % stage.hide.length] : 2;
    this.question = problem(cards[i],this.level,this.random,hidden);
    this.specialChoice = 'power';
    this.feedback = this.play = null;
    this.asking = true;
  }

  nextMove(side) {
    return moves[this.streaks[side] % 3];
  }

  get canChoose() {
    return this.boosts && this.asking && !this.shield && this.nextMove(0) === 'special';
  }

  chooseSpecial(choice) {
    if (!this.canChoose || (choice !== 'power' && choice !== 'shield')) return false;
    this.specialChoice = choice;
    return true;
  }

  answer(side,choice) {
    if (!this.asking || this.phase !== 'fight' ||
        (side !== 0 && !(this.dual && side === 1)) ||
        !Number.isInteger(choice) || choice < 0 || choice > 2) return false;

    // Lock first, before another touch or controller can submit this card.
    this.asking = false;
    const correct = this.question.choices[choice] === this.question.answer;
    const mistakes = this.total[side] - this.correct[side];
    const move = correct ? this.nextMove(side) : moves[mistakes % 2];
    const attacker = correct ? side : 1-side;
    const boost = this.boosts && move === 'special' ? this.specialChoice : null;
    const blocked = !correct && this.shield;
    if (blocked) this.shield = false;
    if (boost === 'shield') this.shield = true;
    this.total[side]++;
    if (correct) this.correct[side]++;
    this.streaks[side] = correct ? this.streaks[side]+1 : 0;
    this.bestStreak[side] = Math.max(this.bestStreak[side],this.streaks[side]);
    this.fighters[side].energy = (this.streaks[side] % 3) * 50;
    this.feedback = {side,choice,correct,move,boost,blocked};
    this.play = {
      attacker,move,stage:'approach',elapsed:0,hits:0,
      jump:correct && move === 'kick' && this.streaks[side] % 6 === 2
    };
    this.roundDuration = correct ? 2.2 : 3.2;
    return true;
  }

  step(seconds) {
    return super.step(seconds);
  }

  // Streaks alone control meter progress. The shared fighting simulation still
  // handles hitboxes, gravity, shots, hit stop, knockback and round transitions.
  charge() {}

  perfectGuard(target) {
    return this.feedback.blocked && target.side === 0;
  }

  damageForHit(f,data) {
    const p = this.play;
    p.hits++;
    if (p.hits === 1 && this.feedback.correct && f.energy === 100) this.emit('ready',f);
    if (!this.feedback.correct) return stages[this.quest]?.counter ?? 15;
    // In boosted play 16 + 17 + 34 + 16 + 17 ends a standard round.
    if (p.move === 'punch') return this.boosts ? 16 : 15;
    if (p.move === 'kick') return 17;
    // Divide the same total among all hits of each fighter's special.
    const count = data.hits || data.shots?.length || 1;
    const points = this.feedback.boost === 'power' ? 34 : 21;
    return Math.floor(points/count) + Number(p.hits <= points % count);
  }

  direct(p) {
    const f = this.fighters[p.attacker], other = this.fighters[1-p.attacker];
    const data = f.moves[p.move];
    const gap = Math.abs(other.x-f.x);
    if (p.stage === 'approach') {
      const range = data.shots ? Infinity : p.move === 'special' ? 310 :
        p.jump ? 270 : data.reach-24;
      if (gap > range) {
        f.keys = f.dir > 0 ? {right:true} : {left:true};
        return;
      }
      if (p.jump) {
        f.air = true;
        f.vy = -765;
        f.vx = f.dir * 300;
        this.emit('jump',f,{y:f.y});
        p.stage = 'jump';
      } else p.stage = 'strike';
    }
    if (p.stage === 'jump' && f.vy >= -285) p.stage = 'strike';
    if (p.stage === 'strike') {
      // On a third correct answer the HUD has already paid for the super.
      if (p.move === 'special') f.energy = 100;
      f.keys = {[p.move]:true};
      p.stage = 'recover';
    } else if (p.stage === 'recover' && (p.hits || this.feedback.blocked) && !this.shots.length &&
               this.fighters.every(a => !a.air && !a.move && a.stun <= 0 && !a.push)) {
      p.stage = 'return';
    }
    if (this.feedback.blocked && p.stage === 'recover') other.keys = {guard:true};
    if (p.stage !== 'return') return;
    for (const a of this.fighters) {
      const dx = this.marks[a.side] - a.x;
      if (Math.abs(dx) <= a.speed * DT) {
        a.x = this.marks[a.side];
        a.vx = 0;
      } else a.keys = dx > 0 ? {right:true} : {left:true};
    }
  }

  tick() {
    if (this.phase !== 'fight') {
      super.tick();
      if (this.phase === 'fight') this.ask();
      return;
    }
    const p = this.play;
    if (p) p.elapsed += DT;
    for (const f of this.fighters) f.keys = {};
    if (p && this.freeze <= 0) this.direct(p);
    super.tick();
    if (!p || this.phase !== 'fight' || p.stage !== 'return') return;
    const hold = this.feedback.correct ? .85 : 3.2;
    if (p.elapsed >= hold && this.fighters.every(f => f.x === this.marks[f.side] && f.action === 'idle')) {
      this.ask();
    }
  }
}
