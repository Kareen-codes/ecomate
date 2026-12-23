import { describe, expect, it } from "vitest";
import { getCurrentTip, RECYCLING_TIPS, TIP_ROTATION_MINUTES } from "./tips";

describe("recycling tips", () => {
  const windowDurationMs = TIP_ROTATION_MINUTES * 60_000;

  it("returns the same available tip throughout a shared 30-minute window", () => {
    const windowStart = 100 * windowDurationMs;
    const tip = getCurrentTip(new Date(windowStart));

    expect(RECYCLING_TIPS).toContain(tip);
    expect(getCurrentTip(new Date(windowStart + windowDurationMs - 1))).toBe(tip);
  });

  it("does not repeat the preceding window's tip", () => {
    for (let windowNumber = 1; windowNumber <= 100; windowNumber += 1) {
      const previousWindowTip = getCurrentTip(new Date((windowNumber - 1) * windowDurationMs));
      const currentWindowTip = getCurrentTip(new Date(windowNumber * windowDurationMs));

      expect(currentWindowTip).not.toBe(previousWindowTip);
    }
  });
});