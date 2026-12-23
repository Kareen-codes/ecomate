import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { RECYCLING_TIPS, TIP_ROTATION_MINUTES } from "@/shared/content/tips";
import { RotatingHomeTip } from "./RotatingHomeTip";

describe("RotatingHomeTip", () => {
  it("renders the manual rotation control, tip counter, and automatic rotation schedule", () => {
    const markup = renderToStaticMarkup(createElement(RotatingHomeTip));

    expect(markup).toContain(RECYCLING_TIPS[0]);
    expect(markup).toContain(`Tip 1 of ${RECYCLING_TIPS.length}`);
    expect(markup).toContain("Next tip");
    expect(markup).toContain('aria-label="Show next recycling tip"');
    expect(markup).toContain(`Updates every ${TIP_ROTATION_MINUTES} minutes`);
    expect(markup).toContain('aria-live="polite"');
    expect(TIP_ROTATION_MINUTES).toBe(30);
  });

  it("uses the complete recycling tip list without points or rewards language", () => {
    const allTips = RECYCLING_TIPS.join(" ");

    expect(RECYCLING_TIPS).toHaveLength(50);
    expect(allTips).toContain("Rinse bottles and cans");
    expect(allTips).toContain("e-waste drop-off");
    expect(allTips).toContain("Compost food scraps");
    expect(allTips).toContain("The best waste is the waste you never make");
    expect(allTips).toContain("local collection guidance");
    expect(allTips).not.toMatch(/\bpoints\b|\brewards?\b/i);
  });
});