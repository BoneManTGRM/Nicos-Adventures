import { it, expect } from "vitest";
import {
  levels,
  games,
  mazes,
  move,
  nextStep,
  restore,
  progress,
  dayId,
} from "./rainbows";
it("awards each quest once and never equips a locked item", () => {
  expect(restore("not json")).toEqual(restore(null));
  expect(restore('{"done":[1,1,5.5,-1,21,"1"],"item":99}')).toMatchObject({
    done: [1],
    item: 0,
  });
  expect(new Set(levels).size).toBe(games.length);
  expect(levels).toHaveLength(21);
  const ids = levels.map((_, i) => i);
  expect(progress(ids)).toMatchObject({
    colors: 7,
    stage: 3,
    breeds: 30,
    pets: 50,
    items: 100,
  });
  expect([0, 3, 12, 21].map((n) => progress(ids.slice(0, n)).stage)).toEqual([
    0, 1, 2, 3,
  ]);
  expect(
    dayId(new Date(2026, 11, 20, 0)) - dayId(new Date(2026, 11, 19, 23, 59)),
  ).toBe(1);
});
it("guides the pony to every crystal and exit without crossing a wall or wrapping rows", () => {
  expect(move(mazes[0], 2, 1)).toBe(2);
  expect(move(mazes[0], 4, 1)).toBe(4);
  mazes.forEach((maze, i) => {
    let at = 0;
    for (const goal of i < 2 ? [12, 24] : [24]) {
      for (let n = 0; at !== goal && n < 25; n++)
        at = move(maze, at, nextStep(maze, at, goal));
      expect(at).toBe(goal);
    }
  });
});
