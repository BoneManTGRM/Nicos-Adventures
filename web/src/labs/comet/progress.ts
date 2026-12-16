import { topics, makeQuestion } from "./questions";

export type RecordBook = { stars:number; best:number }[];
// Store only the inputs to the local generator, never text or player-entered data.
export type Puzzle = { level:number; index:number; seed:number };
export const worldSize = 6;
const worldKey = "nicos-world-local-save-v4";

function player() {
  const world = JSON.parse(localStorage.getItem(worldKey) || "null");
  return typeof world?.activeProfileId === "string" ? "profile-" + world.activeProfileId : "guest";
}
export function fresh(level:number,index:number):Puzzle {
  return {level,index,seed:1+Math.floor(Math.random()*2147483646)};
}
export function generate({level,index,seed}:Puzzle) {
  return makeQuestion(level,index,()=> (seed = seed*16807 % 2147483647)/2147483647);
}
function valid(n:number,low:number,high:number) {
  return Number.isInteger(n) && n>=low && n<=high;
}
function validPuzzle(p:Puzzle) {
  return p && valid(p.level,1,topics.length) && valid(p.index,0,4) && valid(p.seed,1,2147483646);
}

export function progress() {
  let owner = "";
  const key = "nico-comet-quest-v1-";
  const records: RecordBook = [];
  let review: Puzzle[] = [];
  let muted = false, pace=1, companion=-1;
  try {
    owner = player();
    const saved = JSON.parse(localStorage.getItem(key + owner) || "null");
    muted = saved?.muted === true;
    if (Array.isArray(saved?.records)) {
      for (const r of saved.records.slice(0,topics.length)) {
        if (!valid(r?.stars,0,3) || !Number.isSafeInteger(r?.best) || r.best<0) break;
        records.push({ stars:r.stars, best:r.best });
      }
    }
    if (valid(saved?.pace,0,2)) pace=saved.pace;
    if (valid(saved?.companion,0,3) && saved.companion*worldSize<records.length) companion=saved.companion;
    if (Array.isArray(saved?.review)) {
      review=saved.review.slice(0,12).filter(validPuzzle).map(({level,index,seed}:Puzzle)=>({level,index,seed}));
    }
  } catch { /* Practice also works without storage. */ }

  function save() {
    try {
      if (!owner || player() !== owner) return false;
      localStorage.setItem(key + owner, JSON.stringify({ records, muted, pace, companion, review }));
      return true;
    } catch { return false; }
  }
  return {
    records,
    get muted() { return muted; },
    get pace() { return pace; },
    get companion() { return companion; },
    get review() { return review; },
    toggle() { muted = !muted; save(); },
    setPace(n:number) { if (valid(n,0,2)) { pace=n; save(); } },
    equip(n:number) {
      if (n===-1 || (valid(n,0,3) && n*worldSize<records.length)) { companion=n; save(); }
    },
    track(puzzle:Puzzle, mastered:boolean) {
      const index=review.findIndex(q=>q.seed===puzzle.seed && q.index===puzzle.index && q.level===puzzle.level);
      if (index<0 && mastered) return;
      if (index>=0) review.splice(index,1);
      if (!mastered) review.push(puzzle);
      review=review.slice(-12);
      save();
    },
    finish(level:number, stars:number, score:number) {
      const old = records[level - 1];
      records[level - 1] = { stars:Math.max(stars,old?.stars??0), best:Math.max(score,old?.best??0) };
      return save();
    }
  };
}
