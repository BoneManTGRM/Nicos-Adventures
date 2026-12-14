import { describe, expect, it } from "vitest";
import { digital, elapsed, moveHand, timeWords } from "./clockModel";

describe("Teaching clock", () => {
  it("links both hands across noon and midnight in either direction", () => {
    for (let t = 0; t < 1440; t++) {
      expect(moveHand(t, "minute", (t + 1) % 60)).toBe((t + 1) % 1440);
      expect(moveHand(t, "minute", (t + 59) % 60)).toBe((t + 1439) % 1440);
      expect(moveHand(t, "hour", (Math.floor(t / 60) + 1) % 12)).toBe((t + 60) % 1440);
    }
  });
  it("matches digital formats and elapsed intervals", () => {
    expect(digital(0, false)).toBe("12:00 AM");
    expect(digital(720, false)).toBe("12:00 PM");
    expect(digital(805, true)).toBe("13:25");
    expect(digital(1445, true)).toBe("00:05");
    expect(elapsed(1430, 10)).toBe(20);
    expect(elapsed(710, 765)).toBe(55);
    expect(elapsed(555, 555)).toBe(0);
  });
  it("distinguishes relative time and singulars in both languages", () => {
    expect(timeWords(705, false)).toBe("Quarter to twelve");
    expect(timeWords(765, true)).toBe("Un cuarto para la una");
    expect(timeWords(795, true)).toBe("Es la una y cuarto");
    expect(timeWords(90, false)).toBe("Half past one");
    expect(timeWords(0, true)).toBe("Medianoche");
    expect(timeWords(720, true)).toBe("Mediodía");
  });
});
