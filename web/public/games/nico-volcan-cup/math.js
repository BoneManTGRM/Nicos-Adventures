import { DT, Match } from './engine.js';

const moves = ['punch','kick','special'];
const decks = [];
const pick = (random, n) => Math.min(n-1, Math.floor(random()*n));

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

function problem(card, level, random) {
  const [a,op,b,answer] = card;
  const max = op === '÷' ? 12 : [20,50,144][level];
  const near = op === '×' ? [1,2,a,b] : [1,2,3];
  const pool = [...new Set(near.flatMap(d => [answer+d,answer-d]))]
    .filter(n => n >= 0 && n <= max);
  const choices = [answer];
  for (let i=0; i<2; i++) choices.push(pool.splice(pick(random,pool.length),1)[0]);
  for (let i=2; i>0; i--) {
    const j = pick(random,i+1);
    [choices[i],choices[j]] = [choices[j],choices[i]];
  }
  return {prompt:a+' '+op+' '+b+' = ?',answer,choices};
}

export class MathMatch extends Match {
  constructor(id1,id2,level=0,dual=false,random=Math.random) {
    // Neither fighter accepts direct input. The only command is answer().
    super(id1,id2,-1,random);
    this.timed = false;
    this.level = level;
    this.dual = dual;
    this.correct = [0,0];
    this.total = [0,0];
    this.lastCard = -1;
  }

  startRound() {
    super.startRound();
    this.asking = false;
    this.question = this.feedback = this.play = null;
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
    this.question = problem(cards[i],this.level,this.random);
    this.feedback = this.play = null;
    this.asking = true;
  }

  nextMove(side) {
    return moves[this.streaks[side] % 3];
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
    this.total[side]++;
    if (correct) this.correct[side]++;
    this.streaks[side] = correct ? this.streaks[side]+1 : 0;
    this.fighters[side].energy = (this.streaks[side] % 3) * 50;
    this.feedback = {side,choice,correct,move};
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

  damageForHit(f,data) {
    const p = this.play;
    p.hits++;
    if (p.hits === 1 && this.feedback.correct && f.energy === 100) this.emit('ready',f);
    if (!this.feedback.correct || p.move === 'punch') return 15;
    if (p.move === 'kick') return 17;
    // A special is worth 21 points regardless of its number of physical hits.
    const count = data.hits || data.shots?.length || 1;
    return Math.floor(21/count) + Number(p.hits <= 21 % count);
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
    } else if (p.stage === 'recover' && p.hits && !this.shots.length &&
               this.fighters.every(a => !a.air && !a.move && a.stun <= 0 && !a.push)) {
      p.stage = 'return';
    }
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
