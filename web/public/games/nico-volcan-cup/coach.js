// The Cup groups related operations in the menu. Return from Labs at Rookie
// difficulty in the appropriate group, leaving the fighter choice to the child.
const activities = {
  add: [0, 'Practice adding', 'Practica sumas'],
  sub: [1, 'Practice subtracting', 'Practica restas'],
  mul: [2, 'Practice multiplying', 'Practica multiplicaciones'],
  div: [2, 'Practice dividing', 'Practica divisiones']
};
export const practiceLevel = op => Object.hasOwn(activities, op) ? activities[op][0] : undefined;

// Online cards come from the referee with the same prompt as local cards.
// Recover a complete fact only when exactly one term is missing and the
// supplied answer makes it true. A multi-step combo cannot identify one skill.
export function readFact(question) {
  if (typeof question?.prompt !== 'string' || question.bonus) return;
  const m = /^(\?|\d{1,3}) ([+−×÷]) (\?|\d{1,3}) = (\?|\d{1,3})$/.exec(question.prompt);
  if (!m) return;
  const terms = [m[1],m[3],m[4]], blank = terms.indexOf('?');
  if (blank < 0 || blank !== terms.lastIndexOf('?')) return;
  const [a,b,c] = terms.map(value => value === '?' ? question.answer : Number(value));
  if (![a,b,c].every(n => Number.isInteger(n) && n > 0 && n <= 144)) return;
  const op = {'+':'add','−':'sub','×':'mul','÷':'div'}[m[2]];
  if ({add:a+b,sub:a-b,mul:a*b,div:a/b}[op] !== c) return;
  // Keep the evidence within the same bounds as the Cup decks and Labs.
  if (op === 'add' || op === 'sub') {
    if (Math.max(a,b,c) > 50) return;
  } else if (b > 12 || (op === 'mul' ? a : c) > 12) return;
  return {op,a,b,blank};
}

const key = 'nicos-world-local-save-v4';
const isRecord = value => value && typeof value === 'object' && !Array.isArray(value);
const count = n => Number.isInteger(n) && n > 0 ? Math.min(n,10000) : 0;
function readOwner(storage) {
  try {
    const world = JSON.parse(storage.getItem(key));
    const id = world?.activeProfileId;
    if (typeof id !== 'string' || !id || !Array.isArray(world.profiles)) return;
    const profile = world.profiles.find(p => p?.id === id);
    if (profile) return {world,profile};
  } catch { /* Storage is optional, including in private windows. */ }
}

function save(storage, owner, fact, rank, right) {
  // Re-read before every change so another tab's progress is retained.
  if (!owner) return;
  const state = readOwner(storage);
  if (state?.profile.id !== owner) return;
  const missions = state.profile.dailyMissions ??= {};
  if (!isRecord(missions)) return;
  const cup = missions.cup ??= {};
  if (!isRecord(cup)) return;
  const {op,a,b,blank} = fact;
  const previous = cup[op];
  const tries = Math.min(10000, count(previous?.tries) + 1);
  const misses = Math.min(tries, count(previous?.misses) + Number(!right));
  const correct = Math.min(tries - misses, count(previous?.correct) + Number(right));
  // Retain the last missed example for the review even if the next one is right.
  const example = right && misses ? previous : {rank,a,b,blank};
  cup[op] = {tries,correct,misses,at:Date.now(),rank:example.rank,a:example.a,b:example.b,blank:example.blank};
  try {
    storage.setItem(key,JSON.stringify(state.world));
    return misses;
  } catch { /* A full device still gets a practice link for this match. */ }
}

export function createCoach(storage) {
  if (storage === undefined) {
    try { storage = globalThis.localStorage; } catch { storage = null; }
  }
  const owner = readOwner(storage)?.profile.id;
  return function trackMatch(match, onlineSeat) {
    // Shared-screen players alternate on one profile, so neither is attributed.
    const side = match.dual ? onlineSeat : 0;
    const mistakes = new Map();
    let lastCard, lastTurn = -1;
    return {
      // Only called after MathMatch accepts a regular answer. Wins, streaks,
      // shields, hints, bonus retries and replays never add evidence.
      answered() {
        const {question:q, feedback:f, rank} = match;
        if (![0,1].includes(side) || f?.side !== side || q === lastCard || ![0,1,2].includes(rank)) return;
        const fact = readFact(q);
        if (!fact || ![0,1,2].includes(f.choice) || !Array.isArray(q.choices) ||
            q.choices.length !== 3 || new Set(q.choices).size !== 3 || !q.choices.includes(q.answer) ||
            !q.choices.every(n => Number.isInteger(n) && n >= 0) || (q.choices[f.choice] === q.answer) !== f.correct) return;
        if (match.dual) {
          if (!Number.isInteger(q.turn) || q.turn <= lastTurn || q.side !== side ||
              q.choice !== f.choice || q.correct !== f.correct) return;
          lastTurn = q.turn;
        }
        lastCard = q;
        const misses = save(storage, owner, fact, rank, f.correct);
        if (!f.correct) mistakes.set(fact.op, misses ?? (mistakes.get(fact.op) || 0) + 1);
      },
      suggestion(es) {
        if (!mistakes.size || readOwner(storage)?.profile.id !== owner) return;
        let op, highest = 1;
        for (const [skill,n] of mistakes) if (n > highest) { op = skill; highest = n; }
        if (!op) return;
        return {
          label: activities[op][es ? 2 : 1],
          href: '/?play=nico-labs&topic=math&coach=' + op + '&lang=' + (es ? 'es-MX' : 'en')
        };
      }
    };
  };
}
