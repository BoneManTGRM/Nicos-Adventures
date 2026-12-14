import { expect, it } from "vitest";
import { dayDate, dayIndex, lengthOfMonth, monthGrid, shiftMonth } from "./calendarModel";

it("distinguishes century rules and crosses New Year in whole days", () => {
  expect(lengthOfMonth(1900, 1)).toBe(28);
  expect(lengthOfMonth(2000, 1)).toBe(29);
  expect(lengthOfMonth(2028, 1)).toBe(29);
  expect(lengthOfMonth(2100, 1)).toBe(28);
  expect(dayIndex(2029, 0, 2) - dayIndex(2028, 11, 27)).toBe(6);
});

it("carries shorter months and moves backwards over year boundaries", () => {
  expect(shiftMonth(dayIndex(2028, 0, 31), 1)).toBe(dayIndex(2028, 1, 29));
  expect(shiftMonth(dayIndex(2029, 0, 31), -1)).toBe(dayIndex(2028, 11, 31));
  expect(shiftMonth(dayIndex(2028, 1, 29), 12)).toBe(dayIndex(2029, 1, 28));
});

it("lays out complete school or calendar weeks", () => {
  for (const monday of [false, true]) {
    for (let month = 0; month < 12; month++) {
      const grid = monthGrid(2026, month, monday);
      expect(grid.length % 7).toBe(0);
      expect(dayDate(grid[0]).getUTCDay()).toBe(monday ? 1 : 0);
      expect(grid).toContain(dayIndex(2026, month, 1));
      expect(grid).toContain(dayIndex(2026, month, lengthOfMonth(2026, month)));
    }
  }
});
