export type RecordBook = { stars:number; best:number }[];
const worldKey = "nicos-world-local-save-v4";

function player() {
  const world = JSON.parse(localStorage.getItem(worldKey) || "null");
  return typeof world?.activeProfileId === "string" ? "profile-" + world.activeProfileId : "guest";
}

export function progress() {
  let owner = "";
  const key = "nico-comet-quest-v1-";
  let records: RecordBook = [];
  let muted = false;
  try {
    owner = player();
    const saved = JSON.parse(localStorage.getItem(key + owner) || "null");
    muted = saved?.muted === true;
    if (Array.isArray(saved?.records)) {
      for (const r of saved.records.slice(0,12)) {
        if (!Number.isInteger(r?.stars) || r.stars<0 || r.stars>3 ||
            !Number.isSafeInteger(r?.best) || r.best<0) break;
        records.push({ stars:r.stars, best:r.best });
      }
    }
  } catch { /* Practice also works without storage. */ }

  function save() {
    try {
      if (!owner || player() !== owner) return false;
      localStorage.setItem(key + owner, JSON.stringify({ records, muted }));
      return true;
    } catch { return false; }
  }
  return {
    records,
    get muted() { return muted; },
    toggle() { muted = !muted; save(); },
    finish(level:number, stars:number, score:number) {
      const old = records[level - 1];
      records[level - 1] = { stars:Math.max(stars,old?.stars??0), best:Math.max(score,old?.best??0) };
      return save();
    }
  };
}
