import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ProofCodeBlock } from "@/components/log/ProofCodeBlock";

describe("ProofCodeBlock", () => {
  it("renders the code, copy action, countdown, and paper instruction", () => {
    const markup = renderToStaticMarkup(
      createElement(ProofCodeBlock, {
        code: "ABCD23",
        secondsRemaining: 872,
        isLoading: false,
        isRestoring: false,
        error: null,
        onRetry: () => {},
      }),
    );

    expect(markup).toContain("One-time proof code");
    expect(markup).toContain("ABCD23");
    expect(markup).toContain("Copy code");
    expect(markup).toContain("Expires in 14:32");
    expect(markup).toContain("keep it visible in both photos");
  });

  it("shows a loading state without exposing an unissued mock code", () => {
    const markup = renderToStaticMarkup(
      createElement(ProofCodeBlock, {
        code: null,
        secondsRemaining: 0,
        isLoading: true,
        isRestoring: false,
        error: null,
        onRetry: () => {},
      }),
    );

    expect(markup).toContain("Generating…");
    expect(markup).toContain("animate-spin");
    expect(markup).not.toContain("K7M2QX");
  });

  it("distinguishes restoring a cached code from requesting a new code", () => {
    const markup = renderToStaticMarkup(
      createElement(ProofCodeBlock, {
        code: null,
        secondsRemaining: 0,
        isLoading: true,
        isRestoring: true,
        error: null,
        onRetry: () => {},
      }),
    );

    expect(markup).toContain("Restoring saved code…");
    expect(markup).not.toContain("Generating…");
  });
});