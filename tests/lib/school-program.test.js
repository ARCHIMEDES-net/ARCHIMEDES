import { describe, expect, it } from "vitest";
import {
  SCHOOL_YEAR_PROGRAM,
  broadcastCountLabel,
  normalizeGrade,
  programForGrade,
} from "../../lib/schoolProgram";

describe("school program by grade", () => {
  it("adds up to 32 broadcasts a year", () => {
    expect(SCHOOL_YEAR_PROGRAM.reduce((sum, item) => sum + item.count, 0)).toBe(32);
  });

  it.each([
    [1, 4, ["zoo"]],
    [4, 9, ["finance", "zoo"]],
    [5, 13, ["finance", "zoo", "english"]],
    [6, 18, ["wellbeing", "ai", "english"]],
    [8, 23, ["wellbeing", "ai", "english", "career"]],
  ])("grade %i gets %i broadcasts", (grade, total, keys) => {
    const result = programForGrade(grade);
    expect(result.total).toBe(total);
    expect(result.cycles.map((item) => item.key)).toEqual(keys);
  });

  it("rejects grades outside 1-9", () => {
    expect(normalizeGrade("0")).toBeNull();
    expect(normalizeGrade("10")).toBeNull();
    expect(normalizeGrade("x")).toBeNull();
    expect(normalizeGrade("7")).toBe(7);
    expect(programForGrade("").total).toBe(0);
  });

  it("uses correct Czech plural", () => {
    expect(broadcastCountLabel(4)).toBe("4 živá vysílání");
    expect(broadcastCountLabel(9)).toBe("9 živých vysílání");
  });
});
