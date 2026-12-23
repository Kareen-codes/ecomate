import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CountdownTimer, formatCountdown } from "@/components/log/CountdownTimer";

describe("CountdownTimer", () => {
  it("formats non-negative countdown values as minutes and seconds", () => {
    expect(formatCountdown(872)).toBe("14:32");
    expect(formatCountdown(60)).toBe("01:00");
    expect(formatCountdown(-5)).toBe("00:00");
  });

  it("renders the initial expiry time without announcing every tick", () => {
    const markup = renderToStaticMarkup(
      createElement(CountdownTimer, {
        secondsRemaining: 872,
        isRefreshing: false,
        onGetNewCode: () => {},
      }),
    );

    expect(markup).toContain("Expires in 14:32");
    expect(markup).toContain('aria-live="off"');
  });

  it("offers a new code when the countdown expires", () => {
    const markup = renderToStaticMarkup(
      createElement(CountdownTimer, {
        secondsRemaining: 0,
        isRefreshing: false,
        onGetNewCode: () => {},
      }),
    );

    expect(markup).toContain("This code has expired.");
    expect(markup).toContain("Get a new code");
    expect(markup).toContain('role="status"');
  });
});