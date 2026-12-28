import { describe, expect, it } from "vitest";
import { getStudyWeekIndex } from "./time";

describe("getStudyWeekIndex", () => {
  it("uses the configured local calendar date at a cadence boundary", () => {
    expect(getStudyWeekIndex("2026-12-01", new Date("2026-12-07T22:30:00.000Z"), 7)).toBe(0);
    expect(getStudyWeekIndex("2026-12-01", new Date("2026-12-07T23:30:00.000Z"), 7)).toBe(1);
  });

  it("keeps the first study week at zero before its start date", () => {
    expect(getStudyWeekIndex("2026-12-10", new Date("2026-12-01T12:00:00.000Z"), 7)).toBe(0);
  });

  it("rejects malformed study dates and invalid cadences", () => {
    expect(() => getStudyWeekIndex("2026-02-30", new Date("2026-12-24T12:00:00.000Z"), 7)).toThrow();
    expect(() => getStudyWeekIndex("2026-12-01", new Date("2026-12-24T12:00:00.000Z"), 0)).toThrow();
  });
});