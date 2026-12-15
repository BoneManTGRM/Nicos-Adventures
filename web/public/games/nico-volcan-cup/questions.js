// Shared by the browser and the private room referee. A level changes the
// range and the missing term, never a time limit or a child's reaction speed.
const pick = (random, n) => Math.min(n - 1, Math.floor(random() * n));
const limits = [[10, 20, 20], [20, 35, 50], [5, 10, 12]];
const decks = new Map();
export const limitFor = (level,rank)=>limits[level][rank];

export function deck(level, rank = 2) {
  const key = level * 3 + rank;
  if (decks.has(key)) return decks.get(key);
  const cards = [], limit = limits[level][rank];
  for (let a = 1; a <= limit; a++) {
    for (let b = 1; b <= limit; b++) {
      if (level === 2) cards.push([a,'×',b,a*b], [a*b,'÷',b,a]);
      else if (a+b <= limit) {
        cards.push([a,'+',b,a+b]);
        if (level === 1) cards.push([a+b,'−',b,a]);
      }
    }
  }
  decks.set(key, cards);
  return cards;
}

function options(answer, max, random, near = [1,2,3], min = 1) {
  const pool = [...new Set(near.flatMap(d => [answer+d,answer-d]))]
    .filter(n => n >= min && n <= max);
  const choices = [answer];
  for (let i=0; i<2; i++) choices.push(pool.splice(pick(random,pool.length),1)[0]);
  for (let i=2; i>0; i--) {
    const j = pick(random,i+1);
    [choices[i],choices[j]] = [choices[j],choices[i]];
  }
  return choices;
}

export function problem(card, level, random, hidden, rank = 2) {
  const [a,op,b,c] = card;
  const terms = [a,b,c], answer = terms[hidden];
  terms[hidden] = '?';
  const wide = (op === '÷' && hidden === 0) || (op === '×' && hidden === 2);
  const limit = limits[level][rank];
  const choices = options(answer, wide ? limit*limit : limit, random, wide ? [1,2,a,b] : undefined, hidden === 2 ? 0 : 1);
  return {prompt:terms[0]+' '+op+' '+terms[1]+' = '+terms[2],answer,choices};
}

export function makeQuestion(level, rank, turn, random = Math.random, previousPrompt = '') {
  const cards = deck(level, rank);
  const pattern = [[2],[2,1],[2,1,0]][rank];
  const hidden = pattern[turn % pattern.length];
  const i = pick(random, cards.length);
  const first = problem(cards[i], level, random, hidden, rank);
  return first.prompt !== previousPrompt ? first : problem(cards[(i+1)%cards.length],level,random,hidden,rank);
}

// Follow the arrows from left to right. Each result becomes the next
// starting value. Multiplication chains use exact division and small factors.
export function makeCombo(level, rank, random = Math.random) {
  const steps = rank === 2 ? 3 : 2;
  const max = limits[level][rank];
  const parts = [];
  let value;
  if (level === 2) {
    // Pick two equal products with different factor pairs. For example,
    // 4 × 3 → ÷ 2 = 6. All terms stay in the selected tables.
    const pairs = products(max);
    const [a,b,c,d] = pairs[pick(random,pairs.length)];
    parts.push(String(a),'× '+b,'÷ '+c);
    value = d;
    if (steps === 3) {
      const factor = 2 + pick(random,max-1);
      parts.push('× '+factor);
      value *= factor;
    }
  } else {
    value = 1 + pick(random,Math.floor(max/2));
    parts.push(String(value));
    for (let i=0; i<steps; i++) {
      const subtract = level === 1 && i === 1;
      const room = subtract ? value-1 : max-value-(steps-i-1);
      const n = 1 + pick(random,room);
      parts.push((subtract ? '− ' : '+ ')+n);
      value += subtract ? -n : n;
    }
  }
  return {prompt:parts[0]+' '+parts.slice(1).join(' → ')+' = ?',answer:value,
    choices:options(value,level === 2 && steps === 3 ? max*max : max,random)};
}

const pairsByLimit = new Map();
function products(limit) {
  if (!pairsByLimit.has(limit)) {
    const pairs = [];
    for (let a=2;a<=limit;a++) for (let b=2;b<=limit;b++) {
      for (let c=2;c<=limit;c++) {
        const d = a*b/c;
        if (c!==a && c!==b && Number.isInteger(d) && d<=limit) pairs.push([a,b,c,d]);
      }
    }
    pairsByLimit.set(limit,pairs);
  }
  return pairsByLimit.get(limit);
}
