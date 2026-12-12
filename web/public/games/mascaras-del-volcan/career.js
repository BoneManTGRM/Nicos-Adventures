'use strict';
// One persistent record per arena, format and difficulty. Old cards count too.
const VolcanCareer = (() => {
  const roster = [1, 6, 2, 7, 3];
  const levels = ['family', 'arcade', 'legend'];
  function collection(records, belts, cp) {
    const owned = new Set([0, 4, 5]);
    roster.forEach((id, i) => {
      if (
        belts > 0 ||
        cp?.round > i ||
        levels.some((level) => ['', 'team:'].some((prefix) => records[prefix + level + ':' + i]?.stars > 0))
      )
        owned.add(id);
    });
    return owned;
  }
  function daily(now = new Date()) {
    const key = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
    const round = (key + 2) % 5;
    const options = [0, 4, 5, ...roster].filter((id) => id !== roster[round]);
    return { key, round, mask: options[(key * 3) % 7], goal: key % 4, seed: key };
  }
  function sequence(seed) {
    let state = seed >>> 0;
    return () => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state / 4294967296;
    };
  }
  function goalDone(goal, stats) {
    return [stats.perfects > 0, stats.bestChain >= 3, stats.specials > 0, stats.throws >= 2][goal];
  }
  function validTour(cp) {
    return (
      cp &&
      Number.isInteger(cp.round) &&
      cp.round >= 1 &&
      cp.round <= 4 &&
      Number.isInteger(cp.mask) &&
      cp.mask >= 0 &&
      cp.mask < 8 &&
      levels.includes(cp.level)
    );
  }
  return { collection, daily, sequence, goalDone, validTour };
})();
