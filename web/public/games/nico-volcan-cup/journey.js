// One route per profile. Changing the math level or fighter keeps the same best scores.
export const route = Object.freeze([0,1,2,3,1,0,2,3]);
export const thresholds = Object.freeze([0,1,6,12,18]);
export const auras = Object.freeze(['none','ember','tide','cosmos','gold']);
const rivals = [3,4,1,5,2,0,6,7];
// Each replacement comes from a distant stage, never the preceding or following one.
const substitutes = [0,0,6,3,4,4,1,5];
const validStage = i => Number.isInteger(i) && i >= 0 && i < route.length;

export function rival(player,index) {
  if (!validStage(index)) return null;
  return rivals[index] === player ? substitutes[index] : rivals[index];
}

function localStore() {
  try { return globalThis.localStorage; } catch { return null; }
}

function parse(text) {
  try { return JSON.parse(text); } catch { return null; }
}

// Storage is optional so the same logic works in private browsing and in tests.
export function createJourney(storage = localStore()) {
  let key, data;
  try {
    const id = parse(storage.getItem('nicos-world-local-save-v4'))?.activeProfileId;
    const profile = typeof id === 'string' && /^[A-Za-z0-9_.:-]{1,128}$/.test(id) ? id : 'guest';
    key = 'nicos-world-summit-v1:' + profile;
    data = parse(storage.getItem(key));
  } catch {
    storage = null;
  }
  const scores = Array.isArray(data?.stars) ? data.stars : [];
  const stars = route.map((_,i) => Number.isInteger(scores[i]) && scores[i]>=0 && scores[i]<=3 ? scores[i] : 0);
  const total = () => stars.reduce((sum,n) => sum+n,0);
  const unlockedCount = () => thresholds.filter(t => total() >= t).length;
  const selected = auras.indexOf(data?.aura);
  let aura = selected >= 0 && selected < unlockedCount() ? auras[selected] : 'none';
  let saved = false;
  function save() {
    if (!storage) return;
    try {
      storage.setItem(key,JSON.stringify({stars,aura}));
      saved = true;
    } catch {
      // Keep playing with the in-memory state if the browser denies a write.
      saved = false;
    }
  }
  save();

  return {
    get aura() { return aura; },
    get stars() { return stars.slice(); },
    get total() { return total(); },
    get next() {
      const first = stars.indexOf(0);
      return first < 0 ? stars.length-1 : first;
    },
    get saved() { return saved; },
    cycle() {
      aura = auras[(auras.indexOf(aura)+1) % unlockedCount()];
      save();
      return aura;
    },
    record(index,won,streak,perfect) {
      const result = {earned:0,unlocked:null,crown:false};
      if (!validStage(index) || won !== true) return result;
      result.earned = perfect === true ? 3 : Number.isSafeInteger(streak) && streak>=3 ? 2 : 1;
      if (result.earned <= stars[index]) return result;
      const prior = unlockedCount();
      stars[index] = result.earned;
      const count = unlockedCount();
      if (count > prior) {
        aura = auras[count-1];
        result.unlocked = aura;
      }
      result.crown = total() === stars.length*3;
      save();
      return result;
    }
  };
}
